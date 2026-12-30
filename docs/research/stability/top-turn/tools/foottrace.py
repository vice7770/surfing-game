# foottrace.py FILES -- "HAND"… : rides on one clock from the wall's foot (20 deg of water under the board): the body from plumb and against the water's slope across the way up, how fast it goes over, load, place on the wall, crest, speeds; side by side
import json,sys,numpy as np
i=sys.argv.index('--'); F,H=sys.argv[1:i],sys.argv[i+1:]; D={}
for f in F:
    L=[json.loads(l) for l in open(f)]; C=L[0]['columns']; W=len(C); M=np.memmap(f[:-6]+'.f32',dtype=np.float32,mode='r')
    for d in L[1:]:
        if d.get('name') in H: D[d['name']]=(C,np.array(M[d['at']*W:(d['at']+d['count'])*W],float).reshape(-1,W),d)
R=[]
for h in H:
    C,x,d=D[h]; c=lambda k:x[:,C.index(k)]; t=c('t'); k0=np.where(c('snap')>.05)[0][0]; k=k0+int(np.where(c('tilt')[k0:]>=20)[0][0]); q=[c(n) for n in ('qx','qy','qz','qw')]
    up=np.degrees(np.arctan2(2*(q[1]*q[2]-q[3]*q[0]),-2*(q[0]*q[2]+q[3]*q[1]))); ab=np.degrees(np.arctan2(-(1-2*(q[0]**2+q[1]**2)),-2*(q[0]*q[2]+q[3]*q[1]))); hang=np.degrees(np.arctan2(c('hz')-c('z'),c('hy')-c('y'))); rate=np.gradient(hang,t); side=np.degrees(np.arctan2(c('slopeZ'),1)) 
    R.append(dict(n=h,t=t-t[k],up=up,ab=ab,hang=hang,rate=rate,side=side,load=c('load'),face=c('face'),v=c('through'),vz=c('vz'),vy=c('vy'),grip=c('grip'),tilt=c('tilt'),wet=c('wetted'),ahead=c('ahead'),fell=(d['fell'] or 99)-t[k],test=d.get('test'),spin=c('spin')))
for r in R: print(f"{r['n']:28s} foot {0:.0f}, highest {r['up'][(r['t']>0)&(r['t']<.45)].max():.0f}, falls +{r['fell']:.2f} {r['test']}")
for key,nm,fm in (('up','nose, beach','4.0f'),('ab','nose, above','4.0f'),('hang','body from plumb','4.0f'),('side','water toward the beach, deg','4.0f'),('rate','body deg/s','4.0f'),('load','load','4.2f'),('face','place','4.2f'),('v','speed','4.1f'),('vz','to the beach m/s','4.1f'),('vy','up m/s','4.1f'),('wet','board in the water','4.2f')):
    print(nm); print('     s  '+' '.join(f'{x:5.2f}' for x in np.arange(-.15,.56,.05)))
    for r in R:
        print('  '+r['n'][5:9]+r['n'][11:].replace(' 10.','/').replace(' 0.','/')[:9]+' '+' '.join((f"{r[key][int(np.argmin(np.abs(r['t']-x)))]:{fm}}".rjust(5) if x<r['fell'] else '    -') for x in np.arange(-.15,.56,.05)))
