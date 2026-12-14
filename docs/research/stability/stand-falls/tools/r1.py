"""3.9x R1: a second reader. Recounts the classes (W, B, D, X at 3.0, 3.6, 4.2 m/s) and the speed bands from the raw
rows, without stand.py: the twin's rows are keyed by step (round(60 t)), the stand's step is round(60 t0), +0.7 s is
42 steps on. Usage: python3 -I r1.py <runs/on dir> [seeds]
"""
import json, sys
from collections import Counter, defaultdict

d = sys.argv[1]
seeds = [int(s) for s in sys.argv[2:]] or range(1, 21)
SC = ('hisway', 'none:straight', 'compress:straight')
cls = defaultdict(Counter)
bands = defaultdict(Counter)
for seed in seeds:
    stand, fell, v0, twin = {}, {}, {}, defaultdict(dict)
    for line in open(f'{d}/big_s{seed}.jsonl'):
        if line.startswith('{"kind":"stand"'):
            j = json.loads(line); stand[(j['wave'], j['script'])] = j['t']
        elif line.startswith('{"kind":"summary"'):
            j = json.loads(line); fell[(j['wave'], j['script'])] = j['fellAfterStand']
        elif line.startswith('{"kind":"tx"'):
            j = json.loads(line); twin[j['wave']][int(round(j['t'] * 60))] = j['vW']
        elif line.startswith('{"kind":"f"') and '"tS":0,' in line:
            j = json.loads(line)
            if j['script'] in SC:
                v0[(j['wave'], j['script'])] = j['vW']
    for (w, s), t0 in stand.items():
        if s not in SC:
            continue
        fa = fell[(w, s)]
        grp = 'fall' if fa is not None and fa < 2.0 else 'last'
        k0 = int(round(t0 * 60))
        tw = twin[w]
        for thr in (3.0, 3.6, 4.2):
            if k0 not in tw or k0 + 42 not in tw:
                c = 'X'
            elif tw[k0 + 42] < thr:
                c = 'W'
            elif all(tw.get(k, -1) >= thr for k in range(k0, k0 + 43)):
                c = 'B'
            else:
                c = 'D'
            cls[(s, grp, thr)][c] += 1
        v = v0[(w, s)]
        b = '<2' if v < 2 else '2-3' if v < 3 else '3-4' if v < 4 else '4-5' if v < 5 else '>=5'
        bands[(s, b)][grp] += 1
for k in sorted(cls):
    print('class', k, dict(sorted(cls[k].items())))
for k in sorted(bands):
    print('band', k, dict(bands[k]))
