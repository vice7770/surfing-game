"""Scores balance settings against today's on the same rides (SEARCH.md section 3). Read only; `rides.py` reads the rides.

usage: score.py <root> <control> <arms, comma, or 'all'> <seeds> [json out]

In balance falls: one fall less, 10 deg more turn on one ride, and 1 m/s more speed on one ride each count 1.
"""
import json, os, statistics as st, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rides

clip = lambda v: max(-1.0, min(1.0, v))


def lost(x):
    """What a fall costs: 1 up to 4 s after the stand, half at 8 s; nothing for a stall or for a fall before the stick."""
    if x.fall is None or x.fall >= 8 or x.cl == 'stall' or x.P is None or x.fall <= x.P / 60:
        return 0.0
    return 1.0 if x.fall <= 4 else 1.0 - 0.5 * (x.fall - 4) / 4


def marks(x):
    """The turn's marks, deg toward the stick that asks them: +1.0 s, +1.5 s and 1 s after the release; or, on a reversal, 1 s after it."""
    if x.grp == 'C' or x.grp == 'S' or x.P is None:
        return []
    if x.sc in ('rev', 'revR'):
        a, b = rides.turned(x, 60), rides.turned(x, 120)
        return [None if a is None or b is None else a - b]
    return [rides.turned(x, 60), rides.turned(x, 90), rides.turned(x, rides.REL[x.grp] + 60)]


def of(A, C):
    """The score's three parts by seed, over the rides both have."""
    S = {}
    for k, c in C.items():
        a = A.get(k)
        if a is None:
            continue
        p = S.setdefault(k[2], [0.0, 0.0, 0.0])
        p[0] += lost(c) - lost(a)
        d = [(u - v) / 10 for u, v in zip(marks(a), marks(c)) if u is not None and v is not None]
        if d:
            p[1] += clip(sum(d) / len(d))
        if a.grp in ('T1', 'T2') and a.P is not None and len(a.v) > a.P + 90 and len(c.v) > c.P + 90:
            p[2] += clip(a.v[a.P + 90] - c.v[c.P + 90])
    return S


def main():
    root, control, arms, seeds = sys.argv[1], sys.argv[2], sys.argv[3], [int(v) for v in sys.argv[4].split(',')]
    arms = sorted(os.listdir(root)) if arms == 'all' else arms.split(',')
    G = ('T1', 'T2', 'C')
    C = rides.load(root, control, seeds, G)
    out = {}
    for a in arms:
        A = rides.load(root, a, seeds, G)
        S = of(A, C)
        tot = {s: sum(p) for s, p in S.items()}
        n = lambda f: sum(f(x) for k, x in A.items() if k in C)
        out[a] = {'score': round(sum(tot.values()), 2), 'falls': round(sum(p[0] for p in S.values()), 2), 'turn': round(sum(p[1] for p in S.values()), 2),
                  'speed': round(sum(p[2] for p in S.values()), 2), 'seeds': [round(tot.get(s, 0), 1) for s in seeds],
                  'runaway': n(rides.runaway), 'balance': n(lambda x: x.cl == 'balance'), 'stall': n(lambda x: x.cl == 'stall'), 'take-off': n(lambda x: x.cl == 'take-off'),
                  'other': n(lambda x: x.cl == 'other'), 'lasting': n(lambda x: x.cl == 'lasting'), 'rides': n(lambda x: True)}
    w = max(map(len, out))
    print(f'{"":{w}} score = falls +turn +speed | by sea | run-aways balance stall take-off other lasting (rides)')
    for a, o in sorted(out.items(), key=lambda p: -p[1]['score']):
        print(f"{a:{w}} {o['score']:+6.1f} = {o['falls']:+5.1f} {o['turn']:+5.1f} {o['speed']:+5.1f} | {' '.join(f'{v:+5.1f}' for v in o['seeds'])} | {o['runaway']:3} {o['balance']:3} {o['stall']:3} {o['take-off']:3} {o['other']:3} {o['lasting']:3} ({o['rides']})")
    if len(sys.argv) > 5:
        json.dump(out, open(sys.argv[5], 'w'), indent=1)


if __name__ == '__main__':
    main()
