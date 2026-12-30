# limits.py TAG WORD: of the throws of a word that come 20 below: in which part of the way over which limit is reached
import sys,os; a=sys.argv[1:]; sys.path.insert(0,'.'); sys.argv=['x','x']
src=open('kicks.py').read().split("if a[1]=='arms'")[0]; A=a; exec(src); a=A
B=defaultdict(list); W={'old side, more than 10 over':lambda l:l>10,'10 before to 0':lambda l:0<l<=10,'0 to 10 over':lambda l:-10<l<=0,'10 to 25 over':lambda l:-25<l<=-10,'25 to 40 over':lambda l:-40<l<=-25}
for r in runs(a[0],None):
    if r.name.startswith('trunk') or not r.name.endswith(' '+a[1]): continue
    d=more(look(r),r)
    if d.get('c20') is None: continue
    i=int(np.searchsorted(r.t,d['over']-1e-3)); n=len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3)); e=min(n,i+60); s=np.sign(r.c('bank')[i]) or 1; l=r.c('bank')*s
    v=np.hypot(r.c('vx'),r.c('vz')); way=np.unwrap(np.arctan2(r.c('vz'),r.c('vx'))); turn=np.abs(np.gradient(way,1/60)); hold=np.degrees(np.arctan(v*turn/9.81))
    for k,f in W.items():
        J=[j for j in range(i,e) if f(l[j])]
        if len(J)<2: continue
        J=np.array(J)
        B[k].append(dict(t=len(J)/60,edge=float((r.c('margin')[J]<.05).mean()),grip=float((r.c('grip')[J]>.95).mean()),load=float(np.median(r.c('load')[J])),hold=float(np.median(hold[J])),rate=float(np.median(np.abs(np.gradient(l,1/60)[J])))))
for k in W:
    L=B[k]; g=lambda q,p=1,z=0:F(p*mid([x[q] for x in L]),z)
    print(f"{k:28s} {len(L):3d} rides | {g('t',1,2)} s there | at the sole's edge {100*np.mean([x['edge'] for x in L]):.0f} % of the time | slipping {100*np.mean([x['grip'] for x in L]):.0f} % | load {g('load',1,2)} | body goes over at {g('rate')} deg/s | the way's own turning would hold {g('hold')} deg of lean")
