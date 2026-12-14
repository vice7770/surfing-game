"""3.9x R0 (REGISTRATION.md §4.5 and A.3): this round's `hisway` rows against 3.9w's on arm, step for step.

Every row whose script is `hisway` (f, o, w, b, kv, p, r, lc, stand, summary and any other kind), in file order, must be
byte-identical as a JSON line. The key's own rows (`sx`, `tx`) are left out: they are new. The rows without a script are compared too: `weights` byte for byte, `built` byte for
byte; `control` and `done` field by field with their differences listed (the scripts and `spinUp`, `seconds` differ by
construction). Usage: python3 -I r0.py <39w on dir> <39x on dir> <seed> ...
"""
import json, sys

old_dir, new_dir, seeds = sys.argv[1], sys.argv[2], sys.argv[3:]
ok_all = True
for seed in seeds:
    rows = {}
    other = {}
    for tag, d in (('old', old_dir), ('new', new_dir)):
        rows[tag] = []
        other[tag] = {}
        with open(f'{d}/big_s{seed}.jsonl') as fh:
            for line in fh:
                line = line.rstrip('\n')
                j = json.loads(line)
                if j['kind'] in ('sx', 'tx'):
                    continue  # the STANDROW key's own rows, new in this round
                if j.get('script') == 'hisway':
                    rows[tag].append(line)
                elif 'script' not in j and j['kind'] in ('control', 'built', 'weights', 'done'):
                    other[tag][j['kind']] = (line, j)
    a, b = rows['old'], rows['new']
    first = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), None)
    same = first is None and len(a) == len(b)
    ok_all &= same
    print(f's{seed}: hisway rows {len(a)} (3.9w) / {len(b)} (3.9x); identical: {same}' + ('' if same else f'; first difference at row {first}:\n  {a[first][:300] if first is not None and first < len(a) else None}\n  {b[first][:300] if first is not None and first < len(b) else None}'))
    for k in ('built', 'weights'):
        x, y = other['old'].get(k), other['new'].get(k)
        eq = x is not None and y is not None and x[0] == y[0]
        ok_all &= eq
        print(f'   {k}: identical {eq}')
    for k in ('control', 'done'):
        x, y = other['old'][k][1], other['new'][k][1]
        diff = sorted(f for f in set(x) | set(y) if x.get(f) != y.get(f))
        print(f'   {k}: fields that differ: {diff}')
print('R0', 'PASS' if ok_all else 'FAIL')
