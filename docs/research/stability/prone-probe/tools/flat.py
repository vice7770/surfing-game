"""3.9i reads 3 and A1: the prone board on still water (MODE=flat rows), lying, cruising and sprinting.

usage: python3 -I flat.py <flat.jsonl> [...]   per file: the medians over each segment's settled part (lying from 4 s, cruising
from 4 s into it, sprinting from 2 s into it), and the stroke means of the moments (means over the same span).
"""
import json
import statistics as st
import sys

KEYS = ['pit', 'cN', 'cT', 'vW', 'atk', 'xr', 'xk', 'Lz', 'Bz', 'L', 'B']
MEANS = ['mP', 'mB', 'mAm', 'mRad', 'mFr', 'mFin', 'rG', 'rWb', 'rWh', 'rIn', 'mTot', 'rCl', 'hFf', 'hy', 'hz']
for path in sys.argv[1:]:
    rows = [json.loads(l) for l in open(path)]
    c = rows[0]
    lie, cru = c['lie'], c['cruise']
    q = [r for r in rows if r['kind'] == 'q']
    spans = {'lie': [r for r in q if r['seg'] == 'lie' and r['t'] >= 4],
             'cruise': [r for r in q if r['seg'] == 'cruise' and r['t'] >= lie + 4],
             'sprint': [r for r in q if r['seg'] == 'sprint' and r['t'] >= lie + cru + 2]}
    print(f"## {path.split('/')[-1]} (shift {c.get('shift', 0)} m)")
    for name, rs in spans.items():
        md = ', '.join(f"{k} {st.median([r[k] for r in rs if r.get(k) is not None]):.3f}" for k in KEYS if any(r.get(k) is not None for r in rs))
        mn = ', '.join(f"{k} {st.mean([r[k] for r in rs if r.get(k) is not None]):.2f}" for k in MEANS if any(r.get(k) is not None for r in rs))
        print(f'  {name}: median {md}\n          mean {mn}')
