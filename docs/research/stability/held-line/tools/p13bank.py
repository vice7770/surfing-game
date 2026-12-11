# 3.9q phase 14: the coordinator's read of phase 13's rows by bank into the face (post hoc), committed as written
# (scratch copy dated 2026-12-11 04:03-04:04 UTC); phase 14 reproduces it as its first control. Run with python3 -I.
# Across the path, in the face's own plane: does the game's water hold the line at any bank into the face? (coordinator's read)
import json, math, sys, os, collections
root, run, sc, seeds = sys.argv[1], sys.argv[2], sys.argv[3], [int(x) for x in sys.argv[4].split(',')]
T0, T1 = float(sys.argv[5]), float(sys.argv[6])
AX = sys.argv[7] if len(sys.argv) > 7 else 'u'
G = 9.81; D = 180 / math.pi
PARTS = ('Fb', 'Fp', 'Fam', 'Frad', 'Ffr', 'Fbed', 'Ffin', 'Frl', 'Ffro', 'Fsuc')
def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def dot(a, b): return sum(x*y for x, y in zip(a, b))
def unit(a): m = math.sqrt(dot(a, a)); return [x / m for x in a]
acc = collections.defaultdict(lambda: collections.defaultdict(float)); cnt = collections.Counter()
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
        tf = sm.get('fellAfterStand')
        for prev, b in zip(B, B[1:]):
            t = b['tS']
            if t < T0 or t > T1 or (tf is not None and t >= tf): continue
            if (b.get('ff') or 0) < 0.2: continue          # on the face only
            sx, sz = b['sl']; n = unit([-sx, 1, -sz])
            face = math.acos(max(-1, min(1, n[1]))) * D
            M = b['mb'] + b['mr']
            v = [(b['mb'] * b['vb'][i] + b['mr'] * b['vr'][i]) / M for i in range(3)]
            vf = [v[i] - dot(v, n) * n[i] for i in range(3)]; p = unit(vf)
            s = unit([(0 if i != 1 else 1) - n[1] * n[i] for i in range(3)])   # up the face, in its plane
            u = list(cross(n, p))
            if dot(u, s) < 0: u = [-x for x in u]
            if AX == 's': u = s                                   # straight up the face, in its plane
            Gu = -M * G * u[1]
            Wu = sum(dot(b[k], u) for k in PARTS) + dot(b.get('Fbod', [0, 0, 0]), u)
            Pu = dot(b['Fp'], u) + dot(b['Fam'], u) + dot(b['Frad'], u) + dot(b['Fb'], u)  # hull group + buoyancy
            dt = t - prev['tS']
            a = [(b['mb'] * (b['vb'][i] - prev['vb'][i]) + b['mr'] * (b['vr'][i] - prev['vr'][i])) / dt for i in range(3)]
            Mau = dot(a, u)
            bu = b['bu']; beta = math.atan2(dot(bu, s), dot(bu, n)) * D      # bank into the face: + downhill rail up
            along = math.degrees(math.acos(max(-1, min(1, abs(dot(p, s))))))  # path angle from the fall line
            bn = next(lbl for lo, hi, lbl in ((-90, 0, 'b<0'), (0, 5, '0-5'), (5, 10, '5-10'), (10, 15, '10-15'), (15, 20, '15-20'), (20, 25, '20-25'), (25, 30, '25-30'), (30, 90, '>=30')) if lo <= beta < hi)
            e = acc[bn]; cnt[bn] += 1
            d = unit([n[0], 0, n[2]]); vw = [v[i] - (b.get('cs') or 0) * d[i] for i in range(3)]
            e['vws'] += dot(vw, s); e['vwalong'] += math.sqrt(max(0, dot(vw, vw) - dot(vw, n) ** 2 - dot(vw, s) ** 2))
            e['Gu'] += Gu; e['Wu'] += Wu; e['Pu'] += Pu; e['fin'] += dot(b['Ffin'], u); e['Mau'] += Mau; e['face'] += face; e['along'] += along; e['speed'] += math.sqrt(dot(v, v))
print(f'{run} {sc} seeds {seeds}, tS {T0}-{T1}, on the face (ff >= 0.2), standing; across the path in the face plane, + up the face')
print(f'axis {AX}: bank into face | steps | face slope | path from fall line | speed | wave-frame speed up the face | along the face | gravity | water | (hull+buoy) | fins | water+gravity | M a')
for bn in ('b<0', '0-5', '5-10', '10-15', '15-20', '20-25', '25-30', '>=30'):
    k = cnt[bn]
    if not k: continue
    m = {x: y / k for x, y in acc[bn].items()}
    print(f"{bn:>6} | {k:5d} | {m['face']:5.1f} | {m['along']:5.1f} | {m['speed']:5.1f} | {m['vws']:5.1f} | {m['vwalong']:5.1f} | {m['Gu']:7.1f} | {m['Wu']:7.1f} | {m['Pu']:7.1f} | {m['fin']:6.1f} | {m['Wu']+m['Gu']:7.1f} | {m['Mau']:7.1f}")
