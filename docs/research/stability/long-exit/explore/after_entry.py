"""3.8i: what the slow-end falls do after the 4 m/s entry, per arm: for the reference's slow-end rides (Compress and Crouch)
that enter below 4 m/s nearly upright (|bank| < 10 deg at the entry), the time from the entry to the fall, vS at the fall's
last standing frame, the ankle at its bound on those frames, and roll - bank on the last frame (the pair capsizing together).

usage: python3 -I after_entry.py <reference run dir> <arm run dir>=<label> ...
"""
import os
import statistics as st
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
from rows import load_run, standing, side_of, stance_of  # noqa: E402

REL = 3.0
ref_dir = sys.argv[1]
rr, rl, _ = load_run(ref_dir)
S_ref = []
for k, fr in rr.items():
    lab = rl.get(k)
    if stance_of(k) in ('compress', 'crouch') and side_of(k) != 0 and lab and lab['stood'] and lab['fell'] and lab['cause'] == 'balance' and lab['fellAt'] > REL:
        s = standing(fr)
        if any(f['tS'] > REL and f['vS'] < 4 for f in s):
            S_ref.append(k)
for arg in [f'{ref_dir}=bl'] + sys.argv[2:]:
    run, _, name = arg.partition('=')
    rides, labels, _ = load_run(run)
    rows = []
    for k in sorted(S_ref):
        lab = labels.get(k)
        if not lab or not lab['stood'] or k not in rides:
            continue
        s = standing(rides[k])
        fell = lab['fellAt'] if lab['fell'] else None
        e = next((f for f in s if f['tS'] > REL and f['vS'] < 4 and (fell is None or f['tS'] < fell)), None)
        if e is None or abs(e['bank']) >= 10:
            continue
        after = [f for f in s if f['tS'] >= e['tS']]
        last = after[-1]
        rows.append((k, e['tS'], abs(e['bank']), (fell - e['tS']) if fell else None, last['vS'], sum(f.get('aSat', 0) for f in after) / len(after), abs(last['roll'] - last['bank']),
                     lab['cause'] if lab['fell'] else 'lasts'))
    print(f'== {name}: the reference\'s deep slow-end rides entering below 4 m/s at |bank| < 10 deg: {len(rows)}')
    for r in rows:
        print(f'   {r[0]:28s} entry {r[1]:.2f} at {r[2]:4.1f} deg; {"falls %.2f s later" % r[3] if r[3] is not None else "lasts"} ({r[7]}); vS on the last standing frame {r[4]:.2f}; ankle at its bound {r[5]:.2f}; |roll - bank| at the end {r[6]:.1f} deg')
