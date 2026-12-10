"""3.9q phase 2: 3.9l's copy (`docs/research/stability/hip-lead/tools/`), unchanged.
3.8v: the labels of a variant folder by `ride.py`'s copy of the report's `measure` (3.8o-3.8s), for seeds the report's own
job list does not hold (the held-out Big seeds 4-5: `stability-report --only big --reuse` reads seeds 1-3 only). Writes
`rides.jsonl` with the fields `bench.py` reads: id, seed, stood, fell, fellAt, cause, cut (cut = not fallen and the last
standing frame before the report's HOLD of 5 s, as `measure`).

usage: python3 -I label_py.py <variant dir> <seeds, e.g. 4,5> [--check]
  --check: compare against the folder's existing report labels instead of writing (the reader's own control).
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ride as R  # noqa: E402

HOLD = 5.0
folder, seeds = sys.argv[1], tuple(int(s) for s in sys.argv[2].split(','))
check = '--check' in sys.argv
rides = R.load(folder, 'big', seeds)
out = []
for k, r in sorted(rides.items()):
    lab = r.label
    if lab is None:
        continue
    cut = bool(lab['stood']) and not lab['fell'] and lab.get('last', 0) < HOLD - 1e-6
    out.append({'id': k, 'seed': r.seed, 'stood': lab['stood'], 'fell': lab['fell'], 'fellAt': lab['fellAt'],
                'cause': lab['cause'], 'cut': cut if lab['stood'] else False})
if check:
    rep = {}
    for line in open(f'{folder}/rides.jsonl'):
        d = json.loads(line)
        if d['seed'] in seeds:
            rep[d['id']] = d
    same = diff = 0
    for o in out:
        d = rep.get(o['id'])
        if d is None:
            continue
        ok = all((d.get(f) == o[f]) if f != 'fellAt' else (d.get(f) is None and o[f] is None or (d.get(f) is not None and o[f] is not None and abs(d[f] - o[f]) < 1e-3))
                 for f in ('stood', 'fell', 'fellAt', 'cause', 'cut'))
        same += ok
        diff += not ok
        if not ok:
            print('  differs', o, {f: d.get(f) for f in ('stood', 'fell', 'fellAt', 'cause', 'cut')})
    print(f'{folder}: {same} rides labelled as the report, {diff} differ, {len(rep) - same - diff} not compared')
else:
    with open(f'{folder}/rides.jsonl', 'w') as w:
        for o in out:
            w.write(json.dumps(o) + '\n')
    print(f'{folder}: {len(out)} rides labelled (seeds {seeds})')
