"""trial.py <look...> : the same waves on floors or with walls that differ, beside each other. The clock of a wave: 0 s when its own crest passes z -150 at x 10, on the even floor.
A wave two surfers caught counts once. For each wave, and the middle over them:
  most bend of the sea's own crest and of the drawn one, m (30 m of the wave, x -40 to 85), and when the drawn one first has 2 m;
  the steepest drawn face at the corner (x 30 to 75), degrees; for how many seconds 5 m of the wave or more stand at 55 degrees or steeper there, own water and drawn;
  the greatest height from foot to crest there, m; and x of the white's front end when the clock says -1, 0, 1, 2 and 3 s."""
import json, sys
import numpy as np
from bends import facts, series
def clock(look, w):
    i = 10 - look['x0']; F = w['frames']; z = np.array([np.nan if f['z'][i] is None else f['z'][i] for f in F], float); t = np.array([f['t'] for f in F])
    k = next((k for k in range(1, len(z)) if z[k - 1] < -150 <= z[k]), None); return None if k is None else t[k - 1] + (t[k] - t[k - 1]) * (-150 - z[k - 1]) / (z[k] - z[k - 1])
def middle(v): v = np.array(v, float); return np.nan if np.all(np.isnan(v)) else float(np.nanmedian(v))
for path in sys.argv[1:]:
    look = json.load(open(path + '.json')); x = np.arange(look['w']) + look['x0']; corner = (x >= 30) & (x <= 75); rows = []; seen = []
    for w in look['waves']:
        t0 = clock(look, w)
        if t0 is None: print(f"  wave {w['wave']}: its crest never passes z -150 at x 10 in the recording"); continue
        at = w['catch'] + t0 if isinstance(w['catch'], (int, float)) else None
        if at is not None and any(abs(at - s) < 2 for s in seen): continue
        seen.append(at); F = [f for f in w['frames'] if -6 <= f['t'] - t0 <= 6]; B = [r for r in facts(look, w, -40, 85) if r['own'] and r['drawn'] and -6 <= r['t'] - t0 <= 6]
        first = next((r['t'] - t0 for r in B if r['drawn']['bend'] >= 2), np.nan)
        stands = lambda key: sum(np.sum(series(f, key)[corner] >= 55) >= 5 for f in F) * np.median(np.diff([f['t'] for f in F]))
        def end(at):
            f = min(F, key=lambda f: abs(f['t'] - t0 - at)); q = np.where((series(f, 'white') > 0.5) & (x <= 115))[0]; return float(x[q[0]]) if len(q) and abs(f['t'] - t0 - at) < .2 else np.nan
        rows.append([w['wave'], max(r['own']['bend'] for r in B), max(r['drawn']['bend'] for r in B), first, max(np.nanmax(series(f, 'a')[corner]) for f in F), max(np.nanmax(series(f, 'ad')[corner]) for f in F), stands('a'), stands('ad'),
                     max(np.nanmax((series(f, 'y') - series(f, 'low'))[corner]) for f in F)] + [end(k) for k in (-1, 0, 1, 2, 3)])
    print(f"\n{path.split('/')[-1]}: wave | most bend own, drawn, first 2 m at s | steepest own, drawn; s at 55 or more own, drawn | height | white's end x at -1, 0, 1, 2, 3 s")
    show = lambda r: ' '.join(f'{v:6.1f}' for v in r)
    for r in rows: print('  ', show(r))
    print('   middle', show([middle(c) for c in list(zip(*rows))[1:]]))
