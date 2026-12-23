"""why.py <arm> <file.jsonl> ...: what the trial did, from the rows and `.sees` of `arms.ts`. For the rides it ends 0.25 s or more sooner, and for those it makes longer: when it came in, which way the body went over
(toward the beach, as the water's tilt points, or into the wave), and the speed. Then how fast the water under the board steepens 0.3 s ahead in all its rides: what `quick` would have had to act on."""
import json, os, sys
from collections import defaultdict
from statistics import median
R = defaultdict(dict); N = defaultdict(dict); E = {}
ARM, *FS = [x for x in sys.argv[1:] if x != '-v']
for f in FS:
    sea = os.path.basename(f).split('.')[0]
    for l in open(f):
        if l.startswith('{"kind":"f"'):
            d = json.loads(l)
            if d['at'] and 'hd' in d: R[sea, d['wave'], d['script']][round(d['tS'] * 60)] = d
        elif l.startswith('{"kind":"summary"'):
            d = json.loads(l)
            if d['stand'] is not None: E[sea, d['wave'], d['script']] = (min(8, d['fellAfterStand'] or 8), d['cause'])
    for l in open(f + '.sees'):
        w, s, n, *x = l.split()
        if s.endswith(':' + ARM): N[sea, int(w), s][int(n)] = list(map(float, x))
out = {'shorter': [], 'longer': []}
for k, (end, cause) in E.items():
    if not k[2].endswith(':' + ARM): continue
    o = E[k[:2] + (k[2][:-len(ARM)] + 'off',)]
    kind = 'shorter' if end <= o[0] - .25 else 'longer' if end >= o[0] + .25 else None
    if not kind: continue
    n = N[k]; r = R[k]; first = next((t for t in sorted(n) if abs(n[t][1]) > 2), None)
    if first is None: out[kind].append((k, None)); continue
    side = 1 if n[first][1] < 0 else -1   # the balance's sign is the other way round: + here is toward the beach
    last = max(r); g = lambda t, q: r[min(max(r), max(min(r), t))][q]
    out[kind].append((k, first / 60, side * g(first, 'b'), g(first, 'vW'), max(side * r[t]['b'] for t in r if t >= first), side * g(last, 'b'), end, max(abs(n[t][1]) for t in n), side * (g(first + 30, 'hd') - g(first, 'hd'))))
for kind, rows in out.items():
    q = [x for x in rows if x[1] is not None]
    print(f'{kind}: {len(rows)} rides; the trial moved upright by over 2 deg in {len(q)}')
    if not q: continue
    m = lambda i: median(x[i] for x in q)
    print(f'  it comes in at {m(1):.2f} s (middle), speed {m(3):.1f} m/s, lean toward the beach {m(2):.0f} deg; it moves upright by {m(7):.0f} deg at the most')
    print(f'  end {median(x[6] - x[1] for x in q):.2f} s later; furthest lean toward the beach {m(4):.0f}; at the end over 25 deg toward the beach {sum(x[5] > 25 for x in q)}, over 25 into the wave {sum(x[5] < -25 for x in q)}, between {sum(abs(x[5]) <= 25 for x in q)}')
    if '-v' in sys.argv: [print('   ', x) for x in q]
steps = [x[3] - x[2] for k in N for x in N[k].values()]; ease = [min(1, max(0, (s - 6) / 12)) for s in steps]; ease = [x * x * (3 - 2 * x) for x in ease]
per = {k: max((x[3] - x[2] for x in N[k].values()), default=0) for k in N}
print(f'{len(N)} rides with the trial, {len(steps)} frames: over 6 deg steeper 0.3 s ahead in {100 * sum(s > 6 for s in steps) / len(steps):.1f} % of the frames and {sum(v > 6 for v in per.values())} rides, over 9 in {sum(v > 9 for v in per.values())}, over 12 in {sum(v > 12 for v in per.values())}; `quick` over a twentieth in {100 * sum(e > .05 for e in ease) / len(ease):.1f} % of the frames')
