"""read-bend.py <face.json>… [skip=<s>]: the crest from above. Two counts:
(1) as check/bend.py of the whole waves counts it: lead = the crest's place at x minus the straight line through x-25 and x+25 (each the middle of 3 columns); the most of it over a wave, + toward the beach, and the least (-: it hangs back);
(2) how far the crest at the white, and s metres along from it, lies behind (+) or ahead (-) of its own shoulder 40 to 50 m further along; the middle over all moments."""
import json, sys
def q(v, p=.5):
    v = sorted(x for x in v if x is not None and x == x)
    if not v: return float('nan')
    k = (len(v) - 1) * p; a = int(k); b = min(a + 1, len(v) - 1)
    return v[a] + (v[b] - v[a]) * (k - a)
skip = float(next((a.split('=')[1] for a in sys.argv if a.startswith('skip=')), 0)); S = [0, 4, 8, 12, 16, 20, 26, 32, 40]
for f in [a for a in sys.argv[1:] if a.endswith('.json')]:
    d = json.load(open(f)); sea = d['sea']; xs = sea['xs']; way = sea['way']; got = {s: [] for s in S}; n = 0; most, least = [], []
    dx = abs(xs[1] - xs[0]); off = round(25 / dx)
    for w in d['waves']:
        if w['born'] - sea['first'] < skip: continue
        edge = {round(r[0], 1): r[1] for r in w['rows']}; up, down = [], []
        for line in w.get('lines', []):
            z = line[1:]; at = edge.get(round(line[0], 1))
            mid = lambda i: q(z[i - 1:i + 2]) if 1 <= i < len(z) - 1 and all(v is not None for v in z[i - 1:i + 2]) else None
            for i in range(off + 1, len(z) - off - 1):
                a, b, c = mid(i - off), mid(i), mid(i + off)
                if None in (a, b, c): continue
                lead = b - 0.5 * (a + c); up.append(lead); down.append(lead)
            if at is None or (at - sea['start']['x']) * way < 4 or at not in xs: continue
            i = xs.index(at); far = [z[k] for k in range(i + way * round(40 / dx), i + way * round(50 / dx) + way, way) if 0 <= k < len(z) and z[k] is not None]
            if len(far) < 3: continue
            base = q(far); n += 1
            for s in S:
                k = i + way * round(s / dx)
                if 0 <= k < len(z) and z[k] is not None: got[s].append(base - z[k])
        if up: most.append(max(up)); least.append(min(down))
    print(f"{f.split('/')[-1]}: most ahead of the straight line over 50 m {q(most):+.1f} m, most behind {q(least):+.1f} ({len(most)} waves); {n} moments, behind its shoulder by metres from the white: " + '  '.join(f'{s}: {q(got[s]):+.1f}' for s in S))
