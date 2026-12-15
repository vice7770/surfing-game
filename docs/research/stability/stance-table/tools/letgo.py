"""The let-go test's reading (LET-GO.md §5): lines A, B, C and the legs D.
usage: python3 -I letgo.py <runs root> <seeds, comma-separated> <cache> <out main.json> > <tables>"""
import json
import os
import sys
from collections import Counter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import CLASSES, INF, at, load, lowbar, med, pair, q10, steps, summ, turned, wrap  # noqa: E402

root, seeds, cache, out = sys.argv[1], [int(x) for x in sys.argv[2].split(',')], sys.argv[3], sys.argv[4]
A = load(root, ['L'], seeds, cache)
M = {}
TURN, CROSS = ('left', 'right'), ('rev', 'revR')
SIDES = {'left': ('left',), 'right': ('right',), 'both': TURN}
w = print
w(f'# The let-go test, seeds {", ".join(map(str, seeds))}\n')
stood = {a: [r for k, r in A.items() if k[1] == a] for a in ('r2', 'l2', 'tall', 'crouch', 'both', 'xm1', 'x0', 'x1', 'x2')}


def verdict(only, ref, waves):
    n = only - ref
    if n >= 5 and only >= 3 * ref and waves >= 4:
        return 'costs falls'
    return 'no cost shown' if n <= 2 else 'not settled'


def count(tag, arm, ref, drives, up, end):
    """Pairs up at `up`(ride) in both; a fall counts by `end`(ride)."""
    c, waves, which = Counter(), set(), []
    for k in sorted(A):
        if k[1] != arm or k[2] not in drives:
            continue
        q = ('L', ref, *k[2:])
        if q not in A:
            continue
        r, b = A[k], A[q]
        if r['P'] is None or b['P'] is None or at(r, up(r)) is None or at(b, up(b)) is None:
            continue
        f, g = (x['fa'] is not None and x['fa'] <= end(x) + 1e-6 for x in (r, b))
        c[(f, g)] += 1
        if f and not g:
            waves.add(k[3:])
            which.append(f"{k[2]} s{k[3]} w{k[4]} {r['fa']:.2f} {r['cls']}")
    o = {'pairs': sum(c.values()), 'only': c[(True, False)], 'ref': c[(False, True)], 'both': c[(True, True)], 'neither': c[(False, False)], 'waves': len(waves)}
    for x, v in o.items():
        M[f'{tag}|{arm}|{ref}|{"+".join(drives)}|{x}'] = v
    return o, which


