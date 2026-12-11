"""3.9q phase 21: the ankle against the sole on every standing held step (`bd` rows, all rides, not only U.7's). Read
only.

usage: python3 -I p21ankle.py <runs dir> <run:script,run:script,...> <seeds, comma-separated>

Per arm: |aT|'s largest; over tS 1-4 s its largest and the steps past 96 N m; after tS 4 s the steps past 96 N m.
"""
import json
import os
import sys

root, pairs, seeds = sys.argv[1], sys.argv[2].split(','), sys.argv[3].split(',')
for pair in pairs:
    run, sc = pair.split(':', 1)
    mx4 = mxall = 0.0
    n96 = n4 = late = 0
    for seed in seeds:
        for line in open(os.path.join(root, run, f'big_s{seed}.jsonl')):
            if not line.startswith('{"kind":"bd"') or f'"script":"{sc}"' not in line:
                continue
            r = json.loads(line)
            a = abs(r['aT'])
            mxall = max(mxall, a)
            if r['tS'] <= 4:
                if r['tS'] >= 1:
                    mx4 = max(mx4, a)
                    n4 += 1
                    n96 += a > 96
            else:
                late += a > 96
    print(f'- `{run}` `{sc}`: |aT| largest {mxall:.0f} N m; over tS 1-4 s largest {mx4:.0f}, past 96 on {n96} of {n4} '
          f'steps; after tS 4 s past 96 on {late} steps')
