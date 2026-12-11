"""3.9q phase 14 (V.2c's diagnostic, read on phase 13's rows after V): the held boards' heading against the face's axes.
usage: python3 -I p14ft.py <runs dir> <run> <script> <seeds>"""
import json, math, sys, os
root, run, sc, seeds = sys.argv[1], sys.argv[2], sys.argv[3], [int(x) for x in sys.argv[4].split(',')]
D = 180 / math.pi
def dot(a, b): return sum(x * y for x, y in zip(a, b))
def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def unit(a): m = math.sqrt(dot(a, a)); return [x / m for x in a]
fts = []; down = []; roll = []; pitch = []
for seed in seeds:
    rides = {}
    for line in open(os.path.join(root, run, f'big_s{seed}.jsonl')):
        if f'"script":"{sc}"' not in line: continue
        k = line[9:line.index('"', 9)]
        if k not in ('b', 'summary', 'pp'): continue
        r = json.loads(line); rd = rides.setdefault(r['wave'], {})
        if k == 'b': rd.setdefault('b', {})[round(r['tS'] * 60)] = r
        else: rd[k] = r
    for w, rd in rides.items():
        sm = rd.get('summary') or {}
        if sm.get('stand') is None or not (rd.get('pp') or {}).get('placed'): continue
        B = rd.get('b', {})
        if 0 not in B: continue
        l0 = cross(B[0]['bu'], B[0]['bf'])
        if abs(l0[1]) < math.sin(3 / D): continue
        tf = sm.get('fellAfterStand'); kend = 180 if tf is None else min(180, round(tf * 60) - 1)
        for k in range(15, kend + 1):
            b = B.get(k)
            if not b or (b.get('ff') or 0) < 0.2: continue
            sx, sz = b['sl']; n = unit([-sx, 1, -sz]); s = unit([(1 if i == 1 else 0) - n[1] * n[i] for i in range(3)]); t = cross(n, s)
            f = b['bf']; bu = b['bu']; left = cross(bu, f)
            ft = dot(f, t); fts.append(abs(ft))
            fp = unit([dot(f, s), dot(f, t)])   # heading in the face plane
            down.append(math.degrees(math.atan2(abs(fp[1]), -fp[0])))  # 0 = straight down the fall line
            beta = math.atan2(dot(bu, s), dot(bu, n)) * D
            # beta's parts: the rotation about t taken by roll about f and by pitch about left
            roll.append(beta * abs(ft)); pitch.append(beta * abs(dot(left, t)))
fts.sort(); down.sort()
q = lambda xs, p: xs[int(p * (len(xs) - 1))]
print(f'{run} {sc}: steps {len(fts)}; |f.t| p10 {q(fts,.1):.2f} p50 {q(fts,.5):.2f} p90 {q(fts,.9):.2f}; share |f.t| < 0.5: {sum(x < 0.5 for x in fts)/len(fts):.2f}; heading from the fall line (down) p10 {q(down,.1):.0f} p50 {q(down,.5):.0f} p90 {q(down,.9):.0f} deg')
