"""Ride length by stance and by wave for several laws: python3 -I bystance.py <least speed> <glob today> <law:glob> …"""
import json, sys, glob, re, collections, statistics as st
least=float(sys.argv[1])
def rd(arm,g):
    D={}
    for f in [x for q in g.split(',') for x in glob.glob(f'runs/{q}.jsonl')]:
        n=f.split('/')[-1][:-6]; m=re.search(r'([ab]?)(\d+)$',n)
        for l in open(f):
            r=json.loads(l); p=r.get('plan')
            if r['kind']=='approach' and p and 'climb' in r and r['face']==arm and r['end']!='cut off': D[(m[2],m[1] or 'a',r['wave'],r['x'],p['dir'],p.get('stance','R2'),p['deg'])]=r
    return D
A=rd('now',sys.argv[2]); u=lambda r:min(r['up'],12)
for a in sys.argv[3:]:
    n,g=a.split(':'); B=rd(n,g); out=[]
    ks=[k for k in A if k in B and (lambda c:c[2]>=least and (c[6] or 0)>=1 and c[19]<.5)(A[k]['climb'][min(2,len(A[k]['climb'])-1)])]
    for s in ('tall','L2','R2'):
        q=[(u(A[k]),u(B[k])) for k in ks if k[5]==s]
        if q: out.append(f"{s} {len(q)}: {st.mean(x for x,_ in q):.2f} -> {st.mean(y for _,y in q):.2f} (+{sum(y>x+.3 for x,y in q)}/-{sum(y<x-.3 for x,y in q)})")
    W=collections.defaultdict(list)
    for k in ks: W[(k[0],k[2])].append(u(B[k])-u(A[k]))
    w=[st.mean(v) for v in W.values()]; print(f"{n:22s} "+'; '.join(out)+f"; waves better {sum(x>.1 for x in w)}, worse {sum(x<-.1 for x in w)} of {len(w)}")
