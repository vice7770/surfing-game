"""3.9z phase 2 (REGISTRATION-p2.md §7): the new runs' class (iii) falls and their phases against phase 1's.

Usage: python3 -I p1check.py <phase 1 rides.jsonl> <phase 2 falls.jsonl>
"""
import json
import sys

old = {}
for line in open(sys.argv[1]):
    r = json.loads(line)
    if r['cls'] != '(iii) balance' or r['set'] not in ('C', 'T1', 'T2') or r['script'] == 'hisway':
        continue
    old[(r['set'], r['seed'], r['script'], r['wave'])] = (r['fa'], r['phase'])
new = {}
for line in open(sys.argv[2]):
    r = json.loads(line)
    ph = r['phase']
    new[(r['set'], r['seed'], r['script'], r['wave'])] = (r['fa'], ph)
print(f'phase 1: {len(old)} class (iii) falls; phase 2: {len(new)}; same rides: {set(old) == set(new)}')
for k in sorted(set(old) ^ set(new)):
    print('  only in', 'phase 1' if k in old else 'phase 2', k)
diff = [(k, old[k], new[k]) for k in sorted(set(old) & set(new)) if abs(old[k][0] - new[k][0]) > 1e-9 or old[k][1] != new[k][1]]
print(f'fall time or phase differing: {len(diff)}')
for d in diff:
    print('  ', d)
