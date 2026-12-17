# My own count of Codex's rows: nothing of its readers. mycount.py <run folder> [<run folder>...]
import json,glob,sys,statistics as st
AT=[0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,1.2,1.5,2,2.5]
G={}
for run in sys.argv[1:]:
    for f in sorted(glob.glob(f'{run}/*/V/big_s*.jsonl')):
        for l in open(f):
            if '"press"' not in l[:40]: continue
            r=json.loads(l)
            if r.get('id') is None or not r.get('rows') or not r['rows'][0]: continue
            G.setdefault((f,r['script'],r['wave']),{})[r['id']]=r
ok={k:g for k,g in G.items() if next(iter(g.values()))['rows'][0][6]>=.25}
ids=[]; [ids.append(i) for g in ok.values() for i in g if i not in ids]
print(len(G),'starts,',len(ok),'with a reserve of 0.25 or more at the order;',len(ids),'arms')
up=lambda r,t: r['fell'] is None or r['fell']>t
def at(r,c,t):
    k=AT.index(t); return r['rows'][k][c] if len(r['rows'])>k and r['rows'][k] else None
m=lambda v: f'{st.median(v):5.0f}' if v else '    -'
print('arm    n  up1 up2 | nose round .3 .5 .7 1.0 | own way 1.0 | speed 1.0 | most fin angle to 1.0 | tenths of a second past 18 deg | nose 90 by 1.2 s')
for i in ids:
    R=[g[i] for g in ok.values() if i in g]
    d=lambda c,t:[at(r,c,0)-at(r,c,t) for r in R if at(r,c,t) is not None and up(r,t)]
    fin=[max(x[7] for x in r['rows'][:11] if x) for r in R]; past=[sum(x[7]>18 for x in r['rows'][:11] if x) for r in R]
    far=sum(any(x and at(r,0,0)-x[0]>=90 for x in r['rows'][:12]) for r in R)
    print(f"{i:5s} {len(R):3d} {sum(up(r,1) for r in R):4d}{sum(up(r,2) for r in R):4d} |",*(m(d(0,t)) for t in (.3,.5,.7,1)),'|',m(d(13,1)),'|',f"{st.median([at(r,3,1) for r in R if at(r,3,1) is not None and up(r,1)] or [0]):5.1f}",'|',m(fin),'|',m(past),'|',far)
