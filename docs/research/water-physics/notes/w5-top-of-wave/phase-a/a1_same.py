"""W5 phase A1's control: the builder's re-run of the sea against the advisor's, sample by sample (read only).

Usage: python3 -I a1_same.py <the advisor's out dir> <this round's out dir> <seed>...
For each seed both ran, every board sample's sections (offsets 0, +-6, +-12 m; every field the advisor's probe wrote)
and its frame (`me`) are compared value for value. Prints the samples compared, those not identical and the largest
difference.
"""
import json
import os
import sys

A, B = sys.argv[1], sys.argv[2]


def load(path):
    out = {}
    for line in open(path):
        if line.startswith('{"kind":"s"'):
            r = json.loads(line)
            out[(r['ride'], r['tS'])] = r
    return out


for seed in sys.argv[3:]:
    pa, pb = os.path.join(A, f'prof_s{seed}.jsonl'), os.path.join(B, f'prof_s{seed}.jsonl')
    if not (os.path.exists(pa) and os.path.exists(pb)):
        print(f'seed {seed}: missing')
        continue
    a, b = load(pa), load(pb)
    keys = sorted(set(a) & set(b))
    differ = 0
    worst = 0.0
    for k in keys:
        same = a[k]['me'] == b[k]['me']
        for off, sa in a[k]['secs'].items():
            sb = b[k]['secs'][off]
            if sa['crest'] != sb['crest'] or sa['fh'] != sb['fh']:
                same = False
            for f, va in sa['sec'].items():
                vb = sb['sec'][f]
                if va != vb:
                    same = False
                    worst = max(worst, max(abs((x or 0) - (y or 0)) for x, y in zip(va, vb)))
        differ += 0 if same else 1
    print(f'seed {seed}: {len(keys)} samples in both ({len(a)} advisor, {len(b)} builder); {differ} not identical; largest difference {worst:g}')
