"""W5 phase A2: the speed budget on the top of the wave, from recorded bench rides (read only).

Usage: python3 -I a2_budget.py <rows dir> <script>[,<script>...] [min tS] [--dump steps.jsonl]

Input: the carve probe's rows (`b`: forces and frame; `f`: speeds; `o`: rail), one file per seed.
Steps: consecutive b rows of one ride (dt <= 0.02 s, the game's 1/60 s step), standing and attached (f ph 'standing',
at 1), a valid wave frame (b fv 1), at tS >= min tS (the step's start). The place (metres ahead of the crest, aoc), the
heading and the rail are the step's start; the forces are the step's end row (the forces of the step just taken, as
3.8h/3.9a/3.9f's level budget, `speed-budget/tools/budget.py`).

The split is 3.9f's level budget (exact up to a closure residual). For a level direction e (the step's mean):
  drive   the slope along e pushing the water's support along the track (gravity along the face): -sigma sum F_y / M,
          sigma = sl . e (the surface's slope along e). For a pair in vertical balance this is g tan(theta) cos(psi);
  <part>  each force's push along the surface's track, (F . e + sigma F_y) / M: a force normal to the surface gives 0.
          hull = pressure Fp + friction Ffr + added mass Fam + radiation Frad + buoyancy Fb; rail Frl; fins Ffin;
          rider's water = the step's mean water force on the body and hands (Fbod + Fhd); other = bed + froth + suction;
  rider   the rider's motion on the board, -(m_r / M) e . delta(v_r - v_b) (internal; it moves speed between the two);
  flow    (through the water only) the water's own change along the path, -e . delta(w): the relative-flow term;
  res     the measured change less the rest.
Two speeds, two budgets:
  HUD     the board's level speed over the ground, |vb_xz| (the f row's vG), e along the board's level ground velocity;
  water   the board's level speed through the water, |vb_xz - w_xz| (the f row's vW), e along it, plus `flow`.
Heading psi: the angle between the board's level ground velocity and the fall line -sl/|sl| (0 = pointing straight down
the face). The speed map's angle (from the wave frame's shoreward, asin(|vAl| / |v|)) is printed beside it.
Break-even slope of a ride in a bin: drag D = -(hull + rail + fins + rider's water + other) per unit mass (HUD budget,
the ride's mean over its steps in the bin), asin(D / (g cos psi)) with the ride's mean cos psi; '>90' when D > g cos psi.
Rates are km/h each second (m/s^2 x 3.6).
"""
import json
import math
import os
import statistics
import sys

G = 9.81
KMH = 3.6
HULL = ['Fp', 'Ffr', 'Fam', 'Frad', 'Fb']
OTHER = ['Fbed', 'Ffro', 'Fsuc']
GROUPS = ['hull', 'rail', 'fins', 'water', 'other']
AOC_BINS = [(-99, 0), (0, 1), (1, 2), (2, 4), (4, 6), (6, 9), (9, 14), (14, 99)]

args = [a for a in sys.argv[1:] if not a.startswith('--')]
ROWS, SCRIPTS = args[0], set(args[1].split(','))
MIN_TS = float(args[2]) if len(args) > 2 else 0.5
DUMP = None
if '--dump' in sys.argv:
    DUMP = sys.argv[sys.argv.index('--dump') + 1]
    args = [a for a in args if a != DUMP]


def add(a, b):
    return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]


def load(path):
    rows = {}
    with open(path) as fh:
        for line in fh:
            kind = line[9:11]
            if kind not in ('b"', 'f"', 'o"'):
                continue
            r = json.loads(line)
            if r.get('script') not in SCRIPTS or r.get('tS') is None:
                continue
            key = (r['script'], r['wave'])
            rows.setdefault(key, {}).setdefault(round(r['tS'], 4), {})[kind[0]] = r
    return rows


def level_terms(e, sl, parts, M):
    """Each part's push along the track and the drive, m/s^2, for level unit direction e."""
    sig = sl[0] * e[0] + sl[1] * e[1]
    fy = sum(p[1] for p in parts.values())
    out = {'drive': -sig * fy / M}
    for name, p in parts.items():
        out[name] = (p[0] * e[0] + p[2] * e[1] + sig * p[1]) / M
    return out, sig


def unit(x, z):
    n = math.hypot(x, z)
    return (x / n, z / n) if n > 1e-9 else None


