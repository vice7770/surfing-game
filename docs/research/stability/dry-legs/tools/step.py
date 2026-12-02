"""3.8j: the bar is a step. On `dry`'s rides, every frame where the tail's air path shuts (tO 1 -> 0 between consecutive
standing frames): the change in the legs' water along the track (N) and in their wet share, by stance; and how often the
path flickers (shuts and opens again within 0.25 s).

usage: python3 -I step.py <arm dir> ... [GROUP=big|med]
"""
import math
import os
import statistics as st
import sys
from collections import defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rows import load_run, stance_of, standing  # noqa: E402

GROUP = os.environ.get('GROUP', 'big')
for arm in sys.argv[1:]:
    rides, labels, _ = load_run(arm, group=GROUP)
    jumps = defaultdict(list)
    wets = defaultdict(list)
    shuts = flicker = 0
    for key, frames in rides.items():
        s = [f for f in standing(frames) if 'tO' in f]
        for i in range(1, len(s)):
            a, b = s[i - 1], s[i]
            if not (a['tO'] == 1 and b['tO'] == 0 and 0 < b['tS'] - a['tS'] < 0.02):
                continue
            shuts += 1
            if any(x['tO'] == 1 for x in s[i:] if x['tS'] <= b['tS'] + 0.25):
                flicker += 1
            u = [b['vb'][0] - b['w'][0], b['vb'][2] - b['w'][2]]
            n = math.hypot(*u) or 1
            al = lambda F: (F[0] * u[0] + F[2] * u[1]) / n  # noqa: E731
            jumps[stance_of(key)].append(al(b['Fleg']) - al(a['Fleg']))
            wets[stance_of(key)].append((b['L5'][1] + b['L6'][1]) / 2 - (a['L5'][1] + a['L6'][1]) / 2)
    print(f'== {arm}: {shuts} shuts of the tail\'s path, {flicker} open again within 0.25 s')
    for stc in sorted(jumps):
        j = sorted(jumps[stc])
        w = wets[stc]
        print(f'  {stc:8s} {len(j):4d} shuts: the legs\' water changes by median {st.median(j):+6.1f} N (q10 {j[int(0.1 * len(j))]:+6.1f}, min {j[0]:+6.1f}); '
              f'their wet share by median {st.median(w):+.3f}; jumps beyond -50 N: {sum(1 for x in j if x < -50)}')
