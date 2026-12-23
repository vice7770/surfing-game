"""same.py <live.jsonl> <recorded.jsonl>: whether the surfers both files have rode the same, row for row (every field of every frame, as text)."""
import json, sys
def rows(f):
    R = {}
    for l in open(f):
        if l.startswith(('{"kind":"f"', '{"kind":"summary"', '{"kind":"stand"', '{"kind":"mark"')):
            d = json.loads(l); R.setdefault((d['wave'], d['script']), []).append(l)
    return R
a, b = map(rows, sys.argv[1:3]); same = n = 0
for k in sorted(set(a) & set(b)):
    if len(a[k]) < 3: continue
    n += 1; ok = a[k] == b[k]; same += ok
    if not ok: i = next((i for i, (x, y) in enumerate(zip(a[k], b[k])) if x != y), min(len(a[k]), len(b[k]))); print('differs', k, 'at row', i, 'of', len(a[k]), len(b[k]), '\n ', a[k][i][:300] if i < len(a[k]) else '', '\n ', b[k][i][:300] if i < len(b[k]) else '')
print(f'{same} of {n} surfers that stood are the same, {sum(len(a[k]) for k in set(a) & set(b) if len(a[k]) >= 3)} rows')
