"""sizes.py WAVES: on paper (`paper.py`), what would bring the surfer back to the wave closer and faster: how far out the low turn goes, how fast surfer and crest come together as the water under the board first rises 10 degrees on the way back, and the speed over the ground at 3 m, the middle over
seven ways to leave the turn (10 degrees below to 20 above along the wave). The rows: more pull (feet that may stand nearer the rail: 150 mm instead of 130 gave 0.27 g more on the bench, on Big), and a face that is steeper where they turn (the measured slope from 5 m in front of the crest on, times 1.25 or 1.5;
or its whole wall reaching 2 m further out). The start is the ridden one. Env BOOK_RUNS, PAPER_TAG."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import paper
base = {'b': dict(start=.5, pull=.5, grow=.8, late=.3), 'm': dict(start=.5, pull=.75, grow=.8, late=.3)}
class Steeper:
    def __init__(self, W, times=1.0, reach=0.0): self.W, self.c, self.H, self.times, self.reach = W, W.c, W.H, times, reach
    def at(self, d, t):
        s, f = self.W.at(d, t)
        if self.reach and d > 5: s = self.W.at(max(5.0, d - self.reach), t)[0]
        k = min(1.0, max(0.0, d - 4)); return s * (1 + (self.times - 1) * k), f
def deg(W, d): return np.degrees(np.arctan(-W.at(d, 3.0)[0]))
waves = sys.argv[1].split(','); T = paper.dragOf(waves)
for w in waves:
    W = paper.Wave(w); q = W.starts; d0 = float(q['ahead'][0]); v0 = float(q.ground[0]) / 3.6; h0 = float(np.degrees(np.arctan2(-q['vz'][0], -q['vx'][0]))); b = base[w[0]]; k = lambda **x: {**b, **x}
    print('%s: crest %.1f m/s; the face rises %s degrees at 6, 8, 10, 12 m in front of the crest' % (w, W.c, ', '.join('%.0f' % deg(W, d) for d in (6, 8, 10, 12))))
    for name, X, a in (('today', W, k()), ('pull +0.1 g', W, k(pull=b['pull'] + .1)), ('pull +0.27 g', W, k(pull=b['pull'] + .27)), ('pull 1.0 g', W, k(pull=1.)), ('face 1.25 times as steep', Steeper(W, 1.25), k()), ('face 1.5 times as steep', Steeper(W, 1.5), k()), ('wall 2 m further out', Steeper(W, 1, 2.0), k()), ('1.5 times and +0.27 g', Steeper(W, 1.5), k(pull=b['pull'] + .27))):
        far, meets, wall, water = [], [], [], []
        for o in range(-10, 25, 5):
            r = paper.ride(X, T, d0, v0, h0, off=o, track=True, **a); z = r['track']; far.append(r['far']); wall.append(np.nan if r['wall'] is None else r['wall'])
            i = next((i for i in range(len(z)) if z[i, 0] > r['tfar'] and deg(W, z[i, 1]) >= 10), None)
            if i: meets.append(-(z[i, 1] - z[i - 6, 1]) / (z[i, 0] - z[i - 6, 0])); water.append(z[i, 2])
        print('  %-26s out to %4.1f m | together %4.1f m/s at %2.0f km/h | at 3 m %2.0f km/h (%d of 7 get there)' % (name, np.median(far), np.median(meets) if meets else np.nan, np.median(water) if water else np.nan, np.nanmean(wall) if np.isfinite(wall).any() else np.nan, np.isfinite(wall).sum()))
