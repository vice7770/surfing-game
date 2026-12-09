"""Independent read of C2b read b for one ride: first divergence after t_rev (A1 - A0 beyond the threshold, absolute,
held 0.1 s = 6 frames), and the extremes of bank and rail toward the new side. Args: runs bench seed wave script t_rev."""
import json, os, sys, collections
runs, bench, seed, wave, script, trev = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5], float(sys.argv[6])
def load(v):
    O, F = {}, {}
    for l in open(os.path.join(runs, bench, v, f'big_s{seed}.jsonl')):
        if f'"{script}"' not in l: continue
        r = json.loads(l)
        if r.get('wave') != wave or r.get('script') != script or r.get('kind') not in ('o', 'f'): continue
        i = round(r['tS'] * 60)
        if r['kind'] == 'o': O[i] = r
        elif r['kind'] == 'f': F[i] = r
    return O, F
(O0, F0), (O1, F1) = load('A0'), load('A1')
i0 = round(trev * 60)
end = min(max(k for k in F0 if F0[k]['ph'] == 'standing'), max(k for k in F1 if F1[k]['ph'] == 'standing'))
ch = {'dep (cm)': ('o', 'dep', 0.01, 100), 'ask': ('o', 'ask', 2, 1), 'bank': ('o', 'bank', 2, 1), 'rail': ('o', 'rail', 2, 1),
      'yaw': ('f', 'yaw', 5, 1), 'res': ('f', 'res', 0.05, 1), 'vW': ('f', 'vW', 0.1, 1)}
for name, (kind, key, thr, scale) in ch.items():
    A, B = (O0, O1) if kind == 'o' else (F0, F1)
    first = None
    for i in range(i0, end - 5):
        try:
            if all(abs(B[j][key] - A[j][key]) > thr for j in range(i, i + 6)): first = (i - i0) / 60; break
        except (KeyError, TypeError): continue
    print(f"{name}: first divergence {('+%.3f s' % first) if first is not None else 'none'}")
print('A1 standing to tS', round(max(k for k in F1 if F1[k]['ph'] == 'standing') / 60, 3), '| A0 to', round(max(k for k in F0 if F0[k]['ph'] == 'standing') / 60, 3))
print('A1 max |bank| %.1f max |rail| %.1f after t_rev' % (max(abs(O1[k]['bank']) for k in O1 if k >= i0), max(abs(O1[k]['rail']) for k in O1 if k >= i0)))
