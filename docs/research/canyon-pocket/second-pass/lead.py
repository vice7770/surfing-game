#!/usr/bin/env python3
"""The pass lines from along-probe.ts's rows, read two ways: from every piece of moving foam (as along.py reads them), and
from the leading piece on each crest alone, the one a surfer rides beside.
usage: python3 -I lead.py <rows.jsonl> [...]
Moving foam: 0.5 m/s or more along the wave, on a face of 1 m or more at its front. A crest's pieces: fronts whose crests lie
within 5 m across shore, with 0.5 m more for each metre between them along shore (the crest lies at an angle to the shore).
The leader is the piece furthest along. `late`: the same after the crest's foam's first 3 s (the pocket has to grow).
The arm's far end: fronts at x -168 and beyond on the start peak's right arm, where the wave runs out (the order does not
count them).
"""
import collections, json, statistics as st, sys


def q(v, p):
    v = sorted(v)
    return v[min(len(v) - 1, int(p * len(v)))] if v else float('nan')


def med(v):
    return st.median(v) if v else float('nan')


def load(path):
    last, keep = {}, []
    for line in open(path):
        try:
            d = json.loads(line)
        except ValueError:
            continue
        if 'rows' not in d:
            continue
        d['R'] = {r['d']: r for r in d['rows']}
        p = last.get(d['id'])
        last[d['id']] = d
        if not p or d['t'] - p['t'] > 0.11:
            continue
        d['v'] = (d['front'] - p['front']) * d['way'] / (d['t'] - p['t'])
        d['p'] = p
        if d['v'] < 0.5 or 0 not in d['R'] or 0 not in p['R'] or d['R'][0]['H'] < 1:
            continue
        keep.append(d)
    return keep


def leaders(keep):
    """Each sample's crest (an id that lasts while the crest's foam moves) and whether it leads it."""
    by = collections.defaultdict(list)
    for d in keep:
        by[d['t']].append(d)
    crests, n, out = [], 0, []
    for t in sorted(by):
        groups = []
        for d in sorted(by[t], key=lambda d: -d['front'] * d['way']):
            for g in groups:
                a = g[0]
                if abs(d['R'][0]['cz'] - a['R'][0]['cz']) <= 5 + 0.5 * abs(d['front'] - a['front']):
                    g.append(d)
                    break
            else:
                groups.append([d])
        for g in groups:
            a = g[0]
            hit = None
            for c in crests:
                if t - c['t'] < 1.5 and abs(a['R'][0]['cz'] - (c['cz'] + 6 * (t - c['t']))) < 6 and abs(a['front'] - c['front']) < 20:
                    hit = c
                    break
            if not hit:
                n += 1
                hit = {'id': n, 'start': t}
                crests.append(hit)
            hit.update(t=t, cz=a['R'][0]['cz'], front=a['front'])
            for i, d in enumerate(g):
                d['crest'], d['lead'], d['age'] = hit['id'], i == 0, t - hit['start']
            out.append(a)
    return out


def hh(d, x, k='hh'):
    r = d['R'].get(x)
    return r[k] if r and r.get(k) is not None else None


