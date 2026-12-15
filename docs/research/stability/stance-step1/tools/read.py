"""Stance step 1, part 1: the tables and the pass lines of REGISTRATION.md (§2 to §9), from the raw bench rows.
usage: python3 -I read.py <runs root> <seeds, 1-5> <out dir> <tag> [arm,arm...]
Writes <out dir>/tables-<tag>.md, lines-<tag>.json (every number a pass line uses, for R4) and rides-<tag>.jsonl."""
import json
import os
import random
import statistics as st
import sys
from collections import Counter, defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import CLASSES, DRIVES, at, load, phases, runs, sent, steps, turned  # noqa: E402

ROOT, SPAN, OUT, TAG = sys.argv[1:5]
ARMS = sys.argv[5].split(',') if len(sys.argv) > 5 else ['moment', 'height']
a, b = SPAN.split('-')
SEEDS = list(range(int(a), int(b) + 1))
ALL = {arm: load(ROOT, arm, SEEDS) for arm in ['on'] + ARMS}
CON = ALL['on']
LR = {'T1': ('T1 left', 'T1 right'), 'T2': ('T2 left', 'T2 right')}
W = []
J = {'seeds': SEEDS, 'arms': {}}


def w(*x):
    W.append(' '.join(str(y) for y in x))


def f(x, n=1, sign=True):
    return '–' if x is None else (f'{x:+.{n}f}' if sign else f'{x:.{n}f}')


def med(v):
    return st.median(v) if v else None


def boot(pairs):
    """95 % interval of the median paired difference, resampling waves. pairs: [(wave, control, arm)]."""
    g = defaultdict(list)
    for wv, c, x in pairs:
        g[wv].append(x - c)
    ks = sorted(g)
    if len(ks) < 3:
        return None, None
    R = random.Random(20261215)
    out = sorted(st.median([d for k in R.choices(ks, k=len(ks)) for d in g[k]]) for _ in range(10000))
    return out[249], out[9749]


def summ(pairs):
    d = [x - c for _, c, x in pairs]
    lo, hi = boot(pairs)
    return {'n': len(pairs), 'con': med([c for _, c, _ in pairs]), 'arm': med([x for _, _, x in pairs]), 'diff': med(d),
            'more': sum(x > 0 for x in d), 'lo': lo, 'hi': hi}


def row(s, n=1):
    return f"{s['n']} | {f(s['con'], n, False)} → {f(s['arm'], n, False)} | {f(s['diff'], n)} | {s['more']} of {s['n']} | {f(s['lo'], n)} to {f(s['hi'], n)}"


def pairs(A, drives, fn, ok=lambda c, x: True):
    """fn(ride) on control and arm, both not None, both passing ok."""
    out = []
    for k in sorted(CON):
        if k[0] in drives and k in A and CON[k]['P'] is not None and A[k]['P'] is not None:
            c, x = fn(CON[k]), fn(A[k])
            if c is not None and x is not None and ok(CON[k], A[k]):
                out.append((k[1:], c, x))
    return out


lasting = lambda c, x: at(c, c['R'] + 2.0) is not None and at(x, x['R'] + 2.0) is not None
H = lambda m, fld='hdg': (lambda r: turned(r, m, fld))


def peak(r):
    return None if at(r, r['P'] + 1.5) is None else max(r['k'] * x['yaw'] for _, x in steps(r, r['P'], r['P'] + 1.5))


def val(m, fld, k=True, fromR=False):
    def g(r):
        x = at(r, (r['R'] if fromR else r['P']) + m)
        return None if x is None else (r['k'] if k else 1) * x[fld]
    return g


def press_falls(R):
    """Falls in [P, 2.0): T once per wave and side (from T2), C per drive."""
    return sorted(k for k, r in R.items() if k[0][:2] in ('T2', 'C ') and r['P'] is not None and r['fa'] is not None and r['P'] <= r['fa'] < 2.0)


