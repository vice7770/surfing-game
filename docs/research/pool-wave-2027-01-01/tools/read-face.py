"""read-face.py <face.json>…: what each wave offers, from pool-wave.mjs MODE=face. One line a wave, then the middle of all of them.
V: how fast the white's end runs over ground, along x and in to the beach; angle: between the white's way and the crest's line (peel); slope in degrees."""
import json, sys, math
def q(v, p):
    v = sorted(x for x in v if x is not None and x == x)
    if not v: return float('nan')
    k = (len(v) - 1) * p; a = int(k); b = min(a + 1, len(v) - 1)
    return v[a] + (v[b] - v[a]) * (k - a)
deg = lambda s: math.degrees(math.atan(s))
skip = float(next((a.split('=')[1] for a in sys.argv if a.startswith('skip=')), 0))
for f in [a for a in sys.argv[1:] if a.endswith('.json')]:
    d = json.load(open(f)); sea = d['sea']; way = sea['way']; A = sea['ahead']; x0 = sea['start']['x']
    print(f"== {f.split('/')[-1]}: {sea['spot']} {sea['swell']} seed {sea['seed']} Hs {sea['hs']:.2f} Tp {sea['tp']:.1f}; start {sea['start']}; spin {sea['spin']:.0f} s, all {sea['seconds']:.0f} s")
    allv = {k: [] for k in ['V', 'vx', 'vz', 'c', 'peel', 'H', 'mid', 'steep', 'long', 'mid4', 'steep4', 'H4', 'secs']}
    for w in d['waves']:
        R = [r for r in w['rows'] if (r[1] - x0) * way >= 2]
        if len(R) < 15 or w['born'] - sea['first'] < skip: continue
        V, vx, vz, peel = [], [], [], []
        for i in range(0, len(R) - 10):
            a, b = R[i], R[i + 10]; dt = b[0] - a[0]
            if dt <= 0 or dt > 1.6: continue
            u, v = (b[1] - a[1]) * way / dt, (b[2] - a[2]) / dt
            vx.append(u); vz.append(v); V.append(math.hypot(u, v))
        col = lambda ahead, k: [r[3 + 5 * A.index(ahead) + k] for r in R]
        c = col(4, 4)
        vals = {'V': q(V, .5), 'vx': q(vx, .5), 'vz': q(vz, .5), 'c': q(c, .5), 'H': q(col(2, 0), .5), 'steep': deg(q(col(2, 1), .5)), 'mid': deg(q(col(2, 2), .5)), 'long': q(col(2, 3), .5), 'H4': q(col(6, 0), .5), 'steep4': deg(q(col(6, 1), .5)), 'mid4': deg(q(col(6, 2), .5)), 'secs': R[-1][0] - R[0][0]}
        vals['peel'] = math.degrees(math.asin(min(1, vals['c'] / vals['V']))) if vals['V'] > 0 else float('nan')
        for k in allv: allv[k].append(vals[k])
        print(f"  wave {w['n']:2d} born {w['born'] - sea['first']:5.1f} s: white from x {R[0][1]:.0f} to {R[-1][1]:.0f}, z {R[0][2]:.0f} to {R[-1][2]:.0f} in {vals['secs']:.1f} s; V {vals['V']:.1f} (along {vals['vx']:.1f}, in {vals['vz']:.1f}) crest {vals['c']:.1f} m/s, peel {vals['peel']:.0f}°; 2 m ahead: {vals['H']:.2f} m high, {vals['mid']:.0f}° middle, {vals['steep']:.0f}° steepest, {vals['long']:.1f} m long; 6 m ahead: {vals['H4']:.2f} m, {vals['mid4']:.0f}°, {vals['steep4']:.0f}°")
    if allv['V']:
        print('  the middle of', len(allv['V']), 'waves:', ', '.join(f"{k} {q(v, .5):.2f} ({min(v):.2f}-{max(v):.2f})" for k, v in allv.items()))
