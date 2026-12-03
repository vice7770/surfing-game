"""3.8z, the coordinator's ruling (amendment A, item 3): where the registered gate opens. On the base's rows (the gate is read
from them: tS >= 1.0, the stick past 0.05, the rail toward it past 25 deg), per stance: the steered rides that stood, the
greatest rail toward the stick while it is held (median, quartiles), the rides whose rail passes 25 deg while it is held,
when (tS of the first such frame) and at what speed (`o.vS`), and how many of those passed it within 0.5 s of a fall (any
cause) or on a ride that falls by balance; and the frames open per ride.

usage: [SEEDS=1,2,3] [GROUP=big] python3 -I gate.py <variant dir>
"""
import json
import os
import statistics as st
import sys

SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
GROUP = os.environ.get('GROUP', 'big')
folder = sys.argv[1]
lab = {}
for line in open(f'{folder}/rides.jsonl'):
    r = json.loads(line)
    lab[r['id']] = r
rides = {}
for s in SEEDS:
    for line in open(f'{folder}/{GROUP}_s{s}.jsonl'):
        if line[9:11] not in ('f"', 'o"'):
            continue
        d = json.loads(line)
        sc = d.get('script', '')
        if not sc.endswith((':left', ':right')):
            continue
        rides.setdefault(f'{GROUP}:s{s}:w{d["wave"]}:{sc}', {}).setdefault(round(d['tS'] * 60), {})[d['kind']] = d
by = {}
for rid, fr in rides.items():
    l = lab.get(rid, {})
    if not l.get('stood'):
        continue
    side = 1 if rid.endswith(':left') else -1
    held = [(fr[k]['f']['tS'], side * fr[k]['o']['rail'], fr[k]['o'].get('vS')) for k in sorted(fr) if 'f' in fr[k] and 'o' in fr[k] and fr[k]['f']['tS'] >= 1.0 - 1e-9 and abs(fr[k]['f'].get('st') or 0) > 0.05]
    if not held:
        continue
    peak = max(h[1] for h in held)
    opened = [h for h in held if h[1] > 25]
    st_ = rid.split(':')[3]
    rec = by.setdefault(st_, {'n': 0, 'peaks': [], 'open': []})
    rec['n'] += 1
    rec['peaks'].append(peak)
    if opened:
        t0, r0, v0 = opened[0]
        fell = l.get('fell')
        near = bool(fell) and l.get('fellAt') is not None and l['fellAt'] - t0 <= 0.5 + 1e-9
        rec['open'].append((rid, t0, v0, len(opened), l.get('cause') if fell else 'lasts' if not l.get('cut') else 'cut', l.get('fellAt'), near))
print(f'# 3.8z gate read: {folder}, {GROUP}, seeds {SEEDS}\n')
for s, rec in sorted(by.items()):
    q = st.quantiles(rec['peaks'], n=4) if len(rec['peaks']) >= 4 else [None] * 3
    op = rec['open']
    near = sum(o[6] for o in op)
    bal = sum(o[4] == 'balance' for o in op)
    print(f"## {s}: {rec['n']} steered rides stood; greatest rail in the stick median {st.median(rec['peaks']):.1f} deg [{q[0]:.1f}, {q[2]:.1f}]; "
          f"past 25 deg on {len(op)} ({near} within 0.5 s of their fall; {bal} of them fall by balance)\n")
    for o in op:
        print(f"- {o[0]}: first at tS {o[1]:.2f}, {o[2]:.2f} m/s, {o[3]} frames open; fate {o[4]}{'' if o[5] is None else f' at {o[5]:.2f} s'}{' (within 0.5 s of the fall)' if o[6] else ''}")
    print()
