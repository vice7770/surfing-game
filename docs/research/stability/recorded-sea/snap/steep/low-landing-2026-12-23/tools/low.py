"""Arms side by side on the same surfers for each script: how the first second and a half goes. python3 -I low.py files…"""
import json, sys, collections, statistics as st
B = collections.defaultdict(lambda: collections.defaultdict(dict)); order = []
for f in sys.argv[1:]:
    for l in open(f):
        r = json.loads(l)
        if r['kind'] != 'approach' or not r['plan'] or r['end'] == 'cut off': continue
        p = r['plan']; key = (p.get('stance') or 'R2') + (' straight' if p['t0'] > 9 else f" stick {p['t0']} s, stance {p.get('from', .2)} s")
        B[key][(f, r['wave'], r['x'], p['dir'])][r['face']] = r
        if r['face'] not in order: order.append(r['face'])
up = lambda r, t: r['end'] != 'fell' or r['up'] >= t
for key, Q in B.items():
    print(f"\n{key}: {len(Q)} turns")
    for a in order:
        R = [(k, v[a]) for k, v in Q.items() if a in v]
        line = f"  {a:20s} up 1.5/2.5/4/5.1 s: " + '/'.join(str(sum(up(r, t) for _, r in R)) for t in (1.5, 2.5, 4, 5.1))
        col = lambda t, j, g=lambda k, x: x: [g(k, r['climb'][round(t * 10)][j]) for k, r in R if len(r['climb']) > round(t * 10) and up(r, t)]
        m = lambda t, j, g=lambda k, x: x: st.median(col(t, j, g)) if col(t, j, g) else float('nan')
        line += ' | nose ' + ' '.join(f"{m(t, 0, lambda k, x: k[3] * x):.0f}" for t in (.7, 1.2, 1.7, 2.2)) + ' | lean ' + ' '.join(f"{m(t, 4, lambda k, x: k[3] * x):.0f}" for t in (.4, .6, .8, 1.0, 1.2))
        line += ' | load ' + ' '.join(f"{m(t, 15):.2f}" for t in (.3, .4, .5, .6, .7, .8, 1.0, 1.2, 1.4)) + ' | feet ' + ' '.join(f"{m(t, 14, lambda k, x: abs(1000 * x)):.0f}" for t in (.6, .8, 1.0, 1.2, 1.4)) + ' | m/s ' + ' '.join(f"{m(t, 2):.1f}" for t in (1.2, 2.2))
        print(line)
