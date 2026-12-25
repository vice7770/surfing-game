from class21 import *
for which,keep in(('new rise',newgame),("today's rise",todays)):
    X=rides('next11.pickle','score2-next11.jsonl','score3-next11.jsonl',keep); COLS,R,W=load('next11.pickle'); D=[r for r in X if r['T'] is not None]
    for r in D:
        P=R[r['key']]['p']; I=sorted(P); T=r['T']; r['e']=P[I[-1]][2]; q=[P[i][2] for i in I if T-.35<=P[i][0]<=T-.2]; r['e3']=med(q) if q else r['e']; r['g3']=med([P[i][1] for i in I if T-.35<=P[i][0]<=T-.2]) 
    print('==',which,len(D),'lost of',len(X))
    for z in('all','B','M'):
        d=[r for r in D if z in('all',r['size'])]; n=sum(z in('all',r['size']) for r in X)
        for lim in(3.5,4):
            s=[r for r in d if r['e3']<lim]; f=[r for r in d if r['e3']>=lim]
            print(f"  {z}: under {lim} m/s through the water 0.3 s before the end {len(s)}, faster {len(f)} of {n} rides ({100*len(f)/n:.0f} %) on {len({r['wave'] for r in f})} waves:",{c:sum(r['cls']==c for r in f) for c in ORDER if any(r['cls']==c for r in f)},'by hands',{h:f"{sum(r['fam']==h for r in f)}/{sum(r['fam']==h and z in('all',r['size']) for r in X)}" for h in('R2','L2','pump')})
