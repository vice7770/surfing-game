"""3.9k part 7, C-off: rows that must equal a reference run's, byte for byte and in order.

usage: python3 -I coff.py flat <label> <run.jsonl> <reference.jsonl>
         the run's rows without the bench's segments (s<speed><R|C|L><hold>:<script>) against every reference row;
       python3 -I coff.py script <label> <script> <run.jsonl> <reference.jsonl>
         the rows of one ride script (rows whose `script` is it) in both files;
       python3 -I coff.py all <label> <run.jsonl> <reference.jsonl>
         every row.
The wall-clock rows (`control`, `done`) are left out everywhere; `built` and `weights` too in `script` mode (one per file).
Prints PASS or FAIL, the counts, and the first differing row's kind.
"""
import json
import sys

WALL = ('control', 'done')


def bench(seg):
    return isinstance(seg, str) and seg[:1] == 's' and seg[1:2].isdigit() and ':' in seg


def rows(path, keep):
    out = []
    for line in open(path):
        d = json.loads(line)
        if d.get('kind') in WALL or not keep(d):
            continue
        out.append(line)
    return out


mode, label = sys.argv[1], sys.argv[2]
if mode == 'flat':
    a = rows(sys.argv[3], lambda d: not bench(d.get('seg')))
    b = rows(sys.argv[4], lambda d: True)
elif mode == 'script':
    s = sys.argv[3]
    a = rows(sys.argv[4], lambda d: d.get('script') == s)
    b = rows(sys.argv[5], lambda d: d.get('script') == s)
else:
    a = rows(sys.argv[3], lambda d: True)
    b = rows(sys.argv[4], lambda d: True)
same = sum(1 for x, y in zip(a, b) if x == y)
first = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), None)
ok = a == b and len(a) > 0
print(f"{'PASS' if ok else 'FAIL'} {label}: {same} of {len(b)} reference rows equal ({len(a)} here)"
      + ('' if first is None else f"; first difference at row {first}, kind {json.loads(a[first]).get('kind')}"))
