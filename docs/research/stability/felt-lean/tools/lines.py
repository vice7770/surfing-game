"""The felt-lean round: every line of REGISTRATION.md section 7 for every arm, then the readings beside them that decide nothing.

usage: FL1=<session scratch>/fl1 python3 tools/lines.py <seeds: 1 | 1-5> [arm ...] [--json <file>]
Every difference is the arm less the control on the same ride (drive, wave, seed), in the same sea.
"""
import json, os, sys
from collections import Counter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rides import CLASSES, DRIVES, NAN, SETS, deep_leans, fall_class, load, median, run_away

args = [a for a in sys.argv[1:]]
save = args.pop(args.index('--json') + 1) if '--json' in args else None
args = [a for a in args if a != '--json']
lo, _, hi = args[0].partition('-')
SEEDS = list(range(int(lo), int(hi or lo) + 1))
ARMS = args[1:] or ['F1', 'F2', 'P', 'E', 'P0']
MARGIN = 0.25          # s: "sooner", the stability report's rule
BINS = [(0, 8.25, 'under 8.25'), (8.25, 8.75, '8.25 to 8.75 (x 0.32 on paper at 30 deg)'), (8.75, 9.25, '8.75 to 9.25'),
        (9.25, 9.75, '9.25 to 9.75 (x 0.33 at 35 deg)'), (9.75, 11.25, '9.75 to 11.25'), (11.25, 99, '11.25 and more (x 0.41, x 0.20, unstable)')]

control = {d: load('on', d, SEEDS) for d in SETS}
KEYS = {d: sorted(control[d]) for d in SETS}
total = sum(map(len, KEYS.values()))
print(f'Seeds {SEEDS[0]} to {SEEDS[-1]}: {total} rides stood in the control ({", ".join(f"{d} {len(KEYS[d])}" for d in SETS)}).\n')
report = {'seeds': SEEDS, 'arms': {}}


def toward(r, k, since, side):
    return side * r.heading(k, since)


def paired(D, kinds, drives, f):
    """f(arm's ride, control's ride) over the rides of these drives; None is left out."""
    out = []
    for d in kinds:
        for key in KEYS[d]:
            if key[1] in drives and key in D[d]:
                v = f(D[d][key], control[d][key])
                if v is not None and v == v:
                    out.append(v)
    return out


def turn_marks(r):
    """The marks of line 3 of one T1 or T2 ride: {name: value}, only the marks it stands at."""
    k0 = r.press()
    if k0 is None:
        return {}
    side = 1 if r.at('st', k0) > 0 else -1
    out = {}
    if r.has(k0 + 60):
        out['h1.0'] = toward(r, k0 + 60, k0, side)
    if r.has(k0 + 90):
        out['h1.5'] = toward(r, k0 + 90, k0, side)
        out['v1.5'] = r.at('vW', k0 + 90)
    kz = r.release()
    if kz is not None and r.has(kz + 60):
        out['hrel'] = toward(r, kz + 60, k0, side)
        out['peak'] = max(side * r.at('yaw', k) for k in range(k0, kz + 61))
    return out


def first_up(r):
    """The tS at which the heading has come 30 deg up from its value on the first step of the climb's first turn up."""
    ks = next((k for k in range(r.last + 1) if r.at('lb', k) == r.at('lb', k)), None)
    if ks is None:
        return None
    th0 = r.at('th', ks)
    k = next((k for k in range(ks, r.last + 1) if r.at('th', k) - th0 >= 30), None)
    return None if k is None else k / 60


def pair_curve(D, kind, seed, wave, names, start, n):
    """Half the difference of a wave's two rides (names = the one whose stick is + at the mark, the other), the heading since
    `start` (a Ride method), steps 0 to n; None unless both stand through it."""
    a, b = (D[kind].get((seed, name, wave)) for name in names)
    if a is None or b is None:
        return None
    ka, kb = getattr(a, start)(), getattr(b, start)()
    if ka is None or kb is None or not (a.has(ka + n) and b.has(kb + n)):
        return None
    return [(a.heading(ka + i, ka) - b.heading(kb + i, kb)) / 2 for i in range(n + 1)]


def first_at(curve, level):
    """s, the first time at a level, a straight line between steps."""
    for i in range(1, len(curve)):
        if curve[i] >= level:
            return (i - 1 + (level - curve[i - 1]) / (curve[i] - curve[i - 1])) / 60 if curve[i - 1] < level else (i - 1) / 60
    return None


def reach(D, kind, seed, wave, names, level, most=120):
    """The pair's first time at a level toward the stick, both rides standing until then."""
    a, b = (D[kind].get((seed, name, wave)) for name in names)
    if a is None or b is None or a.press() is None or b.press() is None:
        return None
    n = min(most, a.last - a.press(), b.last - b.press())
    c = pair_curve(D, kind, seed, wave, names, 'press', n)
    return None if c is None else first_at(c, level)


