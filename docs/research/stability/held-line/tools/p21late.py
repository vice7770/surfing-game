"""3.9q phase 21: the late falls (after tS 4 s) of an arm with the offset aim, against the same ride in a reference run.
Read only.

usage: python3 -I p21late.py <runs dir> <run> <reference run> <script> <seeds, comma-separated>

U.7's rides. For each ride that falls after tS 4 s in the run: its fall time, and over the last 0.5 s standing before
it, p50 of the aim's I and theta (`oa` rows), the ankle's torque toward the face (the `oa` row's, or the `bd` row's aT x the
side), the board's speed |vb| (`b` rows); the same ride in the reference: its fall time (or none by 8 s), and the ankle's torque
toward the face and the speed over the same window.
"""
import json
import math
import os
import sys

root, run, ref, sc, seeds = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5].split(',')
DEG = 180 / math.pi


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def q(xs, p=0.5):
    if not xs:
        return float('nan')
    xs = sorted(xs)
    i = p * (len(xs) - 1)
    lo = int(math.floor(i))
    hi = min(lo + 1, len(xs) - 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def side(B):
    """The side of the face, read once per ride as p19line.py: the sign of the board's left on s at its first `b` row."""
    sx, sz = B[0]['sl']
    m = math.sqrt(sx * sx + 1 + sz * sz)
    n = [-sx / m, 1 / m, -sz / m]
    s = [(1 if i == 1 else 0) - n[1] * n[i] for i in range(3)]
    left = cross(B[0]['bu'], B[0]['bf'])
    return 1 if sum(left[i] * s[i] for i in range(3)) >= 0 else -1


def load(r, seed):
    rides = {}
    tag = f'"script":"{sc}",'
    for line in open(os.path.join(root, r, f'big_s{seed}.jsonl')):
        if tag not in line or not line.startswith('{"kind":"'):
            continue
        kind = line[9:line.index('"', 9)]
        if kind not in ('b', 'bd', 'oa', 'summary', 'pp'):
            continue
        d = json.loads(line)
        rd = rides.setdefault(d['wave'], {})
        if kind in ('summary', 'pp'):
            rd[kind] = d
        else:
            rd.setdefault(kind, {})[round(d['tS'] * 60)] = d
    return rides


print(f'# 3.9q phase 21: the late falls of `{run}` `{sc}` against `{ref}` (`tools/p21late.py`)\n')
print('| seed/wave | falls at, s | I p50, deg | theta p50, deg | ankle toward the face p50, N m | speed p50, m/s | reference: falls at | its ankle toward the face p50 | its speed p50 |')
print('|---|---|---|---|---|---|---|---|---|')
for seed in seeds:
    A, Rf = load(run, seed), load(ref, seed)
    for wave in sorted(A):
        rd = A[wave]
        sm = rd.get('summary') or {}
        if sm.get('stand') is None or not (rd.get('pp') or {}).get('placed'):
            continue
        B = rd.get('b', {})
        if 0 not in B or abs(cross(B[0]['bu'], B[0]['bf'])[1]) < math.sin(3 / DEG):
            continue
        tf = sm.get('fellAfterStand')
        if tf is None or tf <= 4:
            continue
        k1 = round(tf * 60) - 1
        ks = range(k1 - 29, k1 + 1)
        OA, BD = rd.get('oa', {}), rd.get('bd', {})
        ss = side(B)
        Is = [OA[k]['I'] for k in ks if k in OA]
        th = [OA[k]['off'] for k in ks if k in OA]
        at = [OA[k]['aTf'] for k in ks if k in OA] if OA else [ss * BD[k]['aT'] for k in ks if k in BD and ss is not None]
        sp = [math.hypot(B[k]['vb'][0], B[k]['vb'][2]) for k in ks if k in B]
        rr = Rf.get(wave, {})
        rs = rr.get('summary') or {}
        rtf = rs.get('fellAfterStand')
        RB, RBD = rr.get('b', {}), rr.get('bd', {})
        rss = side(RB) if 0 in RB else ss
        rat = [rss * RBD[k]['aT'] for k in ks if k in RBD and rss is not None]
        rsp = [math.hypot(RB[k]['vb'][0], RB[k]['vb'][2]) for k in ks if k in RB]
        print(f'| {seed}/{wave} | {tf:.2f} | {q(Is):.2f} | {q(th):.2f} | {q(at):.1f} | {q(sp):.2f} | '
              f'{"none by 8 s" if rtf is None else f"{rtf:.2f}"} | {q(rat):.1f} | {q(rsp):.2f} |')
