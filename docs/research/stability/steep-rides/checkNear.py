#!/usr/bin/env python3
"""What near.mjs tells beside the verdict, a second time, written from the words of LINE.md (24 December, 23:10 and 23:13 UTC) and without its code:
python3 -I checkNear.py <file of `near.mjs --json`> <run.jsonl[.gz] ...>
Each ride: which stand, down before the wall and when, the time of the foot and the speed there, the front under the board at the stand, whether it arrives; then the counts of each stand."""
import gzip, json, sys
from statistics import median

FIVE = ('s0.5-n25-held', 's0.5-n25-let', 's0.5-n35-let', 's0.5-n35-held', 'r2-along')
def lines(path):
    with (gzip.open if path.endswith('.gz') else open)(path, 'rt') as f:
        return [json.loads(l) for l in f if l.strip()]

theirs = {(q['size'], q['sea'], q['out'], q['x'], q['put'], q['way']): q for q in lines(sys.argv[1])}
mine, seen, bad = [], 0, 0
for path in sys.argv[2:]:
    rows = lines(path); head = rows[0]; at = {c: i for i, c in enumerate(head['cols'])}; ride = {}
    for o in rows:
        if o['kind'] in ('stand', 'p', 'end') and o['side'] == 'on' and o['style'] in FIVE:
            r = ride.setdefault((o['start'], o['wave'], o['style']), {'p': []})
            if o['kind'] == 'p': r['p'].append(o['p'])
            else: r[o['kind']] = o
    for (start, put, way), r in ride.items():
        if 'stand' not in r or not r['p']: continue
        v = lambda row, name: row[at[name]]
        spot, seen = head['starts'][start], seen + 1
        # The end: thrown off, or the wave is lost (its crest more than two metres past the board).
        lost = [v(x, 'tS') for x in r['p'] if v(x, 'ahead') is not None and v(x, 'ahead') < -2]
        end = min([t for t in (lost[:1] + [r['end']['fell']]) if t is not None], default=float('inf'))
        up = [x for x in r['p'] if v(x, 'tS') <= end + 1e-6]
        wall = [x for x in up if v(x, 'share') is not None and v(x, 'share') > 0.5]
        met = any(0 <= v(x, 'toCrest') < 12 for x in wall)
        # The foot: the first row on the wall's side of it if the wall came from behind, else the lowest place before the highest one.
        on = [x for x in wall if v(x, 'toCrest') >= -0.3]; foot = None
        if any(v(x, 'toFoot') <= 0 for x in on):
            if v(on[0], 'toFoot') > 0: foot = [x for x in on if v(x, 'toFoot') <= 0][0]
            else:
                highest = max(v(x, 'high') for x in on); before = []
                for x in on:
                    before.append(x)
                    if v(x, 'high') == highest: break
                if len(before) > 1: foot = min(before, key=lambda x: v(x, 'high'))
        nose = foot and (v(foot, 'nose') + 360 if v(foot, 'nose') < -90 else v(foot, 'nose'))
        first = next(x for x in r['p'] if v(x, 'ahead') is not None)
        me = {'size': head['swell'], 'sea': head['seed'], 'out': -spot['z'], 'x': spot['x'], 'put': put, 'way': way, 'end': end, 'before': end < float('inf') and not met, 'foot': foot and v(foot, 'tS'), 'speed': foot and v(foot, 'throughWater'),
              'slope': v(r['p'][0], 'slopeBeach'), 'arrives': bool(foot) and v(foot, 'throughWater') >= 6.5 and 50 <= nose <= 70 and 3 <= v(foot, 'whiteTo') <= 7,
              'pass': r['stand']['at'] + v(first, 'tS') + (-160 - v(first, 'z') + v(first, 'ahead')) / 5.6}
        q = theirs.get(tuple(me[k] for k in ('size', 'sea', 'out', 'x', 'put', 'way')))
        near = lambda a, b, d: (a is None) == (b is None) and (a is None or a == b or abs(a - b) <= d)
        wrong = ['not there'] if q is None else [k for k, d in (('foot', 0.001), ('speed', 0.001), ('slope', 0.001)) if not near(me[k], q.get(k), d)] + [k for k in ('before', 'arrives') if me[k] != q[k]] + ([] if near(me['end'] if end < float('inf') else None, q['end'], 0.04) else ['end'])
        if wrong: bad += 1; print('differs', {k: me[k] for k in me if k != 'pass'}, wrong)
        mine.append(me)
print('%d rides read twice, %d differ' % (seen, bad))
# The waves of a sea: a new one when the crest passes more than 3 s after the first of the last.
for key in {(m['size'], m['sea']) for m in mine}:
    n, first = 0, float('-inf')
    for m in sorted((m for m in mine if (m['size'], m['sea']) == key), key=lambda m: m['pass']):
        if m['pass'] - first > 3: n, first = n + 1, m['pass']
        m['wave'] = key + (n,)
for out in sorted({m['out'] for m in mine}, reverse=True):
    v = [m for m in mine if m['out'] == out]; f = [m for m in v if m['foot'] is not None]; one = {(m['sea'], m['put'], m['x']): m['slope'] for m in v}
    print('%d m: %d rides, %d waves, %d surfers stood up, front %.1f deg; down before the wall %d by 1.2 s, %d later; at the foot %d, %.2f s after the stand, %.1f m/s, fastest %.1f, 6.5 or more %d' % (out, len(v), len({m['wave'] for m in v}), len(one), median(one.values()), sum(m['before'] and m['end'] <= 1.2 for m in v), sum(m['before'] and m['end'] > 1.2 for m in v), len(f), median(m['foot'] for m in f) if f else 0, median(m['speed'] for m in f) if f else 0, max((m['speed'] for m in f), default=0), sum(m['speed'] >= 6.5 for m in f)))
    for way in FIVE:
        w = [m for m in v if m['way'] == way]; print('   %-14s arrives in %d of %d rides, on %d of %d waves' % (way, sum(m['arrives'] for m in w), len(w), len({m['wave'] for m in w if m['arrives']}), len({m['wave'] for m in w})))
