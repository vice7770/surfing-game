"""Falls by where the white water is: python3 -I edge.py seeds…   Caught waves only. The way the surfer turns: toward the nearest white water, away from it, or none within 30 m on either side."""
import json, sys, collections, statistics as st
def caught(r):
    c = r['climb'][min(2, len(r['climb']) - 1)]
    return c[2] >= 7 and (c[6] or 0) >= 1 and c[19] < .5
up = lambda r, t: r['end'] != 'fell' or r['up'] >= t
R = []
for s in sys.argv[1:]:
    for l in open(f'runs/edge{s}.jsonl'):
        r = json.loads(l)
        if r['kind'] == 'approach' and r['plan'] and r['end'] != 'cut off' and caught(r): R.append((s, r))
def side(r, until=2.5):
    """where white water first comes within 30 m during the first `until` seconds, seen from the way of the turn: 'ahead' = on the side he turns to"""
    d = r['plan']['dir']; a = b = 99
    for t, left, right in r['edges']:
        if t > until: break
        f, g = (right, left) if d > 0 else (left, right)
        a = min(a, f); b = min(b, g)
    if a > 30 and b > 30: return 'none within 30 m'
    return 'turns toward it' if a < b else 'turns away from it' if b < a else 'on both sides'
for stance in (None, 'L2'):
    Q = [(s, r) for s, r in R if r['plan'].get('stance') == stance]
    print(('R2' if stance is None else stance), len(Q), 'turns,', len({(s, r['wave']) for s, r in Q}), 'waves: up at 1.5/2.5/4/5.1 s', [sum(up(r, t) for s, r in Q) for t in (1.5, 2.5, 4, 5.1)])
    G = collections.defaultdict(list)
    for s, r in Q: G[side(r)].append((s, r))
    for k, L in sorted(G.items()):
        print(f"   {k:20s} {len(L):4d} turns, {len({(s, r['wave']) for s, r in L}):2d} waves: " + ' / '.join(f"{sum(up(r, t) for s, r in L):3d} ({100 * sum(up(r, t) for s, r in L) / len(L):.0f} %)" for t in (1.5, 2.5, 4, 5.1)))
    # how soon white water stands at the surfer (within 2 m on both sides), and where he is then
    W = []
    for s, r in Q:
        hit = next((t for t, a, b in r['edges'] if a <= 2 and b <= 2), None); W.append(hit)
    print('   white water around the surfer by', {t: sum(w is not None and w <= t for w in W) for t in (1, 2, 3, 4, 5, 6)}, 'of', len(W))
