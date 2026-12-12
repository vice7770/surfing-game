"""3.9k part 5: the angle sweep on the flat falls (KNOBS=climbLevelDeg), per arm.

usage: python3 -I sweep.py <flat-T.json> <flat-sweep.json>   (climbs.py's --json files)
Each cell: the first lie / the lie that held / the re-falls within 2 s, s from the fall; C marks a capsize.
"""
import json
import sys

base = json.load(open(sys.argv[1]))
sweep = json.load(open(sys.argv[2]))
falls = [k for k, v in base['off'].items() if v['climbs']]


def cell(a):
    return f"{a['firstLie']:.2f}/{a['lieHeld']:.2f}/{a['reFalls2s']}{'C' if a['capsizes'] else ''}"


for arm in ('water', 'rail'):
    print(f'## {arm}')
    print('fall'.ljust(20), ' '.join(f'{h:>15s}' for h in ['off', '4', '6', '8', '10', '12', '14', '16', '20']))
    for f in falls:
        row = [cell(base['off'][f])]
        for deg in (4, 6, 8, 10, 12, 14, 16, 20):
            row.append(cell(base[arm][f] if deg == 8 else sweep[f'{arm}{deg}'][f]))
        print(f.ljust(20), ' '.join(f'{c:>15s}' for c in row))
