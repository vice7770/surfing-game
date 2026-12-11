# 3.9q phase 14: the coordinator's read of phase 13's rows by bank into the face (post hoc), committed as written
# (scratch copy dated 2026-12-11 04:03-04:04 UTC); phase 14 reproduces it as its first control. Run with python3 -I.
# Robustness of the bank read: rides per bin, runs of steady bank, and the within-ride relation.
import json, math, sys, os, collections
root, run, sc, seeds = sys.argv[1], sys.argv[2], sys.argv[3], [int(x) for x in sys.argv[4].split(',')]
G = 9.81; D = 180 / math.pi
PARTS = ('Fb', 'Fp', 'Fam', 'Frad', 'Ffr', 'Fbed', 'Ffin', 'Frl', 'Ffro', 'Fsuc', 'Frw')
def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def dot(a, b): return sum(x*y for x, y in zip(a, b))
def unit(a): m = math.sqrt(dot(a, a)); return [x / m for x in a]
ridesIn = collections.defaultdict(set); runs = []; within = []; frac = collections.Counter(); clos = []
for seed in seeds:
    rides = collections.defaultdict(dict)
    for line in open(os.path.join(root, run, f'big_s{seed}.jsonl')):
        if f'"script":"{sc}"' not in line: continue
        r = json.loads(line); k = r['kind']; rd = rides[r['wave']]
        if k == 'b': rd.setdefault('b', []).append(r)
        elif k in ('summary', 'pp'): rd[k] = r
    for w, rd in rides.items():
        sm = rd.get('summary') or {}; pp = rd.get('pp') or {}
        if sm.get('stand') is None or not pp.get('placed'): continue
        B = sorted(rd.get('b', []), key=lambda r: r['tS'])
        if not B or abs(B[0]['tS']) > 1e-6: continue
        l0 = cross(B[0]['bu'], B[0]['bf'])
        if abs(l0[1]) < math.sin(3 / D): continue
        tf = sm.get('fellAfterStand'); cur = 0; pts = []
        for prev, b in zip(B, B[1:]):
            t = b['tS']
            if t < 0.25 or t > 3 or (tf is not None and t >= tf) or (b.get('ff') or 0) < 0.2:
                if cur: runs.append(cur); cur = 0
                continue
            sx, sz = b['sl']; n = unit([-sx, 1, -sz]); s = unit([(1 if i == 1 else 0) - n[1] * n[i] for i in range(3)])
            M = b['mb'] + b['mr']; beta = math.atan2(dot(b['bu'], s), dot(b['bu'], n)) * D
            face = math.acos(n[1]) * D
            Ws = sum(dot(b[k], s) for k in PARTS) + dot(b.get('Fbod', [0, 0, 0]), s); Gs = -M * G * s[1]
            a = [(b['mb'] * (b['vb'][i] - prev['vb'][i]) + b['mr'] * (b['vr'][i] - prev['vr'][i])) / (t - prev['tS']) for i in range(3)]
            clos.append((Ws + Gs, dot(a, s)))
            lvl = beta - face   # + past level
            bn = 'flat-ish (<10)' if beta < 10 else 'mid (10-20)' if beta < 20 else 'about level or more (>=20)'
            ridesIn[bn].add((seed, w)); frac[bn] += 1
            if beta >= 20: cur += 1
            elif cur: runs.append(cur); cur = 0
            pts.append((beta, Ws / (-Gs)))
        if cur: runs.append(cur)
        if len(pts) > 20:
            xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; mx = sum(xs) / len(xs); my = sum(ys) / len(ys)
            sxx = sum((x - mx) ** 2 for x in xs)
            if sxx > 1: within.append(sum((x - mx) * (y - my) for x, y in pts) / sxx)
tot = sum(frac.values())
print(f'{run} {sc}: steps {tot}')
for bn in ('flat-ish (<10)', 'mid (10-20)', 'about level or more (>=20)'):
    print(f'  {bn}: {frac[bn]} steps ({100 * frac[bn] / tot:.0f} %), from {len(ridesIn[bn])} rides')
runs.sort()
print(f'  runs banked >= 20 deg: {len(runs)}; longest {max(runs) / 60:.2f} s; p50 {runs[len(runs) // 2] / 60:.2f} s; runs over 0.25 s: {sum(r > 15 for r in runs)}')
within.sort()
print(f'  within-ride slope of (water up the face / gravity down it) per degree of bank: rides {len(within)}, p25 {within[len(within) // 4]:.4f}, p50 {within[len(within) // 2]:.4f}, p75 {within[3 * len(within) // 4]:.4f}; positive in {sum(x > 0 for x in within)}')
k = sum(x * y for x, y in clos) / sum(x * x for x, y in clos); res = sorted(abs(y - x) for x, y in clos)
print(f'  closure on s (with Frw): slope {k:.4f}, residual p50 {res[len(res) // 2]:.2f} N, p90 {res[int(0.9 * len(res))]:.2f} N')