# ------------------------------------------------------------------------------------------------------ the falls
w(f'# Stance step 1, the bench rows: seeds {SPAN}, arms {", ".join(ARMS)}\n')
w('## 1. The falls by class (take-off / stall / balance / other / lasting)\n')
cls = {arm: {d: Counter(r['cls'] for k, r in R.items() if k[0] == d) for d in DRIVES} for arm, R in ALL.items()}
w('| Drive | Stands | ' + ' | '.join(ALL) + ' |')
w('| --- | --- |' + ' --- |' * len(ALL))
for d in DRIVES:
    w(f'| {d} | {sum(cls["on"][d].values())} | ' + ' | '.join(' / '.join(str(cls[arm][d][c]) for c in CLASSES) for arm in ALL) + ' |')
w('| **balance, eight drives** | | ' + ' | '.join(str(sum(cls[arm][d]['balance'] for d in DRIVES)) for arm in ALL) + ' |')
w('| **falls from the press to tS 2.0** | | ' + ' | '.join(str(len(press_falls(ALL[arm]))) for arm in ALL) + ' |')
J['control'] = {'classes': {d: dict(cls['on'][d]) for d in DRIVES}, 'press': len(press_falls(CON))}
w('\nThe falls from the press to tS 2.0 (T2 stands for T1 and the reversals):')
for arm in ALL:
    w(f'- {arm}: ' + ', '.join(f'{k[0]} s{k[1]} w{k[2]} {ALL[arm][k]["fa"]:.2f}' for k in press_falls(ALL[arm])))

moves = {}
for arm in ARMS:
    A = ALL[arm]
    w(f'\n### By ride: {arm} against the control\n')
    for d in DRIVES:
        lost, saved, soon, late, mv = [], [], [], [], Counter()
        for k in sorted(CON):
            if k[0] != d:
                continue
            c, x = CON[k], A[k]
            n = f's{k[1]} w{k[2]}'
            if c['cls'] != x['cls']:
                mv[f"{c['cls']} → {x['cls']}"] += 1
            if c['fa'] is None and x['fa'] is not None:
                lost.append(f"{n} {x['fa']:.2f} {x['cls']}")
            elif c['fa'] is not None and x['fa'] is None:
                saved.append(f"{n} ({c['fa']:.2f} {c['cls']})")
            elif c['fa'] is not None:
                dt = x['fa'] - c['fa']
                if dt <= -0.25 + 1e-6:
                    soon.append(f"{n} {c['fa']:.2f}→{x['fa']:.2f} {x['cls']}")
                elif dt >= 0.25 - 1e-6:
                    late.append(f"{n} {c['fa']:.2f}→{x['fa']:.2f} {x['cls']}")
        moves[(arm, d)] = mv
        w(f"- **{d}** lost {len(lost)}: {'; '.join(lost) or '–'}. Saved {len(saved)}: {'; '.join(saved) or '–'}. Sooner {len(soon)}: {'; '.join(soon) or '–'}. Later {len(late)}: {'; '.join(late) or '–'}. Classes: {', '.join(f'{a} {b}' for a, b in mv.items()) or 'none moved'}.")

