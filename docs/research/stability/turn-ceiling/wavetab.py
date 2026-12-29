"""The wave rides of waves.ts: python3 wavetab.py rules|steady <files>
rules:  per wave size, stance and rule: rides, falls (within the 1.5 s after the stick went back or before), the best 0.5 s pull (nose turning x speed over the ground), degrees round toward
        the wave, speed through the water kept, the largest roll. Middle over a wave's rides is one ride here (one surfer a wave and arm); the table gives the middle over waves.
steady: where the lean and the roll stand still for 0.2 s (under 3 deg of change) with the feet loaded: pull against tan(roll), beside the level-water rule (0.71 + 0.029 v) tan(roll)."""
import json, math, re, statistics as st, sys
mode, files = sys.argv[1], sys.argv[2:]
rides = []
for f in files:
    c = {}
    for l in open(f):
        r = json.loads(l)
        if r['kind'] == 'sea': sea = f"{r['swell']}{r['seed']}"; c = {k: i for i, k in enumerate(r['columns'])}
        elif r['kind'] == 'ride' and r['rows']: r['sea'] = sea; r['c'] = c; rides.append(r)
med = lambda x: st.median(x) if x else float('nan')
def best(v, n): return max((sum(v[i:i + n]) / n for i in range(len(v) - n + 1)), default=float('nan'))
if mode == 'rules':
    out = {}
    for r in rides:
        c = r['c']; rows = r['rows']; g = lambda k, a=0.85, b=9: [q[c[k]] for q in rows if a <= q[0] < b]
        t = g('through', .8, .9); e = g('through', 2.3, 2.4); rd = g('round')
        out.setdefault((r['sea'][:-1], r['name']), []).append((r['sea'], r['wave'], r['fell'], best(g('pull', .85, 2.6), 30), max(rd) - rd[0] if rd else float('nan'), t[0] if t else float('nan'), e[0] if e else float('nan'), max(g('roll'), default=0), max(g('lean'), default=0), min(g('reserve'), default=0)))
    print('size    arm                      waves  down   pull0.5  round  v at 0.8  v at 2.3  roll most  lean most  reserve least')
    for k in sorted(out):
        x = out[k]; print(f"{k[0]:7} {k[1]:24} {len(x):4}  {sum(q[2] is not None for q in x):4}   {med([q[3] for q in x]):6.2f} {med([q[4] for q in x]):6.0f} {med([q[5] for q in x]):8.1f} {med([q[6] for q in x if q[6] == q[6]]):9.1f} {med([q[7] for q in x]):9.0f} {med([q[8] for q in x]):9.0f} {med([q[9] for q in x]):9.2f}")
else:
    cells = {}
    for r in rides:
        c = r['c']; rows = [q for q in r['rows'] if q[0] >= .9]; i = 0
        while i + 12 <= len(rows):
            w = rows[i:i + 12]; col = lambda k: [q[c[k]] for q in w]; roll, lean = col('roll'), col('lean')
            if max(roll) - min(roll) < 3 and max(lean) - min(lean) < 3 and min(roll) > 18 and .8 < st.mean(col('load')) < 2.5 and max(map(abs, col('slip'))) < 12:
                v = st.mean(col('through')); ro = st.mean(roll); p = st.mean(col('pull')); a = math.radians(ro); ti = st.mean(col('tilt')); fit = (.71 + .029 * min(v, 9)) * math.tan(a)
                key = (r['sea'][:-1], int(ro // 8) * 8); cells.setdefault(key, []).append((p / math.tan(a), p / fit, v, st.mean(col('ground')), ti, p, r['sea'], r['wave'])); i += 12
            else: i += 3
    print('size    roll    pieces waves  pull   pull/tan(roll)  against the level rule  through  ground  tilt of the water')
    for k in sorted(cells):
        x = cells[k]; print(f"{k[0]:7} {k[1]:2}-{k[1] + 8:2} {len(x):6} {len(set((q[6], q[7]) for q in x)):5} {med([q[5] for q in x]):6.2f} {med([q[0] for q in x]):10.2f} {med([q[1] for q in x]):18.2f} {med([q[2] for q in x]):14.1f} {med([q[3] for q in x]):8.1f} {med([q[4] for q in x]):8.1f}")
