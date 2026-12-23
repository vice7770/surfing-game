"""How rides with the cure still end on a slow board: python3 -I aft.py <arm letters: now|up> prefix seeds…
The last 2.5 s before each fall counted as slow: nose, speed through the water, metres ahead of the crest, slope, tilt across the board, lean, where the feet press, load, height above the trough."""
import json, sys, glob, re, statistics as st, collections, math
exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2]); src = open('cyc.py').read(); exec(src[src.index('def kind(r):'):src.index("print(len(both)")])
arm, prefix = sys.argv[1], sys.argv[2]; seeds = sys.argv[3:]
def flow(q, d):
    # the board's way over the ground less the water's: speed through the water along the nose
    way, v = math.radians(q[1]), q[2]; vx, vz = v * math.sin(way), v * math.cos(way); return vx, vz
rows = []
for s in seeds:
    for t in 'ab':
        f = f'runs/{prefix}{arm}{t}{s}.jsonl'
        try: L = open(f)
        except FileNotFoundError: continue
        for l in L:
            r = json.loads(l); p = r.get('plan')
            if r['kind'] != 'approach' or not p or r['end'] == 'cut off': continue
            c = r['climb'][min(2, len(r['climb']) - 1)]
            if not (c[2] >= (3.5 if prefix[1] == 'm' else 7) and (c[6] or 0) >= 1 and c[19] < .5): continue
            if r['end'] == 'fell' and r['up'] < 11.9 and kind(r) == 'slow': rows.append((s, t, r['wave'], r['x'], p['dir'], r))
print(len(rows), 'slow falls on', len({k[:1] + k[2:3] for k in rows}), 'waves; up for', round(st.median(k[5]['up'] for k in rows), 2), 's (middle)')
wrap = lambda a: (a + 180) % 360 - 180
print('before the fall   nose   m/s  ahead  slope   tilt   lean  press  load  height  roll')
for b in (30, 25, 20, 15, 12, 10, 8, 6, 5, 4, 3, 2, 1):
    Q = [(k, k[5]['climb'][-b]) for k in rows if len(k[5]['climb']) > b]
    m = lambda f: st.median(f(k, q) for k, q in Q)
    print(f"{b/10:6.1f} s {len(Q):4d}   {m(lambda k, q: wrap(k[4] * q[0])):5.0f} {m(lambda k, q: q[2]):5.1f} {m(lambda k, q: q[6] or 0):6.1f} {m(lambda k, q: q[5]):6.1f} {m(lambda k, q: k[4] * (q[12] or 0)):6.1f} {m(lambda k, q: k[4] * q[4]):6.1f} {m(lambda k, q: k[4] * (q[14] or 0) * 1000):6.0f} {m(lambda k, q: q[15]):5.2f} {m(lambda k, q: q[18] or 0):6.2f} {m(lambda k, q: k[4] * (q[16] or 0)):6.1f}")
