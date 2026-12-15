"""R0 and R3: rides compared field by field, by id. usage: fields.py <a: rides.jsonl or baseline.json> <b: the same>
Compares the ids both hold and lists the rest."""
import json
import sys


def load(path):
    text = open(path).read()
    if path.endswith('.jsonl'):
        return {r['id']: r for r in map(json.loads, text.splitlines())}
    return {r['id']: r for r in json.loads(text)['rides']}


a, b = load(sys.argv[1]), load(sys.argv[2])
both = [i for i in a if i in b]
same = [i for i in both if a[i] == b[i]]
print(f'a {len(a)} rides, b {len(b)}, in both {len(both)}: {len(same)} the same on every field')
for i in both:
    if a[i] != b[i]:
        print(f'  {i}: ' + '; '.join(f'{k} {a[i].get(k)} against {b[i].get(k)}' for k in {**a[i], **b[i]} if a[i].get(k) != b[i].get(k)))
for name, x, y in (('a', a, b), ('b', b, a)):
    only = [i for i in x if i not in y]
    if only:
        print(f'only in {name}: {len(only)}' + (f' ({" ".join(only)})' if len(only) <= 20 else ''))
