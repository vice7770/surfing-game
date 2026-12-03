"""3.8v: the read of an arm's sooner Medium falls on his way (REGISTRATION.md §6): does the path to each fall start at the entry
or after the release? Written before it was run on any row.

usage: python3 -I u3read.py <m8 dir> <base> <arm>      e.g. u3read.py <scratch>/38v/ref/m8 A0 U3

For every steered his-way ride (`hisway:left|right`) where the arm's balance fall comes 0.25 s or more sooner than the base's
(or the base lasts), per ride, the arm against the base on the same ride:
- the force line (the lean-in study): atan(vS * yaw rate / g) toward the steer, with `o.vS` and the board's world yaw rate
  `f.yaw` (deg/s); the body ahead of its pull = the bank toward the steer more than AHEAD (2 deg) past the force line;
- the time ahead of the pull over 1.0 <= tS < 2.0 (s), and the lowest balance reserve `f.res` over the same frames;
- at tS 1.0 + {0.25, 0.5, 1.0} and at the release + 0.5 s: the bank, the force line, the rail, the rider's moment `pM`
  (toward the steer), `vS`, the heading toward the steer from tS 1.0;
- the class: ENTRY when the arm is ahead of its pull at least 0.1 s longer than the base AND its lowest reserve over
  tS 1.0-2.0 is at least 0.05 below the base's; RELEASE otherwise.
"""
import json
import math
import sys

d, base, arm = sys.argv[1:4]
G = 9.81
AHEAD = 2.0
REL = 2.0


def load(a):
    lab = {}
    for line in open(f'{d}/{a}/rides.jsonl'):
        r = json.loads(line)
        lab[r['id']] = r
    o, f = {}, {}
    for s in (1, 2, 3):
        for line in open(f'{d}/{a}/med_s{s}.jsonl'):
            if line.startswith('{"kind":"o"'):
                r = json.loads(line)
                o.setdefault(f'med:s{s}:w{r["wave"]}:{r["script"]}', {})[round(r['tS'] * 60)] = r
            elif line.startswith('{"kind":"f"') and '"ph":"standing"' in line:
                r = json.loads(line)
                f.setdefault(f'med:s{s}:w{r["wave"]}:{r["script"]}', {})[round(r['tS'] * 60)] = r
    return lab, o, f


def side(k):
    return 1 if k.endswith(':left') else -1


def frame(o, f, k, n):
    a, b = o.get(k, {}).get(n), f.get(k, {}).get(n)
    if a is None or b is None or a.get('bank') is None or b.get('yaw') is None or a.get('vS') is None:
        return None
    sd = side(k)
    line = math.degrees(math.atan(a['vS'] * math.radians(sd * b['yaw']) / G))
    h0 = o[k].get(60)
    hd = None if h0 is None else sd * ((a['hdg'] - h0['hdg'] + 180) % 360 - 180)
    return {'bank': sd * a['bank'], 'line': line, 'rail': sd * a['rail'], 'pM': sd * a.get('pM', 0.0), 'vS': a['vS'],
            'H': hd, 'res': b.get('res')}


def window(o, f, k):
    ahead, low = 0, None
    for n in range(60, round(REL * 60)):
        x = frame(o, f, k, n)
        if x is None:
            continue
        if x['bank'] - x['line'] > AHEAD:
            ahead += 1
        if x['res'] is not None:
            low = x['res'] if low is None else min(low, x['res'])
    return ahead / 60, low


bl, bo, bf = load(base)
al, ao, af = load(arm)
rides = sorted(k for k in bl if k.endswith(':hisway:left') or k.endswith(':hisway:right'))
print(f'== {arm} against {base} in {d}: the sooner balance falls on his way steered, the path to each (REGISTRATION.md §6)')
counts = {'ENTRY': 0, 'RELEASE': 0}
for k in rides:
    r, b = al.get(k), bl.get(k)
    if not (r and b and r.get('stood') and b.get('stood')):
        continue
    tb = b['fellAt'] if b['fell'] else 99.0
    if not (r['fell'] and r['cause'] == 'balance' and r['fellAt'] <= tb - 0.25):
        continue
    wa, wb = window(ao, af, k), window(bo, bf, k)
    entry = wa[0] >= wb[0] + 0.1 and wa[1] is not None and wb[1] is not None and wa[1] <= wb[1] - 0.05
    cls = 'ENTRY' if entry else 'RELEASE'
    counts[cls] += 1
    vfall = None
    n = round((r['fellAt'] - 0.25) * 60)
    rows = ao.get(k, {})
    m = max([x for x in rows if x <= n], default=None)
    if m is not None:
        vfall = rows[m]['vS']
    print(f'\n{k}: {base} {b["cause"] if b["fell"] else "lasts"} {tb:.2f} -> {arm} balance {r["fellAt"]:.2f} (vS 0.25 s before {vfall}); {cls}')
    print(f'   ahead of the pull over tS 1.0-2.0: {wb[0]:.2f} -> {wa[0]:.2f} s; lowest reserve {wb[1]} -> {wa[1]}')
    for t in (1.25, 1.5, 2.0, 2.5):
        x, y = frame(bo, bf, k, round(t * 60)), frame(ao, af, k, round(t * 60))
        def p(name, nd=1):
            u = '-' if x is None or x[name] is None else f'{x[name]:.{nd}f}'
            v = '-' if y is None or y[name] is None else f'{y[name]:.{nd}f}'
            return f'{name} {u}->{v}'
        print(f'   tS {t:.2f}: ' + '  '.join(p(nm) for nm in ('H', 'bank', 'line', 'rail', 'pM')) + '  ' + p('vS', 2) + '  ' + p('res', 3))
print(f'\nclasses: {counts}')
