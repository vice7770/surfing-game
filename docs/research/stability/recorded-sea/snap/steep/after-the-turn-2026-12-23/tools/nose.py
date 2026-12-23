"""Ride length and the turn, two arms on the same surfers: python3 -I nose.py <least speed> <arm a> <glob a> <arm b> <glob b>"""
import json, sys, glob, statistics as st, re
least=float(sys.argv[1]); a,ga,b,gb=sys.argv[2:6]
def rd(arm,g):
    D={}
    for f in [x for q in g.split(',') for x in glob.glob(f'runs/{q}.jsonl')]:
        n=f.split('/')[-1][:-6]; m=re.search(r'([ab]?)(\d+)$',n)
        for l in open(f):
            r=json.loads(l); p=r.get('plan')
            if r['kind']=='approach' and p and 'climb' in r and r['face']==arm and r['end']!='cut off': D[(m[2],m[1] or 'a',r['wave'],r['x'],p['dir'],p.get('stance','R2'),p['deg'])]=r
    return D
A,B=rd(a,ga),rd(b,gb); wrap=lambda x:(x+180)%360-180
ks=[k for k in A if k in B and (lambda c:c[2]>=least and (c[6] or 0)>=1 and c[19]<.5)(A[k]['climb'][min(2,len(A[k]['climb'])-1)])]
u=lambda r:min(r['up'],12); g=[(u(A[k]),u(B[k])) for k in ks]
if not ks: print(b,"no rides yet"); sys.exit()
print(f"{b} against {a}: {len(ks)} rides, {len({(k[0],k[2]) for k in ks})} waves, {len({k[0] for k in ks})} seas; mean {st.mean(x for x,_ in g):.2f} -> {st.mean(y for _,y in g):.2f} s, longer {sum(y>x+.3 for x,y in g)}, shorter {sum(y<x-.3 for x,y in g)}; up at 5/8/10 s {'/'.join(str(sum(x>t for x,_ in g)) for t in (5,8,10))} -> {'/'.join(str(sum(y>t for _,y in g)) for t in (5,8,10))}")
for T in (3,3.5,4,5,6):
    i=int(T*10); d=[]
    for k in ks:
        x,y=A[k]['climb'],B[k]['climb']
        if len(x)>i and len(y)>i: d.append(k[4]*(wrap(y[i][0])-wrap(x[i][0])))
    if len(d)>8: q=st.quantiles(d,n=10); print(f"   nose after {T} s ({len(d)}): middle {st.median(d):+.1f}, worst and best tenth {q[0]:+.0f}, {q[8]:+.0f}; more than 10 deg less {sum(v<-10 for v in d)}, more {sum(v>10 for v in d)}")
