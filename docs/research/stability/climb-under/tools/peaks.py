"""3.9k part 5: every different climb in the runs, by the largest roll it reached.

usage: python3 -I peaks.py <climbs.json> ...   (the --json files of climbs.py)
Two rows are the same climb when the fall, the body's place at the join and the deck's tilt there are equal (the arms
share every climb that starts before the switch first holds one back).

  x y     the body's centre at the join, m across from the stringer and up from the board's centre
  depth   the board's centre under the water's surface at the join, m
  tw      the deck's roll toward the swimmer at the join, degrees; lvW: the deck's angle from the water's level there
  peak    the largest roll from the join to 2 s after the lie or to the release, degrees (+ toward the side the body
          came from, - away from it; past 90 the deck's normal points down)
  .55     the roll when the body has come across (0.55 of the climb)
"""
import json
import sys

seen = {}
for path in sys.argv[1:]:
    name = path.split('/')[-1].replace('.json', '')
    for arm, falls in json.load(open(path)).items():
        for fall, a in falls.items():
            for c in a['climbs']:
                key = (name if name.startswith('canyon') else 'flat', fall, round(c['x'], 3), round(c['y'], 3), round(c['z'], 3), round(c['tw'], 1))
                seen.setdefault(key, (name, arm, c))


def peak(c):
    return c['rMax'] if abs(c['rMax']) >= abs(c['rMin']) else c['rMin']


rows = sorted(seen.items(), key=lambda kv: (kv[1][2]['capsize'] or kv[1][2]['release'] is not None, abs(peak(kv[1][2]))))
print('run            fall                  first in |     x     y  depth |  tw lvW | peak |  .55 | outcome')
for key, (name, arm, c) in rows:
    rel = c['release']
    out = 'held' if rel is None else (f"OFF {rel['sinceLie']} s after the lie" if rel['sinceLie'] is not None else 'OFF before the lie') + f" ({rel['cause']}/{rel['test']}/{rel['limit']})"
    if rel is None and c['laterRelease']:
        out += f" (off later at {c['laterRelease']['t']}: {c['laterRelease']['cause']}/{c['laterRelease']['test']}/{c['laterRelease']['limit']})"
    if c['capsize']:
        out += ' OVER'
    r55 = '   -' if c['r55'] is None else f"{c['r55']:+4.0f}"
    depth = '    -' if c['depth'] is None else f"{c['depth']:+.2f}"
    lvw = '  -' if c['lvW'] is None else f"{c['lvW']:3.0f}"
    print(f"{name:14s} {key[1]:21s} {arm:8s} | {c['x']:+.2f} {c['y']:+.2f} {depth} | {c['tw']:+4.0f} {lvw} | {peak(c):+4.0f} | {r55} | {out}")
for where in ('flat', 'canyon'):
    part = [c for key, (_, _, c) in rows if key[0].startswith(where)]
    held = [abs(peak(c)) for c in part if c['release'] is None and not c['capsize']]
    over = [abs(peak(c)) for c in part if c['capsize']]
    late = [c for c in part if c['capsize'] and c['release'] is None]
    other = [c for c in part if c['release'] is not None and not c['capsize']]
    if not part:
        continue
    print(f"{where}: {len(part)} different climbs. {len(held)} stayed up and on; the largest roll among them {max(held):.0f}. "
          f"{len(over)} went over (the deck's normal past 60 degrees)" + (f"; the smallest of their largest rolls {min(over):.0f}" if over else '')
          + f"; {len(late)} of them released later than 2 s after the lie. {len(other)} released without going over.")
    for side, pick in (('beside the deck (the body\'s centre past the rail, 0.232 m)', lambda c: abs(c['x']) > 0.232), ('over the deck', lambda c: abs(c['x']) <= 0.232)):
        sel = [c for c in part if pick(c)]
        print(f"    joined from {side}: {len(sel)} climbs, {sum(1 for c in sel if c['capsize'])} went over")
