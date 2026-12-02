"""Coordinator's own reader for 3.8f (independent of the builder's tools): from the raw rows only.
1) per ride, per variant and nudge: 5 s label (fall time/cause or lasts), lowest reserve to 5 s or the fall;
2) Medium balance falls per run (his way apart); 3) the pooled his-way counts; 4) the long hold;
5) the controls against 38d full-off (today) and 38a full-on (braced) f rows; 6) the split labels against mine."""
import json, sys, math, os
from statistics import median
N='/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
O='/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad'
R=N+'/38f/runs'
def load(p):
    return [json.loads(l) for l in open(p)]
rides={}   # (group, sea, seed, variant, script, wave) -> dict
F={}       # same key -> f rows
H5={}
for g in ('g1','g099','g101'):
    for sea,seeds in (('med',(1,2,3)),('big',(3,))):
        for s in seeds:
            p=f'{R}/{g}/{sea}_s{s}.jsonl'
            rows=load(p)
            assert any(r['kind']=='done' for r in rows), p
            for r in rows:
                k=r['kind']
                if k not in ('summary','f','h5'): continue
                v,sc=r['script'].split('/',1)
                key=(g,sea,s,v,sc,r['wave'])
                if k=='summary': rides[key]=r
                elif k=='f': F.setdefault(key,[]).append(r)
                else: H5[key]=r
def label(key):
    sm=rides[key]; fs=F.get(key,[])
    if sm['stand'] is None: return dict(stood=False)
    long_='^' in key[4]
    end=H5[key]['tS'] if long_ and key in H5 else None
    fa=sm['fellAfterStand']
    fell5 = fa is not None and (end is None or fa <= end + 1e-9)
    # lowest over standing frames to 5 s (or the fall)
    lim = end if end is not None else 99
    rs=[x['res'] for x in fs if x['ph']=='standing' and x['tS'] <= lim + 1e-9 and x['res'] is not None]
    if long_ and key not in H5 and fa is not None:  # fell before the marker
        rs=[x['res'] for x in fs if x['ph']=='standing' and x['res'] is not None]
    return dict(stood=True, fell5=fell5, fa=fa, cause=sm['cause'], low=min(rs) if rs else None, end=end)
def nudge(g,sc):
    base=sc.replace('^','')
    if '~e' in base: return g+'-e', base.replace('~e','')
    if '~l' in base: return g+'-l', base.replace('~l','')
    return g, base
L={}
for key in rides:
    g,sea,s,v,sc,w=key
    if sc=='twin': continue
    run,base=nudge(g,sc)
    L[(run,sea,s,v,base,w)]=(label(key),key)
targets=[('med',1,6,'hisway'),('med',2,11,'hisway'),('med',1,10,'hisway'),('med',2,2,'hisway'),('big',3,6,'none:left')]
runs=['g1','g099','g101','g1-e','g1-l']
print('== 1. the five rides (5 s label; lowest) ==')
for sea,s,w,sc in targets:
    for run in runs:
        out=[]
        for v in ('today','braced','bd05','bd1'):
            k=(run,sea,s,v,sc,w)
            if k not in L: continue
            lb=L[k][0]
            if not lb['stood']: out.append(f'{v}: no stand'); continue
            t = f"falls +{lb['fa']:.2f} ({lb['cause']})" if lb['fell5'] else 'lasts'
            out.append(f"{v}: {t}, low {lb['low']:.3f}" + (f" [8s: {'+%.2f'%lb['fa'] if lb['fa'] is not None else 'lasts'}]" if '^' in L[k][1][4] else ''))
        if out: print(f'{sea}:s{s}:w{w}:{sc} {run:7s} ' + ' | '.join(out))
CAUSE={}
for d_ in sorted(os.listdir(N+'/38f/split')):
    g=d_.split('-',1)[0]; v=d_.split('-',1)[1]; run=g
    if v.endswith('-e'): run=g+'-e'; v=v[:-2]
    elif v.endswith('-l'): run=g+'-l'; v=v[:-2]
    for r in load(f'{N}/38f/split/{d_}/rides.jsonl'):
        grp,ss,ww,sc=r['id'].split(':',3)
        CAUSE[(run,grp,int(ss[1:]),v,sc,int(ww[1:]))]=r['cause']
for k in L:
    if k in CAUSE: L[k][0]['cause']=CAUSE[k]
print('\n== 2. Medium balance falls per run (his way) / lasting / wave / whitewater ==')
for run in runs:
    for v in ('today','braced','bd05','bd1'):
        ks=[k for k in L if k[0]==run and k[1]=='med' and k[3]==v]
        if not ks: continue
        st=[L[k][0] for k in ks if L[k][0]['stood']]
        bal=[k for k in ks if L[k][0].get('fell5') and L[k][0]['cause']=='balance']
        hw=[k for k in bal if k[4]=='hisway']
        last=sum(1 for k in ks if L[k][0]['stood'] and not L[k][0]['fell5'])
        other={}
        for k in ks:
            lb=L[k][0]
            if lb.get('fell5') and lb['cause']!='balance': other[lb['cause']]=other.get(lb['cause'],0)+1
        print(f'{run:6s} {v:7s} rides {len(ks)} stood {len(st)} balance {len(bal)} (his way {len(hw)}) lasting {last} other {other}')
