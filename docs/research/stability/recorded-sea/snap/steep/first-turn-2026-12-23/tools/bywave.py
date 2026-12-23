"""How many waves and surfers stand behind the rides saved and lost: the copies of one surfer aren't separate evidence."""
import json,sys,collections
base,arm=sys.argv[1:3]; B=collections.defaultdict(dict)
for f in sys.argv[3:]:
    for l in open(f):
        r=json.loads(l)
        if r['kind']!='approach' or not r['plan'] or r['end']=='cut off': continue
        p=r['plan']; seed=int(''.join(c for c in f.split('/')[-1] if c.isdigit()))
        B[((p.get('stance') or 'R2'),p.get('name') or 'to '+str(p['deg']),seed,r['wave'],r['x'],p['dir'])][r['face']]=r
up=lambda r,t: r['end']!='fell' or r['up']>=t
for kind in sorted({k[:2] for k in B}):
    q={k:v for k,v in B.items() if k[:2]==kind and base in v and arm in v}
    if not q: continue
    for t in (2.5,4):
        w=[k for k,v in q.items() if up(v[arm],t) and not up(v[base],t)]; l=[k for k,v in q.items() if up(v[base],t) and not up(v[arm],t)]
        g=lambda x: collections.Counter(f"sea {k[2]} wave {k[3]}" for k in x)
        print(f"{kind[0]:<5}{kind[1]:<7} {t} s: {len(q)} rides of {len({k[2:5] for k in q})} surfers on {len({k[2:4] for k in q})} waves | saved {len(w)}: {dict(g(w))} | lost {len(l)}: {dict(g(l))}")
