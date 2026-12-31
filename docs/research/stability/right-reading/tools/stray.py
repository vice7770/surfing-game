# stray.py: how far do the rides of each arm stray from today's on the same wave with the same hands? Middle (and 9 in 10) of the difference in the deck's roll, the lean, the heading and the board's place (less the start's own shift) at 0.5, 1, 2 and 3 s after the stand, over the pairs that both still stand. Says whether a nudge is as large a kick as the switch. RUNS = the folder
import os,json,glob,collections,numpy as np
B=os.environ['RUNS']+'/'; X={}
for r in sorted(glob.glob(B+'S2-*.jsonl')+glob.glob(B+'S3-*.jsonl')+glob.glob(B+'T-*.jsonl')+glob.glob(B+'U-*.jsonl')):
    L=[json.loads(l) for l in open(r) if l.strip()]
    if not any(d.get('kind')=='done' for d in L): continue
    cols=next(d['columns'] for d in L if d.get('columns')); c={k:i for i,k in enumerate(cols)}; m=np.memmap(r[:-5]+'f32',dtype=np.float32,mode='r').reshape(-1,len(cols)); sea=os.path.basename(r).split('-')[1].split('_')[0].split('.')[0]
    for d in L:
        if d.get('kind')!='ride' or d['arm'] in('roll','rollbody','all'): continue
        x=np.asarray(m[d['at']:d['at']+d['count']],float); g=lambda k:x[:,c[k]]; q=[g(k) for k in('qx','qy','qz','qw')]; yaw=np.degrees(np.unwrap(np.arctan2(1-2*(q[0]**2+q[1]**2),-2*(q[0]*q[2]+q[3]*q[1])))) if len(x) else np.zeros(0)
        X[(sea,d['wave'],d['name'],d['arm'])]=(g('t'),g('roll'),g('bank'),yaw,np.c_[g('x'),g('y'),g('z')],8.0 if d['fell'] is None else d['fell'])
deg=1.0 if max((np.abs(v[1]).max() if len(v[1]) else 0) for v in X.values())>4 else 180/np.pi
arms=[a for a in('rollankle','deck','on1','back1','on30','back30') if any(k[3]==a for k in X)]
for a in arms:
    out=f'{a:9s}'
    for s in(0.5,1,2,3):
        D=[]
        for k,v in X.items():
            if k[3]!=a: continue
            w=X[(*k[:3],'today')]
            if min(v[5],w[5])<s+.05: continue
            i,j=int(np.searchsorted(v[0],s-1e-4)),int(np.searchsorted(w[0],s-1e-4))
            if i>=len(v[0]) or j>=len(w[0]): continue
            D.append((abs(v[1][i]-w[1][j])*deg,abs(v[2][i]-w[2][j])*deg,abs(v[3][i]-w[3][j]),float(np.linalg.norm((v[4][i]-v[4][0])-(w[4][j]-w[4][0])))*100))
        D=np.array(D); q=lambda p:np.percentile(D,p,axis=0); a5,a9=q(50),q(90); out+=f' | {s} s n {len(D)}: roll {a5[0]:.2f} ({a9[0]:.1f}) lean {a5[1]:.2f} ({a9[1]:.1f}) heading {a5[2]:.2f} ({a9[2]:.1f}) deg, place {a5[3]:.1f} ({a9[3]:.0f}) cm'
    print(out)
