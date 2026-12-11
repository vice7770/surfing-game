"""3.9q phase 22 (REGISTRATION.md amendment AE): the face picture's rail multipliers on the roll righting (K per roll).

Phase 6's P1 on the rail: "a third of the way from today's 9 m/s rail rows to phase 4's flat rows". Today's picture and
the flat rows are read exactly as `facefit.py` reads them (`picture` and `flat`, copied here): today's is `PLANT_SPEEDS`
at v (held at 12 m/s above) plus `RAIL_PLANT`'s 9 m/s rail delta at the rail; the flat rows are phase 4's cells
(`out/p4-cells.jsonl`), bilinear in speed (9, 11, 13) and rail. The target is today + (flat - today) / 3, and the
multiplier is target / today, at the schedule's speed knots 9-12 m/s (every 0.5) and its rail knots 15 and 20 deg.
Near flat (the 0 and 10 deg knots) P1 is x0.85 and is not computed here. Read only; prints a table and the TS literal.

usage: python3 -I p22scales.py <worktree>
"""
import json
import re
import sys

wt = sys.argv[1]
SETS = ('roll', 'slip', 'yaw', 'rate')
src = open(f'{wt}/src/physics/predictiveBalance.ts').read()
RAIL = {}
for m in re.finditer(r"'(\d+)\|(\d+)': \{ roll: \[([^\]]*)\], slip: \[([^\]]*)\], yaw: \[([^\]]*)\], rate: \[([^\]]*)\], trimYaw", src):
    RAIL[(int(m[1]), int(m[2]))] = {k: [float(x) for x in m[i].split(',')] for k, i in zip(SETS, (3, 4, 5, 6))}
STRAIGHT = {}
for m in re.finditer(r"'([\d.]+)': \{ roll: \[([^\]]*)\], slip: \[([^\]]*)\], yaw: \[([^\]]*)\], rate: \[([^\]]*)\], drag", src):
    STRAIGHT[float(m[1])] = {k: [float(x) for x in m[i].split(',')] for k, i in zip(SETS, (2, 3, 4, 5))}
assert sorted({v for v, _ in RAIL}) == [5, 7, 9], 'RAIL_PLANT is not 5, 7, 9 m/s'
ANG = (0, 10, 15, 20, 30, 40)
CELLS = {}
for line in open(f'{wt}/docs/research/stability/held-line/out/p4-cells.jsonl'):
    if line.strip():
        c = json.loads(line)
        CELLS[(c['v'], c['rail'])] = c


def seg(a, grid):
    j = 0
    while j < len(grid) - 2 and a > grid[j + 1]:
        j += 1
    return j, (a - grid[j]) / (grid[j + 1] - grid[j])


def lab_at(v):
    sp = sorted(STRAIGHT)
    v = max(sp[0], min(sp[-1], v))
    i, f = seg(v, sp)
    return {k: [x + f * (y - x) for x, y in zip(STRAIGHT[sp[i]][k], STRAIGHT[sp[i + 1]][k])] for k in SETS}


def picture(v, a):
    lab = lab_at(v)
    j, f = seg(a, ANG)
    lo, hi, base = RAIL[(9, ANG[j])], RAIL[(9, ANG[j + 1])], RAIL[(9, 0)]
    return {k: [lab[k][q] + lo[k][q] + f * (hi[k][q] - lo[k][q]) - base[k][q] for q in range(3)] for k in SETS}


def flat(v, a):
    vs = (9, 11, 13)
    i, fv = seg(max(9, min(13, v)), vs)
    j, fa = seg(a, ANG[:5])
    out = {}
    for k in SETS:
        g = [[CELLS[(vs[i + di], ANG[j + dj])][k]['per'][:3] for dj in (0, 1)] for di in (0, 1)]
        out[k] = [(1 - fv) * ((1 - fa) * g[0][0][q] + fa * g[0][1][q]) + fv * ((1 - fa) * g[1][0][q] + fa * g[1][1][q]) for q in range(3)]
    return out


speeds = [9 + 0.5 * i for i in range(7)]
print('| speed (m/s) | rail (deg) | today K per roll | flat K per roll | a third of the way | multiplier |')
print('| --- | --- | --- | --- | --- | --- |')
table = {}
for a in (15, 20):
    for v in speeds:
        t = picture(v, a)['roll'][2]
        f = flat(v, a)['roll'][2]
        target = t + (f - t) / 3
        m = target / t
        table[(v, a)] = m
        print(f'| {v:g} | {a} | {t:.1f} | {f:.1f} | {target:.1f} | {m:.4f} |')
print()
print('Near flat, for reference (P1 there is x0.85):')
for a in (0, 10):
    print('  ' + ', '.join(f"{v:g}: today {picture(v, a)['roll'][2]:.1f}, flat {flat(v, a)['roll'][2]:.1f}" for v in speeds))
print()
for a in (15, 20):
    print(f'  {a}: [' + ', '.join(f'{table[(v, a)]:.4f}' for v in speeds) + '],')
