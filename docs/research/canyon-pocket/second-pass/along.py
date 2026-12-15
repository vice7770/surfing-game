#!/usr/bin/env python3
"""The face's angle along the wave, from along-probe.ts's rows.
usage: python3 -I along.py <rows.jsonl> [...]
Only moving foam (0.5 m/s or more along the wave) on faces of 1 m or more at the foam's front. `half-way` is the HUD's
angle (the two-axis gradient) half-way up the face.
  rises again   going away from the foam, 0 to 12 m, the most the half-way angle climbs back (0 = it only falls)
  flicker       how much the half-way angle at a fixed distance from the foam changes between two samples 0.05 to 0.11 s apart
"""
import collections, json, statistics as st, sys


def rows(path):
    for line in open(path):
        try:
            d = json.loads(line)
        except ValueError:
            continue
        if 'rows' in d:
            yield d


def q(v, p):
    v = sorted(v)
    return v[min(len(v) - 1, int(p * len(v)))]


for path in sys.argv[1:]:
    last, keep, flick = {}, [], collections.defaultdict(list)
    for d in rows(path):
        d['R'] = {r['d']: r for r in d['rows']}
        p = last.get(d['id'])
        last[d['id']] = d
        if not p or d['t'] - p['t'] > 0.11:
            continue
        v = (d['front'] - p['front']) * d['way'] / (d['t'] - p['t'])
        if v < 0.5 or 0 not in d['R'] or 0 not in p['R'] or d['R'][0]['H'] < 1:
            continue
        d['v'] = v
        keep.append(d)
        for a in (0, 2, 4):
            if a in d['R'] and a in p['R'] and d['R'][a]['hh'] is not None and p['R'][a]['hh'] is not None:
                flick[a].append(abs(d['R'][a]['hh'] - p['R'][a]['hh']))
    print(f"== {path.split('/')[-1]}: {len(keep)} samples on {len({d['id'] for d in keep})} pieces of foam")
    if not keep:
        continue
    print('   foam along the wave, m/s: median %.1f, p90 %.1f' % (st.median([d['v'] for d in keep]), q([d['v'] for d in keep], .9)))
    gap = [(d['tip'] - d['front']) * d['way'] for d in keep]
    print("   the sea's own break ahead of the foam, m: median %.0f, p90 %.0f" % (st.median(gap), q(gap, .9)))
    xs = range(-8, 21, 2)
    print('   metres ahead    ' + ' '.join(f'{x:5d}' for x in xs))
    for k, name in (('hh', 'half-way, deg'), ('mh', 'steepest, deg'), ('H', 'height, m')):
        cells = []
        for x in xs:
            v = [d['R'][x][k] for d in keep if x in d['R'] and d['R'][x][k] is not None]
            cells.append(f'{st.median(v):5.1f}' if v else '    -')
        print('   ' + name.ljust(16) + ' '.join(cells))
    for a in (0, 2, 4, 6):
        v = [d['R'][a]['hh'] for d in keep if a in d['R'] and d['R'][a]['hh'] is not None]
        print(f'   half-way at {a} m: p10 {q(v, .1):.0f}, median {st.median(v):.0f}, p90 {q(v, .9):.0f}')
    for a in (0, 2, 4):
        if flick[a]:
            print(f'   flicker at {a} m, deg a sample: median {st.median(flick[a]):.1f}, p95 {q(flick[a], .95):.1f}')
    again = []
    for d in keep:
        v = [d['R'][x]['hh'] for x in range(0, 13) if x in d['R'] and d['R'][x]['hh'] is not None]
        low, most = v[0], 0.0
        for a in v:
            low = min(low, a)
            most = max(most, a - low)
        again.append(most)
    print('   rises again, deg: median %.1f, p90 %.1f' % (st.median(again), q(again, .9)))
    where = collections.Counter()
    for d in keep:
        x = max((d['R'][x]['hh'] or 0, x) for x in d['R'] if -8 <= x <= 16)[1]
        where['behind' if x < 0 else '0 to 3 m' if x <= 3 else '4 to 8 m' if x <= 8 else 'over 8 m'] += 1
    print('   the steepest section sits: ' + ', '.join(f'{k} {100 * n / len(keep):.0f} %' for k, n in where.most_common()))
