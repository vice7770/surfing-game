"""3.9q phase 10, post hoc (not registered): the placed rides paired with his way, and the board's side load across the face.

usage: python3 -I p10side.py <runs dir>      files <runs>/{p8,p9,p10}/A0/big_s<1..8>.jsonl

A. Phase 9's tilt and k bins (p9roll's: the tilt |roll - rail| on the `o` row at tS 0.25; k from the `pp` row), with his
   way and the zero-turn re-mount on the same waves. A fall is one by tS 2.0 (any cause).
B. Across the board, on the placed rides (phase 8's `hisway:place`, phase 9's `hisway:band` and `hisway:hold`) and his
   way, tS 0.25 to the last standing frame, at most 1.5 s (`b` rows):
   - the slip through the water at the board, + toward the low side (the side fixed per ride at tS 0.25 as p10read's);
   - gravity's component along the board's side axis on board and rider (m g, the axis toward the high side), and the
     water's (the sum of the `b` row's water forces on that axis), in N.
   Then, on the placed rides with at least 4 m/s along the board, the water's side force against the slip (the force
   on the board's side axis, signed against the slip's direction) by the slip's size, with the fins' and rails' shares.
C. The slip's size on the placed rides with a tilt of 10 deg or more, by arm and outcome (a fall by tS 2 against a ride
   standing at tS 2), over tS 0.25-2.
"""
import json
import math
import os
import sys

root = sys.argv[1]
DEG = 180 / math.pi
G0 = 9.81
WATER = ('Fb', 'Fp', 'Fam', 'Frad', 'Ffr', 'Fbed', 'Ffin', 'Frl', 'Ffro', 'Fsuc', 'Frw')
PLACED = (('p8', 'hisway:place'), ('p9', 'hisway:band'), ('p9', 'hisway:hold'))
ALL = (('p8', 'hisway'),) + PLACED + (('p10', 'hisway:remount'),)


def q(xs, p=0.5):
    xs = sorted(x for x in xs if x is not None)
    if not xs:
        return None
    k = (len(xs) - 1) * p
    lo, hi = int(math.floor(k)), int(math.ceil(k))
    return xs[lo] + (xs[hi] - xs[lo]) * (k - lo)


def f(x, n=1):
    return '-' if x is None else f'{x:.{n}f}'


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


R = {}
for run, sc in ALL:
    for seed in range(1, 9):
        path = os.path.join(root, run, 'A0', f'big_s{seed}.jsonl')
        for line in open(path):
            if not line.startswith('{"kind":"'):
                continue
            kind = line[9:line.index('"', 9)]
            if kind not in ('b', 'o', 'pp', 'summary'):
                continue
            r = json.loads(line)
            if r.get('script') != sc:
                continue
            rd = R.setdefault((sc, seed, r['wave']), {'b': {}})
            if kind == 'summary':
                rd['sum'] = r
            elif kind == 'pp':
                rd['pp'] = r
            elif kind == 'o' and r.get('tS') is not None and abs(r['tS'] - 0.25) < 0.009:
                rd['tilt'] = abs(r['roll'] - r['rail'])
            elif kind == 'b' and r.get('tS') is not None:
                rd['b'][round(r['tS'] * 60)] = r


def fell2(rd):
    sm = (rd or {}).get('sum') or {}
    t = sm.get('fellAfterStand')
    return sm.get('stand') is not None and t is not None and t <= 2


def isplaced(sc, rd):
    return sc in [s for _, s in PLACED] and (rd.get('pp') or {}).get('placed') and rd.get('sum', {}).get('stand') is not None


