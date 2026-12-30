# q2: does the weight over the rear foot bring the board round on the new hull? z2's hands with the button and without one (n: the stance let go and the stick over at the same moments), as they are and with the hips going back
# from 0.35 s before the face stands 10 degrees steep under the board (read off the same hand's ride without it, TAG=ARM; from the hand's begin where the face never came) until the nose is 45 below: h18 0.18 m, h32 0.315 m (over the rear foot);
# t10: the player's own right stick all the way back instead. usage: plansq2.py FOLDER TAG=ARM SEA WAVE
import json,sys
sys.path.insert(0,sys.path[0].replace('/plans','/tools')); a=list(sys.argv); sys.argv=['x','none']
from joint import *
B,(tag,arm),sea,wave=a[1],a[2].split('='),a[3],int(a[4]); at={}
for r in runs(tag,[sea]):
    if r.wave!=wave or r.arm!=arm or r.name.startswith('trunk'): continue
    x,y,z,w=(r.c(k) for k in('qx','qy','qz','qw')); nose=np.stack([2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)],1); hor=np.maximum(np.hypot(nose[:,0],nose[:,2]),1e-6)
    along=np.degrees(np.arctan((r.c('slopeX')*nose[:,0]+r.c('slopeZ')*nose[:,2])/hor)); sn=np.nonzero(r.c('snap')>0.05)[0]
    if not len(sn): continue
    ok=np.nonzero((along>10)&(np.arange(len(r.t))>=sn[0]))[0]; at[r.name]=round(max(0.,float(r.t[ok[0]]-r.t[sn[0]])-.35),3) if len(ok) else 0.
Z=json.load(open(B+'/plans/z2.json')); P=[p for p in Z if not p.get('from')]
for p in Z:
    if not p.get('from') or p['name'] not in at: continue
    t=at[p['name']]; bare=[{k:v for k,v in s.items() if k!='snap'} for s in p['steps']]; trim=[{**s,**({'trim':[-1,t,.15]} if i==0 else {'trim':0} if i==len(p['steps'])-1 else {})} for i,s in enumerate(p['steps'])]
    P+=[{**p,'name':f"{p['name']} {g}",'set':s,'steps':st} for g,s,st in (('h18',{'behind':[.18,t]},p['steps']),('h32',{'behind':[.315,t]},p['steps']),('t10',{},trim),('n0',{},bare),('n32',{'behind':[.315,t]},bare))]
json.dump(P,open(f'{B}/plans/q2{sea}{wave}.json','w')); print(len(P),'at',sorted(at.values()))
