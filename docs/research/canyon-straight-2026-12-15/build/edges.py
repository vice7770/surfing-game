# edges.py <rows.jsonl> ... : the two open side edges, read from a build-probe run's crest lines as scripts/crest-angle-report.ts reads
# them (it cannot run version B with these switches): at the station 12 m inside each open edge, every crest's local angle to the beach
# (least squares over the columns within 10 m of it), and the edge chevron: past the edge the water is drawn as the tank's mirror image,
# so a crest leaning a degrees at the station is drawn as a chevron 2a degrees from straight. By band of distance from the waterline;
# the median and the 90th percentile of the chevron, and how many crest readings. Crests 0.5 m high or more.
import json, sys, math, statistics as st
def load(f):
    rows = [json.loads(l) for l in open(f)]
    return rows[0], [r for r in rows if r['kind'] == 'line']
def fit(p):
    n = len(p); mx = sum(a for a, _ in p) / n; mz = sum(b for _, b in p) / n
    sxx = sum((a - mx) ** 2 for a, _ in p); return sum((a - mx) * (b - mz) for a, b in p) / sxx
def q(v, p):
    v = sorted(v); return v[min(len(v) - 1, int(p * len(v)))] if v else float('nan')
BANDS = ('seaward of 150 m', '150 to 100 m', '100 to 50 m', 'inside 50 m')
for f in sys.argv[1:]:
    cfg, rows = load(f); xs = cfg['xs']; out = {}
    for side, edge in (('-x edge', -200), ('+x edge', 200)):
        # the window is 400 m wide: the station lies 12 m inside each open edge
        station = edge + (12 if edge < 0 else -12)
        near = [i for i, x in enumerate(xs) if abs(x - station) <= 10]
        i0 = min(near, key=lambda i: abs(xs[i] - station))
        for r in rows:
            for c in r['cols'][i0]:
                if c[1] < 0.5: continue
                line = {i0: c}
                for d in (1, -1):
                    i = i0; z = c[0]
                    while i + d in near:
                        cand = r['cols'][i + d]
                        if not cand: break
                        b = min(cand, key=lambda k: abs(k[0] - z))
                        if abs(b[0] - z) > 6: break
                        z = b[0]; i += d; line[i] = b
                if len(line) < 3: continue
                a = math.degrees(math.atan(fit([(xs[i], line[i][0]) for i in line])))
                zc = c[0]; band = BANDS[0] if zc < -150 else BANDS[1] if zc < -100 else BANDS[2] if zc < -50 else BANDS[3]
                out.setdefault((side, band), []).append(a)
    print(f.split('/')[-1], cfg['swell'], 'seed', cfg['seed'], 'line', cfg.get('line'))
    for side in ('-x edge', '+x edge'):
        for band in BANDS:
            v = out.get((side, band))
            if v: print('   %s, %-17s chevron median %4.1f deg, 90th percentile %4.1f deg; the crest leans %+5.1f deg at the median (%d readings)' % (side, band + ':', 2 * st.median(abs(a) for a in v), 2 * q([abs(a) for a in v], 0.9), st.median(v), len(v)))
