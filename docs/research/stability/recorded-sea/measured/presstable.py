"""presstable.py <run/arm> [seas]: every press of a turn back beside the same start with the stick alone (a reserve of 0.25 or more at the order): up 1 and 2 s later, lost, the nose's turn after 0.6, 1 and 1.5 s, the own way's after 1 and 1.5 s, the surfer's own speed against the stick alone after 1.5 s."""
import json,glob,sys,statistics as st
AT=[0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,1.2,1.5,2,2.5]; G={}
seas=sys.argv[2].split(',') if len(sys.argv)>2 else None
for f in sorted(glob.glob(sys.argv[1]+'/V/big_s*.jsonl')):
    if seas and f.split('big_s')[-1][:-6] not in seas: continue
    for l in open(f):
        if '"press"' not in l[:20]: continue
        r=json.loads(l)
        if r['rows'] and r['rows'][0] and r['rows'][0][6]>=.25: G.setdefault((f,r['script'],r['wave']),{})[r['id']]=r
ids=[]; [ids.append(i) for g in G.values() for i in g if i not in ids]
S=[g for g in G.values() if all(i in g for i in ids)]; print(len(S),'starts')
up=lambda r,t: r['fell'] is None or r['fell']>t
m=lambda v,n=0: f'{st.median(v):.{n}f}' if v else '-'
def turned(r,c,t):
    k=AT.index(t); return r['rows'][0][c]-r['rows'][k][c] if len(r['rows'])>k and r['rows'][k] else None
for s in sorted({i[0] for i in ids}):
    for i in [s+'0']+[x for x in ids if x[0]==s and x!=s+'0']:
        z=s+'0'; T=lambda c,t: m([x for x in (turned(g[i],c,t) for g in S) if x is not None])
        sp=[g[i]['rows'][12][14]-g[z]['rows'][12][14] for g in S if up(g[i],1.5) and up(g[z],1.5) and len(g[i]['rows'])>12 and len(g[z]['rows'])>12 and g[i]['rows'][12] and g[z]['rows'][12]]
        print(f"{i:5s} up {sum(up(g[i],1) for g in S):3d} {sum(up(g[i],2) for g in S):3d} | lost {sum(up(g[z],2) and not up(g[i],2) for g in S):2d} won {sum(up(g[i],2) and not up(g[z],2) for g in S):2d} | nose {T(0,.6):>3} {T(0,1):>3} {T(0,1.5):>3} | own {T(13,1):>3} {T(13,1.5):>3} | speed {m(sp,2)}")
