"""The stance table: the bench rows as compact rides (REGISTRATION.md §2 to §4). Read only; a pickle a file goes in <cache>.
A ride is keyed (group, stance, drive, seed, wave): group R, T1, T2, C, S, I, H, P; stance normal, medium, tuck, compress, snap,
or `let go` (release0)."""
import json
import math
import os
import pickle
import random
import statistics as st
from collections import defaultdict

STANCES = ['normal', 'medium', 'compress', 'tuck', 'snap']  # Vicente's three, then the tuck and Snap; `medium` is Vicente's Crouch
CLASSES = ['take-off', 'stall', 'balance', 'other', 'lasting']
GROUPS = ['R', 'T1', 'T2', 'C', 'S', 'I', 'H', 'P']
F = ('st', 'sc', 'tr', 'vW', 'vG', 'yaw', 'crs', 'res', 'lim')
O = ('hdg', 'roll', 'rail', 'bank', 'ask')
W = ('hd', 'le', 'lr', 'lv', 'lf', 'cH')
HEADS = tuple(f'{{"kind":"{k}",' for k in ('f', 'o', 'w', 'b', 's', 'c', 'x', 'k', 'summary'))


def name(script):
    p = script.split(':')
    if p[0] in ('way', 'lg'):  # `lg:<arm>:<drive>`: the let-go test (LET-GO.md), group L
        return p[1], p[2]
    if p[0] == 'release0':
        return 'let go', p[1] if len(p) > 1 else 'straight'
    if p[0] == 'hisway':
        return 'compress', p[1] if len(p) > 1 else 'straight'
    return None


def read(path, group, seed):
    rides = {}
    for line in open(path):
        if not line.startswith(HEADS):
            continue
        r = json.loads(line)
        nm = name(r['script'])
        if nm is None:
            continue
        k = (group, *nm, seed, r['wave'])
        d = rides.setdefault(k, {'sum': None, 'st': {}, 'att': []})
        kind = r['kind']
        if kind == 'summary':
            d['sum'] = r
            continue
        t = round(r['tS'], 4)
        s = d['st'].setdefault(t, {})
        if kind == 'f':
            if r['at'] == 1:
                d['att'].append((t, r['vW']))
            if r['ph'] == 'standing' and r['at'] == 1:
                s.update({x: r[x] for x in F})
        elif kind == 'o':
            s.update({x: r[x] for x in O})
            if group == 'L':
                s['rv'] = r['rv']
        elif kind == 'w':
            s.update({x: r[x] for x in W})
        elif kind == 'b':
            s.update(bw=r['mr'] * 9.81, fhd=math.sqrt(sum(x * x for x in r['Fhd'])), aoc=r.get('aoc'), fv=r.get('fv'), ff=r.get('ff'), fh=r.get('fh'))
        elif kind == 's':
            s.update(sph=r['ph'], pH=r['pH'])
        elif kind == 'c':
            s.update(cm=r['m'])
        elif kind == 'k':
            s.update(l2=r['l2'], r2=r['r2'])
        elif kind == 'x':
            s.update(hk=r['hk'], hs=r['hs'], pp=r['pp'], fp=r['fp'])
    out = {}
    for k, d in rides.items():
        if d['sum'] is None or d['sum']['stand'] is None:
            continue
        s = {t: x for t, x in sorted(d['st'].items()) if 'st' in x and 'hdg' in x and 'le' in x}
        fa, cause = d['sum']['fellAfterStand'], d['sum']['cause']
        if fa is None:
            cls = 'lasting'
        elif fa < 2.0:
            cls = 'take-off'
        else:
            v = [x for t, x in d['att'] if fa - 0.6 - 1e-6 <= t <= fa - 0.3 + 1e-6]
            cls = 'stall' if fa <= 8.0 and v and st.median(v) < 6 else 'balance' if cause == 'balance' else 'other'
        P = next((t for t in s if s[t]['st'] != 0), None)
        on = next((t for t in s if s[t]['sc'] > 0), None)
        off = None if on is None else next((t for t in s if t > on and s[t]['sc'] == 0), None)
        if group == 'L':  # L is R2's release; L2 may stay down
            on = next((t for t in s if s[t]['l2'] or s[t]['r2']), None)
            was = next((t for t in s if s[t]['r2'] > 0), None)
            off = None if was is None else next((t for t in s if t > was and s[t]['r2'] == 0), None)
        hold = 2 if k[0] == 'T2' else 2 if k[2] in ('rev', 'revR') else 1
        out[k] = {'key': k, 'fa': fa, 'cause': cause, 'cls': cls, 'P': P, 'k': 0 if P is None else (1 if s[P]['st'] > 0 else -1),
                  'R': None if P is None or k[0] == 'C' else P + hold, 'I': on, 'L': off, 'st': s, 'ts': list(s)}
    return out