print('# 3.9q phase 10, post hoc: the placed rides paired with his way, and the side load across the face (`tools/p10side.py`)\n')
print('Not registered. A0, Big `vb`, seeds 1-8, 8 s. Phase 8\'s `hisway` and `hisway:place`, phase 9\'s `hisway:band` and `hisway:hold`, phase 10\'s `hisway:remount`.\n')
print('## A. Phase 9\'s bins, with his way and the zero-turn re-mount on the same waves (falls by tS 2.0)\n')
for lab, key, bins in (('the tilt at tS 0.25, deg', 'tilt', ((0, 5), (5, 10), (10, 15), (15, 90))),
                       ('k, deg', 'k', ((0, 15), (15, 25), (25, 35), (35, 45), (45, 180)))):
    print(f'| {lab} | placed rides | placed falls | his way on the same waves | the re-mount on the same waves | placed falls where his way stands |')
    print('|---|---|---|---|---|---|')
    for lo, hi in bins:
        rows = []
        for (sc, s, w), rd in R.items():
            if not isplaced(sc, rd):
                continue
            v = rd.get('tilt') if key == 'tilt' else rd['pp'].get('k')
            if v is not None and lo <= v < hi:
                rows.append((sc, s, w))
        if not rows:
            continue
        a = sum(fell2(R[k]) for k in rows)
        h = sum(fell2(R.get(('hisway', k[1], k[2]))) for k in rows)
        m = sum(fell2(R.get(('hisway:remount', k[1], k[2]))) for k in rows)
        x = sum(fell2(R[k]) and not fell2(R.get(('hisway', k[1], k[2]))) for k in rows)
        n = len(rows)
        print(f'| {lo}-{hi if hi < 90 else "up"} | {n} | {a} ({a / n:.2f}) | {h} ({h / n:.2f}) | {m} ({m / n:.2f}) | {x} |')
    print()
low = sorted((sc, s, w) for (sc, s, w), rd in R.items() if isplaced(sc, rd) and rd.get('tilt') is not None and rd['tilt'] < 5)
print('The placed rides under 5 deg of tilt, by arm (falls by tS 2 / rides; his way on the same waves):',
      '; '.join(f"`{sc}` {sum(fell2(R[k]) for k in low if k[0] == sc)} / {sum(1 for k in low if k[0] == sc)} (his way {sum(fell2(R.get(('hisway', k[1], k[2]))) for k in low if k[0] == sc)})" for _, sc in PLACED))
print()

print('## B. Across the board: the slip, gravity and the water (tS 0.25 to the last standing frame, at most 1.5 s)\n')
print('| script | frames | slip toward the low side, p50 / p90 deg | per ride max, p50 deg | gravity on board and rider along the side axis, toward the low side, p50 N | the water on that axis toward the high side, p50 N |')
print('|---|---|---|---|---|---|')
bins = {}
for (run, sc) in (('p8', 'hisway'),) + PLACED:
    sl, mx, gr, wa = [], [], [], []
    for (s_, seed, w), rd in R.items():
        if s_ != sc or rd.get('sum', {}).get('stand') is None:
            continue
        if sc != 'hisway' and not isplaced(sc, rd):
            continue
        B = rd['b']
        b0 = B.get(15)
        if not b0:
            continue
        bl = cross(b0['bu'], b0['bf'])
        x = -b0['dX'] * bl[0] - b0['dZ'] * bl[2]
        h = math.hypot(bl[0], bl[2])
        sg = 0 if h < 1e-6 or abs(x / h) < math.sin(5 / DEG) else (1 if x > 0 else -1)
        tf = rd['sum'].get('fellAfterStand')
        kend = min(90, round(tf * 60) if tf is not None else 90)
        one = []
        for k in range(15, kend + 1):
            b = B.get(k)
            if not b:
                continue
            bf, bu = b['bf'], b['bu']
            left = cross(bu, bf)
            rel = [b['vb'][i] - b['w'][i] for i in range(3)]
            va = dot(rel, bf)
            s1 = sg if sg != 0 else 1
            slip = -s1 * math.atan2(dot(rel, left), max(va, 1e-6)) * DEG
            if sg == 0:
                slip = abs(slip)
            one.append(slip)
            hh = [s1 * c for c in left]
            m = b['mb'] + b['mr']
            gr.append(m * G0 * hh[1] if sg != 0 else None)
            wa.append(sum(dot(b[fk], hh) for fk in WATER if b.get(fk)) if sg != 0 else None)
            if sc != 'hisway' and va >= 4:
                sraw = math.atan2(dot(rel, left), va) * DEG
                a = abs(sraw)
                sgn = 1 if sraw > 0 else -1
                lo = next(lo for lo, hi in ((0, 1), (1, 2), (2, 4), (4, 8), (8, 90)) if lo <= a < hi)
                e = bins.setdefault(lo, {'n': 0, 'all': [], 'fin': [], 'rail': [], 'v': []})
                e['n'] += 1
                e['v'].append(va)
                e['all'].append(-sgn * sum(dot(b[fk], left) for fk in WATER if b.get(fk)))
                e['fin'].append(-sgn * dot(b['Ffin'], left) if b.get('Ffin') else 0)
                e['rail'].append(-sgn * dot(b['Frl'], left) if b.get('Frl') else 0)
        sl += one
        if one:
            mx.append(max(one))
    print(f'| `{sc}` | {len(sl)} | {f(q(sl))} / {f(q(sl, .9))} | {f(q(mx))} | {f(q(gr), 0)} | {f(q(wa), 0)} |')
