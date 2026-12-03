"""3.8v: arm P (braced + `?entryPace=pace-compress`) by composition (REGISTRATION.md §2, §7 C4): 3.8u's U3 rows on every
Compress ride (`compress:*`) and A0's on every other ride, written as a variant folder (`big_s<seed>.jsonl` and
`rides.jsonl`). Rows without a script (the run's header, build, done rows) are A0's. The control: `same.py` of the real P
run (seed 1) against this folder.

usage: [SEEDS=1,2,3] [GROUP=big] python3 -I compose_p.py <U3 dir> <A0 dir> <out dir>
"""
import json
import os
import sys

u3, a0, out = sys.argv[1:4]
SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
GROUP = os.environ.get('GROUP', 'big')
os.makedirs(out, exist_ok=True)


def compress(script):
    return script.startswith('compress:') or script.startswith('hisway')


for s in SEEDS:
    name = f'{GROUP}_s{s}.jsonl'
    with open(f'{out}/{name}', 'w') as w:
        for line in open(f'{a0}/{name}'):
            if line.startswith('{"kind":"'):
                d = json.loads(line)
                if 'script' in d and compress(d['script']):
                    continue
            w.write(line)
        for line in open(f'{u3}/{name}'):
            if line.startswith('{"kind":"'):
                d = json.loads(line)
                if 'script' in d and compress(d['script']):
                    w.write(line)
with open(f'{out}/rides.jsonl', 'w') as w:
    for src, keep in ((a0, False), (u3, True)):
        for line in open(f'{src}/rides.jsonl'):
            r = json.loads(line)
            if r['seed'] in SEEDS and compress(r['id'].split(':', 3)[3]) == keep:
                w.write(line)
print(f'{out}: composed from {u3} (Compress rides) and {a0} (the rest), seeds {SEEDS}')
