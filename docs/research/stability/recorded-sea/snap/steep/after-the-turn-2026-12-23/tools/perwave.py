"""Longer and shorter by wave for one pair of arms, all stances: python3 -I perwave.py <least> <top> <prefix a> <arm a> <prefix b> <arm b> seeds…  Prints the mean gain by wave and what a coin would give."""
import json, sys, os, collections, statistics as st, math
exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2])
least, top, pa, a, pb, b = float(sys.argv[1]), float(sys.argv[2]), *sys.argv[3:7]; A, B = {}, {}
for s in sys.argv[7:]:
    for pre, arm, D in ((pa, a, A), (pb, b, B)):
        for l in open(f'runs/{pre}{s}.jsonl'):
            r = json.loads(l); p = r.get('plan')
            if r['kind'] == 'approach' and p and r['face'] == arm and r['end'] != 'cut off' and 'climb' in r: D[(s, r['wave'], r['x'], p['dir'], p.get('stance') or 'R2')] = r
ok = lambda r: (lambda c: c[2] >= least and (c[6] or 0) >= 1 and c[19] < .5)(r['climb'][min(2, len(r['climb']) - 1)])
W = collections.defaultdict(list)
for k in A.keys() & B.keys():
    if ok(A[k]): W[k[:2]].append(min(B[k]['up'], top) - min(A[k]['up'], top))
g = {w: st.mean(v) for w, v in W.items()}; up, down = sum(v > .1 for v in g.values()), sum(v < -.1 for v in g.values()); n = up + down
p = sum(math.comb(n, i) for i in range(max(up, down), n + 1)) / 2 ** n * 2 if n else 1
print(f"{b} against {a}: {len(W)} waves, {sum(map(len, W.values()))} rides; mean gain a wave {st.mean(g.values()):+.2f} s (middle {st.median(g.values()):+.2f}); waves better {up}, worse {down} (a coin gives this or more with p {min(1, p):.4f})")
