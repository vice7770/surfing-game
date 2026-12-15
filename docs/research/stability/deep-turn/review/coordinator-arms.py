"""Are the lean arms' extra balance falls run-aways? The coordinator's reader (round B's review, 2026-12-15). Read only, no ride.

Usage: python3 -I coordinator-arms.py <the lean arms' runs folder: T/<arm>/T1, T/<arm>/T2 and C/<arm>, big_s1 .. big_s5.jsonl>
A run-away is a balance fall whose body leaned 35 deg or more half a second before it (round B's R1). Classes as 3.9z's.
"""
import collections, json, statistics as st, sys

for arm in ('on', 'moment', 'height'):
    n = collections.Counter()
    for kind in ('T/%s/T1', 'T/%s/T2', 'C/%s'):
        for seed in (1, 2, 3, 4, 5):
            R = {}
            for line in open(f'{sys.argv[1]}/{kind % arm}/big_s{seed}.jsonl'):
                k = line[9:line.find('"', 9)]
                if k not in ('f', 'o', 'summary'):
                    continue
                r = json.loads(line)
                if 'script' not in r:
                    continue
                d = R.setdefault((r['script'], r['wave']), {'f': {}, 'o': {}})
                if k == 'summary':
                    d['end'] = r
                elif 'tS' in r and (k == 'o' or r.get('ph') == 'standing'):
                    d[k][round(r['tS'] * 60)] = r
            for d in R.values():
                if d.get('end') is None or d['end']['stand'] is None:
                    continue
                n['rides'] += 1
                t = d['end']['fellAfterStand']
                if t is None:
                    n['lasting'] += 1
                    continue
                if t < 2:
                    n['take-off'] += 1
                    continue
                e = round(t * 60)
                v = [d['f'][q]['vW'] for q in d['f'] if e - 36 <= q <= e - 18 and d['f'][q].get('at') == 1]
                cause = 'stall' if v and st.median(v) < 6 else d['end']['cause']
                n[cause] += 1
                if cause == 'balance' and e - 30 in d['o'] and abs(d['o'][e - 30]['bank']) >= 35:
                    n['run-away'] += 1
    print(f"{'today' if arm == 'on' else arm}: {n['rides']} rides, {n['balance']} balance falls, of them {n['run-away']} run-aways; {n['stall']} stalls, {n['take-off']} at the take-off, {n['lasting']} lasting")
