"""3.9q phase 18, amendment AA.3 control 3 on the arms without a bank hand (no `bk` row to carry qAct): the roll ledger
closed from the yaw closure's own pair of angular velocities (`p16hread.py`: the `sh` row's `wbA` at the step's start,
the `fn` row's `wb` at its end), about the board's long axis. Read only.

usage: python3 -I p18roll.py <runs dir> <run> <scripts, comma-separated> <seeds, comma-separated>

U.7's rides; every standing held step to 3 s. qAct = f.I.(w_end - w_start)/dt (I the board's inertia in the world, f its
long axis), regressed on the `w` row's qTot through the origin.
"""
import json
import math
import os
import sys

root, run, scripts, seeds = sys.argv[1], sys.argv[2], sys.argv[3].split(','), sys.argv[4].split(',')
IB = [[0.4258658616990128, 0.0, 0.0], [0.0, 0.4494053898546335, -0.009407104443640556], [0.0, -0.009407104443640556, 0.026205078447844657]]
DT = 1 / 60


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


for sc in scripts:
    xs, ys = [], []
    tag = f'"script":"{sc}",'
    for seed in seeds:
        base = os.path.join(root, run, f'big_s{seed}')
        R = {}
        for line in open(base + '.jsonl'):
            if tag not in line:
                continue
            k = line[9:line.index('"', 9)]
            if k not in ('b', 'w', 'sh', 'summary', 'pp'):
                continue
            r = json.loads(line)
            rd = R.setdefault(r['wave'], {})
            if k in ('summary', 'pp'):
                rd[k] = r
            else:
                rd.setdefault(k, {})[round(r['tS'] * 60)] = r
        for line in open(base + '.fin.jsonl'):
            if tag not in line:
                continue
            r = json.loads(line)
            if r['wave'] in R:
                R[r['wave']].setdefault('fn', {})[round(r['tS'] * 60)] = r
        for w, rd in R.items():
            sm = rd.get('summary') or {}
            if sm.get('stand') is None or not (rd.get('pp') or {}).get('placed'):
                continue
            B = rd.get('b', {})
            if 0 not in B or abs(cross(B[0]['bu'], B[0]['bf'])[1]) < math.sin(3 * math.pi / 180):
                continue
            tf = sm.get('fellAfterStand')
            kend = 180 if tf is None else min(180, round(tf * 60) - 1)
            W, SH, FN = rd.get('w', {}), rd.get('sh', {}), rd.get('fn', {})
            for k in range(2, kend + 1):
                b, wv, s0, f1 = B.get(k), W.get(k), SH.get(k - 1), FN.get(k)
                if b is None or wv is None or s0 is None or f1 is None:
                    continue
                up, fw = b['bu'], b['bf']
                left = cross(up, fw)
                Rm = [[left[i], up[i], fw[i]] for i in range(3)]
                row = [sum(IB[2][kk] * Rm[j][kk] for kk in range(3)) for j in range(3)]
                d = [f1['wb'][j] - s0['wbA'][j] for j in range(3)]
                xs.append(wv['qTot'])
                ys.append(sum(row[j] * d[j] for j in range(3)) / DT)
    sxx = sum(x * x for x in xs)
    k = sum(x * y for x, y in zip(xs, ys)) / sxx if sxx else None
    r2 = 1 - sum((y - k * x) ** 2 for x, y in zip(xs, ys)) / sum(y * y for y in ys) if xs else None
    print(f"- `{sc}`: qAct on qTot, slope {k:.4f}, R2 {r2:.4f} (n {len(xs)})")
