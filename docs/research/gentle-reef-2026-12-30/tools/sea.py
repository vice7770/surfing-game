"""sea.py <look today> <look trial> [...more pairs] : the same waves on the two floors, the sea alone (what `look.ts` wrote). A wave's clock is 0 when its crest passes z -150 at x 65.
Each number is a middle over the wave's own moments, then over the waves of a sea that carry a wall today:
  crest / drawn / half: how fast the sea's own crest, the crest with the wall on it and the half height of the sea's own front run in to the beach, 2 to 6 m ahead of the white's end, while that end is over the reef (x 60 to -40); m/s, over 0.4 s.
  high: from foot to crest there, m.   wall: the longest time the wall's share is 0.8 or more at the white's end (breaks of 0.2 s let through), s.   55: s in which 5 m of the drawn wave or more stand at 55 degrees, on the reef and (corner) at x 30 to 75.
  along: how fast the white's end runs along the reef, m/s, the slope of one straight line through all its places there.   bend: the most the drawn crest lies ahead of the line between its places 15 m to either side, m; (own) the sea's own.
A swell counted twice, whose two numbers run on one crest at the reef, is taken once.
Then every column's crest by its way to the reef's edge: 10 to 5 m before it, 5 to 0, 0 to 5 and 5 to 10 over it, and on the even floor (x -45 to -30 is reef; x 85 to 100, z -170 to -150)."""
import json, sys, warnings
import numpy as np
from bends import facts, series
warnings.simplefilter('ignore')
EDGE = lambda x: -150 + (55 - x) * np.tan(np.radians(42))
def longest(ok, dt, gap=0.2):
    best = run = hole = 0
    for v in ok:
        if v: run += 1 + hole; hole = 0; best = max(best, run)
        else:
            hole += 1
            if hole * dt > gap + 1e-6: run = hole = 0
    return best * dt
def wave(look, w):
    x = np.arange(look['w']) + look['x0']; F = w['frames']; t = np.array([f['t'] for f in F]); dt = float(np.median(np.diff(t))); S = {k: np.array([series(f, k) for f in F]) for k in ('z', 'zd', 'm', 'y', 'low', 'a', 'ad', 'g', 'white')}
    hop = lambda Z, n: np.vstack([np.full((n, Z.shape[1]), np.nan), (Z[2 * n:] - Z[:-2 * n]) / (2 * n * dt), np.full((n, Z.shape[1]), np.nan)])
    P = {k: hop(S[k], 2) for k in ('z', 'zd', 'm')}; high = S['y'] - S['low']; end = np.full(len(F), np.nan)
    for i in range(len(F)):
        q = np.where((S['white'][i] > .5) & (x <= 115) & (x >= -60))[0]; end[i] = x[q[0]] if len(q) else np.nan
    # the end is the run's own: it moves toward -x, no more than 14 m a second
    good = np.array([np.isfinite(end[i]) and i > 1 and i < len(F) - 2 and np.nanmax(np.abs(np.diff(end[i - 2:i + 3]))) <= 4 for i in range(len(F))]); on = good & (end <= 60) & (end >= -40); o = {}
    def ahead(A, a, b): return np.array([np.nanmedian(A[i][(x >= end[i] - b) & (x <= end[i] - a)]) if on[i] else np.nan for i in range(len(F))])
    o['crest'], o['drawn'], o['half'] = (np.nanmedian(ahead(P[k], 2, 6)) for k in ('z', 'zd', 'm')); o['high'] = np.nanmedian(ahead(high, 2, 6)); share = ahead(S['g'], 0, 2); o['wall'] = longest(np.nan_to_num(share) >= .8, dt); o['share'] = np.nanmax(share) if np.isfinite(share).any() else 0
    fast = ahead(P['z'], 2, 6); o['p90'] = np.nanpercentile(fast, 90) if np.isfinite(fast).any() else np.nan
    reef = (x >= -45) & (x <= 75); corner = (x >= 30) & (x <= 75); o['55'] = np.sum([np.sum(r[reef] >= 55) >= 5 for r in S['ad']]) * dt; o['c55'] = np.sum([np.sum(r[corner] >= 55) >= 5 for r in S['ad']]) * dt; o['steep'] = np.nanmax(S['ad'][:, corner]); o['own'] = np.nanmax(S['a'][:, corner])
    q = np.where(on & np.isfinite(end))[0]; o['along'] = -np.polyfit(q * dt, end[q], 1)[0] if len(q) > 10 else np.nan; B = [r for r in facts(look, dict(frames=[f for f in F if -4 <= f['t'] <= 7]), -40, 85) if r['own'] and r['drawn']]; o['bend'] = max(r['drawn']['bend'] for r in B); o['bown'] = max(r['own']['bend'] for r in B)
    whole = np.nan_to_num(share) >= .8; o['from'], o['to'] = (end[np.where(whole)[0][0]], end[np.where(whole)[0][-1]]) if whole.any() else (np.nan, np.nan); o['mid'] = w['catch']
    # by the way to the edge, the columns of the corner (x 45 to 65)
    for n, (a, b) in enumerate(((-15, -10), (-10, -5), (-5, 0), (0, 5), (5, 10))):
        m = [np.nanmean(P['z'][:, i][(S['z'][:, i] - EDGE(x[i]) >= a) & (S['z'][:, i] - EDGE(x[i]) < b)]) for i in np.where((x >= 45) & (x <= 65))[0]]; o[f'e{n}'] = np.nanmedian(m); h = [np.nanmean(high[:, i][(S['z'][:, i] - EDGE(x[i]) >= a) & (S['z'][:, i] - EDGE(x[i]) < b)]) for i in np.where((x >= 45) & (x <= 65))[0]]; o[f'h{n}'] = np.nanmedian(h)
    even = (x >= 85) & (x <= 100); o['flat'] = np.nanmedian(np.where((S['z'] >= -170) & (S['z'] <= -150), P['z'], np.nan)[:, even]); return o
