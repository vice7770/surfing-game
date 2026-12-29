"""How much drop a surfer has when, from stored rides: python3 drop.py <regular expression on the ride's name> <rides.jsonl> …
The board's up speed (m/s), its speed over the ground and through the water, and the face's height under it, at times after the stand; one ride a wave (the first that fits), middle over waves."""
import json, re, sys
import numpy as np
pat = re.compile(sys.argv[1]); seen = {}
for f in sys.argv[2:]:
    for l in open(f):
        r = json.loads(l)
        if r.get('kind') != 'ride' or not r.get('rows') or not pat.search(r['name']) or (f, r['wave']) in seen: continue
        a = np.array([[np.nan if x is None else x for x in q[:27]] for q in r['rows']], float); st = np.argmax(a[:, 1] == 3); t = a[:, 0] - a[st, 0]
        row = []
        for x in (-.6, -.4, -.2, 0, .2, .4, .6, .8, 1, 1.3, 1.6, 2):
            i = int(np.argmin(np.abs(t - x))); row.append([a[i, 10], np.hypot(a[i, 9], a[i, 11]), a[i, 26], a[i, 3]] if abs(t[i] - x) < .02 and a[i, 1] < 5 else [np.nan] * 4)
        near = t < 2.2; k = int(np.nanargmin(np.where(near, a[:, 10], np.nan))); seen[(f, r['wave'])] = (row, a[k, 10], t[k])
R = np.array([v[0] for v in seen.values()]); low = np.array([v[1:] for v in seen.values()])
import warnings; warnings.simplefilter("ignore")
print(len(seen), 'waves; hardest fall of the board', np.round(np.median(low[:, 0]), 1), 'm/s (', np.round(np.min(low[:, 0]), 1), 'to', np.round(np.max(low[:, 0]), 1), ') at', np.round(np.median(low[:, 1]), 2), 's after the stand')
for j, w in enumerate(('up speed  ', 'over ground', 'thr. water', 'height    ')): print(w, ' '.join(f'{x:6.1f}' for x in np.nanmedian(R[:, :, j], 0)))
print('after stand', ' '.join(f'{x:6.1f}' for x in (-.6, -.4, -.2, 0, .2, .4, .6, .8, 1, 1.3, 1.6, 2)))
