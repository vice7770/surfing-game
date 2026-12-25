#!/usr/bin/env python3
"""The count of the ways of holding stick and R2 a second time, written from the words of LINE.md (24 December, 20:29 and 21:25 UTC) and without a look at hands.mjs:
python3 -I checkHands.py <file of `hands.mjs --json`> <run.jsonl[.gz] ...>"""
import gzip, json, sys

def lines(path):
    with (gzip.open if path.endswith('.gz') else open)(path, 'rt') as f:
        return [json.loads(l) for l in f if l.strip()]

theirs = {(q['size'], q['sea'], q['x'], q['way'], q['stance'], round(q['end'], 2) if q['end'] is not None else None, q['put'], q['out']): q for q in lines(sys.argv[1])}
seen, bad, total = 0, 0, {}
for path in sys.argv[2:]:
    rows = lines(path); control = rows[0]; at = {c: i for i, c in enumerate(control['cols'])}
    tracks, ends = {}, {}
    for o in rows:
        style = str(o.get('style'))
        if o['kind'] not in ('p', 'end') or o['side'] != 'on' or not (style.startswith('r2-along') or (style[0] == 's' and '-n' in style)): continue
        key = (o['start'], o['wave'], style)
        if o['kind'] == 'p': tracks.setdefault(key, []).append(o['p'])
        elif o['stand'] is not None: ends[key] = o
    # Which wave of the sea it is: whoever stood up rides the same one as another when its crest, run on at 5.6 m/s, passes 160 m out within 3 s. A number of its own here; only how many there are is compared.
    past, wave_of = {}, {}
    for (start, wave, style), p in tracks.items():
        stand = next(o['at'] for o in rows if o['kind'] == 'stand' and (o['start'], o['wave'], o['style'], o['side']) == (start, wave, style, 'on'))
        r = p[0]; behind = 3.7 if r[at['ahead']] is None else r[at['ahead']]  # no crest told at the stand: the middle of all stands
        past.setdefault((start, wave), stand + r[at['tS']] + (r[at['z']] - behind + 160) / -5.6)
    number, first = 0, -1e9
    for t, key in sorted((t, k) for k, t in past.items()):
        if t - first > 3: number += 1; first = t
        wave_of[key] = number
    for (start, wave, style), e in ends.items():
        get = lambda row, name: row[at[name]]
        p = tracks[(start, wave, style)]; seen += 1
        lost = next((get(r, 'tS') for r in p if get(r, 'ahead') is not None and get(r, 'ahead') < -2), None)
        over = min([x for x in (lost, e['fell']) if x is not None], default=None)
        ridden = [r for r in p if over is None or get(r, 'tS') <= over + 1e-6]
        steep = [r for r in ridden if get(r, 'share') is not None and get(r, 'share') > 0.5]
        came = any(0 <= get(r, 'toCrest') < 12 for r in steep)
        near = [r for r in steep if get(r, 'toCrest') >= -0.3]; foot = None
        if any(get(r, 'toFoot') <= 0 for r in near):
            if get(near[0], 'toFoot') > 0: foot = next(r for r in near if get(r, 'toFoot') <= 0)
            else:
                top = max(range(len(near)), key=lambda i: get(near[i], 'high'))
                if top > 0: foot = min(near[:top + 1], key=lambda r: get(r, 'high'))
        nose = None if foot is None else get(foot, 'nose') + (360 if get(foot, 'nose') < -90 else 0)
        arrives = foot is not None and get(foot, 'throughWater') >= 6.5 and 50 <= nose <= 70 and 3 <= get(foot, 'whiteTo') <= 7
        before = over is not None and not came
        # What ended it: the wall under the board, white water at the board, before the stick, the first turn, too far round.
        stick = float(style[1:4]) if style[0] == 's' else 0.5
        late = lambda s: [r for r in ridden if get(r, 'tS') >= over - s - 1e-6]
        if over is None: why = 'still riding'
        else:
            white = any(get(r, 'white') > 0.5 for r in late(0.6))
            on = any(get(r, 'share') is not None and get(r, 'share') > 0.5 and get(r, 'toCrest') >= 0 and get(r, 'toFoot') <= 0 for r in late(0.3))
            why = 'before the stick' if over < stick else 'white water' if white else 'the wall' if on else 'first turn' if over < stick + 2.5 else 'past 90 degrees' if any(get(r, 'nose') > 90 for r in late(1.5)) else 'something else'
        up5 = over is None or over > 5
        way, _, foot_name = style.partition('@'); stance = foot_name or 'regular'
        same = [q for k, q in theirs.items() if k[0] == control['swell'] and k[1] == control['seed'] and k[2] == control['starts'][start]['x'] and k[3] == way and k[4] == stance and k[6] == wave and k[7] == -control['starts'][start]['z']]
        good = [q for q in same if q['arrives'] == arrives and q['before'] == before and q['why'] == why and q['up5'] == up5 and q['came'] == came and (q.get('foot') is not None) == (foot is not None) and (foot is None or (abs(q['foot']['speed'] - get(foot, 'throughWater')) < 0.011 and abs(q['foot']['nose'] - nose) < 0.11))]
        if not good: bad += 1; print('differs', control['swell'], control['seed'], 'wave', wave, 'x', control['starts'][start]['x'], style, arrives, before, why, up5, came, foot and (get(foot, 'throughWater'), nose, get(foot, 'whiteTo')), [(q['arrives'], q['before'], q['why'], q['up5'], q['came'], q.get('foot') and q['foot']['speed']) for q in same])
        t = total.setdefault((control['swell'], stance, '%d m out' % -control['starts'][start]['z'], way), [0, 0, 0, 0, set(), set()]); t[0] += 1; t[1] += arrives; t[2] += foot is not None; t[3] += before
        t[4].add((control['seed'], wave_of[(start, wave)])); t[5] |= {(control['seed'], wave_of[(start, wave)])} if arrives else set()
print('%d surfers read twice, %d differ' % (seen, bad))
for k, t in sorted(total.items(), key=lambda kt: (-len(kt[1][5]), -kt[1][1])): print(*k, 'rides %d, arrive %d on %d of %d waves, come to the foot %d, down before the wall %d' % (t[0], t[1], len(t[5]), len(t[4]), t[2], t[3]))
