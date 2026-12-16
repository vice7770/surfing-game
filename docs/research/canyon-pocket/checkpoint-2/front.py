#!/usr/bin/env python3
"""The three fronts along an outer arm, from front-probe.ts's rows: how far the drawn foam's front and the steep part's front lie from
the sea's own white edge.
usage: python3 -I front.py <rows.jsonl> [...]
A wave is a stretch of readings of one arm whose crest at the tip moves in without jumping back out (a jump of 20 m or more seaward
is the next wave). From 1 s after a wave's first reading, while the sea's white edge is short of the arm's last 22 m (where a rider's
water ends) and the crest at the tip is more than 35 m from the beach (the probe reads white no nearer than 25 m), per arm:
  drawn behind   the sea's white edge minus the drawn front, m along the wave (positive: the foam is drawn short of the sea's white)
  steep behind   the drawn front minus the steep part's front, m; and how often the steep part's front lies more than 2 m past the
                 sea's white (it then stands beside water that is not white any more)
The share of readings within 2 m either way and the share where the foam is short by more than 2 m, the median and the 90th percentile
of the distance, the largest; and the pieces of foam on a crest. (The drawn front ahead of the sea's joined white is a front that has
not gone back where a weak break flickers out behind it: no foam is drawn where the sea is not white.)
"""
import collections, json, statistics as st, sys
END = {1: -178, 4: 178}
def q(v, p):
    v = sorted(v); return v[min(len(v) - 1, int(p * len(v)))] if v else float('nan')
for path in sys.argv[1:]:
    rows = collections.defaultdict(list); cfg = {}
    for line in open(path):
        try: d = json.loads(line)
        except ValueError: continue
        if d.get('kind') == 'config': cfg = d
        elif 'g' in d: rows[d['g']].append(d)
    print(path.split('/')[-1], '| line', cfg.get('line'), '| hold', cfg.get('hold'), '| pocket', cfg.get('pocket'), '| seed', cfg.get('seed'), cfg.get('swell'))
    for g in sorted(rows):
        way = -1 if g == 1 else 1
        waves, last = [], None
        for d in rows[g]:
            if last is None or d['z'] < last['z'] - 20 or d['t'] - last['t'] > 1: waves.append([])
            waves[-1].append(d); last = d
        gaps, steep, pieces, none, beyond = [], [], [], 0, []
        for w in waves:
            if w[-1]['t'] - w[0]['t'] < 3: continue
            for d in w:
                if d['t'] - w[0]['t'] < 1 or (END[g] - d['sea']) * way < 0 or d['z'] > -35: continue
                pieces.append(d['pieces'])
                if d['drawn'] is None: none += 1; continue
                gaps.append((d['sea'] - d['drawn']) * way)
                if d['steep'] is not None: steep.append((d['drawn'] - d['steep']) * way); beyond.append((d['steep'] - d['sea']) * way)
        if not gaps: print('   arm', g, 'no readings'); continue
        within = lambda v: 100 * sum(1 for x in v if abs(x) <= 2) / len(v)
        # A reading with white on the crest and no foam drawn at all counts against the line.
        drawn_within = 100 * sum(1 for x in gaps if abs(x) <= 2) / (len(gaps) + none)
        short = 100 * sum(1 for x in gaps if x > 2) / len(gaps)
        print('   arm %d, %d waves, %d readings | the drawn front behind the sea\'s white: within 2 m %.0f %% of the time, short by more than 2 m %.0f %%; median %.1f m, 90th percentile %.1f m, most %.1f m; no foam drawn in %d readings | pieces on a crest: median %d, most %d' % (
            g, sum(1 for w in waves if w[-1]['t'] - w[0]['t'] >= 3), len(gaps) + none, drawn_within, short, st.median(gaps), q(gaps, 0.9), max(gaps), none, st.median(pieces), max(pieces)))
        bands = [d['band'] for w in waves if w[-1]['t'] - w[0]['t'] >= 3 for d in w if d.get('band') and d['t'] - w[0]['t'] >= 1 and (END[g] - d['sea']) * way >= 0 and d['z'] <= -35]
        if bands:
            col = lambda i: [b[i] for b in bands if b[i] is not None]
            f = lambda v: ('median %.0f m, 90th percentile %.0f m' % (st.median(v), q(v, 0.9))) if v else 'none'
            print('          behind the drawn front: the first foam in the drawn band %s; the first at half strength %s; the first whole raised body %s (%d readings)' % (f(col(0)), f(col(1)), f(col(2)), len(bands)))
        lips = [(d['t'], d['curls']) for w in waves if w[-1]['t'] - w[0]['t'] >= 3 for d in w if d.get('curls') is not None and d['drawn'] is not None and d['t'] - w[0]['t'] >= 1 and (END[g] - d['sea']) * way >= 0 and d['z'] <= -35]
        if lips:
            longest = run = 0.0; last = None
            for t, c in lips:
                run = (run + (t - last) if last is not None and t - last < 0.25 else 0.0) if c == 0 else 0.0
                last = t; longest = max(longest, run)
            print('          the clear lip behind the drawn front: none in %.0f %% of readings, the longest stretch with none %.1f s; slices there, median %d' % (100 * sum(1 for _, c in lips if c == 0) / len(lips), longest, st.median(c for _, c in lips)))
        if steep: print('          the steep part\'s front behind the drawn one: within 2 m %.0f %% of the time; median %.1f m, 90th percentile %.1f m, most %.1f m (%d readings) | the steep part\'s front past the sea\'s white by more than 2 m (beside water that is not white): %.0f %% of the time' % (within(steep), st.median(steep), q(steep, 0.9), max(steep), len(steep), 100 * sum(1 for x in beyond if x > 2) / len(beyond)))
