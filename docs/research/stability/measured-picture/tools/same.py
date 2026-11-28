#!/usr/bin/env python3
"""3.6m: a full report's ride lines against the baselines, line by line as JSON (3.6c's same.py's rule).

    python3 -I same.py <report out dir> <docs/research/stability>
"""
import json, sys

out, base = sys.argv[1], sys.argv[2]
rides = [json.loads(l) for l in open(f'{out}/rides.jsonl') if l.strip()]
now = {r['id']: r for r in rides}
for mode in ('full', 'quick'):
    b = {r['id']: r for r in json.load(open(f'{base}/baseline-{mode}.json'))['rides']}
    same = [k for k in b if k in now and now[k] == b[k]]
    diff = [k for k in b if k in now and now[k] != b[k]]
    miss = [k for k in b if k not in now]
    print(f'{mode}: {len(same)} of {len(b)} ride lines identical; {len(diff)} differ{": " + ", ".join(diff[:10]) if diff else ""}; {len(miss)} missing')
print(f'rides in this run: {len(now)}')
