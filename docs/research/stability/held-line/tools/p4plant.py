"""3.9q phase 4 (amendment M): the rail plant at 9, 11 and 13 m/s, read as M.2-M.4 say.
usage: python3 -I p4plant.py <worktree> <runs/p4 folder> [control]
  control: only M.2 (the 9 m/s cells against RAIL_PLANT and settled-long.jsonl); prints PASS or MISS.
  otherwise: the whole read (the control, the ratios per rail, the slip flip, the pull, the unsettled cells, the 15 % rule).
"""
import json
import os
import re
import statistics
import sys

wt, runs = sys.argv[1], sys.argv[2]
only_control = len(sys.argv) > 3 and sys.argv[3] == 'control'
SETS = ('roll', 'slip', 'yaw', 'rate')
AX = ('N', 'Y', 'K')
RAILS = (0, 10, 15, 20, 30, 40)
src = open(f'{wt}/src/physics/predictiveBalance.ts').read()


def table():
    rows = {}
    for m in re.finditer(r"'(\d+)\|(\d+)': \{ roll: \[([^\]]*)\], slip: \[([^\]]*)\], yaw: \[([^\]]*)\], rate: \[([^\]]*)\], "
                         r"trimYaw: ([-\d.e]+), trimSlipDeg: ([-\d.e]+), pull: ([-\d.e]+|null)", src):
        row = {k: [float(x) for x in m[i].split(',')] for k, i in zip(SETS, (3, 4, 5, 6))}
        row['trimYaw'], row['trimSlipDeg'] = float(m[7]), float(m[8])
        row['pull'] = None if m[9] == 'null' else float(m[9])
        rows[(int(m[1]), int(m[2]))] = row
    return rows


def straight():
    rows = {}
    for m in re.finditer(r"'([\d.]+)': \{ roll: \[([^\]]*)\], slip: \[([^\]]*)\], yaw: \[([^\]]*)\], rate: \[([^\]]*)\], drag", src):
        rows[float(m[1])] = {k: [float(x) for x in m[i].split(',')] for k, i in zip(SETS, (2, 3, 4, 5))}
    return rows


def cells():
    out = {}
    for name in os.listdir(runs):
        m = re.fullmatch(r'v(\d+)r(\d+)', name)
        if not m or not os.path.exists(f'{runs}/{name}/done.txt'):
            continue
        lines = [json.loads(x) for x in open(f'{runs}/{name}/cell.jsonl') if x.strip()]
        assert len(lines) == 1, name
        out[(int(m[1]), int(m[2]))] = lines[0]
    return out


T = table()
L = {(r['v'], r['rail']): r for r in map(json.loads, open(f'{wt}/docs/research/new-rider/rail-dig/results/settled-long.jsonl'))}
C = cells()
say = print


def per(c, s):
    return c[s]['per'][:3]


def ok(c, s):
    return bool(c[s]['settled'])


# ---- M.2 the control
say('## The control (M.2): the 9 m/s cells against RAIL_PLANT and settled-long.jsonl\n')
misses, exact, compared = [], 0, 0
for a in RAILS:
    c = C.get((9, a))
    if c is None:
        say(f'- 9 m/s at {a}°: not run yet')
        continue
    if c.get('stalled'):
        say(f'- 9 m/s at {a}°: stalled'); continue
    t, l = T[(9, a)], L[(9, a)]
    for s in SETS:
        both = ok(c, s) and l[s]['settled']
        for k in range(3):
            run, tab, lng = per(c, s)[k], t[s][k], l[s]['per'][k]
            exact += run == lng
            if not both:
                continue
            compared += 1
            if abs(run - tab) > max(3, 0.03 * abs(tab)):
                misses.append(f'9|{a} {s}.{AX[k]}: run {run} table {tab}')
    for key, rnd in (('yawRate', 0.0005), ('slipDeg', 0.005), ('pull', 0.001)):
        run = c['trim'][key]
        tab = {'yawRate': t['trimYaw'], 'slipDeg': t['trimSlipDeg'], 'pull': t['pull']}[key]
        if run is None or tab is None:
            continue
        compared += 1
        if abs(run - tab) > 0.03 * abs(tab) + rnd:
            misses.append(f'9|{a} trim.{key}: run {run} table {tab}')
    flags = {s: ok(c, s) for s in SETS}
    say(f'- 9 m/s at {a}°: settled {flags} (3.2m: { {s: l[s]["settled"] for s in SETS} })')
n9 = sum((9, a) in C for a in RAILS)
say(f'\n{compared} settled numbers compared on {n9} of 6 cells; {len(misses)} miss; '
    f'{exact} of {12 * n9} derivatives equal to settled-long.jsonl to the last digit.')
for m in misses:
    say(f'  - MISS {m}')
say('CONTROL ' + ('MISS' if misses else ('PASS' if n9 == 6 else 'INCOMPLETE')))
if only_control:
    sys.exit(0)


# ---- M.3 and M.4
def D(v, a, s):
    return [x - y for x, y in zip(per(C[(v, a)], s), per(C[(v, 0)], s))]


def fmt(x, n=2):
    return '—' if x is None else f'{x:.{n}f}'


