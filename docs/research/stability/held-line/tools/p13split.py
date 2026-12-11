# 3.9q phase 15: the coordinator's split of the tilt toward the top of the face into the nose's and the rail's parts (its review
# of phase 14, scratch copy dated 2026-12-11 04:57 UTC), committed as written. Run with python3 -I.
# Split the tilt toward the top of the face (beta) into the nose's part and the rail's part, per beta bin (coordinator's check)
import json, math, sys, os, collections
root, run, sc, seeds = sys.argv[1], sys.argv[2], sys.argv[3], [int(x) for x in sys.argv[4].split(',')]
D = 180 / math.pi
def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def dot(a, b): return sum(x*y for x, y in zip(a, b))
def unit(a): m = math.sqrt(dot(a, a)); return [x / m for x in a]
acc = collections.defaultdict(lambda: collections.defaultdict(list))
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
        for b in B:
            t = b['tS']
            if t < 0.25 or t > 3 or (tf is not None and t >= tf) or (b.get('ff') or 0) < 0.2: continue
            sx, sz = b['sl']; n = unit([-sx, 1, -sz]); s = unit([(1 if i == 1 else 0) - n[1] * n[i] for i in range(3)])
            bu = b['bu']; f = b['bf']
            fp = unit([f[i] - dot(f, n) * n[i] for i in range(3)])      # the board's nose direction in the face's plane
            lp = list(cross(n, fp))                                     # its side direction in the face's plane
            beta = math.atan2(dot(bu, s), dot(bu, n)) * D
            # bu.s = (bu.fp)(fp.s) + (bu.lp)(lp.s): the nose's part and the rail's part of the tilt toward the top of the face
            nose = dot(bu, fp) * dot(fp, s); rail = dot(bu, lp) * dot(lp, s)
            psi = math.degrees(math.acos(max(-1, min(1, -dot(fp, s)))))
            bn = next(lbl for lo, hi, lbl in ((-90, 0, 'b<0'), (0, 10, '0-10'), (10, 20, '10-20'), (20, 30, '20-30'), (30, 90, '>=30')) if lo <= beta < hi)
            e = acc[bn]; e['nose'].append(nose); e['rail'].append(rail); e['psi'].append(psi)
            e['pitch'].append(-math.degrees(math.asin(max(-1, min(1, dot(bu, fp))))))   # + nose up off the face
            e['roll'].append(math.degrees(math.asin(max(-1, min(1, dot(bu, lp))))))
med = lambda xs: sorted(xs)[len(xs) // 2]
print(f'{run} {sc}: tilt toward the top of the face split into the nose part and the rail part (sin units; their sum is sin of the tilt)')
for bn in ('b<0', '0-10', '10-20', '20-30', '>=30'):
    e = acc[bn]
    if not e['nose']: continue
    mn = sum(e['nose']) / len(e['nose']); mr = sum(e['rail']) / len(e['rail'])
    share = mn / (mn + mr) if abs(mn + mr) > 1e-9 else float('nan')
    print(f"  beta {bn:>6}: steps {len(e['nose']):4d}  heading from straight down p50 {med(e['psi']):5.1f}  nose part {mn:+.3f}  rail part {mr:+.3f}  nose share {share:.2f}  pitch (nose up) p50 {med(e['pitch']):+5.1f}  roll p50 {med(e['roll']):+5.1f}")
