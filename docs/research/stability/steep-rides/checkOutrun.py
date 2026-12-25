#!/usr/bin/env python3
"""What outrun.mjs tells, a second time, written from the words at its head and without its code: python3 -I checkOutrun.py <file of `outrun.mjs --json`> <run.jsonl[.gz] ...>
For each ride: when the wall comes; how far ahead of the crest the surfer gets before its foot comes; how long all three numbers are right at once, and where the foot lies at the best of these moments; when and where the 6.5 m/s end; whether the wall comes from behind or grows under the surfer; and on paper, with the foot further out, when it comes, how fast the surfer is then and whether that is an arrival."""
import gzip, json, sys
from statistics import median

FIVE = ('s0.5-n25-held', 's0.5-n25-let', 's0.5-n35-let', 's0.5-n35-held', 'r2-along'); FURTHER = (0, 1, 2, 3, 3.5, 4, 5, 6)
def lines(path):
    with (gzip.open if path.endswith('.gz') else open)(path, 'rt') as f:
        return [json.loads(l) for l in f if l.strip()]

theirs = {(q['size'], q['sea'], q['out'], q['x'], q['put'], q['way']): q for q in lines(sys.argv[1])}
seen, bad, mine = 0, 0, []
for path in sys.argv[2:]:
    rows = lines(path); head = rows[0]; name = head['cols']; rides = {}
    for o in rows:
        if o.get('side') == 'on' and o.get('style') in FIVE and o['kind'] in ('stand', 'p', 'end'):
            r = rides.setdefault((o['start'], o['wave'], o['style']), {'p': []})
            if o['kind'] == 'p': r['p'].append(dict(zip(name, o['p'])))
            else: r[o['kind']] = o
    for (start, put, way), r in rides.items():
        if 'stand' not in r or not r['p']: continue
        seen += 1; spot = head['starts'][start]
        lost = next((x['tS'] for x in r['p'] if x['ahead'] is not None and x['ahead'] < -2), None); fell = r['end']['fell']
        end = min([t for t in (lost, fell) if t is not None], default=float('inf'))
        up = [x for x in r['p'] if x['tS'] <= end + 1e-6]
        for x in up: x['off'] = x['nose'] + 360 if x['nose'] < -90 else x['nose']
        good = lambda x: x['throughWater'] >= 6.5 and 50 <= x['off'] <= 70 and x['whiteTo'] is not None and 3 <= x['whiteTo'] <= 7
        right = [x for x in up if good(x)]; best = min((x for x in right if x['toFoot'] is not None), key=lambda x: abs(x['toFoot']), default=None)
        # The foot as LINE.md has it.
        steep = [x for x in up if x['share'] is not None and x['share'] > 0.5 and x['toCrest'] >= -0.3]; foot, how = None, None
        if any(x['toFoot'] <= 0 for x in steep):
            if steep[0]['toFoot'] > 0: foot, how = next(x for x in steep if x['toFoot'] <= 0), 'behind'
            else:
                top = next(i for i, x in enumerate(steep) if x['high'] == max(y['high'] for y in steep))
                if top > 0: foot, how = min(steep[:top + 1], key=lambda x: x['high']), 'under'
        way_in = [x for x in up if foot is None or x['tS'] <= foot['tS']]; fast = [x for x in way_in if x['throughWater'] >= 6.5]
        def paper(further, asks_share):
            near = [x for x in up if x['toFoot'] is not None]; stands = lambda x: x['toCrest'] >= -0.3 and (x['share'] > 0.5 or not asks_share)
            front = [i for i, x in enumerate(near) if x['toFoot'] - further > 0]
            if front: return next((x for x in near[front[0] + 1:] if x['toFoot'] - further <= 0 and stands(x)), None)
            return max((x for x in near if stands(x)), key=lambda x: x['toFoot'], default=None)
        say = lambda x: None if x is None else (x['tS'], x['throughWater'], good(x))
        comes = next((x['tS'] for x in up if x['share'] is not None and x['share'] > 0.5 and x['toCrest'] is not None and 0 <= x['toCrest'] < 12), None); far = [x['ahead'] for x in way_in if x['ahead'] is not None]
        me = {'came': comes, 'ahead': max(far) if far else None, 'right': len(right) / 30, 'near': best and (best['tS'], best['toFoot'], best['throughWater']), 'fast': fast[-1]['tS'] if fast else None, 'fastFoot': fast[-1]['toFoot'] if fast else None, 'how': how, 'today': [say(paper(D, True)) for D in FURTHER], 'soon': [say(paper(D, False)) for D in FURTHER], 'out': -spot['z'], 'x': spot['x'], 'way': way}
        q = theirs.get((head['swell'], head['seed'], -spot['z'], spot['x'], put, way))
        if q is None: bad += 1; print('not there', head['seed'], spot, put, way); continue
        me['wave'] = (q['size'], q['sea'], q['wave']); mine.append(me)
        it = {'came': q['came'], 'ahead': q['ahead'], 'right': q['right'], 'near': q.get('near') and (q['near']['t'], q['near']['foot'], q['near']['speed']), 'fast': q['fast']['t'] if q.get('fast') else None, 'fastFoot': q['fast']['foot'] if q.get('fast') else None, 'how': {'came over it': 'behind', 'on it already': 'under'}.get(q.get('from')), **{k: [c and (c['t'], c['speed'], c['arrives']) for c in q[k]] for k in ('today', 'soon')}}
        wrong = [k for k in it if (abs(it[k] - me[k]) > 1e-9 if isinstance(it[k], float) and isinstance(me[k], float) else it[k] != me[k])]
        if wrong: bad += 1; print('differs', head['seed'], spot, put, way, {k: (it[k], me[k]) for k in wrong})
print('%d rides read twice, %d differ' % (seen, bad))
for out in sorted({m['out'] for m in mine}, reverse=True):
    v = [m for m in mine if m['out'] == out]; b = [m for m in v if m['near']]; w = lambda s: len({m['wave'] for m in s})
    print('%d m: all three right at one moment in %d of %d rides on %d of %d waves, the foot %.1f m behind them' % (out, sum(m['right'] > 0 for m in v), len(v), w([m for m in v if m['right'] > 0]), w(v), median(m['near'][1] for m in b)))
    for key in ('today', 'soon'):
        print('   %s: ' % key + ', '.join('%s m %d rides, best way %d waves' % (D, sum(bool(m[key][i] and m[key][i][2]) for m in v), max(w([m for m in v if m['way'] == way and m[key][i] and m[key][i][2]]) for way in FIVE)) for i, D in enumerate(FURTHER)))
