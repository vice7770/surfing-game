"""The tables of quickRides.ts: python3 table.py <jsonl> [...]. For each hand and value of the switch: the best 0.8 s of the low turn with the stick kept, the turn back, the falls, the feet's push; and the ways of riding with no turn."""
import json, sys
from collections import defaultdict
from statistics import mean, median
T, W = defaultdict(list), defaultdict(dict)
waves = set()
for f in sys.argv[1:]:
    sea = f.split('/')[-1].split('-')[-1].split('.')[0]
    for l in open(f):
        q = json.loads(l)
        if q['kind'] != 'ride' or q['stand'] is None: continue
        n = q['name'].split(); q['sea'] = sea; q['w'] = (sea, q['wave'])
        if n[0] == 'turn':
            waves.add(q['w']); q['from_'] = float(n[3]); q['after'] = float(n[4]); T[(n[2], n[1], n[5] == 'kept')].append(q)
        else: W[(n[3], n[2], n[1])][q['w']] = q
n5 = lambda q: q['name'].split()[5]
order = ['off', 'on', 'on11', 'late', 'lean', 'legs', 'legsv', 'out']
m = lambda v, d=1: '-' if not v else f'{mean(v):.{d}f}'
print('waves with the turns', sorted(waves))
print('\nLOW TURN, stick kept: best 0.8 s [deg, m/s, g, board lies deg], mean; rides with 69 deg and more; falls within 2 s of the stick; lost by the capture test; pushes over 2.5')
for time in ('0.3', '0.15', '0.1'):
    for mode in order:
        v = T.get((time, mode, True))
        if not v: continue
        b = [q['low'] for q in v if q['low']]
        print(f"{time:>5} {mode:5} n {len(v):3}  {m([x[0] for x in b])} deg  {m([x[1] for x in b])} m/s  {m([x[2] for x in b],2)} g  lies {m([x[3] for x in b],0)}  | g>=1.23 {sum(x[2]>=1.23 for x in b)}  >=69 deg {sum(x[0]>=69 for x in b)} | fell in 2 s {sum(q['fell'] is not None and q['fell']-q['from_']<2 for q in v)} {sorted(set(q['test'] for q in v if q['test']))} | push most {max(q['load'][0] for q in v)}  over 2.5: {sum(q['load'][0]>2.5 for q in v)}")
print('\nThe same by wave, hands of 0.10 s: deg / g / m/s / falls in 2 s of n')
for w in sorted(waves):
    row = []
    for mode in order:
        v = [q for q in T.get(('0.1', mode, True), []) if q['w'] == w]; b = [q['low'] for q in v if q['low']]
        if v: row.append(f"{mode} {m([x[0] for x in b],0)}/{m([x[2] for x in b],2)}/{m([x[1] for x in b])}/{sum(q['fell'] is not None and q['fell']-q['from_']<2 for q in v)} of {len(v)}")
    print(w, ' | '.join(row))
print('\nTURN BACK, stick thrown over: best 0.8 s [deg, m/s, g, lies]; still up 1 s after the throw; seconds of the whole turn back where it is known')
for time in ('0.3', '0.15', '0.1'):
    for mode in order:
        v = T.get((time, mode, False))
        if not v: continue
        n = [q for q in v if q['fell'] is None or q['fell'] > q['from_'] + q['after'] + float(n5(q))]
        b = [q['top'] for q in n if q.get('top')]; up = [q for q in n if q['fell'] is None or q['fell'] > q['from_'] + q['after'] + float(n5(q)) + 1]
        s = [q['swung'][3] for q in n if q['swung'][3]]; d = [q['swung'][2] for q in n if q['swung'][2]]
        print(f"{time:>5} {mode:5} thrown {len(n):3} of {len(v)}  {m([x[0] for x in b])} deg  {m([x[1] for x in b])} m/s  {m([x[2] for x in b],2)} g  lies {m([x[3] for x in b],0)} | g>=1.56 {sum(x[2]>=1.56 for x in b)} | up 1 s after {len(up)} | whole {m(d,0)} deg in {m(s,2)} s (n {len(s)}) | push most {max(q['load'][0] for q in v)}  over 2.5: {sum(q['load'][0]>2.5 for q in v)}")
print('\nNO TURN ASKED: up at the end / rides; median s of the falls; and wave by wave against off (sooner by 0.25 s or more / later)')
for key in sorted(set((a, t) for a, t, _ in W)):
    off = W.get((*key, 'off'), {})
    for mode in order:
        v = W.get((*key, mode))
        if not v: continue
        at = lambda q: 99 if q['fell'] is None else q['fell']
        same = sum(q['sum'] == off[w]['sum'] for w, q in v.items() if w in off)
        print(f"{key[0]:10} {key[1]:4} {mode:5} up {sum(q['fell'] is None for q in v.values()):2} of {len(v):2}  falls at {median([q['fell'] for q in v.values() if q['fell'] is not None] or [0]):4.1f}  sooner {sum(at(q) < at(off[w]) - .25 for w, q in v.items() if w in off)}  later {sum(at(q) > at(off[w]) + .25 for w, q in v.items() if w in off)}  same ride {same}")
