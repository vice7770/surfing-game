# short.py "NAMEFILTER" RUN=label … : plan minus board and plan minus body after a full stick, by time and by load
import json,os,sys,numpy as np
from statistics import median
B=os.environ['TF']+'/runs/'
P=[]
for x in sys.argv[1:]:
    run,n=x.split('='); p=B+run; L=[json.loads(l) for l in open(p+'.jsonl') if l.strip()]; cols=next(d['columns'] for d in L if 'columns' in d); C={k:i for i,k in enumerate(cols)}; W=len(cols); m=np.fromfile(p+'.f32',dtype=np.float32); m=m[:len(m)//W*W].reshape(-1,W); R=[]
    for d in L:
        if d['kind']!='ride' or d.get('stand') is None: continue
        q=m[d['at']:d['at']+d['count']]; s=q[:,C['stick']]; on=np.abs(s)>.05
        if not on.any(): continue
        b=int(np.argmax(on)); 
        if abs(s[min(len(q)-1,b+15)])<.98: continue
        sg=np.sign(s[b+15]); e=b
        while e<len(q) and np.sign(s[e])*sg>=0 and abs(s[e])>.9 or e<b+12: e+=1
        ph=q[:,C['phase']]; f=np.nonzero(ph[b:]!=ph[b])[0]; e=min(e,b+int(f[0]) if len(f) else len(q)); R.append((q,b,e,-sg,d))
    print(n,len(R),'full sticks')
    for t in (.4,.5,.6,.7,.8,.9,1.0,1.1,1.2,1.4):
        r=[(q[b+int(t*60)],g) for q,b,e,g,d in R if b+int(t*60)<e]
        if len(r)<4: break
        v=lambda c:np.array([a[C[c]]*g for a,g in r]); w=lambda c:np.array([a[C[c]] for a,g in r]); D=lambda z,f='.0f':format(float(np.median(z)),f)
        print(f"  {t:.1f} s {len(r):3d}: aim {D(v('aimLean'))} plan {D(v('planLean'))} body {D(v('bank'))} | plan roll {D(v('planRoll'))} board {D(v('roll'))} | short: board {D(v('planRoll')-v('roll'))} ({np.percentile(v('planRoll')-v('roll'),25):.0f}..{np.percentile(v('planRoll')-v('roll'),75):.0f}) body {D(v('planLean')-v('bank'))} | load {D(w('load'),'.2f')} feet {D(v('copx')*1000)} mm ankle {D(v('sentAnkle'),'.1f')} go {D(w('go'),'.2f')} v {D(np.hypot(w('vx'),w('vz')),'.1f')}")
    X=[];Y=[];Z=[]
    for q,b,e,g,d in R:
        k=slice(b+42,min(e,b+67)); X+=list(q[k,C['load']]); Y+=list((q[k,C['planRoll']]-q[k,C['roll']])*g); Z+=list((q[k,C['planLean']]-q[k,C['bank']])*g)
    X,Y,Z=map(np.array,(X,Y,Z)); 
    if len(X)>20:
        qs=np.percentile(X,(0,25,50,75,100)); print('   .7 to 1.1 s by load: '+', '.join(f"{a:.2f}..{c:.2f}: board {np.median(Y[(X>=a)&(X<=c)]):.0f} body {np.median(Z[(X>=a)&(X<=c)]):.0f}" for a,c in zip(qs,qs[1:])),f"| r board-load {np.corrcoef(X,Y)[0,1]:.2f}")