steps = []
closure = []
for name in sorted(os.listdir(ROWS)):
    if not name.endswith('.jsonl'):
        continue
    seed = name.replace('.jsonl', '')
    for (script, wave), by_t in load(os.path.join(ROWS, name)).items():
        ts = sorted(t for t, d in by_t.items() if 'b' in d and 'f' in d)
        for t1, t2 in zip(ts, ts[1:]):
            dt = t2 - t1
            if not (0 < dt <= 0.02) or t1 < MIN_TS:
                continue
            b1, b2, f1, f2 = by_t[t1]['b'], by_t[t2]['b'], by_t[t1]['f'], by_t[t2]['f']
            o1 = by_t[t1].get('o')
            if any(f['ph'] != 'standing' or f['at'] != 1 for f in (f1, f2)) or b1.get('fv') != 1:
                continue
            mb, mr = b2['mb'], b2['mr']
            M = mb + mr
            fr = add(b2['Fbod'], b2['Fhd'])
            parts = {'hull': [sum(b2[p][i] for p in HULL) for i in range(3)], 'rail': b2['Frl'], 'fins': b2['Ffin'],
                     'water': fr, 'other': [sum(b2[p][i] for p in OTHER) for i in range(3)]}
            # Closure of the pair's momentum (the forces are the step's own).
            V1 = [(mb * b1['vb'][i] + mr * b1['vr'][i]) / M for i in range(3)]
            V2 = [(mb * b2['vb'][i] + mr * b2['vr'][i]) / M for i in range(3)]
            F = [sum(p[i] for p in parts.values()) for i in range(3)]
            F[1] -= M * G
            R = math.sqrt(sum((M * (V2[i] - V1[i]) / dt - F[i]) ** 2 for i in range(3))) / (M * G)
            closure.append(R)
            rel_d = [(b2['vr'][i] - b2['vb'][i]) - (b1['vr'][i] - b1['vb'][i]) for i in range(3)]
            row = {'seed': seed, 'ride': (seed, script, wave), 'tS': t1, 'aoc': b1['aoc'], 'ff': b1['ff'], 'R': R}
            # HUD: the level speed over the ground.
            eg = unit(b1['vb'][0] + b2['vb'][0], b1['vb'][2] + b2['vb'][2])
            u1 = [b1['vb'][0] - b1['w'][0], b1['vb'][2] - b1['w'][2]]
            u2 = [b2['vb'][0] - b2['w'][0], b2['vb'][2] - b2['w'][2]]
            ew = unit(u1[0] + u2[0], u1[1] + u2[1])
            if eg is None or ew is None:
                continue
            for tag, e in (('G', eg), ('W', ew)):
                terms, sig = level_terms(e, b2['sl'], parts, M)
                terms['rider'] = -(mr / M) * (e[0] * rel_d[0] + e[1] * rel_d[2]) / dt
                if tag == 'W':
                    terms['flow'] = -(e[0] * (b2['w'][0] - b1['w'][0]) + e[1] * (b2['w'][2] - b1['w'][2])) / dt
                    meas_rows = (f2['vW'] - f1['vW']) / dt
                    meas_b = (math.hypot(*u2) - math.hypot(*u1)) / dt
                else:
                    meas_rows = (f2['vG'] - f1['vG']) / dt
                    meas_b = (math.hypot(b2['vb'][0], b2['vb'][2]) - math.hypot(b1['vb'][0], b1['vb'][2])) / dt
                terms['res'] = meas_b - sum(terms.values())
                row[tag] = {k: v * KMH for k, v in terms.items()}
                row[tag]['meas'] = meas_rows * KMH
                row[tag]['measb'] = meas_b * KMH
                row[tag]['sig'] = sig
            # The detail, HUD frame: the hull's parts and the rider's water split into body, legs and hands.
            sub = {k: b2[k] for k in HULL}
            sub['body'] = [b2['Fbod'][i] - b2['Fleg'][i] for i in range(3)]
            sub['legs'] = b2['Fleg']
            sub['hands'] = b2['Fhd']
            det, _ = level_terms(eg, b2['sl'], sub, M)
            row['Gd'] = {k: v * KMH for k, v in det.items() if k != 'drive'}
            # Heading from the fall line (start of the step) and the speed map's angle.
            sl = b1['sl']
            slope = math.hypot(*sl)
            e1 = unit(b1['vb'][0], b1['vb'][2])
            fall = (-sl[0] / slope, -sl[1] / slope) if slope > 1e-6 else None
            row['theta'] = math.degrees(math.atan(slope))
            row['cpsi'] = (e1[0] * fall[0] + e1[1] * fall[1]) if (e1 and fall) else float('nan')
            row['psi'] = math.degrees(math.acos(max(-1.0, min(1.0, row['cpsi'])))) if fall else float('nan')
            sp = math.hypot(b1['vSh'], b1['vAl'])
            row['angle'] = math.degrees(math.asin(min(1.0, abs(b1['vAl']) / sp))) if sp > 0.5 else 0.0
            row['rail'] = abs(o1['rail']) if o1 and o1.get('rail') is not None else float('nan')
            row['vG'] = f1['vG'] * KMH
            row['vW'] = f1['vW'] * KMH
            # Gravity along the face for a pair in vertical balance, by the brief's sine form.
            row['gsin'] = G * math.sin(math.atan(slope)) * row['cpsi'] * KMH if fall else float('nan')
            steps.append(row)

