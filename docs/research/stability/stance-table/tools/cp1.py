"""The stance table, checkpoint 1: the rise from Compress and the turn table (REGISTRATION.md §3 to §7, groups R, T1, T2, and S
for the straight pairs and the way into each stance).
usage: python3 -I cp1.py <runs root> <seeds, 1-5> <cache> <out dir> <tag>
Writes <out dir>/tables-<tag>.md, main-<tag>.json (every number of the main table, for R3) and rides-<tag>.jsonl."""
import json
import math
import os
import sys
from collections import Counter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import CLASSES, STANCES, aim_rise, at, deep, five, load, lowbar, mark, med, pair, peak, q10, rise, steps, summ, turned  # noqa: E402

ROOT, SPAN, CACHE, OUT, TAG = sys.argv[1:6]
a, b = SPAN.split('-')
SEEDS = list(range(int(a), int(b) + 1))
A = load(ROOT, ['R', 'T1', 'T2', 'S'], SEEDS, CACHE)
W, J = [], {}
INF = math.inf
NAMES = {'normal': 'Normal', 'medium': 'Crouch', 'tuck': 'The tuck, for a tube', 'compress': 'Compress', 'snap': 'Snap', 'let go': 'Compress let go'}


def w(*x):
    W.append(' '.join(str(y) for y in x))


def f(x, n=1, sign=False):
    return '–' if x is None else 'not reached' if x == INF else (f'{x:+.{n}f}' if sign else f'{x:.{n}f}')


def put(key, v):
    J[key] = None if v is None else 'inf' if v == INF else round(v, 4) if isinstance(v, float) else v


def own(g, s, fn, drives):
    return [v for v in (fn(r) for k, r in sorted(A.items()) if k[0] == g and k[1] == s and k[2] in drives) if v is not None]


LR = {'left': ('left',), 'right': ('right',), 'both': ('left', 'right')}


def block(title, g, fn, n, unit, key, sides=('left', 'right', 'both'), stances=STANCES, ref=None, label=None):
    """One reading: a row a stance and side: the stance's own rides, then its pairs with normal (or ref)."""
    w(f'\n**{title}** ({unit})\n')
    w('| Stance | Side | Own rides, median | Pairs | Stance / normal | Paired difference | Higher | 95 % |')
    w('| --- | --- | --- | --- | --- | --- | --- | --- |')
    for s in stances:
        for sd in sides:
            o = own(g, s, fn, LR[sd])
            put(f'{key}|{s}|{sd}|own', med(o))
            put(f'{key}|{s}|{sd}|n', len(o))
            if s == 'normal' and ref is None:
                w(f'| Normal | {sd} | {f(med(o), n)} ({len(o)}) | | | | | |')
                continue
            q = summ(pair(A, (g, s), ref or (g, 'normal'), fn, LR[sd]))
            put(f'{key}|{s}|{sd}|pairs', q['n'])
            put(f'{key}|{s}|{sd}|diff', q['diff'] if q['n'] and q['diff'] == q['diff'] else None)
            w(f"| {NAMES[s]} | {sd} | {f(med(o), n)} ({len(o)}) | {q['n']} | {f(q['x'], n)} / {f(q['ref'], n)} | {f(q['diff'], n, True)} | {q['more']} of {q['n']} | {f(q['lo'], n, True)} to {f(q['hi'], n, True)} |")


# ---------------------------------------------------------------------------------------------------- the falls
w(f'# The stance table, checkpoint 1: seeds {SPAN}\n')
w('## 1. The falls by class (take-off / stall / balance / other / lasting)\n')
GD = [('T1', 'left'), ('T1', 'right'), ('T1', 'rev'), ('T1', 'revR'), ('T2', 'left'), ('T2', 'right'), ('S', 'straight')]
w('| Drive | Stands | ' + ' | '.join(NAMES[s] for s in STANCES) + ' |')
w('| --- | --- |' + ' --- |' * 5)
for g, d in GD:
    row = []
    for s in STANCES:
        c = Counter(r['cls'] for k, r in A.items() if k[:3] == (g, s, d))
        row.append(' / '.join(str(c[x]) for x in CLASSES))
        for x in CLASSES:
            put(f'falls|{g} {d}|{s}|{x}', c[x])
    w(f"| {g} {d} | {sum(k[:3] == (g, 'normal', d) for k in A)} | " + ' | '.join(row) + ' |')