def verdict(ok):
    return 'passes' if ok else 'FAILS'


WAVES = {d: sorted({(s, w) for s, _, w in KEYS[d]}) for d in SETS}

base_runs = {}
for d in ('T2', 'C'):
    for key in KEYS[d]:
        got = run_away(control[d][key])
        if got:
            base_runs[(d, key)] = got
n_base = sum(v >= 8 for _, _, v in base_runs.values())
print(f'The control: {n_base} run-aways at 8 m/s or more (T2 {sum(k[0] == "T2" and v[2] >= 8 for k, v in base_runs.items())}, the climbs {sum(k[0] == "C" and v[2] >= 8 for k, v in base_runs.items())}); '
      f'{len(base_runs) - n_base} more with the last crossing under 8 m/s')
good = {}
for d in ('T2', 'C'):
    for key in KEYS[d]:
        for i, l in enumerate(deep_leans(control[d][key])):
            if not l['fell']:
                good[(d, key, i)] = l
print(f'The control: {len(good)} deep leans that come back on T2 and the climbs, {sum(l["fell"] for d in ("T2", "C") for key in KEYS[d] for l in deep_leans(control[d][key]))} that fell first')
print(f'The control\'s classes over the eight drives: ' + ', '.join(f'{c} {sum(fall_class(r) == c for d in SETS for r in control[d].values())}' for c in CLASSES) + '\n')

