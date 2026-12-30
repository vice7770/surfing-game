"""heading.py TAG WAVES: what `?letGo=up` gives at the same end of the turn. The quick way up ends the turn sooner, so a player who wants the same line holds the stick a little longer: here every hand with the stick let go alone is ordered by where the nose is
0.5 s after the let-go, not by where it was let go, and both kinds stand side by side in the same band of that angle. Rides back at 6, 3 and 1 m, share, km/h over the ground at 3 m, down by 4 and 5 s. Hands, not different rides. Env BOOK_RUNS."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book
from letgo import read, med
tag, waves = sys.argv[1], sys.argv[2].split(','); G = {}
for w in waves:
    R = book.Run(tag, w)
    for r, q in R.each():
        h, _, k = r['name'].partition(' | '); p = h.split()
        if len(p) != 5 or p[3] != 'alone' or k not in ('none', 'up'): continue
        x = read(r, q)
        if x is None or np.isnan(x['round5']): continue
        for lo, hi in ((-90, -45), (-45, -30), (-30, -18), (-18, -6), (-6, 8), (8, 60)):
            if lo <= x['round5'] < hi: G.setdefault(({'b': 'Big', 'm': 'Medium'}[w[0]], r['arm'], lo, hi), {}).setdefault(k, []).append(x)
for key in sorted(G, key=lambda k: (k[0], k[1] != 'today', k[2])):
    for k in ('none', 'up'):
        L = G[key].get(k)
        if not L: continue
        c = lambda n: 100 * np.mean([not np.isnan(x[n]) for x in L]); d = lambda s: 100 * np.mean([x['fell'] < s for x in L]); v = lambda n: med(np.array([x[n] for x in L], float))
        print('%-6s %-5s nose %3d to %3d | %-4s %2d hands | back at 6 m %3.0f %%, 3 m %3.0f %%, 1 m %3.0f %% | share %.2f | 3 m %2.0f km/h | down by 4 s %3.0f %%, 5 s %3.0f %% | let go at %.0f' % (*key, k, len(L), c('g6'), c('g3'), c('g1'), v('share'), v('g3'), d(4), d(5), v('round0')))
