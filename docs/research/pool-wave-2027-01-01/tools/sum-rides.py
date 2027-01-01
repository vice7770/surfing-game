"""sum-rides.py <name or ride.json>…: one line a run: how long the wave carries a surfer who only stands, and under the best of the plain hands; how many rides of all hands reach 5 and 10 s; what ends them.
Carried as in read-rides.py: from the stand until they fall, until the crest has passed them by 1.5 m, or until they have been slower than 3 m/s for a second."""
import json, math, os, sys
S = os.path.dirname(os.path.abspath(__file__))
def q(v, p):
    v = sorted(v); k = (len(v) - 1) * p; a = int(k); b = min(a + 1, len(v) - 1); return v[a] + (v[b] - v[a]) * (k - a)
def carried(r, C):
    rows = [x for x in r['rows'] if x[0] >= r['stand']]
    if not rows: return None
    end, why, slow = rows[-1][0], 'still up', 0
    for x in rows:
        ahead, face, go = x[C['ahead']], x[C['face']], math.hypot(x[C['vx']], x[C['vz']])
        if ahead is not None and ahead < -1.5: end, why = x[0], 'behind the wave'; break
        slow = slow + 1 if go < 3 else 0
        if slow >= 10: end, why = x[0] - 1, 'ran out ahead of it' if (face is None or face < 0.3) else 'too slow on it'; break
    if r['fell'] is not None and r['fell'] <= end + 0.35: end, why = r['fell'], 'fell'
    ride = [x for x in rows if x[0] <= end] or rows[:1]
    return end - r['stand'], why, ride
if __name__ == '__main__':
    print(f"{'':20s} stood | standing only: middle, longest | best plain hand: middle, longest | all hands: 5 s, 10 s | on the face | ends")
    for name in [a for a in sys.argv[1:] if '=' not in a]:
        f = name if name.endswith('.json') else f'{S}/out/{name}.json'
        if not os.path.exists(f): print(f'{name:20s} (not there)'); continue
        d = json.load(open(f)); C = {k: i for i, k in enumerate(d['columns'])}; hands, ends, every, onface = {}, {}, [], []
        surfers = {(r['wave'], r['along'], r.get('before'), r['late']) for r in d['rides']}; stood = {(r['wave'], r['along'], r.get('before'), r['late']) for r in d['rides'] if r['stand'] is not None}
        for r in d['rides']:
            if r['stand'] is None: continue
            c = carried(r, C)
            if not c: continue
            hands.setdefault(r['hand'], []).append(c[0]); ends[c[1]] = ends.get(c[1], 0) + 1; every.append(c[0])
            onface.append(sum(1 for x in c[2] if x[C['face']] is not None and x[C['face']] >= 0.15) / len(c[2]))
        if not every: print(f'{name:20s} nobody stood'); continue
        s = hands.get('stand', [float('nan')]); best = max((h for h in hands if h != 'stand'), key=lambda h: q(hands[h], .5))
        print(f"{name:20s} {len(stood):3d} of {len(surfers) + len(d['missed']):3d} | {q(s, .5):4.1f} {max(s):5.1f} s | {best:8s} {q(hands[best], .5):4.1f} {max(hands[best]):5.1f} s | {sum(e >= 5 for e in every):3d} {sum(e >= 10 for e in every):3d} of {len(every)} | {100 * q(onface, .5):3.0f} % | " + ', '.join(f'{k} {v}' for k, v in sorted(ends.items(), key=lambda e: -e[1])))
