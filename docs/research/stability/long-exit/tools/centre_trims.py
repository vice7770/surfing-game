"""3.8i amendment 1: E-centre's trim per ride, from a no-arm v2 run's rows (`idc`), by the registered rule and nothing else.

usage: [REL=3.0] python3 -I centre_trims.py <no-arm v2 run dir> <out json>

For every turn (tall, Compress, Crouch; left and right) up at REL: over its standing frames from REL to REL + 0.5 s, the mean
offset of the load point from the feet's middle o = mean(cpZ - fMid) (m, + toward the nose); the trim that centres it,
-o / (TRIM_PRESSURE 0.2 x fHalf), clamped to +-1; none if |o| <= 0.01 m. Writes {ride key: trim} and prints the spread.
"""
import json
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rows import load_run, side_of, stance_of, standing  # noqa: E402

REL = float(os.environ.get('REL', 3.0))
TRIM_PRESSURE = 0.2
rides, labels, _ = load_run(sys.argv[1])
out, rows = {}, []
for key, frames in sorted(rides.items()):
    if side_of(key) == 0 or stance_of(key) not in ('none', 'compress', 'crouch'):
        continue
    lab = labels.get(key)
    if not lab or not lab['stood'] or (lab['fell'] and lab['fellAt'] <= REL):
        continue
    s = [fr for fr in standing(frames) if REL - 1e-9 <= fr['tS'] <= REL + 0.5 + 1e-9 and fr.get('cpZ') is not None]
    if not s:
        continue
    o = sum(fr['cpZ'] - fr['fMid'] for fr in s) / len(s)
    half = sum(fr['fHalf'] for fr in s) / len(s)
    trim = 0.0 if abs(o) <= 0.01 else max(-1.0, min(1.0, -o / (TRIM_PRESSURE * half)))
    rows.append((key, o, half, trim))
    if trim != 0:
        out[key] = round(trim, 4)
json.dump(out, open(sys.argv[2], 'w'), indent=1, sort_keys=True)
for stc in ('compress', 'crouch', 'none'):
    xs = [r for r in rows if stance_of(r[0]) == stc]
    if not xs:
        continue
    print(f'{stc}: n {len(xs)}; offset cpZ - fMid median {st.median(r[1] for r in xs) * 100:+.1f} cm (q10 {sorted(r[1] for r in xs)[len(xs) // 10] * 100:+.1f}, '
          f'q90 {sorted(r[1] for r in xs)[(9 * len(xs)) // 10] * 100:+.1f}); fHalf {st.median(r[2] for r in xs):.3f} m; trims: none {sum(r[3] == 0 for r in xs)}, '
          f'at +-1 {sum(abs(r[3]) == 1 for r in xs)}, median {st.median(r[3] for r in xs):+.2f}')
print(f'{len(out)} rides with a trim written to {sys.argv[2]}')