def load(root, groups, seeds, cache):
    os.makedirs(cache, exist_ok=True)
    A = {}
    for g in groups:
        for s in seeds:
            p = f'{root}/{g}/big_s{s}.jsonl'
            if not os.path.exists(p) or os.path.getsize(p) == 0:
                continue
            c = f'{cache}/{g}_s{s}.pkl'
            if not (os.path.exists(c) and os.path.getmtime(c) > max(os.path.getmtime(p), os.path.getmtime(os.path.abspath(__file__)))):
                with open(c, 'wb') as out:
                    pickle.dump(read(p, g, s), out)
            with open(c, 'rb') as f:
                A.update(pickle.load(f))
    return A


def at(r, t):
    """The standing step nearest t, within 0.009 s, or None."""
    if t is None:
        return None
    for x in (round(t, 4), round(t - 0.0001, 4), round(t + 0.0001, 4)):
        if x in r['st']:
            return r['st'][x]
    b = min(r['ts'], key=lambda x: abs(x - t), default=None)
    return r['st'][b] if b is not None and abs(b - t) <= 0.009 else None


def steps(r, a, b):
    return [(t, x) for t, x in r['st'].items() if a - 1e-6 <= t <= b + 1e-6]


def wrap(a):
    return (a + 180) % 360 - 180


def turned(r, x, field='hdg', t0=None):
    t0 = r['P'] if t0 is None else t0
    a, b = at(r, t0), at(r, None if t0 is None else t0 + x)
    return None if a is None or b is None else r['k'] * wrap(b[field] - a[field])


def med(v):
    return st.median(v) if v else None


def boot(pairs):
    """95 % interval of the median paired difference, resampling waves. pairs: [((seed, wave), value, reference)]."""
    g = defaultdict(list)
    for wv, x, c in pairs:
        g[wv].append(x - c)
    ks = sorted(g)
    if len(ks) < 3:
        return None, None
    R = random.Random(20261215)
    out = sorted(st.median([d for k in R.choices(ks, k=len(ks)) for d in g[k]]) for _ in range(10000))
    return out[249], out[9749]


def pair(A, a, b, fn, drives=None):
    """fn on the rides of (group, stance) a and b, matched by drive, seed and wave: [((seed, wave), value, reference)].
    a and b are (group, stance) or (group, stance, drive) when the two drives' names differ."""
    out = []
    for k in sorted(A):
        if k[:2] != a[:2] or (drives is not None and k[2] not in drives) or (len(a) > 2 and k[2] != a[2]):
            continue
        q = (b[0], b[1], b[2] if len(b) > 2 else k[2], k[3], k[4])
        if q not in A:
            continue
        x, c = fn(A[k]), fn(A[q])
        if x is not None and c is not None:
            out.append((k[3:], x, c))
    return out


def summ(p):
    d = [0.0 if x == c else x - c for _, x, c in p]
    lo, hi = boot(p) if all(math.isfinite(x) and math.isfinite(c) for _, x, c in p) else (None, None)
    return {'n': len(p), 'x': med([x for _, x, _ in p]), 'ref': med([c for _, _, c in p]), 'diff': med(d),
            'more': sum(x > 1e-12 for x in d), 'lo': lo, 'hi': hi}


def deep(r):
    """REGISTRATION.md §4: the deep leans of a ride: [(start, 'back' | 'fell' | 'over', end)]."""
    out, last, until = [], -9, -9
    end = r['fa'] if r['fa'] is not None else None
    ts, s = r['ts'], r['st']
    i = 0
    while i < len(ts):
        t = ts[i]
        b = abs(s[t]['bank'])
        if b >= 45:
            if (end is None or t <= end - 0.4 + 1e-9) and t - last > 0.5:
                back = next((u for u in ts[i:] if abs(s[u]['bank']) < 30 and (end is None or u <= end - 0.2 + 1e-9)), None)
                if back is None:
                    out.append((t, 'over' if end is None else 'fell', end))
                    return out
                last = max(u for u in ts[i:] if u <= back and abs(s[u]['bank']) >= 45)
                out.append((t, 'back', back))
                i = ts.index(back)
                continue
            last = t
        i += 1
    return out


