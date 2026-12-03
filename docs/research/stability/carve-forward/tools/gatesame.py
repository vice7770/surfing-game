"""3.8z, control C2 (REGISTRATION.md §7): each arm equals its base on every ride up to the frame before its gate first opens
(`o.ct.on`, or a share above 0: the row is the frame's last substep, so a gate open only on an earlier substep of the frame
shows as `on` 0 with a share; first read found on Bd b1 s3 `compress:right` w3), on every row kind (f, o, w, b, r, p), every field but the read-out `ct`. A ride whose gate never opens is
compared whole. Also counts the rides whose rows differ only from the gate's frame on (as they should) and those where the
gate opened but nothing differs afterwards.

usage: [SEEDS=1,2,3] [GROUP=big] python3 -I gatesame.py <run dir> <base dir>
"""
import json
import os
import sys

SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
GROUP = os.environ.get('GROUP', 'big')
run_dir, base_dir = sys.argv[1], sys.argv[2]


def rows(path):
    out, first = {}, {}
    for line in open(path):
        if not line.startswith('{"kind":"') or line[9:11] not in ('f"', 'o"', 'w"', 'b"', 'r"', 'p"'):
            continue
        d = json.loads(line)
        if 'script' not in d:
            continue
        rid = (d['script'], d['wave'])
        k = round(d['tS'] * 60)
        if d['kind'] == 'o' and ((d.get('ct') or {}).get('on') or (d.get('ct') or {}).get('sh', 0) > 0) and rid not in first:
            first[rid] = k
        d.pop('ct', None)
        out[(d['kind'], rid, k)] = d
    return out, first


tot = eq = diff = missing = 0
opened = after_same = 0
bad = []
for s in SEEDS:
    run, first = rows(f'{run_dir}/{GROUP}_s{s}.jsonl')
    base, _ = rows(f'{base_dir}/{GROUP}_s{s}.jsonl')
    later = {}
    for key, row in run.items():
        kind, rid, k = key
        cut = first.get(rid)
        other = base.get(key)
        if cut is not None and k >= cut:
            later.setdefault(rid, False)
            if other != row:
                later[rid] = True
            continue
        tot += 1
        if other is None:
            missing += 1
        elif other == row:
            eq += 1
        else:
            diff += 1
            if len(bad) < 5:
                bad.append((s, key, sorted(x for x in set(row) | set(other) if row.get(x) != other.get(x))[:6]))
    opened += len(first)
    after_same += sum(1 for v in later.values() if not v)
print(f'{run_dir} against {base_dir} (seeds {SEEDS}): before the gate {tot} rows, {eq} equal, {diff} differ, {missing} missing; '
      f'{opened} rides opened the gate, {after_same} of them unchanged after it')
for b in bad:
    print('  ', b)
