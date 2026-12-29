"""ahead.py <hands or -> <look...> : what each ride has before it. For every half second after the pop-up: the drawn crest's line 5 to 40 m ahead of the surfer (-x), and the face there.
way: the steepest angle of the line over 8 m against its own way over the whole stretch 5 to 40 m ahead and beyond (x 10 to 100), degrees; + the line comes in toward the beach ahead, - it goes out to sea.
Prints per second the middle and the worst over the rides still up, and for each ride the first second with more than 5, 10 and 20 degrees, and with a face over 40 degrees."""
import json, sys, warnings
import numpy as np
from bends import series
warnings.simplefilter('ignore')
want = None if sys.argv[1] == '-' else sys.argv[1].split(','); rides = []; per = {}
for path in sys.argv[2:]:
    look = json.load(open(path + '.json')); rec = json.load(open(path.replace('look/', 'rec/').replace('one/', 'rec/') + '.json')); X0 = look['x0']; x = np.arange(look['w']) + X0
    for w in look['waves']:
        F = w['frames']; T = np.array([f['t'] for f in F])
        for q in rec['surfers']:
            if q['hand'] == 'swim' or q.get('from') or q['wave'] != w['wave'] or (want and q['hand'] not in want) or q['pop'] is None: continue
            end = (q['fell'] or q['rows'][-1][0]) - q['pop']; first = {}
            for row in q['rows']:
                t = row[0] - q['pop']
                if t < 0 or t > min(end, 12.9): continue
                i = int(np.argmin(np.abs(T - t)));
                if abs(T[i] - t) > .06: continue
                sx = int(round(row[2])); a, b = sx - 40 - X0, sx - 5 - X0
                if a < 8: continue
                z, ad = series(F[i], 'zd'), series(F[i], 'ad'); lane = np.arange(a, b + 1); lane = lane[(lane + 4 < len(z)) & (lane - 4 >= 0)]
                base = np.polyfit(x[(x >= -20) & (x <= 100)], np.nan_to_num(z[(x >= -20) & (x <= 100)], nan=np.nanmedian(z)), 1)[0]
                way = -np.degrees(np.arctan((z[lane + 4] - z[lane - 4]) / 8)) + np.degrees(np.arctan(base)); k = int(np.nanargmax(np.abs(way))); steep = float(np.nanmax(ad[a:b + 1]))
                for g in (5, 10, 20):
                    if abs(way[k]) > g: first.setdefault(g, t)
                if steep > 40: first.setdefault('s', t)
                if abs(t * 2 - round(t * 2)) < .11: per.setdefault(round(t * 2) / 2, []).append((abs(way[k]), steep, float(ad[max(0, sx - X0)]), sx, path.split('/')[-1], w['wave'], q['hand'], float(way[k]), int(x[lane[k]]) - sx))
            rides.append((path.split('/')[-1], w['wave'], q['hand'], end, first, q['rows'][-1][2]))
print(f"{len(rides)} rides; s after the pop-up | rides up | way ahead: middle, worst | face ahead: middle, worst | face at the surfer | surfer x | worst: sea, wave, hand, way, m ahead")
for t in sorted(per):
    v = per[t]; m = max(v); print(f"  {t:4.1f}  {len(v):3d} | {np.median([q[0] for q in v]):5.1f} {m[0]:5.1f} | {np.median([q[1] for q in v]):5.1f} {max(q[1] for q in v):5.1f} | {np.median([q[2] for q in v]):5.1f} | {np.median([q[3] for q in v]):5.0f} | {m[4]} {m[5]} {m[6]} {m[7]:.0f} at {m[8]}")
for g, words in ((5, '5 deg'), (10, '10 deg'), (20, '20 deg'), ('s', 'a face over 40 deg')):
    v = [r[4][g] for r in rides if g in r[4]]; e = [q for q in v if q < 6]; print(f"  first {words}: {len(v)} of {len(rides)} rides, middle {np.median(v) if v else float('nan'):.1f} s, earliest {min(v) if v else float('nan'):.1f}; before 6 s {len(e)}")
print('  up at the end of 6 s:', sum(r[3] > 6 for r in rides), ' length middle', round(float(np.median([r[3] for r in rides])), 1))
if len(rides) and '-v' in __import__('os').environ.get('SAY', ''):
    for r in sorted(rides): print('   ', r[0], 'wave', r[1], r[2], f"length {r[3]:.1f} s, last x {r[5]:.0f};", ', '.join(f"{'face over 40' if g == 's' else str(g) + ' deg'} at {t:.1f}" for g, t in r[4].items()))
