# rise.py TAG ARM WORD : the throws by the hips' quickest rise: load round the highest nose, lean, turning, count
import sys,os; a=sys.argv[1:]; sys.path.insert(0,'.'); sys.argv=['x','x']
src=open('kicks.py').read().split("if a[1]=='arms'")[0]; A=a; exec(src); a=A
S=(-.3,-.2,-.1,0,.1,.2,.3,.4); Q=[]
for r in runs(a[0],None):
    if r.name.startswith('trunk') or r.arm!=a[1] or not r.name.endswith(' '+a[2]): continue
    d=more(look(r),r)
    if not d['thrown'] or d.get('topt') is None: continue
    i=int(np.searchsorted(r.t,d['over']-1e-3)); k=i+int(round(d['topt']*60)); n=len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3)); L=np.convolve(r.c('load'),np.ones(3)/3,'same'); hy=np.convolve(r.c('hy'),np.ones(5)/5,'same'); vy=np.gradient(hy,1/60); s0=np.sign(r.c('bank')[i]) or 1
    b=min(n-3,k+18); lo=max(3,k-36)
    if b<=lo: continue
    f=lambda A,s:float(A[k+int(round(s*60))]) if 0<=k+int(round(s*60))<n else None
    j=lo+int(np.argmax(vy[lo:b])); sp=np.gradient(r.round,1/60); g=np.linalg.norm([r.c('v'+q) for q in 'xyz'],axis=0)*3.6; tilt=np.degrees(np.arctan(np.hypot(r.c('slopeX'),r.c('slopeZ'))))
    Q.append(dict(name=f'{r.sea}:{r.wave} {r.name}',rise=float(vy[j]),at=(j-k)/60,c20=d.get('c20'),c45=d.get('c45'),alive=d['alive']-d['topt'],top=d['top'],v=float(g[i]),slope=float(tilt[lo:b].max()),**{f'l{s}':f(L,s) for s in S},**{f'b{s}':(None if f(r.c('bank'),s) is None else f(r.c('bank'),s)*s0) for s in S},**{f's{s}':f(sp,s) for s in S},**{f'k{s}':f(r.c('slip'),s) for s in S},**{f'v{s}':f(vy,s) for s in S}))
for lo,hi in((-9,1.2),(1.2,1.8),(1.8,2.5),(2.5,3.5),(3.5,9)):
    L=[q for q in Q if lo<=q['rise']<hi]
    if not L: continue
    m=lambda k,z=2:F(mid([q[k] for q in L if q.get(k) is not None]),z); w=lambda p,z:' '.join(m(f'{p}{s}',z) for s in S)
    print(f"rise {lo:4.1f} to {hi:3.1f} m/s, {len(L):3d} throws, quickest {m('at')} s from the highest | 20/45 {sum(q['c20'] is not None for q in L)}/{sum(q['c45'] is not None for q in L)} to 45 {m('c45')}, up after the highest {m('alive')} s | highest {m('top',0)}, {m('v',0)} km/h at the stick, steepest {m('slope',0)}\n     load {w('l',2)}\n     lean {w('b',0)} (+ old side)\n     turning {w('s',0)} deg/s\n     hips up {w('v',1)} m/s\n     slip {w('k',0)}")
