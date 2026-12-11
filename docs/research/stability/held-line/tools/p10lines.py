"""3.9q phase 10 (a), amendment R.3: the re-mount's lines beside his way, on the same waves.

usage: python3 -I p10lines.py <runs dir> <seeds, e.g. 1,2,3,4>      files <runs>/p10/A0/big_s<seed>.jsonl

Per script (`hisway`, `hisway:remount`, `hisway:remount:board`, `hisway:remount:rider`): the falls within 2 s and by 8 s
by cause; O1 (balance falls at 6 m/s or more on the last standing `f` row), O2 (under 6), O3 (the first standing frame
from tS 0.75 s under 6 m/s after one at 6 or more; paired with `hisway`); vW at tS 3, 5 and 8; the nose from the wave's
travel at tS 0.5, 1, 1.5, 2 and 3 (unsigned, the `b` row's `bf` against dX, dZ); the yaw rate (the `o` row's heading,
centred over +-3 frames) p50 and p90 over tS 0.25-2; and the reset's sizes from the `pp` rows (before and after).
"well above his way" (R.3): at least twice his way's falls within 2 s and at least 4 more.
"""
import json
import math
import os
import sys

root = sys.argv[1]
SEEDS = [int(x) for x in sys.argv[2].split(',')]
SCRIPTS = ('hisway', 'hisway:remount', 'hisway:remount:board', 'hisway:remount:rider')
ARM = 45


def q(xs, p=0.5):
    xs = sorted(x for x in xs if x is not None)
    if not xs:
        return None
    k = (len(xs) - 1) * p
    lo, hi = int(math.floor(k)), int(math.ceil(k))
    return xs[lo] + (xs[hi] - xs[lo]) * (k - lo)


def fmt(x, n=2):
    return '-' if x is None else f'{x:.{n}f}'


def dist(xs, n=2):
    xs = [x for x in xs if x is not None]
    return f'{fmt(q(xs), n)} ({fmt(q(xs, .25), n)}-{fmt(q(xs, .75), n)})' if xs else '-'


def wrap(a):
    return (a + 180.0) % 360.0 - 180.0


R = {}
for seed in SEEDS:
    path = os.path.join(root, 'p10', 'A0', f'big_s{seed}.jsonl')
    if not os.path.exists(path):
        continue
    for line in open(path):
        if not line.startswith('{"kind":"'):
            continue
        kind = line[9:line.index('"', 9)]
        if kind not in ('f', 'o', 'b', 'summary', 'pp'):
            continue
        r = json.loads(line)
        if r.get('script') not in SCRIPTS:
            continue
        rd = R.setdefault((r['script'], seed, r['wave']), {})
        if kind == 'summary':
            rd['sum'] = r
        elif kind == 'pp':
            rd['pp'] = r
        elif 'tS' in r:
            if kind == 'f' and r.get('ph') != 'standing':
                continue
            rd.setdefault(kind, {})[round(r['tS'] * 60)] = r


def near(D, k):
    for e in (0, 1, -1):
        if k + e in D:
            return D[k + e]
    return None


def ride(rd):
    sm = rd.get('sum', {})
    if sm.get('stand') is None:
        return None
    F, B, O = rd.get('f', {}), rd.get('b', {}), rd.get('o', {})
    ks = sorted(F)
    if not ks:
        return None
    tf = sm.get('fellAfterStand')
    kf = round(tf * 60) if tf is not None else None
    last = [k for k in ks if kf is None or k <= kf]
    x = {'fell': tf, 'cause': sm.get('cause'), 'vfall': F[last[-1]]['vW'] if (tf is not None and last) else None}
    reach = next((k for k in ks if k >= ARM and F[k]['vW'] >= 6), None)
    k6 = next((k for k in ks if reach is not None and k > reach and F[k]['vW'] < 6 and (kf is None or k <= kf)), None)
    x['t6'] = k6 / 60 if k6 is not None else None
    for t in (0.5, 1, 1.5, 2, 3, 5, 8):
        k = min(round(t * 60), 479)
        standing = kf is None or k <= kf
        f, b = near(F, k), near(B, k)
        x[f'v{t}'] = f['vW'] if f and standing else None
        nose = None
        if b and standing and b.get('bf'):
            bf = b['bf']
            h = math.hypot(bf[0], bf[2])
            if h > 0.1:
                nose = math.degrees(math.acos(max(-1, min(1, (bf[0] * b['dX'] + bf[2] * b['dZ']) / h))))
        x[f'nose{t}'] = nose
    yr = []
    for k in range(15, 121):
        if kf is not None and k > kf:
            break
        if k - 3 in O and k + 3 in O:
            yr.append(abs(wrap(O[k + 3]['hdg'] - O[k - 3]['hdg'])) * 10)
    x['yaw50'], x['yaw90'] = q(yr), q(yr, .9)
    x['pp'] = rd.get('pp')
    return x


X = {}
for (sc, seed, wave), rd in R.items():
    x = ride(rd)
    if x is not None:
        X.setdefault(sc, {})[(seed, wave)] = x

