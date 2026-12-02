"""3.8k control C2: a run's rows against a reference run's, per seed and per script, in order, only for the scripts named,
on the fields both rows carry (the reference's probe may print columns this one does not, and the other way round: 3.8i's
`xC`, `xT`, 3.8k's `hR`, `hT`); the fields left out are listed.

usage: SCRIPTS=compress:left,compress:right,crouch:left,crouch:right [KINDS=f,o,w] [EXCLUDE=hT] python3 -I same_deep.py <run dir> <reference dir>
(EXCLUDE: fields left out of the comparison, named in the output: the switch's own read-out `hT`, which counts the exit's ticks
on every ride with the switch on and stays -1 with it off.)
"""
import json
import os
import sys

SCRIPTS = set(os.environ.get('SCRIPTS', 'compress:left,compress:right,crouch:left,crouch:right').split(','))
KINDS = tuple('{"kind":"%s"' % k for k in os.environ.get('KINDS', 'f,o,w').split(','))
GROUP = os.environ.get('GROUP', 'big')
EXCLUDE = set(filter(None, os.environ.get('EXCLUDE', '').split(',')))


def rows(p):
    out = {}
    for line in open(p):
        if not line.startswith(KINDS):
            continue
        d = json.loads(line)
        if d.get('script') in SCRIPTS:
            out.setdefault((d['kind'], d['script']), []).append(d)
    return out


tot = same = 0
skipped = set()
for s in (1, 2, 3):
    a = rows(f'{sys.argv[1]}/{GROUP}_s{s}.jsonl')
    b = rows(f'{sys.argv[2]}/{GROUP}_s{s}.jsonl')
    eq = n = 0
    first = None
    for key in sorted(set(a) | set(b)):
        ra, rb = a.get(key, []), b.get(key, [])
        n += max(len(ra), len(rb))
        for i in range(min(len(ra), len(rb))):
            common = (set(ra[i]) & set(rb[i])) - EXCLUDE
            skipped |= (set(ra[i]) ^ set(rb[i]))
            ok = all(ra[i][k] == rb[i][k] for k in common)
            eq += ok
            if not ok and first is None:
                first = (key, i, [k for k in common if ra[i][k] != rb[i][k]][:6], rb[i].get('wave'), rb[i].get('tS'))
    print(f'seed {s}: {n} rows, equal in order on the common fields {eq}' + ('' if first is None else f'; first difference {first}'))
    tot += n
    same += eq
print(f'all: {same} of {tot} rows equal; fields in one row only (not compared): {sorted(skipped)}; left out: {sorted(EXCLUDE)}')
