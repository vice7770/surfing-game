"""Round T: left and right rides paired by wave, and the marks of REGISTRATION.md §2 and §3. Read only."""
import math
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import at, load, wrap  # noqa: E402

G = 9.81
STEP = 1 / 60
# Fields with no side: a pair's value is the mean of its two rides, not half their difference.
PLAIN = {'f.vW', 'f.vG', 'f.res', 'p.N', 'p.Nz', 'p.Lz', 'p.L', 'w.lL', 'w.cH', 'w.le', 'w.lv', 'w.lf', 'w.lLen', 'w.vz', 'o.dep',
         'o.rvsh', 'o.rvpc', 'b.kLimT', 'ts.g', 'ts.lt', 'ts.lp', 'w.grip', 'w.kn'}


def finished(path):
    """A finished file: it exists and its last line is the probe's `done` row (a running job's file is left alone)."""
    if not os.path.exists(path):
        return False
    with open(path, 'rb') as f:
        f.seek(0, 2)
        f.seek(max(0, f.tell() - 400))
        tail = f.read().decode('utf8', 'replace').strip().splitlines()
    return bool(tail) and tail[-1].startswith('{"kind":"done"')


def rides(pattern, seeds, cache):
    """{(seed, script, wave): ride} from <pattern> with {s} the seed."""
    out = {}
    for s in seeds:
        path = pattern.replace('{s}', str(s))
        if not finished(path):
            continue
        for (script, wave), r in load(path, cache).items():
            out[(s, script, wave)] = r
    return out


def pairs(R, left, right, event='P'):
    """[(seed, wave, L, Rr)]: the left and the right ride of one wave, both with the event (the stick, or the reversal)."""
    out = []
    for (s, script, w), a in sorted(R.items()):
        if script != left:
            continue
        b = R.get((s, right, w))
        if b is None or a[event] is None or b[event] is None:
            continue
        out.append((s, w, a, b))
    return out


def raw(r, x, name, event):
    """One ride's value at a step, in the left-positive sense (the roll ledger flipped), or None."""
    if name == 'hdg':
        x0 = at(r, r[event])
        return None if x0 is None else wrap(x['o.hdg'] - x0['o.hdg'])
    if name == 'M':  # the rider's roll moment on the board, toward the left, less a roll hand
        return -(x['w.qRid'] - x.get('ts.qH', 0.0))
    if name == 'yRidNet':  # the rider's yaw residual less a hand
        return x['w.yRid'] - x.get('ts.yH', 0.0)
    if name == 'yWater':  # every water term of the yaw ledger
        return sum(x[f'w.{k}'] for k in ('yB', 'yP', 'yAm', 'yRad', 'yFr', 'yFin', 'yRail', 'yGy', 'yFro', 'ySuc', 'yBed'))
    if name == 'tilt':  # the body's lean over the deck's own normal
        return x['o.bank'] - x['o.roll']
    if name == 'slip':  # the board's sideways speed over its forward speed, deg (+ sliding to its left)
        return math.degrees(math.atan2(x['w.vx'], max(0.1, x['w.vz'])))
    if name == 'pathRate':  # the turn the rail holds, deg/s
        return math.degrees(G * math.tan(math.radians(x['o.rail'])) / max(1.0, x['f.vW']))
    v = x.get(name)
    if v is None:
        return None
    return -v if name.startswith('w.q') else v


def value(L, Rr, t, name, event='P'):
    """The pair's value t s after the event: half the difference (or the mean, for a field with no side)."""
    a, b = at(L, L[event] + t), at(Rr, Rr[event] + t)
    if a is None or b is None:
        return None
    va, vb = raw(L, a, name, event), raw(Rr, b, name, event)
    if va is None or vb is None:
        return None
    return (va + vb) / 2 if name in PLAIN else (va - vb) / 2


def series(L, Rr, name, event='P', t0=0.0, t1=1.2):
    """[(t, value)] at each step from t0 to t1 while both rides stand."""
    out = []
    n0, n1 = round(t0 / STEP), round(t1 / STEP)
    for n in range(n0, n1 + 1):
        v = value(L, Rr, n * STEP, name, event)
        if v is None:
            if n > 0:
                break
            continue
        out.append((n * STEP, v))
    return out


def path(L, Rr, event='P', t1=1.2):
    """[(t, deg)]: the turn the rail holds, summed from the event, and the heading beside it: [(t, held, heading)]."""
    out, acc = [], 0.0
    for t, rate in series(L, Rr, 'pathRate', event, 0.0, t1):
        h = value(L, Rr, t, 'hdg', event)
        out.append((t, acc, h))
        acc += rate * STEP
    return out


def first_at(ser, level):
    """The first time the series is at or past `level` (a straight line between steps), or None."""
    prev = None
    for t, v in ser:
        if v >= level:
            if prev is None or prev[1] >= level or v == prev[1]:
                return t
            return prev[0] + (t - prev[0]) * (level - prev[1]) / (v - prev[1])
        prev = (t, v)
    return None


def last_up(ser, level=0.0, upto=1.0):
    """The last time before `upto` the series crosses `level` upward (it stays at or above it to `upto`), or None."""
    cross = None
    prev = None
    for t, v in ser:
        if t > upto + 1e-9:
            break
        if prev is not None and prev[1] < level <= v:
            cross = prev[0] + (t - prev[0]) * (level - prev[1]) / (v - prev[1])
        prev = (t, v)
    if prev is None or prev[1] < level or prev[0] < upto - 0.05:
        return None
    return 0.0 if cross is None else cross


def deepest(ser, upto=0.6):
    """(the lowest value, its time) up to `upto`."""
    best = None
    for t, v in ser:
        if t > upto + 1e-9:
            break
        if best is None or v < best[0]:
            best = (v, t)
    return best if best is not None else (None, None)


def med(v):
    v = [x for x in v if x is not None]
    return (st.median(v), len(v)) if v else (None, 0)


def fmt(x, n=1):
    return '–' if x is None else f'{x:.{n}f}'
