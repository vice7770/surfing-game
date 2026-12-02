"""3.8h control: a run's labels (rides.jsonl, the report's own cause rule) against a reference run's, ride for ride, on
every field (the report's labels are computed from the f, tw and summary rows only).

usage: python3 -I samelabels.py <run dir> <reference dir>
"""
import json
import sys

a = {json.loads(l)['id']: json.loads(l) for l in open(f'{sys.argv[1]}/rides.jsonl')}
b = {json.loads(l)['id']: json.loads(l) for l in open(f'{sys.argv[2]}/rides.jsonl')}
same = sum(1 for k in b if k in a and a[k] == b[k])
diff = [k for k in b if k not in a or a[k] != b[k]]
print(f'{len(a)} rides in the run, {len(b)} in the reference, {same} identical in every field' + (f'; different: {diff[:10]}' if diff else ''))
extra = [k for k in a if k not in b]
if extra:
    print(f'only in the run: {extra[:10]}')
