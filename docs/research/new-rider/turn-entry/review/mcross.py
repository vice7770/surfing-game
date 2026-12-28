"""Per ride, the first time after the stick (tS 1.0) that M = -side*o.rRider passes 55 and 60 N.m, b1/A0 and A2 (Big vb,
seeds 1-3), per stance; rides that fall or never cross before tS 2.0 are counted apart."""
import json, os, sys, statistics as st, collections
runs = sys.argv[1]
for v in ('A0', 'A2'):
    O = collections.defaultdict(dict); F = collections.defaultdict(dict)
    for s in (1, 2, 3):
        for l in open(os.path.join(runs, 'b1', v, f'big_s{s}.jsonl')):
            r = json.loads(l)
            if r.get('kind') not in ('o', 'f') or 'wave' not in r: continue
            sc = r['script']
            if not (sc.endswith(':left') or sc.endswith(':right')): continue
            (O if r['kind'] == 'o' else F)[(s, r['wave'], sc)][round(r['tS'] * 60)] = r
    for stc in ('none', 'compress', 'crouch'):
        out = []
        for thr in (55, 60):
            t, never = [], 0
            for k in O:
                if not k[2].startswith(stc + ':'): continue
                sg = 1 if k[2].endswith('left') else -1; hit = None
                for i in range(60, 121):
                    f = F[k].get(i); o = O[k].get(i)
                    if f is None or f['ph'] != 'standing' or o is None: break
                    if -sg * o['rRider'] >= thr: hit = (i - 60) / 60; break
                if hit is None: never += 1
                else: t.append(hit)
            q = sorted(t)
            out.append(f">={thr}: median +{st.median(t):.2f} s (p25 {q[len(q)//4]:.2f}, p75 {q[3*len(q)//4]:.2f}, n {len(t)}, none {never})")
        print(v, stc, ' | '.join(out))
