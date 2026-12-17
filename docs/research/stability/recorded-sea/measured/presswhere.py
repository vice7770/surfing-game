"""presswhere.py <edges,…|-> <ids|-> <run/arm>…: the presses grouped by where the board was at the order, metres ahead of the crest (bins at the edges, default 1,2,3,4,5); only starts with a reserve of 0.25 or more.
Per group and press: starts, up at 1 and 2 s, medians of the nose's turn at 0.4 0.6 0.8 1.0 1.5 s, his own way's at 0.6 1.0 1.5, lean at 0.4 0.6 1.0, his speed at 0 1.0 2.0, the metres ahead of the crest at 0 0.6 1.0 2.0."""
import json,glob,sys,statistics as st
AT=[0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,1.2,1.5,2,2.5]
C={n:i for i,n in enumerate(['h','way','through','v','b','r','q','fin','back','body','tw','fold','load','own','vb','up','aim','plan','ank','twi','ahead'])}
ed=[float(x) for x in sys.argv[1].split(',')] if sys.argv[1]!='-' else [1,2,3,4,5]; only=sys.argv[2].split(',') if sys.argv[2]!='-' else None
G={}; order=[]
for root in sys.argv[3:]:
    for f in sorted(glob.glob(f'{root}/V/big_s*.jsonl')):
        for l in open(f):
            if '"press"' not in l[:20]: continue
            r=json.loads(l)
            if not r['rows'] or not r['rows'][0] or r['rows'][0][6]<0.25 or (only and r['id'] not in only): continue
            a=r['rows'][0][C['ahead']]; k=99 if a is None else sum(a>=e for e in ed)
            if r['id'] not in order: order.append(r['id'])
            G.setdefault(k,{}).setdefault(r['id'],[]).append(r); G.setdefault(-1,{}).setdefault(r['id'],[]).append(r)
def m(v,d=0): v=[x for x in v if x is not None]; return f'{st.median(v):5.{d}f}' if v else '    -'
def g(rs,c,t): k=AT.index(t); return [r['rows'][k][C[c]] for r in rs if len(r['rows'])>k and r['rows'][k]]
def turn(rs,c,t): k=AT.index(t); return [r['rows'][0][C[c]]-r['rows'][k][C[c]] for r in rs if len(r['rows'])>k and r['rows'][k]]
for k in sorted(G):
    name='all' if k==-1 else 'no crest' if k==99 else f"{ed[k-1] if k else '':}-{ed[k] if k<len(ed) else ''} m"
    print(f'== {name}: nose at the order',m([r['rows'][0][0] for r in G[k][order[0]]]) if order[0] in G[k] else '')
    for i in order:
        rs=G[k].get(i)
        if not rs: continue
        up=[sum(r['fell'] is None or r['fell']>t for r in rs) for t in (1,2)]
        print(f"  {i:12} {len(rs):3} up {up[0]:3} {up[1]:3} | nose"+''.join(m(turn(rs,'h',t)) for t in (.4,.6,.8,1,1.5))+' | own'+''.join(m(turn(rs,'own',t)) for t in (.6,1,1.5))+' | lean'+''.join(m(g(rs,'b',t)) for t in (.4,.6,1))+' | vb'+''.join(m(g(rs,'vb',t),1) for t in (0,1,2))+' | ahead'+''.join(m(g(rs,'ahead',t),1) for t in (0,.6,1,2))+' | load'+''.join(m(g(rs,'load',t),2) for t in (.2,.4,.6)))
