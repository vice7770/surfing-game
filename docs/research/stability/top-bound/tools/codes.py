"""The passing turns and their thirteen close rides on two codes: codes.py <runs folder> <older tag> <newer tag> <arrivals…>
Every plan of the older file (`<tag>-<arrival>.jsonl`, written by top.ts with "do": "firm") beside the same plan on the newer code: as found, and of the thirteen how many are whole and how many pass."""
import json, sys

folder, older, newer, names = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]


def read(tag, name):
    try:
        lines = [json.loads(line) for line in open(f'{folder}/{tag}-{name}.jsonl')]
    except FileNotFoundError:
        return {}
    seen, plans = set(), {}
    for line in lines:
        if line.get('kind') != 'firm' or str(line['x']) in seen:
            continue  # the same plan under a second name
        seen.add(str(line['x'])); plans[line['name']] = line
    return plans


def own(line):
    ride = next(r for r in line['rides'] if r['off'] == 'own')
    word = next((w for w in ('pass', 'good', 'whole') if ride.get(w)), 'not whole')
    if ride.get('nose') is None:
        return f"no turn ({ride['by']})", ride
    both = '-' if ride.get('both45') is None else f"{ride['both45']:.2f}"
    least = '-' if ride.get('least') is None else f"{ride['least']:.2f}"
    return f"{ride['nose']:.0f} at {ride['high']:.2f}, {both} s, {least}, {word}", ride


total = [0] * 8
for name in names:
    a, b = read(older, name), read(newer, name)
    both = [k for k in a if k in b]
    if not both:
        print(name, 'not there yet'); continue
    best = max(both, key=lambda k: (a[k]['pass'], a[k]['whole']))
    print(f"arrival {name}: {len(both)} of {len(a)} plans on both codes, asked the same: {all(a[k]['x'] == b[k]['x'] for k in both)}")
    for k in sorted(both, key=lambda k: -a[k]['pass'] * 100 - a[k]['whole']):
        (ta, ra), (tb, rb) = own(a[k]), own(b[k])
        print(f"  {'*' if k == best else ' '} {k:8s} | {ta} | {a[k]['whole']}/{a[k]['pass']} | {tb} | {b[k]['whole']}/{b[k]['pass']}")
    sums = [sum(a[k]['whole'] for k in both), sum(a[k]['pass'] for k in both), sum(b[k]['whole'] for k in both), sum(b[k]['pass'] for k in both),
            sum((own(a[k])[1].get('pass') or 0) for k in both), sum((own(b[k])[1].get('pass') or 0) for k in both), len(both), 13 * len(both)]
    total = [x + y for x, y in zip(total, sums)]
    print(f"    all plans: older {sums[0]}/{sums[1]}, newer {sums[2]}/{sums[3]} of {sums[7]}; pass as found: older {sums[4]}, newer {sums[5]} of {sums[6]}")
print(f"together: older {total[0]}/{total[1]}, newer {total[2]}/{total[3]} of {total[7]}; pass as found: older {total[4]}, newer {total[5]} of {total[6]}")
