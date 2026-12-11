"""3.9k part 5: every different climb in the runs, by the largest roll toward the swimmer it reached.

usage: python3 -I peaks.py <climbs.json> ...   (the --json files of climbs.py)
Two rows are the same climb when the fall, the body's place at the join and the deck's tilt there are equal (the arms
share every climb that starts before the switch first holds one back).
"""
import json
import sys

seen = {}
for path in sys.argv[1:]:
    name = path.split('/')[-1].replace('.json', '')
    for arm, falls in json.load(open(path)).items():
        for fall, a in falls.items():
            for c in a['climbs']:
                key = (name.split('-')[0], fall, round(c['x'], 3), round(c['y'], 3), round(c['z'], 3), round(c['tw'], 1))
                seen.setdefault(key, (name, arm, c))
rows = sorted(seen.items(), key=lambda kv: (kv[1][2]['release'] is not None, kv[1][2]['rMax'] or 0))
print('run            fall                  first in |     x     y  depth |  tw | max | .55 | outcome')
for key, (name, arm, c) in rows:
    rel = c['release']
    out = 'held' if rel is None else f"OFF {rel['sinceLie']} s after the lie ({rel['cause']}/{rel['test']}/{rel['limit']})"
    if rel is None and c['laterRelease']:
        out += f" (off later at {c['laterRelease']['t']}: {c['laterRelease']['cause']}/{c['laterRelease']['test']}/{c['laterRelease']['limit']})"
    r55 = '   -' if c['r55'] is None else f"{c['r55']:+4.0f}"
    depth = '    -' if c['depth'] is None else f"{c['depth']:+.2f}"
    print(f"{name:14s} {key[1]:21s} {arm:8s} | {c['x']:+.2f} {c['y']:+.2f} {depth} | {c['tw']:+4.0f} | {c['rMax']:+4.0f} | {r55} | {out}")
held = [c['rMax'] for _, (_, _, c) in rows if c['release'] is None]
off = [c['rMax'] for _, (_, _, c) in rows if c['release'] is not None]
print(f"{len(rows)} different climbs: {len(held)} held, the largest roll toward the swimmer among them {max(held):+.0f}; {len(off)} came off within 2 s of the lie" + (f", the smallest of their largest rolls {min(off):+.0f}" if off else ''))
