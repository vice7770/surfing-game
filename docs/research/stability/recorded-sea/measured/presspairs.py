"""presspairs.py <base id> <press id> <run/arm>…: the same starts with the stick alone and pressed (a reserve of 0.25 or more at the order): how many are up 2 s later, lost and won, medians of the nose's and his own way's turn after 0.6, 1.0 and 1.5 s, of the time the nose needs for 20 deg, of the deepest lean."""
import json,glob,sys,statistics as st
AT=[0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,1.2,1.5,2,2.5]
a,b=sys.argv[1:3]; G={}
for root in sys.argv[3:]:
    for f in sorted(glob.glob(root+'/V/big_s*.jsonl')):
        for l in open(f):
            if '"press"' not in l[:20]: continue
            r=json.loads(l)
            if r['id'] in (a,b) and r['rows'] and r['rows'][0] and r['rows'][0][6]>=.25: G.setdefault((root,f[-8:],r['script'],r['wave']),{})[r['id']]=r
P=[(g[a],g[b]) for g in G.values() if a in g and b in g]
up=lambda r,t=2: r['fell'] is None or r['fell']>t
def turned(r,c,t):
    k=AT.index(t); return r['rows'][0][c]-r['rows'][k][c] if len(r['rows'])>k and r['rows'][k] else None
def reach(r,deg):
    for k in range(1,len(r['rows'])):
        if not r['rows'][k]: return None
        y0=r['rows'][0][0]-r['rows'][k-1][0]; y1=r['rows'][0][0]-r['rows'][k][0]
        if y1>=deg: return AT[k-1]+(AT[k]-AT[k-1])*(deg-y0)/(y1-y0) if y1>y0 else AT[k]
    return None
m=lambda v: f'{st.median(v):5.1f}' if v else '    -'
d=[(reach(x,20),reach(y,20)) for x,y in P]
print(f'{a:3}->{b:6} {len(P):4} starts | up {sum(up(x) for x,_ in P):3} -> {sum(up(y) for _,y in P):3} (lost {sum(up(x) and not up(y) for x,y in P)}, won {sum(up(y) and not up(x) for x,y in P)})',end='')
for c,n in ((0,'nose'),(13,'own')):
    print(f' | {n}',end='')
    for t in (.6,1,1.5): print(' ',m([z for z in (turned(x,c,t) for x,_ in P) if z is not None]).strip(),'->',m([z for z in (turned(y,c,t) for _,y in P) if z is not None]).strip(),end='')
both=[(x,y) for x,y in d if x is not None and y is not None]
print(f' | nose 20 deg round: {sum(x is not None for x,_ in d)} -> {sum(y is not None for _,y in d)}, after {m([x for x,_ in both]).strip()} -> {m([y for _,y in both]).strip()} s, same start {m([x-y for x,y in both]).strip()} s sooner (median)',end='')
lean=lambda r: max((q[4] for q in r['rows'] if q),default=None)
print(' | most lean',m([lean(x) for x,_ in P]).strip(),'->',m([lean(y) for _,y in P]).strip())
