"""3.8h B and the counterexamples: every ride that goes below 4 m/s after the release while standing (any script: tall,
Compress, Crouch; left, right, straight), by the lean it enters the slow speed with.

usage: [LEFT=1.0] python3 -I entry.py <run dir>:<REL>:<HOLD> [...]   (LEFT: keep entries with at least that much hold left)

Per ride, at the first standing frame after REL with vS < 4 m/s ("the entry"): |bank| (the body's lean from the world's
vertical, deg), the bank past the lean the board's turn holds there (|bank| - the coordinated lean atan(vW r / g) toward
the bank's side, deg), |roll|, the yaw rate toward the bank's side (deg/s), the lean asked (deg). Then: the time standing
below 4 m/s (to the fall or the ride's end), and the fate: a balance fall (the report's cause) with the speed still below
4 m/s, a fall of another cause, or no fall (the ride's end or back above 4 m/s). Binned by |bank| at the entry.
"""
import math
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rows import load_run, stance_of, standing  # noqa: E402


def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else float('nan')


def rows_of(run, rel):
    rides, labels, _ = load_run(run)
    out = []
    for key, frames in rides.items():
        if stance_of(key) not in ('none', 'compress', 'crouch'):
            continue
        lab = labels.get(key)
        if not lab or not lab['stood']:
            continue
        s = standing(frames)
        fell = lab['fellAt'] if lab['fell'] else None
        i = next((j for j, fr in enumerate(s) if fr['tS'] > rel and fr['vS'] < 4 and (fell is None or fr['tS'] < fell)), None)
        if i is None:
            continue
        e = s[i]
        sgn = 1 if e['bank'] >= 0 else -1
        coord = math.degrees(math.atan(e['vW'] * math.radians(e['yaw']) / 9.81))
        # The time below 4 m/s from the entry: to the fall, or to the first frame back at 4 m/s or more, or the last frame.
        back = next((fr['tS'] for fr in s[i:] if fr['vS'] >= 4), None)
        end = s[-1]['tS']
        stop = min(x for x in (fell, back, end) if x is not None)
        bal = lab['fell'] and lab['cause'] == 'balance'
        if fell is not None and (back is None or fell <= back + 1e-9):
            fate = 'balance fall' if bal else f'{lab["cause"]} fall'
        else:
            fate = 'up (speed back)' if back is not None else 'up (ride end)'
        out.append({'key': key, 'stance': stance_of(key), 'bank': abs(e['bank']), 'past': abs(e['bank']) - sgn * coord, 'roll': abs(e['roll']),
                    'yaw': sgn * e['yaw'], 'ask': abs(e['ask']), 'below': stop - e['tS'], 'fate': fate, 'tE': e['tS']})
    return out


if __name__ == '__main__':
    for arg in sys.argv[1:]:
        run, rel, hold = arg.rsplit(':', 2)
        rows = rows_of(run, float(rel))
        # Entries with at least LEFT s of the hold still to come (so a ride's end does not stand for "stays up").
        left = float(os.environ.get('LEFT', 0))
        rows = [r for r in rows if r['tE'] <= float(hold) - left + 1e-9]
        print(f'== {os.path.basename(run)} REL {rel}: {len(rows)} rides go below 4 m/s after the release while standing, with at least {left:.1f} s of the {hold} s hold left')
        for lo, hi in ((0, 5), (5, 10), (10, 20), (20, 90)):
            xs = [r for r in rows if lo <= r['bank'] < hi]
            if not xs:
                continue
            fates = {}
            for r in xs:
                fates[r['fate']] = fates.get(r['fate'], 0) + 1
            print(f'  |bank| at the entry [{lo:2d},{hi:2d}) deg: n {len(xs):2d} | {fates} | bank past the turn\'s lean {med([r["past"] for r in xs]):+5.1f} |'
                  f' |roll| {med([r["roll"] for r in xs]):4.1f} | yaw toward the bank {med([r["yaw"] for r in xs]):+6.1f} deg/s | time below 4 {med([r["below"] for r in xs]):.2f} s'
                  f' | tall {sum(r["stance"] == "none" for r in xs)}, deep {sum(r["stance"] != "none" for r in xs)}')
        if os.environ.get('LIST'):
            for r in sorted(rows, key=lambda r: r['bank']):
                print(f"   {r['key']:30s} entry {r['tE']:.2f} |bank| {r['bank']:5.1f} past {r['past']:+6.1f} |roll| {r['roll']:5.1f} yaw {r['yaw']:+6.1f} ask {r['ask']:4.1f} below {r['below']:.2f} s {r['fate']}")
