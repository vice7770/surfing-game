"""How many stands are on a wave that has the board, as the surfer stands (0.2 s after, before the stick moves), and what becomes of both kinds.
Caught: 7 m/s or more, at least a metre in front of the crest, and less than half of the hull in the air.
python3 -I caught.py <face> files…"""
import json, sys, re, collections
face = sys.argv[1]; T = (1.5, 2.5, 4, 5.1)
def caught(r):
    c = r['climb'][min(2, len(r['climb']) - 1)]
    return c[2] >= 7 and (c[6] or 0) >= 1 and c[19] < .5
S = collections.defaultdict(dict); U = collections.defaultdict(collections.Counter)
for f in sys.argv[2:]:
    sea = re.search(r'(\d+)\.jsonl', f).group(1)
    for l in open(f):
        r = json.loads(l)
        if r['kind'] != 'approach' or not r['plan'] or r['end'] == 'cut off' or r['face'] != face or 'climb' not in r or len(r['climb'][0]) < 20: continue
        if r['plan'].get('trim') or r['plan'].get('sticks'): continue
        k = caught(r); S[sea][(r['wave'], r['x'])] = k
        u = U[(r['plan'].get('stance') or 'R2', k)]; u['n'] += 1
        for t in T: u[t] += r['end'] != 'fell' or r['up'] >= t
for sea in S: print(f"sea {sea}: {sum(S[sea].values())} of {len(S[sea])} stands caught, on {len({w for (w, x), k in S[sea].items() if k})} of {len({w for w, x in S[sea]})} waves")
a = [k for s in S.values() for k in s.values()]; print(f"all: {sum(a)} of {len(a)}")
for (st, k), u in sorted(U.items(), key=lambda x: (x[0][0], not x[0][1])): print(f"{st:<5}{'caught' if k else 'not caught':<11} {u['n']:>3} turns | " + ' | '.join(f"{t} s {u[t]} = {100 * u[t] / u['n']:.0f} %" for t in T))
