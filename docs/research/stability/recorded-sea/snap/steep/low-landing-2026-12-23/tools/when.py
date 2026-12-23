"""When to hold the stance and when to push the stick: python3 -I when.py R|L seeds…   Each surfer once; counts up at 1, 1.5, 2.5, 4 and 5 s per arm, and pairs against (0.2, 0.2)."""
import json, sys, collections
A = collections.defaultdict(dict); which = sys.argv[1]
for s in sys.argv[2:]:
    for l in open(f'runs/when{which}{s}.jsonl'):
        if '"approach"' not in l: continue
        r = json.loads(l); p = r.get('plan')
        if not p or 'climb' not in r or r.get('end') == 'cut off': continue
        A[(s, r['wave'], r['x'], p['dir'])][(r['face'], p['from'], p['t0'])] = r
T = (1, 1.5, 2.5, 4, 5)
def caught(v):  # 0.2 s after the stand: 7 m/s or more over the ground and at least a metre ahead of the crest; read in the arm that waits longest
    r = v.get(('now', 0.2, 0.2)) or next(iter(v.values()))
    return len(r['climb']) > 2 and r['climb'][2][2] >= 7 and r['climb'][2][6] >= 1
for name, keep in (('all', lambda v: True), ('caught', caught)):
    S = {k: v for k, v in A.items() if keep(v)}
    print(f"{name}: {len(S)} turns of {len({k[:3] for k in S})} surfers on {len({k[:2] for k in S})} waves")
    arms = sorted({a for v in S.values() for a in v})
    for a in arms:
        have = [v for v in S.values() if a in v]; base = (a[0], 0.2, 0.2)
        pairs = [v for v in have if base in v]
        print(f"  {a[0]:15s} stance from {a[1]} s, stick from {a[2]} s: n {len(have)}, up at " + ' '.join(f"{t}s {sum(v[a]['up'] >= t for v in have)}" for t in T) +
              f" | against both at 0.2 s, at 2.5 s: saved {sum(v[a]['up'] >= 2.5 > v[base]['up'] for v in pairs)}, lost {sum(v[base]['up'] >= 2.5 > v[a]['up'] for v in pairs)}")
    if any(a[0] != 'now' for a in arms):
        for a in [x for x in arms if x[0] == 'now']:
            b = ('low, path only',) + a[1:]; pairs = [v for v in S.values() if a in v and b in v]
            print(f"  low against now, stance {a[1]}, stick {a[2]}: {len(pairs)} pairs, " + ' '.join(f"{t}s {sum(v[a]['up'] >= t for v in pairs)}->{sum(v[b]['up'] >= t for v in pairs)}" for t in T) + f", saved {sum(v[b]['up'] >= 2.5 > v[a]['up'] for v in pairs)} lost {sum(v[a]['up'] >= 2.5 > v[b]['up'] for v in pairs)} at 2.5 s")
