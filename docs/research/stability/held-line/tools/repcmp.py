"""3.9q phase 2, the off control (REGISTRATION.md amendment G.4): two stability-report folders compared ride for ride at
zero tolerance, leaving out the wall-clock keys.

usage: python3 -I repcmp.py <reference report dir> <other report dir>

- Every ride file (`*.jsonl` but `rides.jsonl`) in either folder: present in both, the same rows in the same order, each
  row equal key for key and value for value, with the wall-clock keys left out: `seconds` on the `done` row and
  `spinUp` on the `control` row.
- `rides.jsonl`: the same rides, each equal field for field (it holds no wall-clock key).
- Not compared (wall-clock only): `times.json`, the `*.log` files, and `report.md`'s lines that differ only in a time;
  `report.md`'s other lines are compared and any difference is listed.
Prints the files and rows compared, and every difference (the first 10 a file). Exit 0 when equal, 1 otherwise.
"""
import json
import os
import re
import sys

ref, other = sys.argv[1].rstrip('/'), sys.argv[2].rstrip('/')
# Wall-clock keys: the `done` row's `seconds`, and the `control` row's `spinUp` ((Date.now() - wall) / 1000 in
# `scripts/stability-ride.ts`, the seconds the sea's spin-up took; found on the first comparison, the only key that differed).
WALL = {'done': {'seconds'}, 'control': {'spinUp'}}


def rows(path):
    out = []
    for line in open(path):
        d = json.loads(line)
        for k in WALL.get(d.get('kind'), ()):
            d.pop(k, None)
        out.append(d)
    return out


def files(d):
    return sorted(f for f in os.listdir(d) if f.endswith('.jsonl'))


bad = 0
fa, fb = files(ref), files(other)
if fa != fb:
    print('files differ: only in ref', sorted(set(fa) - set(fb)), 'only in other', sorted(set(fb) - set(fa)))
    bad += 1
n_rows = 0
for f in sorted(set(fa) & set(fb)):
    a, b = rows(f'{ref}/{f}'), rows(f'{other}/{f}')
    n_rows += len(a)
    diffs = []
    if len(a) != len(b):
        diffs.append(f'row count {len(a)} vs {len(b)}')
    for i, (x, y) in enumerate(zip(a, b)):
        if x != y:
            keys = sorted(k for k in set(x) | set(y) if x.get(k) != y.get(k))
            diffs.append(f'row {i} kind {x.get("kind")} t {x.get("t", x.get("tS"))}: ' + ', '.join(f'{k} {x.get(k)!r} vs {y.get(k)!r}' for k in keys[:6]))
    if diffs:
        bad += 1
        print(f'{f}: {len(diffs)} differences')
        for d in diffs[:10]:
            print('  ', d)
print(f'{len(set(fa) & set(fb))} files, {n_rows} rows compared (done.seconds and control.spinUp left out)')

TIME = re.compile(r'\d+(\.\d+)?\s*(s|ms|min)\b|\d{4}-\d\d-\d\dT[\d:.]+Z?|\d\d:\d\d(:\d\d)?')
la = [TIME.sub('<t>', l) for l in open(f'{ref}/report.md')] if os.path.exists(f'{ref}/report.md') else []
lb = [TIME.sub('<t>', l) for l in open(f'{other}/report.md')] if os.path.exists(f'{other}/report.md') else []
md = [(i, x, y) for i, (x, y) in enumerate(zip(la, lb)) if x != y]
if len(la) != len(lb) or md:
    print(f'report.md: {len(la)} vs {len(lb)} lines, {len(md)} lines differ beyond a time')
    for i, x, y in md[:10]:
        print(f'   line {i + 1}:\n     {x.rstrip()}\n     {y.rstrip()}')
    bad += 1
else:
    print(f'report.md: {len(la)} lines, equal but for times')
print('EQUAL' if bad == 0 else f'DIFFERENT ({bad} parts)')
sys.exit(0 if bad == 0 else 1)
