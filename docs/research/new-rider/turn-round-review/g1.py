"""S1 bench count (compress:left/right, balance, within hold; speed at fellAt-0.25 split), S2, and G1 H(2.5) from the yaw
integral, arm - base paired, per stance. usage: g1.py <runs> <bench> <hold> <base> <arm>"""
import json, sys, os, collections, statistics as st
runs, bench, hold, base, arm = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4], sys.argv[5]
FR = 1/60
def rides(v):
    return {json.loads(l)['id']: json.loads(l) for l in open(os.path.join(runs, bench, v, 'rides.jsonl'))}
def frames(v):
    out = collections.defaultdict(list)
    for s in range(1, 10):
        p = os.path.join(runs, bench, v, f'big_s{s}.jsonl')
        if not os.path.exists(p): continue
        for l in open(p):
            if '"kind":"f"' in l:
                r = json.loads(l); out[f"big:s{s}:w{r['wave']}:{r['script']}"].append(r)
    return out
B, A = rides(base), rides(arm); fB, fA = frames(base), frames(arm)
m = [i for i in B if i in A and A[i].get('standSea') == B[i].get('standSea')]
print(f'{bench} {arm} vs {base}: matched {len(m)} of {len(B)}')
def vw_at(fr, t):
    best = None
    for r in fr:
        if r['tS'] <= t + 1e-6: best = r['vW']
    return best
def s1(R, F, ids):
    c = {'all': 0, '3.5': 0, '4.0': 0, 'turns': 0}
    for i in ids:
        sc = i.split(':', 3)[3]
        if sc not in ('compress:left', 'compress:right'): continue
        r = R[i]
        if not r.get('stood'): continue
        c['turns'] += 1
        if r.get('fell') and r.get('cause') == 'balance' and r['fellAt'] < hold:
            c['all'] += 1
            v = vw_at(F[i], r['fellAt'] - 0.25)
            if v is not None and v >= 3.5: c['3.5'] += 1
            if v is not None and v >= 4.0: c['4.0'] += 1
    return c
print('  S1 bench, all rides: base', s1(B, fB, B), 'arm', s1(A, fA, A))
print('  S1 bench, matched:   base', s1(B, fB, m), 'arm', s1(A, fA, m))
def H(fr, t, side):
    tot = 0.0; last = None
    for r in fr:
        if r['tS'] > t + 1e-6: break
        if r['ph'] != 'standing': return None
        tot += r['yaw'] * FR; last = r['tS']
    if last is None or last < t - 0.02: return None
    return tot * side
g = collections.defaultdict(list)
for i in m:
    sc = i.split(':', 3)[3]
    if ':' not in sc or sc.split(':')[1] not in ('left', 'right'): continue
    side = 1 if sc.endswith('left') else -1
    a, b = H(fA[i], 2.5, side), H(fB[i], 2.5, side)
    if a is not None and b is not None: g[sc.split(':')[0]].append(a - b)
for k, d in sorted(g.items()):
    print(f'  G1 H(2.5) {k}: paired median {st.median(d):+.2f} deg, n {len(d)}, up {sum(1 for x in d if x > 0)}')
