"""The felt-lean round: what became of each run-away of the control in every arm, and each arm's new ones. Decides nothing.

usage: FL1=<session scratch>/fl1 python3 tools/runs.py <seeds: 1 | 1-5> [arm ...]
A cell: the arm's class at 8 s and its fall's time (s after the stand); `*` the arm's ride is itself a run-away by line 1's count.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rides import fall_class, load, run_away

a, _, b = sys.argv[1].partition('-')
SEEDS = list(range(int(a), int(b or a) + 1))
ARMS = sys.argv[2:] or ['F1', 'F2', 'P', 'E', 'P0']
R = {arm: {d: load(arm, d, SEEDS) for d in ('T2', 'C')} for arm in ['on'] + ARMS}


def counted(r):
    got = run_away(r)
    return got is not None and got[2] >= 8


def cell(r):
    return f'{fall_class(r)} {"-" if r.fell is None else format(r.fell, ".2f")}{"*" if counted(r) else ""}'


print('| drive | seed, wave | crossing, s | speed there, m/s | the control | ' + ' | '.join(ARMS) + ' |')
print('| --- | --- | --- | --- | --- |' + ' --- |' * len(ARMS))
for d in ('T2', 'C'):
    for key in sorted(R['on'][d], key=lambda k: (k[1], k[0], k[2])):
        rides = [R[arm][d].get(key) for arm in ['on'] + ARMS]
        if not any(r is not None and counted(r) for r in rides):
            continue
        side, z, v = run_away(rides[0]) if counted(rides[0]) else (0, None, None)
        print(f'| {d} {key[1]} | {key[0]}, {key[2]} | ' + (f'{z / 60:.2f} | {v:.1f}' if z is not None else 'new | ') + ' | ' + ' | '.join(cell(r) if r is not None else '?' for r in rides) + ' |')
