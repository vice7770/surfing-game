"""3.9d question 1's reader: each lab arm's place against its stance's no-input arm on the same water (paired frame by frame).

usage: python3 -I steps.py <rows.jsonl> [T_STEP=2.5]
For each arm: the speed at the step; dCz (the place, m, + toward the nose) at +0.1 ... +2.0 s; the time to 63 % and 90 % of
the input's own step (cop arms) or to -0.05 / -0.10 m; the most back; the feet's pressure Nz - Sz and its least; the hip's
angle at most; a fall's time.
"""
import json
import sys

rows = [json.loads(l) for l in open(sys.argv[1])]
T = float(sys.argv[2]) if len(sys.argv) > 2 else 2.5
by = {}
fell = {}
for x in rows:
    if x['kind'] == 'f':
        by.setdefault(x['arm'], {})[round(x['t'] * 60)] = x
    elif x['kind'] == 'fell':
        fell[x['arm']] = x['t']
TS = (0.1, 0.2, 0.3, 0.4, 0.5, 0.75, 1.0, 1.5, 2.0)
k0 = round(T * 60)
print(f"{'arm':16} {'v':>5} " + ' '.join(f'{"+"+str(t):>7}' for t in TS) + '   t-5cm  t-10cm  least   Nz-Sz least  hipA max  fell')
for arm, F in by.items():
    base = arm.split('.')[0]
    B = by.get(base)
    if B is None:
        continue
    v = F.get(k0, {}).get('v')
    d = {}
    for t in TS:
        k = k0 + round(t * 60)
        d[t] = F[k]['Cz'] - B[k]['Cz'] if k in F and k in B and F[k]['Cz'] is not None and B[k]['Cz'] is not None else None
    ks = sorted(k for k in F if k >= k0 and k in B)
    diffs = [(k, F[k]['Cz'] - B[k]['Cz']) for k in ks if F[k]['Cz'] is not None and B[k]['Cz'] is not None]
    t5 = next(((k - k0) / 60 for k, x in diffs if x <= -0.05), None)
    t10 = next(((k - k0) / 60 for k, x in diffs if x <= -0.10), None)
    least = min((x for _, x in diffs), default=None)
    nz = min((F[k]['Nz'] - F[k]['Sz'] for k in ks if F[k]['Nz'] is not None), default=None)
    hip = max((abs(F[k]['hipA']) for k in ks), default=None)
    f = lambda x: f'{x:+7.3f}' if x is not None else '      -'
    g = lambda x: f'{x:6.2f}' if x is not None else '     -'
    print(f'{arm:16} {v if v is not None else 0:5.2f} ' + ' '.join(f(d[t]) for t in TS) + f'  {g(t5)}  {g(t10)}  {f(least)}  {f(nz)}  {f(hip)}  {fell.get(arm, "")}')
