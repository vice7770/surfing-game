# backside.py bar|trace "seas" folder:tag:label[:word] …: the full-stick turn back after a full first turn, on the hands that threw the stick in every arm. TF: where the folders are. `word`: the plan's bench word ("tbk<word> …").
# bar: who is down within 5 s of the throw, when, and how long the player's bar stands under 0.3 and under 0.1 without a break up to the fall; the same for the least of the balance's own parts (margin, grip, knees); and the longest such stretch of those who stay up.
# trace: body, deck, rail, feet, speed and turn at 0.9, 1.2 and 1.4 s, the middle of the hands up 1.5 s after the throw in every arm.
import sys, os, json, numpy as np
from statistics import median
TF = os.environ.get('TF', '.')
def runs(folder, tag, sea, word):
    p = f'{TF}/{folder}/runs/{tag}-{sea}'; out = {}
    if not os.path.exists(p + '.jsonl'): return out
    L = [json.loads(l) for l in open(p + '.jsonl') if l.strip()]; cols = next(d['columns'] for d in L if d['kind'] == 'sea'); C = {k: i for i, k in enumerate(cols)}
    m = np.fromfile(p + '.f32', dtype=np.float32); m = m[:len(m) // len(cols) * len(cols)].reshape(-1, len(cols))
    for d in L:
        n = d.get('name', '').split()
        if d['kind'] != 'ride' or n[-1] != '1' or (word and n[0] != 'tbk' + word): continue
        q = m[d['at']:d['at'] + d['count']]; st = q[:, C['stick']]; a = np.nonzero(np.abs(st) > .05)[0]
        if not len(a) or len(q) < d['count']: continue
        s0 = np.sign(st[a[0]]); b = np.nonzero(st * s0 < -.4)[0]
        if not len(b): continue
        z = q[int(b[0]):]; e = np.nonzero(z[:, C['phase']] != z[0, C['phase']])[0]; end = int(e[0]) if len(e) else len(z)
        out[(sea, d['wave'], *n[1:-1])] = dict(z=z[:end], C=C, s0=s0, end=end, down=len(e) > 0 and end < 300)
    return out
def tail(v, lv): r = np.nonzero(~(v < lv))[0]; return (len(v) - 1 - r[-1] if len(r) else len(v)) / 60
def longest(v, lv):
    most = c = 0
    for x in v[:300]: c = c + 1 if x < lv else 0; most = max(most, c)
    return most / 60
def own(r): z, C = r['z'], r['C']; return np.minimum(z[:, C['margin']], np.minimum(1 - z[:, C['grip']], 1 - z[:, C['knee']]))
def bar(r): return r['z'][:, r['C']['reserve']]
quarter = lambda v: sorted(v)[int(.25 * (len(v) - 1))]
arms = [(a.split(':') + [''])[:4] for a in sys.argv[3:]]; R = [{k: v for s in sys.argv[2].split() for k, v in runs(a[0], a[1], s, a[3]).items()} for a in arms]
K = [k for k in R[0] if all(k in r for r in R)]
if sys.argv[1] == 'bar':
    for st in ('tall', 'crouch', 'compress', ''):
        ks = [k for k in K if not st or k[2] == st]; both = [k for k in ks if all(r[k]['down'] for r in R)]; print(st or 'all', len(ks), 'hands,', len(both), 'down in every arm')
        for a, r in zip(arms, R):
            F, U = [r[k] for k in ks if r[k]['down']], [r[k] for k in ks if not r[k]['down']]; g = [r[k]['end'] / 60 for k in both]
            if not F: continue
            f = lambda v, lv, w: [w(v(x), lv) for x in (F if w is tail else U)]
            show = lambda v, lv: f"{median(f(v, lv, tail)):.2f} ({quarter(f(v, lv, tail)):.2f}; {sum(x < .3 for x in f(v, lv, tail))} under 0.3 s)" + (f", stay up {median(f(v, lv, longest)):.2f} ({sum(x >= .3 for x in f(v, lv, longest))} of {len(U)} 0.3 s or more)" if U else '')
            print(f"  {a[2]:>9s} down {len(F)}; to the fall, down in every arm {median(g) if g else 0:.1f} s ({quarter(g) if g else 0:.1f}) | bar < .3: {show(bar, .3)} | bar < .1: {show(bar, .1)} | own parts < .3: {show(own, .3)}")
else:
    ks = [k for k in K if all(r[k]['end'] >= 90 for r in R)]; print(len(ks), 'hands up 1.5 s after the throw in every arm')
    for a, r in zip(arms, R):
        up = [np.nonzero(x['s0'] * x['z'][:, x['C']['bank']] > 0)[0][:1] for x in (r[k] for k in ks)]; line = f"  {a[2]:>9s} upright after {median(float(u[0]) / 60 for u in up if len(u)):.2f} s"
        for t in (54, 72, 84):
            V = []
            for x in (r[k] for k in ks):
                z, C, s0 = x['z'], x['C'], x['s0']; n = np.degrees(np.unwrap(np.radians(z[:, C['nose']]))); b = min(x['end'] - 1, t + 4)
                V.append((s0 * z[t, C['bank']], s0 * z[t, C['roll']], abs(z[t, C['rail']]), s0 * z[t, C['ask']], 1000 * s0 * z[t, C['copx']], np.hypot(z[t, C['vx']], z[t, C['vz']]), abs(n[b] - n[t - 4]) / ((b - t + 4) / 60)))
            m = [median(float(v) for v in c) for c in zip(*V)]; line += f" | {t / 60:.1f} s body {m[0]:.0f} deck {m[1]:.0f} rail {m[2]:.0f} asked {m[3]:.0f} feet {m[4]:.0f} mm speed {m[5]:.1f} turn {m[6]:.0f}/s"
        print(line)