if DUMP:
    with open(DUMP, 'w') as fh:
        for s in steps:
            d = dict(s)
            d['ride'] = list(d['ride'])
            fh.write(json.dumps(d) + '\n')


def q(v, p):
    v = sorted(v)
    if not v:
        return float('nan')
    k = (len(v) - 1) * p
    lo = math.floor(k)
    hi = min(lo + 1, len(v) - 1)
    if math.isinf(v[lo]) or math.isinf(v[hi]):
        return v[hi] if k - lo >= 0.5 else v[lo]
    return v[lo] + (v[hi] - v[lo]) * (k - lo)


rides = {s['ride'] for s in steps}
print(f'# W5 A2: {len(steps)} steps from {len(rides)} rides; scripts {sorted(SCRIPTS)}; tS >= {MIN_TS}; standing, attached, fv 1')
print(f'# closure |R|/Mg over all steps: p50 {q(closure, 0.5):.4f}  p90 {q(closure, 0.9):.4f}  max {max(closure):.4f}')
for tag in ('G', 'W'):
    rr = [abs(s[tag]['res']) for s in steps]
    dd = [abs(s[tag]['meas'] - s[tag]['measb']) for s in steps]
    print(f'# {tag}: |res| km/h/s p50 {q(rr, 0.5):.3f} p90 {q(rr, 0.9):.3f}; |f-row rate - b-row rate| p50 {q(dd, 0.5):.3f} p90 {q(dd, 0.9):.3f}')


def table(title, test, tag, bins=AOC_BINS):
    cols = ['drive'] + GROUPS + ['rider'] + (['flow'] if tag == 'W' else []) + ['res']
    print(f'\n## {title} -- {"HUD speed over the ground" if tag == "G" else "speed through the water"} (km/h each second; step means, median of the measured rate)')
    head = f'{"m ahead":>8} {"steps":>6} {"rides":>5} {"slope":>6} {"psi":>5} {"rail":>5} {"km/h":>5} {"med":>6} {"mean":>6} ' + ' '.join(f'{c:>6}' for c in cols) + f' {"sum-f":>6}'
    print(head)
    for lo, hi in bins:
        g = [s for s in steps if test(s) and lo <= s['aoc'] < hi]
        if not g:
            print(f'{lo:>3}-{hi:<4} {0:>6}')
            continue
        n = len(g)
        mean = lambda k: sum(s[tag][k] for s in g) / n
        meas = [s[tag]['meas'] for s in g]
        line = (f'{lo:>3}-{hi:<4} {n:>6} {len({s["ride"] for s in g}):>5} {statistics.median(s["theta"] for s in g):>5.1f}° '
                f'{statistics.median(s["psi"] for s in g):>4.0f}° {statistics.median(s["rail"] for s in g):>4.1f}° '
                f'{statistics.median(s["vG" if tag == "G" else "vW"] for s in g):>5.1f} {statistics.median(meas):>+6.1f} {sum(meas) / n:>+6.1f} '
                + ' '.join(f'{mean(c):>+6.1f}' for c in cols)
                + f' {sum(mean(c) for c in cols) - sum(meas) / n:>+6.2f}')
        print(line)