w('\nBalance falls, where: from the press to tS 2.0 / into the turn after tS 2.0 / within 2 s after the release / later')
w('(the first by any cause; T1 and T2 share it; a balance-class fall for the rest)\n')
w('| Drives | ' + ' | '.join(NAMES[s] for s in STANCES) + ' |')
w('| --- |' + ' --- |' * 5)
for lab, g, ds in (('T1 left, right', 'T1', ('left', 'right')), ('T2 left, right', 'T2', ('left', 'right')), ('T1 rev, revR', 'T1', ('rev', 'revR'))):
    row = []
    for s in STANCES:
        R = [r for k, r in A.items() if k[0] == g and k[1] == s and k[2] in ds and r['P'] is not None and r['fa'] is not None]
        early = sum(r['P'] <= r['fa'] < 2.0 for r in R)
        B = [r for r in R if r['cls'] == 'balance']
        x = (early, sum(r['fa'] <= r['R'] for r in B), sum(r['R'] < r['fa'] <= r['R'] + 2 for r in B), sum(r['fa'] > r['R'] + 2 for r in B))
        for nme, v in zip(('early', 'in', 'after', 'late'), x):
            put(f'where|{lab}|{s}|{nme}', v)
        row.append(' / '.join(map(str, x)))
    w(f'| {lab} | ' + ' | '.join(row) + ' |')
w('\nBy ride against normal: lost / saved / 0.25 s or more sooner / later (of the rides where both stand)\n')
w('| Drive | ' + ' | '.join(NAMES[s] for s in STANCES[1:]) + ' |')
w('| --- |' + ' --- |' * 4)
for g, d in GD:
    row = []
    for s in STANCES[1:]:
        c = Counter()
        for k, r in A.items():
            q = A.get((g, 'normal', d, *k[3:]))
            if k[:3] != (g, s, d) or q is None:
                continue
            c['n'] += 1
            if q['fa'] is None and r['fa'] is not None:
                c['lost'] += 1
            elif q['fa'] is not None and r['fa'] is None:
                c['saved'] += 1
            elif q['fa'] is not None:
                c['sooner'] += r['fa'] - q['fa'] <= -0.25 + 1e-6
                c['later'] += r['fa'] - q['fa'] >= 0.25 - 1e-6
        row.append(f"{c['lost']} / {c['saved']} / {c['sooner']} / {c['later']}")
    w(f'| {g} {d} | ' + ' | '.join(row) + ' |')

# ------------------------------------------------------------------------------------------------- the run-aways
w('\n## 2. The run-aways: leans that reach 45° 0.4 s or more before a fall\n')
w('| Drives | Stance | Deep leans (rides) | Back under 30° | Fell first | Still over at 8 s |')
w('| --- | --- | --- | --- | --- | --- |')
for lab, g, ds in (('T1 left, right', 'T1', ('left', 'right')), ('T2 left, right', 'T2', ('left', 'right')), ('T1 rev, revR', 'T1', ('rev', 'revR'))):
    for s in STANCES:
        e = [(k, x) for k, r in A.items() if k[0] == g and k[1] == s and k[2] in ds for x in deep(r)]
        c = Counter(x[1] for _, x in e)
        n = len({k for k, _ in e})
        for nme, v in (('leans', len(e)), ('rides', n), ('back', c['back']), ('fell', c['fell']), ('over', c['over'])):
            put(f'deep|{lab}|{s}|{nme}', v)
        w(f"| {lab} | {NAMES[s]} | {len(e)} ({n}) | {c['back']} | {c['fell']} | {c['over']} |")

