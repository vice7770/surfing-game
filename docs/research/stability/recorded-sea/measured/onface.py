"""onface.py <label=root/arm>... : of the short turns (T1), where the board is 4 s after the stand: rides that get that far, on water of 3 deg or more, and how many of each last 8 s; only starts both arms have."""
import json, os, sys, glob
def load(p):
    R, E = {}, {}
    for f in sorted(glob.glob(f'{p}/T1/big_s*.jsonl')):
        s = os.path.basename(f)
        for l in open(f):
            if '"ride"' not in l[:20] and 'fellAfterStand' not in l: continue
            d = json.loads(l); k = (s, d['wave'], d['script'])
            if d['kind'] == 'ride' and 'sl' in d: R[k] = d
            elif 'fellAfterStand' in d: E[k] = d['fellAfterStand']
    return R, E
args = [a.split('=', 1) for a in sys.argv[1:]]; groups = {}
for lab, p in args: groups.setdefault(lab, []).append(load(p))
labs = list(groups); n = len(groups[labs[0]]); tot = {l: [0] * 6 for l in labs}
for i in range(n):
    keys = set.intersection(*[set(groups[l][i][0]) for l in labs])
    for l in labs:
        R, E = groups[l][i]
        for k in keys:
            d = R[k]; t = tot[l]; t[0] += 1; last = len(d['sl']) >= 480 or (E.get(k) or 99) >= 8
            if len(d['sl']) <= 240: continue
            t[1] += 1; on = d['sl'][240] >= 3; t[2] += on; t[3] += on and last; t[4] += (not on) and last; t[5] += d['v'][240]
for l in labs:
    t = tot[l]; print(f"{l:6s} {t[0]} turns, {t[1]} up after 4 s, {t[2]} of them on 3 deg or more ({t[3]} last 8 s), {t[1]-t[2]} under it ({t[4]} last); {t[5]/max(1,t[1]):.1f} m/s then")