ANG = lambda s: s['psi'] >= 30
DOWN = lambda s: s['psi'] < 30
for tag in ('G', 'W'):
    table('pointing down the fall line (psi < 30 deg)', DOWN, tag)
    table('angled from the fall line (psi >= 30 deg)', ANG, tag)
    table('angled, rail < 10 deg', lambda s: ANG(s) and s['rail'] < 10, tag)
    table('angled, rail >= 10 deg', lambda s: ANG(s) and s['rail'] >= 10, tag)
table('speed map angle >= 30 deg (wave frame, as the orchestration binned)', lambda s: s['angle'] >= 30, 'G')
table('speed map angle < 30 deg (wave frame)', lambda s: s['angle'] < 30, 'G')

# Drive check: the measured drive against g sin(theta) cos(psi) (vertical balance).
print('\n## drive check (HUD): mean measured drive against g sin(theta) cos(psi), km/h each second')
for lo, hi in AOC_BINS:
    for lab, test in (('down', DOWN), ('angled', ANG)):
        g = [s for s in steps if test(s) and lo <= s['aoc'] < hi and not math.isnan(s['gsin'])]
        if len(g) < 20:
            continue
        print(f'{lo:>3}-{hi:<4} {lab:>6} n {len(g):>5}  drive {sum(s["G"]["drive"] for s in g) / len(g):>+6.2f}  g sin cos {sum(s["gsin"] for s in g) / len(g):>+6.2f}')


# Break-even slope per ride.
def fmt_be(b):
    return '>90' if b == float('inf') else f'{b:.1f}'


def breakeven(test, lo, hi, label):
    per = {}
    for s in steps:
        if test(s) and lo <= s['aoc'] < hi:
            per.setdefault(s['ride'], []).append(s)
    out = []
    for ride, g in sorted(per.items()):
        D = -sum(sum(s['G'][k] for k in GROUPS) for s in g) / len(g) / KMH
        cpsi = sum(s['cpsi'] for s in g) / len(g)
        x = D / (G * cpsi) if cpsi > 0 else float('inf')
        be = math.degrees(math.asin(x)) if -1 <= x <= 1 else (float('inf') if x > 1 else float('nan'))
        bt = math.degrees(math.atan(x)) if math.isfinite(x) else float('nan')
        out.append({'ride': ride, 'n': len(g), 'D': D * KMH, 'psi': math.degrees(math.acos(max(-1, min(1, cpsi)))), 'be': be, 'bt': bt,
                    'theta': statistics.median(s['theta'] for s in g), 'rail': statistics.median(s['rail'] for s in g),
                    'v': statistics.median(s['vG'] for s in g), 'net': sum(s['G']['meas'] for s in g) / len(g)})
    print(f'\n## break-even slope per ride: {label}, {lo}-{hi} m ahead ({len(out)} rides)')
    if not out:
        return out
    print(f'{"seed":>7} {"script":>14} {"wave":>4} {"steps":>5} {"km/h":>5} {"psi":>5} {"rail":>5} {"slope":>6} {"drag":>6} {"net":>6} {"asin":>6} {"atan":>6}')
    for o in out:
        print(f'{o["ride"][0]:>7} {o["ride"][1]:>14} {o["ride"][2]:>4} {o["n"]:>5} {o["v"]:>5.1f} {o["psi"]:>4.0f}° {o["rail"]:>4.1f}° {o["theta"]:>5.1f}° '
              f'{o["D"]:>6.1f} {o["net"]:>+6.1f} {fmt_be(o["be"]):>6} {o["bt"]:>6.1f}')
    bes = [o['be'] for o in out]
    over = sum(1 for b in bes if b > 25)
    print(f'   median {statistics.median(bes):.1f} deg; {over} of {len(bes)} rides need more than 25 deg; '
          f'median drag {statistics.median(o["D"] for o in out):.1f} km/h/s')
    return out


for lo, hi in ((0, 2), (0, 1), (1, 2), (2, 4), (4, 6), (6, 9), (9, 14)):
    breakeven(ANG, lo, hi, 'angled (psi >= 30 deg)')
for lo, hi in ((0, 2), (2, 4), (4, 9)):
    breakeven(lambda s: ANG(s) and s['rail'] < 10, lo, hi, 'angled, rail < 10 deg')
    breakeven(lambda s: ANG(s) and s['rail'] >= 10, lo, hi, 'angled, rail >= 10 deg')
for lo, hi in ((0, 2),):
    breakeven(lambda s: s['angle'] >= 30, lo, hi, 'speed map angle >= 30 deg (wave frame)')
