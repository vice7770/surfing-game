"""The turn of the rides that last today: python3 -I nosegood.py <least speed> <today lasts, s> <arm a> <glob a> <arm b> <glob b>   Those that fall soon today turn further because they fall."""
import json, sys, glob, statistics as st, re
least,last=float(sys.argv[1]),float(sys.argv[2]); a,ga,b,gb=sys.argv[3:7]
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
G=[k for k in ks if A[k]['up']>=last]; u=lambda r:min(r['up'],12)
line=[]
for T in (3,3.5,4,5,6):
    i=int(T*10); d=[k[4]*(wrap(B[k]['climb'][i][0])-wrap(A[k]['climb'][i][0])) for k in G if len(A[k]['climb'])>i and len(B[k]['climb'])>i]
    if len(d)>4: line.append(f"{T} s {st.median(d):+.0f} (worst fifth {st.quantiles(d,n=5)[0]:+.0f}, >10 less {sum(v<-10 for v in d)}/{len(d)})")
w=lambda k:(k[0],k[2])
print(f"{b}: {len(G)} rides on {len({w(k) for k in G})} waves that last {last:g} s today; with it {sum(u(B[k])>=last for k in G)} still do; nose: "+'; '.join(line))
