"""The surfers that push the water, arm against arm, and the same surfers in the runs where nobody pushes it. python3 -I livecmp.py seeds…"""
import json, sys, os, collections
def caught(r):
    c = r['climb'][min(2, len(r['climb']) - 1)]
    return c[2] >= 7 and (c[6] or 0) >= 1 and c[19] < .5
L = collections.defaultdict(dict)
for s in map(int, sys.argv[1:]):
    for arm in ('now', 'wetter'):
        for tag in 'ab':
            f = f'runs/live{arm}{tag}{s}.jsonl'
            if not os.path.exists(f): continue
            for l in open(f):
                r = json.loads(l)
                if r['kind'] == 'approach' and r['plan'] and r['end'] != 'cut off': L[(s, r['wave'], r['x'], r['plan']['dir'])]['live ' + arm] = r
    for f in (f'runs/wet{s}.jsonl', f'runs/new{s}.jsonl', f'runs/low{s}.jsonl', f'runs/lowc{s}.jsonl'):
        if not os.path.exists(f): continue
        for l in open(f):
            r = json.loads(l)
            p = r['plan']
            if r['kind'] == 'approach' and p and r['end'] != 'cut off' and not p.get('stance') and p['t0'] == .2 and p.get('from', .2) == .2 and not p.get('t1') and not p.get('trim') and not p.get('sticks') and r['face'] in ('now', 'wetter'): L[(s, r['wave'], r['x'], p['dir'])].setdefault(r['face'], r)
up = lambda r, t: r['end'] != 'fell' or r['up'] >= t
T = (1.5, 2.5, 4, 5.1)
for a, b in (('live now', 'live wetter'), ('now', 'live now'), ('wetter', 'live wetter'), ('now', 'wetter')):
    Q = {k: v for k, v in L.items() if 'live now' in v and 'live wetter' in v and 'now' in v and 'wetter' in v and caught(v['live now'])}
    if a not in next(iter(Q.values()), {a: 1}): continue
    print(f'{a} -> {b}: {len(Q)} turns on {len({k[:2] for k in Q})} waves:', ' / '.join(str(sum(up(v[a], t) for v in Q.values())) for t in T), '->', ' / '.join(str(sum(up(v[b], t) for v in Q.values())) for t in T),
          '|', ' '.join(f"{t} s +{sum(up(v[b], t) and not up(v[a], t) for v in Q.values())}/-{sum(up(v[a], t) and not up(v[b], t) for v in Q.values())}" for t in T))
if '-v' in os.environ.get('V', ''):
    for k, v in sorted(L.items()):
        if 'live now' in v: print(k, {a: (r['end'][:5], r['up']) for a, r in v.items()}, 'caught' if caught(v['live now']) else '')
