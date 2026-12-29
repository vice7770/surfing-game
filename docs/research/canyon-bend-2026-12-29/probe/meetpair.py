"""meetpair.py <rec with the reef> <rec without> : the same surfer on the same wave, put down at the same moment and place, in both seas: what the water does under the board in the second before the fall there, and at the same moments here.
Only pairs in which the first fell between 0.6 and 4 s and the second still stood then. Middle over the pairs."""
import json, sys, collections
import numpy as np
def load(p): return {(q['wave'], q['hand'], q['from']['gate'], q['from']['x']): q for q in json.load(open(p + '.json'))['surfers'] if q.get('from') and q['from']['white'] < .5}
A, B = load(sys.argv[1]), load(sys.argv[2]); pairs = []
for k, a in A.items():
    b = B.get(k)
    if b is None or not a['fell'] or not .6 <= a['fell'] - a['placed'] <= 4 or (b['fell'] and b['fell'] - b['placed'] < a['fell'] - a['placed'] + .3): continue
    if k[3] in (68, 62, 56, 50, 44, 38): pairs.append((a, b, a['fell'] - a['placed']))
print(f"{sys.argv[1].split('/')[-1]} beside {sys.argv[2].split('/')[-1]}: {len(pairs)} pairs, {len(set(a['wave'] for a, _, _ in pairs))} waves; hands {dict(collections.Counter(a['hand'] for a, _, _ in pairs))}")
NAMES = ('face, deg', 'turned off the beach, deg', 'toward the beach (slope z)', 'speed, m/s', 'heading, deg', 'water up, m/s', 'water to the beach, m/s', 'height of the board, m', 'balance left')
def row(q, t):
    R = np.array([r for r in q['rows']], float); i = int(np.argmin(abs(R[:, 0] - q['placed'] - t))); r = R[i]
    if abs(r[0] - q['placed'] - t) > .06: return [np.nan] * 9
    return [np.degrees(np.arctan(np.hypot(r[12], r[13]))), np.degrees(np.arctan2(abs(r[12]), abs(r[13]) + 1e-9)), r[13], np.hypot(r[5], r[7]), r[8], r[15], r[16], r[3], r[11]]
print(f"{'':30}" + ''.join(f'{f"{s} s":>18}' for s in (-1, -.6, -.4, -.2, -.1)) + '      (with the reef / without)')
T = {s: (np.array([row(a, t + s) for a, b, t in pairs]), np.array([row(b, t + s) for a, b, t in pairs])) for s in (-1, -.6, -.4, -.2, -.1)}
for n, name in enumerate(NAMES): print(f'{name:30}' + ''.join(f'{np.nanmedian(T[s][0][:, n]):9.2f} /{np.nanmedian(T[s][1][:, n]):6.2f} ' for s in T))
rec = json.load(open(sys.argv[1] + '.json')); still = np.array(rec['still'], float).reshape(rec['d'], rec['w']); dx = rec.get('dx', 1)
def depth(r): return still[int(np.clip(round((r[4] - rec['z0']) / dx), 0, rec['d'] - 1)), int(np.clip(round((r[2] - rec['x0']) / dx), 0, rec['w'] - 1))] + r[3]
D = np.array([[depth(next(r for r in a['rows'] if r[0] >= a['placed'] + max(.1, t + s) - .06)) for s in (-1, -.6, -.4, -.2)] for a, b, t in pairs]); print('water under the board, m (still depth and its height):', ' '.join(f'{v:.2f}' for v in np.median(D, 0)), '; the shallowest tenth at -0.2 s', round(float(np.percentile(D[:, 3], 10)), 2))
drop = np.array([row(a, t - .6)[3] - row(a, t - .1)[3] for a, b, t in pairs]); print(f'lost 1.5 m/s or more in the last half second: {np.mean(drop >= 1.5):.0%} of the pairs with the reef, {np.mean(np.array([row(b, t - .6)[3] - row(b, t - .1)[3] for a, b, t in pairs]) >= 1.5):.0%} without')
early = [(row(a, t - .6)[3] - row(a, t - .3)[3], row(a, t - .3)[8]) for a, b, t in pairs]; k = [e for e in early if e[0] >= 1]; print(f'{len(k)} of {len(pairs)} had lost 1 m/s or more by 0.3 s before the fall; balance left then {np.median([e[1] for e in k]):.2f}, in the others {np.median([e[1] for e in early if e[0] < 1]):.2f}')
for hand in ('own', 'line'):
    q = [(row(a, t - .6), row(a, t - .1)) for a, b, t in pairs if a['hand'] == hand]; print(f"  {hand}: speed {np.median([x[3] for x, _ in q]):.1f} -> {np.median([y[3] for _, y in q]):.1f} m/s, heading {np.median([x[4] for x, _ in q]):.0f} -> {np.median([y[4] for _, y in q]):.0f}")
