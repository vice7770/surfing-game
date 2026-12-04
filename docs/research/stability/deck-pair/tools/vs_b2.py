"""3.9c (REGISTRATION.md §4, b2 descriptive): the speed through the water along the heading (`o.vS`) at tS 1-6 on b2's
Compress turns, medians over rides up (km/h) and paired arm - A0 (m/s).

usage: GROUP=big REL=3.0 python3 -I vs_b2.py <b2 read dir>
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bench as B  # noqa: E402

d = sys.argv[1]
data = {a: B.load(f'{d}/{a}') for a in ('A0', 'D', 'DH')}
keys = sorted(k for k in data['A0'][1] if B.stance_of(k) == 'compress' and B.side(k))
for a in ('A0', 'D', 'DH'):
    o = data[a][1]
    cells = []
    for t in (1, 2, 3, 4, 5, 6):
        xs = [B.at(o, k, t, 'vS') for k in keys]
        xs = [x for x in xs if x is not None]
        c = f'{B.med(xs) * 3.6:.1f} ({len(xs)})' if xs else '-'
        if a != 'A0':
            dd = [B.at(o, k, t, 'vS') - B.at(data['A0'][1], k, t, 'vS') for k in keys if B.at(o, k, t, 'vS') is not None and B.at(data['A0'][1], k, t, 'vS') is not None]
            if dd:
                c += f'; {B.med(dd):+.2f} ({len(dd)}, {sum(x > 0 for x in dd)} up)'
        cells.append(c)
    print(f'| {a} | ' + ' | '.join(cells) + ' |')
