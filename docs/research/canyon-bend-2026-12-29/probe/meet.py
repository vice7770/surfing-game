"""meet.py <rec...> : the surfers put standing on the open face (record.ts, MEET=1): of those put down on open water (white under 0.5), how many are still up 1, 2 and 3 s later, by place.
x 80 to 38 is where the reef begins and the crest bends; x 10 and 0 is the same wave further along, not yet over the reef: the control. Middle over a wave's surfers first, then over the waves."""
import json, sys
import numpy as np
ZONES = (('x 80,74', (80, 74)), ('x 68,62,56', (68, 62, 56)), ('x 50,44,38', (50, 44, 38)), ('x 10,0', (10, 0)))
for path in sys.argv[1:]:
    rec = json.load(open(path + '.json')); S = [q for q in rec['surfers'] if q.get('from')]; print(f"\n{path.split('/')[-1]}: {len(S)} surfers, {len(set(q['wave'] for q in S))} waves, put on the white and left out {sum(q['from']['white'] >= .5 for q in S)}")
    S = [q for q in S if q['from']['white'] < .5]; life = lambda q: (q['fell'] if q['fell'] else 99) - q['placed'] if 'placed' in q else (q['fell'] if q['fell'] else 99) - q['pop']
    print('  crest at z | ' + ' | '.join(f'{n:>22}' for n, _ in ZONES) + '   (surfers, share up after 1, 2, 3 s)')
    for gate in sorted(set(q['from']['gate'] for q in S)) + ['all']:
        out = []
        for _, xs in ZONES:
            per = {}
            for q in S:
                if q['from']['x'] in xs and gate in ('all', q['from']['gate']): per.setdefault(q['wave'], []).append([life(q) > k for k in (1, 2, 3)])
            n = sum(map(len, per.values())); m = np.mean([np.mean(v, 0) for v in per.values()], 0) if per else [np.nan] * 3; out.append(f"{n:4d} " + ' '.join(f'{100 * v:4.0f}%' for v in m))
        print(f'  {gate!s:>10} | ' + ' | '.join(f'{o:>22}' for o in out))
