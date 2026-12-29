"""What a turn costs on the waves: python3 price.py <regular expression on the name> <waves.jsonl> …     (rows of waves.ts, live seas)
Each ride's turning (nose faster than 25 deg/s, from the stick on until 0.8 s after it is back) is cut where the steepness of the water under the feet passes 6, 12 and 20 deg. For each part:
the way round, the speed over the ground lost per 10 deg of the nose, as a share of the speed; the same through the water; and the split of the loss in m/s2: all of it, what the slope gave
(g x sin of the fall along the way), and the rest (drag). Sums over a ride's parts, middle over a wave's rides, then over waves."""
import json, math, re, statistics as st, sys
pat, G = re.compile(sys.argv[1]), 9.81
BINS = ((0, 6, 'flat, under 6°'), (6, 12, '6° to 12°'), (12, 20, '12° to 20°'), (20, 90, 'over 20°'))
cells, whole = {}, {}
for f in sys.argv[2:]:
    for l in open(f):
        r = json.loads(l)
        if r['kind'] == 'sea': c = {k: i for i, k in enumerate(r['columns'])}; sea = (r['swell'], r['seed']); continue
        if r['kind'] != 'ride' or not pat.search(r['name']) or len(r['rows']) < 60: continue
        out = float(r['name'].split()[-1]); g = lambda q, k: q[c[k]]
        q = [z for z in r['rows'] if .85 <= g(z, 't') <= .85 + out + .8]; parts = {}
        for a, b in zip(q[::3], q[3::3]):
            dt = g(b, 't') - g(a, 't'); d = (g(b, 'round') - g(a, 'round') + 180) % 360 - 180
            if dt <= 0 or d / dt < 25 or g(a, 'ground') < 2: continue
            for key in (next(x[2] for x in BINS if x[0] <= g(a, 'steep') < x[1]), 'all'):
                p = parts.setdefault(key, [0] * 6); v = g(a, 'ground')
                p[0] += d; p[1] += math.log(v / max(.5, g(b, 'ground'))); p[2] += math.log(max(.5, g(a, 'through')) / max(.5, g(b, 'through')))
                p[3] += dt; p[4] += v - g(b, 'ground'); p[5] += G * math.sin(math.radians(g(a, 'down'))) * dt
        for key, p in parts.items():
            if p[0] >= 8: cells.setdefault((sea[0], key), {}).setdefault((sea, r['wave']), []).append((p[0], 100 * p[1] / p[0] * 10, 100 * p[2] / p[0] * 10, p[4] / p[3], p[5] / p[3], (p[4] + p[5]) / p[3], g(q[0], 'ground')))
print('| Sea | Water under the feet | Waves, rides | Way round | Over the ground, per 10° | Through the water, per 10° | Lost, m/s² | Slope gave | Drag |\n|---|---|---|---|---|---|---|---|---|')
for sw in ('medium', 'big'):
    for key in [b[2] for b in BINS] + ['all']:
        x = cells.get((sw, key))
        if not x: continue
        m = [st.median(st.median(y[i] for y in w) for w in x.values()) for i in range(7)]
        print(f"| {sw} | {key} | {len(x)}, {sum(map(len, x.values()))} | {m[0]:.0f}° | {m[1]:.1f} % | {m[2]:.1f} % | {m[3]:.1f} | {m[4]:.1f} | {m[5]:.1f} |")
