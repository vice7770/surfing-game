#!/usr/bin/env python3
"""3.6u: the board's slip over the aim's in the steer, per stance, from 3.6s's off rows (the brief's Q2: re-read and
reported, deciding nothing; the share stays 1/3). Written before any game run of this round.

    python3 -I ratio.py <3.6s off dir>   (`<scratch>/36s/scr/off`: 3.6s's slip probe, `beta` and `rSlip` in rad)

Per ride (Big seeds 1-3, `none|compress|crouch:left|right`), over tS [1.25, 2.0] with a lean asked: the mean of the
board's slip (`beta`) and of the aim's (`rSlip`, `reference.x[5]`), both in the model's sign and turned toward the steer
alike. Two samples: (i) rides with at least 30 such frames (3.6t's `steer.py` rule, 3.6s's builder's sample); (ii) every
ride with at least one (the coordinator's 3.6s review sample). The ratio: the median of the board's over the median of the
aim's; beside, the median of the per-ride ratios.
"""
import collections, json, os, statistics as st, sys

D = 180 / 3.141592653589793
STANCES = {'tall': ('none:left', 'none:right'), 'Compress': ('compress:left', 'compress:right'), 'Crouch': ('crouch:left', 'crouch:right')}
OF = {s: k for k, v in STANCES.items() for s in v}
rides = collections.defaultdict(list)
for seed in (1, 2, 3):
    for line in open(os.path.join(sys.argv[1], f'big_s{seed}.jsonl')):
        if not line.startswith('{"kind":"o"'): continue
        o = json.loads(line)
        if o['script'] in OF and 1.25 - 1e-9 <= o['tS'] <= 2.0 + 1e-9 and o.get('ask'):
            rides[(seed, o['wave'], o['script'])].append(o)
print('| stance | sample | rides | board slip, median (deg) | aim slip, median (deg) | ratio of the medians | median of per-ride ratios |')
print('| --- | --- | --- | --- | --- | --- | --- |')
for s in STANCES:
    for label, least in (('>= 30 frames', 30), ('every ride with a lean asked', 1)):
        b, a, rr = [], [], []
        for (seed, w, sc), rows in rides.items():
            if OF[sc] != s or len(rows) < least: continue
            sg = lambda o: 1 if o['ask'] > 0 else -1
            mb = st.mean(-o['beta'] * D * sg(o) for o in rows)
            ma = st.mean(-o['rSlip'] * D * sg(o) for o in rows)
            b.append(mb); a.append(ma)
            if abs(ma) > 1e-9: rr.append(mb / ma)
        print(f'| {s} | {label} | {len(b)} | {st.median(b):+.3f} | {st.median(a):+.3f} | {st.median(b) / st.median(a):.3f} | {st.median(rr):.3f} |')
