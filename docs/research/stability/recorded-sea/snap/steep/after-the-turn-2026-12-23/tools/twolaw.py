"""Today against one version, only on the rides that all versions have: python3 -I twolaw.py <least speed> <today> <the four new> <arm> <its files>"""
import json,sys,glob,re,statistics as st
least=float(sys.argv[1]); ga,gate,b,gb=sys.argv[2:6]
def rd(arm,g):
    D={}
    for f in glob.glob(f'runs/{g}.jsonl'):
        n=f.split('/')[-1][:-6]; m=re.search(r'(\d+)$',n)
        for l in open(f):
            r=json.loads(l); p=r.get('plan')
            if r['kind']=='approach' and p and 'climb' in r and r['face']==arm and r['end']!='cut off': D[(m[1],r['wave'],r['x'],p['dir'],p.get('stance','R2'))]=r
    return D
A,B=rd('now',ga),rd(b,gb); G4=[rd(x,gate) for x in ('grow 12','grow any','two speeds','grow 12, two speeds')]
wrap=lambda x:(x+180)%360-180; u=lambda r:min(r['up'],12)
ks=[k for k in A if k in B and all(k in g for g in G4) and (lambda c:c[2]>=least and (c[6] or 0)>=1 and c[19]<.5)(A[k]['climb'][min(2,len(A[k]['climb'])-1)])]
if not ks: print(b,'none yet'); sys.exit()
g=[(u(A[k]),u(B[k])) for k in ks]; good=[k for k in ks if A[k]['up']>=6]
d=lambda T,q:[k[3]*(wrap(B[k]['climb'][T][0])-wrap(A[k]['climb'][T][0])) for k in q if len(A[k]['climb'])>T and len(B[k]['climb'])>T]
def s(v): return f"{st.median(v):+5.1f} ({sum(x<-10 for x in v)}/{len(v)})" if len(v)>2 else '-'
print(f"{b:20s} {len(ks)} rides {len({(k[0],k[1]) for k in ks})}w {st.mean(x for x,_ in g):.2f} -> {st.mean(y for _,y in g):.2f}  +{sum(y>x+.3 for x,y in g)}/-{sum(y<x-.3 for x,y in g)}  5/8/10 s {'/'.join(str(sum(y>t for _,y in g)) for t in (5,8,10))} (today {'/'.join(str(sum(x>t for x,_ in g)) for t in (5,8,10))}) | nose, all: 3.5 s {s(d(35,ks))} 4 s {s(d(40,ks))} 5 s {s(d(50,ks))} | lasting: 3.5 s {s(d(35,good))} 4 s {s(d(40,good))} 5 s {s(d(50,good))}")