# ------------------------------------------------------------------------------------------------------ the turn
w('\n## 3. The turn (degrees toward the stick since the press, the world frame)\n')
w('Rides still up at each mark, left and right together (of the stands up at the press):\n')
w('| Stance | At the press | T2 + 0.4 | + 0.6 | + 1.0 | + 1.5 | T1 + 1.5 | T1, 2 s after the release | T2, 2 s after |')
w('| --- |' + ' --- |' * 8)
for s in STANCES:
    P2 = [r for k, r in A.items() if k[0] == 'T2' and k[1] == s and r['P'] is not None]
    P1 = [r for k, r in A.items() if k[0] == 'T1' and k[1] == s and k[2] in ('left', 'right') and r['P'] is not None]
    v = [len(P2)] + [sum(at(r, r['P'] + x) is not None for r in P2) for x in (0.4, 0.6, 1.0, 1.5)]
    v += [sum(at(r, r['P'] + 1.5) is not None for r in P1), sum(at(r, r['R'] + 2) is not None for r in P1), sum(at(r, r['R'] + 2) is not None for r in P2)]
    for nme, x in zip(('press', 't2_04', 't2_06', 't2_10', 't2_15', 't1_15', 't1_r2', 't2_r2'), v):
        put(f'up|{s}|{nme}', x)
    w(f'| {NAMES[s]} | ' + ' | '.join(map(str, v)) + ' |')
H = lambda x, fld='hdg': (lambda r: turned(r, x, fld) if r['P'] is not None else None)
for x in (0.4, 0.6, 1.0):
    block(f'The board\'s heading at +{x} s, stick held (T2)', 'T2', H(x), 1, 'deg', f'hdg T2 +{x}')
block('The board\'s heading at +1.5 s, stick still held (T2)', 'T2', H(1.5), 1, 'deg', 'hdg T2 +1.5')
block('The board\'s heading at +1.5 s, stick off since +1.0 (T1)', 'T1', H(1.5), 1, 'deg', 'hdg T1 +1.5')
block('The path at +1.0 s (T2)', 'T2', H(1.0, 'crs'), 1, 'deg', 'crs T2 +1.0')
block('The time to turn 5° (T2)', 'T2', five, 2, 's', 'five T2')
block('The peak turn rate, the press to +1.5 s (T2)', 'T2', peak, 1, 'deg/s', 'peak T2')
block('The peak turn rate, the press to +1.5 s (T1)', 'T1', peak, 1, 'deg/s', 'peak T1')
for fld, nme in (('bank', 'The body\'s lean'), ('roll', 'The deck\'s roll'), ('rail', 'The rail')):
    block(f'{nme} at +1.0 s (T2)', 'T2', mark(1.0, fld), 1, 'deg', f'{fld} T2 +1.0')

# ------------------------------------------------------------------------------------------------- thrown across
w('\n## 4. The stick thrown across at 1 s (T1 rev and revR; X is the step the stick changes sides)\n')


def old_way(r):
    if r['P'] is None or at(r, r['P'] + 1.0) is None:
        return None
    X = r['P'] + 1.0
    s = steps(r, X, X + 3)
    return next((s[i][0] - X for i in range(len(s) - 2) if all(r['k'] * s[i + j][1]['yaw'] <= 0 for j in range(3))), INF)


def back_at(r):
    o = old_way(r)
    if o is None or o == INF:
        return o
    X = r['P'] + 1.0
    h = at(r, X)['hdg']
    return next((t - X for t, x in steps(r, X + o, X + 3) if t > X + o + 1e-9 and r['k'] * ((x['hdg'] - h + 180) % 360 - 180) <= 0), INF)


def past(r):
    if old_way(r) is None:
        return None
    X = r['P'] + 1.0
    h = at(r, X)['hdg']
    return max(r['k'] * ((x['hdg'] - h + 180) % 360 - 180) for _, x in steps(r, X, X + min(old_way(r), 3)))


LR = {'rev': ('rev',), 'revR': ('revR',), 'both': ('rev', 'revR')}
for t, fn, n, u, key in (('It goes on turning the old way for', old_way, 2, 's from X', 'old way'), ('Back at the heading it had at X after', back_at, 2, 's from X', 'back'),
                         ('The heading gained past X before it turns', past, 1, 'deg', 'past X')):
    block(t, 'T1', fn, n, u, key, ('rev', 'revR', 'both'))
w('\nRides up at X / of them, that turn back at all / that get back to the heading, before a fall or X + 3 s:\n')
for s in STANCES:
    o, q = own('T1', s, old_way, LR['both']), own('T1', s, back_at, LR['both'])
    put(f'thrown|{s}|up', len(o)); put(f'thrown|{s}|turns', sum(x < INF for x in o)); put(f'thrown|{s}|gets back', sum(x < INF for x in q))
    w(f'- {NAMES[s]}: {len(o)} / {sum(x < INF for x in o)} / {sum(x < INF for x in q)}')
