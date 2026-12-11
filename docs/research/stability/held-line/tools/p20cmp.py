"""3.9q phase 20, amendment AC.4: each arm against the same arm in another run, on the same waves (the stability system's
rules), and its falls by time. Read only.

usage: python3 -I p20cmp.py <runs dir> <run> <reference run> <scripts, comma-separated> <seeds, comma-separated>

Rides: U.7's (placed, standing, a `b` row at tS 0 tilted 3 deg or more across the fall line), as p18body.py. Each ride's
lowest reserve is the least `res` of its standing `f` rows from the stand to the fall or 8 s (p18body.py's), and its fall
`summary.fellAfterStand`. Against the reference ride on the same seed and wave: the lowest down / up by more than 0.10;
a fall new or 0.25 s or more sooner / gone or 0.25 s or more later; a ride that lasted 8 s and now falls.
"""
import json
import math
import os
import sys

root, run, refrun, scripts, seeds = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4].split(','), sys.argv[5].split(',')
DEG = 180 / math.pi


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def q(xs, p=0.5):
    xs = sorted(x for x in xs if x is not None)
    if not xs:
        return None
    i = (len(xs) - 1) * p
    lo = int(i)
    hi = min(lo + 1, len(xs) - 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def load(rn, seed, sc):
    rides = {}
    tag = f'"script":"{sc}"'
    for line in open(os.path.join(root, rn, f'big_s{seed}.jsonl')):
        if tag not in line or not line.startswith('{"kind":"'):
            continue
        kind = line[9:line.index('"', 9)]
        if kind not in ('b', 'f', 'summary', 'pp'):
            continue
        r = json.loads(line)
        if r.get('script') != sc:
            continue
        rd = rides.setdefault(r['wave'], {})
        if kind in ('summary', 'pp'):
            rd[kind] = r
        elif kind == 'f':
            rd.setdefault('f', []).append(r)
        elif round(r['tS'] * 60) == 0:
            rd['b0'] = r
    out = {}
    for wave, rd in rides.items():
        sm = rd.get('summary') or {}
        if sm.get('stand') is None or not (rd.get('pp') or {}).get('placed'):
            continue
        b0 = rd.get('b0')
        if b0 is None or abs(cross(b0['bu'], b0['bf'])[1]) < math.sin(3 / DEG):
            continue
        tf = sm.get('fellAfterStand')
        kf = round(tf * 60) if tf is not None else 8 * 60 + 1
        fr = [r for r in rd.get('f', []) if r.get('ph') == 'standing' and 'res' in r and r['tS'] * 60 < kf + 0.5 and r['tS'] <= 8]
        out[(seed, wave)] = (min(r['res'] for r in fr) if fr else None, tf)
    return out


print(f'# 3.9q phase 20: `{run}` against `{refrun}` on the same waves (amendment AC.4; `tools/p20cmp.py`)\n')
print('| script | rides | fell within 2 s / 4 s / by 8 s | (reference) | fall times, s | lowest reserve p50 (reference) | '
      'lowest down / up by more than 0.10 | falls new or 0.25 s sooner / gone or 0.25 s later | lasted 8 s and now falls |')
print('|---|---|---|---|---|---|---|---|---|')
for sc in scripts:
    A, R = {}, {}
    for seed in seeds:
        A.update(load(run, seed, sc))
        R.update(load(refrun, seed, sc))
    def falls(D):
        t = [tf for _, tf in D.values() if tf is not None]
        return f'{sum(1 for x in t if x < 2)} / {sum(1 for x in t if x < 4)} / {len(t)}'
    dn = up = sooner = later = held = 0
    for key, (lo, tf) in A.items():
        if key not in R:
            continue
        lo0, tf0 = R[key]
        if lo is not None and lo0 is not None:
            dn += lo0 - lo > 0.10
            up += lo - lo0 > 0.10
        if tf is not None and (tf0 is None or tf <= tf0 - 0.25):
            sooner += 1
        if tf0 is not None and (tf is None or tf >= tf0 + 0.25):
            later += 1
        held += tf0 is None and tf is not None
    times = ', '.join(f'{tf:.2f}' for _, tf in sorted(A.values(), key=lambda v: (v[1] is None, v[1] or 0)) if tf is not None)
    la, lr = q([lo for lo, _ in A.values()]), q([lo for lo, _ in R.values()])
    print(f'| `{sc}` | {len(A)} (reference {len(R)}, shared {len(set(A) & set(R))}) | {falls(A)} | {falls(R)} | {times or "-"} | '
          f'{"-" if la is None else f"{la:.3f}"} ({"-" if lr is None else f"{lr:.3f}"}) | {dn} / {up} | {sooner} / {later} | {held} |')
