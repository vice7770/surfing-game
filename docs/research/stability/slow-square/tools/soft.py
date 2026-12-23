"""soft.py <runs> [arm=off]: how far the board tilts under the feet, by its speed through the water: where the feet press toward the low rail, cm, for each degree of the board's tilt from the water (4 to 20 deg), on the
frames where the board's roll hardly speeds up (under 60 deg/s2), 0.8 to 1.2 of the weight on the feet, every stance but Snap. Split by the wetted area and by how high the nose points: the rows have no depth of the deck.
Not registered; it answers what keeps the feet near the middle in the slow falls (M7)."""
import os, sys
from statistics import median
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import read as q
R = sys.argv[1]; arm = sys.argv[2] if len(sys.argv) > 2 else 'off'
P = []
for k, F in q.rows(f'{R}/{arm}').items():
    if q.stance(k) == 'snap': continue
    L = [r for r in F if 'b' in r and r['at']]
    for i in range(6, len(L) - 6):
        r = L[i]
        if abs(L[i + 6]['ro'] - 2 * r['ro'] + L[i - 6]['ro']) / .01 > 60 or not 4 <= abs(r['rl']) <= 20 or not .8 <= r['ld'] <= 1.2: continue
        P.append((r['vW'], (1 if r['rl'] > 0 else -1) * r['cp'] * 100 / abs(r['rl']), r['wa'], r['ns'], k, abs(r['rl'])))
B = ((3, 4), (4, 5), (5, 6), (6, 7), (7, 8), (8, 9), (9, 10), (10, 12))
print('| speed, m/s | frames, rides | cm a degree | wetted, m2 | nose up, deg |\n| --- | --- | --- | --- | --- |')
for a, b in B:
    L = [p for p in P if a <= p[0] < b]
    if len(L) > 49: print(f'| {a} to {b} | {len(L)}, {len({p[4] for p in L})} | {median(p[1] for p in L):.2f} | {median(p[2] for p in L):.2f} | {median(p[3] for p in L):.0f} |')
for n, c, cuts in (('nose up, deg', 3, ((-90, 5), (5, 10), (10, 15), (15, 25), (25, 90))), ('wetted, m2', 2, ((0, .2), (.2, .3), (.3, .4), (.4, 9)))):
    print(f'\ncm a degree by {n} (frames, rides)\n| speed | ' + ' | '.join(f'{a} to {b}' for a, b in cuts) + ' |\n|' + ' --- |' * (len(cuts) + 1))
    for a, b in B:
        c_ = []
        for x, y in cuts:
            L = [p for p in P if a <= p[0] < b and x <= p[c] < y]; c_.append(f'{median(p[1] for p in L):.2f} ({len(L)}, {len({p[4] for p in L})})' if len(L) >= 30 else '-')
        print(f'| {a} to {b} | ' + ' | '.join(c_) + ' |')
