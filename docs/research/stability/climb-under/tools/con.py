"""3.9k part 7, C-on on the Canyon: with the switch on, each rider's rows equal today's up to the first grab.

usage: python3 -I con.py <label> <on run.jsonl> <today's run.jsonl>

Rows are grouped by rider (script, wave), in file order. Every ride row must be equal byte for byte; the tail's rows
(`sw`, `cd`, `cj`, `cs`, timed from the fall) only before the rider's first grab (today's `swx` `grab`, s from the fall),
since the switch acts only while the hands hold the board. The outcome row (`swx`) and the wall-clock rows are left out.
A rider who never grabs is compared whole. Prints PASS or FAIL, the counts, and the first differing rider.
"""
import json
import sys

WALL = ('control', 'done', 'built', 'weights')
TAIL = ('sw', 'cd', 'cj', 'cs')
STEP = 1 / 60  # `grab` is rounded to the millisecond; the row at the grab's step is the first the switch may change


def riders(path):
    out, grab = {}, {}
    for line in open(path):
        d = json.loads(line)
        k = d.get('kind')
        if k in WALL:
            continue
        key = (d.get('script'), d.get('wave'))
        if k == 'swx':
            grab[key] = d.get('grab')
            continue
        out.setdefault(key, []).append((k, d.get('t'), line))
    return out, grab


def cut(rows, g):
    return [line for k, t, line in rows if k not in TAIL or g is None or (t is not None and t < g - STEP / 2)]


label, on_path, off_path = sys.argv[1:4]
on, _ = riders(on_path)
off, grab = riders(off_path)
same = 0
bad = []
rows = 0
for key, r in off.items():
    a, b = cut(on.get(key, []), grab.get(key)), cut(r, grab.get(key))
    rows += len(b)
    if a == b:
        same += 1
    else:
        i = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
        bad.append((key, i, json.loads(b[i]).get('kind') if i < len(b) else 'end'))
missing = [k for k in on if k not in off]
ok = not bad and not missing and same > 0
print(f"{'PASS' if ok else 'FAIL'} {label}: {same} of {len(off)} riders equal up to the first grab ({rows} rows of today's)"
      + (f'; first differing {bad[0]}' if bad else '') + (f'; riders only on: {missing[:3]}' if missing else ''))
