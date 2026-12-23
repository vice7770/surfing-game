"""Arms of several sets on the same surfers, with how much they rock: python3 -I mix.py <longest s> <prefix,prefix…> seeds…"""
import json, sys, os, math, re, collections, statistics as st
src = open('cyc.py').read(); exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2]); exec(src[src.index('def kind(r):'):src.index("print(len(both)")])
rk = open('rock.py').read(); exec(rk[rk.index('def thru(c):'):rk.index('for f in sys.argv')].replace('R(', 'math.radians('))
top = float(sys.argv[1]); R = collections.defaultdict(dict); order = []; wrap = lambda a: (a + 180) % 360 - 180
for pre in sys.argv[2].split(','):
    for s in sys.argv[3:]:
        f = f'runs/{pre}{s}.jsonl'
        if not os.path.exists(f) or not open(f'logs/{pre}{s}.log').read().count('finished'): continue
        for l in open(f):
            r = json.loads(l); p = r.get('plan')
            if r['kind'] != 'approach' or not p or r['end'] == 'cut off' or not caught(r): continue
            if r['face'] not in order: order.append(r['face'])
            R[r['face']][(s, r['wave'], r['x'], p['dir'], p.get('name') or '', p.get('stance') or 'R2')] = r
both = set.intersection(*[set(R[a]) for a in order]); print(len(both), 'rides,', len({k[:2] for k in both}), 'waves,', len({k[0] for k in both}), 'seas'); b = {k: min(R[order[0]][k]['up'], top) for k in both}
for a in order:
    L = {k: min(R[a][k]['up'], top) for k in both}; seg = []; 
    for k in both:
        r = R[a][k]; C = r['climb'][:-6] if r['end'] == 'fell' else r['climb']; g = []
        for c in C[15:] + [None]:
            if c is not None and len(c) > 22 and c[7] == 0 and thru(c) < 7: g.append(c)
            else:
                if len(g) >= 10: seg.append(g)
                g = []
    T = sum(len(g) for g in seg) / 10; lean = [c[4] for g in seg for c in g]; rate = [10 * (g[i + 1][4] - g[i][4]) for g in seg for i in range(len(g) - 1)]
    nose = [abs(wrap(R[a][k]['climb'][30][0])) - abs(wrap(R[order[0]][k]['climb'][30][0])) for k in both if len(R[a][k]['climb']) > 30 and len(R[order[0]][k]['climb']) > 30]
    print(f"{a:24s} up at 2.5/4/5/6/8/10 s " + ' / '.join(f"{sum(up(R[a][k], t) for k in both):3d}" for t in (2.5, 4, 5, 6, 8, 10)) + f"  mean {st.mean(L.values()):5.2f}  +{sum(L[k] > b[k] + .3 for k in both)}/-{sum(L[k] < b[k] - .3 for k in both)}  nose at 3 s {st.mean(nose):+5.1f} (mid {st.median(nose):+4.1f})   rocks {sum(len(swings([c[4] for c in g], 8)) for g in seg) / T:4.2f} a second, 5 deg {sum(len(swings([c[4] for c in g], 5)) for g in seg) / T:4.2f}; lean rms {math.sqrt(st.mean(x*x for x in lean)):4.1f}, rate {math.sqrt(st.mean(x*x for x in rate)):4.1f}")