w('## A. Into the turn: falls by 2 s after the press\n')
w('| Arm | Against | Side | Pairs | Only the arm falls (waves) | Only the other | Both | Neither | Line |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
lists = []
for arm, ref in (('tall', 'r2'), ('crouch', 'r2'), ('crouch', 'l2'), ('tall', 'crouch'), ('l2', 'r2')):
    for side, drives in SIDES.items():
        o, which = count('A', arm, ref, drives, lambda r: r['P'], lambda r: r['P'] + 2)
        line = verdict(o['only'], o['ref'], o['waves']) if side == 'both' else ''
        if side == 'both':
            M[f'A|{arm}|{ref}|verdict'] = line
            lists.append(f'- `{arm}` falls, `{ref}` does not: {"; ".join(which) or "none"}')
        w(f"| {arm} | {ref} | {side} | {o['pairs']} | {o['only']} ({o['waves']}) | {o['ref']} | {o['both']} | {o['neither']} | {line} |")
w('\n' + '\n'.join(lists))
w('\n**The whole 8 s** (take-off / stall / balance / other / lasting)\n\n| Arm | Stands | Left | Right |\n| --- | --- | --- | --- |')
for arm in ('r2', 'l2', 'tall', 'crouch'):
    cell = []
    for d in TURN:
        c = Counter(r['cls'] for k, r in A.items() if k[1] == arm and k[2] == d)
        cell.append(' / '.join(str(c[x]) for x in CLASSES))
        for x in CLASSES:
            M[f'cls|{arm}|{d}|{x}'] = c[x]
    w(f"| {arm} | {sum(1 for k in A if k[1] == arm and k[2] in TURN)} | {cell[0]} | {cell[1]} |")

w('\n## B. The heading since the press (deg)\n\n| Arm | Against | Side | At | Pairs | Arm / the other | Paired difference | Higher | 95 % |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |')


def row(tag, p, lead):
    s = summ(p)
    for x in ('n', 'x', 'ref', 'diff', 'more', 'lo', 'hi'):
        M[f'{tag}|{x}'] = s[x]
    if s['n']:
        iv = '–' if s['lo'] is None else f"{s['lo']:+.1f} to {s['hi']:+.1f}"
        w(f"| {lead} | {s['n']} | {s['x']:.1f} / {s['ref']:.1f} | {s['diff']:+.1f} | {s['more']} of {s['n']} | {iv} |")
    return s


for arm, ref in (('tall', 'r2'), ('crouch', 'r2'), ('tall', 'l2'), ('crouch', 'l2'), ('l2', 'r2')):
    for x in (1.0, 1.5):
        for side, drives in SIDES.items():
            row(f'B|{arm}|{ref}|{side}|{x}', pair(A, ('L', arm), ('L', ref), lambda r: turned(r, x), drives), f'{arm} | {ref} | {side} | +{x} s')

w('\n## C. The crossing: against R2 held\n')


def past(r, x):
    """The heading x s after X less X's, toward the old side."""
    X = r['P'] + 1.0
    a, b = at(r, X), at(r, X + x)
    return None if a is None or b is None else r['k'] * wrap(b['hdg'] - a['hdg'])


def came(r):
    return None if r['P'] is None or at(r, r['P'] + 1.0) is None else turned(r, 1.0)


w('| Arm | Side | At | Pairs | Arm / R2 held, deg past the heading at the crossing | Paired difference | Higher | 95 % |\n| --- | --- | --- | --- | --- | --- | --- | --- |')
CS = {'rev': ('rev',), 'revR': ('revR',), 'both': CROSS}
for arm in ('xm1', 'x0', 'x1', 'x2'):
    for x in (0.5, 1.0):
        for side, drives in CS.items():
            p = []
            for k in sorted(A):
                if k[1] != arm or k[2] not in drives:
                    continue
                q = ('L', 'both', *k[2:])
                if q not in A or (came(A[q]) or 0) < 5 or came(A[k]) is None:
                    continue
                a, b = past(A[k], x), past(A[q], x)
                if a is not None and b is not None:
                    p.append((k[3:], a, b))
            s = row(f'C|{arm}|{side}|{x}', p, f'{arm} | {side} | +{x} s')
            if side == 'both' and x == 1.0:
                v = 'no pairs' if s['lo'] is None else 'as quick' if s['hi'] <= 5 else 'the slow way' if s['lo'] >= 5 else 'not settled'
                M[f'C|{arm}|verdict'] = v
                w(f'| {arm} | | | | **{v}** | | | |')
w('\n| Arm | Pairs | Only the arm falls (waves) | Only R2 held | Both | Neither | Line | Which |\n| --- | --- | --- | --- | --- | --- | --- | --- |')
for arm in ('xm1', 'x0', 'x1', 'x2'):
    o, which = count('Cf', arm, 'both', CROSS, lambda r: r['P'] + 0.9, lambda r: r['P'] + 3)
    v = M[f'Cf|{arm}|verdict'] = verdict(o['only'], o['ref'], o['waves'])
    w(f"| {arm} | {o['pairs']} | {o['only']} ({o['waves']}) | {o['ref']} | {o['both']} | {o['neither']} | {v} | {'; '.join(which)} |")
w('\n**The whole 8 s at the crossing** (take-off / stall / balance / other / lasting)\n\n| Arm | Left first | Right first |\n| --- | --- | --- |')
for arm in ('xm1', 'x0', 'x1', 'x2', 'both'):
    cell = []
    for d in CROSS:
        c = Counter(r['cls'] for k, r in A.items() if k[1] == arm and k[2] == d)
        cell.append(' / '.join(str(c[x]) for x in CLASSES))
        for x in CLASSES:
            M[f'cls|{arm}|{d}|{x}'] = c[x]
    w(f'| {arm} | {cell[0]} | {cell[1]} |')

w('\n## D. The legs from the release, and the lowest bar\n\n| Arm | Rides | Within 10 % of the way (s) | Fastest rise (m/s) | Least leg force in 0.5 s (body weights), median and 10th | Lowest bar, P to +1.5 s |\n| --- | --- | --- | --- | --- | --- |')
for arm, to in (('tall', 0.0), ('crouch', 0.195)):
    V = [r for k, r in sorted(A.items()) if k[1] == arm and k[2] in TURN and r['P'] is not None and r['L'] is not None]
    t = [next((u - r['L'] for u, x in steps(r, r['L'], r['L'] + 3) if -x['le'] <= to + 0.1 * (-r['st'][r['L']]['le'] - to)), INF) for r in V]
    hard = [r for r in V if at(r, r['L'] + 0.5)]
    up = [max(x['lv'] for _, x in steps(r, r['L'], r['L'] + 0.5)) for r in hard]
    f = [min(x['lf'] / x['bw'] for _, x in steps(r, r['L'], r['L'] + 0.5)) for r in hard]
    b = [lowbar(r)[0] for r in V if lowbar(r)]
    w(f'| {arm} | {len(V)} | {med(t):.2f} | {med(up):.2f} | {med(f):.2f}, {q10(f, 0.1):.2f} | {med(b):.2f} ({len(b)}) |')
for arm in ('r2', 'l2'):
    b = [lowbar(r)[0] for r in stood[arm] if r['P'] is not None and lowbar(r)]
    w(f'| {arm} | | | | | {med(b):.2f} ({len(b)}) |')
json.dump({k: round(v, 4) if isinstance(v, float) else v for k, v in M.items()}, open(out, 'w'), indent=0)
