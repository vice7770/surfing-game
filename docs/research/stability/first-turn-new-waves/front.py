"""front.py: how steep the wave itself is where the surfers stand up (`w` rows: the steepest metre of the crest's front beside the surfer), on both maps, and whether the early falls go with it. Looked at after the count: a lead and no finding.
  python3 -I front.py"""
import os,sys,json,collections,statistics as st,random
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
from importlib.machinery import SourceFileLoader
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): z=SourceFileLoader('sizes',H+'/sizes.py').load_module()
c=z.c; D=c.H
def fronts():
    """(run, wave, start) -> {seconds after the stand: [steepest metre deg, m ahead of the crest, crest height m, white]} of the surfer riding straight on"""
    F=collections.defaultdict(dict)
    for f in os.listdir(D):
        if not f.endswith('.jsonl'): continue
        for l in open(D+f):
            if '"kind":"w"' in l and '"straight"' in l:
                d=json.loads(l)
                if d['style']=='straight': F[f[:3],d['wave'],d['start']][round(d['tS'],1)]=d['w'][1]
    return F
def numbers():
    """everything the report says about Medium by itself -> medium.json"""
    with contextlib.redirect_stdout(io.StringIO()): R=c.load(range(1,7))
    F=fronts(); at=lambda r,t=0,i=0:(F.get((r.run,r.wave,r.start),{}).get(t) or [None]*6)[i]; low=lambda r:at(r)<16; mid=lambda v:st.median([x for x in v if x is not None]); X={}
    for s in 'MB':
        G={(m,p):[r for r in R if r.run[0]==s and r.m==m and r.run[1] in q] for m in('old','new') for p,q in(('all','123456'),('4-6','456'),('1-3','123'))}
        for p in('all','4-6','1-3'):
            X[f'{s} {p}']={n:z.compare(G['old',p],G['new',p],f) for n,f in z.WHAT}
        for m in('old','new'):
            T=[r for r in G[m,'all'] if at(r) is not None]; assert len(T)==len(G[m,'all'])
            e=[r for r in T if r.early]; u=[r for r in T if not r.early]; o=[r for r in T if r.start==0]; W=collections.defaultdict(list)
            for r in T: W[r.run,r.wave].append(r)
            lw=[v for v in W.values() if st.mean([at(r) for r in v])<16]; hw=[v for v in W.values() if st.mean([at(r) for r in v])>=16]
            X[f'{s} {m}']={'front':[mid([at(r,t) for r in o]) for t in(0,1.0,2.0)],'crest':mid([at(r,0,2) for r in o]),'n':len(T),'low':sum(map(low,T)),'early':len(e),'early low':sum(map(low,e)),'up':len(u),'up low':sum(map(low,u)),
                'slow early':sum(map(z.slow,e)),'slow early low':sum(z.slow(r) and low(r) for r in e),'slow up':sum(map(z.slow,u)),'slow up low':sum(z.slow(r) and low(r) for r in u),
                'waves':len(W),'waves low':len(lw),'waves low early':sum(any(r.early for r in v) for v in lw),'waves high early':sum(any(r.early for r in v) for v in hw),
                'crest low':mid([at(r,0,2) for r in T if low(r)]),'crest high':mid([at(r,0,2) for r in T if not low(r)]),'low 4-6':[sum(low(r) for r in T if r.run[1] in '456'),sum(r.run[1] in '456' for r in T)],'low 1-3':[sum(low(r) for r in T if r.run[1] in '123'),sum(r.run[1] in '123' for r in T)]}
    # the turn's own falls by kind (turnfalls.py: at speed = the nose never past 60 degrees before the fall) and by the front; and the boards slower than 9 m/s at the stick on Medium's new waves whose nose ran past 90 within 3 s
    past=lambda r:max((abs(x['nose']) for x in r.p if x['nose'] is not None and (r.fell is None or x['tS']<=r.fell-.1)),default=0)>60; own=[r for r in R if r.own]
    X['own']={'past':sum(map(past,own)),'past low':sum(past(r) and low(r) for r in own),'speed':sum(not past(r) for r in own),'speed low':sum(not past(r) and low(r) for r in own)}
    T=[r for r in R if r.run[0]=='M' and r.m=='new' and r.at('v',.9,1.05) is not None and r.at('v',.9,1.05)<9]; far=lambda r:any(abs(x['nose'])>90 for x in r.p if x['nose'] is not None and x['tS']<=3)
    X['past 90 M new']={'low':[sum(far(r) for r in T if low(r)),sum(map(low,T))],'high':[sum(far(r) for r in T if not low(r)),sum(not low(r) for r in T)]}
    # the still depth (bed.ts) at the cue, at the stand and 3 s after it, m: Medium, middle of the owner's start
    X['depth']={'old':[2.52,2.34,1.86],'new':[2.53,2.49,2.36]}
    json.dump(X,open(H+'/medium.json','w'),indent=1); return X
if __name__=='__main__' and '--json' in sys.argv:
    for k,v in numbers().items(): print(k,'|',v)
elif __name__=='__main__':
    with contextlib.redirect_stdout(io.StringIO()): P={'4-6':c.load((4,5,6)),'1-3':c.load((1,2,3))}
    P['all']=P['4-6']+P['1-3']; F=fronts(); at=lambda r,t,i=0:(F.get((r.run,r.wave,r.start),{}).get(t) or [None]*6)[i]
    mid=lambda v:st.median([x for x in v if x is not None])
    for s in 'MB':
        for p,R in P.items():
            for mm in('old','new'):
                T=[r for r in R if r.run[0]==s and r.m==mm and r.start==0]
                print(f"{s} {p:4s}{mm}: {len(T):2d} surfers, owner's start | steepest metre at 0, 1, 2 s after the stand {mid([at(r,0) for r in T]):.1f} {mid([at(r,1.0) for r in T]):.1f} {mid([at(r,2.0) for r in T]):.1f} deg | crest {mid([at(r,0,2) for r in T]):.2f} m | white beside the surfer at 2, 3 s {mid([at(r,2.0,3) for r in T]):.2f} {mid([at(r,3.0,3) for r in T]):.2f}")
        for mm in('old','new'):
            T=[r for r in P['all'] if r.run[0]==s and r.m==mm and at(r,0) is not None]
            print(f"  {s} {mm}, three starts, by the steepest metre at the stand: "+' | '.join(f"{a}-{b}: early {sum(r.early for r in U)}, straight on {sum(z.straight(r) for r in U)}, flat {sum(z.flat(r) for r in U)}, slow {sum(z.slow(r) for r in U)} of {len(U)}" for a,b in((0,14),(14,16),(16,18),(18,20),(20,23),(23,90)) for U in [[r for r in T if a<=at(r,0)<b]] if U))
