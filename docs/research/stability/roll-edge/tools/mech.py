"""3.8d: an arm's chain against the reference run, paired by ride (the same seed, wave and script), per deep stance; and
the reference's tall on the same seed, wave and side beside it.

usage: [WINS=1.0,1.25,...] python3 -I mech.py <run dir> <ref run dir>
For each ride the median over a 0.25 s window of standing, attached frames; then the median over the rides up through
the window's end in both runs of (run - ref). Fields toward the steer (g = +1 'left', -1 'right'): the lean sent to the
balance mS (deg; the stick's lean when the switch is off, so the ref reads its own 'ask'), the aim's bank rBank (deg),
the aim's yaw rate rYaw (deg/s), the ankle's rest aRest (deg), the body on its deck ankAng = bank - roll (deg), the
lean inside the felt vertical e = atan(cPA / cH) (deg) and cPA (m), the load lL (N), the rider's roll moment
M = -g * qRid (N*m), the rail (deg), the board's yaw rate (deg/s), the heading since tS 1.0 H (deg).
"""
import math
import os
import statistics as st
import sys

sys.path.insert(0, __file__.rsplit('/', 1)[0])
from load import load_set

D = 180 / math.pi
R = load_set(sys.argv[1])[0]
B = load_set(sys.argv[2])[0]
edges = [float(x) for x in os.environ.get('WINS', '1.0,1.25,1.5,1.75,2.0,2.25,2.5,2.75,3.0').split(',')]
WINS = list(zip(edges[:-1], edges[1:]))


def hdg0(fr):
    a = next((x for x in fr if abs(x['tS'] - 1.0) < 0.009 and 'hdg' in x), None)
    return a['hdg'] if a else None


F = {
    # 3.8e: the lean sent after the edge's cut (edC, toward the steer), when the run has it.
    'mS': lambda x, g, h0: g * (x['mS'] if x.get('mS', 0) != 0 else x['ask']) - x.get('edC', 0),
    'rBank': lambda x, g, h0: g * x['rBank'], 'rYaw': lambda x, g, h0: g * x['rYaw'],
    'aRest': lambda x, g, h0: g * x['aRest'] * D, 'ankAng': lambda x, g, h0: g * (x['bank'] - x['roll']),
    'e': lambda x, g, h0: math.atan2(g * x['cPA'], x['cH']) * D, 'cPA': lambda x, g, h0: g * x['cPA'], 'cH': lambda x, g, h0: x['cH'],
    'lL': lambda x, g, h0: x['lL'], 'M': lambda x, g, h0: -g * x['qRid'], 'bank': lambda x, g, h0: g * x['bank'],
    'rail': lambda x, g, h0: g * x['rail'], 'yawR': lambda x, g, h0: g * x['yaw'],
    'H': lambda x, g, h0: g * (((x['hdg'] - h0 + 180) % 360) - 180),
}


def frames(rides, k):
    return [x for x in rides.get(k, []) if x.get('at') == 1 and x.get('ph') == 'standing']


def wmed(fr, w, g, h0):
    if not fr or fr[-1]['tS'] < w[1] - 1e-9:
        return None
    win = [x for x in fr if w[0] - 1e-9 <= x['tS'] < w[1] - 1e-9 and 'qRid' in x and 'rBank' in x]
    if not win:
        return None
    return {k: st.median(f(x, g, h0) for x in win) for k, f in F.items()}


def fmt(v):
    return '' if v is None else (f'{v:+.3f}' if abs(v) < 2 else f'{v:+.1f}')


print(f'# {os.path.basename(os.path.abspath(sys.argv[1]))} against {os.path.basename(os.path.abspath(sys.argv[2]))}')
for stance in ('compress', 'crouch'):
    print(f'\n## {stance}: run - ref, paired (and the run\'s own value; the ref\'s tall on the same wave and side)\n')
    print('| link | ' + ' | '.join(f'{a}-{b}' for a, b in WINS) + ' |')
    print('| --- |' + ' --- |' * len(WINS))
    rows = {k: [] for k in F}
    ns = []
    for w in WINS:
        diffs = {k: [] for k in F}
        own = {k: [] for k in F}
        tall = {k: [] for k in F}
        for key in R:
            if key[1].split(':')[0] != stance or key[1].split(':')[1] not in ('left', 'right'):
                continue
            g = 1 if key[1].endswith('left') else -1
            fr, fb = frames(R, key), frames(B, key)
            ft = frames(B, (key[0], 'none:' + key[1].split(':')[1], key[2]))
            h0, hb, ht = hdg0(fr), hdg0(fb), hdg0(ft)
            if h0 is None or hb is None:
                continue
            a, b = wmed(fr, w, g, h0), wmed(fb, w, g, hb)
            if a is None or b is None:
                continue
            c = wmed(ft, w, g, ht) if ht is not None else None
            for k in F:
                diffs[k].append(a[k] - b[k])
                own[k].append(a[k])
                if c is not None:
                    tall[k].append(c[k])
        ns.append(len(diffs['M']))
        for k in F:
            rows[k].append((st.median(diffs[k]) if diffs[k] else None, st.median(own[k]) if own[k] else None, st.median(tall[k]) if tall[k] else None))
    for k in F:
        print(f'| {k} | ' + ' | '.join('' if d is None else f'{fmt(d)} ({fmt(o)}; tall {fmt(t)})' for d, o, t in rows[k]) + ' |')
    print('| pairs | ' + ' | '.join(str(n) for n in ns) + ' |')
