"""3.8f (added after the first rows, not registered): the balance's active twist torque (o twAct, N m) and the twist's
angle (o twA, deg) on the Medium his-way riders, rms over tS 3.0-4.0 (the slow end before any topple onset), braced
over today, paired by (run, seed, wave) on rides up at tS 4.0 in both.
usage: python3 -I twist.py <runs root>"""
import json
import math
import sys
from statistics import median

R = sys.argv[1]
rat = {'twAct': [], 'twA': [], 'bank': []}
for g in ('g1', 'g099', 'g101'):
    for seed in (1, 2, 3):
        O = {}
        for line in open(f'{R}/{g}/med_s{seed}.jsonl'):
            r = json.loads(line)
            if r['kind'] == 'o' and 'hisway' in r['script'] and 3.0 <= r['tS'] <= 4.0:
                O.setdefault((r['script'], r['wave']), []).append(r)
        for (sc, w), rows in O.items():
            v, s = sc.split('/')
            if v != 'today' or ('braced/' + s, w) not in O:
                continue
            b = O[('braced/' + s, w)]
            if rows[-1]['tS'] < 3.99 or b[-1]['tS'] < 3.99:
                continue
            for k in rat:
                rms = lambda xs: math.sqrt(sum(x[k] ** 2 for x in xs) / len(xs))
                rat[k].append(rms(b) / max(rms(rows), 1e-9))
for k, xs in rat.items():
    print(f'{k}: rms tS 3.0-4.0, braced / today: median {median(xs):.2f} over {len(xs)} pairs ({sum(1 for x in xs if x > 1)} larger)')
