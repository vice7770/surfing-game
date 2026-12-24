# live-plan.py: from live-tracks.json, what live.mjs looks at: where the surfer is put before a crest every 6.7 s (as planB.py), and
# the crest a camera stays before, one after the other. One row: sea's second, z, which crest.
import json
R=json.load(open('live-tracks.json'))
def plan(X):
    T=[]
    # Follow the crests from moment to moment: they run toward the beach (+z) at 2 to 11 m/s.
    for r in R:
        rows=[]
        for x,z,h in sorted((o for o in r['o'] if o[0]==X),key=lambda v:v[1]):
            if rows and z-rows[-1][0]<3: rows[-1]=(z,max(h,rows[-1][1])) if h>rows[-1][1] else rows[-1]
            else: rows.append((z,h))
        for z,h in rows:
            near=[t for t in T if 0<r['sea']-t[-1][0]<0.8 and -0.8<z-t[-1][1]-6*(r['sea']-t[-1][0])<5*(r['sea']-t[-1][0])+0.8]
            if near: min(near,key=lambda t:abs(z-t[-1][1]-6*(r['sea']-t[-1][0]))).append((r['sea'],z,h))
            else: T.append([(r['sea'],z,h)])
    T=[t for t in T if t[-1][0]-t[0][0]>2.5]
    ride=[]; t=R[0]['sea']+3
    while t<max(r['sea'] for r in R):
        live=[c for c in T if c[0][0]+0.6<=t<=c[-1][0]-2]
        if not live: t+=0.5; continue
        c=max(live,key=lambda c:max(h for s,z,h in c if abs(s-t)<0.6)); s,z,h=min(c,key=lambda v:abs(v[0]-t))
        ride.append(dict(at=round(s,2),place=dict(x=X,z=round(z+2,1),heading=0,speed=6,phase='standing',followSurface=True),height=h)); t+=6.7
    # Only while a crest is high and well out: worn ones carry little foam. Where there is none the camera waits at the next one's place.
    path=[]; n=0; t=R[0]['sea']; good=[[v for v in c if v[1]<-45 and v[2]>1.05] for c in T]; good=[c for c in good if c and c[-1][0]-c[0][0]>2.5]
    while True:
        ahead=[c for c in good if c[-1][0]>t+2]
        if not ahead: break
        c=min(ahead,key=lambda c:(max(t,c[0][0]),-max(v[2] for v in c)))
        for s_,z,h in c:
            if s_>=t: path.append([round(s_,3),z,n])
        t=path[-1][0]+0.01; n+=1
    # A camera is steady: each crest's way is a straight line through what was seen of it, a second at a time.
    steady=[]
    for k in range(n):
        P=[p for p in path if p[2]==k]
        for s,z,_ in P:
            W=[p for p in P if abs(p[0]-s)<=0.8]; ms=sum(p[0] for p in W)/len(W); mz=sum(p[1] for p in W)/len(W); d=sum((p[0]-ms)**2 for p in W); v=sum((p[0]-ms)*(p[1]-mz) for p in W)/d if d else 0
            steady.append([s,round(mz+v*(s-ms),2),k])
    return dict(x=X,ride=ride,path=steady),T,n
# The place along the beach where a tall crest is there for most of the time looked at, the close ones (311 to 367 s) counted twice.
def worth(P):
    seen=[(s,k) for s,_,k in P[0]['path'] if 280<=s<=367]; gone=[b[0]-a[0] for a,b in zip(seen,seen[1:])]
    return sum((2 if s>=311 else 1)*min(g,0.5) for (s,_),g in zip(seen,gone))
best=max((plan(X) for X in sorted({o[0] for r in R for o in r['o']})),key=worth); found,T,n=best; ride,steady=found['ride'],found['path']
json.dump(found,open('live-plan.json','w')); print('at x =',found['x'])
print(len(T),'crests;',len(ride),'placements',[(p['at'],p['place']['z'],p['height']) for p in ride]); print(n,'crests looked at',[(round(min(p[0] for p in steady if p[2]==k)),round(max(p[0] for p in steady if p[2]==k))) for k in range(n)])
