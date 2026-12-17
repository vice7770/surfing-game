# How fast the surfer's own way can turn: against the lean and the speed. Every start once (held_s1 and hold16_s1 hold the same waves).
import json,glob,statistics as st,math
AT=[0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,1.2,1.5,2,2.5]
G={}
for f in sorted(glob.glob('for-codex/runs/build/*/V/*.jsonl')+[x for x in glob.glob('for-codex/runs/unseen/*/V/*.jsonl')]):
    for l in open(f):
        if '"press"' not in l[:40]: continue
        r=json.loads(l)
        if r.get('id') is None or not r.get('rows') or not r['rows'][0] or r['rows'][0][6]<.25: continue
        G.setdefault((f,r['script'],r['wave']),{})[r['id']]=r
seen={}; 
for k,g in G.items(): seen.setdefault(json.dumps(g['S']['rows'][0]),g)
G=list(seen.values()); print(len(G),'starts, each once')
up=lambda r,t: r['fell'] is None or r['fell']>t
def v(r,c,t):
    k=AT.index(t); return r['rows'][k][c] if len(r['rows'])>k and r['rows'][k] else None
med=lambda L: f'{st.median(L):5.1f}' if L else '    -'
print('at the order: speed',med([v(g['S'],3,0) for g in G]),'lean',med([v(g['S'],4,0) for g in G]),'ahead of the crest',med([v(g['S'],20,0) for g in G if v(g['S'],20,0) is not None]),'own speed over the ground',med([v(g['S'],14,0) for g in G]))
q=sorted(v(g['S'],3,0) for g in G); print('speed at the order, lowest to highest by tenths:',[round(q[int(i*(len(q)-1)/10)],1) for i in range(11)])
for a in ('S','P','T','PZ','TZ','T30Z','T30'):
    R=[g[a] for g in G if a in g]
    print(a,'lean at 0 .3 .5 .7 1.0:',*(med([v(r,4,t) for r in R if v(r,4,t) is not None and up(r,t)]) for t in (0,.3,.5,.7,1)),'| own way turned at .5 .7 1.0:',*(med([v(r,13,0)-v(r,13,t) for r in R if v(r,13,t) is not None and up(r,t)]) for t in (.5,.7,1)))
# the quickest turn of the surfer's own way in any 0.5 s, against what the lean and the speed allow (g tan(lean) / v)
print('arm: most the own way turns in half a second (median, best tenth) | what 45 deg of lean allows at the speed it had then')
for a in ('S','P','T','PZ','TZ','T30','T30Z','DZ'):
    B=[];C=[]
    for g in G:
        r=g.get(a); best=None
        if not r: continue
        for i in range(0,6):
            j=i+5
            if len(r['rows'])>j and r['rows'][i] and r['rows'][j] and up(r,AT[j]):
                d=r['rows'][i][13]-r['rows'][j][13]; V=st.mean(x[14] for x in r['rows'][i:j+1] if x)
                if best is None or d>best[0]: best=(d,V)
        if best: B.append(best[0]); C.append(math.degrees(9.81/best[1])*.5)
    B.sort(); print(f'{a:5s} n {len(B):3d}',med(B),f'{B[int(.9*(len(B)-1))]:5.1f}','|',med(C))
for lo,hi in ((0,5.5),(5.5,6.5),(6.5,7.5),(7.5,9)):
    H=[g for g in G if lo<=v(g['S'],3,0)<hi]
    print(f'order at {lo}-{hi} m/s:',len(H),'starts; own way at 1.0 s',*(f"{a} {med([v(g[a],13,0)-v(g[a],13,1) for g in H if a in g and v(g[a],13,1) is not None and up(g[a],1)])}" for a in ('S','P','TZ')),'; up at 2 s',*(f"{a} {sum(up(g[a],2) for g in H if a in g)}" for a in ('S','P','TZ')))
print('for 65 deg of own way in 0.4 s at 45 deg of lean the speed has to be',round(9.81*.4/math.radians(65),1),'m/s or less; in 0.5 s',round(9.81*.5/math.radians(65),1))
