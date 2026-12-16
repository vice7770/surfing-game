"""forces.py <root/arm/grp> <sea> <line> <t0>: from the stick on (t0 s after the stand), toward the turn: lean, roll, course turned, slip, the water's roll on the board by source, the rider's roll on it, the feet, the sideways pull"""
import json,sys,math,statistics as st
w=lambda a:(a+180)%360-180
p,sea,line,t0=sys.argv[1:5]; t0=float(t0)
R=[]
for l in open(f'runs/{p}/big_s{sea}.jsonl'):
    if '"ride"' not in l[:20]: continue
    d=json.loads(l)
    if line in d['script'] and len(d['v'])>60*(t0+1.2) and d['v'][36]>=4.5: R.append(d)
print(p,sea,line,len(R),'rides')
K=60
for t in [0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1,1.1,1.2,1.3,1.4,1.5,1.75,2]:
    i=int(round((t0+t)*60)); i0=int(round(t0*60)); o=[]
    for d in R:
        if len(d['v'])<=i+5: continue
        s=-1 if d['script'].endswith('R') else 1
        c=lambda j: math.degrees(math.atan2(d['px'][j+4]-d['px'][j-4],d['pz'][j+4]-d['pz'][j-4]))
        gs=math.hypot(d['px'][i+4]-d['px'][i-4],d['pz'][i+4]-d['pz'][i-4])/(8/60)
        j=max(5,i); cr=w(c(min(j+5,len(d['px'])-5))-c(max(4,j-5)))/(10/60)  # deg/s of the path over the ground
        ph=d['phys'][i]
        o.append((s*d['b'][i],s*d['r'][i],s*w(d['h'][i]-d['h'][i0]),s*w(c(max(4,i))-c(max(4,i0))),s*cr,math.radians(s*cr)*gs,s*ph[8],-s*(ph[0]),-s*ph[3],-s*ph[1],-s*ph[4],d['cp'][i][0],d['ld'][i],d['sl'][i],gs*3.6,ph[12],ph[11]))
    if not o: break
    m=[st.median(q[k] for q in o) for k in range(len(o[0]))]
    print(f't {t:4.2f} n{len(o):2d} lean {m[0]:5.1f} roll {m[1]:5.1f} nose {m[2]:5.1f} path {m[3]:5.1f} | pulls {m[5]:5.2f} m/s2, the lean would carry {9.81*math.tan(math.radians(m[0])):5.2f} | slide {m[6]:5.1f} | roll on the board: hull {m[7]:5.0f} fins,rail,skin {m[8]:5.0f} added {m[9]:5.0f} feet {m[10]:5.0f} | foot {m[11]:.3f} push {m[12]:.2f} slope {m[13]:4.1f} ground {m[14]:3.0f} wet {m[15]:.2f} nose up {m[16]:.0f}')
