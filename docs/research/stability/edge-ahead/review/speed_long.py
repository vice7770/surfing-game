"""Coordinator's check: on the deep turns up at the release REL, the board's speed through the water (o row vS, m/s) at
REL and at the fall (or at REL+1.5 for the rides up then), split by fate after the release (balance fall within 1.5 s;
later balance fall; lasts or other), and by the cell at REL."""
import json, sys, collections, os, statistics as st
REL = float(os.environ.get('REL', 3.0))
def load(d):
    L = {r['id']: r for r in map(json.loads, open(f'{d}/rides.jsonl'))}
    O = collections.defaultdict(dict); Wq = {}
    for s in (1, 2, 3):
        for l in open(f'{d}/big_s{s}.jsonl'):
            if not (l.startswith('{"kind":"o"') or l.startswith('{"kind":"w"')): continue
            x = json.loads(l)
            if 'rid' in x: continue
            p = x['script'].split(':')
            if len(p) != 2 or p[0] not in ('compress', 'crouch') or p[1] not in ('left', 'right'): continue
            k = f'big:s{s}:w{x["wave"]}:{x["script"]}'
            if x['kind'] == 'o': O[k][round(x['tS'], 3)] = (x['vS'], x['roll'])
            elif abs(x['tS'] - REL) < 0.009: Wq[k] = x['qRid']
    return L, O, Wq
def near(d, t):
    ts = [u for u in d if abs(u - t) < 0.02]
    return d[min(ts, key=lambda u: abs(u - t))] if ts else None
for dd in sys.argv[1:]:
    L, O, Wq = load(dd); g = collections.defaultdict(list)
    for k, o in O.items():
        r = L.get(k)
        if not r or not r['stood'] or (r['fell'] and r['fellAt'] <= REL) or ':s1:w9:' in k or k not in Wq: continue
        a = near(o, REL)
        if a is None: continue
        sd = 1 if k.endswith(':left') else -1; cell = (-sd * Wq[k] >= 70 and sd * a[1] >= 25)
        bal = r['fell'] and r['cause'] == 'balance'
        fate = 'fall<1.5' if bal and r['fellAt'] < REL + 1.5 else ('fall later' if bal else 'other')
        b = near(o, min(r['fellAt'], REL + 1.5) if r['fell'] else REL + 1.5)
        g[fate].append((a[0], b[0] if b else float('nan'), cell))
    print(f'{dd.rsplit("/",1)[-1]:15s} REL {REL}')
    for f in ('fall<1.5', 'fall later', 'other'):
        xs = g[f]
        if xs: print(f'   {f:10s} n {len(xs):2d} | vS at REL median {st.median(x[0] for x in xs):5.2f} (q10 {sorted(x[0] for x in xs)[len(xs)//10]:5.2f}) | vS at fall / REL+1.5 median {st.median(x[1] for x in xs):5.2f} | in cell {sum(x[2] for x in xs)}')
