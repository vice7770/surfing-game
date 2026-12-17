"""straighttable.py: section 33's table of straight presses, the stick free, held a second: how many are up two seconds later and what the press does to the surfer's own speed.
   python3 -I straighttable.py <run/arm>=<id,id,...> ...     the ids without their stance's letter (C Compress, k Crouch, t standing tall); the first run holds `0`, nothing pressed"""
import json,glob,statistics as st,sys
def load(r):
    G={}
    for f in sorted(glob.glob(r+'/V/*_s*.jsonl')):
        for l in open(f):
            if '"press"' in l[:20]:
                d=json.loads(l)
                if d['rows'] and d['rows'][0] and d['rows'][0][6]>=.25: G.setdefault((f.split('/')[-1],d['script'],d['wave']),{})[d['id']]=d
    return G
A=[a.split('=') for a in sys.argv[1:]]; R=[(load(r),i.split(',')) for r,i in A]
K=[k for k in R[0][0] if all(k in g for g,_ in R)]
K=[k for k in K if all(s+i in g[k] for g,I in R for i in I for s in 'Ckt')]
up=lambda d: d['fell'] is None or d['fell']>2
base=R[0][0]
def own(d,n): return d['rows'][n][14] if len(d['rows'])>n and d['rows'][n] else None
print(len(K),'starts; for every press: up after 2 s (lost, won against nothing pressed), own speed against nothing pressed after 1 and 2 s, starts with both up')
for g,I in R:
    for i in I:
        out=[]
        for s in 'Ckt':
            n=sum(up(g[k][s+i]) for k in K); lost=sum(up(base[k][s+'0']) and not up(g[k][s+i]) for k in K); won=sum(up(g[k][s+i]) and not up(base[k][s+'0']) for k in K)
            d={t:[own(g[k][s+i],t)-own(base[k][s+'0'],t) for k in K if up(g[k][s+i]) and up(base[k][s+'0']) and own(g[k][s+i],t) is not None and own(base[k][s+'0'],t) is not None] for t in (10,13)}
            out.append(f"{n} ({lost}, {won}) {st.median(d[10]):+.2f} {st.median(d[13]):+.2f}")
        print(f"{i:4}",' | '.join(out))
