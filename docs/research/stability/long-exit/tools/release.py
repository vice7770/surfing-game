"""3.8i (3.8h's release.py, unchanged but this line; it loads with this folder's rows.py): 3.8h A/C: the half second after the release, on the turns up at REL: does the board run on, and whose doing is it?

usage: REL=3.0 python3 -I release.py <run dir>

Every 0.1 s from REL to REL + 0.8, toward the steer (side x value; o rows, world heading): the lean asked (ask), the
reference's bank (rBank), the body's bank, the board's roll, the yaw rate (the f row's, deg/s), the heading gained since
REL, the speed vS, the ankle's sent command (uA, rad, the model's sign turned to the rider's and toward the steer: -side x
uA), the body ahead of the reference (bank - rBank). Groups: slowing (vS < 4 after REL before the fall) against keeping
(vS >= 6 to REL + 1.5), deep and tall.
"""
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rows import load_run, side_of, stance_of, standing  # noqa: E402

REL = float(os.environ.get('REL', 3.0))


def near(s, t, tol=0.009):
    c = [fr for fr in s if abs(fr['tS'] - t) <= tol]
    return min(c, key=lambda fr: abs(fr['tS'] - t)) if c else None


def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else float('nan')


def main(run):
    rides, labels, _ = load_run(run)
    groups = {}
    for key, frames in rides.items():
        stc, side = stance_of(key), side_of(key)
        if side == 0 or stc not in ('none', 'compress', 'crouch'):
            continue
        lab = labels.get(key)
        if not lab or not lab['stood'] or (lab['fell'] and lab['fellAt'] <= REL):
            continue
        s = standing(frames)
        a = near(s, REL)
        if a is None:
            continue
        fell = lab['fellAt'] if lab['fell'] else 99
        slowing = any(fr['tS'] > REL and fr['vS'] < 4 for fr in s if fr['tS'] < fell)
        keeping = all(fr['vS'] >= 6 for fr in s if REL <= fr['tS'] <= REL + 1.5)
        g = ('slowing' if slowing else 'keeping' if keeping else 'neither') + (' tall' if stc == 'none' else ' deep')
        series = []
        for k in range(9):
            fr = near(s, REL + 0.1 * k)
            if fr is None:
                series.append(None)
                continue
            dh = ((fr['hdg'] - a['hdg'] + 180) % 360) - 180
            series.append({'ask': side * fr['ask'], 'rBank': side * fr['rBank'], 'bank': side * fr['bank'], 'roll': side * fr['roll'], 'yaw': side * fr['yaw'],
                           'dh': side * dh, 'vS': fr['vS'], 'uA': -side * fr['uA'], 'ahead': side * (fr['bank'] - fr['rBank'])})
        groups.setdefault(g, []).append(series)
    for g in sorted(groups):
        ss = groups[g]
        print(f'  {g}: n {len(ss)}')
        print('     dt   ask  rBank   bank   roll    yaw  dHdg    vS     uA  bank-rBank')
        for k in range(9):
            xs = [s_[k] for s_ in ss if s_[k] is not None]
            if not xs:
                continue
            print(f'    {0.1 * k:3.1f} {med([x["ask"] for x in xs]):5.1f} {med([x["rBank"] for x in xs]):6.1f} {med([x["bank"] for x in xs]):6.1f} {med([x["roll"] for x in xs]):6.1f}'
                  f' {med([x["yaw"] for x in xs]):6.1f} {med([x["dh"] for x in xs]):5.1f} {med([x["vS"] for x in xs]):5.2f} {med([x["uA"] for x in xs]):+6.3f} {med([x["ahead"] for x in xs]):+6.1f}  (n {len(xs)})')


if __name__ == '__main__':
    for run in sys.argv[1:]:
        print(f'== {os.path.basename(run)} REL {REL}')
        main(run)
