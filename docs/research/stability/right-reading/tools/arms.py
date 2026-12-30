# arms.py <run,run,...> [base arm] [-v]: rides of every arm beside the base arm's: how long they last, better / worse by name, the first turn's angle and pull over the time both of a pair stand; every wave once
import os,json,sys,hashlib,collections,numpy as np,warnings
warnings.simplefilter('ignore'); R=os.environ['RUNS']+'/'; V='-v' in sys.argv; a=[x for x in sys.argv[1:] if x!='-v']; runs=a[0].split(','); base=a[1] if len(a)>1 else 'today'; END=8.0
T={}; order=[]
def smooth(v,k): return np.convolve(np.pad(v,(k//2,k-1-k//2),mode='edge'),np.ones(k)/k,'valid')
for run in runs:
    sea=run.split('-')[1].split('_')[0]; L=[json.loads(l) for l in open(R+run+'.jsonl') if l.strip()]; cols=next(d['columns'] for d in L if d.get('columns')); c={k:i for i,k in enumerate(cols)}; m=np.memmap(R+run+'.f32',dtype=np.float32,mode='r').reshape(-1,len(cols))
    assert any(d.get('kind')=='done' for d in L),run+' is not finished'
    for d in L:
        if d.get('kind')!='ride' or d['arm']=='trunk': continue
        if d['arm'] not in order: order.append(d['arm'])
        x=np.asarray(m[d['at']:d['at']+d['count']],float); g=lambda k:x[:,c[k]]; t=g('t'); f=d['fell']; e=len(t) if f is None else min(len(t),int(np.searchsorted(t,f-1e-6)))
        q=[g(k) for k in('qx','qy','qz','qw')]; nx=2*(q[0]*q[2]+q[3]*q[1]); nz=1-2*(q[0]**2+q[1]**2); yaw=np.unwrap(np.arctan2(nz,-nx)) if len(t) else np.zeros(0)
        v=np.hypot(g('vx'),g('vz')); dt=1/60; rate=np.gradient(yaw,dt) if len(t)>2 else np.zeros(len(t)); pull=smooth(rate*v/9.81,15) if len(t)>15 else rate*0
        T[(sea,d['wave'],d['name'],d['arm'])]=dict(f=END if f is None or f>END else f,fell=f,cause=d['test'],t=t[:e],yaw=np.degrees(yaw[:e]),pull=pull[:e],v=v[:e],stick=g('stick')[:e],h=hashlib.md5(x[:e,:18].tobytes()).hexdigest(),out=d.get('out'),reads=d.get('reads'),load=g('load')[:e])
waves=sorted({k[:2] for k in T}); names=[]
for k in T:
    if k[2] not in names: names.append(k[2])
# the same ride written twice (in the base arm) is one ride
twice={}; keep=[]
for w in waves:
    seen={}
    for n in names:
        r=T.get((*w,n,base)); 
        if r is None: continue
        if r['h'] in seen: twice[(*w,n)]=seen[r['h']]; continue
        seen[r['h']]=n; keep.append((*w,n))
md=lambda q:float(np.median(q)) if len(q) else float('nan')
print(f'{len(waves)} waves, {len(names)} hands, {len(keep)} different rides an arm'+(f', {len(twice)} written twice left out' if twice else '')+f' | left the recorded water: {sum(1 for r in T.values() if r["out"])}')
def first(r):
    s=np.where(np.abs(r['stick'])>.1)[0]
    return None if not len(s) else int(s[0])
def table(sel,label):
    print(label)
    B={k:T[(*k,base)] for k in sel}
    for arm in order:
        A={k:T[(*k,arm)] for k in sel if (*k,arm) in T}; n=len(A)
        if not n: continue
        up=lambda s:sum(r['f']>=s-1e-6 for r in A.values()); w=collections.defaultdict(list)
        for k,r in A.items(): w[k[:2]].append(r['f'])
        dif={k:A[k]['f']-B[k]['f'] for k in A}; bet=[k for k in dif if dif[k]>.25]; wor=[k for k in dif if dif[k]<-.25]; net5=sum(A[k]['f']>=5-1e-6 for k in A)-sum(B[k]['f']>=5-1e-6 for k in A)
        ang1=[];ang2=[];pk=[];pkb=[];spd=[]
        for k in A:
            r,b=A[k],B[k]; i=first(b)
            if i is None: continue
            e=min(len(r['t']),len(b['t']))
            for s,o in((60,ang1),(120,ang2)):
                if i+s<e: o.append((abs(r['yaw'][i+s]-r['yaw'][i]),abs(b['yaw'][i+s]-b['yaw'][i])))
            j=slice(i,max(i,min(e-12,i+180)))
            if j.stop-j.start>30: 
                p=np.abs(r['pull'][j]); q=np.abs(b['pull'][j]); pk.append(p.max()); pkb.append(q.max()); spd.append(r['v'][j][int(p.argmax())])
        a1=np.array(ang1);a2=np.array(ang2)
        print(f"  {arm:10s} n {n:3d} | up at 2.5 s {up(2.5):3d}, 5 s {up(5):3d}, 8 s {up(8):3d} | middle fall (wave by wave) {md([md(v) for v in w.values()]):.2f} s | later by .25 s {len(bet):3d}, sooner {len(wor):3d}, net at 5 s {net5:+d} ({100*net5/n:+.1f} of 100) | round after 1 s {md(a1[:,0]) if len(a1) else float('nan'):.1f} ({md(a1[:,1]) if len(a1) else float('nan'):.1f}), 2 s {md(a2[:,0]) if len(a2) else float('nan'):.1f} ({md(a2[:,1]) if len(a2) else float('nan'):.1f}; {len(a2)}) | pull {md(pk):.2f} ({md(pkb):.2f}) g at {md(spd):.1f} m/s")
        if V and arm!=base and label.startswith('all'):
            for nm,q in(('sooner',wor),('later',bet)): print('      ',nm,'; '.join(f"{k[0]} w{k[1]} {k[2]} {B[k]['f']:.2f}>{A[k]['f']:.2f}" for k in sorted(q,key=lambda k:dif[k])))
table(keep,'all')
for s,l in(('b','Big'),('m','Medium')): table([k for k in keep if k[0][0]==s],l)
for g0 in('straight','turn','pump'):
    if any(k[2].startswith(g0) for k in keep): table([k for k in keep if k[2].startswith(g0)],g0)
print('by wave, up at 5 s / middle fall:')
for w in waves:
    q=[k for k in keep if k[:2]==w]; print('  ',w[0],'wave',w[1],f'({len(q)})',' | '.join(f"{arm} {sum(T[(*k,arm)]['f']>=5-1e-6 for k in q)} / {md([T[(*k,arm)]['f'] for k in q]):.2f}" for arm in order))
print('waves on which an arm has more / as many / fewer up at 5 s than',base,':',' | '.join(f"{arm} "+'/'.join(str(sum(s(sum(T[(*k,arm)]['f']>=5-1e-6 for k in keep if k[:2]==w)-sum(T[(*k,base)]['f']>=5-1e-6 for k in keep if k[:2]==w)) for w in waves)) for s in(lambda d:d>0,lambda d:d==0,lambda d:d<0)) for arm in order if arm!=base))
