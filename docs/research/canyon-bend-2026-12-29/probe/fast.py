"""fast.py <look...> : where a board's speed over the ground jumps by 3.5 m/s or more within 1.5 s, 5 s after the pop-up or later, and what the wave does there.
drop: how far the board comes down in that time, m, and the speed that drop alone would give from the speed before (energy); crest: the pace of the sea's own crest and of the drawn one in the surfer's lane,
middle over that time; far: the crest at x 0 to 10; reef: metres of the crest seaward (-) or over (+) the reef's edge in that lane, none where there is no reef (x over 67)."""
import json, sys, warnings, os
LEAST = float(os.environ.get("LEAST", 3.5))
import numpy as np
from bends import series
warnings.simplefilter('ignore'); rows = []
for path in sys.argv[1:]:
    look = json.load(open(path + '.json')); rec = json.load(open(path.replace('look/', 'rec/') + '.json')); X0 = look['x0']; W = {w['wave']: w for w in look['waves']}
    for q in rec['surfers']:
        if q['hand'] == 'swim' or q.get('from') or q['wave'] not in W: continue
        R = np.array([r[:9] for r in q['rows'] if not q['fell'] or r[0] < q['fell'] - .1], float)
        if len(R) < 20: continue
        t = R[:, 0] - q['pop']; v = np.hypot(R[:, 5], R[:, 7]); F = W[q['wave']]['frames']; T = np.array([f['t'] for f in F]); best = None
        for i in range(len(R) - 15):
            if t[i] < 5: continue
            g = v[i + 15] - v[i]
            if best is None or g > best[0]: best = (g, i)
        if best is None: continue
        g, i = best; x = int(round(np.median(R[i:i + 16, 2]))); k = np.where((T >= t[i]) & (T <= t[i + 15]))[0]
        if len(k) < 8 or g < LEAST: rows.append((path.split('/')[-1], q['wave'], q['hand'], g, None)); continue
        pace = lambda key, c: float(np.polyfit(T[k], np.array([series(F[j], key)[c - X0] for j in k]), 1)[0]); drop = R[i, 3] - R[i + 15, 3]
        edge = -150 + (55 - x) * np.tan(np.radians(42)); zc = series(F[k[len(k) // 2]], 'z')[x - X0]
        rows.append((path.split('/')[-1], q['wave'], q['hand'], g, (t[i], v[i], v[i + 15], drop, np.sqrt(v[i] ** 2 + 2 * 9.81 * max(0, drop)), x, zc - edge if x <= 67 else np.nan, pace('z', x), pace('zd', x), np.median([pace('z', c) for c in (0, 5, 10)]))))
some = [r for r in rows if r[4]]; print(f"{len(rows)} rides up past 6.5 s; {len(some)} with a jump of {LEAST} m/s or more in 1.5 s")
print("sea wave hand | from s | speed before, after (km/h) | drop m, speed the drop alone gives | x | crest over the reef's edge m | pace in this lane: own, drawn; 40 m along and more (m/s)")
for r in some: a = r[4]; print(f"  {r[0]} {r[1]} {r[2]:5} | {a[0]:4.1f} | {a[1] * 3.6:3.0f} {a[2] * 3.6:3.0f} | {a[3]:4.1f} {a[4] * 3.6:3.0f} | {a[5]:4d} | {a[6]:5.1f} | {a[7]:4.1f} {a[8]:4.1f}; {a[9]:4.1f}")
