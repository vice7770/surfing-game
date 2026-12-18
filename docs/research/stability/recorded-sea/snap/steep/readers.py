"""Recount the committed numeric rows without a solver, a recording or a device."""
import collections, contextlib, csv, gzip, io, json, math, os, statistics as stats, subprocess, sys, tempfile
from pathlib import Path
here=Path(__file__).resolve().parent
s=here.parent
sys.path.insert(0,str(s))
import score, recount
ids=[a['id'] for a in json.loads((s/'matrix.json').read_text())]
sides=['pocket','plain']
def med(xs):
    a=[x for x in xs if x!=None]
    return stats.median(a) if a else None

def corr(xs,ys):
    if len(xs)<2 or min(xs)==max(xs) or min(ys)==max(ys):return None
    return stats.correlation(xs,ys)

def write(name,rows):
    with (here/name).open('w') as f:
        writer=csv.DictWriter(f,fieldnames=rows[0].keys(),lineterminator='\n')
        writer.writeheader()
        for row in rows:
            writer.writerow({k:(round(v,6) or 0.0) if type(v)==float else v for k,v in row.items()})

def verify(r):
    # Independent full-rate crossing check, including wrap and fractional dwell.
    trace=r['trace'][:121]
    def turn(col):
        angle=[v[col] for v in trace]
        out=[0.]
        for a,b in zip(angle,angle[1:]):
            out.append(out[-1]+math.remainder(b-a,360))
        return out
    n=turn(0)
    course=turn(1)
    def first(level):
        for i in range(len(n)-1):
            if n[i]<level<=n[i+1]:return i+(level-n[i])/(n[i+1]-n[i])
    five,ninety=first(5),first(90)
    way=None
    if ninety!=None:
        i=math.ceil(ninety)
        way=course[i]-(i-ninety)*(course[i]-course[i-1])
    longest=0
    run=0
    for p,q in zip(trace,trace[1:]):
        x,y=p[2]-18,q[2]-18
        if x>0 and y>0:run+=1
        elif x>0:run+=x/(x-y)
        elif y>0:run=y/(y-x)
        longest=max(run,longest)
        if y<=0:run=0
    success=(len(trace)==121 and ninety!=None and ninety-five<=30 and 45<=way<=75 and longest>=9)
    c=score.calc(r)
    assert c['ok']==success and abs(c['dwell']*60-longest)<1e-8
    for a,b in zip([c['a'],c['b'],c['own']],[five,ninety,way]):
        assert a==b or (a!=None and b!=None and abs(a-b)<1e-7)
    return c

def windows(r,c):
    out={}
    R=r['rows']
    for i in range(4,9):
        j=6*i
        if len(r['trace'])<=j+12:continue
        row=R[i+1]
        a=math.radians(c['o'][j+12]-c['o'][j])*row[14]/(.2*9.81)
        proxy=row[12]*math.sin(math.radians(row[4]))
        e=r['exposure'][j+1:j+13]
        out[i]=dict(pull=a,proxy=proxy,load=row[12],meanContact=stats.mean(p[2] for p in e),
                    midSlope=r['exposure'][j+6][0],steepTicks=sum(p[0]>=35 and p[1]>0 for p in e))
    return out

def historical(pairs):
    # Run both independent readers against a temporary copy of their expected layout.
    with tempfile.TemporaryDirectory() as tmp, contextlib.chdir(tmp):
        with (here/'crosscheck.txt').open('w') as out,contextlib.redirect_stdout(out):
            for side in sides:
                G={}
                for key,g in pairs[side].items():
                    seed,wave,track,script=key
                    folder=Path('for-codex/runs')/side/track/'V'
                    folder.mkdir(parents=True,exist_ok=True)
                    with (folder/f'big_s{seed}.jsonl').open('a') as f:
                        for r in g.values():print(json.dumps(r,separators=(',',':')),file=f)
                    G[(track+str(seed),wave,script,g['S']['from'])]=g
                score.check(side,G)
                recount.root=Path(tmp)
                if score.eligible(G):recount.summary(side,G)
                out.flush()
                subprocess.run([sys.executable,'-B',str(s/'check_count.py'),'for-codex/runs/'+side],stdout=out,check=True)
            origin=(s/'check_push.py').read_text()
            source=origin.replace("('build','lip34','lip24')","('pocket','plain')")
            source=source.replace("        mx=med(act);","        if len(set(act))<2 or len(set(say))<2: print(a,'no variable windows',len(act)); continue\n        mx=med(act);")
            exec(compile(source,'check_push.py','exec'),{})

def read():
    pairs={side:collections.defaultdict(dict) for side in sides}
    controls=collections.defaultdict(dict)
    for line in gzip.open(here/'rows.jsonl.gz','rt'):
        side,kind,seed,track,r=json.loads(line)
        g=pairs[side][seed,r['wave'],track,r['script']] if kind=='matrix' else controls[side,kind]
        assert r['id'] not in g
        g[r['id']]=r
    for side in sides:
        a=controls[side,'solo']['none']
        g=controls[side,'beside']
        assert a==controls[side,'repeat']['none']==g['none']==dict(g['one'],id='none')
        assert a['rows']!=g['zero']['rows']
        assert a==dict(pairs[side][4,1,'in',a['script']]['S'],id='none')
    return pairs