LR = {'left': ('left',), 'right': ('right',), 'both': ('left', 'right')}

# ----------------------------------------------------------------------------------------------- speed and the bar
w('\n## 5. The speed through the water, and the bar\n')
for g in ('T1', 'T2'):
    block(f'The speed through the water at the press ({g})', g, mark(0, 'vW', False), 2, 'm/s', f'vW {g} P', ('both',))
    block(f'The speed through the water at +1.5 s ({g})', g, mark(1.5, 'vW', False), 2, 'm/s', f'vW {g} +1.5', ('both',))
    block(f'The speed through the water 2 s after the release ({g})', g, mark(2.0, 'vW', False, True), 2, 'm/s', f'vW {g} R+2', ('both',))
    block(f'The lowest bar, the press to +1.5 s ({g})', g, lambda r: None if lowbar(r) is None else lowbar(r)[0], 2, '0 to 1', f'bar {g}', ('both',))
w('\nThe part that sets that lowest bar (rides):\n')
for g in ('T1', 'T2'):
    for s in STANCES:
        c = Counter(lowbar(r)[1] for k, r in A.items() if k[0] == g and k[1] == s and k[2] in ('left', 'right') and lowbar(r) is not None)
        for x, v in c.items():
            put(f'lim {g}|{s}|{x}', v)
        w(f"- {g} {NAMES[s]}: " + ', '.join(f'{x} {v}' for x, v in c.most_common()))

# ------------------------------------------------------------------------------------------------ into each stance
w('\n## 6. Into each stance from tS 0.2 (straight ride), and the depth held\n')
w('| Stance | Rides | Input | Target (m) | Depth held, tS 1 to 3 s (m) | To 90 % of the target (s): median, 10th to 90th | Height of the body over the feet, tS 1 to 3 s (m) |')
w('| --- | --- | --- | --- | --- | --- | --- |')


for s in STANCES:
    R = [r for k, r in sorted(A.items()) if k[:3] == ('S', s, 'straight') and at(r, 3.0) is not None]
    sc = sorted({x['sc'] for r in R for t, x in r['st'].items() if r['I'] is not None and t >= r['I'] or r['I'] is None})
    tgt = med([at(r, 0.7)['hd'] for r in R if at(r, 0.7)])
    dep = med([med([-x['le'] for _, x in steps(r, 1, 3)]) for r in R])
    cH = med([med([x['cH'] for _, x in steps(r, 1, 3)]) for r in R])
    t90 = [next((t - r['I'] for t, x in steps(r, r['I'], r['I'] + 3) if -x['le'] >= 0.9 * at(r, r['I'] + 0.5)['hd']), INF) for r in R if r['I'] is not None]
    for nme, v in (('rides', len(R)), ('target', tgt), ('depth', dep), ('height', cH), ('t90', med(t90))):
        put(f'into|{s}|{nme}', v)
    w(f"| {NAMES[s]} | {len(R)} | {', '.join(map(str, sc))} | {f(tgt, 4)} | {f(dep, 3)} | {f(med(t90), 2)}, {f(q10(t90, .1), 2)} to {f(q10(t90, .9), 2)} | {f(cH, 3)} |")

# --------------------------------------------------------------------------------------------------------- the rise
w('\n## 7. The rise: Compress let go at tS 1.0\n')


ROWS = (('half', 'Half way up (s)', 2), ('tall', 'Tall: 90 % of the way up (s)', 2), ('top', 'The top (s)', 2), ('topH', 'The leg there over the riding stance (m)', 3), ('set', 'Settled (s)', 2),
        ('aim up', 'The legs\' aim back at the riding stance (s)', 2), ('aim settled', 'The aim settled from its 4 cm over (s)', 2),
        ('lv', 'Fastest rise (m/s)', 2), ('load max', 'Largest leg force (body weights)', 2), ('load min', 'Least leg force (body weights)', 2))
