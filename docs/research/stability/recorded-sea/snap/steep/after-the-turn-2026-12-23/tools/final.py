"""Today, the wetter board, the slow-board cure and both, by stance: python3 -I final.py <least speed> <longest s> <prefix today> <prefix cure> seeds…  (fin fn: Big, finm fnm: Medium)"""
import json, sys, os, collections, statistics as st
src = open('cyc.py').read(); exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2]); exec(src[src.index('def kind(r):'):src.index("print(len(both)")])
least, top, a, b = float(sys.argv[1]), float(sys.argv[2]), sys.argv[3], sys.argv[4]; R = collections.defaultdict(dict); wrap = lambda x: (x + 180) % 360 - 180
done = lambda n: os.path.exists(f'logs/{n}.log') and '\nfinished' in open(f'logs/{n}.log').read()
for s in sys.argv[5:]:
    if not (done(f'{a}{s}') and done(f'{b}{s}')): print('not finished:', s); continue
    for pre in (a, b):
        for l in open(f'runs/{pre}{s}.jsonl'):
            r = json.loads(l); p = r.get('plan')
            if r['kind'] != 'approach' or not p or r['end'] == 'cut off': continue
            if pre == a and 'slow up' in r['face']: continue
            R[r['face']][(s, r['wave'], r['x'], p['dir'], p.get('stance') or 'R2', p.get('name') or '')] = r
order = [k for k in ('now', 'wetter', 'slow up', 'wetter, slow up') if k in R]; both = set.intersection(*[set(R[k]) for k in order])
ok = lambda r: (lambda c: c[2] >= least and (c[6] or 0) >= 1 and c[19] < .5)(r['climb'][min(2, len(r['climb']) - 1)])
K = [k for k in both if ok(R['now'][k])]; print(len(K), 'rides of caught waves,', len({(k[0], k[1]) for k in K}), 'waves,', len({k[0] for k in K}), 'seas;', len(both) - len(K), 'not caught')
for g in ('R2', 'L2', 'tall', 'all'):
    ks = [k for k in K if g == 'all' or k[4] == g]
    for i, arm in enumerate(order):
        L = {k: min(R[arm][k]['up'], top) for k in ks}; B = {k: min(R['now'][k]['up'], top) for k in ks}; w = collections.defaultdict(float)
        for k in ks: w[k[:2]] += L[k] - B[k]
        nose = lambda t: st.mean([wrap(k[3] * R[arm][k]['climb'][t][0]) - wrap(k[3] * R['now'][k]['climb'][t][0]) for k in ks if len(R[arm][k]['climb']) > t and len(R['now'][k]['climb']) > t] or [0])
        C = collections.Counter(kind(R[arm][k]) for k in ks if L[k] < top - .1)
        print(f"{g:4s} {arm:16s} {len(ks):3d}  up at 1.5/2.5/4/5/6/8/10 s " + ' / '.join(f"{sum(up(R[arm][k], t) for k in ks):3d}" for t in (1.5, 2.5, 4, 5, 6, 8, 10)) + f"  mean {st.mean(L.values()):5.2f}  +{sum(L[k] > B[k] + .3 for k in ks)}/-{sum(L[k] < B[k] - .3 for k in ks)}  waves +{sum(v > .3 for v in w.values())}/-{sum(v < -.3 for v in w.values())}  nose at 2 s {nose(20):+.1f}, 3 s {nose(30):+.1f}  " + ', '.join(f'{q} {n}' for q, n in C.most_common()))