# ------------------------------------------------------------------------------------------------------- the turn
for arm in ARMS:
    A = ALL[arm]
    ja = J['arms'].setdefault(arm, {})
    w(f'\n## 2. The turn: {arm} less the control (deg toward the steer since the press, world frame)\n')
    w('| Reading | Field | Mark | Rides | Pairs | Medians | Paired median | Further | 95 % |')
    w('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    L3 = {}

    def rows3(name, drives, mk, fn, fld, ok=lambda c, x: True):
        p = {'left': [d for d in drives if 'left' in d], 'right': [d for d in drives if 'right' in d], 'both': list(drives)}
        for side in ('left', 'right', 'both'):
            s = summ(pairs(A, p[side], fn, ok))
            w(f'| {name} | {fld} | {mk} | {side} | {row(s)} |')
            if fld == 'heading' and side == 'both':
                L3[(name, mk)] = s
    for fld, fn in (('heading', 'hdg'), ('course', 'crs')):
        rows3('a held, T2', LR['T2'], '+0.5', H(0.5, fn), fld)
        rows3('a held, T2', LR['T2'], '+1.0', H(1.0, fn), fld)
        rows3('a, T1', LR['T1'], '+1.0', H(1.0, fn), fld)
        for T in ('T1', 'T2'):
            rows3(f'b same waves, {T}', LR[T], '+1.5', H(1.5, fn), fld)
        for T, L in (('T1', 1.0), ('T2', 2.0)):
            for m in ('+0.5', '+1.0', '+1.5'):
                rows3(f'c lasting, {T}', LR[T], m, H(float(m), fn), fld, lasting)
            rows3(f'c lasting, {T}', LR[T], 'release +1.0', H(L + 1.0, fn), fld, lasting)
    both = LR['T1'] + LR['T2']
    rows3('b same waves, T1+T2', both, '+1.5', H(1.5), 'heading')
    rows3('c lasting, T1+T2', both, '+1.5', H(1.5), 'heading', lasting)
    rows3('b not lasting, T1', LR['T1'], '+1.5', H(1.5), 'heading', lambda c, x: not lasting(c, x))
    rows3('b not lasting, T2', LR['T2'], '+1.5', H(1.5), 'heading', lambda c, x: not lasting(c, x))
    for d, kk in (('T1 rev', 'right'), ('T1 revR', 'left')):
        s = summ(pairs(A, [d], lambda r: turned(r, 1.5, 'hdg', r['P'] + 1.0, -r['k'])))
        w(f'| reversal, {d} | heading to the new side | +1.0 to +2.5 | {kk} | {row(s)} |')

    w('\nThe rides up at the press in both arms that drop out:')
    for nm, ds, m in (('a +1.0 (T2)', LR['T2'], lambda r: r['P'] + 1.0), ('b +1.5 T1', LR['T1'], lambda r: r['P'] + 1.5), ('b +1.5 T2', LR['T2'], lambda r: r['P'] + 1.5),
                      ('c T1', LR['T1'], lambda r: r['R'] + 2.0), ('c T2', LR['T2'], lambda r: r['R'] + 2.0)):
        out = defaultdict(list)
        for k in sorted(CON):
            c, x = CON[k], A[k]
            if k[0] not in ds or c['P'] is None:
                continue
            cu, xu = at(c, m(c)) is not None, at(x, m(x)) is not None
            if not (cu and xu):
                out['both' if not cu and not xu else 'control only' if not cu else 'arm only'].append(
                    f"{k[0][3:]} s{k[1]} w{k[2]} (" + ' / '.join('up' if r['fa'] is None else f"{r['fa']:.2f} {r['cls']}" for r in (c, x)) + ')')
        w(f'- {nm}: ' + '. '.join(f'down in {g} {len(v)}: ' + '; '.join(v) for g, v in out.items()) + '.')

    # ----------------------------------------------------------------------------------------------- L2's readings
    w(f'\n### L2: {arm}, paired medians on the pairs up at the mark\n')
    w('| Quantity | T1 left | T1 right | T2 left | T2 right |')
    w('| --- | --- | --- | --- | --- |')
    L2 = {}
    for nm, fn, n in (('heading +1.5 s, °', H(1.5), 1), ('peak turn rate, °/s', peak, 1), ("body's lean +1.0 s, °", val(1.0, 'bank'), 1), ('speed +1.5 s, m/s', val(1.5, 'vW', False), 2)):
        cells = []
        for d in both:
            s = summ(pairs(A, [d], fn))
            L2[f'{nm}|{d}'] = {'n': s['n'], 'diff': s['diff']}
            cells.append(f"{f(s['con'], n, False)} → {f(s['arm'], n, False)}; **{f(s['diff'], n + 1)}** ({s['n']})")
        w(f'| {nm} | ' + ' | '.join(cells) + ' |')
    ja['L2'] = L2

    # ------------------------------------------------------------------------------------------------- speed kept
    w('\nSpeed through the water, paired, m/s:\n')
    w('| Mark | Rides | Pairs | Medians | Paired median | Faster | 95 % |')
    w('| --- | --- | --- | --- | --- | --- | --- |')
    for T in ('T1', 'T2'):
        for nm, fn in (('+1.5 s', val(1.5, 'vW', False)), ('release +2.0 s', val(2.0, 'vW', False, True))):
            w(f'| {nm} | {T} | {row(summ(pairs(A, LR[T], fn)), 2)} |')

    # ---------------------------------------------------------------------------------------------------- the lines
    l1, l1s = {}, []
    for d in DRIVES:
        c, x = cls['on'][d], cls[arm][d]
        bad = [f'{q} {c[q]}→{x[q]}' for q in CLASSES[:4] if x[q] > c[q] + 1] + ([f"lasting {c['lasting']}→{x['lasting']}"] if x['lasting'] < c['lasting'] - 1 else [])
        l1[d] = dict(x)
        if bad:
            mv = moves[(arm, d)]
            l1s.append(f"{d}: {', '.join(bad)}" + (f" (into the stall from balance {mv['balance → stall']}, from take-off {mv['take-off → stall']})" if any('stall' in q for q in bad) else ''))
    bal = {q: sum(cls[q][d]['balance'] for d in DRIVES) for q in ('on', arm)}
    pr = {q: len(press_falls(ALL[q])) for q in ('on', arm)}
    miss2 = [f"{k.replace('|', ', ')} {v['diff']:+.3f} ({v['n']})" for k, v in L2.items() if v['diff'] is None or v['diff'] < 0]
    g = lambda s: s['n'] > 0 and s['diff'] > 0 and 3 * s['more'] >= 2 * s['n']
    cells = [('a held +1.0', L3[('a held, T2', '+1.0')])]
    for r_, nm in (('b', 'b same waves'), ('c', 'c lasting')):
        t1, t2 = L3[(f'{nm}, T1', '+1.5')], L3[(f'{nm}, T2', '+1.5')]
        cells += [(f'{r_} +1.5 T1+T2 pooled', L3[(f'{nm}, T1+T2', '+1.5')])] if min(t1['n'], t2['n']) < 10 else [(f'{r_} +1.5 T1', t1), (f'{r_} +1.5 T2', t2)]
    v = {'L1': not l1s, 'L1b': bal[arm] + pr[arm] <= bal['on'] + pr['on'], 'L2': not miss2, 'L3': all(g(s) for _, s in cells)}
    ja.update(classes=l1, press=pr[arm], L3={k: {q: s[q] for q in ('n', 'more', 'diff')} for k, s in cells},
              L3all={f'{k[0]}|{k[1]}': {q: s[q] for q in ('n', 'more', 'diff')} for k, s in L3.items()}, verdict=v)
    w(f'\n### The lines: {arm}\n')
    yn = lambda q: 'PASS' if v[q] else 'MISS'
    w(f"- **L1 {yn('L1')}.** " + ('; '.join(l1s) or 'no class worse by more than 1'))
    w(f"- **L1b {yn('L1b')}.** balance {bal[arm]} + press to 2.0 {pr[arm]} = {bal[arm] + pr[arm]}, control {bal['on']} + {pr['on']} = {bal['on'] + pr['on']}")
    w(f"- **L2 {yn('L2')}.** " + ('; '.join(miss2) or 'every cell 0 or more'))
    w(f"- **L3 {yn('L3')}.** " + '; '.join(f"{k} {f(s['diff'], 2)}° ({s['more']} of {s['n']}) {'gain' if g(s) else 'NO'}" for k, s in cells))

# --------------------------------------------------------------------------------------------- the roll at release
w('\n## 3. The board\'s roll at the release\n')
BINS = [(-999, 15, 'under 15°'), (15, 20, '15–20°'), (20, 25, '20–25°'), (25, 30, '25–30°'), (30, 999, '30° and more')]
w('Balance-cause falls within 1.5 s of the release / rides up at the release (of them by the balance class).\n')
w('| Drives | Arm | ' + ' | '.join(x[2] for x in BINS) + ' | fell press → release |')
w('| --- | --- |' + ' --- |' * 6)
roll = lambda r: None if at(r, r['R']) is None else r['k'] * at(r, r['R'])['roll']
after = lambda r: r['fa'] is not None and r['cause'] == 'balance' and r['R'] < r['fa'] < r['R'] + 1.5
for T in ('T1', 'T2'):
    for arm, R in ALL.items():
        c = [[0, 0, 0] for _ in BINS]
        early = 0
        for k, r in R.items():
            if k[0] not in LR[T] or r['P'] is None:
                continue
            q = roll(r)
            if q is None:
                early += 1
                continue
            i = next(i for i, (lo, hi, _) in enumerate(BINS) if lo <= q < hi)
            c[i][1] += 1
            c[i][0] += after(r)
            c[i][2] += after(r) and r['cls'] == 'balance'
        w(f'| {T} | {arm} | ' + ' | '.join(f'{x}/{n} ({z})' for x, n, z in c) + f' | {early} |')
w('\nThe gain in heading at +1.5 s, by the arm\'s own roll at the release:\n')
w('| Arm | Drives | Roll | Pairs | Medians | Paired median | Further | 95 % |')
w('| --- | --- | --- | --- | --- | --- | --- | --- |')
for arm in ARMS:
    for T in ('T1', 'T2'):
        for nm, ok in (('under 25°', lambda c, x: roll(x) is not None and roll(x) < 25), ('25° or more', lambda c, x: roll(x) is not None and roll(x) >= 25), ('down by the release', lambda c, x: roll(x) is None)):
            w(f'| {arm} | {T} | {nm} | {row(summ(pairs(ALL[arm], LR[T], H(1.5), ok)))} |')

# --------------------------------------------------------------------------------------------------- fastRail's reach
w('\n## 4. `fastRail`\'s reach: over 11.0 m/s from the press to the release\n')
fast = lambda r: max(x['vW'] for _, x in steps(r, r['P'], r['R'])) > 11.0
w('| Drive | Speed, own ride | ' + ' | '.join(f'{arm}: turns, balance-cause falls by release + 1.5 s, balance class by 8 s' for arm in ALL) + ' |')
w('| --- | --- |' + ' --- |' * len(ALL))
for d in DRIVES[:6]:
    for nm, want in (('11.0 or under', False), ('over 11.0', True)):
        cs = []
        for arm, R in ALL.items():
            q = [r for k, r in R.items() if k[0] == d and r['P'] is not None and fast(r) == want]
            cs.append(f"{len(q)}, {sum(r['fa'] is not None and r['cause'] == 'balance' and r['fa'] < r['R'] + 1.5 for r in q)}, {sum(r['cls'] == 'balance' for r in q)}")
        w(f'| {d} | {nm} | ' + ' | '.join(cs) + ' |')
w('\nThe gain in heading, split by the control\'s ride (and by the arm\'s own):\n')
w('| Arm | Drives, mark | Split by | Speed | Pairs | Medians | Paired median | Further | 95 % |')
w('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for arm in ARMS:
    for T, m in (('T2', 1.0), ('T1', 1.5), ('T2', 1.5)):
        for by, pick in (('control', 0), ('arm', 1)):
            for nm, want in (('11.0 or under', False), ('over 11.0', True)):
                w(f'| {arm} | {T}, +{m} s | {by} | {nm} | {row(summ(pairs(ALL[arm], LR[T], H(m), lambda c, x: fast((c, x)[pick]) == want)))} |')

# ------------------------------------------------------------------------------------------------------- the climbs
w('\n## 5. The climbs\' up turns, by the speed they start at\n')


def episodes(r):
    """The orchestration's rule: S-line up turns, 0.6 s or longer, cut 1.5 s before the last step unless the fall is in it."""
    ph = phases(r)
    last = max(ph)
    cut = None if r['fa'] is None else last - 1.5
    lastph = ph[last]
    out = []
    for _, e in runs(ph, ('up',)):
        fall = r['cls'] == 'balance' and lastph == 'up' and e[-1] >= r['fa'] - 0.1 - 1e-9
        rows = [t for t in e if fall or cut is None or t < cut - 1e-9]
        if len(rows) < 2 or rows[-1] - e[0] < 0.6:
            continue
        x0 = r['st'][e[0]]
        out.append({'fall': fall, 'climb': x0.get('cm') == 1, 'v0': x0['vW'], 't0': e[0], 'k': 1 if x0['st'] > 0 else -1, 'rows': rows})
    return out


w('| Arm | Start | Falls in the turn / turns | which | body\'s lean | deck\'s roll | lean sent | yaw rate | (n with +0.7 to +1.4 s) |')
w('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
EP = {}
for arm, R in ALL.items():
    EP[arm] = [(k, e, r) for k, r in sorted(R.items()) if k[0][0] == 'C' for e in episodes(r)]
    for nm, want in (('10.7 m/s or more', True), ('under 10.7', False)):
        S = [(k, e, r) for k, e, r in EP[arm] if not e['climb'] and (e['v0'] >= 10.7) == want]
        for who, fl in (('falling', True), ('surviving', False)):
            q = defaultdict(list)
            for k, e, r in S:
                if e['fall'] != fl:
                    continue
                win = [r['st'][t] for t in e['rows'] if e['t0'] + 0.7 - 1e-6 <= t <= e['t0'] + 1.4 + 1e-6]
                if win:
                    for nm2, fn in (('bank', lambda x: x['bank']), ('roll', lambda x: x['roll']), ('sent', sent), ('yaw', lambda x: x['yaw'])):
                        q[nm2].append(st.fmean(e['k'] * fn(x) for x in win))
            w(f"| {arm} | {nm} | {sum(e['fall'] for _, e, _ in S)} / {len(S)} | {who} | " + ' | '.join(f(med(q[z]), 1, False) for z in ('bank', 'roll', 'sent', 'yaw')) + f" | {len(q['bank'])} |")
    cl = [e for _, e, _ in EP[arm] if e['climb']]
    w(f"| {arm} | the climb's own (`c.m` 1) | {sum(e['fall'] for e in cl)} / {len(cl)} | | | | | | |")
w('\nThe balance-class falls on the climbs by phase:\n')
for arm, R in ALL.items():
    c = Counter()
    for k, r in R.items():
        if k[0][0] == 'C' and r['cls'] == 'balance':
            ph = phases(r)
            c[ph[max(ph)]] += 1
    w(f'- {arm}: {dict(sorted(c.items()))}')

# ------------------------------------------------------------------------------------------------- 50 deg of lean
w('\n## 6. The body\'s lean at 50° or more in a turn\n')


def turns(k, r):
    if k[0][0] == 'C':
        return [(p, e[0], e[-1]) for p, e in runs(phases(r), ('first', 'up', 'down')) if e[-1] - e[0] >= 0.3 - 1e-6]
    if r['P'] is None:
        return []
    if 'rev' in k[0]:
        return [('first half', r['P'], r['P'] + 1.0 - 1 / 60), ('second half', r['P'] + 1.0, r['R'] - 1 / 60)]
    return [('turn', r['P'], r['R'] - 1 / 60)]


w('Each cell: turns; balance-cause falls in the turn or within 1.5 s of its end; rides down by 8 s.\n')
w('| Turns | Arm | reach 50° | … early (0.3 s or more before the fall) | stay under |')
w('| --- | --- | --- | --- | --- |')
T50 = {}
for grp, sel in (('T1, T2 left and right', lambda k: k[0] in LR['T1'] + LR['T2']), ('the reversals', lambda k: 'rev' in k[0]), ('the climbs, up turns', lambda k: k[0][0] == 'C'), ('the climbs, all turns', lambda k: k[0][0] == 'C')):
    for arm, R in ALL.items():
        c = {z: [0, 0, 0] for z in ('reach', 'early', 'under')}
        for k, r in R.items():
            if not sel(k):
                continue
            for nm, t0, t1 in turns(k, r):
                if grp == 'the climbs, up turns' and nm != 'up':
                    continue
                xs = steps(r, t0, t1)
                if not xs:
                    continue
                first = next((t for t, x in xs if abs(x['bank']) >= 50), None)
                fl = r['fa'] is not None and r['cause'] == 'balance' and t0 <= r['fa'] <= t1 + 1.5 + 1e-6
                zs = ['under'] if first is None else ['reach'] + (['early'] if r['fa'] is None or r['fa'] - first >= 0.3 - 1e-6 else [])
                for z in zs:
                    c[z][0] += 1
                    c[z][1] += fl
                    c[z][2] += r['fa'] is not None
        w(f'| {grp} | {arm} | ' + ' | '.join('; '.join(map(str, c[z])) for z in ('reach', 'early', 'under')) + ' |')

# ----------------------------------------------------------------------------------------------------------- R2
w('\n## 7. R2: the switch acts (T2 left and right; toward the steer)\n')
w('| Arm | Mark | Speed `vS` | Turns | k | lean added | stick\'s lean `ask` | lean sent | cap | body\'s lean |')
w('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for arm in ['on'] + ARMS:
    for m in (0.5, 1.0):
        g = defaultdict(list)
        for k, r in ALL[arm].items():
            if k[0] in LR['T2'] and r['P'] is not None:
                x = at(r, r['P'] + m)
                if x:
                    g[0 if x['vS'] < 9 else 1 if x['vS'] < 10 else 2 if x['vS'] < 11 else 3].append((x, r['k']))
        for i, nm in enumerate(('under 9', '9–10', '10–11', '11 and more')):
            q = g[i]
            if q:
                w(f'| {arm} | +{m} | {nm} | {len(q)} | ' + ' | '.join(f(med([fn(x, s) for x, s in q]), n, False) for fn, n in (
                    (lambda x, s: x['mK'], 3), (lambda x, s: s * x['mX'], 1), (lambda x, s: s * x['ask'], 1), (lambda x, s: s * sent(x), 1), (lambda x, s: x['cap'], 1), (lambda x, s: s * x['bank'], 1))) + ' |')
w('\nThe share of the steps from the press to the release on which the cap holds the lean sent:')
for arm in ARMS:
    for T in ('T1', 'T2'):
        n = c = k1 = 0
        for k, r in ALL[arm].items():
            if k[0] in LR[T] and r['P'] is not None:
                for _, x in steps(r, r['P'], r['R']):
                    bd = max(x['cap'], abs(x['ask']))
                    n += 1
                    k1 += x['mK'] > 1
                    c += abs(x['ask'] + x['mX']) > bd and abs(x['mS']) >= bd - 0.5
        w(f'- {arm}, {T}: {c} of {n} ({c / n:.3f}); k over 1 on {k1 / n:.3f} of them')

# -------------------------------------------------------------------------------------------------------- the chain
w('\n## 8. The chain, arm less control (the arm\'s own value), medians over the pairs\n')
FN = [('lean sent, °', lambda x, k: k * sent(x), 1), ("body's lean, °", lambda x, k: k * x['bank'], 1), ("rider's roll moment, N·m", lambda x, k: -k * x['qRid'], 1),
      ("deck's roll, °", lambda x, k: k * x['roll'], 1), ('rail, °', lambda x, k: k * x['rail'], 1), ('yaw rate, °/s', lambda x, k: k * x['yaw'], 1)]
for arm in ARMS:
    for T, L in (('T1', 1.0), ('T2', 2.0)):
        wins = [(0.25 * i, 0.25 * (i + 1)) for i in range(int((L + 1.0) / 0.25))]
        tab = {nm: [] for nm, _, _ in FN}
        tab['heading, °'] = []
        ns = []
        for lo, hi in wins:
            acc = defaultdict(list)
            for k in sorted(CON):
                if k[0] not in LR[T] or CON[k]['P'] is None:
                    continue
                c, x = CON[k], ALL[arm][k]
                if at(c, c['P'] + hi) is None or at(x, x['P'] + hi) is None:
                    continue
                v = []
                for r in (c, x):
                    q = [s for t, s in steps(r, r['P'] + lo, r['P'] + hi - 1 / 120)]
                    v.append([st.median(fn(s, r['k']) for s in q) for _, fn, _ in FN] + [turned(r, hi)])
                for i, nm in enumerate(tab):
                    acc[nm].append((v[1][i] - v[0][i], v[1][i]))
            ns.append(len(acc['heading, °']))
            for nm in tab:
                tab[nm].append(f"{f(med([d for d, _ in acc[nm]]))} ({f(med([o for _, o in acc[nm]]), 1, False)})")
        w(f'\n**{arm}, {T}** (seconds since the press; released at {L:.0f} s; heading at the window\'s end)\n')
        w('| | ' + ' | '.join(f'{a:.2f}–{b:.2f}' for a, b in wins) + ' |')
        w('| --- |' + ' --- |' * len(wins))
        for nm in tab:
            w(f'| {nm} | ' + ' | '.join(tab[nm]) + ' |')
        w('| pairs | ' + ' | '.join(map(str, ns)) + ' |')

# ------------------------------------------------------------------------------------------------------- the files
os.makedirs(OUT, exist_ok=True)
open(f'{OUT}/tables-{TAG}.md', 'w').write('\n'.join(W) + '\n')
json.dump(J, open(f'{OUT}/lines-{TAG}.json', 'w'), indent=1, ensure_ascii=False)
rn = lambda x, n=3: None if x is None else round(x, n)
with open(f'{OUT}/rides-{TAG}.jsonl', 'w') as fh:
    for arm, R in ALL.items():
        for k, r in sorted(R.items()):
            o = {'arm': arm, 'drive': k[0], 'seed': k[1], 'wave': k[2], 'cls': r['cls'], 'fa': r['fa'], 'cause': r['cause'], 'P': r['P'], 'side': r['k']}
            if r['P'] is not None:
                for m in (0.5, 1.0, 1.5):
                    o[f'h{m}'], o[f'c{m}'] = rn(turned(r, m)), rn(turned(r, m, 'crs'))
                o.update(lean1=rn(val(1.0, 'bank')(r)), v15=rn(val(1.5, 'vW', False)(r)), peak=rn(peak(r)), roll1=rn(val(1.0, 'roll')(r)))
                if r['R']:
                    o.update(hR1=rn(turned(r, r['R'] - r['P'] + 1.0)), rollR=rn(roll(r)), vR2=rn(val(2.0, 'vW', False, True)(r)), up2=at(r, r['R'] + 2.0) is not None, vmax=rn(max(x['vW'] for _, x in steps(r, r['P'], r['R']))))
                if 'rev' in k[0]:
                    o['rev15'] = rn(turned(r, 1.5, 'hdg', r['P'] + 1.0, -r['k']))
                o['bankmax'] = rn(max(abs(x['bank']) for _, x in steps(r, r['P'], r['R'] or 8.0)), 1)
            if k[0][0] == 'C':
                o['up'] = [{'t0': e['t0'], 'v0': e['v0'], 'fall': e['fall'], 'climb': e['climb']} for q, e, _ in EP[arm] if q == k]
            fh.write(json.dumps({q: z for q, z in o.items() if z is not None}) + '\n')
print('\n'.join(x for x in W if x.startswith('- **L') or x.startswith('### The lines')))
