"""How far the feet have to press off the middle for a degree of the board's rail, by its speed through the water: python3 -I soft.py [turn] files…
Rows ten times a second; only moments when the board's roll isn't speeding up. `turn`: those with the stick out as well."""
import json, sys, math, statistics as st
D=math.radians; args=sys.argv[1:]; turn=args[0]=='turn'
if turn: args=args[1:]
def thru(c):
    vx,vz=c[2]*math.sin(D(c[1])),c[2]*math.cos(D(c[1])); return (vx-c[21])*math.sin(D(c[0]))+(vz-c[22])*math.cos(D(c[0]))
B={}
for f in args:
    for l in open(f):
        r=json.loads(l)
        if r['kind']!='approach' or not r.get('plan') or r['face'] not in ('now',): continue
        c=r['climb']
        for i in range(3,len(c)-1):
            a,b,d=c[i-1],c[i],c[i+1]
            if (abs(b[7] or 0)>.05 and not turn) or b[15]<.6 or b[15]>1.4 or b[19]>.3: continue
            rail=[x[16]-x[12] for x in (a,b,d)]
            if abs(rail[2]-2*rail[1]+rail[0])>2.0 or abs(rail[1])>25: continue
            v=thru(b); k=2*int(v/2) if v>=0 else None
            if k is None: continue
            B.setdefault(k,[]).append((rail[1],b[14]*100,b[4]))
for k in sorted(B):
    v=B[k]
    if len(v)<60: continue
    x=[a for a,_,_ in v]; y=[b for _,b,_ in v]; mx,my=st.mean(x),st.mean(y); sxx=sum((a-mx)**2 for a in x); sxy=sum((a-mx)*(b-my) for a,b in zip(x,y)); syy=sum((b-my)**2 for b in y)
    print(f"{k} to {k+2} m/s: {len(v):5d} moments, {sxy/sxx:+.2f} cm of the feet for a degree of rail (correlation {sxy/math.sqrt(sxx*syy):+.2f}); rail, middle size {st.median([abs(a) for a in x]):.1f} deg, feet {st.median([abs(b) for b in y]):.1f} cm")
