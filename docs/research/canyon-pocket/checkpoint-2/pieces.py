#!/usr/bin/env python3
"""How many pieces of foam a crest carries, and how far the sea breaks ahead of the foam, from along-probe.ts's rows
(`second-pass/along-probe.ts`, one arm).
usage: python3 -I pieces.py <rows.jsonl> [...]
A piece is one moving front of the arm (the probe leaves out foam that has stood still for over 0.3 s). A crest's pieces, as
lead.py groups them: fronts whose crests lie within 5 m across shore, with 0.5 m more for each metre between them along shore.
At every reading of every crest:
  pieces    how many pieces it carries
  spread    from the rearmost piece's front (the old foam, held to the surfer's speed) to the leading piece's front, m along the wave
  ahead     the furthest metre ahead of the leading front, of the 26 m the probe follows, where the sea itself is breaking (the
            solver's breaking strength over 0.3 on that section's face, the rows' `bf`)
Counted for the whole arm and short of the arm's far end (fronts between x -166 and the peak's -112), on faces of 1 m or more.
"""
import collections, json, statistics as st, sys


def q(v, p):
    v = sorted(v)
    return v[min(len(v) - 1, int(p * len(v)))] if v else float('nan')


def load(path):
    by = collections.defaultdict(list)
    for line in open(path):
        try:
            d = json.loads(line)
        except ValueError:
            continue
        if 'rows' not in d:
            continue
        R = {r['d']: r for r in d['rows']}
        if 0 not in R or R[0]['H'] < 1:
            continue
        d['R'] = R
        by[d['t']].append(d)
    return by


def crests(pieces):
    """The pieces of one reading, grouped by crest."""
    out = []
    for p in sorted(pieces, key=lambda d: d['front'] * d['way']):
        for group in out:
            g = group[-1]
            if abs(p['R'][0]['cz'] - g['R'][0]['cz']) < 5 + 0.5 * abs(p['front'] - g['front']):
                group.append(p)
                break
        else:
            out.append([p])
    return out


for path in sys.argv[1:]:
    by = load(path)
    counts, spreads, aheads, inside = [], [], [], []
    for t in sorted(by):
        for group in crests(by[t]):
            lead = max(group, key=lambda d: d['front'] * d['way'])
            rear = min(group, key=lambda d: d['front'] * d['way'])
            spread = (lead['front'] - rear['front']) * lead['way']
            ahead = max([d for d, r in lead['R'].items() if d > 0 and (r.get('bf') or 0) > 0.3], default=0)
            counts.append(len(group)); spreads.append(spread); aheads.append(ahead)
            if -166 <= lead['front'] <= -112:
                inside.append((len(group), spread, ahead))
    n = len(counts)
    if not n:
        print(path, 'no readings'); continue
    share = lambda v, k: 100 * sum(1 for c in v if c >= k) / len(v)
    print(path)
    print('  readings of a crest: %d (%.0f s of sea)' % (n, (max(by) - min(by))))
    print('  pieces on a crest: one %.0f %%, two or more %.0f %%, three or more %.0f %%; most %d' % (100 - share(counts, 2), share(counts, 2), share(counts, 3), max(counts)))
    many = [s for c, s in zip(counts, spreads) if c >= 2]
    print('  from the old foam to the leading piece, where there are two or more: median %.1f m, 90th percentile %.1f m, most %.1f m' % (st.median(many) if many else float('nan'), q(many, 0.9), max(many) if many else float('nan')))
    print('  the sea breaking ahead of the leading foam: in %.0f %% of readings by 2 m or more, in %.0f %% by 6 m or more; median %.0f m, 90th percentile %.0f m' % (share(aheads, 2), share(aheads, 6), st.median(aheads), q(aheads, 0.9)))
    if inside:
        c = [i[0] for i in inside]; a = [i[2] for i in inside]; s2 = [i[1] for i in inside if i[0] >= 2]
        print('  short of the arm\'s old far end (x -166 to -112), %d readings: two or more pieces %.0f %%, three or more %.0f %%; spread median %.1f m, 90th %.1f m; sea ahead by 6 m or more %.0f %%, 90th percentile %.0f m' % (len(inside), share(c, 2), share(c, 3), st.median(s2) if s2 else float('nan'), q(s2, 0.9), share(a, 6), q(a, 0.9)))
