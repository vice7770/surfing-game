#!/usr/bin/env python3
"""The reading wave by wave a second time, written from the words of LINE.md and without a look at bywave.mjs: python3 -I checkByWave.py <file of `bywave.mjs --json`> <run.jsonl[.gz] ...>
For each ride: when the wall comes (its share over a half, its crest 0 to 12 m behind them) and the speed then, the foot and the speed there, whether it arrives. Then for each foot forward: the pop-ups, on how many waves somebody is up when the wall comes, comes to the foot, has 6.5 m/s there, and the way that arrives on the most waves."""
import gzip, json, sys
from collections import Counter, defaultdict

def lines(path):
    with (gzip.open if path.endswith('.gz') else open)(path, 'rt') as f:
        return [json.loads(l) for l in f if l.strip()]

theirs = {(q['size'], q['sea'], q['out'], q['x'], q['put'], q['way'], q['foot']): q for q in lines(sys.argv[1])}
sets, pops, seen, bad = defaultdict(list), defaultdict(dict), 0, 0
for path in sys.argv[2:]:
    rows = lines(path); head = rows[0]; name = head['cols']; got = {}
    for o in rows:
        if o['kind'] in ('stand', 'p', 'end') and o['side'] == 'on':
            r = got.setdefault((o['start'], o['wave'], o['style']), {'p': []})
            if o['kind'] == 'p': r['p'].append(dict(zip(name, o['p'])))
            else: r[o['kind']] = o
    for (start, put, style), r in got.items():
        way, _, side = style.partition('@'); side = 'right' if side == 'goofy' else 'left'; spot = head['starts'][start]; key = (head['swell'], side, -spot['z'])
        if 'end' in r and r['end']['pop'] is not None: pops[key].setdefault((head['seed'], start, put), []).append((r['end']['stand'] is not None, r['end']['cause']))
        if 'stand' not in r or not r['p'] or not (way == 'r2-along' or way.startswith('s') and '-n' in way): continue
        seen += 1; P = r['p']
        gone = [x['tS'] for x in P if x['ahead'] is not None and x['ahead'] < -2][:1] + ([r['end']['fell']] if r['end']['fell'] is not None else [])
        end = min(gone) if gone else float('inf'); up = [x for x in P if x['tS'] <= end + 1e-6]
        wall = [x for x in up if x['share'] is not None and x['share'] > 0.5]
        first = next((x for x in wall if 0 <= x['toCrest'] < 12), None); on = [x for x in wall if x['toCrest'] >= -0.3]; foot = None
        if any(x['toFoot'] <= 0 for x in on):
            if on[0]['toFoot'] > 0: foot = next(x for x in on if x['toFoot'] <= 0)
            else:
                k = max(range(len(on)), key=lambda i: on[i]['high'])  # the first of the highest
                if k > 0: foot = min(on[:k + 1], key=lambda x: x['high'])
        nose = None if foot is None else foot['nose'] + (360 if foot['nose'] < -90 else 0)
        me = {'came': first and first['tS'], 'cameSpeed': first and first['throughWater'], 'at': foot and foot['tS'], 'speed': foot and foot['throughWater'], 'arrives': foot is not None and foot['throughWater'] >= 6.5 and 50 <= nose <= 70 and 3 <= foot['whiteTo'] <= 7}
        q = theirs.get((head['swell'], head['seed'], -spot['z'], spot['x'], put, way, side))
        wrong = ['not there'] if q is None else [k for k in me if me[k] != q[k]]
        if wrong: bad += 1; print('differs', head['swell'], head['seed'], spot, put, style, wrong, me, q and {k: q[k] for k in me}); continue
        behind = 3.7 if P[0]['ahead'] is None else P[0]['ahead']
        sets[key].append({**me, 'way': way, 'sea': head['seed'], 'pass': r['stand']['at'] + P[0]['tS'] - (160 + P[0]['z'] - behind) / 5.6})
print('%d rides read twice, %d differ' % (seen, bad))
for key, v in sorted(sets.items(), key=str):
    n = 0; last = None
    for r in sorted(v, key=lambda r: (r['sea'], r['pass'])):
        if last is None or r['sea'] != last[0] or r['pass'] - last[1] > 3: n += 1; last = (r['sea'], r['pass'])
        r['wave'] = n
    on = lambda test: len({r['wave'] for r in v if test(r)}); best = Counter(w for w, _ in {(r['way'], r['wave']) for r in v if r['arrives']}).most_common(1)
    asked = list(pops[key].values()); lost = [p for p in asked if not any(s for s, _ in p)]
    print('%s, %s foot forward, %g m out: pop-ups %d asked, %d lost %s; %d rides on %d waves; up when the wall comes %d on %d; at the foot %d on %d; 6.5 m/s there on %d; the best way arrives on %d' % (*key, len(asked), len(lost), dict(Counter(p[0][1] for p in lost)), len(v), n, sum(r['came'] is not None for r in v), on(lambda r: r['came'] is not None), sum(r['at'] is not None for r in v), on(lambda r: r['at'] is not None), on(lambda r: r['speed'] is not None and r['speed'] >= 6.5), best[0][1] if best else 0))
