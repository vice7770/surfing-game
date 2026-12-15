"""Round T: the board's step (REGISTRATION.md §8). Which roll-ledger term balances the rider's moment as the rail grows.
usage: python3 -I step.py <rows pattern with {s}> <seeds a-b> <cache dir> <script,script,...> [label]
Every standing step from the stick to 2.3 s after it, single rides, signed toward the stick. Binned by the rail and by
the speed through the water. M is the rider's roll moment on the board (the roll ledger's residual, toward the stick);
each water term is the moment it puts on the board toward the stick (negative: it rights the board)."""
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pairs import fmt, rides  # noqa: E402

PATTERN, SPAN, CACHE, SCRIPTS = sys.argv[1:5]
LABEL = sys.argv[5] if len(sys.argv) > 5 else SCRIPTS
a, b = SPAN.split('-')
R = rides(PATTERN, range(int(a), int(b) + 1), CACHE)
BINS = [(-5, 0), (0, 3), (3, 6), (6, 9), (9, 12), (12, 15), (15, 20), (20, 25), (25, 30), (30, 40), (40, 90)]
SPEEDS = [(0, 8.5), (8.5, 10), (10, 11.5), (11.5, 20)]
TERMS = [('pressure', 'w.qP'), ('buoyancy', 'w.qB'), ('added mass', 'w.qAm'), ('radiation', 'w.qRad'), ('fins', 'w.qFin'), ('rails', 'w.qRail')]
rows = []
for (s, script, w), r in R.items():
    if script not in SCRIPTS.split(','):
        continue
    k = r['k']
    for t, x in r['st'].items():
        if t < r['P'] or 'w.qRid' not in x:
            continue
        if r['R'] is not None and t >= r['R']:
            continue
        rows.append({'rail': k * x['o.rail'], 'v': x['f.vW'], 'M': k * -(x['w.qRid'] - x.get('ts.qH', 0.0)), 'N': x['w.lL'],
                     'rate': k * x.get('w.p', 0.0) * -57.2958, 'tot': k * -x['w.qTot'], **{n: k * -x[f] for n, f in TERMS}})
FOUND = ', '.join(str(x) for x in sorted({k[0] for k in R})) or 'none'
print(f'## The roll moments by rail: {LABEL}, seeds {FOUND}, {len(rows)} steps\n')
for lo, hi in SPEEDS:
    sub = [x for x in rows if lo <= x['v'] < hi]
    print(f'**vW {lo} to {hi} m/s** ({len(sub)} steps; N·m toward the stick, medians)\n')
    print('| rail ° | steps | rail | M (rider) | ' + ' | '.join(n for n, _ in TERMS) + ' | board\'s own | load N | M per ° |')
    print('| --- | --- | --- | --- |' + ' --- |' * len(TERMS) + ' --- | --- | --- |')
    for a0, b0 in BINS:
        g = [x for x in sub if a0 <= x['rail'] < b0]
        if len(g) < 20:
            continue
        m = st.median(x['M'] for x in g)
        rl = st.median(x['rail'] for x in g)
        print(f'| {a0} to {b0} | {len(g)} | {rl:.1f} | {m:.0f} | ' + ' | '.join(fmt(st.median(x[n] for x in g), 1) for n, _ in TERMS)
              + f' | {st.median(x["tot"] for x in g):.1f} | {st.median(x["N"] for x in g):.0f} | {(m / rl if abs(rl) > 1 else float("nan")):.1f} |')
    print()
