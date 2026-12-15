import json, sys, math
sys.argv = sys.argv[:2]
src = open('rc2.py').read().split('# --- C:')[0]
exec(src)
S = sys.argv[1]
def group(x, t):
    if t is None: return 'no fall'
    g = t - x
    return '<0.5 s before the fall' if g < 0.5 else ('0.5-1.5 s before' if g < 1.5 else '>=1.5 s before')
acc = {}
for i in range(1, 6):
    for (sc, wv), R in rides_of(f'{S}/39w/runs/on/big_s{i}.jsonl', ('summary', 'f', 's', 'c', 'b')).items():
        if sc not in ('hisway:climb', 'hisway:climb1') or not R.get('sum') or R['sum'].get('stand') is None: continue
        t = R['sum'].get('fellAfterStand')
        for x, p in climb_phase(R).items():
            if p not in ('down', 'first', 'up'): continue
            b = R.get('b', {}).get(x)
            if not b: continue
            A = acc.setdefault((p, group(x, t)), {'n': 0, 'wet': 0, 'leg': 0.0, 'rw': 0.0, 'fp': 0.0, 'rides': set()})
            A['n'] += 1; A['wet'] += wetleg(b, 5) or wetleg(b, 6); A['rides'].add((i, sc, wv))
            A['leg'] += along(b['Fleg'], b['vb']); A['rw'] += along(b['Frw'], b['vb']); A['fp'] += along(b['Fp'], b['vb'])
print('phase / time before the fall: steps, rides, legs wet share, along-velocity means N (legs, rider water, hull pressure), share of all wet leg-steps in the phase')
for p in ('first', 'up', 'down'):
    tw = sum(A['wet'] for (q, g), A in acc.items() if q == p)
    for (q, g), A in sorted(acc.items()):
        if q != p: continue
        n = A['n']
        print(f"  {p:5s} {g:24s} n {n:5d} rides {len(A['rides']):2d} wet {A['wet']/n:.3f} | legs {A['leg']/n:+7.1f} rw {A['rw']/n:+7.1f} Fp {A['fp']/n:+7.1f} | {A['wet']}/{tw} of the phase's wet leg-steps")
# WETROW: the (a) steps by time before the fall
rr = rides_of(f'{S}/39z/runs/r0s/on/big_s1.jsonl', ('summary', 'f', 'wr', 'b'))
g2 = {}
for (sc, wv), R in rr.items():
    if sc != 'hisway:climb' or not R.get('sum') or R['sum'].get('stand') is None: continue
    t = R['sum'].get('fellAfterStand')
    for x, w in R.get('wr', {}).items():
        f = R.get('f', {}).get(x)
        if not f or f.get('ph') != 'standing' or f.get('at') != 1: continue
        for i in (5, 6):
            p = w['p'][i]
            if p[0] > 0.01: g2[group(x, t)] = g2.get(group(x, t), 0) + 1
print('WETROW wet leg-steps by time before the fall:', g2)
