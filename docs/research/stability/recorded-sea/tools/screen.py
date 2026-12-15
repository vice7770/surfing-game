"""Reads the screen (SEARCH.md section 4, step 2): what each gain does alone, and which ones matter. Read only.

usage: screen.py <root> <seeds>       root holds 'zero', 'j1' to 'j3', and '<gain>+', '<gain>-' for the gains of `space.py`
"""
import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rides, score, space

root, seeds = sys.argv[1], [int(v) for v in sys.argv[2].split(',')]
G = ('T1', 'T2', 'C')
C = rides.load(root, 'zero', seeds, G)


def read(a):
    A = rides.load(root, a, seeds, G)
    S = score.of(A, C)
    both = [k for k in A if k in C]
    return dict(by=[sum(S.get(s, [0, 0, 0])) for s in seeds], parts=[sum(p[i] for p in S.values()) for i in range(3)], n=len(both),
                bal=sum(A[k].cl == 'balance' for k in both) - sum(C[k].cl == 'balance' for k in both), run=sum(rides.runaway(A[k]) for k in both) - sum(rides.runaway(C[k]) for k in both),
                moved=sum(A[k].fall != C[k].fall for k in both))


f = lambda r: f"{sum(r['by']):+6.1f} = falls {r['parts'][0]:+5.1f} turn {r['parts'][1]:+5.1f} speed {r['parts'][2]:+5.1f} | balance falls {r['bal']:+3} run-aways {r['run']:+3} | by sea {' '.join(f'{v:+5.1f}' for v in r['by'])}"
J = {j: read(j) for j in ('j1', 'j2', 'j3')}
floor = max(abs(sum(r['by'])) for r in J.values())
n = sum(x.cl == 'balance' for x in C.values())
print(f'{len(C)} rides; today: {n} balance falls, {sum(rides.runaway(x) for x in C.values())} run-aways')
for j, r in J.items():
    print(f'{j:13} {f(r)} | rides that ended at another step {r["moved"]} of {r["n"]}')
print(f'the floor: {floor:.1f}; a side counts from {2 * floor:.1f}, with its sign on {4 * len(seeds) / 5:.0f} of {len(seeds)} seas')
rows = []
for name in space.NAMES:
    for side in '+-':
        r = read(name + side)
        t = sum(r['by'])
        same = sum(v * t > 0 for v in r['by'])
        rows.append((t, name + side, r, abs(t) > 2 * floor and same >= 4 * len(seeds) / 5))
print('matters:', ', '.join(sorted({n[:-1] for t, n, r, m in rows if m})) or 'none')
for t, name, r, m in sorted(rows, key=lambda v: -v[0]):
    print(f"{'*' if m else ' '} {name:12} {f(r)}")
