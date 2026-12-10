"""3.9q phase 8, the coordinator's note on the carve (read only, rows already on disk): the board's yaw rate per degree
of rail on the water in today's game, and the implied radius, against a real bottom turn's 3.7-4.6 m (Shormann and in
het Panhuis 2020, whole-turn means).

usage: python3 -I railturn.py <runs dir>      files <runs>/p2/{sl,hw}/A0/big_s<seed>.jsonl (A0, every script but the twin)

Per standing frame from tS 0.5 s (the `o` row's `rail`, the board's rail on the water, deg, and the `f` row's `yaw`,
the board's yaw rate about the vertical, deg/s, and `vW`, the speed through the water):
- the yaw rate toward the rail's side: sign(rail) x yaw (the turn split's sign check: the heading grows toward the side
  the rail and the stick point to);
- the turn per degree of rail: that over |rail|; the radius v / omega (omega in rad/s, v = vW);
- all frames, and steady frames: |d rail / dt| under 15 deg/s over +-0.1 s and the yaw rate's change under 30 deg/s^2.
Bins: |rail| 10-20, 20-25, 25-30, 30-35, 35-40, 40+ deg by vW 6-8, 8-10, 10-12 m/s. On the face gravity turns the nose
down by itself, so the same table is given at the foot alone (face share under 0.1 and the surface under 3 deg, the
`b` row), where the water is nearly flat; and the fall within 1 s after the frame is counted (a deep rail before a
fall is often the fall itself).
"""
import json
import math
import os
import sys

root = sys.argv[1]


def q(xs, p=0.5):
    xs = sorted(x for x in xs if x is not None and x == x)
    if not xs:
        return None
    k = (len(xs) - 1) * p
    lo, hi = int(math.floor(k)), int(math.ceil(k))
    return xs[lo] + (xs[hi] - xs[lo]) * (k - lo)


def fmt(x, n=2):
    return '-' if x is None else f'{x:.{n}f}'


frames = []
rides = set()
for bench, seeds in (('sl', range(1, 6)), ('hw', range(1, 4))):
    for seed in seeds:
        path = os.path.join(root, 'p2', bench, 'A0', f'big_s{seed}.jsonl')
        F, O, B, SM = {}, {}, {}, {}
        for line in open(path):
            if not (line.startswith('{"kind":"f"') or line.startswith('{"kind":"o"') or line.startswith('{"kind":"b"') or line.startswith('{"kind":"summary"')):
                continue
            r = json.loads(line)
            key = (r['script'], r['wave'])
            if r['kind'] == 'summary':
                SM[key] = r
                continue
            k = round(r['tS'] * 60)
            if r['kind'] == 'b':
                B.setdefault(key, {})[k] = r
            elif r['kind'] == 'f':
                if r.get('ph') == 'standing':
                    F.setdefault(key, {})[k] = r
            else:
                O.setdefault(key, {})[k] = r
        for key, o in O.items():
            f = F.get(key, {})
            for k, row in o.items():
                if k < 30 or k not in f or k - 6 not in o or k + 6 not in o or k - 6 not in f or k + 6 not in f:
                    continue
                rail = row['rail']
                if rail is None or abs(rail) < 10:
                    continue
                s = 1 if rail > 0 else -1
                yaw = s * f[k]['yaw']
                drail = abs(o[k + 6]['rail'] - o[k - 6]['rail']) / 0.2
                dyaw = abs(f[k + 6]['yaw'] - f[k - 6]['yaw']) / 0.2
                v = f[k]['vW']
                b = B.get(key, {}).get(k)
                sl = (b or {}).get('sl') or [0, 0]
                foot = bool(b and b.get('fv') and b['ff'] < 0.1 and math.degrees(math.atan(math.hypot(sl[0], sl[1]))) < 3)
                fa = (SM.get(key) or {}).get('fellAfterStand')
                soon = fa is not None and 0 <= fa - k / 60 <= 1.0
                frames.append({'rail': abs(rail), 'yaw': yaw, 'v': v, 'steady': drail < 15 and dyaw < 30, 'ride': (bench, seed) + key, 'foot': foot, 'soon': soon})
                rides.add((bench, seed) + key)

print('# 3.9q phase 8: the turn per degree of rail and the carve radius in today\'s game (read only; `tools/railturn.py`)\n')
print(f'A0, both benches (p2 rows, his catch, Compress), standing frames from tS 0.5 s with |rail| >= 10 deg: {len(frames)} frames, {len(rides)} rides.\n')
for title, pick in (('All standing frames', lambda x: True), ('At the foot (face share under 0.1, surface under 3 deg)', lambda x: x['foot']), ('At the foot, no fall within 1 s', lambda x: x['foot'] and not x['soon'])):
  print(f'**{title}**\n')
  print('| rail, deg | speed through the water, m/s | frames (steady) | falls within 1 s | yaw rate toward the rail p50, deg/s | per degree of rail p50 (p25-p75) | radius v/omega p50, m | steady: yaw rate | steady: per degree | steady: radius, m |')
  print('|---|---|---|---|---|---|---|---|---|---|')
  for lo, hi in ((10, 20), (20, 25), (25, 30), (30, 35), (35, 40), (40, 90)):
    for vlo, vhi in ((6, 8), (8, 10), (10, 12)):
        fs = [x for x in frames if lo <= x['rail'] < hi and vlo <= x['v'] < vhi and pick(x)]
        if len(fs) < 10:
            continue
        st = [x for x in fs if x['steady']]
        per = [x['yaw'] / x['rail'] for x in fs]
        rad = [x['v'] / math.radians(x['yaw']) for x in fs if x['yaw'] > 1]
        sper = [x['yaw'] / x['rail'] for x in st]
        srad = [x['v'] / math.radians(x['yaw']) for x in st if x['yaw'] > 1]
        print(f"| {lo}-{hi if hi < 90 else ''} | {vlo}-{vhi} | {len(fs)} ({len(st)}) | {sum(1 for x in fs if x['soon'])} | {fmt(q([x['yaw'] for x in fs]), 1)} | {fmt(q(per))} ({fmt(q(per, .25))}-{fmt(q(per, .75))}) | {fmt(q(rad), 1)} | "
              f"{fmt(q([x['yaw'] for x in st]), 1)} | {fmt(q(sper))} | {fmt(q(srad), 1)} |")
  print()
big = [x for x in frames if x['rail'] >= 20]
print(f"- frames at 20 deg of rail or more: {len(big)} in {len(set(x['ride'] for x in big))} rides; the highest rail reached p50 per ride: "
      f"{fmt(q([max(y['rail'] for y in frames if y['ride'] == r) for r in set(x['ride'] for x in big)]), 1)} deg")
