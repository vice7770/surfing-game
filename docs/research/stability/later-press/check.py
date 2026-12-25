#!/usr/bin/env python3
"""The second reader of REGISTRATION.md, written apart from count.mjs: python3 -I check.py <the first reader's --json file> <run.jsonl[.gz] ...>
It reads the raw rows itself, works out every try, every wave and the four lines again, and says how many differ. The chance by the wave is exact here (all signs, by adding up the sums), not drawn."""
import collections, gzip, json, math, sys

FOUR = ('r2-1', 'p3i-1', 'l2-0.5', 'none-1'); INF = math.inf
first = [json.loads(l) for l in open(sys.argv[1])]
near = lambda a, b, by=1e-6: (a is None and b is None) or (a is not None and b is not None and abs(a - b) <= by)
num = lambda x: INF if x == 'inf' else -INF if x == '-inf' else x

def chance(values):
    """All signs: how often is the sum as far from nothing as this one? The values are whole multiples of 1/60."""
    v = [round(x * 60) for x in values]; assert all(abs(a - x * 60) < 1e-6 for a, x in zip(v, values)); goal = abs(sum(v)); ways = {0: 1.0}
    for a in v:
        if not a: continue
        new = collections.defaultdict(float)
        for s, w in ways.items(): new[s + a] += w / 2; new[s - a] += w / 2
        ways = new
    return sum(w for s, w in ways.items() if abs(s) >= goal)

tries = {}; cues = {}; order = []
for path in sys.argv[2:]:
    with (gzip.open if path.endswith('.gz') else open)(path, 'rt') as f: head, *rows = [json.loads(l) for l in f]
    assert rows[-1]['kind'] == 'done', path
    size, sea, C, U = head['swell'], head['seed'], head['cols'], head['upCols']; order = head['hands']
    end = {}; press = {}; at = {}; way = collections.defaultdict(list)
    for o in rows:
        k = (o.get('start'), o.get('wave'), o.get('wait'), o.get('style'))
        if o['kind'] == 'end': end[k] = o
        elif o['kind'] == 'press': press[k] = (o, dict(zip(U, o['p'])))
        elif o['kind'] == 'u': way[k].append(dict(zip(U, o['p'])))
        elif o['kind'] == 'p':
            t = o['p'][0]
            if abs(t - round(t)) < 0.01 and round(t) in (2, 3, 4, 5): at[k + (round(t),)] = dict(zip(C, o['p']))
    lead = head['hands'][0]
    for (start, put, wait, style), e in end.items():
        if style != lead or wait != 0 or e['cue'] is None: continue
        row, p = press[(start, put, 0, lead)]; back = p['ahead'] if p['ahead'] is not None else 3.7; pace = p['crestSpeed'] if p['crestSpeed'] is not None else 8
        crest = p['z'] - back; home = head['starts'][start]['z'] - 36
        cues[(size, sea, start, put)] = {'pass': row['at'] + (-200 - crest) / pace, 'own': abs(row['at'] - (crest - home) / pace - e['placed']) < 3}
        for w in head['waits']:
            boss = end[(start, put, w, lead)]
            for h in head['hands']:
                q = end.get((start, put, w, h)); t = {'stood': False, 'over': -INF, 'up5': False, 'ride5': False, 'turned': False, 'v': [None] * 4, 'ahead': [None] * 4}
                if q is None: assert boss['pop'] is None
                elif q['stand'] is not None:
                    over = min(INF if q['fell'] is None else q['fell'], INF if q['lost'] is None else q['lost']); got = [at.get((start, put, w, h, s)) if over > s else None for s in (2, 3, 4, 5)]
                    t = {'stood': True, 'over': over, 'up5': over > 5, 'ride5': q['stand'] + over > q['cue'] + 5, 'turned': q['turned'] is not None and q['turned'] + 0.5 < over, 'v': [g and g['v'] for g in got], 'ahead': [g and g['ahead'] for g in got]}
                tries[(size, sea, start, put, w, h)] = t
            # How a pop-up without a stand ended.
            if boss['stand'] is not None: how = 'stood'
            elif boss['pop'] is None: how = 'lost before the press'
            elif boss['cause'] is None: how = 'lay down again'
            else:
                u = [press[(start, put, w, lead)][1]] + way[(start, put, w, lead)]; stop = u[-1]['tS']
                how = 'nose under' if any(x['noseOver'] < 0 and x['tS'] >= stop - 0.3 - 1e-6 for x in u) else 'board lost' if boss['cause'] == 'lost board' else 'thrown'
            cues[(size, sea, start, put)][w] = how
for sea in {k[:2] for k in cues}:
    n = 0; base = -INF
    for k in sorted((k for k in cues if k[:2] == sea), key=lambda k: cues[k]['pass']):
        if cues[k]['pass'] - base > 3: n += 1; base = cues[k]['pass']
        cues[k]['wave'] = sea + (n,)

