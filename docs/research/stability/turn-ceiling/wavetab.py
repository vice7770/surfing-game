"""The wave rides of waves.ts: python3 wavetab.py rules|steady <files>
rules:  per wave size, stance and rule: rides, falls (within the 1.5 s after the stick went back or before), the best 0.5 s pull (nose turning x speed over the ground), degrees round toward
        the wave, speed over the ground at 0.8 and 2.5 s after the stand, the largest roll. Middle over a wave's rides is one ride here (one surfer a wave and arm); the table gives the middle over waves.
steady: where the lean and the roll stand still for 0.2 s (under 4 deg of change) with the feet loaded: the pull of the path against the level-water rule for that roll, and the lean against
        the one function.py tells for that pull, speed and length of the legs."""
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
        t = g('ground', .8, .9); e = g('ground', 2.5, 2.6); rd = g('round')
        out.setdefault((r['sea'][:-1], r['name']), []).append((r['sea'], r['wave'], r['fell'], best(g('pull', .85, 2.6), 30), max(rd) - rd[0] if rd else float('nan'), t[0] if t else float('nan'), e[0] if e else float('nan'), max(g('roll'), default=0), max(g('lean'), default=0), min(g('reserve'), default=0)))
    print('size    arm                        waves  down   pull0.5  round  v at 0.8  v at 2.5  roll most  lean most  reserve least')
    for k in sorted(out):
        x = out[k]; print(f"{k[0]:7} {k[1]:26} {len(x):4}  {sum(q[2] is not None for q in x):4}   {med([q[3] for q in x]):6.2f} {med([q[4] for q in x]):6.0f} {med([q[5] for q in x]):8.1f} {med([q[6] for q in x if q[6] == q[6]]):9.1f} {med([q[7] for q in x]):9.0f} {med([q[8] for q in x]):9.0f} {med([q[9] for q in x]):9.2f}")
else:
    import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from function import lean as told, push, L
    cells = {}
    for r in rides:
        c = r['c']; rows = [q for q in r['rows'] if q[0] >= .9]; i = 0; stance = r['name'].split()[1]
        while i + 12 <= len(rows):
            w = rows[i:i + 12]; col = lambda k: [q[c[k]] for q in w]; roll, lean, mean = col('roll'), col('lean'), lambda k: st.mean(col(k))
            if max(roll) - min(roll) < 4 and max(lean) - min(lean) < 4 and min(roll) > 18 and .8 < mean('load') < 2.5 and max(map(abs, col('slip'))) < 15:
                v, ro, p, le = mean('through'), mean('roll'), mean('path'), mean('lean'); legs = mean('legs') + (.02 if stance != 'stand' else 0)
                if p > .15: cells.setdefault((r['sea'][:-1], min(56, int(ro // 8) * 8)), []).append((mean('pull'), p, p / ((.71 + .029 * min(max(v, 6), 9)) * math.tan(math.radians(ro))), le, told(p, max(v, 6), legs), mean('press'), 1000 * push(p, max(v, 6)), v, mean('ground'), mean('tilt'), mean('load'), r['sea'], r['wave']))
                i += 12
            else: i += 3
    print('size    roll   pieces waves | nose pull, path pull, path pull / the level rule for that roll | lean, lean the function tells for the path pull, off by (spread) | push mm, told | through ground tilt load')
    for k in sorted(cells):
        x = cells[k]; m = [med([q[j] for q in x]) for j in range(11)]; e = [q[4] - q[3] for q in x]
        print(f"{k[0]:7} {k[1]:2}-{k[1] + 8:2} {len(x):6} {len(set((q[11], q[12]) for q in x)):5} | {m[0]:.2f} {m[1]:.2f} {m[2]:.2f} | {m[3]:.0f} {m[4]:.0f} {med(e):+.0f} ({st.pstdev(e):.0f}) | {m[5]:.0f} {m[6]:.0f} | {m[7]:.1f} {m[8]:.1f} {m[9]:+.0f} {m[10]:.2f}")
