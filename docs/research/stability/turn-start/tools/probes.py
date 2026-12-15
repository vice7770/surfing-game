"""Round T: each probe hand against the control on the same pairs (REGISTRATION.md §7).
usage: python3 -I probes.py <ts1 runs root> <job: P, L or LT (the press; LT standing tall), V or LR (the reversal)> <seeds a-b> <cache dir>
Prints markdown: for each arm, the marks (control, arm, the paired difference), the chain's differences at each 0.1 s,
and the falls."""
import glob
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import at  # noqa: E402
from pairs import deepest, first_at, fmt, last_up, pairs, rides, series, value  # noqa: E402

ROOT, JOB, SPAN, CACHE = sys.argv[1:5]
a, b = SPAN.split('-')
SEEDS = range(int(a), int(b) + 1)
EVENT = 'R' if JOB in ('V', 'LR') else 'P'
LEFT, RIGHT = ('hisway:revR', 'hisway:rev') if EVENT == 'R' else ('none:left', 'none:right') if JOB == 'LT' else ('hisway:left', 'hisway:right')
ARMS = sorted({p.split('/')[-2] for p in glob.glob(f'{ROOT}/{JOB}/*/big_s*.jsonl')} - {'on'})
CON = rides(f'{ROOT}/{JOB}/on/big_s{{s}}.jsonl', SEEDS, CACHE)
PC = {(s, w): (L, Rr) for s, w, L, Rr in pairs(CON, LEFT, RIGHT, EVENT)}


def marks(L, Rr):
    hd = series(L, Rr, 'hdg', EVENT, 0.0, 1.5)
    out = {}
    if EVENT == 'P':
        dv, dt = deepest(hd, 0.6)
        out['t5 s'] = first_at(hd, 5)
        out['heading back at 0 s'] = last_up(hd, 0.0, 1.0)
        out['deepest wrong-way ° (to 0.6 s)'] = dv
        for t in (0.2, 0.4, 0.6, 0.8, 1.0):
            out[f'heading at {t} °'] = value(L, Rr, t, 'hdg', EVENT)
        out['body 10° s'] = first_at(series(L, Rr, 'o.bank', EVENT, 0.0, 1.5), 10)
        out['M 55 N·m s'] = first_at(series(L, Rr, 'M', EVENT, 0.0, 1.5), 55)
        out['rail 10° s'] = first_at(series(L, Rr, 'o.rail', EVENT, 0.0, 1.5), 10)
    else:
        dv, dt = deepest(hd, 1.0)
        out['deepest old-way °'] = dv
        out['the board starts back s'] = dt
        out['heading back at the reversal\'s s'] = last_up(hd, 0.0, 1.4)
        for t in (0.25, 0.5, 0.75, 1.0):
            out[f'heading at {t} °'] = value(L, Rr, t, 'hdg', EVENT)
        out['body upright s'] = first_at(series(L, Rr, 'o.bank', EVENT, 0.0, 1.5), 0)
        out['deck level s'] = first_at(series(L, Rr, 'o.roll', EVENT, 0.0, 1.5), 0)
        out['rail 10° new side s'] = first_at(series(L, Rr, 'o.rail', EVENT, 0.0, 1.5), 10)
    return out


def falls(R):
    """Per ride with the event: (falls within 1.5 s of it, falls by 8 s, rides), and the early falls' sides."""
    n = early = late = into = 0
    for key, r in R.items():
        if key[1] not in (LEFT, RIGHT) or r[EVENT] is None:
            continue
        n += 1
        if r['fa'] is None:
            continue
        late += 1
        if r['fa'] < r[EVENT] + 1.5:
            early += 1
            last = r['st'][r['ts'][-1]]
            k = r['k'] * (-1 if EVENT == 'R' else 1)
            into += 1 if k * last['o.bank'] > 0 else 0
    return n, early, late, into


CHAIN = [("body's lean °", 'o.bank', 1), ('M N·m', 'M', 0), ('rail °', 'o.rail', 1), ('yaw rate °/s', 'f.yaw', 1), ('heading °', 'hdg', 2), ('twist on board N·m', 'w.twT', 1), ('lean asked °', 'o.ask', 1)]
TS = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 1.0]
FOUND = ', '.join(str(x) for x in sorted({k[0] for k in CON})) or 'none'
print(f'# Round T: job {JOB}, the probes at the {"reversal" if EVENT == "R" else "press"}, seeds {FOUND}; the control has {len(PC)} pairs\n')
n, e, l, i = falls(CON)
print(f'Control: {n} rides, {e} fall within 1.5 s of the event ({i} of them leaning toward the stick), {l} by 8 s.\n')
for arm in ARMS:
    A = rides(f'{ROOT}/{JOB}/{arm}/big_s{{s}}.jsonl', SEEDS, CACHE)
    PA = {(s, w): (L, Rr) for s, w, L, Rr in pairs(A, LEFT, RIGHT, EVENT)}
    keys = sorted(set(PC) & set(PA))
    n, e, l, i = falls(A)
    print(f'## {arm}: {len(keys)} pairs in both\n')
    print(f'Falls: {n} rides, {e} within 1.5 s of the event ({i} leaning toward the stick), {l} by 8 s.\n')
    MC = {k: marks(*PC[k]) for k in keys}
    MA = {k: marks(*PA[k]) for k in keys}
    print('| Mark | Pairs with both | Control | Arm | Arm less control (median of pairs) | Lower / higher |')
    print('| --- | --- | --- | --- | --- | --- |')
    for m in next(iter(MC.values())) if MC else []:
        both = [(MC[k][m], MA[k][m]) for k in keys if MC[k][m] is not None and MA[k][m] is not None]
        nc = sum(MC[k][m] is not None for k in keys)
        na = sum(MA[k][m] is not None for k in keys)
        if not both:
            print(f'| {m} | 0 (control {nc}, arm {na}) | – | – | – | – |')
            continue
        d = [y - x for x, y in both]
        print(f'| {m} | {len(both)} (control {nc}, arm {na}) | {st.median(x for x, _ in both):.2f} | {st.median(y for _, y in both):.2f} | {st.median(d):+.2f} | {sum(x < -1e-9 for x in d)} / {sum(x > 1e-9 for x in d)} |')
    print('\nThe chain, arm less control (median of pairs, toward the stick):\n')
    print('| s | pairs | ' + ' | '.join(c[0] for c in CHAIN) + ' |')
    print('| --- | --- |' + ' --- |' * len(CHAIN))
    for t in TS:
        cells, cnt = [], 0
        for title, name, nd in CHAIN:
            d = []
            for k in keys:
                x, y = value(*PC[k], t, name, EVENT), value(*PA[k], t, name, EVENT)
                if x is not None and y is not None:
                    d.append(y - x)
            cnt = len(d)
            cells.append('–' if not d else f'{st.median(d):+.{nd}f}')
        print(f'| {t:.1f} | {cnt} | ' + ' | '.join(cells) + ' |')
    print()