# Every try against the first reader's.
bad = 0; seen = 0; same = {}
for c in (o for o in first if o.get('kind') != 'lines'):
    k = (c['size'], c['sea'], c['start'], c['put']); mine = cues.get(k)
    if mine is None: bad += 1; print('no such cue here', k); continue
    if same.setdefault(c['wave'], mine['wave']) != mine['wave'] or c['own'] != mine['own']: bad += 1; print('another wave', k)
    for w, press_ in c['presses'].items():
        w = float(w); w = int(w) if w == int(w) else w
        if press_['how'] != mine[w]: bad += 1; print('another end of the pop-up', k, w, press_['how'], mine[w])
        for t in press_['tries']:
            m = tries[k + (w, t['style'])]; seen += 1
            if any(t[x] != m[x] for x in ('stood', 'up5', 'ride5', 'turned')) or not (num(t['over']) == m['over'] or near(num(t['over']), m['over'])) or any(not near(a and a['v'], v) or not near(a and a['ahead'], d) for a, v, d in zip(t['at'], m['v'], m['ahead'])): bad += 1; print('another try', k, w, t['style'], t, m)
if len(same) != len(set(same.values())) or len(cues) != sum(o.get('kind') != 'lines' for o in first): bad += 1; print('the waves or the cues are not the same ones')
print('%d tries of %d cues on %d waves read a second time: %d differ' % (seen, len(cues), len(set(same.values())), bad))

# The four lines again.
off = 0
for o in (o for o in first if o.get('kind') == 'lines'):
    w = o['wait']; K = [k for k in cues if o['starts'] == 'all' or k[2] == 0]; waves = sorted({cues[k]['wave'] for k in K})
    def count(what, hands=order, size=None):
        here = [k for k in K if size in (None, k[0])]; now = sum(tries[k + (0, h)][what] for k in here for h in hands); then = sum(tries[k + (w, h)][what] for k in here for h in hands); n = len(here) * len(hands)
        each = []
        for v in waves:
            d = [tries[k + (w, h)][what] - tries[k + (0, h)][what] for k in here if cues[k]['wave'] == v for h in hands]
            if d: each.append(sum(d) / len(d))
        return n, now, then, 100 * (then - now) / n, chance(each) if len(hands) == len(order) else None
    n, now, then, more, p = count('up5'); sizes = sorted({k[0] for k in K}); by = {s: count('up5', size=s)[3] for s in sizes}; b = count('ride5'); c = count('turned', FOUR)
    pairs = [(tries[k + (w, h)]['v'][3], tries[k + (0, h)]['v'][3]) for k in K for h in order]; pairs = [x for x in pairs if None not in x]; ratio = sum(x[0] for x in pairs) / sum(x[1] for x in pairs) if pairs else math.nan
    d = {(s, h): count('up5', (h,), s)[3] for s in sizes for h in order}
    holds = {'a': more >= 5 - 1e-9 and p <= 0.05 and min(by.values()) >= -2 - 1e-9, 'b': b[2] >= b[1], 'c': c[3] >= -3 - 1e-9 and not ratio < 0.97, 'd': min(d.values()) >= -4 - 1e-9}
    ok = (o['a']['now'], o['a']['then'], o['b']['now'], o['b']['then'], o['c']['now'], o['c']['then'], o['v']['pairs']) == (now, then, b[1], b[2], c[1], c[2], len(pairs)) and near(o['a']['more'], more, 1e-9) and abs(o['chance'] - p) < 0.006 and abs(o['chanceB'] - b[4]) < 0.006 and all(near(o['size'][s]['more'], by[s], 1e-9) for s in sizes) and all(near(x['more'], d[(x['size'], x['hand'])], 1e-9) for x in o['d']) and (not pairs or near(o['v']['then'] / o['v']['now'], ratio, 1e-9)) and o['holds'] == holds
    off += not ok
    print('%s %.1f s, %s: (a) %d -> %d of %d, %+.1f, chance %.4f, %s; (b) %d -> %d, chance %.4f; (c) %d -> %d, speed %+.1f %% in %d pairs; (d) worst %s %+.1f; holds %s%s' % ('the game\'s own start' if o['starts'] == 'one' else 'three starts', w, 'pressed after the cue', now, then, n, more, p, ', '.join('%s %+.1f' % x for x in by.items()), b[1], b[2], b[4], c[1], c[2], 100 * (ratio - 1), len(pairs), *min(((' '.join(k), v) for k, v in d.items()), key=lambda x: x[1]), ''.join(k for k, v in holds.items() if v) or 'none', '' if ok else '   <- THE FIRST READER SAYS OTHERWISE'))
print('%d sets of lines worked out again: %d differ' % (sum(o.get('kind') == 'lines' for o in first), off))
