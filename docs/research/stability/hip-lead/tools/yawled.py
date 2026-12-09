"""3.9l: where the deeper wrong-way swing comes from. The board-alone yaw ledger (`o.yRider`, `yFins`, `yPress`, `yRails`,
`yAm`, `yFr`, `yTot`, N.m, the study's §1.1 terms) and the yaw rate (`f.yaw`, deg/s), toward the steer, mean per ride over
0.05 s windows from the stick (tick 60), median over b1 seed-1 Compress turns standing through the window; arm against A0.
usage: python3 -I yawled.py <sweep dir> <arm> [<arm> ...]"""
import json, sys, collections, statistics as st
D = sys.argv[1]
KEYS = ('yRider', 'yFins', 'yPress', 'yRails', 'yAm', 'yFr', 'yTot')
def load(v):
    O = collections.defaultdict(dict); F = collections.defaultdict(dict)
    for l in open(f'{D}/{v}/big_s1.jsonl'):
        if not (l.startswith('{"kind":"o"') or l.startswith('{"kind":"f"')): continue
        if '"compress:left"' not in l and '"compress:right"' not in l: continue
        r = json.loads(l)
        (O if r['kind'] == 'o' else F)[(r['wave'], r['script'])][round(r['tS'] * 60)] = r
    return O, F
def table(v):
    O, F = load(v); out = collections.defaultdict(list)
    for k in O:
        s = 1 if k[1].endswith('left') else -1
        for a in range(60, 84, 3):
            ticks = range(a + 1, a + 4)
            if not all(t in O[k] and t in F[k] and F[k][t]['ph'] == 'standing' for t in ticks): continue
            for key in KEYS: out[(a, key)].append(st.mean(s * O[k][t][key] for t in ticks))
            out[(a, 'yaw')].append(st.mean(s * F[k][t]['yaw'] for t in ticks))
    return out
for v in ['A0'] + sys.argv[2:]:
    t = table(v)
    print(f'\n{v}: window (s after the stick) | ' + ' | '.join(KEYS + ('yaw',)) + ' | n')
    for a in range(60, 84, 3):
        print(f'  {(a-60)/60:.2f}-{(a-57)/60:.2f} | ' + ' | '.join(f"{st.median(t[(a, k)]):+.1f}" if t[(a, k)] else '-' for k in KEYS + ('yaw',)) + f" | {len(t[(a, 'yTot')])}")
