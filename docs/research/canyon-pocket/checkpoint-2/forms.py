#!/usr/bin/env python3
"""How long the steep part takes to form beside the leading foam, crest by crest, from along-probe.ts's rows.
usage: python3 -I forms.py <rows.jsonl> [...]
A crest is followed from reading to reading by its leading piece's crest line (it runs in at about 5.6 m/s; a reading within 6 m of
where the last one would now be, and within 2 s of it, is the same crest). For each crest with 5 s or more of moving foam: the seconds from its first moving foam until the face
2 m ahead of the leading foam first reads 28, 30 and 35 degrees half-way up and stays there for 0.3 s; and that face's median from 3 s on.
"""
import collections, json, statistics as st, sys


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


for path in sys.argv[1:]:
    by = load(path)
    crests = []  # each: {'cz': its leading piece's crest line at its last reading, 'last': when, 'rows': [(t, angle at 2 m)]}
    for t in sorted(by):
        seen = {}
        for d in by[t]:
            cz = d['R'][0]['cz']
            crest = next((c for c in crests if t - c['last'] < 2 and abs(cz - (c['cz'] + 5.6 * (t - c['last']))) < 6), None)
            if crest is None:
                crest = {'cz': cz, 'last': t, 'rows': []}
                crests.append(crest)
            if id(crest) not in seen or d['front'] * d['way'] > seen[id(crest)][0]:
                seen[id(crest)] = (d['front'] * d['way'], d, crest)
        for _, d, crest in seen.values():
            crest['cz'] = d['R'][0]['cz']
            crest['last'] = t
            if 2 in d['R']:
                crest['rows'].append((t, d['R'][2]['half']))
    whole = [c for c in crests if len(c['rows']) > 1 and c['rows'][-1][0] - c['rows'][0][0] >= 5]
    print(path.split('/')[-1], '| crests with 5 s or more of moving foam:', len(whole))
    for level in (28, 30, 35):
        times = []
        for c in whole:
            t0 = c['rows'][0][0]
            hit = None
            for i, (t, a) in enumerate(c['rows']):
                if a >= level and all(b >= level for tt, b in c['rows'][i:] if tt - t <= 0.3):
                    hit = t - t0
                    break
            times.append(hit)
        got = sorted(x for x in times if x is not None)
        print('   to %d deg at 2 m: reached on %d of %d crests; seconds after the first moving foam: %s; median %s' % (
            level, len(got), len(whole), ' '.join('%.1f' % x for x in got), ('%.1f' % st.median(got)) if got else '-'))
    late = [a for c in whole for t, a in c['rows'] if t - c['rows'][0][0] >= 3]
    print('   the face 2 m ahead from 3 s on: median %.1f deg, lowest tenth %.1f, highest tenth %.1f' % (st.median(late), sorted(late)[len(late) // 10], sorted(late)[9 * len(late) // 10]))
