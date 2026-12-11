"""3.9q phase 22 (REGISTRATION.md amendment AE.4 5): a stability report's rides against a baseline, every ride and every
field, and the picture the balance was built on in each of the report's ride files. Read only.

  equal  <report dir> <baseline json>: each ride of the report's `rides.jsonl` against the baseline's ride of the same
         id, every field at zero tolerance; the rides only one side has; the `weights` rows' `picture` in the ride files.

usage: python3 -I p22stab.py equal <report dir> <baseline json>
"""
import glob
import json
import os
import sys

what, out, base = sys.argv[1], sys.argv[2], sys.argv[3]
if what != 'equal':
    raise SystemExit(__doc__)
now = {}
for line in open(os.path.join(out, 'rides.jsonl')):
    if line.strip():
        r = json.loads(line)
        now[r['id']] = r
B = json.load(open(base))
was = {r['id']: r for r in B['rides']}
same = [k for k in was if k in now and now[k] == was[k]]
diff = [k for k in was if k in now and now[k] != was[k]]
print(f'{out} against {base} ({B.get("mode")}, `{B.get("extra")}`): {len(now)} rides now, {len(was)} in the baseline; '
      f'equal in every field {len(same)}; different {len(diff)}; only now {len([k for k in now if k not in was])}; '
      f'only in the baseline {len([k for k in was if k not in now])}')
for k in diff[:40]:
    a, b = now[k], was[k]
    keys = [x for x in sorted(set(a) | set(b)) if a.get(x) != b.get(x)]
    print(f'- {k}: ' + ', '.join(f'{x} {a.get(x)!r} (baseline {b.get(x)!r})' for x in keys[:6]))
pics = {}
for f in sorted(glob.glob(os.path.join(out, '*.jsonl'))):
    if f.endswith('rides.jsonl'):
        continue
    for line in open(f):
        if line.startswith('{"kind":"weights"'):
            p = (json.loads(line).get('weights') or {}).get('picture')
            pics[p] = pics.get(p, 0) + 1
print(f'the balance built on (the `weights` rows\' picture): {pics}')
