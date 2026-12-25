"""wave21.py <pickle>: when is it over on each wave, for the surfer who goes straight and for the turning ones"""
import sys,collections
from base21 import *
COLS,R,W=load(sys.argv[1]); hands=sys.argv[2].split(','); cap=float(sys.argv[3])
wv=sorted({k[:3] for k in R})
for z in 'BM':
    ws=[w for w in wv if w[0]==z]
    if not ws: continue
    print('==',z,len(ws),'waves')
    for h in ['straight']+hands:
        T=[life(R[(*w,h)]['end']) for w in ws if (*w,h) in R]
        print(f"{h:20s} {len(T)} | "+' '.join(f"{t}s {sum(x is not None and x<t for x in T)}" for t in range(2,int(cap)+1))+f" | median end {st.median([x if x is not None else 99 for x in T]):.2f} | ends {dict(collections.Counter('lost' if R[(*w,h)]['end']['lost'] is not None and life(R[(*w,h)]['end'])==R[(*w,h)]['end']['lost'] else R[(*w,h)]['end']['cause'] for w in ws if (*w,h) in R and life(R[(*w,h)]['end']) is not None))}")
    # the straight surfer: what stands at the board at the end
    print('  the surfer who goes straight, by time: white at the board (share of the waves with 0.15 or more), v, through, slope, own m, height')
    for t in [x/2 for x in range(1,int(cap*2)+1)]:
        q=[]
        for w in ws:
            r=R.get((*w,'straight'))
            if not r: continue
            T=life(r['end'])
            if T is not None and T<=t: continue
            i=round(t*20)
            if i in r['p']: q.append((r['p'][i],r['own'][i][0]))
        if len(q)<4: continue
        print(f"   {t:.1f} s: {len(q):2d} up | white {sum((p[19] or 0)>=.15 for p,D in q)/len(q):.2f} | v {med([p[1] for p,D in q]):.1f} thr {med([p[2] for p,D in q]):.1f} | slope {med([p[C['slopeBeach']] for p,D in q]):.0f} | own {med([D for p,D in q]):.1f} | high {med([p[18] for p,D in q]):+.2f} | depth {med([p[24] for p,D in q]):.1f} | crest {med([p[C['crestSpeed']] for p,D in q]):.1f}")
