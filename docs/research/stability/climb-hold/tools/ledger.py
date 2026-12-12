"""3.9k part 5: does the rider's term in the board's roll ledger follow the deck's load at the body's place?

usage: python3 -I ledger.py <file.jsonl> ...
Over every step of a climb's across (0.02 to 0.6 of the climb): the ledger's rider term (N m about the board's length, as
the game's `board.roll` reads it) against the contact's force along the board's up times the body's distance from the
stringer. Prints the steps, the slope and the correlation. Also, per climb, the deck's load and the body's place at a
quarter, a third and a half of the climb.
"""
import json
import math
import sys

WEIGHT = 73 * 9.81


def of(r):
    return r['seg'] if 'seg' in r else f"{r.get('script')}/w{r.get('wave')}"


xs, ys = [], []
for path in sys.argv[1:]:
    name = '/'.join(path.split('/')[-3:])
    climbs = {}
    for line in open(path):
        r = json.loads(line)
        if r.get('kind') != 'cd' or r.get('at') != 1 or not r.get('cl') or r.get('ps') is None:
            continue
        climbs.setdefault(of(r), []).append(r)
        if 0.02 <= r['ps'] <= 0.6:
            xs.append(-r['J'][1] * WEIGHT * r['g'][0])
            ys.append(r['rl']['rid'])
    for key, rows in climbs.items():
        first = []
        for r in rows:
            if first and r['ps'] < first[-1]['ps']:
                break
            first.append(r)
        cells = []
        for share in (0.25, 0.33, 0.5):
            r = min(first, key=lambda r: abs(r['ps'] - share))
            cells.append(f"at {share:.2f}: {r['g'][0]:+.2f} m off the stringer, the deck carries {r['J'][1]:+.2f} of his weight, the balance's shift {r.get('bal') or 0:+.3f} m")
        print(f"{name} {key}, first climb: " + '; '.join(cells))
mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
sxx = sum((x - mx) ** 2 for x in xs)
syy = sum((y - my) ** 2 for y in ys)
print(f"{len(xs)} steps of the across: the rider's term = {sxy / sxx:.2f} x (the deck's load x the distance from the stringer), r = {sxy / math.sqrt(sxx * syy):.2f}")
