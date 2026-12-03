"""3.8o: the reversal's falls against the release's on the same waves (README §3.4): for each reversal ride that stood up
at t_rev, its fate and its 3.8l release-only ride's (`:left`/`:right`, same wave and arm): lasting, or a balance fall (time),
or another cause. Counts by stance, both sides pooled.

usage: python3 -I fates.py <this round's variant folder> <3.8l variant folder> <TURN_FOR>
"""
import collections
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import reverse as R  # noqa: E402
from ride import load  # noqa: E402

mine, ref, turn_for = sys.argv[1], sys.argv[2], float(sys.argv[3])
rev = {k: R.per_ride(r, turn_for) for k, r in R.rides_of(mine, 'big', (1, 2, 3)).items() if r.label and r.label.get('stood')}
rel = {k: r.label for k, r in load(ref, 'big', (1, 2, 3), keep=lambda s: s.endswith((':left', ':right'))).items() if r.label}


def fate(lab):
    if lab.get('lasts'):
        return 'lasts'
    if lab.get('fell'):
        return 'balance' if lab['cause'] == 'balance' else 'other'
    return 'cut'


for st_key, st_name in R.STANCES[:3]:
    c = collections.Counter()
    sooner = []
    for k, x in rev.items():
        if x['stance'] != st_key or x['t_rev'] is None:
            continue
        twin = k.replace(':revR', ':right') if x['s1'] == -1 else k.replace(':rev', ':left')
        b = rel.get(twin)
        if b is None:
            continue
        c[(fate(b), fate(x['label']))] += 1
        if x['label'].get('fell') and b.get('fell') and x['label']['cause'] == b['cause'] == 'balance':
            sooner.append(round(x['label']['fellAt'] - b['fellAt'], 3))
    print(f'{st_name}: (release fate, reversal fate) counts: ' + ', '.join(f'{a}->{b} {n}' for (a, b), n in sorted(c.items())))
    print(f'   both balance falls: reversal − release fall time {sorted(sooner)}')
