"""Hull-lift reader: matched waves (T stands, K does not), T's window and the second before it, per-wave medians then the
median over waves of many q-row fields. usage: python3 -I hl.py <runs/b1 dir> [K-arm-name]"""
import json, sys, statistics as st, math
D = sys.argv[1]; KA = sys.argv[2] if len(sys.argv) > 2 else 'K'
HULL = ('mP', 'mB', 'mAm', 'mRad', 'mFr', 'mFin', 'mRl', 'mFro', 'mBed', 'mSuc', 'mGy')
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
def val(r, k):
    if k == 'hull': return sum(r.get(x) or 0 for x in HULL)
    if k == 'a': return r['pit'] + r['sM'] if r.get('sM') is not None else None
    if k == 'wy': return r['w'][1]
    if k == 'wh': return math.hypot(r['w'][0], r['w'][2])
    if k == 'dwy': return (r['w'][1] - r['w0y']) if r.get('w0y') is not None else None
    if k == 'Famy': return r['Fam'][1]
    if k == 'hFf': return r.get('hFf')
    if k == 'bWFy': return r['bWF'][1] if r.get('bWF') else None
    if k == 'tailDeck':  # tail bottom height over surface (cT) — negative is under
        return r.get('cT')
    if k == 'LzB':  # combined pressure+buoyancy centre
        L, B = r.get('L'), r.get('B'); Lz, Bz = r.get('Lz'), r.get('Bz')
        if None in (L, B, Lz, Bz): return None
        return (L * Lz + B * Bz) / (L + B) if L + B else None
    if k == 'LB': return (r.get('L') or 0) + (r.get('B') or 0)
    if k == 'Lfrac':
        if r.get('Lz') is None or not r.get('wF'): return None
        return (r['Lz'] - (r.get('wA') or 0)) / (r['wF'] - (r.get('wA') or 0))
    return r.get(k)
KEYS = ['pit', 'a', 'atk', 'wp', 'sN', 'sF', 'sM', 'sA', 'sT', 'cN', 'cF', 'cM', 'cA', 'cT', 'sy', 'vW', 'vH', 'vG', 'vy', 'wy', 'dwy', 'wh',
        'L', 'Lz', 'Lfrac', 'B', 'Bz', 'LB', 'LzB', 'A', 'Lw', 'wA', 'wF', 'hull', 'mP', 'mRad', 'mAm', 'mB', 'Famy', 'rG', 'rWb', 'rWh', 'rIn', 'bWFy', 'hFf', 'aoc', 'ff', 'fh', 'cs', 'brk']
res = {}
n = 0
for s in (1, 2, 3):
    T = load(f'{D}/T/big_s{s}.jsonl'); K = load(f'{D}/{KA}/big_s{s}.jsonl')
    for w, ts in T[1].items():
        ks = K[1].get(w, {})
        if ts.get('stand') is None or ks.get('stand') is not None or ts.get('today') is None: continue
        n += 1
        for name, lo, hi in (('before', ts['today'] - 1, ts['today']), ('window', ts['today'], ts['pop'])):
            for arm, X in (('T', T), ('K', K)):
                rows = [r for r in X[0].get(w, []) if lo <= r['t'] < hi and r['ph'] in ('prone', 'push')]
                for k in KEYS:
                    res.setdefault((name, arm, k), []).append(med([val(r, k) for r in rows]))
print(f'matched waves {n} ({KA})')
for name in ('before', 'window'):
    print(f'\n## {name}\n| key | T | {KA} | {KA}-T |')
    for k in KEYS:
        t = med(res[(name, 'T', k)]); kk = med(res[(name, 'K', k)])
        fmt = lambda x: '-' if x is None else f'{x:.3f}'
        print(f'| {k} | {fmt(t)} | {fmt(kk)} | {fmt(None if t is None or kk is None else kk - t)} |')
