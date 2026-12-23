"""How slow the board is (through the water) as it starts to go over for the last time: python3 -I tip.py files…"""
import json, sys, math, collections, statistics as st
exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2])
src = open('cyc.py').read(); exec(src[src.index('def kind(r):'):src.index("print(len(both)")])
R = collections.defaultdict(list); order = []
def thru(q):
    a = math.radians(q[1]); vx, vz = q[2] * math.sin(a), q[2] * math.cos(a)
    return vx, vz
for f in sys.argv[1:]:
    for l in open(f):
        r = json.loads(l); p = r.get('plan')
        if r['kind'] != 'approach' or not p or r['end'] != 'fell' or not caught(r): continue
        if r['face'] not in order: order.append(r['face'])
        if kind(r) != 'slow': continue
        c = r['climb']; i = len(c) - 1
        while i > 0 and abs(c[i][4]) > 12: i -= 1
        R[r['face']].append((r['up'], c[i][2], len(c) - 1 - i, c[i][12]))
for a in order:
    v = [x[1] for x in R[a]]
    if v: print(f"{a:26s} {len(v):3d} slow falls; speed over the ground as the lean passes 12 deg for the last time: median {st.median(v):.1f}, under 4: {sum(x < 4 for x in v)}, 4-5: {sum(4 <= x < 5 for x in v)}, 5-6: {sum(5 <= x < 6 for x in v)}, 6-7: {sum(6 <= x < 7 for x in v)}, over 7: {sum(x >= 7 for x in v)};  from there to the fall {st.median([x[2] for x in R[a]]) / 10:.1f} s")
