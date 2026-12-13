"""3.9u phase 1: the rows of a probe run, ride by ride, and the energy budget of board and rider per step.

A run's folder holds `<variant>/big_s<seed>.jsonl` (this folder's `turn-probe.ts`). A ride is (seed, wave, script).
Each standing step joins the probe's rows of that step: `f` (speeds, stick, reserve), `o` (heading, rail, bank, ask),
`b` (the wave frame before the step; after it the velocities, the water at the board and the step's mean water forces by
part), `p` (the loads and the trim, with PITCH=on) and the drives' own `s` and `c` rows.

The budget (the ground frame; the pair is the board, 2.54 kg, and the rider's centre of mass, 73 kg):
  dK   the change of 1/2 mb vb^2 + 1/2 mr vr^2 over the step, J;
  grav gravity's work, -g (mb vb_y + mr vr_y) dt at the step's middle velocities (+ when the pair descends);
  for each water part F on the board (the step's mean, world N), at the board's middle velocity vb and the water's middle
  velocity w at the board (the `b` row's sample at the board's centre):
    thr  F . (vb - w) dt: the work through the water (a drag's loss);
    wav  F . w dt: the moving water's work on the board, split into `rise` (F_y w_y) and `flow` (F_x w_x + F_z w_z);
  body the water on the rider's body (legs, parts and hands, the step's means) at the rider's middle velocity;
  res  dK - grav - sum(thr + wav) - body: the pair's internal work (the rider's joints, the board's spin) and the
       sampling error.
  slide: of the parts' thr, the share along the board's own left axis, sum (F . l)((vb - w) . l) dt.
Each is divided by M V dt (V the pair's centre-of-mass speed at the step's middle) to read as m/s^2 of speed.
"""
import glob
import json
import math
import os

G = 9.81
PARTS = ['Fb', 'Fp', 'Fam', 'Frad', 'Ffr', 'Fbed', 'Ffin', 'Frl', 'Ffro', 'Fsuc']
BODY = ['Fleg', 'Fbod', 'Fhd']
KINDS = ('f', 'o', 'b', 'p', 's', 'c')
DEG = 180 / math.pi


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def sub(a, b):
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]


def mid(a, b):
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]


def cross(a, b):
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]


def wrap(a):
    return math.atan2(math.sin(a), math.cos(a))


def load(root, variant, seeds=(1, 2, 3, 4, 5), scripts=None):
    """{(seed, wave, script): {'steps': {n: {kind: row}}, 'summary': row, 'sd': row}} for the variant's files."""
    rides = {}
    for s in seeds:
        path = f'{root}/{variant}/big_s{s}.jsonl'
        if not os.path.exists(path):
            continue
        for line in open(path):
            if not line.startswith('{"kind":"'):
                continue
            kind = line[9:line.index('"', 9)]
            if kind not in KINDS and kind not in ('summary', 'sd'):
                continue
            d = json.loads(line)
            sc = d.get('script')
            if scripts is not None and sc not in scripts:
                continue
            key = (s, d.get('wave'), sc)
            R = rides.setdefault(key, {'steps': {}, 'summary': None, 'sd': None})
            if kind == 'summary':
                R['summary'] = d
            elif kind == 'sd':
                R['sd'] = d
            else:
                tS = d.get('tS')
                if tS is None:
                    continue
                R['steps'].setdefault(round(tS * 60), {})[kind] = d
    return rides


def frames(ride):
    """The ride's standing steps in order, each the joined rows with the derived fields."""
    out = []
    for n in sorted(ride['steps']):
        st = ride['steps'][n]
        f, b = st.get('f'), st.get('b')
        if not f or not b or f.get('ph') != 'standing' or f.get('at') != 1:
            continue
        o, p = st.get('o') or {}, st.get('p') or {}
        fr = {'n': n, 'tS': n / 60, 'f': f, 'b': b, 'o': o, 'p': p, 's': st.get('s'), 'c': st.get('c')}
        bf, bu = b['bf'], b['bu']
        left = cross(bu, bf)
        fr['left'] = left
        u = sub(b['vb'], b['w'])
        fr['u'] = u
        travel = math.atan2(b['dX'], b['dZ'])
        fr['theta'] = wrap(math.atan2(bf[0], bf[2]) - travel) * DEG          # the nose from the wave's travel, deg
        fr['course'] = wrap(math.atan2(b['vb'][0], b['vb'][2]) - travel) * DEG  # the ground track from the wave's travel
        fr['slip'] = math.atan2(dot(u, left), dot(u, bf)) * DEG               # the board's slide through the water
        fr['slope'] = math.atan(math.hypot(b['sl'][0], b['sl'][1])) * DEG
        out.append(fr)
    return out


