"""Coordinator's own read of the paired deep - tall rider roll moment on 3.9j b1/A0 (Big vb, seeds 1-3).
M toward the steer = -side * o.rRider (side +1 left, -1 right); I print both signs' medians at +0.5 s to check the sign.
Per ride: the median M over each 0.25 s window [a, a+0.25) of tS; a ride counts in a window if f.ph is standing on every
frame from tS 1.0 to the window's end. Paired with 'none' (tall) on the same seed, wave and side."""
import json, os, sys, statistics as st, collections
runs = sys.argv[1]
O = collections.defaultdict(dict); F = collections.defaultdict(dict)
for s in (1, 2, 3):
    for l in open(os.path.join(runs, 'b1', 'A0', f'big_s{s}.jsonl')):
        r = json.loads(l)
        if r.get('kind') not in ('o', 'f') or 'wave' not in r: continue
        sc = r.get('script', '')
        if not (sc.endswith(':left') or sc.endswith(':right')): continue
        k = (s, r['wave'], sc); i = round(r['tS'] * 60)
        (O if r['kind'] == 'o' else F)[k][i] = r
side = lambda sc: 1 if sc.endswith('left') else -1
m05 = [(-side(k[2]) * O[k][90]['rRider'], side(k[2]) * O[k][90]['rRider']) for k in O if k[2].startswith('compress') and 90 in O[k] and 'rRider' in O[k][90]]
print('Compress at tS 1.5: median(-side*rRider) %.1f, median(+side*rRider) %.1f, n %d' % (st.median([a for a, b in m05]), st.median([b for a, b in m05]), len(m05)))
def win(k, a):
    lo, hi = round(a * 60), round((a + 0.25) * 60)
    fr = [F[k].get(i) for i in range(60, hi)]
    if any(x is None or x['ph'] != 'standing' for x in fr): return None
    xs = [-side(k[2]) * O[k][i]['rRider'] for i in range(lo, hi) if i in O[k] and 'rRider' in O[k][i]]
    return st.median(xs) if xs else None
for a in (1.25, 1.5, 1.75, 2.0, 2.25):
    out = []
    for deep in ('compress', 'crouch'):
        d = []
        for k in O:
            if not k[2].startswith(deep + ':'): continue
            t = (k[0], k[1], 'none:' + k[2].split(':')[1])
            if t not in O: continue
            x, y = win(k, a), win(t, a)
            if x is not None and y is not None: d.append(x - y)
        out.append(f"{deep} - tall {st.median(d):+.1f} (n {len(d)})" if d else f"{deep} -")
    print(f"tS {a:.2f}-{a+0.25:.2f}: " + ' | '.join(out))
