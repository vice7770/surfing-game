# steps.py <rows.jsonl> ... : the white's pace along the start peak's -x arm, column by column (a build-probe run's onset rows, with the
# design's reader, read.py): for each wave, the seconds between one column's first break and the next column's, further along the arm.
# Under the hold one tick is 0.2 s: a step under 0.15 s is a column that broke sooner than the pace allows, and a step back in time is
# a column that broke before its neighbour on the peak's side. Waves that break on 8 columns or more; columns from 6 m off the tip.
import sys, statistics as st
from read import analyse, PEAKS
P = PEAKS['start']
for f in sys.argv[1:]:
    cfg, res, step = analyse(f, 'start', P, False)
    steps = []
    for d in res:
        if d['n'] < 8 or not d.get('ev'): continue
        first = {}
        for t, x in d['ev']:
            if x <= P['tip'] - 6 and (x not in first or t < first[x]): first[x] = t
        xs = sorted(first, reverse=True)
        steps += [first[b] - first[a] for a, b in zip(xs, xs[1:]) if a - b <= 1.01]
    share = lambda lo, hi: 100 * sum(1 for s in steps if lo <= s < hi) / len(steps)
    print('%-20s %s seed %d, %d columns | a column before its neighbour %2.0f %%; under 0.15 s after it %2.0f %%; one tick (0.15 to 0.25 s) %2.0f %%; 0.25 to 0.6 s %2.0f %%; longer %2.0f %% | median %.2f s' % (
        f.split('/')[-1], cfg['swell'], cfg['seed'], len(steps), share(-99, -0.01), share(-0.01, 0.15), share(0.15, 0.25), share(0.25, 0.6), share(0.6, 99), st.median(steps)))
