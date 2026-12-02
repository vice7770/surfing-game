"""3.8i amendment 1: the fore-aft load point by window, on a v2 run (cpZ - fMid, m, + toward the nose; the front share),
each ride's mean over the window, frames within 0.25 s of a fall left out; medians over the turns (left, right) that stood.

usage: python3 -I load.py <v2 run dir>
"""
import os
import statistics as st
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
from rows import load_run, standing, side_of, stance_of  # noqa: E402

rides, labels, _ = load_run(sys.argv[1])
for stc in ('compress', 'crouch', 'none'):
    for w0, w1, name in ((0.5, 1.0, 'before the turn 0.5-1.0'), (2.5, 3.0, 'the turn 2.5-3.0'), (3.0, 3.5, 'REL-REL+0.5'), (3.5, 4.0, 'REL+0.5-1.0')):
        off, fs, ct = [], [], []
        for k, fr in rides.items():
            if stance_of(k) != stc or side_of(k) == 0:
                continue
            lab = labels.get(k)
            if not lab or not lab['stood']:
                continue
            s = [f for f in standing(fr) if w0 <= f['tS'] <= w1 and f.get('cpZ') is not None]
            if lab['fell']:
                s = [f for f in s if f['tS'] < lab['fellAt'] - 0.25]
            if not s:
                continue
            off.append(st.mean(f['cpZ'] - f['fMid'] for f in s))
            fs.append(st.mean(f['fSh'] for f in s))
            ct.append(st.mean(f['cpT'] for f in s))
        if off:
            print(f'{stc:9s} {name:24s} n {len(off):2d}: cpZ - fMid median {st.median(off) * 100:+.1f} cm, front share {st.median(fs):.3f}, trim target {st.median(ct) * 100:+.1f} cm')
