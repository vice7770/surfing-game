"""A 2D strip copy of the game's hull pressure law (hullForces.patchForce's planing pressure with planingScales, on
boardShape's 12 stations, rocker and outline), driven by the q rows: each station's bottom depth under the surface and the
surface's fall toward the nose are interpolated from the five stations the rows carry (cN..cT, sN..sT); the relative flow
is taken tangent to the local surface at |v_rel| = vW / cos(fall) (the kinematic water; on today's water a uniform extra
normal speed is added, from the row's own flow), plus the pitch rate. Checks the copy against the rows' L and Lz, then
adds the cross-flow (nonlinear) normal force of a planing flat plate, Shuford 1958 (NACA Report 1355, eq. 22-25):
p_c = 1/2 rho C_Dc v_n^2 on the wetted bottom, C_Dc = 4/3 for sharp chines, with the linear coefficient recalibrated so
the total still meets Savitsky's dynamic lift at 4 deg and lambda 3 (the game's own calibration point).
usage: python3 -I strip.py <runs/b1 dir> [K-arm]"""
import json, sys, math, statistics as st
RHO = 1025.0; G = 9.81
LEN = 1.778; NST = 12; DS = LEN / NST
OUTLINE = [(0, 0.56), (0.17, 0.71), (0.47, 1), (0.83, 0.625), (0.95, 0.32), (1, 0)]
ROCKER = [(0, 0.035), (0.3, 0.004), (0.45, 0), (0.7, 0.02), (0.9, 0.08), (1, 0.125)]
def pchip(points):
    n = len(points); xs = [p[0] for p in points]; ys = [p[1] for p in points]
    h = [xs[i + 1] - xs[i] for i in range(n - 1)]; d = [(ys[i + 1] - ys[i]) / h[i] for i in range(n - 1)]
    m = [0.0] * n; m[0] = d[0]; m[-1] = d[-2]
    for i in range(1, n - 1):
        if d[i - 1] * d[i] <= 0: continue
        w1 = 2 * h[i] + h[i - 1]; w2 = h[i] + 2 * h[i - 1]
        m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
    def f(s):
        x = min(xs[-1], max(xs[0], s)); k = 0
        while k < n - 2 and x > xs[k + 1]: k += 1
        t = (x - xs[k]) / h[k]; t2 = t * t; t3 = t2 * t
        return (2*t3 - 3*t2 + 1)*ys[k] + (t3 - 2*t2 + t)*h[k]*m[k] + (-2*t3 + 3*t2)*ys[k+1] + (t3 - t2)*h[k]*m[k+1]
    return f
width = pchip([(s, w * 0.464) for s, w in OUTLINE]); rocker = pchip(ROCKER)
ST = []
for k in range(NST):
    s = (k + 0.5) / NST
    slope = (rocker(min(1, s + 1e-4)) - rocker(max(0, s - 1e-4))) / (2e-4 * LEN)
    ST.append({'s': s, 'zt': s * LEN, 'b': width(s), 'A': DS * width(s), 'rk': math.atan(slope)})
ZCM = 0.833  # board's own centre of mass from the tail (boardShape, rows' xc)
def savitsky_dyn(tau, lam): return tau ** 1.1 * 0.012 * math.sqrt(lam)
t4 = math.radians(4)
CN = savitsky_dyn(4, 3) / (3 * math.sin(t4) * math.cos(t4))  # PRESSURE_COEFFICIENT
CDC = 4.0 / 3.0
CN2 = (savitsky_dyn(4, 3) / 3 - CDC * math.sin(t4) ** 2 * math.cos(t4)) / (math.sin(t4) * math.cos(t4))
def scales(shares, beams):
    out = [1.0] * len(shares); wet = 0.0
    for i, sh in enumerate(shares):
        if not sh > 0: continue
        lo = wet; hi = wet + sh * DS; wet = hi
        mean = 2 * math.sqrt(beams[i]) * (math.sqrt(hi) - math.sqrt(lo)) / (hi - lo)
        out[i] = mean * math.sqrt(3) / 2
    return out
