"""hump.py <look...> : what a surfer at the usual start has beside and ahead of them in the first 6 s: middle over the caught waves.
face here / 5-20 m ahead (-x) / at the hump, degrees; the hump: the most the crest line sticks out within 16 m of the white's front end (m over 30 m; degrees), its crest height over the crest 25 m ahead, m."""
import json, sys, warnings
import numpy as np
from bends import bend, turn, series
warnings.simplefilter('ignore')
for path in sys.argv[1:]:
    look = json.load(open(path + '.json')); X0 = look['x0']; x = np.arange(look['w']) + X0; sx = 60 if 'small' in path else 105; got = {}
    for w in look['waves']:
        for f in w['frames']:
            t = round(f['t'] * 2) / 2
            if abs(f['t'] - t) > .051 or not -1 <= t <= 6.5: continue
            a, zd, y, white = series(f, 'ad'), series(f, 'zd'), series(f, 'y'), series(f, 'white')
            i = sx - X0; ahead = np.nanmax(a[i - 20:i - 4]); W = np.where(white > .5)[0]; W = W[(x[W] > sx - 40) & (x[W] < 150)]
            if len(W):
                k = W[0]; near = (np.abs(x - x[k]) <= 16); b = np.where(near, bend(zd), np.nan); q = int(np.nanargmax(b)); tu = np.nanmax(np.where(near, turn(zd), np.nan)); ba = np.nanmin(np.where(near, turn(zd), np.nan))
                hump = [x[k] - sx, b[q], tu, -ba, a[max(0, q - 3):q + 4].max(), np.nanmax(y[k - 12:k + 6]) - y[max(0, k - 25)]]
            else: hump = [np.nan] * 6
            got.setdefault(t, []).append([a[i], ahead, *hump])
    print(f"\n{path.split('/')[-1]} ({len(look['waves'])} waves)   s | face at x {sx}, ahead | white's end from there m | bend m, turn out, back | face at the hump | crest higher there by m")
    for t in sorted(got): print(f'   {t:5.1f}  ' + ' '.join(f'{v:7.1f}' for v in np.nanmedian(np.array(got[t], float), 0)))
