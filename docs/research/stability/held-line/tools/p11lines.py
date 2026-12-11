"""3.9q phase 11 (a), amendment S.3-S.4: the fin doses against x1, falls and turn side by side.

usage: python3 -I p11lines.py <runs dir> [--sline-x1 sl/A0|p11x1/A0]
  x1: `hisway` from <runs>/p8/A0, `hisway:band` and `hisway:hold` from <runs>/p9/A0 (seeds 1-8), the S-line from
      <runs>/sl/A0 (seeds 1-5; or p11x1/A0 when S.2's check says it differs);
  x2, x4: every script from <runs>/p11x2/A0 and <runs>/p11x4/A0.
Per script and dose: the rides standing, the falls within 2 s (by cause) and the balance falls by 8 s; on the placed
arms the placed rides and the rides on the line at tS 1, 2 and 4 (Q.3: standing, the `pt` nose 25 deg or more and the
`b` aoc 2-6 m, the nearest rows within +-1 step); the nose at tS 0.5-3 (p50 of those standing; unsigned on `hisway`);
the yaw rate over tS 0.25-2 (the `o` heading centred over +-3 frames, |deg/s|; p50 and p90 of the ride p50s); the slip
(p10side's: through the water at the board, + toward the low side, fixed per ride at tS 0.25; tS 0.25 to the last
standing frame, at most 1.5 s): p50 and p90 over the frames, and the swing (per ride p90 - p10, p50 over the rides).
Paired against x1 on the same (seed, wave): the falls within 2 s at x1 and at the dose.
The S-line's first up turns (`upturn.py`'s `turn_of`): count, falls, and the heading turned toward the turn at 0.5, 1.0
and 1.5 s from the turn's first step (p50 of those standing then; and paired by (script, seed, wave) where both stand),
and the falls paired by turn.
Added after the rows were read (not registered): the take-off (every wave's summary; and on his way's waves where x1
stood, what the dose did), and the paired lines (on the line, the nose, the yaw rate, the slip and its swing, x1 -> dose).
A run's file counts only once its process finished (its last row is `done`).
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import upturn  # noqa: E402

root = sys.argv[1]
SL1 = sys.argv[sys.argv.index('--sline-x1') + 1] if '--sline-x1' in sys.argv else 'sl/A0'
DEG = 180 / math.pi
PLACED = ('hisway:band', 'hisway:hold')
SCRIPTS = ('hisway',) + PLACED
DOSES = (1, 2, 4)


def src(dose, script):
    if dose == 1:
        return 'p8/A0' if script == 'hisway' else 'p9/A0'
    return f'p11x{dose}/A0'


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


def wrap(a):
    return (a + 180.0) % 360.0 - 180.0


def near(D, k):
    for e in (0, 1, -1):
        if k + e in D:
            return D[k + e]
    return None


def complete(path):
    """A run's file counts only when its process finished (its last row is `done`)."""
    if not os.path.exists(path):
        return False
    with open(path, 'rb') as fh:
        fh.seek(0, 2)
        fh.seek(max(0, fh.tell() - 300))
        tail = fh.read().splitlines()
        return bool(tail) and b'"kind":"done"' in tail[-1]


def load(path, scripts):
    rides = {}
    if not complete(path):
        return rides
    for line in open(path):
        if not line.startswith('{"kind":"'):
            continue
        kind = line[9:line.index('"', 9)]
        if kind not in ('f', 'o', 'b', 'pt', 'pp', 'summary'):
            continue
        r = json.loads(line)
        if r.get('script') not in scripts:
            continue
        rd = rides.setdefault((r['script'], r['wave']), {})
        if kind == 'summary':
            rd['sum'] = r
        elif kind == 'pp':
            rd['pp'] = r
        elif 'tS' in r:
            if kind == 'f' and r.get('ph') != 'standing':
                continue
            rd.setdefault(kind, {})[round(r['tS'] * 60)] = r
    return rides


def nose_unsigned(b):
    fw = b.get('bf') if b else None
    if not fw:
        return None
    h = math.hypot(fw[0], fw[2])
    if h < 0.1:
        return None
    return math.degrees(math.acos(max(-1, min(1, (fw[0] * b['dX'] + fw[2] * b['dZ']) / h))))


