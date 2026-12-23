"""Where the feet press for a lean, on a slow board with the stick centred: python3 -I feet.py <arm,arm> files…"""
import json, sys, collections, statistics as st
arms = sys.argv[1].split(','); D = {a: collections.defaultdict(list) for a in arms}; G = {a: collections.defaultdict(list) for a in arms}
exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2])
for f in sys.argv[2:]:
    for l in open(f):
        r = json.loads(l); p = r.get('plan')
        if r['kind'] != 'approach' or not p or r['face'] not in arms or r['end'] == 'cut off' or not caught(r): continue
        c = r['climb']
        for i in range(25, len(c) - 3):
            q = c[i]
            if q[7] != 0 or not 4.5 <= q[2] <= 6.5 or any(c[j][7] for j in range(i - 8, i)): continue
            s = 1 if q[4] > 0 else -1; b = int(abs(q[4]) // 3) * 3
            if abs(q[4]) > 24: continue
            D[r['face']][b].append(s * q[14] * 1000); G[r['face']][b].append(s * (c[i + 3][4] - q[4]))
for a in arms:
    print(a)
    for b in sorted(D[a]):
        v = D[a][b]; print(f"   lean {b:2d}-{b+3:2d} deg: {len(v):4d} moments, feet {st.median(v):5.0f} mm out toward the lean, and 0.3 s later the lean has changed by {st.median(G[a][b]):+5.1f} deg")