Z5 = [LEN - 0.02, 0.75 * LEN, 0.5 * LEN, 0.25 * LEN, 0.02]  # from the tail: nose, 3/4, mid, 1/4, tail stations of the rows
def interp(zt, vals):
    pts = sorted(zip(Z5, vals))
    if zt <= pts[0][0]: return pts[0][1]
    if zt >= pts[-1][0]: return pts[-1][1]
    for (a, va), (b, vb) in zip(pts, pts[1:]):
        if a <= zt <= b: return va + (vb - va) * (zt - a) / (b - a)
def hull(r, variants):
    """Per-station normal speed v_n = U_t sin(alpha_k) - U_nu cos(alpha_k) - omega (z_k - z_cm), with U_t, U_nu the row's own
    relative velocity at the board's centre resolved on the surface's tangent and normal there (today's water carries its
    excess upward flow in U_nu). Returns, per variant, the load (N), its centre (m from the tail) and its moment about the
    board's own centre of mass (N.m, nose up +)."""
    c5 = [r.get(k) for k in ('cN', 'cF', 'cM', 'cA', 'cT')]; s5 = [r.get(k) for k in ('sN', 'sF', 'sM', 'sA', 'sT')]
    if any(v is None for v in c5 + s5): return None
    pit = math.radians(r['pit']); om = math.radians(r['wp']); th = math.radians(r['sM'])
    vH = r['vH']; dvy = r['vy'] - r['w'][1]
    Ut = vH * math.cos(th) - dvy * math.sin(th); Un = vH * math.sin(th) + dvy * math.cos(th)
    shares, beams, vn = [], [], []
    for st_ in ST:
        depth = -interp(st_['zt'], c5)
        fall = math.radians(interp(st_['zt'], s5))
        alpha = pit + fall + st_['rk']
        shares.append(min(1, max(0, 0.5 + depth / 0.01))); beams.append(st_['b'])
        vn.append(Ut * math.sin(alpha) - Un * math.cos(alpha) - om * (st_['zt'] - ZCM))
    wet = [i for i in range(NST) if shares[i] > 0]
    lm = len(wet) * DS if wet else 0
    bm = (sum(ST[i]['A'] * shares[i] for i in wet) / lm) if lm else 0
    out = {}
    for name, (expo, cn, cdc) in variants.items():
        order = list(range(NST - 1, -1, -1))
        # the linear part's distribution behind the leading wetted station: x^-expo, normalised as the game's (mean 1 over 3 beams)
        sc = [1.0] * NST; acc = 0.0
        for i in order:
            if not shares[i] > 0: continue
            lo = acc; hi = acc + shares[i] * DS; acc = hi
            b = ST[i]['b']
            # mean of (x/b)^-expo over [lo, hi], normalised by its mean over [0, 3b]
            m = ((hi ** (1 - expo) - lo ** (1 - expo)) / ((1 - expo) * (hi - lo))) * b ** expo
            m3 = (3 * b) ** (-expo) * b ** expo / (1 - expo)
            sc[i] = m / m3
        L = M = Dg = 0.0
        tail = min(wet) if wet else None
        for i in wet:
            if not vn[i] > 0: continue
            cr = math.cos(ST[i]['rk'])
            lin = 0.0 if (name == 'trailing0' and i == tail) else 1.0
            p = lin * 0.5 * RHO * cn * sc[i] * shares[i] * ST[i]['A'] * Ut * vn[i] + 0.5 * RHO * cdc * shares[i] * ST[i]['A'] * vn[i] ** 2
            L += p * cr; M += p * cr * (ST[i]['zt'] - ZCM)
            Dg += p * (vn[i] / Ut if Ut else 0)
        out[name] = (L, (M / L + ZCM) if L else None, M, Dg)
    out['_lm'] = lm; out['_A'] = bm / lm if lm else None
    return out
def cnFor(cdc):
    return (savitsky_dyn(4, 3) / 3 - cdc * math.sin(t4) ** 2 * math.cos(t4)) / (math.sin(t4) * math.cos(t4))
