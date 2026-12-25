#!/usr/bin/env python3
"""The pop-ups a second time, written from the words of LINE.md and without a look at popups.mjs: python3 -I checkPopups.py <file of `popups.mjs --json`> <run.jsonl[.gz] ...>
For each press of the button with the wall in the water: how it ends (stood; lay down again; nose under in the last 0.3 s; the game's `lost board`; any other cause), the front's slope, the crest's distance, the speed and the nose at the press, how long it took, the part, white water in the last 0.6 s, and which wave."""
import gzip, json, sys
from collections import Counter, defaultdict

def lines(path):
    with (gzip.open if path.endswith('.gz') else open)(path, 'rt') as f:
        return [json.loads(l) for l in f if l.strip()]

theirs = {(q['size'], q['sea'], q['out'], q['x'], q['put'], q['foot'], q.get('wait') or 0): q for q in lines(sys.argv[1])}
mine, seen, bad = defaultdict(list), 0, 0
for path in sys.argv[2:]:
    rows = lines(path); head = rows[0]; names, parts = head['upCols'], head['parts']; ways = {}
    for o in rows:
        if o['kind'] in ('press', 'u', 'end') and o['side'] == 'on':
            w = ways.setdefault((o['start'], o['wave'], o['style'], o.get('wait') or 0), {'u': []})
            if o['kind'] == 'end': w['end'] = o
            elif o['kind'] == 'press': w['press'] = o; w['u'].insert(0, dict(zip(names, o['p'])))
            else: w['u'].append(dict(zip(names, o['p'])))
    for (start, put, style, wait), w in ways.items():
        if 'press' not in w: continue
        spot, U, end = head['starts'][start], w['u'], w['end']; at, close = U[0], U[-1]['tS']
        if end['stand'] is not None: how = 'stood'
        elif end['cause'] is None: how = 'lay down again'
        elif min(x['noseOver'] for x in U if x['tS'] >= close - 0.300001) < 0: how = 'nose under'
        else: how = {'lost board': 'board lost'}.get(end['cause'], 'thrown')
        crest = at['z'] - (3.7 if at['ahead'] is None else at['ahead'])
        me = {'how': how, 'cause': None if how == 'stood' else end['cause'], 'slope': at['slopeBeach'], 'ahead': at['ahead'], 'speed': at['throughWater'], 'pitch': at['pitch'], 'took': close, 'part': parts[U[-1]['part']],
              'white': max(x['white'] for x in U if x['tS'] >= close - 0.600001) > 0.5}
        foot = 'right' if '@' in style else 'left'; key = (head['swell'], head['seed'], -spot['z'], spot['x'], put, foot, wait); q = theirs.pop(key, None); seen += 1
        mine[(head['swell'], head['seed'], -spot['z'], foot, wait)].append((w['press']['at'] - (160 + crest) / 5.6, how, q and q['wave']))
        wrong = ['not there'] if q is None else [k for k in me if me[k] != q[k]]
        if wrong: bad += 1; print('differs', key, wrong, me, q)
total = defaultdict(Counter); waves = Counter(); lost = Counter()
for (size, sea, out, foot, wait), v in mine.items():
    n, first = 0, None; without = set()
    for t, how, wave in sorted(v, key=lambda r: r[0]):
        if first is None or t - first > 3: n, first = n + 1, t
        if wave != n: bad += 1; print('another wave', size, sea, out, foot, t, wave, n)
        total[size, foot, out, wait][how] += 1
        if how != 'stood': without.add(n)
    waves[size, foot, out, wait] += n; lost[size, foot, out, wait] += len(without)
print('%d pop-ups read twice, %d differ, %d only in the first count' % (seen, bad, len(theirs)))
for k, c in total.items(): print('%s, %s foot forward, %g m out, pressed %g s after the cue: %d on %d waves, without a stand %d on %d; %s' % (*k, sum(c.values()), waves[k], sum(c.values()) - c['stood'], lost[k], dict(c)))
