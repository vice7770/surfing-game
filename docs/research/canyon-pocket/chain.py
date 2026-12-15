# How each crest's white runs along the wave: the front's pieces (ids) on one crest linked into one run per arm and crest.
# A piece continues a run when it starts on the same crest (within 4 m across shore) and from 6 m behind to 12 m ahead of its
# leading edge. usage: chain.py <file>...
import json, sys
from collections import defaultdict
def q(v, p):
    v = sorted(v)
    if not v: return float('nan')
    k = (len(v) - 1) * p; i = int(k); j = min(i + 1, len(v) - 1)
    return v[i] + (v[j] - v[i]) * (k - i)
f = lambda v, n=1: 'nan' if v != v else f'{v:.{n}f}'
# The groups follow `canyonBars`: the start peak (x -112), the far peak (x 121), then the middle peak (x 41), -x before +x.
names = {0: 'bowl', 1: 'start -x', 2: 'start +x', 3: 'far -x', 4: 'far +x', 5: 'mid -x', 6: 'mid +x'}
allruns = defaultdict(list)
for path in sys.argv[1:]:
    by = defaultdict(dict); cfg = None
    for line in open(path):
        try: r = json.loads(line)
        except Exception: continue
        if r['kind'] == 'config': cfg = r
        if r['kind'] != 'f' or not r['faces']: continue
        by[round(r['t'], 1)][r['id']] = r
    runs = []
    owner = {}
    for t in sorted(by):
        for i, r in sorted(by[t].items()):
            if i in owner: 
                run = owner[i]
            else:
                run = None
                for cand in runs:
                    if cand['g'] != r['g'] or t - cand['t'][-1] > 0.45: continue
                    way = r['way']
                    dz = r['cz'] - cand['cz'][-1]; dx = (r['start'] - cand['lead'][-1]) * way
                    if abs(dz) < 4 and -6 <= dx <= 12: run = cand; break
                if run is None:
                    run = {'g': r['g'], 'way': r['way'], 't': [t], 'lead': [r['front']], 'cz': [r['cz']], 'H': [r['faces'][0]['H']], 'ids': set(), 'start': r['start']}
                    runs.append(run)
                owner[i] = run
            run['ids'].add(i)
        for run in runs:
            best = None
            for i in run['ids']:
                r = by[t].get(i)
                if r and (best is None or r['front'] * r['way'] > best['front'] * best['way']): best = r
            if best is None: continue
            if run['lead'] and (best['front'] - run['lead'][-1]) * run['way'] < 0: lead = run['lead'][-1]
            else: lead = best['front']
            if run['t'][-1] == t:
                run['lead'][-1] = lead; run['cz'][-1] = best['cz']; run['H'][-1] = best['faces'][0]['H']; continue
            run['t'].append(t); run['lead'].append(lead); run['cz'].append(best['cz']); run['H'].append(best['faces'][0]['H'])
    key = cfg['swell']
    for run in runs:
        if not run['H'] or run['H'][0] < 1.0: continue
        # trim to the last moving sample
        k = len(run['lead']) - 1
        while k > 0 and abs(run['lead'][k] - run['lead'][k - 1]) < 0.05: k -= 1
        if k < 5: continue
        dist = (run['lead'][k] - run['lead'][0]) * run['way']; dur = run['t'][k] - run['t'][0]
        if dist < 10 or dur <= 0: continue
        # speed along the wave over each second; share of the distance run faster than 7.5 m/s, and jumps
        sp = []; 
        for a in range(0, k - 4):
            sp.append((run['lead'][a + 5] - run['lead'][a]) * run['way'] / (run['t'][a + 5] - run['t'][a]))
        stall = sum(1 for s in sp if s < 1) / len(sp); fast = sum(1 for s in sp if s > 7.5) / len(sp)
        cz = (run['cz'][k] - run['cz'][0]) / dur
        allruns[(key, run['g'])].append((dist, dur, dist / dur, stall, fast, cz, len(run['ids']), run['H'][0]))
for (key, g), v in sorted(allruns.items()):
    c = lambda n, p=.5: q([x[n] for x in v], p)
    gs = [(x[2] ** 2 + x[5] ** 2) ** .5 for x in v]
    print(f"{key:9s} {names.get(g, g):8s} crests {len(v):3d}  white runs {f(c(0))} m ({f(c(0,.9))}) in {f(c(1))} s  along {f(c(2))} m/s ({f(c(2,.1))}-{f(c(2,.9))})  over ground {f(q(gs,.5)*3.6,0)} km/h ({f(q(gs,.1)*3.6,0)}-{f(q(gs,.9)*3.6,0)})  each second: stalled {f(c(3)*100,0)} %, too fast {f(c(4)*100,0)} %  crest {f(c(5))} m/s  pieces {f(c(6))}  H {f(c(7),2)}")
