"""W5 phase C: the take-off line (../REGISTRATION.md §3.4) and both aims' counts, per arm, from R1's summary rows.

Usage: python3 -I takeoff.py <arm>=<runs/<arm>/on dir> ...
Per script and arm, over seeds 1-5, from each ride's `summary` row: waves; catches (a cue); stands; falls within 2 s
of the stand (fellAfterStand <= 2); boards lost in the pop-up (a pop, no stand, and a fall); all falls after a stand;
rides lasting the 8 s hold (a stand and no fall); and, for the climb drives, the cause of each fall.
"""
import collections
import json
import os
import sys

SCRIPTS = ('hisway', 'none:straight', 'compress:straight', 'hisway:climb', 'hisway:climb1')
arms = [a.split('=', 1) for a in sys.argv[1:]]
counts = {}
for name, folder in arms:
    c = collections.defaultdict(collections.Counter)
    for f in sorted(os.listdir(folder)):
        if not (f.startswith('big_s') and f.endswith('.jsonl')):
            continue
        for line in open(os.path.join(folder, f)):
            if '"kind":"summary"' not in line:
                continue
            d = json.loads(line)
            k = c[d['script']]
            k['waves'] += 1
            k['catches'] += d['cue'] is not None
            k['stands'] += d['stand'] is not None
            k['fall <= 2 s'] += d['stand'] is not None and d['fellAfterStand'] is not None and d['fellAfterStand'] <= 2
            k['lost in pop-up'] += d['pop'] is not None and d['stand'] is None and d['fell'] is not None
            k['falls after stand'] += d['stand'] is not None and d['fell'] is not None
            k['held 8 s'] += d['stand'] is not None and d['fell'] is None
            if d['fell'] is not None:
                k[f'cause {d["cause"]}'] += 1
    counts[name] = c
names = [n for n, _ in arms]
keys = ['waves', 'catches', 'stands', 'fall <= 2 s', 'lost in pop-up', 'falls after stand', 'held 8 s']
for s in SCRIPTS:
    print(f'\n### {s}')
    print('| count | ' + ' | '.join(names) + ' |')
    print('|---|' + '---|' * len(names))
    for k in keys + sorted({k for n in names for k in counts[n][s] if k.startswith('cause')}):
        print(f'| {k} | ' + ' | '.join(str(counts[n][s][k]) for n in names) + ' |')
