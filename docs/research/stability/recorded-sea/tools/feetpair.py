"""feetpair.py <root> <arm A> <arm B> <seas>: the rides of arm A that fall in the first second (before 1 s) and that arm B rides past 2 s, tenth by tenth in both arms: the push through the feet (body weights), where it presses (cm from the board's middle line, signed to the lean's side), and the two multiplied (the roll moment the feet make, cm x body weight)."""
import json,sys,statistics as st
root,A,B,seas=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4].split(',')
lim=float(sys.argv[5]) if len(sys.argv)>5 else 1.0
def load(arm):
    R={}
    for s in seas:
        for l in open(f'rs/runs/{root}/{arm}/U/big_s{s}.jsonl'):
            try: d=json.loads(l)
            except ValueError: continue
            if d['kind'] in('km','summary'): R.setdefault((s,d['wave'],d['script']),{}).setdefault(d['kind'],[]).append(d)
    return {k:v for k,v in R.items() if v.get('summary') and v.get('km')}
a,b=load(A),load(B)
f=lambda v:v['summary'][0].get('fellAfterStand')
K=[k for k in a if k in b and f(a[k]) is not None and f(a[k])<lim and (f(b[k]) is None or f(b[k])>=2)]
early=[k for k in a if f(a[k]) is not None and f(a[k])<lim]
print(f'{A}: {len(a)} rides, {len(early)} fall before {lim} s; of those {len(K)} ride past 2 s with {B}; waves',sorted({(k[0],k[1]) for k in K}))
def row(v,t):
    k=[r for r in v['km'] if t*6<=r['n']<(t+1)*6]
    if len(k)<6: return None
    p=st.mean(r['ct'][0] for r in k); s=-1 if st.mean(r['x'][2] for r in k)>0 else 1   # x[2] is the model's lean, opposite sign to the game's
    c=st.mean(r['ct'][2]*r['ct'][0] for r in k)/p*100
    return p,abs(c),p*abs(c),abs(k[-1]['x'][2])*57.3,abs(k[-1]['x'][0])*57.3,abs(k[-1]['x'][1])*57.3,k[-1]['v']
for nm,R in((A,a),(B,b)):
    print(nm)
    for t in range(0,12):
        c=[row(R[k],t) for k in K]; c=[x for x in c if x]
        if len(c)<max(2,len(K)//3): continue
        m=lambda i:st.median(x[i] for x in c)
        print(f"  {t/10:.1f}-{(t+1)/10:.1f} s n{len(c):3d}  push {m(0):.2f} (least {min(x[0] for x in c):.2f})  presses {m(1):4.1f} cm out  moment {m(2):4.1f}  lean {m(3):3.0f}  roll {m(4):3.0f}")
