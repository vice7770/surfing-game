"""Round T: the time budget from the stick to the heading (REGISTRATION.md §3), one script family at a time.
usage: python3 -I budget.py <rows pattern with {s}> <seeds a-b> <cache dir> <left script> <right script> [P|R] [label]
P reads from the stick's first step, R from the reversal's (then <left> is the ride whose NEW side is left, `:revR`).
Prints markdown: the chain at each 0.1 s, the marks, the yaw moment by term, and the swing's debt."""
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pairs import deepest, first_at, fmt, last_up, med, pairs, path, rides, series, value  # noqa: E402

PATTERN, SPAN, CACHE, LEFT, RIGHT = sys.argv[1:6]
EVENT = sys.argv[6] if len(sys.argv) > 6 else 'P'
LABEL = sys.argv[7] if len(sys.argv) > 7 else f'{LEFT} / {RIGHT}'
a, b = SPAN.split('-')
R = rides(PATTERN, range(int(a), int(b) + 1), CACHE)
PR = pairs(R, LEFT, RIGHT, EVENT)
TS = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.8, 0.9, 1.0]
if EVENT == 'R':
    TS = [-0.1, 0.0] + TS

FOUND = ', '.join(str(x) for x in sorted({k[0] for k in R})) or 'none'
print(f'## {LABEL}: {len(PR)} pairs, seeds {FOUND}, from the {"reversal" if EVENT == "R" else "stick"}\n')
if not PR:
    sys.exit(0)

CHAIN = [('pairs', None, 0), ('lean asked °', 'o.ask', 1), ('lean sent °', 'b.kLean', 1), ("ankle's rest rad", 'o.aRest', 3), ('twist torque on board N·m', 'w.twT', 1),
         ("body's lean °", 'o.bank', 1), ('lean rate °/s', 'o.bankRate', 0), ('M N·m', 'M', 0), ("deck's roll °", 'o.roll', 1), ('rail °', 'o.rail', 1),
         ('yaw rate °/s', 'f.yaw', 1), ('heading °', 'hdg', 2), ('vW m/s', 'f.vW', 1), ('load N', 'w.lL', 0), ('reserve', 'f.res', 2)]
print('| s | ' + ' | '.join(c[0] for c in CHAIN) + ' |')
print('| --- |' + ' --- |' * len(CHAIN))
for t in TS:
    cells = []
    for title, name, n in CHAIN:
        if name is None:
            cells.append(str(sum(value(L, Rr, t, 'hdg', EVENT) is not None for _, _, L, Rr in PR)))
        else:
            m, _ = med([value(L, Rr, t, name, EVENT) for _, _, L, Rr in PR])
            cells.append(fmt(m, n))
    print(f'| {t:.2f} | ' + ' | '.join(cells) + ' |')

# ------------------------------------------------------------------------------------------------------- the marks
def marks(L, Rr):
    out = {}
    for name, levels, key in (('o.ask', (10, 25, 45), 'ask'), ('o.bank', (5, 10, 15), 'body'), ('M', (25, 55), 'M'), ('o.rail', (5, 10, 15), 'rail')):
        ser = series(L, Rr, name, EVENT, 0.0, 1.5)
        for lv in levels:
            out[f'{key} {lv}'] = first_at(ser, lv)
    yaw = series(L, Rr, 'f.yaw', EVENT, 0.0, 1.5)
    out['yaw 0 for good'] = last_up(yaw, 0.0, 1.0)
    out['yaw 15'] = first_at(yaw, 15)
    hd = series(L, Rr, 'hdg', EVENT, 0.0, 1.5)
    dv, dt = deepest(hd, 0.6 if EVENT == 'P' else 1.0)
    out['deepest °'] = dv
    out['deepest at'] = dt
    out['heading 0 for good'] = last_up(hd, 0.0, 1.2 if EVENT == 'R' else 1.0)
    out['heading 5 (t5)'] = first_at(hd, 5)
    if EVENT == 'R':
        out['body upright'] = first_at(series(L, Rr, 'o.bank', EVENT, 0.0, 1.5), 0)
        out['deck level'] = first_at(series(L, Rr, 'o.roll', EVENT, 0.0, 1.5), 0)
        out['ask upright'] = first_at(series(L, Rr, 'o.ask', EVENT, 0.0, 1.5), 0)
    return out


ALL = [marks(L, Rr) for _, _, L, Rr in PR]
print('\n**The marks** (each pair\'s own, then the median; s after the event unless marked °):\n')
print('| Mark | Median | Pairs that reach it |')
print('| --- | --- | --- |')
for key in ALL[0]:
    m, n = med([x[key] for x in ALL])
    print(f'| {key} | {fmt(m, 2)} | {n} of {len(ALL)} |')

# ------------------------------------------------------------------------------------- the yaw moment by term
TERMS = [('fins', 'w.yFin'), ('pressure', 'w.yP'), ('added mass', 'w.yAm'), ('radiation', 'w.yRad'), ('rails', 'w.yRail'), ('friction', 'w.yFr'),
         ('buoyancy', 'w.yB'), ('gyro', 'w.yGy'), ('all water', 'yWater'), ('rider (residual)', 'yRidNet'), ('of it the twist', 'w.twT'), ("board's own I·dω/dt", 'w.yTot')]
WIN = [(0.0, 0.1), (0.1, 0.2), (0.2, 0.3), (0.3, 0.5), (0.5, 0.75), (0.75, 1.0)]
print('\n**The yaw moment on the board by term** (N·m about the world\'s up, toward the stick; each pair\'s mean over the window, then the median):\n')
print('| Term | ' + ' | '.join(f'{a:.2f}–{b:.2f} s' for a, b in WIN) + ' |')
print('| --- |' + ' --- |' * len(WIN))
for title, name in TERMS:
    cells = []
    for a0, b0 in WIN:
        vals = []
        for _, _, L, Rr in PR:
            ser = [v for t, v in series(L, Rr, name, EVENT, a0, b0) if a0 - 1e-9 <= t < b0 - 1e-9]
            if len(ser) >= round((b0 - a0) * 60) - 1:
                vals.append(sum(ser) / len(ser))
        cells.append(fmt(med(vals)[0], 1))
    print(f'| {title} | ' + ' | '.join(cells) + ' |')

# ---------------------------------------------------------------------------------------------- the swing's debt
print('\n**The heading against the turn the rail holds** (the sum of g·tan(rail)/vW since the event, °; the debt is the heading less it):\n')
print('| s | heading | the rail\'s turn | debt | pairs |')
print('| --- | --- | --- | --- | --- |')
PT = [path(L, Rr, EVENT, 1.2) for _, _, L, Rr in PR]
for t in (0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0):
    k = round(t * 60)
    rows = [p[k] for p in PT if len(p) > k and p[k][2] is not None]
    h, n = med([x[2] for x in rows])
    hl, _ = med([x[1] for x in rows])
    d, _ = med([x[2] - x[1] for x in rows])
    print(f'| {t:.2f} | {fmt(h, 2)} | {fmt(hl, 2)} | {fmt(d, 2)} | {n} |')
print()
