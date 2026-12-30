# speedat.py "TAG:arm TAG:arm ..." [sea prefixes or names] [sticks]: the speed over the ground as the way has turned 45 and 60 degrees since the stick (the way: the direction of travel over the ground; the nose beside it), km/h, in
# rides of one wave, stance, moment and stick that all the arms have; the middle over the rides where every arm gets there, and how many get there. By the speed over the ground at the stick
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
arms=[a.split(':') for a in sys.argv[1].split()]; seas=sys.argv[2].split(',') if len(sys.argv)>2 else None; sticks=sys.argv[3].split(',') if len(sys.argv)>3 else ['1','0.75']
D={}
for tag,arm in arms:
    for r in runs(tag,seas):
        n=r.name.split()
        if len(n)<6 or n[0]!='count' or n[4]!=arm or n[2] not in sticks or not derive(r): continue
        T=float(n[3]); i=at(r,T)
        if i is None: continue
        go=np.degrees(np.unwrap(np.arctan2(c(r,'vz'),c(r,'vx')))); w=-(r.nose[i:]-r.nose[i]); g=go[i:]-go[i]; g=g*np.sign(np.dot(g,w) or 1); q=dict(v0=3.6*r.vg[i])
        for a in(45,60):
            for name,x in(('way',g),('nose',w)):
                k=np.nonzero(x>=a)[0]; q[name,a]=(3.6*r.vg[i+k[0]],k[0]/60) if len(k) and k[0]/60<4 else None
        D[(r.sea,r.wave,n[1],n[2],n[3]),(tag,arm)]=q
K=[k for k in sorted({k for k,_ in D}) if all((k,tuple(a)) in D for a in arms)]
print('arms:',' / '.join(' '.join(a) for a in arms)); print('| speed at the stick | stance | stick | rides | way 45: km/h (s), reached | way 60 | nose 45 | nose 60 |')
for lo,hi in((38,99),(34,38),(0,34)):
    for st in('tall','crouch','compress'):
        for sk in sticks:
            Q=[[D[k,tuple(a)] for a in arms] for k in K if k[2]==st and k[3]==sk and lo<=D[k,tuple(arms[0])]['v0']<hi]
            if not Q: continue
            out=[]
            for name in('way','nose'):
                for a in(45,60):
                    P=[[x[name,a] for x in q] for q in Q]; both=[p for p in P if all(p)]
                    out.append((' / '.join('%.0f (%.2f)'%(np.median([p[j][0] for p in both]),np.median([p[j][1] for p in both])) for j in range(len(arms))) if both else '-')+', '+'/'.join(str(sum(p[j] is not None for p in P)) for j in range(len(arms))))
            print('|','%s km/h'%('from 38' if lo==38 else '34 to 38' if lo else 'under 34'),'|',st,'|',sk,'|',len(Q),'|',' | '.join(out),'|')
