"""pressfalls.py <run/arm> <id,id,…>: the causes and the times of the falls in 2 s, starts already falling at the order left out."""
import json,glob,sys,collections
C={}
for f in sorted(glob.glob(f'{sys.argv[1]}/V/big_s*.jsonl')):
    for l in open(f):
        if '"press"' not in l[:20]: continue
        r=json.loads(l)
        if not r['rows'] or not r['rows'][0] or r['rows'][0][6]<0.25: continue
        C.setdefault(r['id'],[]).append(r)
for i in (sys.argv[2].split(',') if len(sys.argv)>2 else C):
    rs=C.get(i,[]); fl=[r for r in rs if r['fell'] is not None and r['fell']<2]
    print(f'{i:14} {len(rs)-len(fl)}/{len(rs)} up at 2 s;', '; '.join(f'{k} {n}' for k,n in collections.Counter(r['cause'] for r in fl).most_common()),'| at',' '.join(f"{r['fell']:.2f}" for r in sorted(fl,key=lambda r:r['fell'])))
