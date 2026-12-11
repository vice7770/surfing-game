"""3.9q phase 16, amendment Y.1: the mechanism test's read (and Y.3's control 1). Read only.

usage: python3 -I p16mech.py <runs dir> <kicked run> <in-solve run> <seeds, comma-separated> [<phase 15 run>]

Rides: U.7's 15 (placed, standing, the board at tS 0 tilted 3 deg or more across the fall line), paired by seed and wave
between `hisway:slip0` and `hisway:rail10` (a constant 10 N m into the face from the first held step, no ramp).
Per ride, over tS 0-0.05 s (steps 1-3), with the face's axes per step (V.1) and + into the face (x sign(f.t)):
- the heel: the board's turn about its own f from tS 0 to 0.05 s (deg), and beta's change (deg);
- the water's added-mass roll as the ledger books it (`w` qAm, mean N m) and as the tap splits it (`am`: C's implicit
  part, C's entry and its explicit share, D's plate), summed over the two sides;
- each less `slip0`'s on the same ride; the ledger's excess over the push (10 N m).
Control 1 (with a phase 15 run): every row of `slip0` at tS <= 1 s in the kicked run, of a kind phase 15 wrote, equals
phase 15's byte for byte.
"""
import json
import math
import os
import sys

root, kick, solve, seeds = sys.argv[1], sys.argv[2], sys.argv[3], [int(x) for x in sys.argv[4].split(',')]
p15 = sys.argv[5] if len(sys.argv) > 5 else None
DEG = 180 / math.pi
PUSH = 10.0
K3 = 3


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def unit(a):
    m = math.sqrt(dot(a, a))
    return [x / m for x in a]


