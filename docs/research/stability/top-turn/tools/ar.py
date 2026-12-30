# ar.py TAG [each] : surfers set down with a true arrival (plansarrive.py), at the wall and beside it on the same crest, by hand: count, slope of the water under the board at the throw and at the highest nose, load round the highest nose, hips' rise
import sys,os; MY=sys.argv[1:]; sys.path.insert(0,'.'); sys.argv=['x','x']; from corner import *
F=lambda v,z=2:'-' if v is None or v!=v else f'{v:.{z}f}'
S_=(-.3,0,.1,.2,.3)
def one(r):
    d=corner(r); n=d['n']; L=np.convolve(r.c('load'),np.ones(3)/3,'same'); w=np.degrees(np.arctan(np.hypot(r.c('slopeX'),r.c('slopeZ')))); d['wmax']=float(w[:n].max()); d['last']=99 if r.fell is None else float(r.fell-r.t[0]) if r.fell>r.t[0] else float(r.fell); d['lean']=None
    if d.get('over') is None: return d
    o=int(round(d['over']*60)); e=min(n,o+90); d['w0']=float(w[o])
    if e-o<3: return d
    k=o+int(np.argmax(r.round[o:e])); d['above']=float(r.round[k]); d['ab_t']=(k-o)/60; d['wk']=float(w[k]); f=lambda A,s:float(A[k+int(round(s*60))]) if 0<=k+int(round(s*60))<n else None
    for s in S_: d[f'l{s}']=f(L,s)
    hy=np.convolve(r.c('hy')[:n],np.ones(5)/5,'same'); vy=np.gradient(hy,1/60); lo,hi=max(o-12,3),min(n-3,k+18); d['up']=float(vy[lo:hi].max()) if hi>lo else None; sp=np.gradient(r.round,1/60); d['quick']=float(-sp[k:min(n,k+60)].min()) if k<n-2 else None
    d['v3']=[float(r.v3[min(n-1,j)]) for j in(o,k,k+30)]; d['dead']=float(d['last']-(o/60)); return d
R=[(r,one(r)) for r in runs(MY[0],None)]
def row(name,L):
    n=len(L); th=[d for r,d in L if d.get('over') is not None]; m=lambda k,z=0,Q=th:F(mid([d[k] for d in Q if d.get(k) is not None]),z); al=sorted(d['last'] for r,d in L); C=[d for d in th if d.get('c45') is not None]
    print(f"{name:22s} {n:3d} rides, up 1/2/3 s {sum(x>1 for x in al)}/{sum(x>2 for x in al)}/{sum(x>3 for x in al)}, steepest under the board {F(mid([d['wmax'] for r,d in L]),0)}"+(f" | thrown {len(th)}: slope at the stick {m('w0')}, at the highest {m('wk')} | 20/45 {sum(d.get('c20') is not None for d in th)}/{len(C)}, to 45 {m('c45',2)}, 45ers up 0.5/1 s on {sum(d['last']-d['over']-d['ab_t']-d['c45']>=.5 for d in C)}/{sum(d['last']-d['over']-d['ab_t']-d['c45']>=1 for d in C)} | highest above {m('above')} | seen {m('top')} | quickest {m('quick')} deg/s | load {' '.join(m(f'l{s}',2) for s in S_)} | rise {m('up',1)} m/s | m/s {' > '.join(F(mid([d['v3'][j] for d in th if 'v3' in d]),1) for j in range(3))} | down 1/2 s after the stick {sum(d['last']-d['over']<=1 for d in th)}/{sum(d['last']-d['over']<=2 for d in th)}" if th else ''))
W=sorted({(r.sea,r.wave,r.arm) for r,d in R})
print('clips: load at -0.3 0 +0.1 +0.2 +0.3: 1.75 0.76 0.46 0.01 0.00 | rise 3.0 | highest to 45 below 0.27/0.40/0.65')
for s in W:
    L=[x for x in R if (x[0].sea,x[0].wave,x[0].arm)==s]; print(*s,len(L)); P_=[x[0].name.split(' ')[2] for x in L]
    for where in sorted(set(P_)):
        Q=[x for x in L if x[0].name.split(' ')[2]==where]; row(where+' all',Q)
        for title,j in(('hand',-1),('along',1),('slower',0),('lean',3)):
            for w in sorted({x[0].name.split(' ')[j] for x in Q}): row(f' {where} {w}',[x for x in Q if x[0].name.split(' ')[j]==w])
if 'each' in MY:
    for r,d in R:
        if d.get('c20') is not None: print(r.sea,r.wave,r.arm,r.name,{k:(round(v,2) if isinstance(v,float) else v) for k,v in d.items() if k in('over','last','top','above','c20','c45','level','below','wmax','w0','wk','quick','up')})
