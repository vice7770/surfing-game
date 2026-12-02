"""3.8m: a report's rides.jsonl against a baseline .json, ride for ride on every field the baseline carries.
usage: python3 -I basecmp.py <rides.jsonl> <baseline .json>"""
import json, sys
base = json.load(open(sys.argv[2]))
rides = base['rides'] if isinstance(base, dict) and 'rides' in base else base
bm = {r['id']: r for r in rides}
run = [json.loads(l) for l in open(sys.argv[1])]
same, diff = 0, []
for r in run:
    b = bm.get(r['id'])
    if b is None:
        diff.append((r['id'], 'not in the baseline')); continue
    ks = [k for k in b if b[k] != r.get(k)]
    (diff.append((r['id'], ks)) if ks else None)
    same += 0 if ks else 1
print(f'{sys.argv[1]} against {sys.argv[2]}: {same} of {len(run)} rides identical on all {len(next(iter(bm.values())))} baseline fields (baseline {len(bm)} rides)')
for d in diff: print('  differs:', d)
