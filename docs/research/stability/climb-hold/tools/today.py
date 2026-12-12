"""3.9k part 5: today's game (the switch off): every climb of every fall, one line each, in the order they happened.

usage: python3 -I today.py <label>=<climbs.json> ...   (the --json files of climbs.py; only their `off` arm is read)

  from    s from the fall to the join; hold: s the hands had the board before it (first climbs)
  x y z   the body's centre at the join in the board's frame, m (x across from the stringer, the rail at 0.23; y up from
          the board's centre; z along, the tail at -0.89)
  side    'beside' when the body's centre is past the rail, 'over' when it is over the deck
  tw      the deck's roll toward the swimmer's side at the join, degrees; lvW the deck's whole tilt from the water's level;
          slope the water's slope under the board, degrees; depth the board's centre under the surface, m
  .55     the roll when the body is across; peak the largest roll either way to 2 s after the lie (+ toward the side he came from)
"""
import json
import sys

RAIL = 0.232
tot = {'beside': [0, 0], 'over': [0, 0]}
print('sea        fall                 n |  from  hold |     x     y     z  side   |  tw lvW slope depth |  .55 peak | outcome')
for arg in sys.argv[1:]:
    label, path = arg.split('=', 1)
    for fall, a in json.load(open(path))['off'].items():
        for c in a['climbs']:
            side = 'beside' if abs(c['x']) > RAIL else 'over'
            peak = c['rMax'] if abs(c['rMax']) >= abs(c['rMin']) else c['rMin']
            rel = c['release']
            if c['capsize']:
                out = 'OVER' + (f", off {rel['sinceLie']} s after the lie ({rel['cause']})" if rel and rel['sinceLie'] is not None else (f", off before the lie ({rel['cause']})" if rel else ', stayed on'))
            elif rel:
                out = f"off {'before the lie' if rel['sinceLie'] is None else str(rel['sinceLie']) + ' s after the lie'} ({rel['cause']}, {rel['limit']})"
            else:
                out = 'held'
                if c['laterRelease']:
                    out += f" (off {c['laterRelease']['sinceLie']} s after the lie: {c['laterRelease']['cause']})"
            tot[side][0] += 1
            tot[side][1] += 1 if c['capsize'] else 0
            hold = '    -' if c['hold'] is None else f"{c['hold']:5.2f}"
            r55 = '   -' if c['r55'] is None else f"{c['r55']:+4.0f}"
            lvw = '  -' if c['lvW'] is None else f"{c['lvW']:3.0f}"
            ws = '    -' if c.get('ws') is None else f"{c['ws']:5.0f}"
            depth = '    -' if c['depth'] is None else f"{c['depth']:+.2f}"
            print(f"{label:10s} {fall:20s} {c['n']} | {c['join']:5.2f} {hold} | {c['x']:+.2f} {c['y']:+.2f} {c['z']:+.2f}  {side:6s} | {c['tw']:+4.0f} {lvw} {ws} {depth} | {r55} {peak:+4.0f} | {out}")
for side, (n, over) in tot.items():
    print(f"joined from {side} the deck: {n} climbs, {over} went over")
