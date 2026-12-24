"""cause6.py: what is there in the early falls along the wave and not in the surfers who stay up, new map against old, by LINE.md.
  python3 -I cause6.py 4-6 [falls|table|arms|flags|wall ...]     no words after the seas: everything
Speeds in m/s, angles in degrees, lengths in m (feet in mm). Sideways + is into the turn. slow = under 7.6 m/s 0.1 s after the stand.
"""
import json,math,os,sys,statistics as st
H=os.environ.get('RIDES',os.path.dirname(os.path.abspath(__file__))+'/out')+'/'
EARLY=3.0; SLOW=7.6; EDGE=120
ARMS=('late','less','sole','r2-1+told','crouch','tall')
def life(d): return min(d['fell']-d['stand'] if d['fell'] is not None else 99, d['lost'] if d['lost'] is not None else 99)
def med(v,f='5.1f',none='    -'):
    v=[x for x in v if x is not None]
    return format(st.median(v),f) if v else none
class Ride:
    """One surfer along the wave, with the same wave's others."""
    def __init__(s,m,run,wave,start,ends,ps,lasts,ws,cols):
        s.m,s.run,s.wave,s.start=m,run,wave,start; get=lambda y:ends.get((wave,start,y)); d=get('along'); s.d=d; s.life=life(d); s.early=s.life<EARLY
        b=get('straight'); s.straight=life(b) if b and b['stand'] is not None else None
        s.own=s.early and s.life>1 and s.straight is not None and s.straight-s.life>=1
        s.arm={y:life(get(y)) for y in ARMS if get(y) and get(y)['stand'] is not None}; s.arm['crouch: straight'],s.arm['tall: straight']=[life(get(y)) if get(y) and get(y)['stand'] is not None else None for y in ('crouchstraight','tallstraight')]
        s.p=[dict(zip(cols,r)) for r in ps.get((wave,start,'along'),[])]; s.q=[dict(zip(cols,r)) for r in ps.get((wave,start,'straight'),[])]
        l=lasts.get((wave,start,'along')); s.last=[dict(zip(cols,r)) for r in l['rows']] if l else []; s.test=l['test'] if l else None; s.why=l['cause'] if l else None
        s.w=ws.get((wave,start,'along'),[]); s.fell=d['fell']-d['stand'] if d['fell'] is not None else None; s.lost=d['lost']
        for r in s.p+s.q+s.last: s.more(r)
        v=s.at('v',0.05,0.16); s.v0=v; s.slow=v is not None and v<SLOW
    @staticmethod
    def more(r):
        if r['travel'] is not None and r['v'] is not None: r['shoreward']=r['v']*math.cos(math.radians(r['travel'])); r['along']=r['v']*math.sin(math.radians(r['travel']))
        else: r['shoreward']=r['along']=None
        r['closing']=r['crestSpeed']-r['shoreward'] if r['crestSpeed'] is not None and r['shoreward'] is not None else None
        r['skid']=abs(r['nose']-r['travel']) if r['nose'] is not None and r['travel'] is not None else None
        # the water's fall along the board's own nose: what drives it, deg
        a,b=r['slopeBeach'],r['slopeSide']
        r['drive']=math.degrees(math.atan(math.tan(math.radians(a))*math.cos(math.radians(r['nose']))+math.tan(math.radians(b))*math.sin(math.radians(r['nose'])))) if None not in (a,b,r['nose']) else None
        r['edge']=abs(r['feet']) if r['feet'] is not None else None
    def at(s,k,a,b,rows=None):
        v=[r[k] for r in (s.p if rows is None else rows) if a<=r['tS']<=b and r[k] is not None]
        return st.mean(v) if v else None
def load(seas):
    R=[];info=[]
    for m in 'on':
        for z in 'MB':
            for n in seas:
                f=f'{z}{n}{m}';path=H+f+'.jsonl'
                if not os.path.exists(path): continue
                ends={};ps={};lasts={};ws={};cols=None;done=False
                for l in open(path):
                    d=json.loads(l);k=d['kind']
                    if k=='control': cols=d['cols']
                    elif k=='done': done=True
                    elif k in ('p','last','w','end'):
                        key=(d['wave'],d['start'],d['style'])
                        if d['start']>2: continue   # the nearer start: near.py
                        if k=='end': ends[key]=d
                        elif d['style'] in ('along','straight'):
                            if k=='p': ps.setdefault(key,[]).append(d['p'])
                            elif k=='last': lasts[key]=d
                            else: ws.setdefault(key,[]).append((d['tS'],d['w']))
                if not done: print('NOT FINISHED, left out:',f); continue
                info.append(f)
                for (w,i,y),d in ends.items():
                    if y=='along' and d['stand'] is not None: R.append(Ride({'o':'old','n':'new'}[m],f,w,i,ends,ps,lasts,ws,cols))
    print('runs:',' '.join(info)); return R
