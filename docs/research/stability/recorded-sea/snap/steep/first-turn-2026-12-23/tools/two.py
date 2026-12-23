"""Two boards on the same surfers, over every sea given: up, saved and lost, by how many waves; the nose; the caught waves only.
python3 -I two.py <base> <arm> files…"""
import json, re, sys, collections, statistics as st, math
base, arm = sys.argv[1:3]
def caught(r):
    c = r['climb'][min(2, len(r['climb']) - 1)]
    return c[2] >= 7 and (c[6] or 0) >= 1 and c[19] < .5
B = collections.defaultdict(dict)
for f in sys.argv[3:]:
    for l in open(f):
        r = json.loads(l)
        if r['kind'] != 'approach' or not r['plan'] or r['end'] == 'cut off' or r['plan'].get('trim') or r['plan'].get('sticks'): continue
        B[(int(re.search(r'(\d+)\.jsonl', f).group(1)), r['wave'], r['x'], r['plan'].get('stance') or 'R2', r['plan']['dir'])][r['face']] = r
up = lambda r, t: r['end'] != 'fell' or r['up'] >= t
def sign(a, b):
    n = a + b
    return min(1, 2 * sum(math.comb(n, i) for i in range(min(a, b) + 1)) / 2 ** n) if n else 1
for s in ('R2', 'L2', 'tall'):
    for part in (True, False):
        Q = {k: v for k, v in B.items() if k[3] == s and base in v and arm in v and caught(v[base]) == part}
        if not Q: continue
        print(f"{s}, {'caught' if part else 'not caught'}: {len(Q)} turns, {len({k[:3] for k in Q})} surfers, {len({k[:2] for k in Q})} waves, {len({k[0] for k in Q})} seas")
        for t in (1.5, 2.5, 4, 5.1):
            S = collections.Counter(k[:2] for k, v in Q.items() if up(v[arm], t) and not up(v[base], t)); L = collections.Counter(k[:2] for k, v in Q.items() if up(v[base], t) and not up(v[arm], t))
            be = sum(1 for w in set(S) | set(L) if S[w] > L[w]); wo = sum(1 for w in set(S) | set(L) if L[w] > S[w])
            print(f"   {t} s: {sum(up(v[base], t) for v in Q.values())} -> {sum(up(v[arm], t) for v in Q.values())} (+{sum(S.values())}/-{sum(L.values())}), waves better {be}, worse {wo}, chance {sign(be, wo):.3f}")
        for t in (1.2, 1.7, 2.2):
            i = round(t * 10); P = [(k[4], v[base]['climb'][i], v[arm]['climb'][i]) for k, v in Q.items() if min(len(v[base]['climb']), len(v[arm]['climb'])) > i and up(v[base], t) and up(v[arm], t)]
            if P: print(f"   {t - .2:.1f} s after the stick: nose {st.median(d * (b[0] - a[0]) for d, a, b in P):+.1f} deg, further in {sum(d * (b[0] - a[0]) > 0 for d, a, b in P)} of {len(P)}; speed {st.median(b[2] - a[2] for d, a, b in P):+.2f} m/s")