w('| From the moment it is let go | ' + ' | '.join(('Straight', 'Stick left at once', 'Stick right at once')) + ' |')
w('| --- | --- | --- | --- |')
RS = {d: [rise(r) for k, r in sorted(A.items()) if k[:3] == ('R', 'let go', d) and r['L'] is not None] for d in ('straight', 'left', 'right')}
w('| Rides up when it is let go | ' + ' | '.join(str(len(RS[d])) for d in RS) + ' |')
for key, lab, n in ROWS:
    c = []
    for d in RS:
        v = [o[key] for o in RS[d] if key in o]
        put(f'rise|{d}|{key}', med(v)); put(f'rise|{d}|{key}|n', len(v))
        c.append(f'{f(med(v), n)} ({f(q10(v, .1), n)} to {f(q10(v, .9), n)}; {len(v)})')
    w(f'| {lab} | ' + ' | '.join(c) + ' |')
w('\n*Median (10th to 90th percentile; rides).*')

w('\n**The limit on the rise** (amendment 3): the rides whose legs\' aim rises faster than 0.65 m/s in the second after\n')
w('| Rides | Of | 90 % up, by the aim (s) | 90 % up, by the leg (s) | Least leg force (body weights) | Fall within 2 s | The same waves, Compress held: fall in those 2 s | Which |')
w('| --- | --- | --- | --- | --- | --- | --- | --- |')
for d in ('straight', 'left', 'right', 'all'):
    for lost in (False, True):
        X = [(k, aim_rise(r)) for k, r in sorted(A.items()) if k[0] == 'R' and d in (k[2], 'all') and r['L'] is not None]
        Y = [(k, o) for k, o in X if o['lost'] == lost]
        held = [A.get(('S' if k[2] == 'straight' else 'T1', 'compress', *k[2:])) for k, _ in Y]
        v = (len(Y), med([o['aim 90'] for _, o in Y]), med([o['leg 90'] for _, o in Y]), med([o['force'] for _, o in Y]), sum(o['falls'] for _, o in Y), sum(h is not None and h['fa'] is not None and h['fa'] <= 3.0 for h in held))
        for nme, x in zip(('n', 'aim 90', 'leg 90', 'force', 'falls', 'held falls'), v):
            put(f"limit|{d}|{'lost' if lost else 'held'}|{nme}", x)
        w(f"| {d}, {'faster than 0.65 m/s' if lost else 'held to the limit'} | {v[0]} of {len(X)} | {f(v[1], 2)} | {f(v[2], 2)} | {f(v[3], 2)} | {v[4]} | {v[5]} | {', '.join(f's{k[3]} w{k[4]}' for k, _ in Y) if lost and d != 'all' else ''} |")

w('\n**The falls** on seeds 1 to 3 (take-off / stall / balance / other / lasting), and the falls within 2 s of letting go\n')
w('| Drive | Compress let go | Within 2 s | Compress held | In the same 2 s | Normal | In the same 2 s |')
w('| --- | --- | --- | --- | --- | --- | --- |')
RK = {d: sorted(k[3:] for k in A if k[:3] == ('R', 'let go', d)) for d in RS}
for d in RS:
    g = 'S' if d == 'straight' else 'T1'
    cells = []
    for key in (('R', 'let go'), (g, 'compress'), (g, 'normal')):
        R = [A[(*key, d, *x)] for x in RK[d] if (*key, d, *x) in A]
        c = Counter(r['cls'] for r in R)
        soon = sum(r['fa'] is not None and 1.0 <= r['fa'] <= 3.0 for r in R)
        for x in CLASSES:
            put(f'rise falls|{d}|{key[1]}|{x}', c[x])
        put(f'rise falls|{d}|{key[1]}|2 s', soon)
        cells += [' / '.join(str(c[x]) for x in CLASSES), str(soon)]
    w(f'| {d} | ' + ' | '.join(cells) + ' |')

w('\n**The speed through the water after letting go, against the same waves** (m/s, paired medians)\n')
w('| Drive | Against | + 0.25 s | + 0.5 | + 1.0 | + 1.5 | + 2.0 | + 3.0 |')
w('| --- | --- |' + ' --- |' * 6)
for d in RS:
    g = 'S' if d == 'straight' else 'T1'
    for s in ('compress', 'normal'):
        c = []
        for x in (0.25, 0.5, 1.0, 1.5, 2.0, 3.0):
            q = summ(pair(A, ('R', 'let go', d), (g, s, d), lambda r: (lambda z: None if z is None else z['vW'])(at(r, 1.0 + x))))
            put(f'rise vW|{d}|{s}|+{x}', q['diff']); put(f'rise vW|{d}|{s}|+{x}|n', q['n'])
            c.append(f"{f(q['diff'], 2, True)} ({q['more']} of {q['n']})")
        w(f"| {d} | {NAMES[s]}{' held' if s == 'compress' else ''} | " + ' | '.join(c) + ' |')

