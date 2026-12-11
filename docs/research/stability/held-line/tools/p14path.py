"""3.9q phase 14 (post hoc, not registered): the forces along the ground path (p horizontal, so gravity has no part along it).
usage: python3 -I p14path.py <runs dir> <run> <scripts> <seeds>"""
import json, math, sys, os, collections
root, run, scripts, seeds = sys.argv[1], sys.argv[2], sys.argv[3].split(','), [int(x) for x in sys.argv[4].split(',')]
G = 9.81; D = 180 / math.pi
def dot(a, b): return sum(x * y for x, y in zip(a, b))
def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def unit(a): m = math.sqrt(dot(a, a)); return [x / m for x in a]
PARTS = {'pressure': ('Fp',), 'friction': ('Ffr',), 'fins': ('Ffin',), 'rest': ('Fb', 'Fam', 'Frad', 'Fbed', 'Frl', 'Ffro', 'Fsuc', 'Fbod', 'Fhd')}
for win in ((15, 30), (15, 180)):
    print(f'window tS {win[0]/60:.2f}-{win[1]/60:.2f} s')
    for sc in scripts:
        acc = collections.defaultdict(list)
        for seed in seeds:
            rides = {}
            for line in open(os.path.join(root, run, f'big_s{seed}.jsonl')):
                if f'"script":"{sc}"' not in line: continue
                k = line[9:line.index('"', 9)]
                if k not in ('b', 'summary', 'pp'): continue
                r = json.loads(line)
                if r.get('script') != sc: continue
                rd = rides.setdefault(r['wave'], {})
                if k == 'b': rd.setdefault('b', {})[round(r['tS'] * 60)] = r
                else: rd[k] = r
            for w, rd in rides.items():
                sm = rd.get('summary') or {}
                if sm.get('stand') is None or not (rd.get('pp') or {}).get('placed'): continue
                B = rd.get('b', {})
                if 0 not in B: continue
                l0 = cross(B[0]['bu'], B[0]['bf'])
                if abs(l0[1]) < math.sin(3 / D): continue
                tf = sm.get('fellAfterStand'); kend = win[1] if tf is None else min(win[1], round(tf * 60) - 1)
                for k in range(win[0], kend + 1):
                    b, pv = B.get(k), B.get(k - 1)
                    if not b or not pv or (b.get('ff') or 0) < 0.2: continue
                    M = b['mb'] + b['mr']
                    v = [(b['mb'] * b['vb'][i] + b['mr'] * b['vr'][i]) / M for i in range(3)]
                    p = unit([v[0], 0, v[2]])
                    a = [(b['mb'] * (b['vb'][i] - pv['vb'][i]) + b['mr'] * (b['vr'][i] - pv['vr'][i])) * 60 for i in range(3)]
                    acc['Map'].append(dot(a, p))
                    for nm, keys in PARTS.items(): acc[nm].append(sum(dot(b.get(x, [0, 0, 0]), p) for x in keys))
                    acc['sp'].append(math.hypot(b['vb'][0], b['vb'][2]))
        m = lambda x: (sum(acc[x]) / len(acc[x])) if acc[x] else float('nan')
        print(f"- `{sc}`: steps {len(acc['Map'])}; M a along the path {m('Map'):.0f} N; water along it: pressure {m('pressure'):.0f}, friction {m('friction'):.0f}, fins {m('fins'):.0f}, the rest {m('rest'):.0f}; ground speed mean {m('sp'):.1f} m/s")
