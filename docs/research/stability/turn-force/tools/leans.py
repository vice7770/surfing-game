# leans.py RUN=label … : the hands of poolhands.json by class; the lean, the nose round, the lean asked and the speed 0.3 to 1.8 s after the stick, side by side
import json,os,sys,numpy as np
B=os.environ['TF']+'/runs/'
def load(run):
    L=[json.loads(l) for l in open(B+run+'.jsonl') if l.strip()]; C=next(d['columns'] for d in L if 'columns' in d); m=np.memmap(B+run+'.f32',dtype=np.float32,mode='r')
    return [d for d in L if d.get('kind')=='ride'],{k:i for i,k in enumerate(C)},m[:len(m)//len(C)*len(C)].reshape(-1,len(C))
def nose(x,c):
    q=[x[:,c[k]] for k in('qx','qy','qz','qw')]; n=np.stack([2*(q[0]*q[2]+q[3]*q[1]),0*q[0],1-2*(q[0]**2+q[1]**2)],1); return n/np.linalg.norm(n,axis=1)[:,None]
def fwd(x,c): n=nose(x,c); return (x[:,c['vx']]-x[:,c['flowx']])*n[:,0]+(x[:,c['vz']]-x[:,c['flowz']])*n[:,2]
W=[.3,.5,.7,.9,1.1,1.3,1.5,1.8]; O={}
for a in sys.argv[1:]:
    run,lab=a.split('='); R,c,m=load(run)
    for d in R:
        x=np.array(m[d['at']:d['at']+d['count']],float); on=np.nonzero(abs(x[:,c['stick']])>.05)[0]
        if not len(on): continue
        n=nose(x,c); y=np.unwrap(np.arctan2(n[:,0],n[:,2])); i=on[0]; k=d['name'].split(); sg=np.sign(np.median(x[i+20:i+50,c['bank']])) or 1
        O.setdefault((k[0],k[1] if k[0]!='run' else k[1],k[2]),{}).setdefault(lab,[]).append([(sg*x[i+int(w*60),c['bank']],abs(np.degrees(y[i+int(w*60)]-y[i])),abs(x[i+int(w*60),c['ask']]),fwd(x,c)[i+int(w*60)]) if i+int(w*60)<len(x) else (np.nan,)*4 for w in W])
print('at',W,'s after the stick: lean | nose round | asked | m/s')
for k in sorted(O):
    for l,z in O[k].items(): q=np.nanmedian(np.array(z,float),0); print('  %-22s %-5s'%(' '.join(k),l),' | '.join(' '.join(('%5.1f' if j==3 else '%4.0f')%u for u in q[:,j]) for j in range(4)))
