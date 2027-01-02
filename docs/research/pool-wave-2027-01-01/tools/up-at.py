"""up-at.py <seconds,…> <name>…: of the rides that stood, how many are still up at each of these seconds after standing (not fallen, and the crest not more than 2 m past them: up9.py's rule), by starting place too."""
import json, os, sys
S = os.path.dirname(os.path.abspath(__file__))
at = [float(x) for x in sys.argv[1].split(',')]
for a in sys.argv[2:]:
    f = a if a.endswith('.json') else f'{S}/out/{a}.json'
    if not os.path.exists(f): print(a, 'not there'); continue
    d = json.load(open(f)); C = {k: i for i, k in enumerate(d['columns'])}; rides = [r for r in d['rides'] if r['stand'] is not None]
    def held(r):
        rows = [x for x in r['rows'] if x[0] >= r['stand']]; fell = None if r['fell'] is None else r['fell'] - r['stand']
        lost = next((x[0] - r['stand'] for x in rows if x[C['ahead']] is not None and x[C['ahead']] < -2), None); ends = rows[-1][0] - r['stand'] if rows else 0
        return lambda t: not (fell is not None and fell < t) and not (lost is not None and lost < t) and ends >= t - 0.1
    H = [(held(r), (r['along'], r.get('before'))) for r in rides]
    say = lambda L: ' '.join(f'{t:g} s: {sum(h(t) for h in L):3d}' for t in at)
    print(f'{a:10s} {len(H):4d} rides | {say([h for h, _ in H])} | ' + ' | '.join(f'{p[0]}:{p[1]} ({sum(1 for _, q in H if q == p)}) {say([h for h, q in H if q == p])}' for p in dict.fromkeys(p for _, p in H)))