VAR = {
    'game': (0.5, CN, 0.0),
    'xflow4/3': (0.5, cnFor(4 / 3), 4 / 3),
    'xflow2/3': (0.5, cnFor(2 / 3), 2 / 3),
    'savCoP': (2 / 3, CN, 0.0),
    'savCoP+xflow4/3': (2 / 3, cnFor(4 / 3), 4 / 3),
    'shufCoP+xflow4/3': (6 / 7, cnFor(4 / 3), 4 / 3),
    'trailing0': (0.5, CN, 0.0),
}
HULL = ('mP',)
def load(path):
    q, sx = {}, {}
    for l in open(path):
        if '"none:straight"' not in l: continue
        r = json.loads(l)
        if r.get('script') != 'none:straight': continue
        if r['kind'] == 'q': q.setdefault(r['wave'], []).append(r)
        elif r['kind'] == 'sx': sx[r['wave']] = r
    return q, sx
def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else None
def extra(r, arm):
    """Today's water: the normal speed of the water through a surface-following bottom, from the row's own flow (w0y absent on
    T; T's own w is today's). The excess is u * |fall| (the advected part the kinematic form subtracts), along the board's normal."""
    if arm != 'T': return 0.0
    th = math.radians(r['sM']); u = r['w'][0] * r['dX'] + r['w'][2] * r['dZ']
    return u * math.tan(th) * math.cos(math.radians(r['pit']))
D = sys.argv[1]; KA = sys.argv[2] if len(sys.argv) > 2 else 'K'
MODE = sys.argv[3] if len(sys.argv) > 3 else 'spans'
OFF = [-1.0, -0.75, -0.5, -0.25, 0.0, 0.25, 0.5]
acc = {}
for s in (1, 2, 3):
    T = load(f'{D}/T/big_s{s}.jsonl'); K = load(f'{D}/{KA}/big_s{s}.jsonl')
    for w, ts in T[1].items():
        ks = K[1].get(w, {})
        if ts.get('stand') is None or ks.get('stand') is not None or ts.get('today') is None: continue
        spans = [('before', ts['today'] - 1, ts['today']), ('window', ts['today'], ts['pop'])] if MODE == 'spans' else [(f'{o:+.2f}', ts['today'] + o - 0.06, ts['today'] + o + 0.06) for o in OFF]
        for name, lo, hi in spans:
            for arm, X in (('T', T), ('K', K)):
                rows = [r for r in X[0].get(w, []) if lo <= r['t'] < hi and r['ph'] in ('prone', 'push')]
                outs = [o for o in (hull(r, VAR) for r in rows) if o]
                for v in VAR:
                    for j, key in enumerate(('L', 'Lz', 'M', 'D')):
                        acc.setdefault((name, arm, v, key), []).append(med([o[v][j] for o in outs]))
                acc.setdefault((name, arm, 'row', 'L'), []).append(med([r['L'] for r in rows]))
                acc.setdefault((name, arm, 'row', 'Lz'), []).append(med([r['Lz'] for r in rows]))
                acc.setdefault((name, arm, 'row', 'M'), []).append(med([r['mP'] for r in rows]))
names = sorted({k[0] for k in acc}, key=lambda x: (x not in ('before', 'window'), x if x in ('before', 'window') else float(x)))
f = lambda x: '-' if x is None else f'{x:.0f}' if abs(x) >= 10 else f'{x:.2f}'
print('per span: T | ' + KA + ' as load N @ centre m (moment N.m); change against the game copy in brackets')
for name in names:
    print(f'\n## {name}')
    for v in ['row'] + list(VAR):
        cells = []
        for arm in ('T', 'K'):
            L = med(acc[(name, arm, v, 'L')]); Lz = med(acc[(name, arm, v, 'Lz')]); M = med(acc[(name, arm, v, 'M')])
            dM = None if v in ('row', 'game') else med([a - b for a, b in zip(acc[(name, arm, v, 'M')], acc[(name, arm, 'game', 'M')]) if a is not None and b is not None])
            dD = None if v in ('row', 'game') else med([a - b for a, b in zip(acc[(name, arm, v, 'D')], acc[(name, arm, 'game', 'D')]) if a is not None and b is not None])
            Dv = None if v == 'row' else med(acc[(name, arm, v, 'D')])
            cells.append(f'{f(L)} @ {"-" if Lz is None else f"{Lz:.3f}"} ({f(M)})' + ('' if dM is None else f' [{dM:+.0f}]') + ('' if Dv is None else f' drag {f(Dv)}') + ('' if dD is None else f' [{dD:+.0f}]'))
        print(f'{v:>18}: ' + ' | '.join(cells))
