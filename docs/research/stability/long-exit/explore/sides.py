"""3.8i: the signed bank toward the steer at the 4 m/s entry (the turns up at the release that go below vS 4 m/s after it),
and the side the balance falls after the release go over to (the last standing frame's bank toward the steer: in or out).

usage: python3 -I sides.py <run dir>=<label> ...
"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
from rows import load_run, standing, side_of, stance_of  # noqa: E402

REL = 3.0
for arg in sys.argv[1:]:
    run, _, name = arg.partition('=')
    rides, labels, _ = load_run(run)
    for stc in ('compress', 'crouch', 'none'):
        vals, sides = [], []
        for k, fr in rides.items():
            if stance_of(k) != stc or side_of(k) == 0:
                continue
            lab = labels.get(k)
            if not lab or not lab['stood'] or (lab['fell'] and lab['fellAt'] <= REL):
                continue
            s = standing(fr)
            side = side_of(k)
            fell = lab['fellAt'] if lab['fell'] else None
            e = next((f for f in s if f['tS'] > REL and f['vS'] < 4 and (fell is None or f['tS'] < fell)), None)
            if e:
                vals.append(side * e['bank'])
            if lab['fell'] and lab['cause'] == 'balance' and fell > REL and s:
                sides.append('in' if side * s[-1]['bank'] > 0 else 'out')
        print(f'{name or os.path.basename(run):8s} {stc:8s}: the bank toward the steer at the 4 m/s entry {sorted(round(v, 1) for v in vals)};'
              f' balance falls after REL toward the turn\'s inside {sides.count("in")}, outside {sides.count("out")}')
