"""Surfers that push the water, today and with the cure: python3 -I pushcmp.py <puR|puL|pmR|pmL|pmT> <least speed> seeds…"""
import json, sys, os, collections, statistics as st
src = open('cyc.py').read(); exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2]); exec(src[src.index('def kind(r):'):src.index("print(len(both)")])
pre, least = sys.argv[1], float(sys.argv[2]); R = collections.defaultdict(dict); wrap = lambda a: (a + 180) % 360 - 180
for s in sys.argv[3:]:
    for tag in 'ab':
        fs = [f'{pre}{a}{tag}{s}' for a in ('now', 'up')]
        if not all(os.path.exists(f'runs/{n}.jsonl') and 'finished' in open(f'logs/{n}.log').read() for n in fs): continue
        for a, n in zip(('now', 'up'), fs):
            for l in open(f'runs/{n}.jsonl'):
                r = json.loads(l); p = r.get('plan')
                if r['kind'] != 'approach' or not p or r['end'] == 'cut off': continue
                c = r['climb'][min(2, len(r['climb']) - 1)]
                if c[2] >= least and (c[6] or 0) >= 1 and c[19] < .5: R[a][(s, r['wave'], r['x'], p['dir'])] = r
both = set(R['now']) & set(R['up']); top = 12
if both:
    print(pre, len(both), 'rides on', len({k[:2] for k in both}), 'waves,', len({k[0] for k in both}), 'seas'); b = {k: min(R['now'][k]['up'], top) for k in both}
    for a in ('now', 'up'):
        L = {k: min(R[a][k]['up'], top) for k in both}; C = collections.Counter(kind(R[a][k]) for k in both if L[k] < top - .1)
        def nose(t):
            v = [wrap(k[3] * R[a][k]['climb'][int(t * 10)][0]) for k in both if all(len(R[x][k]['climb']) > t * 10 for x in ('now', 'up'))]
            return st.mean(v) if v else 0
        print(f"  {a:4s} up at 1.5/2.5/4/5/6/8/10/12 s " + ' / '.join(f"{sum(up(R[a][k], t) for k in both):3d}" for t in (1.5, 2.5, 4, 5, 6, 8, 10, 11.9)) + f"  mean {st.mean(L.values()):5.2f}  +{sum(L[k] > b[k] + .3 for k in both)}/-{sum(L[k] < b[k] - .3 for k in both)}  nose at 2 s {nose(2):4.0f}, 3 s {nose(3):4.0f}  " + ', '.join(f"{x} {y}" for x, y in C.most_common()))