def ride(rd, script):
    sm = rd.get('sum', {})
    if sm.get('stand') is None:
        return None
    F, B, O, PT = rd.get('f', {}), rd.get('b', {}), rd.get('o', {}), rd.get('pt', {})
    if not F:
        return None
    tf = sm.get('fellAfterStand')
    kf = round(tf * 60) if tf is not None else None
    pp = rd.get('pp') or {}
    x = {'fell': tf, 'cause': sm.get('cause'), 'placed': bool(pp.get('placed'))}
    for t in (0.5, 1, 1.5, 2, 3, 4):
        k = round(t * 60)
        standing = kf is None or k <= kf
        b, p = near(B, k), near(PT, k)
        nose = (nose_unsigned(b) if (b and standing) else None) if script == 'hisway' else (p['nose'] if (p and standing) else None)
        x[f'nose{t}'] = nose
        aoc = b['aoc'] if (b and standing and b.get('fv')) else None
        x[f'on{t}'] = bool(x['placed'] and standing and nose is not None and nose >= 25 and aoc is not None and 2 <= aoc <= 6)
    yr = []
    for k in range(15, 121):
        if kf is not None and k > kf:
            break
        if k - 3 in O and k + 3 in O:
            yr.append(abs(wrap(O[k + 3]['hdg'] - O[k - 3]['hdg'])) * 10)
    x['yaw'] = q(yr)
    # the slip (p10side's)
    b0 = B.get(15)
    sl = []
    if b0:
        bl = cross(b0['bu'], b0['bf'])
        h = math.hypot(bl[0], bl[2])
        xx = -b0['dX'] * bl[0] - b0['dZ'] * bl[2]
        sg = 0 if h < 1e-6 or abs(xx / h) < math.sin(5 / DEG) else (1 if xx > 0 else -1)
        kend = min(90, kf if kf is not None else 90)
        for k in range(15, kend + 1):
            b = B.get(k)
            if not b:
                continue
            left = cross(b['bu'], b['bf'])
            rel = [b['vb'][i] - b['w'][i] for i in range(3)]
            s1 = sg if sg != 0 else 1
            s = -s1 * math.atan2(dot(rel, left), max(dot(rel, b['bf']), 1e-6)) * DEG
            sl.append(abs(s) if sg == 0 else s)
    x['slip'] = sl
    x['swing'] = (q(sl, .9) - q(sl, .1)) if len(sl) >= 6 else None
    return x


def falls2(x):
    return x is not None and x['fell'] is not None and x['fell'] <= 2


X = {}
for dose in DOSES:
    for script in SCRIPTS:
        for seed in range(1, 9):
            for (sc, wave), rd in load(os.path.join(root, src(dose, script), f'big_s{seed}.jsonl'), (script,)).items():
                x = ride(rd, script)
                if x is not None:
                    X[(dose, script, seed, wave)] = x

present = {d: sorted({k[2] for k in X if k[0] == d}) for d in DOSES}
# The take-off: every ride's summary (the cue, the pop-up, the stand, a fall before the stand), per dose and script.
TO = {}
for dose in DOSES:
    for script in SCRIPTS + ('hisway:sline', 'hisway:sline1'):
        base = (SL1 if dose == 1 else f'p11x{dose}/A0') if script.startswith('hisway:sline') else src(dose, script)
        for seed in range(1, 9):
            path = os.path.join(root, base, f'big_s{seed}.jsonl')
            if not complete(path):
                continue
            for line in open(path):
                if line.startswith('{"kind":"summary"') and f'"script":"{script}"' in line:
                    r = json.loads(line)
                    TO[(dose, script, seed, r['wave'])] = r
print('# 3.9q phase 11 (a): the fin doses against x1 (amendment S.3-S.4; `tools/p11lines.py`)\n')
print(f"A0, Big `vb`, 8 s. x1: `hisway` phase 8's rows, the placed arms phase 9's, the S-line `{SL1}`. Seeds present: "
      + '; '.join(f'x{d} {present[d]}' for d in DOSES) + '.\n')
print('## The take-off, per dose (every wave of the seeds present; a fall before the stand by cause)\n')
print('| script | dose | seeds | waves | popped up | stood | fell before standing (by cause) |')
print('|---|---|---|---|---|---|---|')
for script in SCRIPTS + ('hisway:sline', 'hisway:sline1'):
    for dose in DOSES:
        rs = [r for k, r in TO.items() if k[0] == dose and k[1] == script and (dose == 1 or True)]
        if dose == 1:
            seeds2 = sorted({k[2] for k in TO if k[0] != 1 and k[1] == script})
            rs = [r for k, r in TO.items() if k[0] == 1 and k[1] == script and k[2] in seeds2] if seeds2 else rs
        if not rs:
            continue
        pre = {}
        for r in rs:
            if r.get('stand') is None and r.get('fell') is not None:
                pre[r.get('cause')] = pre.get(r.get('cause'), 0) + 1
        sds = sorted({k[2] for k, r in TO.items() if k[0] == dose and k[1] == script and (dose != 1 or r in rs)})
        print(f"| `{script}` | x{dose} | {sds} | {len(rs)} | {sum(1 for r in rs if r.get('pop') is not None)} | {sum(1 for r in rs if r.get('stand') is not None)} | {sum(pre.values())} {pre} |")
