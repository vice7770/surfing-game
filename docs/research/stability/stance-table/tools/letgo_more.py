"""The let-go test, readings added after the result and not registered (LET-GO.md §8, amendment 1): the falls by speed, the bar pair by pair.
usage: python3 -I letgo_more.py <runs root> <seeds, comma-separated> <cache>"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import at, load, lowbar, med  # noqa: E402

A = load(sys.argv[1], ['L'], [int(x) for x in sys.argv[2].split(',')], sys.argv[3])
P = {k[2:]: {a: A.get(('L', a, *k[2:])) for a in ('r2', 'l2', 'tall', 'crouch')} for k in A if k[1] == 'r2' and k[2] in ('left', 'right')}
P = {k: q for k, q in P.items() if all(r is not None and r['P'] is not None for r in q.values())}
print(f'{len(P)} waves and sides with all four arms up at the press')
print('Falls by P + 2 s, by the speed through the water of `r2` as the stick centres (P + 1.0 s)')
v = {k: (at(q['r2'], q['r2']['P'] + 1.0) or {}).get('vW') for k, q in P.items()}
for lab, f in (('`r2` already down', lambda x: x is None), ('under 9', lambda x: x is not None and x < 9), ('9 to 11', lambda x: x is not None and 9 <= x < 11), ('11 or more', lambda x: x is not None and x >= 11)):
    ks = [k for k in P if f(v[k])]
    print(f'  {lab} m/s: {len(ks)} ({len({k[1:] for k in ks})} waves) | ' + ' | '.join(f"{a} {sum(P[k][a]['fa'] is not None and P[k][a]['fa'] <= P[k][a]['P'] + 2 for k in ks)}" for a in ('r2', 'l2', 'tall', 'crouch')))
print('The lowest bar, P to P + 1.5 s, against `r2` on the same wave and side (both up there)')
for a in ('l2', 'tall', 'crouch'):
    d = [(lowbar(q[a])[0], lowbar(q['r2'])[0]) for q in P.values() if lowbar(q[a]) and lowbar(q['r2'])]
    print(f'  {a}: {len(d)} pairs, {med([x for x, _ in d]):.2f} / {med([y for _, y in d]):.2f}, paired {med([x - y for x, y in d]):+.2f}; lower by more than 0.10 on {sum(y - x > 0.10 for x, y in d)}; under 0.3 (red) on {sum(x < 0.3 for x, _ in d)}, `r2` on {sum(y < 0.3 for _, y in d)}')
n, k, lo, hi = 42, 1, 0.0, 1.0
for _ in range(60):
    m = (lo + hi) / 2
    lo, hi = (m, hi) if (1 - m) ** n + n * m * (1 - m) ** (n - 1) > 0.025 else (lo, m)
print(f'1 fall in 42: the exact 95 % interval reaches {100 * hi:.0f} %')
