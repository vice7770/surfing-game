"""3.9k K0's reader: the catch on Big b1 (none:straight), per arm folder: waves, windows, stands, and the speed through the water
at each stand (the first `f` row of the ride, tS 0), with its median and range in km/h; and the stands by seed and wave, so
two arms can be paired. A folder of 3.9j's (turn-ride rows, no `sx`) is read from its `summary` rows, the stand's speed from
`rides.jsonl`'s standVW.

usage: python3 -I k0.py <arm dir> [<arm dir> ...]   (each holds big_s1..3.jsonl)
"""
import json
import os
import statistics as st
import sys

SCRIPT = 'none:straight'


def read(d):
    waves, stands = {}, {}
    rides = {}
    if os.path.exists(f'{d}/rides.jsonl'):
        for l in open(f'{d}/rides.jsonl'):
            r = json.loads(l)
            if r['script'] == SCRIPT and r.get('stood'):
                rides[(r['seed'], r['wave'])] = r['standVW']
    for seed in (1, 2, 3):
        p = f'{d}/big_s{seed}.jsonl'
        if not os.path.exists(p):
            continue
        first_f = {}
        for l in open(p):
            if f'"script":"{SCRIPT}"' not in l:
                continue
            k = json.loads(l)
            if k['kind'] == 'sx':
                waves[(seed, k['wave'])] = k
            elif k['kind'] == 'summary' and (seed, k['wave']) not in waves:
                waves[(seed, k['wave'])] = {'today': None, 'stand': k['stand'], 'cue': k['cue'], 'pop': k['pop']}
            elif k['kind'] == 'f' and k['wave'] not in first_f:
                first_f[k['wave']] = k['vW']
        for (s, w), x in waves.items():
            if s == seed and x.get('stand') is not None:
                stands[(s, w)] = first_f.get(w, rides.get((s, w)))
    return waves, stands


arms = {}
for d in sys.argv[1:]:
    waves, stands = read(d)
    arms[d] = stands
    sp = [v * 3.6 for v in stands.values() if v is not None]
    wins = sum(1 for x in waves.values() if x.get('today') is not None)
    print(f'{d}: {len(waves)} waves; windows {wins}; stands {len(stands)}; speed through the water at the stand km/h: '
          f"median {st.median(sp):.1f}, range {min(sp):.1f}-{max(sp):.1f}, {sum(15 <= v <= 19 for v in sp)} of {len(sp)} in 15-19" if sp else f'{d}: {len(waves)} waves; windows {wins}; stands 0')
    for key in sorted(stands):
        v = stands[key]
        print(f'   s{key[0]} w{key[1]:>2}: {"-" if v is None else f"{v * 3.6:.1f}"} km/h')
if len(arms) > 1:
    names = list(arms)
    a, b = arms[names[0]], arms[names[1]]
    print(f'paired {names[0]} vs {names[1]}: both {len(set(a) & set(b))}, only first {sorted(set(a) - set(b))}, only second {sorted(set(b) - set(a))}')