print('\n(x1 is counted on the seeds the doses have, so the rows compare like with like.)\n')
print('Paired by wave on his way (`hisway`): of the waves where x1 stood, what the dose did.\n')
print('| dose | waves x1 stood | stood | popped up, then fell before standing (by cause) | fell before the pop-up | not caught |')
print('|---|---|---|---|---|---|')
for dose in DOSES[1:]:
    ws = [(r, TO.get((dose,) + k[1:])) for k, r in TO.items() if k[0] == 1 and k[1] == 'hisway' and r.get('stand') is not None
          and (dose,) + k[1:] in TO]
    pc = {}
    for _, r in ws:
        if r.get('stand') is None and r.get('pop') is not None and r.get('fell') is not None:
            pc[r.get('cause')] = pc.get(r.get('cause'), 0) + 1
    print(f"| x{dose} | {len(ws)} | {sum(1 for _, r in ws if r.get('stand') is not None)} | {sum(pc.values())} {pc} | "
          f"{sum(1 for _, r in ws if r.get('stand') is None and r.get('pop') is None and r.get('fell') is not None)} | "
          f"{sum(1 for _, r in ws if r.get('stand') is None and r.get('fell') is None)} |")
print()
print('| script | dose | rides standing (placed) | falls within 2 s (by cause) | balance falls by 8 s | on the line at tS 1 / 2 / 4 | nose tS 0.5 / 1 / 1.5 / 2 / 3, deg | yaw rate tS 0.25-2, p50 / p90 of ride p50s, deg/s | slip p50 / p90, deg | slip swing p50, deg |')
print('|---|---|---|---|---|---|---|---|---|---|')
for script in SCRIPTS:
    for dose in DOSES:
        xs = [x for k, x in X.items() if k[0] == dose and k[1] == script]
        if not xs:
            continue
        use = [x for x in xs if x['placed']] if script in PLACED else xs
        e2 = [x for x in use if falls2(x)]
        cz = {}
        for x in e2:
            cz[x['cause']] = cz.get(x['cause'], 0) + 1
        bal8 = sum(1 for x in use if x['fell'] is not None and x['cause'] == 'balance')
        on = ' / '.join(str(sum(1 for x in use if x[f'on{t}'])) for t in (1, 2, 4)) if script in PLACED else '-'
        nose = ' / '.join(f(q([x[f'nose{t}'] for x in use])) for t in (0.5, 1, 1.5, 2, 3))
        sl = [s for x in use for s in x['slip']]
        print(f"| `{script}` | x{dose} | {len(xs)} ({len(use) if script in PLACED else '-'}) | {len(e2)} {cz} | {bal8} | {on} | {nose} | "
              f"{f(q([x['yaw'] for x in use]))} / {f(q([x['yaw'] for x in use], .9))} | {f(q(sl))} / {f(q(sl, .9))} | {f(q([x['swing'] for x in use]))} |")
print()
print('## Paired with x1 on the same (seed, wave): the lines (rides in both; placed at both doses on the placed arms)\n')
print('| script | dose | pairs | on the line at tS 1 / 2 / 4, x1 -> dose | nose tS 0.5 / 1 / 1.5 / 2 / 3, p50 of dose - x1, deg (n at tS 3) | '
      'yaw rate p50 of ride p50s, x1 -> dose, deg/s | slip p90, x1 -> dose, deg | swing p50, x1 -> dose, deg |')
print('|---|---|---|---|---|---|---|---|')
for script in SCRIPTS:
    for dose in DOSES[1:]:
        P = []
        for k, x in X.items():
            if k[0] != dose or k[1] != script:
                continue
            x1 = X.get((1, script, k[2], k[3]))
            if x1 is None or (script in PLACED and not (x['placed'] and x1['placed'])):
                continue
            P.append((x1, x))
        if not P:
            continue
        on = ' / '.join(f"{sum(1 for a, _ in P if a[f'on{t}'])} -> {sum(1 for _, b in P if b[f'on{t}'])}" for t in (1, 2, 4)) if script in PLACED else '-'
        nd = []
        for t in (0.5, 1, 1.5, 2, 3):
            d = [b[f'nose{t}'] - a[f'nose{t}'] for a, b in P if a[f'nose{t}'] is not None and b[f'nose{t}'] is not None]
            nd.append((f(q(d)), len(d)))
        nose = ' / '.join(v for v, _ in nd) + f' ({nd[-1][1]})'
        sa = [v for a, _ in P for v in a['slip']]
        sb = [v for _, b in P for v in b['slip']]
        print(f"| `{script}` | x{dose} | {len(P)} | {on} | {nose} | {f(q([a['yaw'] for a, _ in P]))} -> {f(q([b['yaw'] for _, b in P]))} | "
              f"{f(q(sa, .9))} -> {f(q(sb, .9))} | {f(q([a['swing'] for a, _ in P]))} -> {f(q([b['swing'] for _, b in P]))} |")
