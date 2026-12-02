"""3.8f controls 1-2 (REGISTRATION §3): a split variant's f rows against a reference full report's, ride for ride, in
every field the report writes (flows=three's ps/fl aside), and its labels against the reference's rides.jsonl.
usage: python3 -I same.py <split dir> <reference dir> <sea prefix: med|big> [seeds, default 1,2,3] [scripts]"""
import json
import os
import sys
from collections import defaultdict

d, ref, sea = sys.argv[1], sys.argv[2], sys.argv[3]
seeds = [int(s) for s in (sys.argv[4] if len(sys.argv) > 4 else '1,2,3').split(',')]
scripts = (sys.argv[5] if len(sys.argv) > 5 else 'hisway,none:left,none:right').split(',')
SKIP = {'kind', 'script', 'ps', 'fl'}


def frames(path, keep):
    out = defaultdict(list)
    for line in open(path):
        r = json.loads(line)
        if r['kind'] == 'f' and r['script'] in keep:
            out[(r['script'], r['wave'])].append({k: v for k, v in r.items() if k not in SKIP})
    return out


rides = same = rows = rows_same = 0
diffs = []
for seed in seeds:
    a = frames(f'{d}/{sea}_s{seed}.jsonl', scripts)
    b = frames(f'{ref}/{sea}_s{seed}.jsonl', scripts)
    for k in sorted(set(a) | set(b)):
        rides += 1
        fa, fb = a.get(k, []), b.get(k, [])
        n = sum(1 for x, y in zip(fa, fb) if x == y)
        rows += max(len(fa), len(fb))
        rows_same += n
        if fa == fb:
            same += 1
        else:
            first = next((x['tS'] for x, y in zip(fa, fb) if x != y), None)
            diffs.append(f's{seed} {k}: {len(fa)} vs {len(fb)} rows, first differing tS {first}')
print(f'f rows: {same} of {rides} rides identical; {rows_same} of {rows} rows')
for s in diffs:
    print('  DIFF', s)
la, lb = f'{d}/rides.jsonl', f'{ref}/rides.jsonl'
if os.path.exists(la) and os.path.exists(lb):
    A = {r['id']: r for r in map(json.loads, open(la)) if r['id'].split(':')[0] == sea and int(r['id'].split(':')[1][1:]) in seeds and r['script'] in scripts}
    B = {r['id']: r for r in map(json.loads, open(lb)) if r['id'] in A or (r['id'].split(':')[0] == sea and int(r['id'].split(':')[1][1:]) in seeds and r['script'] in scripts)}
    F = ('fell', 'fellAt', 'cause', 'lowest', 'cut', 'stood')
    eq = [i for i in A if i in B and all(A[i][f] == B[i][f] for f in F)]
    print(f'labels (fell, fellAt, cause, lowest, cut, stood): {len(eq)} of {len(set(A) | set(B))} rides equal')
    for i in sorted(set(A) | set(B)):
        if i not in eq:
            print('  LABEL', i, {f: (A.get(i, {}).get(f), B.get(i, {}).get(f)) for f in F})