print('\n== 3. pooled his-way (5 runs): balance falls / lasts ==')
for v in ('today','braced'):
    ks=[k for k in L if k[0] in runs and k[1]=='med' and k[3]==v and k[4]=='hisway' and L[k][0]['stood']]
    print(v, len(ks), 'balance', sum(1 for k in ks if L[k][0]['fell5'] and L[k][0]['cause']=='balance'), 'lasts', sum(1 for k in ks if not L[k][0]['fell5']))
print('\n== 4. long hold (8 s) on his way ==')
d=[]; sooner=later=same=0; allfall=0; npair=0; tl=[]; bl=[]
for k in L:
    run,sea,s,v,sc,w=k
    if sea!='med' or sc!='hisway' or v!='today' or run not in runs: continue
    kb=(run,sea,s,'braced',sc,w)
    if kb not in L: continue
    a,b=L[k][0],L[kb][0]
    if not (a['stood'] and b['stood']): continue
    npair+=1
    if a['fa'] is not None and b['fa'] is not None: allfall+=1
    if not a['fell5'] and a['fa'] is not None: tl.append(a['fa'])
    if not b['fell5'] and b['fa'] is not None: bl.append(b['fa'])
    fa=a['fa'] if a['fa'] is not None else 8.0; fb=b['fa'] if b['fa'] is not None else 8.0
    if a['fa'] is None and b['fa'] is None: continue
    x=fb-fa; d.append(x)
    if abs(x)<1e-6: same+=1
    elif x<0: sooner+=1
    else: later+=1
print(f'pairs {npair}, both fall by 8 s {allfall}; braced-today fall time median {median(d):+.3f} s ({sooner} sooner, {later} later, {same} same)')
print(f'today lasting-5s rides fall at {min(tl):.2f}-{max(tl):.2f} s (n={len(tl)}); braced {min(bl):.2f}-{max(bl):.2f} (n={len(bl)})')
print('\n== 5. controls: f rows vs reference ==')
FIELDS=None
def ref_rows(path, scripts):
    out={}; summ={}
    for r in load(path):
        if r['kind']=='f' and r['script'] in scripts: out.setdefault((r['script'],r['wave']),[]).append(r)
        if r['kind']=='summary' and r['script'] in scripts: summ[(r['script'],r['wave'])]=r
    return out,summ
for v,refdir in (('today',N+'/38d/full-off'),('braced',O+'/38a/full-on')):
    tot=eq=rides_eq=rides_n=0; diffs=[]
    for sea,seeds in (('med',(1,2,3)),('big',(3,))):
        for s in seeds:
            scripts=['hisway','none:left','none:right'] if sea=='med' else ['none:left']
            ref,rs=ref_rows(f'{refdir}/{sea}_s{s}.jsonl', scripts)
            for (sc,w),rr in ref.items():
                key=('g1',sea,s,v,sc+('^' if sc=='hisway' else ''),w)
                mine=F.get(key,[])
                end=H5[key]['tS'] if key in H5 else 99
                mine=[x for x in mine if x['tS'] <= end+1e-9]
                rides_n+=1; ok=len(mine)==len(rr)
                for a,b in zip(mine,rr):
                    tot+=1
                    same_=all(a.get(f)==b.get(f) for f in b if f not in ('script','kind'))
                    eq+=same_
                    ok = ok and same_
                    if not same_ and len(diffs)<3: diffs.append((sea,s,sc,w,a['tS'],[f for f in b if f not in ('script','kind') and a.get(f)!=b.get(f)]))
                if not ok and len(diffs)<6: diffs.append((sea,s,sc,w,'len',len(mine),len(rr)))
                rides_eq+=ok
    print(f'{v}: rides {rides_eq}/{rides_n} identical; f rows {eq}/{tot}; first diffs {diffs[:4]}')
print('\n== 6. split labels (report code) vs mine, all runs ==')
bad=0; n=0
for d_ in sorted(os.listdir(N+'/38f/split')):
    g,v=d_.split('-',1)[0], d_.split('-',1)[1]
    run=g; 
    if v.endswith('-e'): run=g+'-e'; v=v[:-2]
    elif v.endswith('-l'): run=g+'-l'; v=v[:-2]
    for r in load(f'{N}/38f/split/{d_}/rides.jsonl'):
        grp,ss,ww,sc=r['id'].split(':',3)
        k=(run,grp,int(ss[1:]),v,sc,int(ww[1:]))
        if k not in L: continue
        lb=L[k][0]; n+=1
        mine=(lb['stood'], lb.get('fell5',False), round(lb['fa'],3) if lb.get('fell5') else None, lb['cause'] if lb.get('fell5') else None, round(lb['low'],4) if lb.get('low') is not None else None)
        theirs=(r['stood'], r['fell'], round(r['fellAt'],3) if r['fell'] else None, r['cause'] if r['fell'] else None, round(r['lowest'],4) if r['lowest'] is not None else None)
        if mine!=theirs:
            bad+=1
            if bad<=6: print('DIFF',d_,r['id'],'mine',mine,'theirs',theirs)
print(f'labels compared {n}, differing {bad}')
