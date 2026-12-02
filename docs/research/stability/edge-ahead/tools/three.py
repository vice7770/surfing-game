"""3.8e: H by T1 (tS 1.0 -> T1, toward the steer, the o row's hdg) per ride for three runs, on the deep turns up at T1 in
all three: medians and means of the paired differences, and the rides up only in the first run.
usage: [T1=3.0] [STANCES=compress,crouch] python3 -I three.py <run> <ref A> <ref B>   (run - A, run - B, A - B)"""
import json, collections, statistics as st, sys, os
T1 = float(os.environ.get('T1', 3.0)); STANCES = os.environ.get('STANCES', 'compress,crouch').split(',')
wrap = lambda d: (d + 180) % 360 - 180
def H(d):
    L = {r['id']: r for r in map(json.loads, open(f'{d}/rides.jsonl'))}
    O = collections.defaultdict(dict)
    for s in (1, 2, 3):
        for l in open(f'{d}/big_s{s}.jsonl'):
            if not l.startswith('{"kind":"o"'): continue
            x = json.loads(l)
            if 'script' not in x: continue
            for t in (1.0, T1):
                if abs(x['tS'] - t) < 0.009: O[f'big:s{s}:w{x["wave"]}:{x["script"]}'][t] = x['hdg']
    out = {}
    for k, o in O.items():
        p = k.split(':')
        if p[4] not in ('left', 'right') or 1.0 not in o or T1 not in o: continue
        r = L.get(k)
        if not r or (r['fell'] and r['fellAt'] <= T1): continue
        out[k] = (1 if p[4] == 'left' else -1) * wrap(o[T1] - o[1.0])
    return out
R, A, B = (H(d) for d in sys.argv[1:4])
n = [os.path.basename(d) for d in sys.argv[1:4]]
for s in STANCES:
    c = sorted(k for k in R if k.split(':')[3] == s and k in A and k in B)
    if not c: continue
    f = lambda v: f'median {st.median(v):+.2f}, mean {st.mean(v):+.2f}, up/down {sum(x > 0.05 for x in v)}/{sum(x < -0.05 for x in v)}'
    print(f'{s} ({len(c)} rides up at {T1} in all three): {n[0]}-{n[1]} {f([R[k]-A[k] for k in c])} | {n[0]}-{n[2]} {f([R[k]-B[k] for k in c])} | {n[1]}-{n[2]} {f([A[k]-B[k] for k in c])}')
    only = [k for k in R if k.split(':')[3] == s and k not in A and k in B]
    if only: print(f'   up only in {n[0]} (not {n[1]}): {len(only)}; {n[0]}-{n[2]} on them median {st.median([R[k]-B[k] for k in only]):+.2f}')
