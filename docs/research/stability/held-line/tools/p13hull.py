"""3.9q phase 13, amendment U.6 (1): phase 12's "hull" group (pressure, added mass, radiation) about the board's own up,
split part by part, with buoyancy, friction, bed, froth and suction beside it, on phase 12's own steps and sign, read only.

usage: python3 -I p13hull.py <runs dir> [run, default p12/A0] [script, default hisway:band] [seeds, default 1,...,8]

The steps and sign are `tools/p12up.py`'s (T.2c): placed rides (but `hisway`), tS 0.25-1.5 s, standing, sliding steps
|slip| >= 4 deg, each part's moment about the board's up X_up = (y_X + m_X left_y - q_X fwd_y) / up_y, signed so + turns
the nose toward the side the board slides to. Pooled impulses, N m s.
"""
import json
import math
import os
import sys

root = sys.argv[1]
RUN = sys.argv[2] if len(sys.argv) > 2 else 'p12/A0'
SCRIPT = sys.argv[3] if len(sys.argv) > 3 else 'hisway:band'
SEEDS = [int(x) for x in sys.argv[4].split(',')] if len(sys.argv) > 4 else list(range(1, 9))
DEG = 180 / math.pi
DT = 1 / 60
PARTS = {
    'pressure (the bottom)': ('yP', 'qP', 'mP'), 'added mass': ('yAm', 'qAm', 'mAm'), 'radiation': ('yRad', 'qRad', 'mRad'),
    'buoyancy': ('yB', 'qB', 'mB'), 'friction': ('yFr', 'qFr', 'mFr'), 'bed': ('yBed', 'qBed', 'mBed'), 'froth': ('yFro', 'qFro', 'mFro'),
    'suction': ('ySuc', 'qSuc', 'mSuc'), 'fins': ('yFin', 'qFin', 'mFin'), 'rails': ('yRail', 'qRail', 'mRl'),
}
HULL = ('pressure (the bottom)', 'added mass', 'radiation')


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


imp = {k: 0.0 for k in PARTS}
n = 0
for seed in SEEDS:
    path = os.path.join(root, RUN, f'big_s{seed}.jsonl')
    if not os.path.exists(path):
        continue
    rides = {}
    tag = f'"script":"{SCRIPT}"'
    for line in open(path):
        if not line.startswith('{"kind":"') or tag not in line:
            continue
        kind = line[9:line.index('"', 9)]
        if kind not in ('w', 'b', 'p', 'pp', 'summary'):
            continue
        r = json.loads(line)
        rd = rides.setdefault(r['wave'], {})
        if kind in ('summary', 'pp'):
            rd[kind] = r
        else:
            rd.setdefault(kind, {})[round(r['tS'] * 60)] = r
    for wave, rd in rides.items():
        sm = rd.get('summary') or {}
        if sm.get('stand') is None or (SCRIPT != 'hisway' and not (rd.get('pp') or {}).get('placed')):
            continue
        tf = sm.get('fellAfterStand')
        kend = 90 if tf is None else min(90, round(tf * 60))
        for k in range(15, kend + 1):
            w, b, p, w0 = (rd.get(x, {}).get(kk) for x, kk in (('w', k), ('b', k), ('p', k), ('w', k - 1)))
            if None in (w, b, p, w0):
                continue
            up, fw = b['bu'], b['bf']
            left = cross(up, fw)
            rel = [b['vb'][i] - b['w'][i] for i in range(3)]
            sl = math.atan2(dot(rel, left), max(dot(rel, fw), 1e-6)) * DEG
            if abs(sl) < 4:
                continue
            s = 1 if sl > 0 else -1
            n += 1
            for x, (ky, kq, km) in PARTS.items():
                imp[x] += s * (w[ky] + p[km] * left[1] - w[kq] * fw[1]) / up[1] * DT

hull = sum(imp[x] for x in HULL)
water = sum(imp.values())
print(f"# 3.9q phase 13: phase 12's hull group about the board's own up, part by part (amendment U.6 (1); `tools/p13hull.py`)\n")
print(f"`{RUN}`, `{SCRIPT}`, Big seeds {SEEDS}; phase 12's steps and sign (T.2c): {n} sliding steps. Pooled impulses about the "
      f"board's up, N m s, + turning the nose toward the slide.\n")
print('| part | impulse | share of the hull group | share of the water |')
print('|---|---|---|---|')
for x in PARTS:
    hs = f'{imp[x] / hull * 100:.1f} %' if x in HULL and hull else '-'
    print(f'| {x} | {imp[x]:.2f} | {hs} | {imp[x] / water * 100:.1f} % |')
print(f'| the hull group (pressure, added mass, radiation) | {hull:.2f} | 100 % | {hull / water * 100:.1f} % |')
print(f'| the water | {water:.2f} | - | 100 % |')
