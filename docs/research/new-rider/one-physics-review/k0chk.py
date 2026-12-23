"""Coordinator's check of 3.9k K0: the stands' speed (first f row), the hull's pitch moment and the face's slope under the
board over T's window on matched waves (T stood, K did not), T and K at the same times. usage: k0chk.py <runs/b1 dir> [label]"""
import json, sys, os, statistics as st
HULL = ('mP', 'mB', 'mAm', 'mRad', 'mFr', 'mFin', 'mRl', 'mFro', 'mBed', 'mSuc', 'mGy')
def load(path):
    q, sx, f1 = {}, {}, {}
    for l in open(path):
        if '"none:straight"' not in l: continue
        r = json.loads(l)
        if r.get('script') != 'none:straight': continue
        k = r.get('kind')
        if k == 'q': q.setdefault(r['wave'], []).append(r)
        elif k == 'sx': sx[r['wave']] = r
        elif k == 'f' and r['wave'] not in f1: f1[r['wave']] = r.get('vW')
    return q, sx, f1
def span(rows, lo, hi, fn):
    v = [fn(r) for r in rows if lo <= r['t'] <= hi]
    v = [x for x in v if x is not None]
    return st.median(v) if v else None
hull = lambda r: sum(r.get(x) or 0 for x in HULL)
slope = lambda r: r.get('sM')
d = sys.argv[1]
res = {'before': {'T': [], 'K': []}, 'window': {'T': [], 'K': []}}
slopes = {'T': [], 'K': []}
for s in (1, 2, 3):
    T = load(f'{d}/T/big_s{s}.jsonl'); K = load(f'{d}/K/big_s{s}.jsonl')
    for w, ks in sorted(K[1].items()):
        if ks.get('stand') is not None:
            print(f'K stand s{s} w{w}: first f vW {K[2].get(w, 0) * 3.6:.1f} km/h')
    for w, ts in T[1].items():
        ks = K[1].get(w, {})
        if ts.get('stand') is None or ks.get('stand') is not None or ts.get('today') is None: continue
        for name, lo, hi in (('before', ts['today'] - 1, ts['today']), ('window', ts['today'], ts['pop'])):
            for arm, X in (('T', T), ('K', K)):
                m = span(X[0].get(w, []), lo, hi, hull)
                if m is not None: res[name][arm].append(m)
        for arm, X in (('T', T), ('K', K)):
            m = span(X[0].get(w, []), ts['today'], ts['pop'], slope)
            if m is not None: slopes[arm].append(m)
n = len(res['window']['T'])
print(f'matched waves: {n}')
for name in res:
    print(f"hull moment {name}: T {st.median(res[name]['T']):.1f} / K {st.median(res[name]['K']):.1f} N.m (medians of per-wave medians; n {len(res[name]['T'])}/{len(res[name]['K'])})")
print(f"face slope under the middle over T's window (deg): T {st.median(slopes['T']):.1f} / K {st.median(slopes['K']):.1f}; T range {min(slopes['T']):.1f}-{max(slopes['T']):.1f}")
