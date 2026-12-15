"""Why the second rise is slow, from the rows. usage: python3 -I tools/why.py <folder of run.py> <the first score's folder>
D is the first score's crouch pump with no push (no bothHeld)."""
import json,sys,statistics as st
from glob import glob
full,saved=sys.argv[1:3]
def load(d):
    r={}
    for f in sorted(glob(d+'/s*.jsonl')):
        for l in open(f):
            q=json.loads(l)
            if q['k']=='m' and q['ph']=='standing': r.setdefault((q['m'],f[-8:],q['w']),{})[round(q['t']*60)]=q
    return r
med=lambda v:(st.median(v) if v else float('nan'))
C,R,D=load(full+'/C'),load(full+'/R'),load(saved+'/D')
for mv,stance in (('pumpcrouch',.195),('pump',0.)):
    print('##',mv)
    for name,src,go in (('first rise, today',C,60),('second, today',C,123),('second, switch',R,123),('first, no push',D,60),('second, no push',D,123)):
        rides=[v for k,v in src.items() if k[0]==mv and go in v and go+36 in v]
        if not rides: continue
        f0=[v[go]['dp'] for v in rides]; end=[min(v[k]['dp'] for k in range(go,go+37)) for v in rides]
        # steps until the fold starts falling: first step with the fold 5 mm under its highest so far
        lag=[];dist=[];speed=[];peak=[];t90=[];r0=[]
        for v in rides:
            d=[v[k]['dp'] for k in range(go,go+37)]
            top=max(range(37),key=lambda i:d[i]); dist.append(d[top]-min(d)); lag.append(top/60)
            s=[(d[i-2]-d[i+2])*15 for i in range(2,35)]; peak.append(max(s))
            t=next(i for i in range(37) if d[i]<=d[0]-.9*(d[0]-min(d))); t90.append(t/60)
            r0.append(min(v[k]['res'] for k in range(go,go+37)))
        print(f'{name:18} n {len(rides):2} fold at let-go {med(f0):.3f} deepest after it at +{med(lag):.2f} s; way up {med(dist):.3f} m to {med(end):.3f}; quickest {med(peak):.2f} m/s; to 90% {med(t90):.2f} s; lowest bar in the rise {med(r0):.3f}')
        print('    fold at +0 .1 .2 .3 .4 .5 .6:',' '.join(f"{med([v[go+i]['dp'] for v in rides]):.3f}" for i in range(0,37,6)),'| bar',' '.join(f"{med([v[go+i]['res'] for v in rides]):.2f}" for i in range(0,37,6)),'| lean',' '.join(f"{med([v[go+i]['ln'] for v in rides]):.0f}" for i in range(0,37,6)))
        f=lambda lvl:med([next((i/60 for i in range(37) if v[go+i]['dp']<=lvl),9) for v in rides])
        if name!='second, today' : print('    time to pass 0.30, 0.25, 0.22 m:',*(f'{f(x):.2f}' for x in (.30,.25,.22)))
    # within R: does the speed go with the lost reserve?
    prs=[]
    for k in C:
        if k[0]!=mv or k not in R: continue
        c,r=C[k],R[k]
        if not all(q in c and q in r for q in range(123,160)): continue
        mc=min(c[q]['res'] for q in range(123,160)); mr=min(r[q]['res'] for q in range(123,160))
        when=min(range(123,160),key=lambda q:r[q]['res'])
        pk=lambda v:max((v[q-2]['dp']-v[q+2]['dp'])*15 for q in range(125,158))
        prs.append((mr-mc,pk(c),pk(r),(when-123)/60,mc,mr,c[159]['dp'],r[159]['dp']))
    print('paired',len(prs),'reserve change',round(med([p[0] for p in prs]),3),'lower by >.02:',sum(p[0]<-.02 for p in prs),'| lowest at +',round(med([p[3] for p in prs]),2),'s | today bar there',round(med([p[4] for p in prs]),3),'already under .05 today:',sum(p[4]<.05 for p in prs),'zero today:',sum(p[4]<=0 for p in prs),'zero switch:',sum(p[5]<=0 for p in prs),'| peak',round(med([p[1] for p in prs]),2),round(med([p[2] for p in prs]),2))
    print('   rides at or under .248 as 2nd press:',sum(p[6]<=.2475 for p in prs),sum(p[7]<=.2475 for p in prs),' least..most fold then (switch)',round(min(p[7] for p in prs),3),round(max(p[7] for p in prs),3))