def compare(pairs):
    scores=[]
    samples=[]
    aggregate=[]
    steep=[]
    data={}
    for side in sides:
        for key,g in pairs[side].items():
            seed,wave,track,script=key
            assert set(g)==set(ids)
            q=g['S']['trace'][0][3]
            base=len(g['S']['trace'])>=121
            need=g['S']['rows'][0][14]*math.radians(65)/(.4*9.81)
            for name in ids:
                r=g[name]
                c=verify(r)
                w=windows(r,c)
                reason=r.get('fall') or {}
                record=dict(seed=seed,wave=wave,lineup=track,drive=script,side=side,arm=name,reserve=q,eligible=q>=.25,stickUp=base,
                   up=c['up'],fall=r['fell'],cause=r.get('cause'),test=reason.get('test'),limit=reason.get('limit'),
                   across=reason.get('across'),toward=reason.get('toward'),fast=c['fast'],noseAtDeadlineMax=c['gate'],t5=c['a']/60 if c['a']!=None else None,
                   t90=c['b']/60 if c['b']!=None else None,wayAt90=c['own'],finSeconds=c['dwell'],localSeconds=c['local'],
                   fin=c['dwell']>=.15,snap=c['ok'],need=need,windows=len(w),best=max((z['pull'] for z in w.values()),default=None))
                scores.append(record)
                data[side,key,name]=record,w
    for name in ids:
        matched=[]
        for key in sorted(pairs['pocket'].keys() & pairs['plain'].keys()):
            (a,w),(b,v)=[data[side,key,name] for side in sides]
            if not (a['eligible'] and b['eligible']):continue
            for i in sorted(w.keys() & v.keys()):
                row=dict(seed=key[0],wave=key[1],lineup=key[2],drive=key[3],arm=name,start=i/10)
                row.update({s+'_'+k:z for s,j in [('pocket',w),('plain',v)] for k,z in j[i].items()})
                row.update(difference=w[i]['pull']-v[i]['pull'],bothUp=a['stickUp'] and b['stickUp'])
                samples.append(row)
                matched.append(row)
        keys={(a['seed'],a['wave'],a['lineup'],a['drive']) for a in matched}
        # A steep order does not ensure the board stays there. This descriptive
        # sensitivity keeps matched windows with 12 steep interval-end readings.
        full=[r for r in matched if r['pocket_steepTicks']==12]
        fkeys={(r['seed'],r['wave'],r['lineup'],r['drive']) for r in full}
        for side in sides:
            take=lambda field:[r[side+'_'+field] for r in full]
            steep.append(dict(arm=name,side=side,pairs=len(fkeys),windows=len(full),pull=med(take('pull')),
                best=max(take('pull'),default=None),need=med(data[side,k,name][0]['need'] for k in fkeys),
                proxy=med(take('proxy')),r=corr(take('pull'),take('proxy')),load=med(take('load')),
                contact=med(take('meanContact')),rContact=corr(take('pull'),take('meanContact')),
                slope=med(take('midSlope')),pocketMinusPlain=med(r['difference'] for r in full)))
            group=[data[side,k,name][0] for k in pairs[side]]
            eligible=[a for a in group if a['eligible']]
            base=[a for a in eligible if a['stickUp']]
            cnt=lambda field:sum(r[field] for r in base)
            get=lambda field:[r[side+'_'+field] for r in matched]
            best=[max(r[side+'_pull'] for r in matched if (r['seed'],r['wave'],r['lineup'],r['drive'])==k) for k in keys]
            aggregate.append(dict(arm=name,side=side,orders=len(group),eligible=len(eligible),denominator=len(base),fast=cnt('fast'),fin=cnt('fin'),
                up2=cnt('up'),snaps=cnt('snap'),passes=(2*cnt('snap')>=len(base)) if base else None,
                allEligibleFast=sum(r['fast'] for r in eligible),allEligibleSnaps=sum(r['snap'] for r in eligible),
                pairs=len(keys),windows=len(matched),bothUpWindows=sum(r['bothUp'] for r in matched),
                pull=med(get('pull')),peakPerStart=med(best),need=med(data[side,k,name][0]['need'] for k in keys),
                load=med(get('load')),proxy=med(get('proxy')),r=corr(get('pull'),get('proxy')),contact=med(get('meanContact')),
                rContact=corr(get('pull'),get('meanContact')),slope=med(get('midSlope')),steepTicks=sum(get('steepTicks')),
                pocketMinusPlain=med(r['difference'] for r in matched)))
    samples.sort(key=lambda r:(r['seed'],r['wave'],r['lineup'],r['drive'],r['arm'],r['start']))
    write('scores.csv',scores)
    write('arms.csv',aggregate)
    write('steep-windows.csv',steep)
    if samples:write('windows.csv',samples)

if __name__=='__main__':
    pairs=read()
    compare(pairs)
    historical(pairs)
