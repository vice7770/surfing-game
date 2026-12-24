#!/usr/bin/env python3
"""The table wave by wave a second time, written from its words and without a look at waves.mjs: python3 -I checkWaves.py <file of `waves.mjs --json`> <run.jsonl[.gz] ...>
For a surfer who is up: the first row in which the wall's share is over a half and its crest 0 to 12 m behind them, and speed, way, height and distance from the white in that row.
At the foot: the first later row in which the board's middle is past the foot; for a board on the wall from the first row on, its lowest place before its highest.
For one who is down: their crest is run on from its last place at its last speed, and the first `W` row counts in which a wall within 8 m of it has a share over a half where they fell.
The face's angle isn't read again here: `faceAngle.mjs` was tried on places whose angle was measured."""
import gzip, json, math, sys

def lines(path):
    with (gzip.open if path.endswith('.gz') else open)(path, 'rt') as f:
        return [json.loads(l) for l in f if l.strip()]

theirs = {(q['size'], q['sea'], q['x'], q['wave'], q['hands']): q for q in lines(sys.argv[1])}
seen, bad, late = 0, 0, []
for path in sys.argv[2:]:
    rows = lines(path); control = rows[0]; at = {c: i for i, c in enumerate(control['cols'])}
    tracks, ends, stood, walls = {}, {}, {}, []
    for o in rows:
        key = (o.get('start'), o.get('wave'), o.get('style'))
        if o['kind'] == 'W': walls.append(o)
        elif o.get('side') != 'on' or not str(o.get('style')).endswith('-along'): continue
        elif o['kind'] == 'p': tracks.setdefault(key, []).append(o['p'])
        elif o['kind'] == 'end' and o['stand'] is not None: ends[key] = o
        elif o['kind'] == 'stand': stood[key] = o
    for (start, wave, style), e in sorted(ends.items(), key=str):
        get = lambda row, name: row[at[name]]
        p = tracks[(start, wave, style)]; q = theirs.get((control['swell'], control['seed'], control['starts'][start]['x'], wave, style.split('-')[0])); seen += 1
        past = next((get(r, 'tS') for r in p if get(r, 'ahead') is not None and get(r, 'ahead') < -2), None)
        end = min(x for x in (past, e['fell'], 1e9) if x is not None); p = [r for r in p if get(r, 'tS') <= end + 1e-6]
        there = lambda r: get(r, 'share') is not None and get(r, 'share') > 0.5
        way = lambda r: math.degrees(math.atan2(get(r, 'along'), get(r, 'pace') - get(r, 'beach')))
        what = lambda r: {'speed': get(r, 'throughWater'), 'way': way(r), 'height': get(r, 'height'), 'white': get(r, 'whiteTo')}
        came = next((r for r in p if there(r) and 0 < get(r, 'toCrest') < 12), None); wrong = []
        if q is None: wrong = ['not in the other table']
        elif (came is not None) != q['came']: wrong = ['up when it comes']
        elif came is not None:
            if abs(get(came, 'tS') - q['comes']) > 0.04: wrong.append('comes')
            wrong += [k for k, v in what(came).items() if v is not None and abs(v - q['arrival'][k]) > 0.02]
            on = [r for r in p if there(r) and get(r, 'toCrest') >= -0.3]; foot = None
            if any(get(r, 'toFoot') <= 0 for r in on):
                if get(on[0], 'toFoot') > 0: foot = next(r for r in on if get(r, 'toFoot') <= 0)
                else:
                    top = max(range(len(on)), key=lambda i: get(on[i], 'high'))
                    foot = min(on[:top + 1], key=lambda r: get(r, 'high')) if top > 0 else None
            if (foot is None) != ('foot' not in q): wrong.append('foot')
            elif foot is not None: wrong += ['foot ' + k for k, v in what(foot).items() if v is not None and abs(v - q['foot'][k]) > 0.02]
        else:
            last = p[-1]; x, t0, when = get(last, 'x'), stood[(start, wave, style)]['at'] + get(last, 'tS'), None
            crest = get(last, 'z') - get(last, 'ahead') if get(last, 'ahead') is not None else None
            for o in walls:
                if crest is None or not stood[(start, wave, style)]['at'] <= o['t'] <= t0 + 15: continue
                for w in o['walls']:
                    d = w['front'] - x
                    if not -12 <= d <= 12: continue
                    d = max(0, d); k = min(int(d // 4), 2); a, b = w['at'][k], w['at'][k + 1]
                    if a is None or b is None: continue
                    s = d / 4 - k; share, z = a[0] + (b[0] - a[0]) * s, a[2] + (b[2] - a[2]) * s
                    if share > 0.5 and abs(z - crest - get(last, 'crestSpeed') * (o['t'] - t0)) < 8 and when is None: when = o['t'] - stood[(start, wave, style)]['at']
            if (when is None) != (q.get('comes') is None): wrong = ['comes: %s here, %s there' % (when, q.get('comes'))]
            elif when is not None: late.append(abs(when - q['comes']))
        if wrong: bad += 1; print('differs', control['swell'], control['seed'], 'wave', wave, 'x', control['starts'][start]['x'], style, wrong)
print('%d surfers read twice, %d differ; for the %d who were down before it came the two ways are at most %.2f s apart' % (seen, bad, len(late), max(late or [0])))
