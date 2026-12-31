"""The way that the search for one body is measured against (README, "One body for many low turns"): the mean of what the whole rides feel, a tick a row of the plan's time, every low turn counted once.
usage: way.py <out of begins.py> <plan.json out> <plan|after> <plans whose whole rides make the way: 'own' or 'all'> [button later, throw later, ticks]
Writes the plan for `skills.py`: { x, free, rule, gap, cb, ct, s0, mean }. The mean begins 0.5 s before the plan does and ends where fewer than LEAST low turns go on."""
import json,sys
import numpy as np
O=json.load(open(sys.argv[1])); key=sys.argv[3]; P=dict(O['plans'][key]); own=sys.argv[4]=='own'; eb,et=(int(sys.argv[5]),int(sys.argv[6])) if len(sys.argv)>6 else (0,0); STEP=1/60; FROM=-30; LEAST=3
T=[t for t in O['tracks'] if not own or '|'.join(t['by'][:2])==key]
def rows(t):
    """[plan tick, 9 feels] of a ride: before the button the plan's time runs back from its first."""
    r=t['track']; k=next(i for i,x in enumerate(r) if x[1] is not None); s0=r[k][1]; out={}
    for i,x in enumerate(r):
        s=x[1] if x[1] is not None else s0-(k-i)*STEP if i<k else None
        if s is not None: out.setdefault(round(s/STEP),[]).append(x[2:9]+[x[-2],(x[-2]-r[max(0,i-3)][-2])/(3*STEP)])
    return {s:np.mean(v,axis=0) for s,v in out.items()}
by={}
for t in T: by.setdefault(t['low'],[]).append(rows(t))
def of(rs,s): v=[r[s] for r in rs if s in r]; return np.mean(v,axis=0) if v else None
M=[]; n=[]
for s in range(FROM,200):
    v=[q for q in (of(rs,s) for rs in by.values()) if q is not None]
    if len(v)<LEAST:
        if s<0: M.append(None); n.append(len(v)); continue
        break
    M.append(np.mean(v,axis=0)); n.append(len(v))
first=next(i for i,m in enumerate(M) if m is not None); M=np.array([m if m is not None else M[first] for m in M])
# three ticks' mean: a ride's own shake is not the way
M=np.array([M[max(0,i-1):i+2].mean(0) for i in range(len(M))])
P.update(s0=round(FROM*STEP,5),mean=[[round(float(x),3) for x in m] for m in M],cb=round(P['cb']-eb*STEP,4),ct=round(P['ct']-et*STEP,4))
json.dump(P,open(sys.argv[2],'w')); print(key,'the way of',sum(map(len,by.values())),'whole rides on',len(by),'low turns;',len(M),'ticks from',FROM,'; low turns a tick',n[::6])
for i in range(0,len(M),6): print(round((FROM+i)*STEP,2),[round(float(x),2) for x in M[i]])