def budget(frs):
    """Per step between consecutive standing frames: the energy terms as m/s^2 of the pair's speed, keyed by the later frame's n."""
    out = {}
    for a, c in zip(frs, frs[1:]):
        if c['n'] - a['n'] != 1:
            continue
        dt = 1 / 60
        b0, b1 = a['b'], c['b']
        mb, mr = b1['mb'], b1['mr']
        M = mb + mr
        vb, vr, w = mid(b0['vb'], b1['vb']), mid(b0['vr'], b1['vr']), mid(b0['w'], b1['w'])
        V = [(mb * vb[i] + mr * vr[i]) / M for i in range(3)]
        Vn = math.sqrt(dot(V, V))
        if Vn < 0.5:
            continue
        k = 1 / (M * Vn)  # W -> m/s^2
        K0 = 0.5 * mb * dot(b0['vb'], b0['vb']) + 0.5 * mr * dot(b0['vr'], b0['vr'])
        K1 = 0.5 * mb * dot(b1['vb'], b1['vb']) + 0.5 * mr * dot(b1['vr'], b1['vr'])
        t = {'dK': (K1 - K0) / dt * k, 'grav': -G * (mb * vb[1] + mr * vr[1]) * k}
        u = sub(vb, w)
        left = c['left']
        tot = 0
        slide = 0
        rise = 0
        flow = 0
        for p in PARTS:
            F = b1[p]
            thr = dot(F, u)
            t[p] = thr * k
            rise += F[1] * w[1]
            flow += F[0] * w[0] + F[2] * w[2]
            slide += dot(F, left) * dot(u, left)
            tot += dot(F, vb)
        body = 0
        for p in BODY:
            body += dot(b1[p], vr)
        t['rise'] = rise * k
        t['flow'] = flow * k
        t['slide'] = slide * k
        t['body'] = body * k
        t['res'] = t['dK'] - t['grav'] - tot * k - t['body']
        t['V'] = Vn
        # the load on the hull against the weight (the water's force on the board along the board's up, over M g)
        Fsum = [sum(b1[p][i] for p in PARTS) for i in range(3)]
        t['n'] = dot(Fsum, c['b']['bu']) / (M * G)
        t['D'] = -sum(t[p] for p in PARTS) - t['body']  # the drag through the water, m/s^2
        out[c['n']] = t
    return out


TERMS = ['dK', 'grav', 'rise', 'flow', 'Fp', 'Fb', 'Fam', 'Frad', 'Ffr', 'Ffin', 'Frl', 'Fbed', 'Ffro', 'Fsuc', 'body', 'res', 'slide']


def window_mean(bud, n0, n1):
    """The mean of each term over the steps n0 < n <= n1 (None if under half of them are there)."""
    sel = [bud[n] for n in range(n0 + 1, n1 + 1) if n in bud]
    if len(sel) < max(1, (n1 - n0) // 2):
        return None
    return {k: sum(x[k] for x in sel) / len(sel) for k in TERMS + ['V', 'n', 'D']}


def med(xs):
    xs = sorted(x for x in xs if x is not None and not (isinstance(x, float) and math.isnan(x)))
    if not xs:
        return float('nan')
    m = len(xs) // 2
    return xs[m] if len(xs) % 2 else (xs[m - 1] + xs[m]) / 2


def q(xs, p):
    xs = sorted(x for x in xs if x is not None and not (isinstance(x, float) and math.isnan(x)))
    if not xs:
        return float('nan')
    i = p * (len(xs) - 1)
    lo = int(math.floor(i))
    hi = min(lo + 1, len(xs) - 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def mean(xs):
    xs = [x for x in xs if x is not None and not (isinstance(x, float) and math.isnan(x))]
    return sum(xs) / len(xs) if xs else float('nan')


def fell_at(ride):
    """Seconds from the stand to the fall, or None (stood to the hold); and the cause."""
    s = ride.get('summary')
    if not s:
        return None, None
    return s.get('fellAfterStand'), s.get('cause')


def stood(ride):
    s = ride.get('summary')
    return bool(s and s.get('stand') is not None)
