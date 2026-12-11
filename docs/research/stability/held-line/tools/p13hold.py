"""3.9q phase 13, amendment U.2: the held slides' own checks, read only.

usage: python3 -I p13hold.py <runs dir> [run, default p13/A0] [seeds, default 1,...,8]

Per target (`hisway:slip<N>`, placed rides, tS 0.25-1.5 s, standing):
- the yaw ledger against the motion, two ways: the board's own I dw/dt (T.3b's tensor) from the fins' tap's `wb` at step
  k (written before the hand) and, as the start, (a) the `sh` row's `wbA` at step k-1 (after the hand: the step's own
  motion), (b) the tap's `wb` at step k-1 (before the hand: the confound phase 11's tap carried). Slope of `yTot` on
  each, through the origin, and R2;
- the hand's |dw_y| per step (deg/s) and its moment toward the slide (`tau` x sigma; + turns the nose toward the low side).
"""
import json
import math
import os
import sys

root = sys.argv[1]
RUN = sys.argv[2] if len(sys.argv) > 2 else 'p13/A0'
SEEDS = [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else list(range(1, 9))
DT = 1 / 60
DEG = 180 / math.pi
IB = [[0.4258658616990128, 0.0, 0.0], [0.0, 0.4494053898546335, -0.009407104443640556], [0.0, -0.009407104443640556, 0.026205078447844657]]
TARGETS = (0, 2, 4, 6, 8, 10)


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def q(xs, p=0.5):
    xs = sorted(xs)
    if not xs:
        return None
    i = (len(xs) - 1) * p
    lo = int(i)
    hi = min(lo + 1, len(xs) - 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def f(x, n=3):
    return '-' if x is None else f'{x:.{n}f}'


def yrow(b):
    up, fw = b['bu'], b['bf']
    left = cross(up, fw)
    Rm = [[left[i], up[i], fw[i]] for i in range(3)]
    RI = [[sum(Rm[i][k] * IB[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
    return [sum(RI[1][k] * Rm[j][k] for k in range(3)) for j in range(3)]


def ols(xs, ys):
    sxx = sum(x * x for x in xs)
    k = sum(x * y for x, y in zip(xs, ys)) / sxx
    return k, 1 - sum((y - k * x) ** 2 for x, y in zip(xs, ys)) / sum(y * y for y in ys)


print('# 3.9q phase 13: the held slides\' own checks (amendment U.2; `tools/p13hold.py`)\n')
print(f'`{RUN}`, Big seeds {SEEDS}, placed held rides, tS 0.25-1.5 s, standing.\n')
print('| target, deg | rows | yTot on I dw/dt from after the hand (the step\'s own motion): slope, R2 | the same from before the hand (the confound): slope, R2 | the hand\'s abs dw_y per step, p50 / p90 deg/s | the hand\'s moment toward the slide, p50 (p25 / p75) N m |')
print('|---|---|---|---|---|---|')
for t in TARGETS:
    script = f'hisway:slip{t}'
    xa, xb, ys, dw, tau = [], [], [], [], []
    for seed in SEEDS:
        base = os.path.join(root, RUN, f'big_s{seed}')
        if not os.path.exists(base + '.jsonl'):
            continue
        tag = f'"script":"{script}"'
        rides = {}
        for line in open(base + '.jsonl'):
            if tag not in line or not line.startswith('{"kind":"'):
                continue
            kind = line[9:line.index('"', 9)]
            if kind not in ('w', 'b', 'sh', 'summary', 'pp'):
                continue
            r = json.loads(line)
            rd = rides.setdefault(r['wave'], {})
            if kind in ('summary', 'pp'):
                rd[kind] = r
            else:
                rd.setdefault(kind, {})[round(r['tS'] * 60)] = r
        tap = {}
        if os.path.exists(base + '.fin.jsonl'):
            for line in open(base + '.fin.jsonl'):
                if tag in line:
                    r = json.loads(line)
                    tap[(r['wave'], round(r['tS'] * 60))] = r['wb']
        for wave, rd in rides.items():
            sm = rd.get('summary') or {}
            if sm.get('stand') is None or not (rd.get('pp') or {}).get('placed'):
                continue
            tf = sm.get('fellAfterStand')
            kend = 90 if tf is None else min(90, round(tf * 60))
            for k in range(15, kend + 1):
                w, b, sh, sh0 = rd.get('w', {}).get(k), rd.get('b', {}).get(k), rd.get('sh', {}).get(k), rd.get('sh', {}).get(k - 1)
                w1, w0 = tap.get((wave, k)), tap.get((wave, k - 1))
                if sh is not None:
                    dw.append(abs(sh['wA'] - sh['wB']) * DEG)
                    tau.append(sh['sig'] * sh['tau'])
                if None in (w, b, sh0, w1, w0):
                    continue
                yr = yrow(b)
                xa.append(sum(yr[j] * (w1[j] - sh0['wbA'][j]) for j in range(3)) / DT)
                xb.append(sum(yr[j] * (w1[j] - w0[j]) for j in range(3)) / DT)
                ys.append(w['yTot'])
    if not ys:
        print(f'| {t} | 0 | - | - | - | - |')
        continue
    ka, ra = ols(xa, ys)
    kb, rb = ols(xb, ys)
    print(f'| {t} | {len(ys)} | {f(ka)}, {f(ra, 4)} | {f(kb)}, {f(rb, 4)} | {f(q(dw), 1)} / {f(q(dw, .9), 1)} | {f(q(tau), 1)} ({f(q(tau, .25), 1)} / {f(q(tau, .75), 1)}) |')
