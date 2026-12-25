#!/usr/bin/env python3
"""The later press a second time, written from the words of LINE.md (25 December 2026, 08:45 UTC) and without a look at press.mjs: python3 -I checkPress.py <file of `press.mjs --json`> <run.jsonl[.gz] ...>
Every ride: up at 5 s, when the wall comes, the foot, the speed there, whether it arrives. Every cue: pressed or lost before it. Then for each foot and each press: the waves that count (somebody stood up with today's press or with this one), and on how many of them a ride comes to the foot, has 6.5 m/s there, and the better way arrives."""
import gzip, json, sys
from collections import Counter, defaultdict

def lines(path):
    with (gzip.open if path.endswith('.gz') else open)(path, 'rt') as f:
        return [json.loads(l) for l in f if l.strip()]

theirs = {'ride': {}, 'cue': {}, 'pop': {}}
for q in lines(sys.argv[1]): theirs[q['kind']][(q['sea'], q['foot'], q['wait'], q['x'], q['put'], q.get('way'))] = q
rides, cues, bad, seen = defaultdict(list), defaultdict(dict), 0, Counter()
for path in sys.argv[2:]:
    rows = lines(path); head = rows[0]; name = head['cols']; got = {}
    for o in rows:
        if o['kind'] in ('stand', 'p', 'end') and o['side'] == 'on':
            r = got.setdefault((o['start'], o['wave'], o['style'], o['wait']), {'p': []})
            if o['kind'] == 'p': r['p'].append(dict(zip(name, o['p'])))
            else: r[o['kind']] = o
    for (start, put, style, wait), r in got.items():
        way, _, side = style.partition('@'); side = 'right' if side == 'goofy' else 'left'; x0 = head['starts'][start]['x']; sea = head['seed']
        if r['end']['cue'] is not None: cues[side, wait][sea, x0, put] = r['end']['pop'] is not None
        if 'stand' not in r or not r['p']: continue
        P = r['p']; ends = [x['tS'] for x in P if x['ahead'] is not None and x['ahead'] < -2][:1] + ([] if r['end']['fell'] is None else [r['end']['fell']])
        end = min(ends, default=float('inf')); up = [x for x in P if x['tS'] <= end + 1e-6]
        wall = [x for x in up if x['share'] is not None and x['share'] > 0.5]; first = next((x['tS'] for x in wall if 0 <= x['toCrest'] < 12), None)
        on = [x for x in wall if x['toCrest'] >= -0.3]; foot = None
        if any(x['toFoot'] <= 0 for x in on):
            if on[0]['toFoot'] > 0: foot = next(x for x in on if x['toFoot'] <= 0)
            else:
                k = max(range(len(on)), key=lambda i: on[i]['high'])
                if k: foot = min(on[:k + 1], key=lambda x: x['high'])
        nose = None if foot is None else foot['nose'] + (360 if foot['nose'] < -90 else 0)
        me = {'up5': end > 5, 'came': first, 'at': foot and foot['tS'], 'speed': foot and foot['throughWater'], 'arrives': foot is not None and foot['throughWater'] >= 6.5 and 50 <= nose <= 70 and 3 <= foot['whiteTo'] <= 7}
        q = theirs['ride'].pop((sea, side, wait, x0, put, way), None); seen['rides'] += 1
        if q is None or any(me[k] != q[k] for k in me): bad += 1; print('differs', sea, side, wait, x0, put, way, me, q and {k: q[k] for k in me}); continue
        behind = 3.7 if P[0]['ahead'] is None else P[0]['ahead']
        rides[side].append({**me, 'wait': wait, 'way': way, 'sea': sea, 'pass': r['stand']['at'] + P[0]['tS'] - (160 + P[0]['z'] - behind) / 5.6})
for (side, wait), c in cues.items():
    for (sea, x0, put), pressed in c.items():
        q = theirs['cue'].pop((sea, side, wait, x0, put, None), None); seen['cues'] += 1
        if q is None or q['pressed'] != pressed: bad += 1; print('differs', 'cue', side, wait, sea, x0, put, pressed, q)
print('%d rides and %d cues read twice, %d differ, %d only in the first count' % (seen['rides'], seen['cues'], bad, len(theirs['ride']) + len(theirs['cue'])))
for side, v in rides.items():
    n = 0; last = None
    for r in sorted(v, key=lambda r: (r['sea'], r['pass'])):  # one wave: its crest passes 160 m out within 3 s of the first
        if last is None or r['sea'] != last[0] or r['pass'] - last[1] > 3: n += 1; last = (r['sea'], r['pass'])
        r['wave'] = n
    today = {r['wave'] for r in v if r['wait'] == 0}
    for wait in sorted({w for s, w in cues if s == side}):
        w = [r for r in v if r['wait'] == wait]; count = today | {r['wave'] for r in w}; on = lambda test: len({r['wave'] for r in w if test(r)})
        best = Counter(a for a, _ in {(r['way'], r['wave']) for r in w if r['arrives']}).most_common(1)
        c = cues[side, wait].values()
        print('%s foot forward, pressed %g s after the cue: cues %d, lost before it %d; %d rides, on %d of %d waves that count; up when the wall comes %d; at the foot %d on %d; 6.5 m/s there on %d; the better way arrives on %d' % (
            side, wait, len(c), sum(not p for p in c), len(w), on(lambda r: True), len(count), sum(r['came'] is not None for r in w), sum(r['at'] is not None for r in w), on(lambda r: r['at'] is not None), on(lambda r: r['speed'] is not None and r['speed'] >= 6.5), best[0][1] if best else 0))
