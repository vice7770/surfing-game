"""3.9y R0 (REGISTRATION.md §C.9): this round's rows against 3.9x's, byte for byte, in file order.

Compared per seed: every row whose script is one of the named scripts (any kind), the twin's `tw` and `tx` rows (they
carry no script) and the twin's summary. Left out: the CUEGATE key's own `pr` rows, and every row of a script 3.9x did
not ride (the arms). `built` and `weights` byte for byte when both files have them; `control` and `done` field by field,
their differences listed. Usage: python3 -I r0.py <39x on dir> <39y on dir> <scripts, comma> <seed> ...
"""
import json, sys

old_dir, new_dir, scripts, seeds = sys.argv[1], sys.argv[2], set(sys.argv[3].split(',')), sys.argv[4:]
ok_all = True
for seed in seeds:
    rows, other = {}, {}
    for tag, d in (('old', old_dir), ('new', new_dir)):
        rows[tag], other[tag] = [], {}
        with open(f'{d}/big_s{seed}.jsonl') as fh:
            for line in fh:
                line = line.rstrip('\n')
                if line.startswith('{"kind":"pr"'):
                    continue
                if line.startswith(('{"kind":"tw"', '{"kind":"tx"')):
                    if 'twin' in scripts:
                        rows[tag].append(line)
                    continue
                j = json.loads(line)
                sc = j.get('script')
                if sc is not None:
                    if sc in scripts:
                        rows[tag].append(line)
                elif j['kind'] in ('control', 'built', 'weights', 'done'):
                    other[tag][j['kind']] = (line, j)
    a, b = rows['old'], rows['new']
    first = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), None)
    same = first is None and len(a) == len(b)
    ok_all &= same
    print(f's{seed}: rows {len(a)} (3.9x) / {len(b)} (3.9y); identical: {same}' + ('' if same else f'; first difference at row {first}:\n  {a[first][:300] if first is not None and first < len(a) else None}\n  {b[first][:300] if first is not None and first < len(b) else None}'))
    for k in ('built', 'weights'):
        x, y = other['old'].get(k), other['new'].get(k)
        if x is None or y is None:
            print(f'   {k}: present in 3.9x {x is not None}, in 3.9y {y is not None} (not compared)')
            continue
        eq = x[0] == y[0]
        ok_all &= eq
        print(f'   {k}: identical {eq}')
    for k in ('control', 'done'):
        x, y = other['old'][k][1], other['new'][k][1]
        diff = sorted(f for f in set(x) | set(y) if x.get(f) != y.get(f))
        print(f'   {k}: fields that differ: {diff}')
print('R0', 'PASS' if ok_all else 'FAIL')
