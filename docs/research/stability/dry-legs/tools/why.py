"""3.8j: where an arm leaves a standing leg wet, and why (the legs' columns L5, L6 of dry-probe's `b` row).

usage: REL=3.0 python3 -I why.py <arm dir> [GROUP=big|med]

For every standing frame and each leg whose sphere the surface line wets (L[0] > 0.05), the reason it is still wet (L[1] > 0.05)
or dry, in this order:
  dry          L[1] <= 0.05 (the hollow keeps it dry)
  shut         the hollow is shut (hO 0): no rail under, the rider not upright, or tail first
  outboard     the hollow is open but the leg is not over the deck (L[4] 0 with hO 1): past a rail or an end
  no vent      the leg's station has no air path (its bit in hM is 0): both rails under with the tail's path shut (dry) or
               always with both rails under (on)
  sealed       vented, the hollow's share at the leg 1 (the seal clock, or the 1.5 cut at the leg's depth)
  closing      vented, the share between 0.05 and 1 (the seal clock's ramp)
  below deck   over the deck, and the wet part lies below the deck plane: the surface under the deck plane there (L[2]
               null), or vented and open (share < 0.05) with the sphere reaching below the plane (that part stays wet)
Pooled by phase (turn, w05, slow, plane as arms.py) and stance; the share of the wet-by-the-line leg frames in each class.
"""
import os
import sys
from collections import Counter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arms import phase_frames  # noqa: E402
from rows import load_run, side_of, stance_of  # noqa: E402

GROUP = os.environ.get('GROUP', 'big')
LENGTH = 1.778
STATIONS = 12


def reason(fr, leg):
    L = fr[leg]
    if L[0] is None or L[0] <= 0.05:
        return None
    if L[1] <= 0.05:
        return 'dry'
    if not fr.get('hO'):
        return 'shut'
    if not L[4]:
        return 'outboard'
    if L[2] is None:
        return 'below deck'
    station = min(STATIONS - 1, max(0, int((L[3] + LENGTH / 2) // (LENGTH / STATIONS))))
    if not (fr['hM'] >> station) & 1:
        return 'no vent'
    if L[2] >= 0.999:
        return 'sealed'
    if L[2] > 0.05:
        return 'closing'
    return 'below deck'


def main(arm):
    rides, labels, _ = load_run(arm, group=GROUP)
    classes = ['dry', 'shut', 'outboard', 'no vent', 'sealed', 'closing', 'below deck']
    print(f'== {arm}: legs wet by the surface line (L[0] > 0.05), and what the hollow does with them')
    for stc in ('none', 'compress', 'crouch', 'hisway', 'all'):
        for ph in ('turn', 'w05', 'slow', 'plane'):
            c = Counter()
            for key, frames in rides.items():
                if key.endswith(':twin') or (stc != 'all' and stance_of(key) != stc):
                    continue
                if ph in ('turn', 'w05') and (GROUP != 'big' or side_of(key) == 0):
                    continue
                lab = labels.get(key)
                if not lab or not lab.get('stood'):
                    continue
                for fr in phase_frames(frames, lab, ph):
                    for leg in ('L5', 'L6'):
                        r = reason(fr, leg)
                        if r:
                            c[r] += 1
            n = sum(c.values())
            if n:
                print(f'  {stc:8s} {ph:5s}: {n:6d} leg-frames wet by the line | ' + ' '.join(f'{k} {c[k] / n:.2f}' for k in classes))


if __name__ == '__main__':
    main(sys.argv[1])
