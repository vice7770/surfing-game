"""3.9v's controls on rows: two runs' rows of the same drives, compared as text, row for row.

python3 -I same.py <file A> <file B> [script,script,...]

Each row is keyed by its kind, script, wave and tS (or t). The kinds compared are those both files hold, less the ones
that describe the process (control, built, done, weights) and 3.9v's own tap (kv). Prints the rows compared, the rows equal,
the rows only in one file, and the first differences.
"""
import json, sys
SKIP = {'control', 'built', 'done', 'weights', 'kv', 'pl', 'bd'}


def rows(path, scripts):
    out = {}
    with open(path) as fh:
        for line in fh:
            if not line.startswith('{"kind":"'):
                continue
            k = line[9:line.index('"', 9)]
            if k in SKIP:
                continue
            d = json.loads(line)
            sc = d.get('script')
            if scripts and sc not in scripts:
                continue
            key = (k, sc, d.get('wave'), d.get('tS') if 'tS' in d else d.get('t'))
            if k == 'summary':
                key = (k, sc, d.get('wave'), None)
            out[key] = line.rstrip('\n')
    return out


a_path, b_path = sys.argv[1], sys.argv[2]
scripts = set(sys.argv[3].split(',')) if len(sys.argv) > 3 else None
a, b = rows(a_path, scripts), rows(b_path, scripts)
kinds = {k[0] for k in a} & {k[0] for k in b}
ka = {k for k in a if k[0] in kinds}
kb = {k for k in b if k[0] in kinds}
both = ka & kb
equal = sum(1 for k in both if a[k] == b[k])
diff = sorted((k for k in both if a[k] != b[k]), key=lambda k: (str(k[1]), k[2] or 0, k[3] or 0, k[0]))
print(f'kinds {sorted(kinds)}: {len(both)} rows in both, {equal} equal, {len(diff)} differ; only in A {len(ka - kb)}, only in B {len(kb - ka)}')
for k in diff[:3]:
    da, db = json.loads(a[k]), json.loads(b[k])
    fields = [f for f in da if da.get(f) != db.get(f)]
    print('  first difference', k, {f: (da.get(f), db.get(f)) for f in fields[:6]})
for k in sorted(ka - kb, key=str)[:3]:
    print('  only in A', k)
for k in sorted(kb - ka, key=str)[:3]:
    print('  only in B', k)
