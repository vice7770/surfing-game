"""3.9v amendment 2, control 2: the table each G12 process pushed, from its `rows` record (`<arm>/T1/big_s<seed>.rows.json`).

python3 -I rows-record.py <runs root> <arm> [<arm> ...]

Prints, by arm: the speeds of the table and the number of rows pushed (the same in every process), and the rail's
correction to the roll's and the slip's derivatives and the pull at 12 deg of rail, at 9, 10, 11, 11.5, 12 and 13 m/s.
"""
import json, os, sys

ROOT = sys.argv[1]
for arm in sys.argv[2:]:
    seen = {}
    for s in (1, 2, 3, 4, 5):
        p = f'{ROOT}/{arm}/T1/big_s{s}.rows.json'
        if os.path.exists(p):
            d = json.loads(open(p).readline())
            seen[s] = (d['arm'], tuple(d['railSpeeds']), len(d['keys']), json.dumps(d['dose'], sort_keys=True))
    same = len(set(seen.values())) == 1
    print(f"{arm}: {len(seen)} processes; the record is {'the same in every one' if same else 'NOT the same'}")
    if not seen:
        continue
    armname, speeds, nkeys, dose = next(iter(seen.values()))
    dose = json.loads(dose)
    print(f'  the arm {armname}; the table\'s speeds {list(speeds)}; rows pushed {nkeys}')
    for sp in ('9', '10', '11', '11.5', '12', '13'):
        v = dose[f'{sp}|12']
        print(f"  {sp:>4} m/s at 12 deg: roll {[round(x, 1) for x in v['roll']]}  slip {[round(x, 1) for x in v['slip']]}  pull {v['pull']:.4f}")
