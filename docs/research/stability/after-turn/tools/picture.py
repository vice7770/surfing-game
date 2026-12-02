"""3.8h B: the balance's picture against the rows, below 4 m/s against 6-9 m/s on the same rides.

usage: REL=3.0 python3 -I picture.py <run dir>

From the b row's read of each tick: kP (the predicted state now: roll, bank, deg, the rider's signs) and kR, kB (the
balance's own loop run forward from it, 3.8g's `ahead`, with the tick's lean and twist asked held) at 6, 9, 12, 15 ticks
(0.10, 0.15, 0.20, 0.25 s). The row that matches the tick's "now" is the offset (-1, 0, +1 rows) with the least median
|kP roll - o.roll| on the turns at tS 1.0-REL with vS >= 6 (registered); the forward run at h ticks is compared with the
row at that offset + h. Errors: model - row, deg. Persistence (the row now as the guess for the row at +h) beside it, and
the skill 1 - |model error| / |persistence error| (medians; added beside the registered ratio).
Bands: "slow" vS < 4 after REL, standing, before the fall; "speed" 6 <= vS <= 9 on the same ride. Paired: rides with at
least 10 frames in each band.
"""
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rows import load_run, side_of, stance_of, standing  # noqa: E402

REL = float(os.environ.get('REL', 3.0))
H = [6, 9, 12, 15]


def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else float('nan')


def main(run):
    rides, labels, _ = load_run(run)
    data = {}
    for key, frames in rides.items():
        stc = stance_of(key)
        if stc not in ('none', 'compress', 'crouch'):
            continue
        lab = labels.get(key)
        if not lab or not lab['stood']:
            continue
        s = [fr for fr in standing(frames) if 'kP' in fr]
        if len(s) < 30:
            continue
        data[key] = (s, lab)
    # The alignment, at speed, before the release, on the turns.
    best = None
    for off in (-1, 0, 1):
        errs = []
        for key, (s, lab) in data.items():
            if side_of(key) == 0:
                continue
            for i, fr in enumerate(s):
                if not (1.0 <= fr['tS'] <= REL and fr['vS'] >= 6):
                    continue
                j = i + off
                if 0 <= j < len(s) and abs(s[j]['tS'] - fr['tS'] - off / 60) < 0.005:
                    errs.append(abs(fr['kP'][0] - s[j]['roll']))
        m = med(errs)
        print(f'  alignment: offset {off:+d} row: median |predicted roll - roll| {m:.3f} deg (n {len(errs)})')
        if best is None or m < best[1]:
            best = (off, m)
    off = best[0]
    print(f'  chosen offset {off:+d}')
    paired = []
    pool = {'slow': {h: [] for h in [0] + H}, 'speed': {h: [] for h in [0] + H}}
    for key, (s, lab) in data.items():
        fell = lab['fellAt'] if lab['fell'] else 99
        per = {'slow': {h: [] for h in [0] + H}, 'speed': {h: [] for h in [0] + H}}
        for i, fr in enumerate(s):
            band = 'slow' if (fr['tS'] > REL and fr['vS'] < 4 and fr['tS'] < fell) else 'speed' if 6 <= fr['vS'] <= 9 else None
            if band is None:
                continue
            j0 = i + off
            for h in [0] + H:
                j = j0 + h
                if j < 0 or j >= len(s) or abs(s[j]['tS'] - fr['tS'] - (off + h) / 60) > 0.005:
                    continue
                if h == 0:
                    er, eb, pr = fr['kP'][0] - s[j]['roll'], fr['kP'][1] - s[j]['bank'], None
                else:
                    k = H.index(h)
                    er = fr['kR'][k] - s[j]['roll']
                    eb = fr['kB'][k] - s[j]['bank']
                    pr = s[j0]['roll'] - s[j]['roll'] if 0 <= j0 < len(s) else None
                # The error toward the side the board is rolled to at the compared row (+ the model rolls further).
                sg = 1 if s[j]['roll'] >= 0 else -1
                per[band][h].append((er, eb, pr, sg * er))
                pool[band][h].append((er, eb, pr, sg * er))
        if len(per['slow'][15]) >= 10 and len(per['speed'][15]) >= 10:
            paired.append((key, {b: {h: med([abs(x[0]) for x in per[b][h]]) for h in [0] + H} for b in per},
                           {b: {h: med([abs(x[2]) for x in per[b][h] if x[2] is not None]) for h in H} for b in per}))
    print('  pooled (all frames in the band), median |error| roll / bank, and persistence |error| roll, deg:')
    for b in ('speed', 'slow'):
        line = ' '.join(f'h{h:2d}: {med([abs(x[0]) for x in pool[b][h]]):5.2f}/{med([abs(x[1]) for x in pool[b][h]]):5.2f}'
                        + (f' (pers {med([abs(x[2]) for x in pool[b][h] if x[2] is not None]):5.2f})' if h else '') for h in [0] + H)
        print(f'    {b:5s} (n at h15 {len(pool[b][15])}): {line}')
    print('  pooled signed bias (model - row), roll / bank, deg; and the roll error toward the side the board is rolled to:')
    for b in ('speed', 'slow'):
        print(f'    {b:5s}: ' + ' '.join(f'h{h:2d}: {med([x[0] for x in pool[b][h]]):+5.2f}/{med([x[1] for x in pool[b][h]]):+5.2f} (toward {med([x[3] for x in pool[b][h]]):+5.2f})' for h in [0] + H))
    print(f'  paired rides (>= 10 frames in each band): {len(paired)}')
    for h in [0] + H:
        ratios = [p[1]['slow'][h] / p[1]['speed'][h] for p in paired if p[1]['speed'][h] > 1e-6]
        n2 = sum(1 for r in ratios if r >= 2)
        line = f'    h{h:2d}: slow/speed ratio of the median |roll error| per ride: median {med(ratios):5.2f}, >= 2 on {n2} of {len(ratios)}'
        if h:
            sk_s = [1 - p[1]['slow'][h] / p[2]['slow'][h] for p in paired if p[2]['slow'][h] > 1e-6]
            sk_f = [1 - p[1]['speed'][h] / p[2]['speed'][h] for p in paired if p[2]['speed'][h] > 1e-6]
            line += f' | skill against persistence: speed {med(sk_f):+5.2f}, slow {med(sk_s):+5.2f}'
        print(line)


if __name__ == '__main__':
    for run in sys.argv[1:]:
        print(f'== {os.path.basename(run)} REL {REL}')
        main(run)
