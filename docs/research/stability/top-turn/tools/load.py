# load.py TAG [ARM] [SEA:WAVE] : by the last word of the hand: the feet's load round the highest nose, the hips' quickest rise, the legs' path; beside the clips
import sys,os; a=sys.argv[1:]; sys.path.insert(0,'.'); sys.argv=['x','x']
src=open('kicks.py').read().split("if a[1]=='arms'")[0]; A=a; exec(src); a=A
S=(-.3,-.2,-.1,0,.1,.2,.3,.4); G=defaultdict(list)
for r in runs(a[0],None):
    if r.name.startswith('trunk') or (len(a)>1 and a[1]!='-' and r.arm!=a[1]) or (len(a)>2 and f'{r.sea}:{r.wave}' not in a[2].split(',')): continue
    d=more(look(r),r)
    if not d['thrown'] or d.get('topt') is None: continue
    i=int(np.searchsorted(r.t,d['over']-1e-3)); k=i+int(round(d['topt']*60)); n=len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3)); L=np.convolve(r.c('load'),np.ones(3)/3,'same'); hy=np.convolve(r.c('hy'),np.ones(5)/5,'same'); vy=np.gradient(hy,1/60); e=r.c('ext')
    f=lambda A,s:float(A[k+int(round(s*60))]) if 0<=k+int(round(s*60))<n else None
    x=dict(c45=d.get('c45'),c20=d.get('c20'),topt=d['topt'],rise=float(vy[max(3,k-36):min(n-3,k+18)].max()) if min(n-3,k+18)>max(3,k-36) else None,board=None)
    for s in S: x[f'l{s}']=f(L,s); x[f'e{s}']=f(e,s)
    x['vmax']=float(L[max(0,k-24):min(n,k+3)].max()); w=r.name.split(' ')[-1]; G[w].append(x); 
print('clips 52-54'.ljust(14),'load at',' '.join(f'{s:+.1f}' for s in S),'| 1.75 1.44 0.80 0.76 0.46 0.01 0.00 0.60 | rise 3.0 m/s')
for w,Q in G.items():
    for nm,L in((w,Q),(w+' 45',[x for x in Q if x['c45'] is not None])):
        if not L: continue
        m=lambda k,z=2:F(mid([x[k] for x in L if x.get(k) is not None]),z)
        print(f"{nm:14s} {len(L):3d} rides | load {' '.join(m(f'l{s}') for s in S)}, most before {m('vmax')} | rise {m('rise',1)} m/s | legs {' '.join(m(f'e{s}') for s in S)} | highest {m('topt')} s after the stick | 20/45 {sum(x['c20'] is not None for x in L)}/{sum(x['c45'] is not None for x in L)} to 45 {m('c45')}")
