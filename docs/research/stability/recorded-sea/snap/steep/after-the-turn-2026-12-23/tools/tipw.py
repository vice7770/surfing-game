"""The board's speed through the water and over the ground as the lean passes 12 degrees for the last time before a slow fall: python3 -I tipw.py files…"""
import json, sys, math, statistics as st
src = open('cyc.py').read(); exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2]); exec(src[src.index('def kind(r):'):src.index("print(len(both)")])
D = math.radians; R = {}
def thru(c):
    vx, vz = c[2] * math.sin(D(c[1])), c[2] * math.cos(D(c[1])); return (vx - c[21]) * math.sin(D(c[0])) + (vz - c[22]) * math.cos(D(c[0]))
for f in sys.argv[1:]:
    for l in open(f):
        r = json.loads(l); p = r.get('plan')
        if r['kind'] != 'approach' or not p or r['end'] != 'fell' or not caught(r): continue
        if '/fin' in f and 'slow up' in r['face']: continue  # an earlier form of the law
        R.setdefault(r['face'], [])
        if kind(r) != 'slow': continue
        c = r['climb']; i = len(c) - 1
        while i > 0 and abs(c[i][4]) > 12: i -= 1
        R[r['face']].append((thru(c[i]), c[i][2], (len(c) - 1 - i) / 10, r['up']))
for a, v in R.items():
    if len(v) < 3: continue
    w = [x[0] for x in v]; q = st.quantiles(w, n=4)
    print(f"{a:18s} {len(v):3d} slow falls: through the water {st.median(w):.1f} m/s (quarters {q[0]:.1f} to {q[2]:.1f}; {sum(x >= 4 for x in w)} at 4 or more), over the ground {st.median([x[1] for x in v]):.1f}; then {st.median([x[2] for x in v]):.1f} s to the fall, {st.median([x[3] for x in v]):.1f} s after the stand")
