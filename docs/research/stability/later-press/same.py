#!/usr/bin/env python3
"""Are they the same rides? python3 -I same.py <run.jsonl[.gz]> <other run.jsonl[.gz]> ...
Compares every surfer of press.ts whom both runs have (same size, sea, place of the start, wave, press and hands), row by row in the columns both know: the moment of the stand, each `p` row, and how the ride ends. The other run may be one of the surfer track's own bench
(`first-turn-new-waves/turn.ts`, as in the rise study): it knows today's press only, and names two columns otherwise (`high` for `over`, `share` for `know`), and `along` and `tall` there are `r2-1` and `none-1`. Only what both have written is compared: the rows stop at the shorter one's end."""
import gzip, json, sys
WATCHED = 5.05 # s after the stand: what the shortest of the stored runs has watched of every ride

def read(path):
    with (gzip.open if path.endswith('.gz') else open)(path, 'rt') as f: L = [json.loads(l) for l in f]
    H = L[0]; mine = 'hands' in H; cols = H['cols'] if mine else [{'high': 'over', 'share': 'know'}.get(c, c) for c in H['cols']]; out = {}
    for o in L:
        if o['kind'] not in ('stand', 'p', 'end') or 'start' not in o: continue
        s = H['starts'][o['start']]; k = (H['swell'], H['seed'], s['x'], s['z'], o['wave'], o.get('wait', 0), {'along': 'r2-1', 'tall': 'none-1'}.get(o['style'], o['style']))
        q = out.setdefault(k, {'p': {}})
        if o['kind'] == 'p': q['p'][round(o['p'][0], 3)] = dict(zip(cols, o['p']))
        else: q[o['kind']] = o
    return out

here = read(sys.argv[1]); total = 0; wrong = 0
for path in sys.argv[2:]:
    there = read(path); both = sorted(set(here) & set(there)); rows = 0; bad = []
    for k in both:
        a, b = here[k], there[k]; why = None
        if a.get('stand') and b.get('stand') and any(a['stand'][x] != b['stand'][x] for x in ('t', 'x', 'z')): why = 'the stand'
        ea, eb = a.get('end'), b.get('end')
        if ea and eb and not why:
            old = 'up' not in eb; fell = lambda e, o: None if e['fell'] is None or e['stand'] is None else e['fell'] - e['stand'] if o else e['fell']
            fa, fb = fell(ea, False), fell(eb, old); short = min(x for x in (ea['up'], None if old else eb['up'], 99) if x is not None)
            crest = [e['crest'] if e['crest'] is not None and (e['stand'] is None or e['crest'] - e['stand'] < min(short, WATCHED)) else None for e in (ea, eb)] # one run may have watched longer than the other
            if any(ea[x] != eb[x] for x in ('cue', 'pop', 'stand')) or crest[0] != crest[1]: why = 'the cue, the press, the stand or the crest: %s %s' % tuple([e[x] for x in ('cue', 'pop', 'stand', 'crest')] for e in (ea, eb))
            elif (fa is None) != (fb is None) and (fa if fa is not None else fb) < short - 0.02 and (fa if fa is not None else fb) < WATCHED: why = 'the fall %s %s' % (fa, fb)
            elif fa is not None and fb is not None and (abs(fa - fb) > 0.011 or ea['cause'] != eb['cause']): why = 'the fall %s %s, %s %s' % (fa, fb, ea['cause'], eb['cause'])
        for t in sorted(set(a['p']) & set(b['p'])):
            x, y = a['p'][t], b['p'][t]; rows += 1; off = [c for c in x if c in y and x[c] != y[c]]
            if off and not why: why = 'the row at %.2f s: %s' % (t, ', '.join('%s %s %s' % (c, x[c], y[c]) for c in off[:4]))
        if why: bad.append((k, why))
    total += len(both); wrong += len(bad)
    print('%s: %d surfers in both, %d rows, %d differ' % (path.split('/')[-1], len(both), rows, len(bad)))
    for k, why in bad[:6]: print('   ', k, why)
print('%d compared, %d differ' % (total, wrong)); sys.exit(1 if wrong or not total else 0)