def report(name, rows, same):
    """`same(d)`: the earlier sample to compare d with for the flicker, or None."""
    if not rows:
        print(f'   {name}: no samples')
        return
    print(f'   {name}: {len(rows)} samples')
    xs = (-6, -4, -2, 0, 2, 4, 6, 9, 12, 15)
    for label, pick in (('all', rows), ('late', [d for d in rows if d.get('age', 9) >= 3])):
        cells = ' '.join('%5.1f' % med([hh(d, x) for d in pick if hh(d, x) is not None]) for x in xs)
        print(f'     half-way, deg, {label:4s} at ' + ' '.join('%d' % x for x in xs) + f' m: {cells}   ({len(pick)})')
    for a in (2, 4):
        late = [d for d in rows if d.get('age', 9) >= 3]
        print(f'     at {a} m: 25 % of the height {med([hh(d, a, "q25") for d in late if hh(d, a, "q25") is not None]):.1f}, half {med([hh(d, a) for d in late if hh(d, a) is not None]):.1f}, '
              f'80 % {med([hh(d, a, "q80") for d in late if hh(d, a, "q80") is not None]):.1f} deg; bottom radius, m: median {med([hh(d, a, "rad") for d in late if hh(d, a, "rad") is not None]):.2f}, '
              f'lowest tenth {q([hh(d, a, "rad") for d in late if hh(d, a, "rad") is not None], .1):.2f}   (late)')
    for a in (0, 2, 4):
        f = [abs(hh(d, a) - hh(same(d), a)) for d in rows if same(d) is not None and hh(d, a) is not None and hh(same(d), a) is not None]
        print(f'     S1 flicker at {a} m, deg a sample: median {med(f):.2f}, p95 {q(f, .95):.2f}   ({len(f)})')
    again = []
    for d in rows:
        v = [hh(d, x) for x in range(0, 13) if hh(d, x) is not None]
        if not v:
            continue
        low, most = v[0], 0.0
        for a in v:
            low = min(low, a)
            most = max(most, a - low)
        again.append(most)
    print(f'     S2 rises again, 0 to 12 m, deg: median {med(again):.1f}, p90 {q(again, .9):.1f}')
    where = collections.Counter()
    for d in rows:
        x = max((d['R'][x]['hh'] or 0, x) for x in d['R'] if -8 <= x <= 16)[1]
        d['top'] = x
        where['behind' if x < 0 else '0 to 3 m' if x <= 3 else '4 to 8 m' if x <= 8 else 'over 8 m'] += 1
    print('     S3 the steepest section sits: ' + ', '.join(f'{k} {100 * n / len(rows):.0f} %' for k, n in where.most_common()))
    steep = [max(d['R'][x]['mh'] or 0 for x in d['R']) for d in rows]
    print(f'     the steepest reading anywhere: {max(steep):.1f} deg')


for path in sys.argv[1:]:
    keep = load(path)
    print(f"== {path.split('/')[-1]}: {len(keep)} samples of moving foam on {len({d['id'] for d in keep})} pieces")
    if not keep:
        continue
    lead = leaders(keep)
    report('every piece', keep, lambda d: d['p'] if 0 in d['p']['R'] else None)
    before = {}
    for d in lead:
        d['was'] = before.get(d['crest'])
        before[d['crest']] = d
    report('the leading piece of each crest', lead, lambda d: d['was'] if d['was'] is not None and d['was']['id'] == d['id'] and d['t'] - d['was']['t'] < 0.11 else None)
    # S7: per crest, the longest stretch with the steepest section more than 1 m behind the leading front.
    runs = collections.defaultdict(list)
    for d in lead:
        runs[d['crest']].append(d)
    print('   S7, each crest with 5 s or more of moving foam (the leading piece): time, front, median at 2 m; share and longest stretch with the steepest section over 1 m behind: all, after 3 s, and after 3 s short of the arm\'s far end (x -168 on the right arm)')
    for c, L in sorted(runs.items()):
        span = L[-1]['t'] - L[0]['t']
        if span < 5:
            continue
        def worst(rows):
            longest, since, behind = 0.0, None, 0
            for d in rows:
                if d['top'] < -1:
                    behind += 1
                    since = d['t'] if since is None else since
                    longest = max(longest, d['t'] - since + 0.05)
                else:
                    since = None
            return (100 * behind / len(rows) if rows else float('nan')), longest
        a, b = worst(L), worst([d for d in L if d['age'] >= 3])
        e = worst([d for d in L if d['age'] >= 3 and d['front'] * d['way'] < 168])
        print(f"     crest {c}: {L[0]['t']:.1f} to {L[-1]['t']:.1f} s, front {L[0]['front']:.0f} to {L[-1]['front']:.0f}, {med([hh(d, 2) for d in L if hh(d, 2) is not None]):.0f} deg | all: {a[0]:.0f} %, {a[1]:.2f} s | after 3 s: {b[0]:.0f} %, {b[1]:.2f} s | short of the end: {e[0]:.0f} %, {e[1]:.2f} s")