INF = math.inf


def mark(x, fld, k=True, fromR=False):
    def g(r):
        t = r['R'] if fromR else r['P']
        s = at(r, None if t is None else t + x)
        return None if s is None else (r['k'] if k else 1) * s[fld]
    return g


def five(r):
    """P to the first step 5 deg or more toward the stick; inf if not by the fall or P + 3 s."""
    if r['P'] is None:
        return None
    h = r['st'][r['P']]['hdg']
    return next((t - r['P'] for t, x in steps(r, r['P'], r['P'] + 3) if r['k'] * ((x['hdg'] - h + 180) % 360 - 180) >= 5), INF)


def peak(r):
    return None if r['P'] is None or at(r, r['P'] + 1.5) is None else max(r['k'] * x['yaw'] for _, x in steps(r, r['P'], r['P'] + 1.5))


def lowbar(r):
    return None if r['P'] is None or at(r, r['P'] + 1.5) is None else min((x['res'], x['lim']) for _, x in steps(r, r['P'], r['P'] + 1.5))


def q10(v, p):
    v = sorted(v)
    return v[min(len(v) - 1, max(0, round(p * (len(v) - 1))))] if v else None


def rise(r):
    """REGISTRATION.md §6: from the step the stance key is let go, the leg's way up, its top, its settling and its force."""
    L = r['L']
    if L is None:
        return None
    d0 = -r['st'][L]['le']
    S3 = steps(r, L, L + 3)
    o = {'L': L, 'd0': d0, 'half': next((t - L for t, x in S3 if -x['le'] <= 0.5 * d0), INF), 'tall': next((t - L for t, x in S3 if -x['le'] <= 0.1 * d0), INF)}
    S15 = steps(r, L, L + 1.5)
    if at(r, L + 1.5) is not None:
        tt, tx = max(S15, key=lambda z: z[1]['le'])
        o['top'], o['topH'] = tt - L, tx['le']
    if at(r, L + 2.0) is not None and o['tall'] < INF:
        m = med([-x['le'] for _, x in steps(r, L + 1.5, L + 2.0)])
        s = steps(r, L + o['tall'], L + 3.3)
        o['set'] = INF
        for i, (t, _) in enumerate(s):
            win = [x for u, x in s[i:] if u <= t + 0.3 + 1e-6]
            if s[-1][0] < t + 0.3 - 1e-6:
                break
            if all(abs(-x['le'] - m) <= 0.02 for x in win):
                o['set'] = t - L
                break
    up = next((t for t, x in S3 if x['lr'] >= 0), None)
    o['aim up'] = INF if up is None else up - L
    if up is not None and at(r, L + 2.0) is not None:
        o['aim settled'] = next((t - L for t, x in steps(r, up, L + 3) if t > up and x['lr'] <= 0.004), INF)
    if at(r, L + 1.0) is not None:
        s1 = steps(r, L, L + 1.0)
        o['lv'] = max(x['lv'] for _, x in s1)
        o['load max'] = max(x['lf'] / x['bw'] for _, x in s1)
        o['load min'] = min(x['lf'] / x['bw'] for _, x in s1)
    return o


def aim_rise(r):
    """Amendment 3: the legs' aim `w.lr` after Compress is let go: its fastest rise (m/s, step over step), the times to 90 % of
    the way by the aim and by the leg, the least leg force, all from L to L + 1.0 s or the last standing step before it."""
    L = r['L']
    if L is None:
        return None
    s = steps(r, L, L + 1.0)
    fast = max(((b[1]['lr'] - a[1]['lr']) / (b[0] - a[0]) for a, b in zip(s, s[1:])), default=0.0)
    a0, d0 = s[0][1]['lr'], -s[0][1]['le']
    return {'fast': fast, 'lost': fast > 0.65, 'aim 90': next((t - L for t, x in s if x['lr'] >= 0.1 * a0), INF), 'leg 90': next((t - L for t, x in s if -x['le'] <= 0.1 * d0), INF),
            'force': min(x['lf'] / x['bw'] for _, x in s), 'falls': r['fa'] is not None and r['fa'] <= L + 2.0}
