"""3.8c control: a run's f, o and w rows against a reference run's, field by field (the probe's two new w fields, copX
and lLen, left out), per seed. usage: samerows.py <run dir> <reference dir>"""
import json, sys
NEW = {'copX', 'lLen'}
def rows(p):
    out = []
    for l in open(p):
        if not (l.startswith('{"kind":"f"') or l.startswith('{"kind":"o"') or l.startswith('{"kind":"w"')): continue
        d = json.loads(l)
        if 'script' not in d: continue
        out.append({k: v for k, v in d.items() if k not in NEW})
    return out
tot = same = 0
for s in (1, 2, 3):
    a, b = rows(f'{sys.argv[1]}/big_s{s}.jsonl'), rows(f'{sys.argv[2]}/big_s{s}.jsonl')
    n = min(len(a), len(b)); eq = sum(1 for i in range(n) if a[i] == b[i])
    first = next((i for i in range(n) if a[i] != b[i]), None)
    print(f'seed {s}: run {len(a)} rows, reference {len(b)}, equal in order {eq}' + ('' if first is None else f'; first difference at row {first}: {a[first].get("script")} w{a[first].get("wave")} tS {a[first].get("tS")}'))
    tot += max(len(a), len(b)); same += eq
print(f'all: {same} of {tot} rows equal')