print()
print('## Paired with x1 on the same (seed, wave): falls within 2 s (rides in both; placed at both doses on the placed arms)\n')
print('| script | dose | pairs | x1 falls | dose falls | fell at x1 only | fell at the dose only |')
print('|---|---|---|---|---|---|---|')
for script in SCRIPTS:
    for dose in DOSES[1:]:
        pairs = []
        for k, x in X.items():
            if k[0] != dose or k[1] != script:
                continue
            x1 = X.get((1, script, k[2], k[3]))
            if x1 is None or (script in PLACED and not (x['placed'] and x1['placed'])):
                continue
            pairs.append((falls2(x1), falls2(x)))
        if pairs:
            print(f"| `{script}` | x{dose} | {len(pairs)} | {sum(a for a, _ in pairs)} | {sum(b for _, b in pairs)} | "
                  f"{sum(1 for a, b in pairs if a and not b)} | {sum(1 for a, b in pairs if b and not a)} |")
print()

# The S-line's first up turns.
print('## The S-line\'s first up turns (`upturn.py` `turn_of`; seeds 1-5)\n')
T = {}
for dose in DOSES:
    base = SL1 if dose == 1 else f'p11x{dose}/A0'
    for script in ('hisway:sline', 'hisway:sline1'):
        for seed in range(1, 6):
            path = os.path.join(root, base, f'big_s{seed}.jsonl')
            if not complete(path):
                continue
            for wave, rd in upturn.rides_of(path, script).items():
                t = upturn.turn_of(rd, 1, 0.0)
                if t is None:
                    continue
                O = rd.get('o', {})
                F = rd.get('f', {})
                standing = [k for k in sorted(F) if F[k]['ph'] == 'standing']
                last = max(standing) if standing else t['k0']
                h = {}
                for dt in (0.5, 1.0, 1.5):
                    k = t['k0'] + round(dt * 60)
                    h[dt] = t['sg'] * wrap(O[k]['hdg'] - O[t['k0']]['hdg']) if (k <= last and k in O and t['k0'] in O) else None
                T[(dose, script, seed, wave)] = {'falls': t['falls'], 'h': h}
print('| dose | first up turns | falls | heading turned at 0.5 / 1.0 / 1.5 s, p50 of those standing, deg (n) | paired with x1 at 0.5 / 1.0 / 1.5 s, p50 of dose - x1 (n) |')
print('|---|---|---|---|---|')
for dose in DOSES:
    ts = {k: v for k, v in T.items() if k[0] == dose}
    if not ts:
        continue
    hs = ' / '.join(f"{f(q([v['h'][dt] for v in ts.values()]))} ({sum(1 for v in ts.values() if v['h'][dt] is not None)})" for dt in (0.5, 1.0, 1.5))
    pr = '-'
    if dose != 1:
        parts = []
        for dt in (0.5, 1.0, 1.5):
            d = [v['h'][dt] - T[(1,) + k[1:]]['h'][dt] for k, v in ts.items() if (1,) + k[1:] in T and v['h'][dt] is not None and T[(1,) + k[1:]]['h'][dt] is not None]
            parts.append(f'{f(q(d))} ({len(d)})')
        pr = ' / '.join(parts)
    print(f"| x{dose} | {len(ts)} | {sum(1 for v in ts.values() if v['falls'])} | {hs} | {pr} |")
print('\nPaired by turn (the same seed, wave and script at x1 and at the dose): the falls at each.\n')
print('| dose | turns in both | x1 falls | dose falls | fell at x1 only | fell at the dose only |')
print('|---|---|---|---|---|---|')
for dose in DOSES[1:]:
    pairs = [(T[(1,) + k[1:]]['falls'], v['falls']) for k, v in T.items() if k[0] == dose and (1,) + k[1:] in T]
    if pairs:
        print(f"| x{dose} | {len(pairs)} | {sum(1 for a, _ in pairs if a)} | {sum(1 for _, b in pairs if b)} | "
              f"{sum(1 for a, b in pairs if a and not b)} | {sum(1 for a, b in pairs if b and not a)} |")
