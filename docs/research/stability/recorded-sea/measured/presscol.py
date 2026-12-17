"""presscol.py <run/arm> <ids> <cols> [from to ahead]: medians of any columns by time, starts with a reserve of 0.25 or more, the board from..to m ahead of the crest at the order."""
import json,glob,sys,statistics as st
AT=[0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,1.2,1.5,2,2.5]
C=['h','way','through','v','b','r','q','fin','back','body','tw','fold','load','own','vb','up','aim','plan','ank','twi','ahead']
root,ids,cols=sys.argv[1:4]; lo,hi=(float(x) for x in sys.argv[4:6]) if len(sys.argv)>5 else (-99,99); G={}
for f in sorted(glob.glob(root+'/V/big_s*.jsonl')):
    for l in open(f):
        if '"press"' not in l[:20]: continue
        r=json.loads(l)
        if r['rows'] and r['rows'][0] and r['rows'][0][6]>=.25 and r['rows'][0][20] is not None and lo<=r['rows'][0][20]<hi: G.setdefault(r['id'],[]).append(r)
print(' '*16,''.join(f'{t:6}' for t in AT[:14]))
for c in cols.split(','):
    for i in ids.split(','):
        o=''
        for k in range(14):
            v=[(r['rows'][0][C.index(c)]-r['rows'][k][C.index(c)] if c in ('h','own','way') else r['rows'][k][C.index(c)]) for r in G[i] if len(r['rows'])>k and r['rows'][k] and r['rows'][k][C.index(c)] is not None]
            o+=f"{st.median(v):6.{2 if c in ('body','load','back','q','fold') else 1 if c in ('v','vb','ahead') else 0}f}" if v else '     -'
        print(f'{c:6}{i:7}{len(G[i]):3}',o)
