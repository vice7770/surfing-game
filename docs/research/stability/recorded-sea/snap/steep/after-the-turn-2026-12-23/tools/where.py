"""Where the board points and how fast it is as time goes, for the same surfers: python3 -I where.py <arm|arm…> files…"""
import json, sys, collections, statistics as st
exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2]); wrap = lambda a: (a + 180) % 360 - 180
R = collections.defaultdict(dict); arms = sys.argv[1].split('|')
for f in sys.argv[2:]:
    for l in open(f):
        r = json.loads(l); p = r.get('plan')
        if r['kind'] != 'approach' or not p or 'climb' not in r or not caught(r): continue
        R[r['face']][(f, r['wave'], r['x'], p['dir'], p.get('stance'))] = r
ks = set.intersection(*[set(R[a]) for a in arms]); print(len(ks), 'surfers')
for a in arms:
    print(a)
    for t in (2, 3, 4, 5, 6, 7, 8, 10):
        q = [k for k in ks if len(R[a][k]['climb']) > t * 10]
        if len(q) < 3: continue
        v = [k[3] * wrap(R[a][k]['climb'][t * 10][0]) for k in q]; s = [R[a][k]['climb'][t * 10][2] for k in q]; ah = [R[a][k]['climb'][t * 10][6] for k in q if R[a][k]['climb'][t * 10][6] is not None]; Q = st.quantiles(v, n=4)
        print(f"  {t:2d} s: {len(v):3d} up, nose {st.median(v):5.0f} deg (quarters {Q[0]:.0f} to {Q[2]:.0f}), speed {st.median(s):4.1f}, ahead of the crest {st.median(ah):4.1f}")
