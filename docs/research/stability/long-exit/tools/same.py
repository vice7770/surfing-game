"""3.8i (3.8g's copy of 3.8a's, unchanged but this line): a full report's rides against the committed baselines, field for field (the switch-off control).

usage: same.py <run dir> <baseline-full.json> <baseline-quick.json>
"""
import json
import sys

run, full, quick = sys.argv[1:4]
now = {json.loads(l)['id']: json.loads(l) for l in open(f'{run}/rides.jsonl') if l.strip()}
for name, path in (('full', full), ('quick', quick)):
    base = json.load(open(path))['rides']
    same = diff = 0
    first = []
    for b in base:
        c = now.get(b['id'])
        if c is not None and all(c.get(k) == v for k, v in b.items()):
            same += 1
        else:
            diff += 1
            if len(first) < 5:
                first.append((b['id'], {k: (v, (c or {}).get(k)) for k, v in b.items() if (c or {}).get(k) != v}))
    print(f'{name}: {same} of {len(base)} ride lines identical to the baseline in every field; {diff} differ')
    for f in first:
        print('  ', f)
