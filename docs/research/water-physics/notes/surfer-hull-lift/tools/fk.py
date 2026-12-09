"""The Froude-Krylov terms the sea's hull law leaves out, sized on the matched waves at offsets from T's window: (1) the
non-hydrostatic part of the pressure gradient normal to the surface, on the board's and the body's buoyancy; (2) the
water's normal acceleration on the board's added mass (the code's WATER_INERTIA, wall water only). The real normal
acceleration is the steady-wave estimate a_n = q_s^2 kappa (q_s the water's speed relative to the crest along the surface,
kappa the along-board curvature from the five station slopes, + concave); the game's long-wave buoyancy implies
a_n = g sin(theta) tan(theta). Moments about the board's own centre of mass, N.m, nose up +.
usage: python3 -I fk.py <runs/b1 dir> [K-arm]"""
import json, sys, math, statistics as st
here = sys.argv[0].rsplit('/', 1)[0]
ns = {}
src = open(here + '/strip.py').read()
exec(src[:src.index('def hull(')], ns)  # geometry only: ST, rocker, interp, NST, DS, RHO
ST, interp, NST, RHO = ns['ST'], ns['interp'], ns['NST'], ns['RHO']
G = 9.81; ZCM = 0.833
Z = [0.869, 0.4445, 0.0, -0.4445, -0.869]; SK = ['sN', 'sF', 'sM', 'sA', 'sT']
def kappa(r):
    s = [math.radians(r[k]) for k in SK]; zm = sum(Z) / 5; sm = sum(s) / 5
    return -sum((z - zm) * (v - sm) for z, v in zip(Z, s)) / sum((z - zm) ** 2 for z in Z)
def fk(r):
    if any(r.get(k) is None for k in SK + ['cN', 'cF', 'cM', 'cA', 'cT']) or r.get('dX') is None: return None
    th = math.radians(r['sM']); u = r['w'][0] * r['dX'] + r['w'][2] * r['dZ']
    qs = (r['cs'] - u) / math.cos(th); an = qs * qs * kappa(r); anLW = G * math.sin(th) * math.tan(th)
    frac = (an - anLW) * math.cos(th) / G
    mB = frac * r['B'] * ((r['Bz'] if r.get('Bz') is not None else ZCM) - ZCM)
    fb = r['bWF'][1] if r.get('bWF') else 0.0
    mBody = frac * (r.get('rWb') or 0.0) if abs(fb) > 1 else 0.0  # the body's water moment scaled: buoyancy dominates it prone
    c5 = [r[k] for k in ('cN', 'cF', 'cM', 'cA', 'cT')]
    ma = mz = 0.0
    pit = math.radians(r['pit'])
    for st_ in ST:
        depth = -interp(st_['zt'], c5)
        sh = min(1, max(0, 0.5 + depth / 0.01))
        if not sh > 0: continue
        fall = math.radians(interp(st_['zt'], [r[k] for k in SK]))
        proj = abs(math.cos(pit + fall + st_['rk']))
        m = RHO * math.pi * st_['b'] / 8 * st_['A'] * sh * proj
        ma += m; mz += m * st_['zt']
    mAm = ma * an * ((mz / ma) - ZCM) if ma else 0.0
    return {'an': an, 'anLW': anLW, 'frac': frac, 'mB': mB, 'mBody': mBody, 'Ma': ma, 'za': mz / ma if ma else None, 'mAm': mAm, 'tot': mB + mBody + mAm}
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
D = sys.argv[1]; KA = sys.argv[2] if len(sys.argv) > 2 else 'K'
OFF = [-1.5, -1.25, -1.0, -0.75, -0.5, -0.25, 0.0, 0.25, 0.5]
acc = {}
for s in (1, 2, 3):
    T = load(f'{D}/T/big_s{s}.jsonl'); K = load(f'{D}/{KA}/big_s{s}.jsonl')
    for w, ts in T[1].items():
        ks = K[1].get(w, {})
        if ts.get('stand') is None or ks.get('stand') is not None or ts.get('today') is None: continue
        spans = [(f'{o:+.2f}', ts['today'] + o - 0.06, ts['today'] + o + 0.06) for o in OFF] + [('before', ts['today'] - 1, ts['today']), ('window', ts['today'], ts['pop'])]
        for name, lo, hi in spans:
            for arm, X in (('T', T), ('K', K)):
                rows = [r for r in X[0].get(w, []) if lo <= r['t'] < hi and r['ph'] in ('prone', 'push')]
                outs = [o for o in (fk(r) for r in rows) if o]
                for key in ('an', 'anLW', 'frac', 'mB', 'mBody', 'Ma', 'za', 'mAm', 'tot'):
                    acc.setdefault((name, arm, key), []).append(med([o[key] for o in outs]))
print('| span | a_n real (T/K) | a_n long-wave | buoyancy share off | board buoy N.m | body water N.m | added mass kg @ m | added-mass FK N.m | total N.m (T/K) |')
for name in [f'{o:+.2f}' for o in OFF] + ['before', 'window']:
    g = lambda arm, k: med(acc[(name, arm, k)])
    f = lambda x, n=2: '-' if x is None else f'{x:.{n}f}'
    print(f"| {name} | {f(g('T','an'))}/{f(g('K','an'))} | {f(g('K','anLW'))} | {f(g('K','frac'),3)} | {f(g('T','mB'),0)}/{f(g('K','mB'),0)} | {f(g('T','mBody'),0)}/{f(g('K','mBody'),0)} | {f(g('K','Ma'),0)} @ {f(g('K','za'))} | {f(g('T','mAm'),0)}/{f(g('K','mAm'),0)} | {f(g('T','tot'),0)}/{f(g('K','tot'),0)} |")