WHEN=(('stand',0,0.15),('0.5 s',0.4,0.6),('stick',0.9,1.05),('1.2-1.8',1.2,1.8),('2.0',1.9,2.1),('2.5',2.4,2.6))
WHAT=(('v','5.1f'),('shoreward','5.1f'),('crestSpeed','5.1f'),('closing','5.1f'),('ahead','5.1f'),('slopeBeach','5.1f'),('slopeSide','5.1f'),('drive','5.1f'),('nose','5.0f'),('travel','5.0f'),('roll','5.1f'),('lean','5.1f'),('asked','5.1f'),('feet','5.0f'),('edge','5.0f'),('capture','5.0f'),('load','5.2f'),('reserve','5.2f'),('white','5.2f'),('high','5.2f'),('flowBeach','5.1f'),('flowUp','5.1f'),('tall','5.2f'),('depth','5.2f'))
def groups(R):
    for speed,f in (('slow',lambda r:r.slow),('fast',lambda r:not r.slow)):
        for m in ('old','new'):
            for name,g in (('early',lambda r:r.early),('up',lambda r:not r.early)):
                yield speed,m,name,[r for r in R if f(r) and r.m==m and g(r)]
def table(R):
    print('\nMEDIANS (owner\'s start; only surfers still up at that time)')
    G=list(groups(R)); print(f"{'':22s}"+''.join(f'{a} {b} {c}'.rjust(17) for a,b,c,_ in G)); print(f"{'surfers':22s}"+''.join(f'{len(g)}'.rjust(17) for *_,g in G))
    for k,f in WHAT:
        for name,a,b in WHEN: print(f'{k:11s}{name:11s}'+''.join((med([r.at(k,a,b) for r in g if r.life>a],f)+f" ({sum(r.at(k,a,b) is not None for r in g if r.life>a)})").rjust(17) for *_,g in G))
        print()
def falls(R):
    print('\nEVERY EARLY FALL (all three starts; * = the turn\'s own)')
    for r in sorted((r for r in R if r.early),key=lambda r:(r.m,not r.slow,r.life)):
        L=[x for x in r.last if r.fell is not None and x['tS']>=r.fell-0.3]; e=lambda k,f=lambda v:v[-1]:f([x[k] for x in L if x[k] is not None]) if any(x[k] is not None for x in L) else None
        n=lambda v,d=1:'-' if v is None else f'{v:.{d}f}'; g=lambda k,a,b,d=1:n(r.at(k,a,b),d)
        end=f"fell {r.fell:.1f} ({r.test}/{r.why})" if r.fell is not None and (r.lost is None or r.fell<=r.lost) else f"crest past at {r.lost:.1f}"+(f', fell {r.fell:.1f}' if r.fell is not None else '')
        print(f"{r.m} {r.run} w{r.wave}{'' if r.start==0 else ' side'+str(r.start)} {'slow' if r.slow else 'FAST'}{' *' if r.own else ''} | {end}, straight {n(r.straight)} | v {n(r.v0)} -> {g('v',0.9,1.05)} -> {g('v',1.4,1.6)} -> {g('v',1.9,2.1)} | crest {g('crestSpeed',0.9,1.05)} ahead {g('ahead',0,0.15)} {g('ahead',0.9,1.05)} {g('ahead',1.4,1.6)} {g('ahead',1.9,2.1)} | slope {g('slopeBeach',0,0.15,0)} {g('slopeBeach',0.9,1.05,0)} {g('slopeBeach',1.4,1.6,0)} {g('slopeBeach',1.9,2.1,0)} | nose {g('nose',1.4,1.6,0)} {g('nose',1.9,2.1,0)} | end: feet {n(e('feet'),0)} wanted {n(e('feetWanted'),0)} capture {n(e('capture'),0)} load {n(e('load',min),2)}-{n(e('load',max),2)} lean {n(e('lean'),0)} roll {n(e('roll'),0)} slope {n(e('slopeBeach'),0)} ahead {n(e('ahead'))} white {n(e('white',max),2)} | others: "+', '.join(f'{k} {v:.1f}' if v is not None and v<90 else f'{k} -' for k,v in r.arm.items()))