def q(xs, p=0.5):
    xs = sorted(x for x in xs if x is not None)
    if not xs:
        return None
    i = (len(xs) - 1) * p
    lo = int(i)
    hi = min(lo + 1, len(xs) - 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def f(x, n=1):
    return '-' if x is None else f'{x:.{n}f}'


def tri(xs, n=1):
    return f'{f(q(xs, .5), n)} ({f(q(xs, .1), n)} / {f(q(xs, .9), n)})'


def axes(b):
    sx, sz = b['sl']
    n = unit([-sx, 1, -sz])
    s = unit([(1 if i == 1 else 0) - n[1] * n[i] for i in range(3)])
    return n, s, list(cross(n, s))


def load(run, seed, sc):
    tag = f'"script":"{sc}"'
    rides = {}
    path = os.path.join(root, run, f'big_s{seed}.jsonl')
    if not os.path.exists(path):
        return rides
    for line in open(path):
        if tag not in line or not line.startswith('{"kind":"'):
            continue
        kind = line[9:line.index('"', 9)]
        if kind not in ('b', 'w', 'am', 'bp', 'summary', 'pp'):
            continue
        r = json.loads(line)
        if r.get('script') != sc:
            continue
        rd = rides.setdefault(r['wave'], {})
        if kind in ('summary', 'pp'):
            rd[kind] = r
        else:
            rd.setdefault(kind, {})[round(r['tS'] * 60)] = r
    return rides


def measure(rd):
    sm = rd.get('summary') or {}
    B = rd.get('b', {})
    if sm.get('stand') is None or not (rd.get('pp') or {}).get('placed') or 0 not in B or K3 not in B:
        return None
    if abs(cross(B[0]['bu'], B[0]['bf'])[1]) < math.sin(3 / DEG):
        return None
    b0, b3 = B[0], B[K3]
    n0, s0, t0 = axes(b0)
    sg = 1 if dot(b0['bf'], t0) >= 0 else -1
    turn = math.atan2(dot(cross(b0['bu'], b3['bu']), b0['bf']), dot(b0['bu'], b3['bu'])) * DEG
    n3, s3, _ = axes(b3)
    beta0 = math.atan2(dot(b0['bu'], s0), dot(b0['bu'], n0)) * DEG
    beta3 = math.atan2(dot(b3['bu'], s3), dot(b3['bu'], n3)) * DEG
    W, AM = rd.get('w', {}), rd.get('am', {})
    out = {'turn': sg * turn, 'dbeta': beta3 - beta0, 'tf': sm.get('fellAfterStand')}
    led, parts = [], {'imp': [], 'entE': [], 'entI': [], 'D': []}
    for k in range(1, K3 + 1):
        b = B.get(k) or b0
        _, _, t = axes(b)
        sk = 1 if dot(b['bf'], t) >= 0 else -1
        if W.get(k):
            led.append(sk * W[k]['qAm'])
        a = AM.get(k)
        if a:
            for x in parts:
                parts[x].append(sk * (a[x][0] + a[x][1]))
    out['am'] = sum(led) / len(led) if led else None
    for x, v in parts.items():
        out[x] = sum(v) / len(v) if v else None
    return out


RES = {}
for run in (kick, solve):
    for sc in ('hisway:slip0', 'hisway:rail10'):
        for seed in seeds:
            for wave, rd in load(run, seed, sc).items():
                m = measure(rd)
                if m is not None:
                    RES[(run, sc, seed, wave)] = m

print('# 3.9q phase 16, amendment Y.1: the mechanism test (`tools/p16mech.py`)\n')
print('A constant 10 N m into the face from the first held step, kicked on the bare board (`applyImpulse`, as phases '
      '13-15) or added to the solve\'s right-hand side (`HANDS=push`). p50 (p10 / p90) over the paired rides; tS 0-0.05 s; '
      '+ into the face.\n')
print('| run | rides | heel about f, deg: rail10 | less slip0 | beta change, deg: rail10 | less slip0 | added mass, ledger N m: rail10 | less slip0 | (less slip0) / push | C implicit, less slip0 | C entry (explicit + implicit), less slip0 | D plate, less slip0 |')
print('|---|---|---|---|---|---|---|---|---|---|---|---|')
for run in (kick, solve):
    keys = [(s, w) for (r, sc, s, w) in RES if r == run and sc == 'hisway:rail10' and (run, 'hisway:slip0', s, w) in RES]
    col = {x: [] for x in ('turn', 'dturn', 'beta', 'dbeta', 'am', 'dam', 'ratio', 'dimp', 'dent', 'dD')}
    for s, w in keys:
        a, z = RES[(run, 'hisway:rail10', s, w)], RES[(run, 'hisway:slip0', s, w)]
        col['turn'].append(a['turn'])
        col['dturn'].append(a['turn'] - z['turn'])
        col['beta'].append(a['dbeta'])
        col['dbeta'].append(a['dbeta'] - z['dbeta'])
        if a['am'] is not None and z['am'] is not None:
            col['am'].append(a['am'])
            col['dam'].append(a['am'] - z['am'])
            col['ratio'].append((a['am'] - z['am']) / PUSH)
        if a['imp'] is not None and z['imp'] is not None:
            col['dimp'].append(a['imp'] - z['imp'])
            col['dent'].append((a['entE'] + a['entI']) - (z['entE'] + z['entI']))
            col['dD'].append(a['D'] - z['D'])
    label = 'kicked' if run == kick else 'in the solve'
    print(f"| {label} (`{run}`) | {len(keys)} | {tri(col['turn'], 2)} | {tri(col['dturn'], 2)} | {tri(col['beta'], 2)} | {tri(col['dbeta'], 2)} | "
          f"{tri(col['am'])} | {tri(col['dam'])} | {tri(col['ratio'], 2)} | {tri(col['dimp'])} | {tri(col['dent'])} | {tri(col['dD'])} |")
    RES[('col', run)] = col

ck, cs = RES[('col', kick)], RES[('col', solve)]
hk, hs = q(ck['dturn']), q(cs['dturn'])
rk, rs = q(ck['ratio']), q(cs['ratio'])
print(f"\nY.1's rule: the kicked heel (less slip0) {f(hk, 2)} deg is {f(hk / hs if hs else None, 1)} x the in-solve "
      f"{f(hs, 2)} (needs >= 4); the kicked ledger ratio {f(rk, 2)} (needs >= 8); the in-solve {f(rs, 2)} (needs < 2): "
      f"the advisor {'holds' if hs and hk / hs >= 4 and rk is not None and rk >= 8 and rs is not None and rs < 2 else 'does not hold'}.")

if p15:
    kinds_p15, same, diff, missing = set(), 0, 0, 0
    first_diff = None
    for seed in seeds:
        def rows(run):
            out = {}
            path = os.path.join(root, run, f'big_s{seed}.jsonl')
            if not os.path.exists(path):
                return out
            for line in open(path):
                if '"script":"hisway:slip0"' not in line or not line.startswith('{"kind":"'):
                    continue
                r = json.loads(line)
                if r.get('script') != 'hisway:slip0' or 'tS' not in r or r['tS'] > 1 + 1e-9:
                    continue
                out[(r['kind'], r['wave'], round(r['tS'] * 60))] = line.rstrip('\n')
            return out
        a, z = rows(p15), rows(kick)
        kinds_p15 |= {k[0] for k in a}
        for key, line in a.items():
            other = z.get(key)
            if other is None:
                missing += 1
            elif other == line:
                same += 1
            else:
                diff += 1
                first_diff = first_diff or key
    print(f"\nControl 1: slip0's rows at tS <= 1 s of the kinds phase 15 wrote ({', '.join(sorted(kinds_p15))}): "
          f"{same} equal, {diff} different (first {first_diff}), {missing} missing in `{kick}`.")
