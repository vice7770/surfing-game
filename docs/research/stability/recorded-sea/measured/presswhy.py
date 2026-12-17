"""presswhy.py <run/arm> <id> <against id> [from to]: the starts where `id` falls between from and to (1.0 2.0) s and `against` is still up then: medians of every column by time for both, and the same for the starts where both stay up."""
import json,glob,sys,statistics as st
AT=[0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,1.2,1.5,2,2.5]
C=['h','way','through','v','b','r','q','fin','back','body','tw','fold','load','own','vb','up','aim','plan','ank','twi','ahead']
root,a,b=sys.argv[1:4]; lo,hi=(float(x) for x in sys.argv[4:6]) if len(sys.argv)>5 else (1.0,2.0); G={}
for f in sorted(glob.glob(root+'/V/big_s*.jsonl')):
    for l in open(f):
        if '"press"' not in l[:20]: continue
        r=json.loads(l)
        if r['id'] in (a,b) and r['rows'] and r['rows'][0] and r['rows'][0][6]>=.25: G.setdefault((f[-8:],r['script'],r['wave']),{})[r['id']]=r
P=[(g[a],g[b]) for g in G.values() if a in g and b in g]
sel={'falls':[(x,y) for x,y in P if x['fell'] is not None and lo<=x['fell']<hi and (y['fell'] is None or y['fell']>hi)],'both up':[(x,y) for x,y in P if (x['fell'] is None or x['fell']>hi) and (y['fell'] is None or y['fell']>hi)]}
def m(rs,c,k,turn):
    v=[]
    for r in rs:
        if len(r['rows'])>k and r['rows'][k] and r['rows'][k][C.index(c)] is not None: v.append(r['rows'][0][C.index(c)]-r['rows'][k][C.index(c)] if turn else r['rows'][k][C.index(c)])
    d=2 if c in ('body','load','back','q','fold') else 0 if c not in ('v','vb','ahead') else 1
    return f'{st.median(v):6.{d}f}' if len(v)>=max(2,len(rs)/3) else '     -'
for n,S in sel.items():
    print(f'== {n}: {len(S)}   times','  '.join(f'{t:4}' for t in AT[:14]))
    for c,turn in (('h',1),('own',1),('b',0),('plan',0),('aim',0),('r',0),('fin',0),('body',0),('back',0),('load',0),('tw',0),('twi',0),('ank',0),('up',0),('q',0),('ahead',0),('vb',0)):
        for i,k in ((a,0),(b,1)): print(f'  {c:5} {i:6}',''.join(m([s[k] for s in S],c,j,turn) for j in range(14)))