for arm in ARMS:
    D = {d: load(arm, d, SEEDS) for d in SETS}
    out = report['arms'][arm] = {}
    lost = [(d, key) for d in SETS for key in KEYS[d] if key not in D[d]] + [(d, key) for d in SETS for key in D[d] if key not in control[d]]
    print(f'=== {arm} ===' + (f'  NOT THE SAME RIDES: {lost}' if lost else ''))

    # 1
    runs = {(d, key): got for d in ('T2', 'C') for key in KEYS[d] if key in D[d] for got in [run_away(D[d][key])] if got}
    fast = {k for k, v in runs.items() if v[2] >= 8}
    was = {k for k, v in base_runs.items() if v[2] >= 8}
    ok = len(fast) <= n_base / 2
    out['1'] = {'n': len(fast), 'control': n_base, 'T2': sum(k[0] == 'T2' for k in fast), 'C': sum(k[0] == 'C' for k in fast), 'slow': len(runs) - len(fast), 'new': len(fast - was), 'ok': ok}
    print(f'1 run-aways: {len(fast)} of {n_base} (T2 {out["1"]["T2"]}, climbs {out["1"]["C"]}); new ones {len(fast - was)}, gone {len(was - fast)}; {len(runs) - len(fast)} more under 8 m/s -> {verdict(ok)}')

    # 2
    ok2, notes, put_off, sums = True, [], [], Counter()
    table = []
    for d, name in DRIVES:
        a, c, p = Counter(), Counter(), 0
        for key in KEYS[d]:
            if key[1] != name or key not in D[d]:
                continue
            ca, cc = fall_class(D[d][key]), fall_class(control[d][key])
            a[ca] += 1; c[cc] += 1; sums['arm ' + ca] += 1; sums['control ' + cc] += 1
            if ca == 'stall' and cc in ('take-off', 'balance', 'other') and control[d][key].fell < D[d][key].fell:
                p += 1; put_off.append((d, key))
        for k in CLASSES:
            n = a[k] - (p if k == 'stall' else 0)
            if (k == 'lasting' and n < c[k] - 1) or (k != 'lasting' and n > c[k] + 1):
                ok2 = False; notes.append(f'{d} {name}: {k} {c[k]} -> {n}' + (f' ({p} postponed left out)' if k == 'stall' and p else ''))
        table.append((f'{d} {name}', c, a, p))
    if sums['arm balance'] > sums['control balance']:
        ok2 = False; notes.append(f'balance over all eight {sums["control balance"]} -> {sums["arm balance"]}')
    out['2'] = {'ok': ok2, 'notes': notes, 'postponed': [f'{d} s{k[0]} {k[1]} wave {k[2]}' for d, k in put_off],
                'sums': {c: [sums['control ' + c], sums['arm ' + c]] for c in CLASSES}, 'table': {t[0]: [[t[1][c] for c in CLASSES], [t[2][c] for c in CLASSES], t[3]] for t in table}}
    print(f'2 falls: ' + ', '.join(f'{c} {sums["control " + c]} -> {sums["arm " + c]}' for c in CLASSES) + f'; postponed {len(put_off)} -> {verdict(ok2)}' + (': ' + '; '.join(notes) if notes else ''))
    for name, c, a, p in table:
        print(f'     {name:9s} ' + '  '.join(f'{k} {c[k]}>{a[k]}' for k in CLASSES) + (f'  ({p} postponed)' if p else ''))

    # 3
    ok3, parts = True, []
    LIMIT = {'h1.0': -1, 'h1.5': -1, 'hrel': -1, 'v1.5': -0.10, 'peak': -3}
    out['3'] = {}
    for kind in ('T1', 'T2'):
        marks = paired(D, (kind,), ('left', 'right'), lambda a, c: (lambda m, n: {x: m[x] - n[x] for x in m if x in n})(turn_marks(a), turn_marks(c)) or None)
        row = {}
        for x, limit in LIMIT.items():
            v = [m[x] for m in marks if x in m]
            row[x] = [len(v), median(v), sum(q > 0 for q in v)]
            if v and median(v) < limit:
                ok3 = False; parts.append(f'{kind} {x} {median(v):+.2f}')
        out['3'][kind] = row
        print(f'3 {kind}: ' + ', '.join(f'{x} {row[x][1]:+.2f} ({row[x][0]}, {row[x][2]} up)' for x in LIMIT))
    ups = paired(D, ('C',), ('climb', 'climb1'), lambda a, c: (lambda x, y: x - y if x is not None and y is not None else None)(first_up(a), first_up(c)))
    out['3']['C'] = [len(ups), median(ups)]
    if ups and median(ups) > 0.05:
        ok3 = False; parts.append(f'climbs {median(ups):+.3f} s')
    out['3']['ok'] = ok3
    print(f'  climbs\' first turn up: {median(ups):+.3f} s ({len(ups)}; {sum(u < 0 for u in ups)} sooner, {sum(u > 0 for u in ups)} later) -> {verdict(ok3)}' + (': ' + '; '.join(parts) if parts else ''))

    # 4
    fell, turned, half = [], [], []
    for (d, key, i), l in good.items():
        a, c = D[d].get(key), control[d][key]
        if a is None:
            continue
        own = [q for q in deep_leans(a) if q['side'] == l['side'] and l['z'] - 30 <= q['k45'] <= l['back'] and q['fell']]
        if a.end <= l['back'] + 12 or own:
            fell.append((d, key, round(l['z'] / 60, 2), round(a.end / 60, 2)))
        for at, into in ((60, turned), (30, half)):
            k = l['z'] + at
            if a.has(k) and c.has(k):
                into.append(l['side'] * ((a.at('hdg', k) - c.at('hdg', k) + 180) % 360 - 180))
    ok4 = len(fell) <= 1 and not (turned and median(turned) < -1)
    out['4'] = {'n': len(good), 'fell': len(fell), 'heading': [len(turned), median(turned)], 'half': [len(half), median(half)], 'ok': ok4}
    print(f'4 good leans: {len(fell)} of {len(good)} fall; heading at z + 1.0 s {median(turned):+.2f} ({len(turned)}), at z + 0.5 s {median(half):+.2f} ({len(half)}) -> {verdict(ok4)}' + (f': {fell}' if fell else ''))

    # 5, 6, quicker
    pairs = {}
    for what, kind, names, start, n in (('swing', 'T1', ('left', 'right'), 'press', 36), ('back', 'T1', ('revR', 'rev'), 'turn_of_stick', 60),
                                        ('T1', 'T1', ('left', 'right'), 'press', 90), ('T2', 'T2', ('left', 'right'), 'press', 90)):
        for s, w in WAVES[kind]:
            a, c = (pair_curve(X, kind, s, w, names, start, n) for X in (D, control))
            if a is not None and c is not None:
                pairs.setdefault(what, []).append((a, c, (s, w)))
    swing = [-min(a) + min(c) for a, c, _ in pairs.get('swing', [])]
    ok5 = not (median(swing) > 0.5)
    out['5'] = {'n': len(swing), 'deeper': median(swing), 'control': median([-min(c) for _, c, _ in pairs.get('swing', [])]), 'ok': ok5}
    print(f'5 the wrong-way swing: {median(swing):+.2f} deg deeper ({len(swing)} pairs; the control\'s {out["5"]["control"]:.2f}) -> {verdict(ok5)}')
    # the old way is the side the stick left: `revR` goes to the left at the reversal, so the pair's heading falls first
    when = lambda c: min(range(len(c)), key=lambda i: (c[i], i)) / 60
    back = [when(a) - when(c) for a, c, _ in pairs.get('back', [])]
    ok6 = not (median(back) > 0.03)
    out['6'] = {'n': len(back), 'later': median(back), 'control': median([when(c) for _, c, _ in pairs.get('back', [])]), 'ok': ok6}
    print(f'6 the stick thrown across: the board starts back {median(back):+.3f} s later ({len(back)} pairs; the control\'s {out["6"]["control"]:.2f} s) -> {verdict(ok6)}')
    quick = {}
    for kind in ('T1', 'T2'):
        t5 = [(x, y) for s, w in WAVES[kind] for x, y in [[reach(X, kind, s, w, ('left', 'right'), 5) for X in (D, control)]] if x is not None and y is not None]
        gain = [y - x for x, y in t5]
        more = [a[90] - c[90] for a, c, _ in pairs.get(kind, [])]
        quick[kind] = {'n': len(gain), 'sooner': sum(g >= 0.07 - 1e-9 for g in gain), 'median': median(gain), 'control': median([y for _, y in t5]), 'more': [len(more), median(more)]}
    q = quick['T1']
    okq = (q['n'] > 0 and q['sooner'] >= 2 * q['n'] / 3) or q['more'][1] >= 3
    out['quick'] = {**quick, 'ok': okq}
    print(f'quicker: T1 5 deg {q["median"]:+.3f} s sooner (control at {q["control"]:.2f} s), 0.07 s or more on {q["sooner"]} of {q["n"]} pairs; heading at +1.5 s {q["more"][1]:+.2f} ({q["more"][0]} pairs) -> {verdict(okq)};'
          f' T2 {quick["T2"]["median"]:+.3f} s, {quick["T2"]["sooner"]} of {quick["T2"]["n"]}, {quick["T2"]["more"][1]:+.2f}')
    rest = ok2 and ok3 and ok4 and ok5 and ok6
    print(f'   so far: steadier (1 to 6) {verdict(ok and rest)}; quicker (2 to 6 and the last) {verdict(okq and rest)}')

    # beside
    moves = Counter()
    sooner, later = [], 0
    for d in SETS:
        for key in KEYS[d]:
            a, c = D[d].get(key), control[d][key]
            if a is None:
                continue
            if fall_class(a) != fall_class(c):
                moves[f'{fall_class(c)} > {fall_class(a)}'] += 1
            gap = (8 if a.fell is None else a.fell) - (8 if c.fell is None else c.fell)
            if gap <= -MARGIN + 1e-9:
                sooner.append((d, key, round(gap, 2), fall_class(c), fall_class(a)))
            later += gap >= MARGIN - 1e-9
    out['beside'] = {'moves': dict(moves), 'sooner': len(sooner), 'later': later, 'soonerList': [f'{d} s{k[0]} {k[1]} wave {k[2]} {g:+.2f} s, {x} > {y}' for d, k, g, x, y in sooner]}
    print(f'beside: {len(sooner)} rides fall {MARGIN} s or more sooner, {later} later; moves between classes: {dict(moves)}')
    by_drive = Counter(f'{d} {k[1]}' for d, k, *_ in sooner)
    print(f'        sooner, by drive: {dict(by_drive)}')
    early = {}
    for kind in ('T1', 'T2'):
        for name in ('bank', 'roll', 'hdg'):
            for t in (24, 36, 48, 60):
                def diff(a, c, name=name, t=t):
                    ka, kc = a.press(), c.press()
                    if ka is None or kc is None or not (a.has(ka + t) and c.has(kc + t)):
                        return None
                    side = 1 if a.at('st', ka) > 0 else -1
                    return side * (a.heading(ka + t, ka) - c.heading(kc + t, kc) if name == 'hdg' else a.at(name, ka + t) - c.at(name, kc + t))
                v = paired(D, (kind,), ('left', 'right'), diff)
                early[f'{kind} {name} {t / 60:.1f}'] = median(v)
    out['early'] = early
    print('        the first second, arm less control toward the stick (T1; lean, deck, heading at +0.4, 0.6, 0.8, 1.0 s): ' + '; '.join(f'{name} ' + ' '.join(f'{early[f"T1 {name} {t:.1f}"]:+.1f}' for t in (0.4, 0.6, 0.8, 1.0)) for name in ('bank', 'roll', 'hdg')))
    print('        deep leans on T2 and the climbs by the speed through the water at the crossing (came back / fell first), the control | the arm:')
    speed = {}
    for which, X in (('control', control), ('arm', D)):
        for d in ('T2', 'C'):
            for key, r in X[d].items():
                for l in deep_leans(r):
                    v = r.at('vW', l['z']) if l['z'] is not None else NAN
                    b = next((label for x, y, label in BINS if x <= v < y), 'no crossing')
                    speed.setdefault(b, Counter())[f'{which} {"fell" if l["fell"] else "back"}'] += 1
    for b in [x[2] for x in BINS] + ['no crossing']:
        if b in speed:
            c = speed[b]
            print(f'          {b:44s} {c["control back"]:3d} / {c["control fell"]:<3d} | {c["arm back"]:3d} / {c["arm fell"]}')
    out['bySpeed'] = {b: dict(c) for b, c in speed.items()}
    print()

if save:
    with open(save, 'w') as fh:
        json.dump(report, fh, indent=1, sort_keys=True)
