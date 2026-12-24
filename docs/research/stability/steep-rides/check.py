#!/usr/bin/env python3
"""The count of LINE.md a second time, written from its words and without a look at count.mjs: python3 -I check.py <surfers.json of `count.mjs --json`> <run.jsonl[.gz] ...>
Reads the raw rows, works out for every surfer who stood (a) to (e), and names each one on which the two counts differ."""
import gzip, json, sys

def lines(path):
    with (gzip.open if path.endswith('.gz') else open)(path, 'rt') as f:
        return [json.loads(l) for l in f if l.strip()]

theirs = {}
for q in lines(sys.argv[1]):
    if q.get('stood'): theirs[(q['size'], q['sea'], q['startX'], q['startOut'], q['wave'], q['side'], q['style'])] = q
seen = differ = 0
total = {}
for path in sys.argv[2:]:
    rows = lines(path); control = rows[0]; at = {c: i for i, c in enumerate(control['cols'])}
    track, ends, stands = {}, {}, {}
    for o in rows:
        key = (o.get('start'), o.get('wave'), o.get('side'), o.get('style'))
        if o['kind'] == 'p': track.setdefault(key, []).append(o['p'])
        elif o['kind'] == 'end' and o['stand'] is not None: ends[key] = o
        elif o['kind'] == 'stand': stands[key] = o
    # A wave that is lost is seen here a row later than by the bench (1/30 s, up to 0.2 m), so such an end may differ by that much.
    for (start, wave, side, style), e in sorted(ends.items(), key=str):
        if '-wall+' in style: continue  # copies begun later: they belong to part B
        p = track[(start, wave, side, style)]; stand = stands.get((start, wave, side, style)); s = control['starts'][start]
        get = lambda row, name: row[at[name]]
        # lost the wave: the crest more than two metres past the board. The bench looks at every tick, the rows are every other one
        past = next((get(r, 'tS') for r in p if get(r, 'ahead') is not None and get(r, 'ahead') < -2), None)
        ends_at = min(x for x in (past, e['fell'], 1e9) if x is not None)
        ridden = [r for r in p if get(r, 'tS') <= ends_at + 1e-6]
        x0 = stand['x'] if stand else get(p[0], 'x')
        there = lambda r: get(r, 'share') is not None and get(r, 'share') > 0.5
        on = [r for r in ridden if there(r) and get(r, 'toCrest') >= 0 and get(r, 'toFoot') <= 0]
        came = any(there(r) and 0 <= get(r, 'toCrest') < 12 for r in ridden)
        how = 'still riding' if ends_at == 1e9 else 'lost the wave' if past is not None and past < (e['fell'] or 1e9) else 'fell on the wall' if any(get(r, 'tS') >= e['fell'] - 0.3 - 1e-6 for r in on) else 'fell elsewhere'
        mine = {'up5': ends_at > 5, 'up10': ends_at > 10, 'along': max([0] + [x0 - get(r, 'x') for r in ridden]), 'came': came, 'reached': len(on) >= 6, 'how': how, 'end': None if ends_at == 1e9 else ends_at}
        q = theirs.get((control['swell'], control['seed'], s['x'], -s['z'], wave, side, style)); seen += 1
        bad = ['not in the other count'] if q is None else [k for k in mine if (abs((mine[k] if mine[k] is not None else 1e9) - (q.get(k) if q.get(k) is not None else 1e9)) > (0.2 if how == 'lost the wave' else 0.04) if k in ('along', 'end') else mine[k] != q.get(k))]
        if bad: differ += 1; print('differs', control['swell'], control['seed'], s, wave, side, style, bad, {k: mine.get(k) for k in mine}, q and {k: q.get(k) for k in mine})
        t = total.setdefault((control['swell'], 'start 1' if s['x'] == 105 else f"{-s['z']} m", side, style.split('-')[1]), [0] * 6)
        for i, v in enumerate((1, mine['up5'], mine['up10'], came, mine['reached'], how == 'fell on the wall')): t[i] += int(v)
print(f'{seen} surfers counted twice, {differ} differ')
for k, t in sorted(total.items()): print(*k, 'rides %d, up at 5 s %d, at 10 s %d, it came to %d, reached %d, fell on the wall %d' % tuple(t))