w('\n**The turn with the stick going over as Compress is let go** (T1\'s marks: the stick is on until + 1.0 s)\n')
w('| Reading | Side | Let go, own rides | Against Compress held: pairs, difference | Against normal: pairs, difference |')
w('| --- | --- | --- | --- | --- |')
for lab, key, fn, n in ([(f'Heading at +{x} s (deg)', f'hdg +{x}', H(x), 1) for x in (0.4, 0.6, 1.0, 1.5)] + [('Path at +1.0 s (deg)', 'crs +1.0', H(1.0, 'crs'), 1), ('Time to turn 5° (s)', 'five', five, 2),
                        ('Peak turn rate to +1.5 s (deg/s)', 'peak', peak, 1), ('Body\'s lean at +1.0 s (deg)', 'bank +1.0', mark(1.0, 'bank'), 1), ('Deck\'s roll at +1.0 s (deg)', 'roll +1.0', mark(1.0, 'roll'), 1)]):
    for sd in ('left', 'right', 'both'):
        o = own('R', 'let go', fn, LR[sd])
        put(f'rise turn|{key}|{sd}|own', med(o)); put(f'rise turn|{key}|{sd}|n', len(o))
        c = []
        for s in ('compress', 'normal'):
            q = summ(pair(A, ('R', 'let go'), ('T1', s), fn, LR[sd]))
            put(f'rise turn|{key}|{sd}|{s}', q['diff'] if q['n'] and q['diff'] == q['diff'] else None); put(f'rise turn|{key}|{sd}|{s}|n', q['n'])
            c.append(f"{q['n']}: {f(q['x'], n)} / {f(q['ref'], n)}, {f(q['diff'], n, True)} ({q['more']} higher; {f(q['lo'], n, True)} to {f(q['hi'], n, True)})")
        w(f'| {lab} | {sd} | {f(med(o), n)} ({len(o)}) | ' + ' | '.join(c) + ' |')

os.makedirs(OUT, exist_ok=True)
open(f'{OUT}/tables-{TAG}.md', 'w').write('\n'.join(W) + '\n')
json.dump(J, open(f'{OUT}/main-{TAG}.json', 'w'), indent=0)
g1 = lambda x, n=2: None if x is None or x == INF else round(x, n)
with open(f'{OUT}/rides-{TAG}.jsonl', 'w') as out:
    for k, r in sorted(A.items()):
        d = {'g': k[0], 'stance': k[1], 'drive': k[2], 'seed': k[3], 'wave': k[4], 'fell': r['fa'], 'cls': r['cls'], 'P': r['P']}
        if r['P'] is not None:
            for x in (0.4, 0.6, 1.0, 1.5):
                d[f'h{x}'] = g1(turned(r, x), 1)
            d.update(crs1=g1(turned(r, 1.0, 'crs'), 1), five=g1(five(r)), peak=g1(peak(r), 1), bank1=g1(mark(1.0, 'bank')(r), 1), roll1=g1(mark(1.0, 'roll')(r), 1), rail1=g1(mark(1.0, 'rail')(r), 1),
                     vP=g1(mark(0, 'vW', False)(r)), v15=g1(mark(1.5, 'vW', False)(r)), vR2=g1(mark(2.0, 'vW', False, True)(r)), bar=None if lowbar(r) is None else [round(lowbar(r)[0], 2), lowbar(r)[1]])
            if k[2] in ('rev', 'revR'):
                d.update(old=g1(old_way(r)), back=g1(back_at(r)), past=g1(past(r), 1))
            d['deep'] = [[round(x[0], 2), x[1]] for x in deep(r)]
        if k[0] == 'R' and r['L'] is not None:
            d['rise'] = {a: g1(v, 3) for a, v in rise(r).items()}
        out.write(json.dumps(d) + '\n')
print(len(A), 'rides;', len(J), 'numbers')
