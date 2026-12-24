"""Read-only: K0's K rows (prone probe `q` rows carry both waters at the board: `w[1]` the right water's upward flow, `w0y`
today's, from the probe's second wrapper): the exact K - T step at the board, with the estimate u.grad(eta) beside it.
usage: python3 -I dwk.py <K0 K dir>"""
import json, sys, statistics as st, collections
d = sys.argv[1]
acc = collections.defaultdict(list)
for s in (1, 2, 3):
    for l in open(f'{d}/big_s{s}.jsonl'):
        if not l.startswith('{"kind":"q"'): continue
        r = json.loads(l)
        if 'w0y' not in r: continue
        key = r['ph'] if r['ph'] != 'prone' else ('prone, window' if r.get('win') else None)
        if key is None: continue
        acc[key].append((r['w'][1] - r['w0y'], r['ub'][0] * r['sl'][0] + r['ub'][1] * r['sl'][1]))
q = lambda x, p: sorted(x)[int(p * (len(x) - 1))]
for k, v in acc.items():
    a = [x[0] for x in v]; b = [x[1] for x in v]
    print(f'{k:15s} rows {len(v):5d}  K - T flowY p50 {st.median(a):+.3f} (p10 {q(a,.1):+.3f}, p90 {q(a,.9):+.3f});  estimate ub.grad(eta) p50 {st.median(b):+.3f}')
