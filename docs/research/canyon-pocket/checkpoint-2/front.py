#!/usr/bin/env python3
"""The three fronts along an outer arm, from front-probe.ts's rows: how far the drawn foam's front and the steep part's front lie from
the sea's own white edge.
usage: python3 -I front.py <rows.jsonl> [...]
A wave is a stretch of readings of one arm whose crest at the tip moves in without jumping back out (a jump of 20 m or more seaward
is the next wave). From 1 s after a wave's first reading, while the sea's white edge is short of the arm's last 22 m (where a rider's
water ends) and the crest at the tip is more than 35 m from the beach (the probe reads white no nearer than 25 m), per arm:
  drawn behind   the sea's white edge minus the drawn front, m along the wave (positive: the foam is drawn short of the sea's white)
  steep behind   the drawn front minus the steep part's front, m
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
        gaps, steep, pieces, none = [], [], [], 0
        for w in waves:
            if w[-1]['t'] - w[0]['t'] < 3: continue
            for d in w:
                if d['t'] - w[0]['t'] < 1 or (END[g] - d['sea']) * way < 0 or d['z'] > -35: continue
                pieces.append(d['pieces'])
                if d['drawn'] is None: none += 1; continue
                gaps.append((d['sea'] - d['drawn']) * way)
                if d['steep'] is not None: steep.append((d['drawn'] - d['steep']) * way)
        if not gaps: print('   arm', g, 'no readings'); continue
        within = lambda v: 100 * sum(1 for x in v if abs(x) <= 2) / len(v)
        short = 100 * sum(1 for x in gaps if x > 2) / len(gaps)
        print('   arm %d, %d waves, %d readings | the drawn front behind the sea\'s white: within 2 m %.0f %% of the time, short by more than 2 m %.0f %%; median %.1f m, 90th percentile %.1f m, most %.1f m; no foam drawn in %d readings | pieces on a crest: median %d, most %d' % (
            g, sum(1 for w in waves if w[-1]['t'] - w[0]['t'] >= 3), len(gaps), within(gaps), short, st.median(gaps), q(gaps, 0.9), max(gaps), none, st.median(pieces), max(pieces)))
        if steep: print('          the steep part\'s front behind the drawn one: within 2 m %.0f %% of the time; median %.1f m, 90th percentile %.1f m, most %.1f m (%d readings)' % (within(steep), st.median(steep), q(steep, 0.9), max(steep), len(steep)))
