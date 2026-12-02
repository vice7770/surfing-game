"""3.8h A: the speed's timeline from the steer's start, by the fate after the release.

usage: REL=3.0 python3 -I timeline.py <run dir>

Turns up at the release (tall, Compress, Crouch; left and right). Groups: slowing (vS < 4 after REL before the fall),
keeping (vS >= 6 on every frame REL..REL+1.5), neither; deep and tall. Medians at tS 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5,
4.0, 4.5 of vS (m/s), the heading change toward the steer since tS 1.0 (deg), the board's roll toward the steer (deg).
"""
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rows import load_run, side_of, stance_of, standing  # noqa: E402

REL = float(os.environ.get('REL', 3.0))
TS = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5]


def near(s, t, tol=0.009):
    c = [fr for fr in s if abs(fr['tS'] - t) <= tol]
    return min(c, key=lambda fr: abs(fr['tS'] - t)) if c else None


def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else float('nan')


def main(run):
    rides, labels, _ = load_run(run)
    groups = {}
    for key, frames in rides.items():
        stc, side = stance_of(key), side_of(key)
        if side == 0 or stc not in ('none', 'compress', 'crouch'):
            continue
        lab = labels.get(key)
        if not lab or not lab['stood'] or (lab['fell'] and lab['fellAt'] <= REL):
            continue
        s = standing(frames)
        h1 = near(s, 1.0)
        if near(s, REL) is None or h1 is None:
            continue
        fell = lab['fellAt'] if lab['fell'] else 99
        slowing = any(fr['tS'] > REL and fr['vS'] < 4 for fr in s if fr['tS'] < fell)
        keeping = all(fr['vS'] >= 6 for fr in s if REL <= fr['tS'] <= REL + 1.5)
        g = ('slowing' if slowing else 'keeping' if keeping else 'neither') + (' tall' if stc == 'none' else ' deep')
        row = {}
        for t in TS:
            fr = near(s, t)
            row[t] = None if fr is None else (fr['vS'], side * ((((fr['hdg'] - h1['hdg']) + 180) % 360) - 180), side * fr['roll'])
        groups.setdefault(g, []).append(row)
    for g in sorted(groups):
        rs = groups[g]
        print(f'  {g:13s} n {len(rs):2d} | tS ' + ' '.join(f'{t:>13.1f}' for t in TS))
        for i, nm in ((0, 'vS'), (1, 'H'), (2, 'roll')):
            print(f'  {"":13s}      | {nm:4s}' + ' '.join(f'{med([r[t][i] for r in rs if r[t]]):9.1f} ({sum(1 for r in rs if r[t]):2d})' for t in TS))


if __name__ == '__main__':
    for run in sys.argv[1:]:
        print(f'== {os.path.basename(run)} REL {REL}')
        main(run)
