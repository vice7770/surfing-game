"""3.9k part 5, a look made after the rows were read (not registered): does the pair's roll through the across follow the
board's lift beside the body?

usage: python3 -I lift.py <file.jsonl> ...
For each first climb, over the steps from 0.02 to 0.6 of the climb: the board's roll acceleration (from its roll rate eight
steps apart, rad/s2) against the moment of the board's net vertical water force (its water forces less its weight, N) about
the body's centre: that force times the level distance from the body's centre across to the board's (m). Both are taken
positive with the board's left rail rising. r is their correlation; 1/slope is the inertia the pair shows (kg m2); `largest`
is the largest moment (N m). The deck's load times the body's distance from the stringer is given beside it: in a rigid
pair it is the same push seen from the board.
"""
import json
import math
import sys

DEG = math.pi / 180
WEIGHT = 73 * 9.81
BOARD_WEIGHT = 2.54 * 9.81
SPAN = 4


def of(r):
    return r['seg'] if 'seg' in r else f"{r.get('script')}/w{r.get('wave')}"


def fit(a, b):
    ma, mb = sum(a) / len(a), sum(b) / len(b)
    sxy = sum((x - ma) * (y - mb) for x, y in zip(a, b))
    sxx = sum((x - ma) ** 2 for x in a)
    syy = sum((y - mb) ** 2 for y in b)
    return (sxy / sxx if sxx else 0), (sxy / math.sqrt(sxx * syy) if sxx * syy > 0 else 0)


lifts, loads, accs = [], [], []
print('run                    fall                  steps | lift x distance: r  inertia largest | deck load x place: r')
for path in sys.argv[1:]:
    name = '/'.join(path.split('/')[-3:]).replace('.jsonl', '')
    climbs = {}
    for line in open(path):
        r = json.loads(line)
        if r.get('kind') != 'cd' or r.get('at') != 1 or not r.get('cl') or r.get('ps') is None:
            continue
        climbs.setdefault(of(r), []).append(r)
    for key, rows in climbs.items():
        first = []
        for r in rows:
            if first and r['ps'] < first[-1]['ps']:
                break
            first.append(r)
        x1, x2, y = [], [], []
        for i in range(SPAN, len(first) - SPAN):
            r = first[i]
            dt = first[i + SPAN]['t'] - first[i - SPAN]['t']
            if not 0.02 <= r['ps'] <= 0.6 or dt <= 0:
                continue
            roll = r['rol'] * DEG
            across = r['g'][0] * math.cos(roll) - r['g'][1] * math.sin(roll)
            x1.append(-across * (r['Fy'] - BOARD_WEIGHT))
            x2.append(-r['J'][1] * WEIGHT * r['g'][0])
            y.append((first[i + SPAN]['wr'] - first[i - SPAN]['wr']) * DEG / dt)
        if len(y) < 8:
            continue
        s1, r1 = fit(x1, y)
        _, r2 = fit(x2, y)
        print(f"{name:22s} {key:21s} {len(y):5d} | {r1:+18.2f} {1 / s1 if s1 else 0:8.1f} {max(abs(v) for v in x1):7.0f} | {r2:+20.2f}")
        lifts += x1
        loads += x2
        accs += y
s1, r1 = fit(lifts, accs)
_, r2 = fit(loads, accs)
print(f"all {len(accs)} steps: the roll's acceleration on the board's lift x its distance beside the body: r = {r1:.2f}, inertia {1 / s1:.1f} kg m2; on the deck's load x the body's place: r = {r2:.2f}")
