"""3.9v phase 2: a stability report with the switch on against the same report off, ride by ride.

python3 -I stabcmp.py <off out dir> <on out dir>

For every ride: whether its frames equal off's, the first frame that differs (t, script, vW there, the most vW
before it), the most vW the ride reached, and the summary fields that changed (fell, fellAt, cause, lowest).
Frames are the `f` rows, paired in file order within each (script, wave) stream of each process file.
"""
import glob
import json
import os
import sys
from collections import OrderedDict

off_dir, on_dir = sys.argv[1], sys.argv[2]


def streams(path):
    out = OrderedDict()
    with open(path) as fh:
        for line in fh:
            if not line.startswith('{"kind":"f"') and not line.startswith('{"kind":"summary"'):
                continue
            d = json.loads(line)
            out.setdefault((d.get('kind'), d.get('script'), d.get('wave')), []).append((line.rstrip('\n'), d))
    return out


def rides(path):
    return {json.loads(l)['id']: json.loads(l) for l in open(path) if l.strip()}


ro, rn = rides(f'{off_dir}/rides.jsonl'), rides(f'{on_dir}/rides.jsonl')
files = sorted(os.path.basename(p) for p in glob.glob(f'{off_dir}/*.jsonl') if not p.endswith('rides.jsonl'))
report = []
for name in files:
    a, b = streams(f'{off_dir}/{name}'), streams(f'{on_dir}/{name}')
    for key in a:
        if key[0] != 'f':
            continue
        fa, fb = a[key], b.get(key, [])
        n = min(len(fa), len(fb))
        first = next((i for i in range(n) if fa[i][0] != fb[i][0]), None)
        vmax_off = max((d.get('vW') or 0) for _, d in fa) if fa else None
        vmax_on = max((d.get('vW') or 0) for _, d in fb) if fb else None
        entry = {'file': name, 'script': key[1], 'wave': key[2], 'frames': [len(fa), len(fb)], 'vWmax': [vmax_off, vmax_on]}
        if first is None and len(fa) == len(fb):
            entry['same'] = True
        else:
            i = first if first is not None else n
            before = [d.get('vW') or 0 for _, d in fa[:i]]
            entry.update({'same': False, 'firstAt': fa[i][1].get('tS', fa[i][1].get('t')) if i < len(fa) else None,
                          'vWthere': fa[i][1].get('vW') if i < len(fa) else None, 'vWmaxBefore': max(before) if before else None})
        report.append(entry)
for e in report:
    print(json.dumps(e))
changed = []
for rid in sorted(set(ro) | set(rn)):
    o, n = ro.get(rid), rn.get(rid)
    if not o or not n:
        changed.append({'id': rid, 'only': 'off' if o else 'on'})
        continue
    diff = {k: (o.get(k), n.get(k)) for k in ('stood', 'fell', 'fellAt', 'cause', 'lowest', 'cut') if o.get(k) != n.get(k)}
    if diff:
        changed.append({'id': rid, **diff})
print(json.dumps({'rides': len(ro), 'changed': len(changed), 'list': changed}))
