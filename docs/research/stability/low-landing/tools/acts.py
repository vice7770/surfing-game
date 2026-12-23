"""acts.py <folder with <sea>.jsonl of arms.ts and their .legs> [A=off B=low]: M4 to M6 of REGISTRATION.md on the seas of `arms.ts`, B against A, each kind of hands by itself.
Down at 5 s, lost and saved; the turn since the stick (the board's way, its nose) after 1.0, 1.5 and 2.0 s; the push under the feet from tS 0.3 to 1.5, greatest less least; and how far the legs go."""
import glob, json, os, re, sys
from collections import defaultdict
from statistics import median
R = sys.argv[1]; A, B = sys.argv[2:4] if len(sys.argv) > 3 else ('off', 'low')
wrap = lambda d: (d + 180) % 360 - 180
F, S, G = defaultdict(list), {}, {}
for f in sorted(glob.glob(f'{R}/*.jsonl')):
    sea = os.path.basename(f)[:-6]
    for l in open(f):
        if l.startswith('{"kind":"f"'): d = json.loads(l); F[sea, d['wave'], d['script']].append(d)
        elif l.startswith('{"kind":"summary"'):
            d = json.loads(l)
            if d['stand'] is not None: S[sea, d['wave'], d['script']] = d['fellAfterStand']
    for l in open(f + '.legs'): d = json.loads(l); G[sea, d['wave'], d['script']] = d['legs']
def at(L, t):
    i = round((t - L[0]['tS']) * 60); r = L[i] if 0 <= i < len(L) else None
    return r if r and r['at'] and abs(r['tS'] - t) < .009 else None
kinds = defaultdict(list)
for k in S:
    s, w, h, a = k[2].split(':')
    other = (k[0], k[1], f'{s}:{w}:{h}:{B}')
    if a == A and other in S: kinds[s, h].append((k, other, 1 if w == 'left' else -1 if w == 'right' else 0))
group = lambda h: re.sub(r'\d[ir]?$', '', h)
stick = lambda h: (lambda m: int(m[1]) / 10 if m else 1)(re.match(r'[hk]?e(\d)', h))
def report(name, P):
    down = lambda i, t: sum(S[p[i]] is not None and S[p[i]] <= t for p in P)
    up5 = lambda p, i: S[p[i]] is None or S[p[i]] > 5
    lost = [p for p in P if up5(p, 0) and not up5(p, 1)]; won = [p for p in P if up5(p, 1) and not up5(p, 0)]
    t0 = stick(P[0][0][2].split(':')[2])
    out = []
    for q in ('crs', 'hd'):
        for t in (1, 1.5, 2):
            D, O = [], []
            for a, b, way in P:
                if not way: continue
                w = [at(F[x], y) for x in (a, b) for y in (t0, t0 + t)]
                if None in w: continue
                x, y = way * wrap(w[1][q] - w[0][q]), way * wrap(w[3][q] - w[2][q]); O.append(x); D.append(y - x)
            out.append(f'{median(O):.1f} {median(D):+.1f} ({len(D)})' if D else '-')
    sw = [[], []]
    for a, b, _ in P:
        x = [[r['ld'] for r in F[k] if .3 - 1e-6 <= r['tS'] <= 1.5 + 1e-6 and r['at']] for k in (a, b)]
        if min(map(len, x)) >= 70: [sw[i].append(max(x[i]) - min(x[i])) for i in (0, 1)]
    leg = [[(min if j % 2 == 0 else max)(G[p[i]][0][j] for p in P) for j in range(6)] for i in (0, 1)]
    print(f"| {name} | {len(P)} | {down(0, 2.5)} -> {down(1, 2.5)} | {down(0, 5)} -> {down(1, 5)} | {len(lost)} / {len(won)} | " + ' | '.join(out) + f" | {median(sw[0]):.2f} -> {median(sw[1]):.2f} ({len(sw[0])}) | " + ' -> '.join(f'{l[0]:+.3f}..{l[1]:+.3f}, {l[4]:.3f}..{l[5]:.3f}' for l in leg) + ' |' if sw[0] else name)
    return lost, won
print(f'{A} -> {B}\n| hands | pairs | down by 2.5 s | by 5 s | lost / saved at 5 s | way 1.0 s | 1.5 s | 2.0 s | nose 1.0 s | 1.5 s | 2.0 s | the push, 0.3 to 1.5 s: greatest less least | the leg past its joints\' middle and the body over the feet, to 1.5 s, m |\n' + '| --- ' * 13 + '|')
names = {}
for (s, h), P in sorted(kinds.items()): names.setdefault((s, group(h)), []).append((h, P))
bad = []
for (s, g), L in names.items():
    bad += [report(f'**{s}, {g}**', [p for _, P in L for p in P])] if L else []
    if len(L) > 1: [report(f'- {h}', P) for h, P in L]
for lost, won in bad:
    for n, X in (('lost', lost), ('saved', won)):
        for a, b, _ in X: print(n, a, S[a], '->', S[b])
