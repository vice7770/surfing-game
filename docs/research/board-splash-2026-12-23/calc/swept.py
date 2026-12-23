# The cut a turning board really sweeps: every wetted station carried along the curved path, then left to close.
import json,sys,math
src=open('groove2.py').read(); exec(src[:src.index("E=float(")])
E=.5; data=json.load(open('hull.json')); out=[]
for c in data:
    if c['lean']==0: continue
    V=c['V']; b=math.radians(c['lean']); R=V/math.radians(c['yaw']); sl=math.radians(c['slip'])
    prof=[0.0]*N; age=[0.0]*N
    if max(max(r['left'],r['right']) for r in c['rows'])>.6: print(f"{c['name']} V{V} lean {c['lean']}: does not carry the weight, sinks"); continue
    single=0
    for r in c['rows']:
        z=r['z']; xc=z*math.sin(sl)-z*z/(2*R); w=r['beam']*math.cos(b)/2; a=0
        for i,x in enumerate(xs):
            if abs(x-xc)<=w:
                d=r['right']+(r['left']-r['right'])*(x-xc+w)/(2*w)
                if d>0: a+=d*dx
                if d>prof[i]: prof[i]=d
        single=max(single,a)
    area=sum(prof)*dx; idx=[i for i in range(N) if prof[i]>0.005]; i0,i1=idx[0],idx[-1]; wide=(i1-i0+1)*dx
    thrown=sum(q['flux'] for q in c['sheets']); push=1025*area*V
    ridge=max(0,push-thrown)/1025/V; eta=[-p for p in prof]
    W=E*V*math.sin(math.radians(c['trim'])); w=[-W if p>0.005 else 0 for p in prof]
    ln=max(.12,.6*wide)
    for i in range(0,i0): s=(i0-i)*dx/ln; eta[i]+=.7*ridge/ln*math.exp(-s)   # outside of the turn
    for i in range(i1+1,N): s=(i-i1)*dx/ln; eta[i]+=.3*ridge/ln*math.exp(-s)
    r=run(eta,w); deep=max(prof); vol=[]
    # the middle by weight of the cut
    m=sum(i*p for i,p in enumerate(prof))/sum(prof); im=int(round(m))
    mids=[(t,e[im]) for t,e in r]; cl=None
    for (t0,a0),(t1,a1) in zip(mids,mids[1:]):
        if a0<0<=a1: cl=t0+(t1-t0)*(-a0)/(a1-a0); break
    half=None; lows=[(t,min(e[i0:i1+1])) for t,e in r]
    for (t0,a0),(t1,a1) in zip(lows,lows[1:]):
        if a0<-.5*deep<=a1: half=t0+(t1-t0)*(-.5*deep-a0)/(a1-a0); break
    top=max((max(e[i0:i1+1]),t) for t,e in r)
    print(f"{c['name']:5s} V{V} lean {c['lean']} yaw {c['yaw']} R {R:.1f} m: deepest {100*deep:.0f} cm, wide {100*wide:.0f} cm (one slice {1e4*single:.0f} cm2, swept {1e4*area:.0f}), pushed {push:.0f} kg/s, law throws {thrown:.0f} = {thrown/push:.2f}, ridge {70*ridge/ln:.0f} cm; half as deep after {half or 0:.2f} s = {V*(half or 0):.1f} m, level {cl or 0:.2f} s = {V*(cl or 0):.1f} m, comes up {100*top[0]:.0f} cm at {V*top[1]:.1f} m")
