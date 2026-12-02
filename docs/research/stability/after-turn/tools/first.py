"""3.8h first pass on existing rows (read only): the turns up at the release REL, their fates and their speed after it.

usage: REL=3.0 python3 -I first.py <run dir> [<run dir> ...]
Per ride (tall, Compress, Crouch; left and right; s1 w9 kept but marked): the fate after the release (a balance fall within
1.5 s, a later balance fall, another cause, lasts), vS (the o row's forward speed through the water along the heading,
the lean cap's speed) and vW (the f row's horizontal |v - flow|, the planing latch's speed) at REL, +0.5, +1.0, +1.5, the
first tS after REL with vS < 4 and < 3, H (the heading change toward the steer since tS 1.0, the o row's hdg, world) at
REL and REL+0.5, the course change (the f row's crs) since 1.0 at the same times, the yaw rate toward the steer (the f
row's yaw, deg/s) mean over REL..REL+0.5, the roll toward the steer at REL, the stance depth (o.dep).
"""
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rows import load_run, side_of, stance_of, standing

REL = float(os.environ.get('REL', 3.0))


def wrap(a):
    return ((a + 180) % 360) - 180


def near(frames, t, tol=0.009):
    c = [fr for fr in frames if abs(fr['tS'] - t) <= tol]
    return min(c, key=lambda fr: abs(fr['tS'] - t)) if c else None


def per_ride(run):
    rides, labels, _ = load_run(run)
    out = []
    for key, frames in rides.items():
        st_ = stance_of(key)
        side = side_of(key)
        if side == 0 or st_ not in ('none', 'compress', 'crouch'):
            continue
        lab = labels.get(key)
        if not lab or not lab['stood']:
            continue
        if lab['fell'] and lab['fellAt'] <= REL:
            continue
        s = standing(frames)
        a = near(s, REL)
        h0 = near(s, 1.0)
        if a is None or h0 is None:
            continue
        bal = lab['fell'] and lab['cause'] == 'balance'
        fate = 'fall<1.5' if bal and lab['fellAt'] < REL + 1.5 else 'fall later' if bal else 'other' if lab['fell'] else 'lasts'
        row = {'key': key, 'stance': st_, 'side': side, 'fate': fate, 'fellAt': lab['fellAt'] if lab['fell'] else None, 'cause': lab.get('cause')}
        for dt in (0, 0.5, 1.0, 1.5):
            fr = near(s, REL + dt)
            row[f'vS{dt}'] = fr['vS'] if fr else None
            row[f'vW{dt}'] = fr['vW'] if fr else None
        row['t4'] = next((fr['tS'] for fr in s if fr['tS'] > REL and fr['vS'] < 4), None)
        row['t3'] = next((fr['tS'] for fr in s if fr['tS'] > REL and fr['vS'] < 3), None)
        row['tW4'] = next((fr['tS'] for fr in s if fr['tS'] > REL and fr['vW'] < 4), None)
        row['H'] = side * wrap(a['hdg'] - h0['hdg'])
        b = near(s, REL + 0.5)
        row['H05'] = side * wrap(b['hdg'] - h0['hdg']) if b else None
        row['C'] = side * wrap(a['crs'] - h0['crs'])
        row['C05'] = side * wrap(b['crs'] - h0['crs']) if b else None
        ys = [side * fr['yaw'] for fr in s if REL <= fr['tS'] <= REL + 0.5]
        row['yaw05'] = st.mean(ys) if ys else None
        row['roll'] = side * a['roll']
        row['dep'] = a.get('dep')
        row['hdgW'] = a['hdg']
        row['crsW'] = a['crs']
        out.append(row)
    return out


def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else float('nan')


if __name__ == '__main__':
    for run in sys.argv[1:]:
        rows = per_ride(run)
        print(f'== {os.path.basename(run)}  REL {REL}  ({len(rows)} turns up at the release)')
        for grp, f in (('tall', lambda r: r['stance'] == 'none'), ('deep', lambda r: r['stance'] != 'none'), ('all', lambda r: True)):
            sub = [r for r in rows if f(r)]
            for fate in ('fall<1.5', 'fall later', 'other', 'lasts'):
                xs = [r for r in sub if r['fate'] == fate]
                if not xs:
                    continue
                n4 = sum(1 for r in xs if r['t4'] is not None and (r['fellAt'] is None or r['t4'] < r['fellAt']))
                print(f'  {grp:4s} {fate:10s} n {len(xs):2d} | vS REL/+0.5/+1/+1.5 {med([r["vS0"] for r in xs]):5.2f} {med([r["vS0.5"] for r in xs]):5.2f} {med([r["vS1.0"] for r in xs]):5.2f} {med([r["vS1.5"] for r in xs]):5.2f}'
                      f' | vW REL {med([r["vW0"] for r in xs]):5.2f} | <4 before end {n4:2d} | H REL {med([r["H"] for r in xs]):6.1f} +0.5 {med([r["H05"] for r in xs]):6.1f}'
                      f' | course REL {med([r["C"] for r in xs]):6.1f} +0.5 {med([r["C05"] for r in xs]):6.1f} | yaw 0-0.5 {med([r["yaw05"] for r in xs]):6.1f} | roll {med([r["roll"] for r in xs]):5.1f}'
                      f' | hdg world {med([r["hdgW"] * r["side"] for r in xs]):6.1f}')
        if os.environ.get('LIST'):
            for r in sorted(rows, key=lambda r: (r['stance'], r['key'])):
                print('   ', r['key'], r['fate'], r['fellAt'], ' '.join(f'{k}={r[k]:.2f}' if isinstance(r[k], float) else f'{k}={r[k]}' for k in ('vS0', 'vS0.5', 'vS1.0', 'vS1.5', 't4', 't3', 'H', 'H05', 'C', 'C05', 'yaw05', 'roll', 'hdgW', 'crsW')))
