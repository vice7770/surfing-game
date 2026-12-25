#!/usr/bin/env python3
"""Who comes to the wall's foot fast enough if the asked speed fits the wall's own height? python3 -I scaledFoot.py <run.jsonl[.gz] ...>
The 6.5 m/s were asked on a wall of 2.4 m. A lower wall asks for less, by the root of its height: v / sqrt(H / 2.4), H the wall's height when the surfer is at its foot. The nose (50 to 70 degrees off the beach) and the place (3 to 7 m ahead of the white) stay.
Written without a look at the coordinator's own count. A ride that lies in two runs is counted once. A wave is the same one when its crest passes 160 m out within 3 s, over all runs of a sea. Told for each ride that has all three: how high up the wall it gets in the next 2 s (1: the crest), and after how many seconds it is over.
Left out: copies that turn up the wall later, and rides that only go down it (they don't come to its foot, LINE.md)."""
import gzip, json, math, sys

rides = {}; files = 0; twice = 0
for path in sys.argv[1:]:
    with (gzip.open if path.endswith('.gz') else open)(path, 'rt') as f: rows = [json.loads(l) for l in f if l.strip()]
    head = rows[0]; name = head['cols']; got = {}; files += 1
    for o in rows:
        if o['kind'] in ('stand', 'p', 'end') and o['side'] == 'on':
            r = got.setdefault((o['start'], o['wave'], o['style'], o.get('wait') or 0), {'p': []})
            if o['kind'] == 'p': r['p'].append(dict(zip(name, o['p'])))
            else: r[o['kind']] = o
    for (start, put, style, wait), r in got.items():
        if 'stand' not in r or not r['p'] or 'end' not in r: continue
        P = r['p']; over = [x['tS'] for x in P if x['ahead'] is not None and x['ahead'] < -2][:1] + ([] if r['end']['fell'] is None else [r['end']['fell']]); over = min(over, default=math.inf)
        up = [x for x in P if x['tS'] <= over + 1e-6]; on = [x for x in up if x['share'] is not None and x['share'] > 0.5 and x['toCrest'] >= -0.3]; foot = None
        if any(x['toFoot'] <= 0 for x in on):
            if on[0]['toFoot'] > 0: foot = next(x for x in on if x['toFoot'] <= 0)
            else:
                k = max(range(len(on)), key=lambda i: on[i]['high'])
                if k: foot = min(on[:k + 1], key=lambda x: x['high'])
        if foot is None: continue
        at = head['starts'][start]; key = (head['swell'], head['seed'], at['x'], at['z'], put, style, wait); behind = 3.7 if P[0]['ahead'] is None else P[0]['ahead']
        twice += key in rides
        rides[key] = {'pass': r['stand']['at'] + P[0]['tS'] - (160 + P[0]['z'] - behind) / 5.6, 'v': foot['throughWater'], 'H': foot['height'], 'nose': foot['nose'] + (360 if foot['nose'] < -90 else 0), 'white': foot['whiteTo'],
            'left': over - foot['tS'], 'high': max(x['high'] for x in up if foot['tS'] <= x['tS'] <= foot['tS'] + 2 and x['high'] is not None)}
n = 0; last = None
for key, r in sorted(rides.items(), key=lambda e: (e[0][0], e[0][1], e[1]['pass'])):
    if last is None or key[:2] != last[0] or r['pass'] - last[1] > 3: n += 1; last = (key[:2], r['pass'])
    r['wave'] = n; r['scaled'] = r['v'] / math.sqrt(r['H'] / 2.4)
print('%d runs, %d rides at the foot, %d of them in two runs and counted once' % (files, len(rides) + twice, twice))
told = lambda v: '%d on %d' % (len(v), len({r['wave'] for r in v}))
mid = lambda v: sorted(v)[len(v) // 2]
for size in ('medium', 'big'):
    R = [r for k, r in rides.items() if k[0] == size]
    if not R: continue
    print('%s: %s waves at the foot; the wall %.2f m high in the middle (%.2f to %.2f); speed %.1f, scaled %.1f, the most %.1f' % (size, told(R), mid([r['H'] for r in R]), min(r['H'] for r in R), max(r['H'] for r in R), mid([r['v'] for r in R]), mid([r['scaled'] for r in R]), max(r['scaled'] for r in R)))
    for asked in (6.5, 6.0, 5.5):
        A = [r for r in R if r['scaled'] >= asked]; B = [r for r in A if 50 <= r['nose'] <= 70]; C = [r for r in B if 3 <= r['white'] <= 7]
        print('  %.1f and more: %s waves; the nose right too: %s; the place too: %s%s' % (asked, told(A), told(B), told(C), '; up to (over after): %s' % ', '.join('%.2f (%.1f s)' % (r['high'], r['left']) for r in sorted(C, key=lambda r: r['high'])) if C else ''))
