"""W5 phase A2, the detail: read the steps that a2_budget.py dumped (--dump), read only.

Usage: python3 -I a2_more.py <steps.jsonl>
1. The hull's parts and the rider's water (body, legs, hands) along the HUD track, by metres ahead and heading.
2. An angled board's drag by rail (every place, psi 30-90 deg), per ride, and the slope it would need to break even at
   psi 45 deg (the heading of the angled boards that reach 0-2 m today) and at its own heading.
3. Who reaches the top: rides and steps at 0-2 m by heading, and the time each ride spends there.
"""
import json
import math
import statistics
import sys

G = 9.81
KMH = 3.6
GROUPS = ['hull', 'rail', 'fins', 'water', 'other']
steps = [json.loads(l) for l in open(sys.argv[1])]
for s in steps:
    s['ride'] = tuple(s['ride'])
    s['drag'] = -sum(s['G'][k] for k in GROUPS)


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


def be(D, cpsi):
    x = D / KMH / (G * cpsi)
    return math.degrees(math.asin(x)) if -1 <= x <= 1 else (float('inf') if x > 1 else float('nan'))


def fmt(b):
    return '>90' if b == float('inf') else f'{b:.1f}'


BINS = [(-99, 0), (0, 1), (1, 2), (2, 4), (4, 6), (6, 9), (9, 14)]
print('## 1. The detail along the HUD track (km/h each second; step means)')
cols = ['Fp', 'Ffr', 'Fam', 'Frad', 'Fb', 'body', 'legs', 'hands']
for lab, test in (('psi < 30', lambda s: s['psi'] < 30), ('psi >= 30', lambda s: s['psi'] >= 30),
                  ('psi >= 30, rail < 10', lambda s: s['psi'] >= 30 and s['rail'] < 10),
                  ('psi >= 30, rail >= 10', lambda s: s['psi'] >= 30 and s['rail'] >= 10)):
    print(f'\n{lab}')
    print(f'{"m ahead":>8} {"steps":>6} {"rides":>5} ' + ' '.join(f'{c:>6}' for c in cols) + f' {"drag":>6}')
    for lo, hi in BINS:
        g = [s for s in steps if test(s) and lo <= s['aoc'] < hi]
        if not g:
            continue
        n = len(g)
        print(f'{lo:>3}-{hi:<4} {n:>6} {len({s["ride"] for s in g}):>5} '
              + ' '.join(f'{sum(s["Gd"][c] for s in g) / n:>+6.1f}' for c in cols) + f' {sum(s["drag"] for s in g) / n:>6.1f}')

print('\n## 2. An angled board\'s drag by rail, every place ahead of the crest (aoc >= 0), psi 30-90 deg, per ride (>= 5 steps)')
print('   drag = -(hull + rail + fins + rider\'s water + other), HUD track, km/h each second; break-even asin(D / (g cos psi))')
CPSI45 = math.cos(math.radians(45))
print(f'{"rail":>8} {"rides":>5} {"steps":>6} {"km/h":>5} {"psi":>5} {"drag p25":>8} {"p50":>6} {"p75":>6} {"be45 p50":>8} {">25 at 45":>9} {"be own p50":>10} {">25 own":>8}')
RAILS = [(0, 5), (5, 10), (10, 20), (20, 30), (30, 45), (45, 180)]
for lo, hi in RAILS:
    per = {}
    for s in steps:
        if s['aoc'] >= 0 and 30 <= s['psi'] < 90 and lo <= s['rail'] < hi:
            per.setdefault(s['ride'], []).append(s)
    rides = [(r, g) for r, g in per.items() if len(g) >= 5]
    if not rides:
        continue
    D = [sum(s['drag'] for s in g) / len(g) for r, g in rides]
    own = [be(sum(s['drag'] for s in g) / len(g), sum(s['cpsi'] for s in g) / len(g)) for r, g in rides]
    b45 = [be(d, CPSI45) for d in D]
    v = statistics.median(s['vG'] for r, g in rides for s in g)
    psi = statistics.median(s['psi'] for r, g in rides for s in g)
    print(f'{lo:>3}-{hi:<4} {len(rides):>5} {sum(len(g) for r, g in rides):>6} {v:>5.1f} {psi:>4.0f}° {q(D, .25):>8.1f} {q(D, .5):>6.1f} {q(D, .75):>6.1f} '
          f'{fmt(q(b45, .5)):>8} {sum(1 for b in b45 if b > 25):>4}/{len(b45):<4} {fmt(q(own, .5)):>10} {sum(1 for b in own if b > 25):>3}/{len(own):<4}')
# The same, pooled over rails: angled boards per ride.
per = {}
for s in steps:
    if s['aoc'] >= 0 and 30 <= s['psi'] < 90:
        per.setdefault(s['ride'], []).append(s)
rides = [(r, g) for r, g in per.items() if len(g) >= 5]
D = [sum(s['drag'] for s in g) / len(g) for r, g in rides]
b45 = [be(d, CPSI45) for d in D]
own = [be(sum(s['drag'] for s in g) / len(g), sum(s['cpsi'] for s in g) / len(g)) for r, g in rides]
print(f'{"all":>8} {len(rides):>5} {sum(len(g) for r, g in rides):>6} {statistics.median(s["vG"] for r, g in rides for s in g):>5.1f} '
      f'{statistics.median(s["psi"] for r, g in rides for s in g):>4.0f}° {q(D, .25):>8.1f} {q(D, .5):>6.1f} {q(D, .75):>6.1f} '
      f'{fmt(q(b45, .5)):>8} {sum(1 for b in b45 if b > 25):>4}/{len(b45):<4} {fmt(q(own, .5)):>10} {sum(1 for b in own if b > 25):>3}/{len(own):<4}')
