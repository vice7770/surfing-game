"""3.8c (Q2): the lean's chain link by link, per stance and side, over the steer.

usage: chain.py <run dir> [fields]
Input: the probe's merged frames (load.py: f, o, w rows on tS). Canyon Big seeds 1-3, the 36 full-stick turns per stance.
Every value is signed toward the steer (g = +1 'left', the board's +x; -1 'right'), except depths, heights, loads, speeds
and the margin. Units: angles deg (rad fields converted), moments N*m (the roll ledger's q*: N*m about the board's long
axis, + lifts the +x rail, so -g*q is the moment putting the inside rail down), lengths m.
For each ride the median over a 0.25 s window, then the median over the rides still attached at the window's end.
Side: 'left' = heel side for the regular stance (it faces the -x rail), 'right' = toe side.
"""
import math
import statistics as st
import sys

sys.path.insert(0, __file__.rsplit('/', 1)[0])
from load import load_set  # noqa: E402

D = 180 / math.pi
WINS = [(0.75, 1.0), (1.0, 1.25), (1.25, 1.5), (1.5, 1.75), (1.75, 2.0), (2.0, 2.25), (2.25, 2.5)]


def g_of(script):
    return 1 if script.endswith(':left') else -1 if script.endswith(':right') else 0


# name -> (getter(frame, g))
def F(name, f):
    return (name, f)


FIELDS = [
    F('rBank', lambda x, g: g * x['rBank']),
    F('ask', lambda x, g: g * x['ask']),
    F('uA', lambda x, g: -g * x['uA'] * D),  # the ankle rest commanded, rider's sign, toward the steer (delta = -uA)
    F('aRest', lambda x, g: g * x['aRest'] * D),  # the achieved (lagged, clamped) rest
    F('aSat', lambda x, g: x['aSat']),
    F('uT', lambda x, g: -g * x['uT']),  # twist command toward the steer (model sign flipped)
    F('bank', lambda x, g: g * x['bank']),
    F('roll', lambda x, g: g * x['roll']),
    F('rail', lambda x, g: g * x['rail']),
    F('ankAng', lambda x, g: g * (x['bank'] - x['roll'])),  # theta - phi, deg
    F('aT', lambda x, g: g * x['aT']),  # ankle torque, N*m (+: pushes the body back out, holds an over-lean)
    F('tilt', lambda x, g: g * x['cTA'] * D),  # the felt vertical's tilt toward the steer in the deck frame
    F('cOA', lambda x, g: g * x['cOA']),  # CoM across the deck from the feet's middle
    F('cPA', lambda x, g: g * x['cPA']),  # CoM across the felt vertical (inside +)
    F('cSA', lambda x, g: g * x['cSA']),
    F('cA', lambda x, g: g * x['cA']),  # capture point
    F('cH', lambda x, g: x['cH']),
    F('yd', lambda x, g: x['yd']),
    F('knees', lambda x, g: x.get('w.kn', 0)),
    F('lL', lambda x, g: x['lL']),
    F('qRid', lambda x, g: -g * x['qRid']),
    F('qP', lambda x, g: -g * x['qP']),
    F('qB', lambda x, g: -g * x['qB']),
    F('qAm', lambda x, g: -g * x['qAm']),
    F('qRad', lambda x, g: -g * x['qRad']),
    F('qFin', lambda x, g: -g * x['qFin']),
    F('qRail', lambda x, g: -g * x['qRail']),
    F('qTot', lambda x, g: -g * x['qTot']),
    F('yawR', lambda x, g: g * x['yaw']),  # board's world yaw rate deg/s
    F('vW', lambda x, g: x['vW']),
    F('swT', lambda x, g: g * x.get('w.swT', x.get('swT', 0))),
    F('sw', lambda x, g: g * x.get('w.sw', 0) * D),
    F('twA', lambda x, g: g * x.get('w.twA', 0) * D),
    F('res', lambda x, g: x.get('res')),
]


def table(run, stances=('none', 'compress', 'crouch'), sides=('left', 'right', 'both'), names=None):
    rides, _, _ = load_set(run)
    names = names or [n for n, _ in FIELDS]
    get = dict(FIELDS)
    out = {}
    for stance in stances:
        for side in sides:
            keys = [k for k in rides if k[1].split(':')[0] == stance and (k[1].split(':')[1] == side if side != 'both' else k[1].split(':')[1] in ('left', 'right'))]
            res = {}
            for w in WINS:
                per = {n: [] for n in names}
                n_up = 0
                for k in keys:
                    fr = [x for x in rides[k] if x.get('at') == 1 and x.get('ph') == 'standing' and 'rBank' in x and 'qRid' in x]
                    if not fr or fr[-1]['tS'] < w[1] - 1e-9:
                        continue
                    win = [x for x in fr if w[0] - 1e-9 <= x['tS'] < w[1] - 1e-9]
                    if not win:
                        continue
                    n_up += 1
                    g = g_of(k[1])
                    for n in names:
                        vals = []
                        for x in win:
                            try:
                                v = get[n](x, g)
                            except (KeyError, TypeError):
                                v = None
                            if v is not None:
                                vals.append(v)
                        if vals:
                            per[n].append(st.median(vals))
                res[w] = ({n: (st.median(v) if v else None) for n, v in per.items()}, n_up)
            out[(stance, side)] = res
    return out


if __name__ == '__main__':
    run = sys.argv[1]
    names = sys.argv[2].split(',') if len(sys.argv) > 2 else None
    T = table(run, names=names)
    names = names or [n for n, _ in FIELDS]
    for (stance, side), res in T.items():
        print(f'\n## {stance} {side}')
        print('| field | ' + ' | '.join(f'{a:.2f}-{b:.2f} (n {res[(a, b)][1]})' for a, b in WINS) + ' |')
        print('| --- |' + ' --- |' * len(WINS))
        for n in names:
            cells = []
            for w in WINS:
                v = res[w][0].get(n)
                cells.append('' if v is None else (f'{v:.3f}' if abs(v) < 2 else f'{v:.1f}'))
            print(f'| {n} | ' + ' | '.join(cells) + ' |')
