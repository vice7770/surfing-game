# feet.py <run,…>: what the board gives the feet by speed: press off the middle per degree of roll on the water; and at the last moment the capture point was still over the feet's press (start of the fall), the state
import os,json,sys,numpy as np,warnings,collections; warnings.simplefilter('ignore')
R=os.environ['RUNS'].rstrip('/')+'/'; D=[]; F=[]
for run in sys.argv[1].split(','):
    L=[json.loads(l) for l in open(R+run+'.jsonl')]; C=L[0]['columns']; c={k:i for i,k in enumerate(C)}; m=np.memmap(R+run+'.f32',dtype=np.float32,mode='r').reshape(-1,len(C))
    for d in L:
        if d['kind']!='ride' or d['count']<20: continue
        e=d['count'] if d['fell'] is None else int(round(d['fell']*60)); x=np.array(m[d['at']:d['at']+e],float); g=lambda k:x[:,c[k]]
        rr=np.gradient(g('wroll'))*60
        for k in range(10,e-2,2):
            if g('load')[k]>.6 and abs(rr[k])<40: D.append((g('through')[k],g('wroll')[k],g('copx')[k]*100))
        if d['fell'] is not None:
            s=np.sign(g('bank')[-1]); out=s*(g('cx')-g('copx'))*100
            k=len(out)-1
            while k>0 and out[k]>1: k-=1
            F.append((d['fell'],d['fell']-g('t')[k],g('through')[k],s*g('bank')[k],s*g('wroll')[k],s*g('copx')[k]*100,-s*g('ankle')[k],-s*g('swing')[k],g('share')[k],g('heading')[k],s*(g('roll')[k]-g('wroll')[k])))
D=np.array(D); print('speed  n | cm off the middle per degree of roll (|roll|<25) | cm at roll 5-10, 10-20, 20-30, 30-45')
for a,b in ((1,2),(2,3),(3,4),(4,5),(5,6),(6,7),(7,9)):
    q=D[(D[:,0]>=a)&(D[:,0]<b)]; w=q[abs(q[:,1])<25]
    if len(w)<20: continue
    z=[np.median((np.sign(q[:,1])*q[:,2])[(abs(q[:,1])>=u)&(abs(q[:,1])<v)]) if ((abs(q[:,1])>=u)&(abs(q[:,1])<v)).sum()>8 else np.nan for u,v in ((5,10),(10,20),(20,30),(30,45))]
    print(f'{a}-{b} {len(q):5d} | {(w[:,1]*w[:,2]).sum()/(w[:,1]**2).sum():5.2f} | '+' '.join(f'{v:5.1f}' for v in z))
F=np.array(F); print(f'{len(F)} falls; the start of each (last time the feet pressed as far out as the capture point was)')
for i,k in enumerate(('fell','before the fall','speed through','lean','roll on water','press cm','ankle asked','hips','share','heading','tilt')): print(f'  {k:16s} quarter {np.nanpercentile(F[:,i],25):6.1f} middle {np.nanmedian(F[:,i]):6.1f} quarter {np.nanpercentile(F[:,i],75):6.1f}')
print('starts under 5 m/s:',(F[:,2]<5).mean(),' in the first .5 s:',((F[:,0]-F[:,1])<.5).mean(), 'fell within .8 s', (F[:,0]<.8).mean())
