"""steep.py <tapes' folders of today, comma> <of the trial, comma> : the surfers put down standing over the reef (x 68 to 38), sorted by how steep the water under the board is when they are put down and not by the place, since the trial's wall stands up earlier: of 100 (thrown in the first 0.3 s left out) how many are up after 3 s, and how many are thrown at once. White water left out."""
import json, sys, collections
import numpy as np
deg = lambda r: np.degrees(np.arctan(np.hypot(r[9], r[10]))); life = lambda q: q['fell'] - q['placed'] if q['fell'] else 99.
S = [[dict(q, sea=p) for p in a.split(',') for q in json.load(open(p + '/sea.json'))['surfers'] if q['from']['x'] in (68, 62, 56, 50, 44, 38) and q['from']['white'] < .5 and q['rows']] for a in sys.argv[1:3]]
B = ((0, 15), (15, 20), (20, 25), (25, 30), (30, 40), (40, 90))
def row(name, T):
    out = []
    for Q in T:
        ok = [q for q in Q if life(q) > .3]; out.append(f"{len(Q):4d} put down, {len({(q['sea'], q['wave']) for q in Q}):2d} waves, thrown at once {len(Q) - len(ok):3d}, up after 3 s {100 * np.mean([life(q) > 3 for q in ok]) if ok else np.nan:4.0f}")
    print(f'  {name:>9} deg ' + ' || '.join(out))
print('water under the board at the start; today || trial')
for a, b in B: row(f'{a}-{b}', [[q for q in s if a <= deg(q['rows'][0]) < b] for s in S])
row('all', S); E = [np.histogram([deg(q['rows'][0]) for q in s], [a for a, _ in B] + [90])[0] for s in S]; W = E[0] + E[1]; r = []
for s in S:
    v = [np.mean([life(q) > 3 for q in s if a <= deg(q['rows'][0]) < b and life(q) > .3] or [np.nan]) for a, b in B]; k = np.isfinite(v); r.append(100 * np.sum(np.array(v)[k] * W[k]) / W[k].sum())
print(f'  the same mix of steepness on both sides: up after 3 s {r[0]:.0f} || {r[1]:.0f}')
