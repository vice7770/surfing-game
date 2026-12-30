# filmjob.py TAG ARM "hand" SEA:WAVE NAME swell seed: the film job of a stored ride: its fingers step by step
import json,sys,os; tag,arm,hand,sw,name,swell,seed=sys.argv[1:]; sea,wave=sw.split(':'); sys.argv=['x']; sys.path.insert(0,'.')
from lib import *
r=next(r for r in runs(tag,[sea]) if r.arm==arm and r.name==hand and r.wave==int(wave)); t=r.t-0; H=np.stack([r.c(k) for k in('stick','l2','r2','snap')],1); K=[]; last=None
for i in range(len(t)):
    h=[round(float(x),4) for x in H[i]]
    if h!=last: K.append([round(max(0.,float(t[i])-.002),4),*h,1e-6]); last=h
T=os.environ['TT']; json.dump({'swell':swell,'seed':int(seed),'before':4,'rides':[{'placed':r.placed,'name':name,'hand':{'keys':K},'seconds':8,'tail':2.5}]},open(f'{T}/film/job-{name}.json','w')); print(name,r.placed,len(K),'keys, begins',r.begins,'fell',r.fell); print(K[:8],K[-4:])
