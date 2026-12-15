"""3.9y: stream one bench rows file and keep only the light rows a reading needs, as one compact JSON per file.

Kept: every `summary`, `stand`, `tw`, `tx` and `pr` row whole; from the `f`, `b` and `p` rows of a standing rider only
the steps at tS 0 and 2.0 (nearest within half a step) and its last attached step, with the fields vW (f), ff/aoc/sl
(b) and pit (p). The raw lines are matched on their prefix, so the heavy rows are never parsed.
Usage: python3 -I extract.py <rows .jsonl> <out .json>
"""
import json, sys

src, dst = sys.argv[1], sys.argv[2]
KEEP = ('{"kind":"summary"', '{"kind":"stand"', '{"kind":"tw"', '{"kind":"tx"', '{"kind":"pr"')
STEP_KINDS = ('{"kind":"f"', '{"kind":"b"', '{"kind":"p"')
out = {'summary': [], 'stand': [], 'tw': [], 'tx': [], 'pr': [], 'steps': {}}
with open(src) as fh:
    for line in fh:
        if line.startswith(KEEP):
            d = json.loads(line)
            out[d['kind']].append(d)
        elif line.startswith(STEP_KINDS):
            d = json.loads(line)
            if 'tS' not in d or 'script' not in d:
                continue
            key = f"{d['wave']}|{d['script']}"
            k = round(d['tS'] * 60)
            st = out['steps'].setdefault(key, {})
            if d['kind'] == 'f':
                rec = {'vW': d.get('vW'), 'at': d.get('at'), 'tS': d['tS']}
            elif d['kind'] == 'b':
                rec = {'ff': d.get('ff'), 'aoc': d.get('aoc'), 'sl': d.get('sl'), 'fv': d.get('fv')}
            else:
                rec = {'pit': d.get('pit')}
            # keep tS 0, tS 2.0 and a rolling "last" (overwritten each step)
            slot = 's0' if k == 0 else 's2' if k == 120 else None
            if slot:
                st.setdefault(slot, {}).update(rec)
            if d['kind'] == 'f':
                st['lastk'] = k
            st.setdefault('cur', {})
            if st.get('curk') != k:
                st['curk'] = k
                st['cur'] = {}
            st['cur'].update(rec)
            if d['kind'] == 'f' and d.get('at') == 1:
                st['lastAttached'] = dict(st['cur'])
for st in out['steps'].values():
    st.pop('cur', None)
    st.pop('curk', None)
json.dump(out, open(dst, 'w'))
print(dst, {k: len(v) for k, v in out.items()})
