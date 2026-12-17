"""pressstraight.py <run/arm> <ids>: straight presses against the same start with nothing pressed, at every time: board's speed through the water, the body's over the ground, how far ahead of the crest, nose up, where the body is."""
import json,glob,sys,statistics as st
AT=[0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,1.2,1.5,2,2.5]; G={}
for f in sorted(glob.glob(sys.argv[1]+'/V/big_s*.jsonl')):
    for l in open(f):
        if '"press"' not in l[:20]: continue
        r=json.loads(l)
        if r['rows'] and r['rows'][0] and r['rows'][0][6]>=0.25: G.setdefault(r['id'],{})[(f,r['script'],r['wave'])]=r
print(' '*16+''.join(f'{t:6}' for t in AT))
for i in sys.argv[2].split(','):
    D,B=G[i],G[i[0]+'0']
    for c,n,d in ((3,'v',1),(14,'vb',1),(20,'ahead',1),(15,'up',0),(9,'body',2)):
        o=''
        for k in range(15):
            v=[r['rows'][k][c]-B[s]['rows'][k][c] for s,r in D.items() if s in B and len(r['rows'])>k and r['rows'][k] and len(B[s]['rows'])>k and B[s]['rows'][k] and r['rows'][k][c] is not None and B[s]['rows'][k][c] is not None]
            o+=f'{st.median(v):6.{d}f}' if v else '     -'
        print(f'{i:8}{n:6}{len(D):2}',o)
