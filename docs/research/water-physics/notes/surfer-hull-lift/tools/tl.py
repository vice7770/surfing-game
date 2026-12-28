"""Time course on matched waves (T stands, K does not), aligned on T's window opening, medians over waves of the row nearest
each offset. Adds: the along-board curvature of the surface from the five station slopes (sN sF sM sA sT at z = +0.869,
+0.4445, 0, -0.4445, -0.869 m; least-squares d(fall)/dz, rad/m; positive = concave, tail steeper), the water's speed
relative to the wave along the travel direction q = cs - (w . d), the steady-wave normal acceleration a_n = q^2 kappa / cos^3?
(we use q_s = q / cos(theta), a_n = q_s^2 kappa), and the long-wave form's implied a_n = g sin(theta) tan(theta).
usage: python3 -I tl.py <runs/b1 dir> [K-arm]"""
import json, sys, statistics as st, math
D = sys.argv[1]; KA = sys.argv[2] if len(sys.argv) > 2 else 'K'
HULL = ('mP', 'mB', 'mAm', 'mRad', 'mFr', 'mFin', 'mRl', 'mFro', 'mBed', 'mSuc', 'mGy')
Z = [0.869, 0.4445, 0.0, -0.4445, -0.869]; SK = ['sN', 'sF', 'sM', 'sA', 'sT']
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
    xs = [x for x in xs if x is not None and not (isinstance(x, float) and math.isnan(x))]
    return st.median(xs) if xs else None
def kappa(r):
    s = [r.get(k) for k in SK]
    if any(v is None for v in s): return None
    s = [math.radians(v) for v in s]
    zm = sum(Z) / 5; sm = sum(s) / 5
    num = sum((z - zm) * (v - sm) for z, v in zip(Z, s)); den = sum((z - zm) ** 2 for z in Z)
    return -num / den   # fall decreasing toward the nose (tail steeper) -> concave -> positive
def an(r):
    k = kappa(r)
    if k is None or r.get('dX') is None: return None
    th = math.radians(r['sM'])
    u = r['w'][0] * r['dX'] + r['w'][2] * r['dZ']
    qs = (r['cs'] - u) / math.cos(th)
    return qs * qs * k
def anLW(r):
    th = math.radians(r['sM']); return 9.81 * math.sin(th) * math.tan(th)
def val(r, k):
    if k == 'hull': return sum(r.get(x) or 0 for x in HULL)
    if k == 'a': return r['pit'] + r['sM'] if r.get('sM') is not None else None
    if k == 'kap': return kappa(r)
    if k == 'an': return an(r)
    if k == 'anLW': return anLW(r)
    if k == 'u': return r['w'][0] * r['dX'] + r['w'][2] * r['dZ'] if r.get('dX') is not None else None
    if k == 'wy': return r['w'][1]
    if k == 'LzB':
        L, B, Lz, Bz = r.get('L'), r.get('B'), r.get('Lz'), r.get('Bz')
        if None in (L, B, Lz, Bz) or L + B == 0: return None
        return (L * Lz + B * Bz) / (L + B)
    if k == 'bodyArm':  # rWb / body water force's component along the board's up ~ vertical; arm from the board's CoM (m, + forward)
        f = r.get('bWF'); m = r.get('rWb')
        if not f or m is None or abs(f[1]) < 20: return None
        return m / f[1]
    return r.get(k)
def near(rows, t, tol=0.06):
    b = None
    for r in rows:
        d = abs(r['t'] - t)
        if d <= tol and (b is None or d < abs(b['t'] - t)): b = r
    return b
KEYS = ['pit', 'a', 'wp', 'sN', 'sM', 'sT', 'kap', 'u', 'wy', 'cs', 'an', 'anLW', 'cT', 'cN', 'vW', 'A', 'wF', 'L', 'Lz', 'B', 'Bz', 'LzB', 'hull', 'mP', 'mRad', 'mAm', 'mB', 'rWb', 'bodyArm', 'aoc', 'ff']
OFF = [-1.5, -1.0, -0.75, -0.5, -0.25, 0.0, 0.25, 0.5, 0.75, 1.0]
acc = {}
n = 0
for s in (1, 2, 3):
    T = load(f'{D}/T/big_s{s}.jsonl'); K = load(f'{D}/{KA}/big_s{s}.jsonl')
    for w, ts in T[1].items():
        ks = K[1].get(w, {})
        if ts.get('stand') is None or ks.get('stand') is not None or ts.get('today') is None: continue
        n += 1
        for o in OFF:
            for arm, X in (('T', T), ('K', K)):
                r = near(X[0].get(w, []), ts['today'] + o)
                if r is None or r['ph'] not in ('prone', 'push'): continue
                for k in KEYS: acc.setdefault((arm, o, k), []).append(val(r, k))
print(f'matched {n}; T / {KA} at offsets from T window (s)')
print('| key | ' + ' | '.join(f'{o:+.2f}' for o in OFF) + ' |')
for k in KEYS:
    cells = []
    for o in OFF:
        a = med(acc.get(('T', o, k), [])); b = med(acc.get(('K', o, k), []))
        f = lambda x: '-' if x is None else (f'{x:.3f}' if abs(x) < 10 else f'{x:.1f}')
        cells.append(f'{f(a)}/{f(b)}')
    print(f'| {k} | ' + ' | '.join(cells) + ' |')