for th in (14, 18, 23, 25):
    need = G * CPSI45 * math.sin(math.radians(th)) * KMH
    print(f'   at psi 45 deg a {th} deg slope drives {need:.1f} km/h each second (g sin theta cos psi)')

print('\n## 2b. Drag by speed, angled boards (aoc >= 0, psi 30-90), steps')
print(f'{"km/h":>8} {"rail<10 n":>9} {"drag":>6} {"rail>=10 n":>10} {"drag":>6}')
for lo, hi in ((0, 15), (15, 20), (20, 25), (25, 30), (30, 35), (35, 45)):
    a = [s['drag'] for s in steps if s['aoc'] >= 0 and 30 <= s['psi'] < 90 and lo <= s['vG'] < hi and s['rail'] < 10]
    b = [s['drag'] for s in steps if s['aoc'] >= 0 and 30 <= s['psi'] < 90 and lo <= s['vG'] < hi and s['rail'] >= 10]
    print(f'{lo:>3}-{hi:<4} {len(a):>9} {(sum(a) / len(a) if a else float("nan")):>6.1f} {len(b):>10} {(sum(b) / len(b) if b else float("nan")):>6.1f}')

print('\n## 3. Who reaches the top (0-2 m ahead): steps and rides by heading from the fall line')
top = [s for s in steps if 0 <= s['aoc'] < 2]
for lo, hi in ((0, 30), (30, 45), (45, 60), (60, 90), (90, 181)):
    g = [s for s in top if lo <= s['psi'] < hi]
    print(f'   psi {lo:>3}-{hi:<3}: {len(g):>4} steps, {len({s["ride"] for s in g}):>2} rides')
per = {}
for s in top:
    per.setdefault(s['ride'], []).append(s)
print(f'   {len(per)} of {len({s["ride"] for s in steps})} rides have a standing step at 0-2 m (tS >= 0.5)')
print(f'{"seed":>7} {"script":>14} {"wave":>4} {"steps":>5} {"s":>5} {"tS from":>7} {"tS to":>6} {"psi p50":>7} {"rail p50":>8} {"km/h":>5}')
for r, g in sorted(per.items()):
    print(f'{r[0]:>7} {r[1]:>14} {r[2]:>4} {len(g):>5} {len(g) / 60:>5.2f} {min(s["tS"] for s in g):>7.2f} {max(s["tS"] for s in g):>6.2f} '
          f'{statistics.median(s["psi"] for s in g):>6.0f}° {statistics.median(s["rail"] for s in g):>7.1f}° {statistics.median(s["vG"] for s in g):>5.1f}')

print('\n## 4. A static what-if [C]: the same steps with the drive of the reference top (the advisor\'s stream-function wave, d 3.2 m,')
print('   H 2.2 m, T 14 s, H/d 0.69, N 128: slope 0/8.0/14.2/20.6/22.0/21.5/18.4/14.9/8.9 deg at 0/0.25/0.5/1/1.5/2/3/4/6 m ahead),')
print('   g sin(theta_ref) cos(psi) in place of the measured drive, every other term as measured. It ignores that the board would')
print('   then be faster (more drag) and on another line; an indication only. HUD km/h each second, step medians (means).')
REF = [(0, 0.0), (0.25, 8.0), (0.5, 14.2), (1, 20.6), (1.5, 22.0), (2, 21.5), (3, 18.4), (4, 14.9), (6, 8.9)]


def ref_slope(a):
    if a <= 0:
        return 0.0
    for (x0, y0), (x1, y1) in zip(REF, REF[1:]):
        if a <= x1:
            return y0 + (y1 - y0) * (a - x0) / (x1 - x0)
    return REF[-1][1]


print(f'{"m ahead":>8} {"heading":>10} {"steps":>6} {"rides":>5} {"today":>12} {"ref top":>12} {"drive today":>11} {"drive ref":>9}')
for lo, hi in ((0, 1), (1, 2)):
    for lab, test in (('psi < 30', lambda s: s['psi'] < 30), ('psi >= 30', lambda s: s['psi'] >= 30)):
        g = [s for s in steps if test(s) and lo <= s['aoc'] < hi]
        if not g:
            continue
        today = [s['G']['meas'] for s in g]
        dref = [G * math.sin(math.radians(ref_slope(s['aoc']))) * s['cpsi'] * KMH for s in g]
        new = [s['G']['meas'] - s['G']['drive'] + d for s, d in zip(g, dref)]
        print(f'{lo:>3}-{hi:<4} {lab:>10} {len(g):>6} {len({s["ride"] for s in g}):>5} {statistics.median(today):>+5.1f} ({sum(today) / len(g):>+5.1f}) '
              f'{statistics.median(new):>+5.1f} ({sum(new) / len(g):>+5.1f}) {sum(s["G"]["drive"] for s in g) / len(g):>+11.1f} {sum(dref) / len(g):>+9.1f}')
