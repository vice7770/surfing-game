"""3.8h control (3.8g's same.py, the quick baseline only): a quick report's rides against `baseline-quick.json`, field for
field.

usage: python3 -I samequick.py <report out dir> <baseline-quick.json>
"""
import json
import sys

run, quick = sys.argv[1:3]
now = {json.loads(l)['id']: json.loads(l) for l in open(f'{run}/rides.jsonl') if l.strip()}
base = json.load(open(quick))['rides']
same = 0
diff = []
for b in base:
    c = now.get(b['id'])
    if c is not None and all(c.get(k) == v for k, v in b.items()):
        same += 1
    else:
        diff.append((b['id'], {k: (v, (c or {}).get(k)) for k, v in b.items() if (c or {}).get(k) != v}))
print(f'quick: {same} of {len(base)} ride lines identical to the baseline in every field; {len(diff)} differ; {len(now)} rides in the run')
for d in diff[:5]:
    print('  ', d)
