# poses.py <clipNN.json> <out> <a fitted clip, for the lengths of the bones>: the older clips' poses in the form of a fit: joints in the board's levelled heading, for bin/clip.mjs
import json,sys,numpy as np
def R(q):
    x,y,z,w=np.array(q)/np.linalg.norm(q); return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
PAR=[-1,0,1,2,3,4,3,6,7,8,9,0,11,12,13,3,15,16,17,18,0,20,21,22]
F=json.load(open(sys.argv[3]))['frames']; O=[]
for f in F:
    P=np.array(f['place'],float)@R(f['quaternion']).T; W=[R(q) for q in f['world']]; O.append([np.zeros(3) if PAR[i]<0 else W[PAR[i]].T@(P[i]-P[PAR[i]]) for i in range(24)])
O=np.array(O); print('bone lengths steady within m:',np.abs(O-O.mean(0)).max().round(4), 'local is the turn against the parent:',max(np.abs(R(f['local'][i])-(R(f['world'][i]) if PAR[i]<0 else R(f['world'][PAR[i]]).T@R(f['world'][i]))).max() for f in F[:3] for i in range(24)).round(4)); O=O.mean(0)
j=json.load(open(sys.argv[1])); fr=[]; pics=[]
for p in j['pictures']:
    W=[];Q=[]
    for i,q in enumerate(p['turns']):
        W.append(R(q) if PAR[i]<0 else W[PAR[i]]@R(q)); Q.append(np.array(p['hips'],float) if PAR[i]<0 else Q[PAR[i]]+W[PAR[i]]@O[i])
    B=R(p['board']); Q=[B.T@v for v in Q]; n=B@[0,0,1]; d=B@[0,1,0]
    fr.append(dict(place=[v.tolist() for v in Q],quaternion=p['board'],board=dict(heading=p['measures'][1],roll=p['measures'][0],pitch=p['measures'][2]))); pics.append(dict(t=p['t']))
json.dump(dict(clip=j['clip'],frames=fr,pics=pics),open(sys.argv[2],'w')); print(list(j['measures'])[:33])