def arms(R):
    print('\nTHE SAME WAVES WITH ONE THING CHANGED (all starts it was ridden from): early falls of today that are gone | still there | new ones; and down within 2 s of the stick, today -> changed')
    for y in ARMS:
        stick=1.4 if y=='late' else 1.0
        for speed,f in (('slow',lambda r:r.slow),('fast',lambda r:not r.slow),('all',lambda r:True)):
            out=[]
            for m in ('old','new'):
                P=[r for r in R if r.m==m and f(r) and y in r.arm]; gone=sum(r.early and r.arm[y]>=EARLY for r in P); still=sum(r.early and r.arm[y]<EARLY for r in P); new=sum(not r.early and r.arm[y]<EARLY for r in P)
                out.append(f"{m}: {len(P):3d} surfers, {gone:2d} gone, {still:2d} still, {new:2d} new; within 2 s of the stick {sum(r.life<3 for r in P):2d} -> {sum(r.arm[y]<stick+2 for r in P):2d}")
            print(f'  {y:10s} {speed:5s} '+'   |   '.join(out))
FLAGS=(('little wave: slope under 7 at 1.2-1.8 s',lambda r:(r.at('slopeBeach',1.2,1.8) if r.at('slopeBeach',1.2,1.8) is not None else 99)<7),
    ('the crest gains: closing over 1 m/s at 1.2-1.8 s',lambda r:(r.at('closing',1.2,1.8) if r.at('closing',1.2,1.8) is not None else -9)>1),
    ('under 6 m/s at the stick',lambda r:(r.at('v',0.9,1.05) or 99)<6),
    ('steep under a fast board: 14 deg or more and 10 m/s at 1.2-1.8 s',lambda r:(r.at('slopeBeach',1.2,1.8) or 0)>=14 and (r.at('v',1.2,1.8) or 0)>=10),
    ('feet at the edge (120 mm) a tenth of a second or more, 1.0 to 2.0 s, before the last 0.3 s',lambda r:sum(x['edge'] is not None and x['edge']>=EDGE and 1<=x['tS']<=min(2.0,(r.fell or 99)-0.3) for x in r.p)>=2),
    ('nose past 70 deg by 2.0 s',lambda r:any(x['nose'] is not None and x['nose']>70 and x['tS']<=2.0 for x in r.p)),
    ('white under the board before 2.5 s',lambda r:any((x['white'] or 0)>0.15 and x['tS']<=2.5 for x in r.p)),
    ('crest under 2 m behind before 2.0 s',lambda r:any(x['ahead'] is not None and x['ahead']<2 and x['tS']<=2.0 for x in r.p)),
    ('light: under half the weight on the feet, 1.0 to 2.5 s, before the last 0.3 s',lambda r:any(x['load'] is not None and x['load']<0.5 and 1<=x['tS']<=min(2.5,(r.fell or 99)-0.3) for x in r.p)))
def flags(R):
    print('\nIS IT THERE? share of the surfers with it (all three starts)')
    G=list(groups(R)); print(f"{'':94s}"+''.join(f'{a} {b} {c}'.rjust(16) for a,b,c,_ in G))
    for name,f in FLAGS: print(f'{name:94s}'+''.join((f'{sum(bool(f(r)) for r in g)} of {len(g)}' if g else '-').rjust(16) for *_,g in G))
def wall(R):
    print('\nTHE WAVE, m further along: steepest metre of the front, deg | height, m | slope as far ahead of the crest as the surfer, deg (medians, surfers along the wave, owner\'s start)')
    for t in (0.2,1.0,1.6,2.2):
        for m in ('old','new'):
            W=[next((w for a,w in r.w if abs(a-t)<0.11),None) for r in R if r.m==m]; W=[w for w in W if w]
            if not W: continue
            print(f'  {t:.1f} s {m} ({len(W):2d}) '+' '.join(f"{med([w[k][0] for w in W],'4.0f')}|{med([w[k][2] for w in W],'4.2f')}|{med([w[k][4] for w in W],'3.0f')}" .rjust(16) for k in range(6)))
    print('  places: -10, 0, 5, 10, 15, 20 m')
def main():
    a=sys.argv[1].split('-');seas=range(int(a[0]),int(a[-1])+1);R=load(seas);own=[r for r in R if r.start==0];want=sys.argv[2:] or ['table','flags','arms','wall','falls']
    print(f"{len(R)} surfers who stood ({len(own)} from the owner's start); early: old {sum(r.early for r in own if r.m=='old')} of {sum(r.m=='old' for r in own)}, new {sum(r.early for r in own if r.m=='new')} of {sum(r.m=='new' for r in own)}")
    for w in want: {'table':lambda:table(own),'flags':lambda:flags(R),'arms':lambda:arms(R),'wall':lambda:wall(own),'falls':lambda:falls(R)}[w]()
if __name__=='__main__': main()
