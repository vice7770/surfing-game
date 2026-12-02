"""3.8c (Q2): the chain paired by ride. For each deep ride (Compress, the tuck) and tall on the same seed, wave and side,
both attached through the window's end: the per-ride window median of each link, then the median over pairs of
deep - tall. Links (toward the steer): the aim's bank rBank (deg), the ankle's rest aRest (deg, + = the rest set toward
the turn, i.e. the soles' pressure further outward for the same body angle), the body's angle on the deck ankAng (deg),
the lean inside the felt vertical e (deg) and cPA (m), the load lL (N), the rider's roll moment M = -g*qRid (N*m), the
rail (deg), the board's yaw rate (deg/s), the heading change since tS 1.0 (deg).
usage: paired.py <run dir> [deep run dir: the deep rides from another run, the tall from the first]"""
import math, statistics as st, sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from load import load_set
D = 180 / math.pi
R = load_set(sys.argv[1])[0]
RD = load_set(sys.argv[2])[0] if len(sys.argv) > 2 else R
WINS = [(1.0, 1.25), (1.25, 1.5), (1.5, 1.75), (1.75, 2.0), (2.0, 2.25), (2.25, 2.5)]
def hdg0(fr):
    a = next((x for x in fr if abs(x['tS'] - 1.0) < 0.009 and 'hdg' in x), None)
    return a['hdg'] if a else None
F = {
    'rBank': lambda x, g, h0: g * x['rBank'], 'aRest': lambda x, g, h0: g * x['aRest'] * D, 'ankAng': lambda x, g, h0: g * (x['bank'] - x['roll']),
    'e': lambda x, g, h0: math.atan2(g * x['cPA'], x['cH']) * D, 'cPA': lambda x, g, h0: g * x['cPA'], 'cH': lambda x, g, h0: x['cH'], 'lL': lambda x, g, h0: x['lL'],
    'M': lambda x, g, h0: -g * x['qRid'], 'bank': lambda x, g, h0: g * x['bank'], 'rail': lambda x, g, h0: g * x['rail'], 'yawR': lambda x, g, h0: g * x['yaw'],
    'H': lambda x, g, h0: g * (((x['hdg'] - h0 + 180) % 360) - 180),
}
def wmed(fr, w, g, h0):
    if not fr or fr[-1]['tS'] < w[1] - 1e-9: return None
    win = [x for x in fr if w[0] - 1e-9 <= x['tS'] < w[1] - 1e-9 and 'qRid' in x and 'rBank' in x]
    if not win: return None
    return {k: st.median(f(x, g, h0) for x in win) for k, f in F.items()}
def frames(rides, k):
    return [x for x in rides.get(k, []) if x.get('at') == 1 and x.get('ph') == 'standing']
for stance in ('compress', 'crouch'):
    print(f'\n## {stance} - tall, paired (median over pairs; n pairs)\n')
    print('| link | ' + ' | '.join(f'{a}-{b}' for a, b in WINS) + ' |')
    print('| --- |' + ' --- |' * len(WINS))
    rows = {k: [] for k in F}
    ns = []
    for w in WINS:
        diffs = {k: [] for k in F}
        tall_vals = {k: [] for k in F}
        for key in RD:
            if key[1].split(':')[0] != stance or key[1].split(':')[1] not in ('left', 'right'): continue
            g = 1 if key[1].endswith('left') else -1
            tk = (key[0], 'none:' + key[1].split(':')[1], key[2])
            fd, ft = frames(RD, key), frames(R, tk)
            h0d, h0t = hdg0(fd), hdg0(ft)
            if h0d is None or h0t is None: continue
            a, b = wmed(fd, w, g, h0d), wmed(ft, w, g, h0t)
            if a is None or b is None: continue
            for k in F:
                diffs[k].append(a[k] - b[k]); tall_vals[k].append(b[k])
        ns.append(len(diffs['M']))
        for k in F:
            rows[k].append((st.median(diffs[k]) if diffs[k] else None, st.median(tall_vals[k]) if tall_vals[k] else None))
    for k in F:
        print(f'| {k} | ' + ' | '.join('' if d is None else (f'{d:+.3f} (tall {t:.3f})' if abs(t) < 2 else f'{d:+.1f} (tall {t:.1f})') for d, t in rows[k]) + ' |')
    print('| pairs | ' + ' | '.join(str(n) for n in ns) + ' |')
