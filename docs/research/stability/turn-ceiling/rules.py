"""The rail rule and the lean cap on level water, from turn.ts run with changed bundles: python3 rules.py <name>=<turn.jsonl> …
A cell: the best 0.5 s pull (g), the way round (deg), the least balance reserve; or when it falls."""
import json, sys
C = {}; names = []
for a in sys.argv[1:]:
    n, f = a.split('='); names.append(n)
    for l in open(f): r = json.loads(l); C[(r['stance'], r['v0'], r['long'], n)] = r
for st in ('stand', 'crouch', 'compress'):
    for long in (1, 2):
        print(f'\n{st}, stick out {long} s\n| Speed |' + ''.join(f' {n} |' for n in names) + '\n|---|' + '---|' * len(names))
        for v in (6, 7, 8, 9, 10.5, 12):
            c = [C.get((st, v, long, n)) for n in names]
            print(f'| {v} m/s |' + ''.join(' - |' if r is None else f" falls at {r['up']:.1f} s |" if r['fell'] else f" {r['b5']:.2f} g, {r['all']:.0f}°, {r['least']:.2f} |" for r in c))
