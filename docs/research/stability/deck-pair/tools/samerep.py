"""3.9c C2's report controls (REGISTRATION.md §2): may 3.8j's full-dry stand in for D's full report?

usage: python3 -I samerep.py raw <run file> <reference file>      (a: the raw rows f, tw, stand, summary in order, every field)
       python3 -I samerep.py rides <run rides.jsonl> <reference rides.jsonl> [prefix]   (b: the ride lines with ids starting
       with prefix, default 'tw-', every field)
"""
import json
import sys

mode, run, ref = sys.argv[1], sys.argv[2], sys.argv[3]
if mode == 'raw':
    kinds = {'f', 'tw', 'stand', 'summary'}
    a = [json.loads(l) for l in open(run) if l.startswith('{"kind":"') and json.loads(l).get('kind') in kinds]
    b = [json.loads(l) for l in open(ref) if l.startswith('{"kind":"') and json.loads(l).get('kind') in kinds]
    diff = sum(1 for x, y in zip(a, b) if x != y) + abs(len(a) - len(b))
    first = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), None)
    print(f'{run} against {ref}: {len(a)} rows run, {len(b)} reference, {diff} differ' + (f'; first at {first}: fields {sorted(f for f in set(a[first]) | set(b[first]) if a[first].get(f) != b[first].get(f))[:8]}' if first is not None else ''))
else:
    prefix = sys.argv[4] if len(sys.argv) > 4 else 'tw-'
    A = {d['id']: d for d in (json.loads(l) for l in open(run) if l.strip()) if d['id'].startswith(prefix)}
    Bd = {d['id']: d for d in (json.loads(l) for l in open(ref) if l.strip()) if d['id'].startswith(prefix)}
    same = [k for k in A if k in Bd and A[k] == Bd[k]]
    diff = [k for k in A if k in Bd and A[k] != Bd[k]]
    print(f'{run} against {ref} ({prefix}*): {len(same)} of {len(A)} identical on every field ({len(Bd)} in the reference); differ {diff}')
    for k in diff[:5]:
        print('  ', k, {f: (Bd[k].get(f), A[k].get(f)) for f in set(A[k]) | set(Bd[k]) if A[k].get(f) != Bd[k].get(f)})
