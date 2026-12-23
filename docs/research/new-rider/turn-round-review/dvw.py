"""Independent cross-check of C2b read a's total: on rb1 Compress reversals (compress:rev, compress:revR), seeds 1-3,
paired A1 - A0 of [vW(tS 5.0) - vW(tS 2.0)] from the f rows, on rides standing in both on every frame tS 2.0-5.0."""
import json, os, sys, statistics as st, collections
runs = sys.argv[1]
def load(v):
    F = collections.defaultdict(dict)
    for s in (1, 2, 3):
        for l in open(os.path.join(runs, 'rb1', v, f'big_s{s}.jsonl')):
            if '"compress:rev' not in l: continue
            r = json.loads(l)
            if r.get('kind') != 'f' or 'wave' not in r: continue
            F[(s, r['wave'], r['script'])][round(r['tS'] * 60)] = r
    return F
A0, A1 = load('A0'), load('A1')
d = []
for k in A0:
    if k not in A1: continue
    ok = all(A[k].get(i) is not None and A[k][i]['ph'] == 'standing' for A in (A0, A1) for i in range(120, 301))
    if not ok: continue
    d.append((A1[k][300]['vW'] - A1[k][120]['vW']) - (A0[k][300]['vW'] - A0[k][120]['vW']))
print(f"n {len(d)} | paired A1-A0 change of vW from tS 2.0 to 5.0: median {st.median(d):+.3f}, mean {st.mean(d):+.3f}")
