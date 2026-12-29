"""meetfair.py <rec...> : meet.py's surfers again without those the setting down itself threw: who fell within 0.3 s was put on water too steep or too quick to be stood on, and says nothing about riding there.
By the wave's place when they were put down (its crest at x 20) and by their own: how many the setting down threw; of the rest the share up after 1, 2 and 3 s; and why they fell. Middle over a wave's surfers, then over the waves."""
import json, sys, collections
import numpy as np
ZONES = (('x 68,62,56', (68, 62, 56)), ('x 50,44,38', (50, 44, 38)), ('x 10,0', (10, 0)))
for path in sys.argv[1:]:
    S = [q for q in json.load(open(path + '.json'))['surfers'] if q.get('from') and q['from']['white'] < .5]; life = lambda q: q['fell'] - q['placed'] if q['fell'] else 99.
    print(f"\n{path.split('/')[-1]}   (put down | thrown by it | of the rest up after 1, 2, 3 s)")
    for gate in (-158, -152, -146, -140, 'all'):
        out = []
        for _, xs in ZONES:
            Q = [q for q in S if q['from']['x'] in xs and gate in ('all', q['from']['gate'])]; ok = [q for q in Q if life(q) > .3]; per = {}
            for q in ok: per.setdefault(q['wave'], []).append([life(q) > k for k in (1, 2, 3)])
            m = np.mean([np.mean(v, 0) for v in per.values()], 0) if per else [np.nan] * 3; out.append(f"{len(Q):4d} {len(Q) - len(ok):3d} " + ' '.join(f'{100 * v:4.0f}%' for v in m))
        print(f'  {gate!s:>5} | ' + ' | '.join(f'{o:>24}' for o in out))
    for name, xs in ZONES: print('   why, after 0.3 s,', name, dict(collections.Counter(q['cause'] for q in S if q['from']['x'] in xs and .3 < life(q) < 9)))
    # The two hands apart: `own` lets the surfer balance alone, `line` steers along the wave.
    for hand in ('own', 'line'):
        out = []
        for _, xs in ZONES:
            Q = [q for q in S if q['from']['x'] in xs and q['hand'] == hand]; ok = [q for q in Q if life(q) > .3]; per = {}
            for q in ok: per.setdefault(q['wave'], []).append([life(q) > k for k in (1, 2, 3)])
            m = np.mean([np.mean(v, 0) for v in per.values()], 0); out.append(f"{len(Q):4d} {len(Q) - len(ok):3d} " + ' '.join(f'{100 * v:4.0f}%' for v in m))
        print(f'  {hand:>5} | ' + ' | '.join(f'{o:>24}' for o in out))
