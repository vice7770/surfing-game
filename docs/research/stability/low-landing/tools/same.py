"""same.py <folder A> <folder B> [script,script]: every ride that both folders hold, field by field and row by row; of A's file the named scripts only (all of B's by default)."""
import glob, json, os, sys
A, B = sys.argv[1:3]; ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None
def rides(f):
    out = {}
    for l in open(f):
        if not l.startswith(('{"kind":"f"', '{"kind":"summary"', '{"kind":"mark"')): continue
        d = json.loads(l); d.pop('mode', None)
        out.setdefault((d.pop('wave', None), d.pop('script', None)) if 'organic' in l or '"script"' in l or '"wave"' in l else (None, None), []).append(d)
    return out
equal = total = stood = 0; bad = []
for f in sorted(glob.glob(f'{B}/*.jsonl')):
    g = f'{A}/{os.path.basename(f)}'
    if f.endswith('rides.jsonl') or not os.path.exists(g): continue
    a, b = rides(g), rides(f)
    for k in b:
        if k not in a or ONLY and k[1] not in ONLY: continue
        # Order within a ride only: two files may write a wave's surfers in another order.
        n = len(b[k]) > 2; stood += n; total += len(b[k])
        if a[k] == b[k]: equal += n
        else: bad.append((os.path.basename(f), k, len(a[k]), len(b[k]), next((sorted(q for q in {*x, *y} if x.get(q) != y.get(q))[:6] for x, y in zip(a[k], b[k]) if x != y), None)))
print(f'{equal} of {stood} rides that stood equal in every field of every row; {total} rows', *bad[:8], sep='\n  ')