K = ('crest', 'p90', 'drawn', 'half', 'high', 'wall', 'from', 'to', '55', 'c55', 'steep', 'own', 'along', 'bend', 'bown', 'share'); Q = ('flat', 'e0', 'e1', 'e2', 'e3', 'e4', 'h0', 'h1', 'h2', 'h3', 'h4')
if __name__ == '__main__':
    A = sys.argv[1:]
    for pa, pb in zip(A[::2], A[1::2]):
        L = [json.load(open(p + '.json')) for p in (pa, pb)]; R = [{w['wave']: wave(l, w) for w in l['waves']} for l in L]; both = sorted(set(R[0]) & set(R[1])); both = [n for i, n in enumerate(both) if not any(abs(R[0][n]['mid'] - R[0][m]['mid']) < 2 for m in both[i + 1:])]; count = [n for n in both if R[0][n]['wall'] >= 2 or R[1][n]['wall'] >= 2]
        print(f"\n{pa.split('/')[-1]} against {pb.split('/')[-1]}: waves followed {len(both)}, with a wall of 2 s on either floor {count}"); print('  wave        ' + ' '.join(f'{k:>6}' for k in K))
        for n in both:
            for name, r in zip(('today', 'trial'), R): print(f'  {n:2d} {name}{"*" if n in count else " "}   ' + ' '.join(f'{r[n][k]:6.2f}' for k in K))
        for name, r in zip(('today', 'trial'), R): print(f'  middle {name} ' + ' '.join(f'{np.nanmedian([r[n][k] for n in count]):6.2f}' for k in K))
        print('  the same wave, trial less today, middle ' + ' '.join(f'{k} {np.nanmedian([R[1][n][k] - R[0][n][k] for n in count]):+.2f}' for k in K if k not in ('from', 'to')))
        print('  at the corner (x 45 to 65), by the way to the edge, pace then height: ' + ' '.join(f'{k:>6}' for k in Q))
        for name, r in zip(('today', 'trial'), R):
            for n in count: print(f'  {n:2d} {name}   ' + ' '.join(f'{r[n][k]:6.2f}' for k in Q))
            print(f'  middle {name} ' + ' '.join(f'{np.nanmedian([r[n][k] for n in count]):6.2f}' for k in Q))
