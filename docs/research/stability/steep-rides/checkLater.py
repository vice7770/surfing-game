#!/usr/bin/env python3
"""Whether a later stick saves falls, a second time, written from the words of LINE.md (24 December, 22:20 UTC) and without a look at later.mjs: python3 -I checkLater.py <run.jsonl[.gz] ...>
Six ways a moment of the stick, left foot forward; a wave's share of rides up 5 s after the stand against its share with the stick at 0.5 s; the mean by the wave, and how often coin tosses for the signs give as much."""
import gzip, itertools, json, random, re, sys

def lines(path):
    with (gzip.open if path.endswith('.gz') else open)(path, 'rt') as f:
        return [json.loads(l) for l in f if l.strip()]

rides = {}
for path in sys.argv[1:]:
    rows = lines(path); head = rows[0]; at = {c: i for i, c in enumerate(head['cols'])}; got = {}
    for o in rows:
        if o['kind'] in ('stand', 'p', 'end') and o['side'] == 'on' and re.fullmatch(r's[\d.]+-n\d+-(held|let)', o['style']):
            r = got.setdefault((o['start'], o['wave'], o['style']), {'p': []})
            if o['kind'] == 'p': r['p'].append(o['p'])
            else: r[o['kind']] = o
    for (start, put, way), r in got.items():
        if 'stand' not in r: continue
        spot = head['starts'][start]; v = lambda x, c: x[at[c]]
        over = [t for t in ([v(x, 'tS') for x in r['p'] if v(x, 'ahead') is not None and v(x, 'ahead') < -2][:1] + [r['end']['fell']]) if t is not None]; end = min(over) if over else float('inf')
        first = r['p'][0]; behind = v(first, 'ahead') if v(first, 'ahead') is not None else 3.7
        came = any(v(x, 'share') is not None and v(x, 'share') > 0.5 and 0 <= v(x, 'toCrest') < 12 for x in r['p'] if v(x, 'tS') <= end + 1e-6)
        rides.setdefault((head['swell'], -spot['z']), []).append({'sea': head['seed'], 'stick': float(way[1:way.index('-')]), 'pass': r['stand']['at'] + v(first, 'tS') + (behind - 160 - v(first, 'z')) / 5.6, 'up5': end > 5, 'came': came})

def chance(d):
    d = [x for x in d if abs(x) > 1e-9]
    if not d: return 1.0
    goal = abs(sum(d)) - 1e-9
    if len(d) <= 20: return sum(abs(sum(s * x for s, x in zip(signs, d))) >= goal for signs in itertools.product((1, -1), repeat=len(d))) / 2 ** len(d)
    toss = random.Random(7); n = 100000; return (sum(abs(sum(x if toss.random() < 0.5 else -x for x in d)) >= goal for _ in range(n)) + 1) / (n + 1)

for (size, out), v in rides.items():
    n = {}
    for sea in {r['sea'] for r in v}:
        k, first = 0, float('-inf')
        for r in sorted((r for r in v if r['sea'] == sea), key=lambda r: r['pass']):
            if r['pass'] - first > 3: k, first = k + 1, r['pass']
            r['wave'] = (sea, k)
    waves = sorted({r['wave'] for r in v})
    print('%s, %g m out: %d rides on %d waves' % (size, out, len(v), len(waves)))
    for stick in (0.5, 1.0, 1.5, 2.0):
        w = [r for r in v if r['stick'] == stick]; line = '   the stick at %.1f s: %d rides, %d up at 5 s, %d when the wall comes' % (stick, len(w), sum(r['up5'] for r in w), sum(r['came'] for r in w))
        if stick > 0.5:
            for what in ('up5', 'came'):
                part = lambda wave, s: (lambda g: sum(r[what] for r in g) / len(g))([r for r in v if r['wave'] == wave and r['stick'] == s])
                d = [part(wave, stick) - part(wave, 0.5) for wave in waves]; line += '; %s %+.2f by the wave, %d differ, chance %.3f' % (what, sum(d) / len(d), sum(abs(x) > 1e-9 for x in d), chance(d))
        print(line)
