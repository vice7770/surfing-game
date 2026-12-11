"""W3 C0: the new bundle's old rows against a reference run's, row for row (the new row kinds wcfg/wo/wf left out; the control
row's wall-clock spinUp and the done row's seconds aside). usage: python3 -I c0check.py <reference.jsonl> <new.jsonl>"""
import json
import sys

NEW = {'wcfg', 'wo', 'wf'}


def rows(path):
    out = []
    for line in open(path):
        r = json.loads(line)
        if r.get('kind') in NEW:
            continue
        if r.get('kind') == 'control':
            r.pop('spinUp', None)
        if r.get('kind') == 'done':
            r.pop('seconds', None)
        out.append(r)
    return out


a, b = rows(sys.argv[1]), rows(sys.argv[2])
diff = [i for i, (x, y) in enumerate(zip(a, b)) if x != y]
print(f'reference {len(a)} rows, new {len(b)} rows; {len(diff)} differing rows' + (f'; first at {diff[0]}' if diff else ''))
if diff:
    i = diff[0]
    print(' ref', json.dumps(a[i])[:400])
    print(' new', json.dumps(b[i])[:400])
print('C0 EXACT' if len(a) == len(b) and not diff else 'C0 FAILS')
