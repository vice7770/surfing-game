"""3.9q phase 14 (post hoc, not registered): how the held-bank rides fall. usage: python3 -I p14falls.py <runs dir> <run> <scripts> <seeds>"""
# the last 0.25 s. Rides as p14read (U.7's 15).
import json, math, sys, os, collections
root, run, scripts, seeds = sys.argv[1], sys.argv[2], sys.argv[3].split(','), [int(x) for x in sys.argv[4].split(',')]
D = 180 / math.pi
def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
for sc in scripts:
    tfs = []; causes = collections.Counter(); toward = collections.Counter(); dec = []; cA = []; cAl = []; pitch = []; fts = collections.Counter()
    for seed in seeds:
        rides = {}
        for line in open(os.path.join(root, run, f'big_s{seed}.jsonl')):
            if f'"script":"{sc}"' not in line: continue
            k = line[9:line.index('"', 9)]
            if k not in ('b', 'w', 'summary', 'pp', 'f'): continue
            r = json.loads(line)
            if r.get('script') != sc: continue
            rd = rides.setdefault(r['wave'], {})
            if k in ('b', 'w'): rd.setdefault(k, {})[round(r['tS'] * 60)] = r
            elif k == 'f': rd.setdefault('f', []).append(r)
            else: rd[k] = r
        for w, rd in rides.items():
            sm = rd.get('summary') or {}
            if sm.get('stand') is None or not (rd.get('pp') or {}).get('placed'): continue
            B = rd.get('b', {})
            if 0 not in B: continue
            l0 = cross(B[0]['bu'], B[0]['bf'])
            if abs(l0[1]) < math.sin(3 / D): continue
            tf = sm.get('fellAfterStand')
            if tf is None: continue
            tfs.append(tf); causes[sm.get('cause')] += 1
            W = rd.get('w', {}); ks = sorted(k for k in W if k < round(tf * 60))
            if ks:
                lw = W[ks[-1]]
                toward[lw.get('cT')] += 1; cA.append(lw.get('cA')); cAl.append(lw.get('cAl'))
            kl = max((k for k in B if k < round(tf * 60)), default=None)
            k0 = max((k for k in B if k <= (kl or 0) - 15), default=None)
            if kl is not None and k0 is not None:
                b1, b0 = B[kl], B[k0]
                v1 = math.hypot(*b1['vb']); v0 = math.hypot(*b0['vb'])
                dec.append((v1 - v0) / ((kl - k0) / 60))
                # the board's nose pitch against the horizon at the last step, deg (+ nose up)
                pitch.append(math.asin(max(-1, min(1, b1['bf'][1]))) * D)
            for fr in rd.get('f', [])[:1]:
                fts[fr.get('ft')] += 1
    tfs.sort(); dec.sort(); pitch.sort()
    q = lambda xs, p: (xs[int(p * (len(xs) - 1))] if xs else None)
    g = lambda x, n=2: '-' if x is None else f'{x:.{n}f}'
    print(f"- `{sc}`: falls {len(tfs)}; tS p25/p50/p75 {g(q(tfs,.25))} / {g(q(tfs,.5))} / {g(q(tfs,.75))} s; causes {dict(causes)}; first fall row's kind {dict(fts)}; "
          f"capture point toward {dict(toward)}; |across| p50 {g(q(sorted(abs(x) for x in cA if x is not None), .5), 3)} m, |along| p50 {g(q(sorted(abs(x) for x in cAl if x is not None), .5), 3)} m; "
          f"board speed change over its last 0.25 s p50 {g(q(dec,.5),1)} m/s2; nose pitch at the last step p50 {g(q(pitch,.5),1)} deg")
