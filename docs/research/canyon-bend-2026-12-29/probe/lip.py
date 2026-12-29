"""lip.py <look...> : the drawn lip at the white's front end (SpillingCurl: 0.23 to 0.40 of the wave's height, landing 0.75 of it ahead of the crest). How far ahead of the crest and how
long along the wave it is on these waves, from the crest's height there: a reckoning by the code's own shares, not read from a picture."""
import json, sys
import numpy as np
from bends import series
for path in sys.argv[1:]:
    look = json.load(open(path + '.json')); H = []; V = []
    for w in look['waves']:
        ends = []
        for f in w['frames']:
            white, y, low = series(f, 'white'), series(f, 'y'), series(f, 'low'); k = np.where(white > .5)[0]; k = k[(k + look['x0'] > 60) & (k + look['x0'] < 150)]
            if 2 <= f['t'] <= 5 and len(k) and k[0] > 6: H.append(np.nanmedian((y - low)[k[0] - 6:k[0]])); ends.append((f['t'], k[0]))
        if len(ends) > 5: V.append(-np.polyfit([e[0] for e in ends], [e[1] for e in ends], 1)[0])
    h, v = np.median(H), np.median(V); print(f"{path.split('/')[-1]}: height beside the white 2 to 5 s {h:.2f} m, the white runs along at {v:.1f} m/s; the lip lands {0.75 * h:.1f} m ahead of the crest, {0.6 * h ** .5 * v:.1f} m along the wave from where it starts")
