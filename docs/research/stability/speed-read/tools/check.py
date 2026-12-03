"""3.9a C4 (REGISTRATION.md §3): on N, the s row's vG and vW equal the f row's at the same frame (to the rounding), and C3's
closure on every variant (the budget's |R|/Mg and the per-step residual over all standing frames).

usage: python3 -I check.py
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import budget  # noqa: E402
from rows import load  # noqa: E402

for bench, variants in (('b1', ('N', 'N2', 'O', 'Ol')), ('m8', ('N', 'O', 'Ol'))):
    for var in variants:
        info = load(bench, var, f=(var in ('N', 'N2')))
        if info['f']:
            n = bad = 0
            worst = 0.0
            for k, frs in info['f'].items():
                s = {round(d['t'], 4): d for d in info['rides'].get(k, [])}
                for f in frs:
                    d = s.get(round(f['t'], 4))
                    if d is None:
                        continue
                    n += 1
                    g = max(abs(d['vG'] - f['vG']), abs(d['vW'] - f['vW']))
                    worst = max(worst, g)
                    if g > 6e-4:
                        bad += 1
            print(f'C4 {bench} {var}: {n} frames, {bad} beyond 6e-4 m/s (worst {worst:.2e})')
        R = []
        res = []
        for rows in info['rides'].values():
            for x in budget.steps(rows):
                R.append(x['R'])
                res.append(abs(x['h']['res']))
        R.sort()
        res.sort()
        if R:
            print(f'C3 {bench} {var}: {len(R)} steps, |R|/Mg median {R[len(R) // 2]:.4f} q90 {R[int(0.9 * len(R))]:.4f}; |res| per step median {res[len(res) // 2]:.5f} q90 {res[int(0.9 * len(res))]:.5f} m/s')