say('\n## The cells\n')
for v in (9, 11, 13):
    say(f'\n### {v} m/s\n')
    say('| rail | trim yaw rad/s | slip ° | pitch ° | yaw spread | pitch spread | pull | ' + ' | '.join(f'{s} [N, Y, K]' for s in SETS) + ' | unsettled |')
    say('|' + '---|' * (8 + len(SETS)))
    for a in RAILS:
        c = C.get((v, a))
        if c is None:
            say(f'| {a} | not run |'); continue
        if c.get('stalled'):
            say(f'| {a} | stalled |'); continue
        t = c['trim']
        bad = [s for s in SETS if not ok(c, s)]
        say(f"| {a} | {t['yawRate']} | {t['slipDeg']} | {t['pitch']} | {t['yawSpread']} | {t['pitchSpread']} | {t['pull']} | "
            + ' | '.join(str(per(c, s)) for s in SETS) + f" | {', '.join(bad) or '—'} |")

say('\n## The ratio per rail (M.3): D(v, θ) / D(9, θ), the rail part over the 9 m/s rail part\n')
scale9 = {(s, k): max(abs(D(9, a, s)[k]) for a in RAILS[1:]) for s in SETS for k in range(3)}
summ = {}
for v in (11, 13):
    say(f'\n### {v} m/s\n')
    say('| rail | ' + ' | '.join(f'{s}.{x}' for s in SETS for x in AX) + ' | median (the large terms) |')
    say('|' + '---|' * 14)
    for a in RAILS[1:]:
        if (v, a) not in C or (v, 0) not in C:
            continue
        cols, big = [], []
        for s in SETS:
            d9, dv = D(9, a, s), D(v, a, s)
            for k in range(3):
                r = dv[k] / d9[k] if d9[k] else None
                large = abs(d9[k]) >= 0.1 * scale9[(s, k)]
                cols.append(fmt(r) + ('' if large else '*'))
                if large and r is not None:
                    big.append(r)
        summ[(v, a)] = statistics.median(big)
        say(f'| {a} | ' + ' | '.join(cols) + f' | **{summ[(v, a)]:.2f}** |')
say('\n`*`: a small term (|D(9, θ)| under 10 % of its largest over the rails), left out of the median.')

say('\n## The slip flip (the slip column\'s side force Y crossing zero)\n')
for v in (9, 11, 13):
    ys = [(a, per(C[(v, a)], 'slip')[1]) for a in RAILS if (v, a) in C]
    flip = None
    for (a0, y0), (a1, y1) in zip(ys, ys[1:]):
        if y0 > 0 >= y1:
            flip = a0 + (a1 - a0) * y0 / (y0 - y1)
            break
    say(f'- {v} m/s: Y per rad of slip ' + ', '.join(f'{y:+.0f} at {a}°' for a, y in ys) + f' → flip at {fmt(flip, 1)}°')

say('\n## The pull at 30 and 40°\n')
for v in (9, 11, 13):
    say(f'- {v} m/s: ' + ', '.join(f"{C[(v, a)]['trim']['pull']} at {a}°" for a in (10, 15, 20, 30, 40) if (v, a) in C))

say('\n## The 15 % rule (M.4)\n')
verdict = False
for v in (11, 13):
    S = {(s, k): max(abs(per(C[(v, a)], s)[k]) for a in RAILS) for s in SETS for k in range(3)}
    count, worst, lines = 0, (0, ''), []
    for a in RAILS[1:]:
        row = []
        for s in SETS:
            d9, dv, mv = D(9, a, s), D(v, a, s), per(C[(v, a)], s)
            both = ok(C[(9, a)], s) and ok(C[(v, a)], s)
            zero_ok = ok(C[(9, 0)], s) and ok(C[(v, 0)], s)
            for k in range(3):
                e = abs(d9[k] - dv[k]) / max(abs(mv[k]), 0.1 * S[(s, k)])
                tag = '' if both else ' (unsettled)'
                tag += '' if zero_ok else ' (0° unsettled)'
                if both and e > 0.15:
                    count += 1
                    if e > worst[0]:
                        worst = (e, f'{s}.{AX[k]} at {a}°')
                row.append(f'{e:.2f}{"!" if both and e > 0.15 else ""}{tag}')
        lines.append(f'| {a} | ' + ' | '.join(row) + ' |')
    say(f'\n### {v} m/s: {count} of 60 settled terms off by more than 15 %; the largest e {worst[0]:.2f} ({worst[1]})\n')
    say('| rail | ' + ' | '.join(f'{s}.{x}' for s in SETS for x in AX) + ' |')
    say('|' + '---|' * 13)
    for x in lines:
        say(x)
    verdict |= count > 0
say(f'\n**The 9 m/s rows are {"OFF by more than 15 %" if verdict else "within 15 %"} at 11 or 13 m/s.**')

say('\n## Beside the rule: the straight table against this run\'s 0° rows\n')
P = straight()
for v in (9, 11, 13):
    key = min(v, 12)
    ref = P[float(key)]
    c = C[(v, 0)]
    rel = [f'{s}.{AX[k]} {per(c, s)[k]} vs {ref[s][k]}' for s in SETS for k in range(3)
           if abs(per(c, s)[k] - ref[s][k]) > max(3, 0.15 * abs(per(c, s)[k]))]
    say(f'- {v} m/s (PLANT_SPEEDS {key}): ' + ('; '.join(rel) if rel else 'all twelve within 15 %'))