print('\n(His way\'s rides are mostly two-sided, the board within 5 deg of the wave\'s travel: their slip is unsigned and their side axis is not read.)\n')
print('The placed rides with 4 m/s or more along the board: the water\'s side force against the slip, by the slip\'s size\n')
print('| \\|slip\\|, deg | frames | speed along the board, p50 m/s | the water against the slip, p50 N | the fins | the rails |')
print('|---|---|---|---|---|---|')
for lo in sorted(bins):
    e = bins[lo]
    hi = {0: 1, 1: 2, 2: 4, 4: 8, 8: 'up'}[lo]
    print(f"| {lo}-{hi} | {e['n']} | {f(q(e['v']))} | {f(q(e['all']), 0)} | {f(q(e['fin']), 0)} | {f(q(e['rail']), 0)} |")
print()

print('## C. The slip\'s size on the placed rides at a tilt of 10 deg or more (tS 0.25-2, + toward the low side)\n')
print('| script | outcome by tS 2 | rides | per ride max slip, p50 (p25-p75) deg | per ride mean slip, p50 deg |')
print('|---|---|---|---|---|')
for _, sc in PLACED:
    for fall in (True, False):
        mx, mn = [], []
        for (s_, seed, w), rd in R.items():
            if s_ != sc or not isplaced(sc, rd) or rd.get('tilt') is None or rd['tilt'] < 10:
                continue
            if fell2(rd) != fall:
                continue
            B = rd['b']
            b0 = B.get(15)
            if not b0:
                continue
            bl = cross(b0['bu'], b0['bf'])
            sg = 1 if (-b0['dX'] * bl[0] - b0['dZ'] * bl[2]) > 0 else -1
            tf = rd['sum'].get('fellAfterStand')
            kend = min(120, round(tf * 60) if tf is not None else 120)
            one = []
            for k in range(15, kend + 1):
                b = B.get(k)
                if not b:
                    continue
                left = cross(b['bu'], b['bf'])
                rel = [b['vb'][i] - b['w'][i] for i in range(3)]
                one.append(-sg * math.atan2(dot(rel, left), max(dot(rel, b['bf']), 1e-6)) * DEG)
            if one:
                mx.append(max(one))
                mn.append(sum(one) / len(one))
        if mx:
            print(f"| `{sc}` | {'falls' if fall else 'standing'} | {len(mx)} | {f(q(mx))} ({f(q(mx, .25))}-{f(q(mx, .75))}) | {f(q(mn))} |")
