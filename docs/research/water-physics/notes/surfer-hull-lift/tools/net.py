"""K - T over the matched waves: the hull sum against the rider's share (rG, rWb, rWh, rX, rIn, mRid) and mTot, per span.
usage: python3 -I net.py <runs/b1 dir> [K-arm]"""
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
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else None
KEYS = ('hull', 'mRid', 'rG', 'rWb', 'rWh', 'rX', 'rIn', 'rCl', 'mTot', 'wp', 'bWFy')
def val(r, k):
    if k == 'hull': return sum(r.get(x) or 0 for x in HULL)
    if k == 'bWFy': return r['bWF'][1] if r.get('bWF') else None
    return r.get(k)
acc = {}
for s in (1, 2, 3):
    T = load(f'{D}/T/big_s{s}.jsonl'); K = load(f'{D}/{KA}/big_s{s}.jsonl')
    for w, ts in T[1].items():
        ks = K[1].get(w, {})
        if ts.get('stand') is None or ks.get('stand') is not None or ts.get('today') is None: continue
        for name, lo, hi in (('-1.0..-0.5', ts['today'] - 1, ts['today'] - 0.5), ('-0.5..0', ts['today'] - 0.5, ts['today']), ('before', ts['today'] - 1, ts['today']), ('window', ts['today'], ts['pop'])):
            for arm, X in (('T', T), ('K', K)):
                rows = [r for r in X[0].get(w, []) if lo <= r['t'] < hi and r['ph'] in ('prone', 'push')]
                for k in KEYS: acc.setdefault((name, arm, k), []).append(med([val(r, k) for r in rows]))
print('| span | ' + ' | '.join(f'{k} T/K (K-T)' for k in KEYS) + ' |')
for name in ('-1.0..-0.5', '-0.5..0', 'before', 'window'):
    cells = []
    for k in KEYS:
        t, kk = med(acc[(name, 'T', k)]), med(acc[(name, 'K', k)])
        dd = med([b - a for a, b in zip(acc[(name, 'T', k)], acc[(name, 'K', k)]) if a is not None and b is not None])
        cells.append(f'{t:.0f}/{kk:.0f} ({dd:+.0f})' if None not in (t, kk, dd) else '-')
    print(f'| {name} | ' + ' | '.join(cells) + ' |')
