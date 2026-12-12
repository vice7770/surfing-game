"""3.9k part 5, a look made after the rows were read (not registered): which reading at the join separates the climbs that
went over from the climbs that held?

usage: python3 -I separates.py <climbs.json> ...   (the --json files of climbs.py; every different climb once, as peaks.py)
For each reading: the chance that a climb that went over has a larger value than one that held (0.5: it says nothing;
1 or 0: it separates them fully). Readings, at the join: the body's distance from the stringer and past the rail (m), its
height against the board's centre and its place along the board (m), the deck's roll toward the swimmer and whole tilt from
the water's level (degrees), the water's slope, the board's depth, pitch and spin, the roll rate toward the swimmer, and the
body's speed against the board (closing across, downward, forward; m/s).
"""
import json
import sys

RAIL = 0.232
seen = {}
for path in sys.argv[1:]:
    name = path.split('/')[-1].replace('.json', '')
    where = 'canyon' if name.startswith('canyon') else 'flat'
    for arm, falls in json.load(open(path)).items():
        for fall, a in falls.items():
            for c in a['climbs']:
                key = (where, name if where == 'canyon' else '', fall, round(c['x'], 3), round(c['y'], 3), round(c['z'], 3), round(c['tw'], 1))
                seen.setdefault(key, c)


def feats(c):
    s = 1 if c['x'] >= 0 else -1
    rel = c.get('rel') or [0, 0, 0]
    return {
        'off the stringer': abs(c['x']), 'past the rail': abs(c.get('chestX') or 0) - RAIL, 'height': c['y'], 'along': c['z'],
        'roll toward': c['tw'], 'tilt from the water': c['lvW'] or 0, 'slope': c.get('ws') or 0,
        'depth': c['depth'] if c['depth'] is not None else 0, 'pitch': c['pit'], 'spin': c['spin'], 'roll rate toward': c['rate'],
        'closing': -s * rel[0], 'downward': -rel[1], 'forward': rel[2],
    }


def chance(pos, neg):
    hits = sum(1 if p > q else 0.5 if p == q else 0 for p in pos for q in neg)
    return hits / (len(pos) * len(neg)) if pos and neg else float('nan')


for where in ('flat', 'canyon'):
    part = [c for k, c in seen.items() if k[0] == where]
    for side in ('beside the deck', 'anywhere'):
        sel = [c for c in part if side == 'anywhere' or abs(c['x']) > RAIL]
        over = [c for c in sel if c['capsize']]
        held = [c for c in sel if not c['capsize'] and not (c['release'] and c['release']['sinceLie'] is None)]
        if not over or not held:
            continue
        rows = sorted(((abs(chance([feats(c)[f] for c in over], [feats(c)[f] for c in held]) - 0.5), f) for f in feats(sel[0])), reverse=True)
        print(f'{where}, joined from {side}: {len(over)} went over, {len(held)} held')
        print('    ' + '; '.join(f"{f} {chance([feats(c)[f] for c in over], [feats(c)[f] for c in held]):.2f}" for _, f in rows))
