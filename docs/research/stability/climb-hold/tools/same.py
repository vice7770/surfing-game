"""3.9k part 5: are two run files the same rows? (C-head: the head's flat `off-T` against the registered one.)

usage: python3 -I same.py <label> <file a> <file b>
Every row must be equal byte for byte and in order, the wall-clock rows (`control`, `done`) left out. Prints PASS or FAIL
and the rows by kind.
"""
import json
import sys

label, a_path, b_path = sys.argv[1:4]


def rows(path):
    return [line for line in open(path) if json.loads(line).get('kind') not in ('control', 'done')]


a, b = rows(a_path), rows(b_path)
same = sum(1 for x, y in zip(a, b) if x == y)
kinds = {}
for line in a:
    k = json.loads(line)['kind']
    kinds[k] = kinds.get(k, 0) + 1
print(f"{'PASS' if a == b else 'FAIL'} {label}: {same} of {len(b)} rows equal ({len(a)} here)")
print('rows by kind: ' + ', '.join(f'{k} {n}' for k, n in kinds.items()))
