"""The stick thrown across, counted on boards that had come round (the coordinator's correction, REVIEW.md; LET-GO.md uses it too).
X is P + 1.0 s, the step the stick changes sides. Only rides up at X whose heading has come 5 deg or more toward the first side since P.
Headings are toward the first side, less the heading at X, so 0 is level with X and + is still the old way.
  back:   the first step, after the heading has gone more than 1 deg past X's, at which it is back at X's or under, by X + 3 s or
          the fall. (Without the 1 deg, boards that wobble back at once count: 19 of normal's 42.)
  gained: the largest heading past X's up to then (to X + 3 s or the fall if it never gets back).
  turns:  from X to the first of three steps in a row whose turn rate is not toward the old side (REGISTRATION.md §5).
usage: python3 -I across.py <runs root> <seeds a-b> <cache>"""
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import STANCES, at, load, wrap


def across(r, least=5.0):
    if r['P'] is None:
        return None
    X = r['P'] + 1.0
    a, b = at(r, r['P']), at(r, X)
    if a is None or b is None or r['k'] * wrap(b['hdg'] - a['hdg']) < least:
        return None
    h = [(t - X, r['k'] * wrap(s['hdg'] - b['hdg'])) for t, s in r['st'].items() if X - 1e-6 <= t <= X + 3.0 + 1e-6]
    one = at(r, X + 1.0)
    top, back = 0.0, None
    for t, v in h:
        top = max(top, v)
        if top > 1 and v <= 0:
            back = t
            break
    y = [(t - X, r['k'] * s['yaw'] <= 0) for t, s in r['st'].items() if X - 1e-6 <= t <= X + 3.0 + 1e-6]
    return {'at X': r['k'] * wrap(b['hdg'] - a['hdg']), 'gained': top, 'back': back,
            'turns': next((y[i][0] for i in range(len(y) - 2) if y[i][1] and y[i + 1][1] and y[i + 2][1]), None),
            'one': None if one is None else r['k'] * wrap(one['hdg'] - b['hdg'])}


if __name__ == '__main__':
    root, (a, b), cache = sys.argv[1], map(int, sys.argv[2].split('-')), sys.argv[3]
    A = load(root, ['T1'], range(a, b + 1), cache)
    print('stance: rides up at X that had come round 5 deg | turns the old way for (s) | goes on by (deg) | back within 3 s | after (s), of those back | 1.0 s after the throw (deg past X, rides up)')
    for s in STANCES:
        v = [across(r) for k, r in A.items() if k[1] == s and k[2] in ('rev', 'revR')]
        v = [x for x in v if x]
        bk = [x['back'] for x in v if x['back'] is not None]
        one = [x['one'] for x in v if x['one'] is not None]
        print(f"{s}: {len(v)} | {st.median(9 if x['turns'] is None else x['turns'] for x in v):.2f} | {st.median(x['gained'] for x in v):.1f} | {len(bk)} | {st.median(bk):.2f} | {st.median(one):.1f} ({len(one)})")
