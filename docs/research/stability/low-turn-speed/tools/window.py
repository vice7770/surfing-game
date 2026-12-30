"""window.py TAG WAVES: by where the nose is as the stick goes home, all hands of `letgo.py` side by side in both games: the stick alone (`none`), with `?letGo=up` (`up`), and stick and stance together (`both`): rides that come within 6, 3 and 1 m of the crest, the highest
share of the wave, speed over the ground at 3 m, down by 4 and 5 s after the stand, and up for how long, middles over all hands. Env BOOK_RUNS."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book
from letgo import read, med
tag, waves = sys.argv[1], sys.argv[2].split(',')
ALL = {}
for w in waves:
    R = book.Run(tag, w)
    for r, q in R.each():
        h, _, k = r['name'].partition(' | '); p = h.split()
        if len(p) != 5 or p[3] not in ('alone', 'both'): continue
        x = read(r, q)
        if x: ALL.setdefault((r['arm'], 'both' if p[3] == 'both' else k, int(p[4])), []).append((w, x))
for name, sel in (('Big', 'b'), ('Medium', 'm')):
    for arm in ('today', 'new'):
        for k in ('none', 'up', 'both'):
            for end in (-65, -55, -40, -30, -20):
                L = [x for w, x in ALL.get((arm, k, end), []) if w[0] == sel]
                if not L: continue
                c = lambda n: sum(not np.isnan(x[n]) for x in L); v = lambda n: med(np.array([x[n] for x in L], float))
                print('%-6s %-5s %-4s let go at %d: %2d hands | 6 m %2d, 3 m %2d, 1 m %2d | share %.2f | at 3 m %2.0f km/h | down by 4 s %2d, 5 s %2d | up for %.2f s | nose 0.5 s later %3.0f' % (name, arm, k, end, len(L), c('g6'), c('g3'), c('g1'), v('share'), v('g3'), sum(x['fell'] < 4 for x in L), sum(x['fell'] < 5 for x in L), v('fell') if v('fell') < 90 else 7, v('round5')))
