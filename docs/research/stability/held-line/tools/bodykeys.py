"""1c's second control (amendment 2.1): every key of the first body run's rows (runs/body/bd/A0) equal in the new run's
(runs/body/b2/A0), row for row, zero tolerance, the variant's name aside (it names the run); the new run only adds keys. usage: bodykeys.py <tools> <runs> <seeds csv>"""
import json, os, sys
sys.path.insert(0, sys.argv[1])
from control import first_diff
runs, seeds = sys.argv[2], [int(x) for x in sys.argv[3].split(',')]
old_d, new_d = os.path.join(runs, 'body/bd/A0'), os.path.join(runs, 'body/b2/A0')
tot = files = 0; added = set(); bad = 0
for name in sorted(os.listdir(old_d)):
    sd = int(name.split('_')[1][1:])
    if sd not in seeds: continue
    np_ = os.path.join(new_d, name)
    if not os.path.exists(np_):
        print('  missing in b2:', name); bad += 1; continue
    a = [json.loads(l) for l in open(np_) if l.strip()]
    b = [json.loads(l) for l in open(os.path.join(old_d, name)) if l.strip()]
    files += 1
    if len(a) != len(b):
        print(f'  {name}: rows {len(a)} != {len(b)}'); bad += 1
    for i, (x, y) in enumerate(zip(a, b)):
        tot += 1
        added |= set(x) - set(y)
        sub = {k: x.get(k, "<missing>") for k in y if k != "variant"}; y = {k: v for k, v in y.items() if k != "variant"}
        d = first_diff(sub, y, f'{name} row {i}')
        if d:
            print('  DIFF', d); bad += 1; break
extra = sorted(set(os.listdir(new_d)) - set(os.listdir(old_d)))
print(f'{"EQUAL" if not bad else "NOT EQUAL"}: seeds {seeds}, {files} files, {tot} rows: every key of bd equal in b2; keys added {sorted(added)}; files only in b2 {len([e for e in extra if int(e.split("_")[1][1:]) in seeds])}')
