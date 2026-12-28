import json,math,sys
from collections import defaultdict
# the best 0.8 s of the low turn of each ride: heading gained and the pull in g; the share of the times of letting R2 go that reach the clips (69 degrees and more in 0.8 s, 1.23 g and more)
S=defaultdict(list)
for f in sys.argv[1:]:
  for l in open(f):
    q=json.loads(l)
    if 'rows' not in q: continue
    R=q['rows']; H=[]; way=-1; tl=[]
    for r in R:
        x,y,z,w=r['lie']; n=[2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)]; up=[2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x)]
        h=math.degrees(math.atan2(-n[2],way*n[0])); H.append(h if not H else H[-1]+(h-H[-1]+180)%360-180); tl.append(math.degrees(math.asin(max(-1,min(1,way*(up[0]*n[2]-up[2]*n[0])/math.hypot(n[0],n[2]))))))
    end=len(R) if q.get('trunk') else min(len(R),int(q['t2']*60)); best=None
    for b in range(0,end-48,3):
        e=b+48; d=H[e]-H[b]; v=sum(math.hypot(r['speed'][0],r['speed'][2]) for r in R[b:e])/48; g=v*math.radians(d)/0.8/9.81
        if best is None or d>best[0]: best=(d,g,R[b]['t'],sum(r['load'] or 0 for r in R[b:e])/48,sum(tl[b:e])/48,v)
    i10=next((R[i]['t'] for i in range(end) if H[i]-H[0]>=10),None); i80=next((R[i]['t'] for i in range(end) if H[i]-H[0]>=80),None)
    S[(q['case'],q['hands'])].append((('held' if q.get('trunk') else q['t1']),best,i10,i80,q['fell']))
for k,v in S.items():
    r=[x for x in v if x[1] and x[0]!='held']; 
    print(k,'fell',[x[4] for x in v],'held:',[(round(x[1][0]),round(x[1][1],2),x[3] and round(x[3],2)) for x in v if x[0]=='held' and x[1]],'| let go at t1: deg in 0.8 s, g:',' '.join(f"{x[0]}:{x[1][0]:.0f}/{x[1][1]:.2f}" for x in r))
