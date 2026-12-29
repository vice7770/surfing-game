"""Is a repeated ride the stored one? The ground speed (m/s, to 0.1) and place of the nearer-start work's rows against mine. python same.py TOOLS STORED.jsonl start FILE..."""
import json, sys; sys.path.insert(0, sys.argv[1])
import numpy as np, budget as B
want = {}
for l in open(sys.argv[2]):
    d = json.loads(l)
    if isinstance(d, dict) and d.get('start') == int(sys.argv[3]) and d.get('kind') in ('p', 'stand', 'end'): want.setdefault((d['wave'], d['hand']), {}).setdefault(d['kind'], []).append(d)
alias = lambda n: 'line-l2' if n == 'line0.8-50-4-l2' else n
for r in B.load(sys.argv[4:])[0]:
    if '@' in r.name or not r.name.startswith('x-'): continue
    q = want.get((r.wave, alias(r.name[2:])))
    if not q or 'p' not in q: print(r.sea, r.wave, r.name, 'not stored'); continue
    p = np.array([[x[0], x[1], x[3]] for x in (d['p'] for d in q['p'])], float); t = r.since; v = np.hypot(r['vx'], r['vz']); m = p[:, 0] < min(t[r.end], p[-1, 0]); dv = np.interp(p[m, 0], t, v) - p[m, 2]; dx = np.interp(p[m, 0], t, r['x']) - p[m, 1]; bad = np.flatnonzero(np.abs(dx) > 0.3)
    print(f"{r.sea} w{r.wave} {r.name}: stand {r.stand} / {q['stand'][0]['at']}; fell {r.fell} {r.cause} / {q['end'][0]['up']} {q['end'][0]['cause']}; speed apart by at most {3.6 * np.abs(dv).max():.1f} km/h, place {np.abs(dx).max():.1f} m; more than 0.3 m apart {'never' if not len(bad) else f'from {p[m, 0][bad[0]]:.1f} s'}; top after 4 s {3.6 * v[(t > 4) & (np.arange(len(v)) < r.end)].max() if (t[:r.end] > 4).any() else 0:.1f}")
