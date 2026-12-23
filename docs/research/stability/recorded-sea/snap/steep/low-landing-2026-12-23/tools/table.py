"""Every arm against `now` on the same surfers, one line each: how many are still up, how many saved and lost, by how many waves, and the nose.
python3 -I table.py [--all] [--base <arm>] files…   (caught waves only, unless --all)"""
import json, re, sys, collections, statistics as st, math
A = sys.argv[1:]; every = '--all' in A; A = [a for a in A if a != '--all']
base = 'now'
if '--base' in A: i = A.index('--base'); base = A[i + 1]; del A[i:i + 2]
def caught(r):
    c = r['climb'][min(2, len(r['climb']) - 1)]
    return c[2] >= 7 and (c[6] or 0) >= 1 and c[19] < .5
def kind(p):
    t0, fr = p['t0'], p.get('from', .2)
    return (p.get('stance') or 'R2') + (' straight' if t0 > 9 else f', stick {t0} s, held from {fr} s' + (f", for {p['t1'] - t0:g} s" if p.get('t1') else ''))
B, order, kinds = collections.defaultdict(dict), [], []
for f in A:
    for l in open(f):
        r = json.loads(l)
        if r['kind'] != 'approach' or not r['plan'] or r['end'] == 'cut off' or r['plan'].get('trim') or r['plan'].get('sticks'): continue
        k = kind(r['plan'])
        if k not in kinds: kinds.append(k)
        if r['face'] not in order: order.append(r['face'])
        # the same surfer ridden again in another file keeps the first ride
        B[(int(re.search(r'(\d+)\.jsonl', f).group(1)), r['wave'], r['x'], k, r['plan']['dir'])].setdefault(r['face'], r)
up = lambda r, t: r['end'] != 'fell' or r['up'] >= t
def sign(a, b):
    n = a + b
    return min(1, 2 * sum(math.comb(n, i) for i in range(min(a, b) + 1)) / 2 ** n) if n else 1
T = (1.5, 2.5, 4, 5.1)
for k in kinds:
    print(f'\n{k}')
    for a in order:
        Q = {q: v for q, v in B.items() if q[3] == k and base in v and a in v and (every or caught(v[base]))}
        if not Q: continue
        line = f"  {a:24s} {len(Q):4d} turns, {len({q[:2] for q in Q}):2d} waves: " + ' / '.join(f"{sum(up(v[a], t) for v in Q.values()):3d}" for t in T)
        if a != base:
            line += '  against ' + ' / '.join(f"{sum(up(v[base], t) for v in Q.values()):3d}" for t in T)
            for t in (2.5, 4):
                S = collections.Counter(q[:2] for q, v in Q.items() if up(v[a], t) and not up(v[base], t)); L = collections.Counter(q[:2] for q, v in Q.items() if up(v[base], t) and not up(v[a], t))
                be = sum(S[w] > L[w] for w in set(S) | set(L)); wo = sum(L[w] > S[w] for w in set(S) | set(L))
                line += f"  | {t} s +{sum(S.values())}/-{sum(L.values())}, waves {be}/{wo}, chance {sign(be, wo):.2f}"
            out = []
            for dt in (1.0, 1.5, 2.0):
                i = round((next(iter(Q.values()))[base]['plan']['t0'] + dt) * 10); t = i / 10
                P = [(q[4], v[base]['climb'][i], v[a]['climb'][i]) for q, v in Q.items() if i < 60 and min(len(v[base]['climb']), len(v[a]['climb'])) > i and up(v[base], t) and up(v[a], t)]
                if P and 'straight' not in k: out.append(f"{st.median(d * (y[0] - x[0]) for d, x, y in P):+.1f} ({sum(d * (y[0] - x[0]) > 0 for d, x, y in P)}/{len(P)})")
            if out: line += '  | nose ' + ' '.join(out)
        print(line)
