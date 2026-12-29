"""count.py <look...> : the two counts of 26 December on the caught waves, -2 to 13 s round the catch, ten times a second.

corner: seconds in which the half height of the drawn wave goes back by more than 0.5 m from one lane to the next, beyond the sea's own step there (lanes with a wall share).
crest: seconds in which the drawn crest of some lane with a wall share runs faster than 1.5 times the wave's pace (over 0.4 s); the pace is the half height's, middle over the lanes.
own crest: the same of the sea's own crest over the reef (x -45 to 67), wall or not.
"""
import json, sys, warnings
import numpy as np
warnings.simplefilter('ignore')
S = lambda f, k: np.array([np.nan if v is None else v for v in f[k]], float)
print(f"{'sea':10s} waves  corner s  crest s  own crest s  worst corner m  fastest crest m/s   (sum over the waves; per wave)")
for path in sys.argv[1:]:
    look = json.load(open(path + '.json')); x = np.arange(look['w']) + look['x0']; reef = (x >= -45) & (x <= 67); tot = np.zeros(3); worst = 0; fast = 0
    for w in look['waves']:
        F = w['frames']; A = {k: np.array([S(f, k) for f in F]) for k in ('z', 'zd', 'm', 'md', 'g')}; t = np.array([f['t'] for f in F]); n = len(F)
        for i in range(n):
            share = np.maximum(A['g'][i][1:], A['g'][i][:-1]) > 0
            step = -np.diff(A['md'][i]); own = -np.diff(A['m'][i]); d = np.where(share, np.maximum(np.abs(np.diff(A['md'][i])) - np.abs(np.diff(A['m'][i])), 0), 0); d = np.where(np.abs(np.diff(A['md'][i])) > .5, d, 0)
            c = np.nanmax(d) if np.any(~np.isnan(d)) else 0; worst = max(worst, c); tot[0] += (c > .5) * .1
            if 2 <= i < n - 2 and t[i + 2] - t[i - 2] < .6:
                pace = np.nanmedian((A['m'][i + 2] - A['m'][i - 2]) / (t[i + 2] - t[i - 2]))
                v = (A['zd'][i + 2] - A['zd'][i - 2]) / (t[i + 2] - t[i - 2]); v = np.where((A['g'][i] > 0) & (np.abs(v) < 25), v, np.nan); o = (A['z'][i + 2] - A['z'][i - 2]) / (t[i + 2] - t[i - 2]); o = np.where(reef & (np.abs(o) < 25), o, np.nan)
                m = np.nanmax(v) if np.any(~np.isnan(v)) else 0; q = np.nanmax(o) if np.any(~np.isnan(o)) else 0
                fast = max(fast, m); tot[1] += (m > 1.5 * pace) * .1; tot[2] += (q > 1.5 * pace) * .1
    k = len(look['waves']); print(f"{path.split('/')[-1]:10s} {k:3d}   {tot[0]:6.1f}   {tot[1]:6.1f}   {tot[2]:6.1f}       {worst:5.2f}        {fast:5.1f}      per wave {tot[0]/k:.1f} {tot[1]/k:.1f} {tot[2]/k:.1f}")
