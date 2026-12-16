"""Are two runs of the probe the same rides? Every row of every ride (script and wave) as text, by kind, in file order.
Only the waves both files hold are compared: the recording keeps the waves on which somebody stood.
usage: python3 -I same.py <file A> <file B> [more pairs]      exit 1 if any row differs
"""
import json
import sys

SKIP = {'control', 'built', 'done', 'replayed', 'weights'}


def rides(path):
    out = {}
    left = []
    for line in open(path):
        head = json.loads(line) if line.startswith('{"kind":"left"') else None
        if head:
            left.append((head['script'], head['wave']))
            continue
        kind = line[9:line.index('"', 9)]
        if kind in SKIP:
            continue
        row = json.loads(line)
        out.setdefault((row.get('script'), row.get('wave')), []).append((kind, line))
    return out, left


bad = 0
args = sys.argv[1:]
for a, b in zip(args[::2], args[1::2]):
    A, _ = rides(a)
    B, left = rides(b)
    waves = {w for _, w in B}
    both = sorted((k for k in A if k in B), key=str)
    missing = sorted((k for k in A if k[1] in waves and k not in B), key=str)
    rows = same = 0
    first = None
    kinds = {}
    for k in both:
        x, y = A[k], B[k]
        rows += max(len(x), len(y))
        for i in range(max(len(x), len(y))):
            ok = i < len(x) and i < len(y) and x[i] == y[i]
            same += ok
            kind = (x[i] if i < len(x) else y[i])[0]
            n = kinds.setdefault(kind, [0, 0])
            n[0] += ok
            n[1] += 1
            if not ok and first is None:
                first = (k, i, x[i][1][:300] if i < len(x) else None, y[i][1][:300] if i < len(y) else None)
    name = '/'.join(b.split('/')[-3:])
    print(f'{name}: waves {sorted(waves, key=str)}, rides {len(both)}, rows {same} of {rows} the same; missing {len(missing)}; stopped outside the window {left or "none"}')
    print('   ' + ', '.join(f'{k} {v[0]}/{v[1]}' for k, v in sorted(kinds.items())))
    if first:
        print('   the first difference:', first[0], 'row', first[1], '\n     A', first[2], '\n     B', first[3])
    bad += same != rows or bool(missing)
sys.exit(1 if bad else 0)