print(f'# 3.9q phase 10 (a): the re-mount at zero turn beside his way (amendment R.3; `tools/p10lines.py`)\n')
print(f'Seeds {",".join(map(str, SEEDS))}, Big, A0, 8 s. The re-mount is a test device (R.5).\n')
print('| script | rides | falls within 2 s (by cause) | balance falls by 8 s | other causes by 8 s | O1 at 6 m/s or more | O2 stalls | O3, s (dropped) | vW tS 3 / 5 / 8 (standing) | nose tS 0.5 / 1 / 1.5 / 2 / 3, deg | yaw rate tS 0.25-2, p50 / p90 deg/s (ride p50s) |')
print('|---|---|---|---|---|---|---|---|---|---|---|')
H = X.get('hisway', {})
for sc in SCRIPTS:
    xs = list(X.get(sc, {}).values())
    if not xs:
        continue
    e2 = [x for x in xs if x['fell'] is not None and x['fell'] <= 2]
    causes = {}
    for x in e2:
        causes[x['cause']] = causes.get(x['cause'], 0) + 1
    bal = [x for x in xs if x['fell'] is not None and x['cause'] == 'balance']
    oth = [x for x in xs if x['fell'] is not None and x['cause'] != 'balance']
    o1 = sum(1 for x in bal if x['vfall'] is not None and x['vfall'] >= 6)
    o2 = sum(1 for x in bal if x['vfall'] is not None and x['vfall'] < 6)
    dr = [x['t6'] for x in xs if x['t6'] is not None]
    v = ' / '.join(f"{fmt(q([x[f'v{t}'] for x in xs]))} ({sum(1 for x in xs if x[f'v{t}'] is not None)})" for t in (3, 5, 8))
    n = ' / '.join(fmt(q([x[f'nose{t}'] for x in xs]), 1) for t in (0.5, 1, 1.5, 2, 3))
    print(f"| `{sc}` | {len(xs)} | {len(e2)} {causes} | {len(bal)} | {len(oth)} | {o1} | {o2} | {dist(dr)} ({len(dr)}) | {v} | {n} | {fmt(q([x['yaw50'] for x in xs]), 1)} / {fmt(q([x['yaw90'] for x in xs]), 1)} |")
print()
h2 = sum(1 for x in H.values() if x['fell'] is not None and x['fell'] <= 2)
for sc in SCRIPTS[1:]:
    xs = X.get(sc, {})
    if not xs:
        continue
    n2 = sum(1 for x in xs.values() if x['fell'] is not None and x['fell'] <= 2)
    well = n2 >= 2 * h2 and n2 >= h2 + 4
    pr = [x['t6'] - H[w]['t6'] for w, x in xs.items() if w in H and x['t6'] is not None and H[w]['t6'] is not None]
    both2 = sum(1 for w, x in xs.items() if w in H and x['fell'] is not None and x['fell'] <= 2 and H[w]['fell'] is not None and H[w]['fell'] <= 2)
    print(f"- `{sc}`: falls within 2 s {n2} against his way's {h2} ({both2} on the same waves as his way's): well above his way: {'YES' if well else 'no'}; O3 paired (arm - his way) {dist(pr)} s (n {len(pr)})")
print()
print('## The reset\'s sizes (the `pp` rows; p50 (p25-p75) of after - before, or of the value where said)\n')
for sc in SCRIPTS[1:]:
    xs = [x['pp'] for x in X.get(sc, {}).values() if x.get('pp') and x['pp'].get('rmBefore') and x['pp'].get('rmAfter')]
    if not xs:
        continue
    def d(key, i=None, absval=False):
        vals = []
        for p in xs:
            a, b = p['rmBefore'].get(key), p['rmAfter'].get(key)
            if i is not None:
                a = a[i] if a else None
                b = b[i] if b else None
            if a is None or b is None:
                continue
            vals.append(abs(b - a) if absval else b - a)
        return dist(vals, 3)
    def val(key, which='rmBefore', absval=True):
        return dist([abs(p[which][key]) if absval else p[which][key] for p in xs if p[which].get(key) is not None], 3)
    print(f"- `{sc}` ({len(xs)} rides):")
    print(f"  - the board against the surface before: |roll| {val('rollS')} deg, |pitch| {val('pitchS')} deg; its centre over the surface {val('hS', absval=False)} m before, {val('hS', 'rmAfter', absval=False)} m after;")
    print(f"  - the board's velocity change: x {d('vb', 0)}, y {d('vb', 1)}, z {d('vb', 2)} m/s; its angular velocity before |x| {dist([abs(p['rmBefore']['w'][0]) for p in xs], 3)}, |y| {dist([abs(p['rmBefore']['w'][1]) for p in xs], 3)}, |z| {dist([abs(p['rmBefore']['w'][2]) for p in xs], 3)} rad/s;")
    print(f"  - the rider: |bank| before {val('bank')} deg (after {val('bank', 'rmAfter')}); |bank rate| before {val('bankRate')} deg/s (after {val('bankRate', 'rmAfter')}); the ankle's held command before {val('aRaw')} rad (after {val('aRaw', 'rmAfter')}); the depth before {val('dep', absval=False)} m (after {val('dep', 'rmAfter', absval=False)}); the felt lean before {val('fL')} deg (after {val('fL', 'rmAfter')}); load sense ready before {sum(p['rmBefore'].get('loadReady', 0) for p in xs)} of {len(xs)} (after {sum(p['rmAfter'].get('loadReady', 0) for p in xs)});")
    print(f"  - the body's velocity against the board's before: |x| {dist([abs(p['rmBefore']['dvBody'][0]) for p in xs if p['rmBefore'].get('dvBody')], 3)}, |y| {dist([abs(p['rmBefore']['dvBody'][1]) for p in xs if p['rmBefore'].get('dvBody')], 3)}, |z| {dist([abs(p['rmBefore']['dvBody'][2]) for p in xs if p['rmBefore'].get('dvBody')], 3)} m/s; the reserve before {val('res', absval=False)}, after {val('res', 'rmAfter', absval=False)}.")
