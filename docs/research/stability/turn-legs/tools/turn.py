"""turn.py <A> <B> <hands,hands,...|all> <file.jsonl> ...: the seas of `arms.ts` (this folder's or order 11's), arm B against arm A, each kind of hands in a row and all of them together. The files' names begin with their sea
(`big_s1.jsonl`); several files of one sea are read together, so A may come from one and B from another.
Down by 2.5, 5 and 7 s after the stand from any cause, lost and saved at 5 s and on how many waves, and how many waves have fewer down at 5 s, more, and as many; how far the way of travel and the nose have come round 0.5, 1.0, 1.5 and 2.0 s after the stick went out (for two turns, the second), and the speed over
the ground 1, 2 and 3 s after, the middle of the pairs in which both stand; the push under the feet in the second after the stick, the middle ride's least and greatest; and how many came up the quick way after the turn.
A second table: the nose at 1.5, 2, 2.5, 3, 4 and 5 s after the stand, against where it was as the stick went out.
With `detail` last: every ride lost and saved, each with when it fell. With `down=7` last: lost and saved at 7 s in place of 5. With `pulses` last: how far the legs come up and go down in each pulse of the owner's pump, the middle ride."""
import json, os, re, sys
from collections import defaultdict
from statistics import median
A, B, HANDS = sys.argv[1:4]; FILES = [f for f in sys.argv[4:] if f.endswith('.jsonl')]; MORE = [f for f in sys.argv[4:] if not f.endswith('.jsonl')]
END = next((float(m[5:]) for m in MORE if m.startswith('down=')), 5.0)
wrap = lambda d: (d + 180) % 360 - 180
KEEP = ('crs', 'hd', 'vG', 'ld', 'fd', 'b', 'mg')
F, S, U = defaultdict(dict), {}, {}
for f in FILES:
    sea = re.match(r'[a-z]+_s\d+', os.path.basename(f))[0]
    for l in open(f):
        if l.startswith('{"kind":"f"'):
            d = json.loads(l)
            if d['script'].split(':')[3] in (A, B) and d['at'] and 'ld' in d: F[sea, d['wave'], d['script']][round(d['tS'] * 60)] = [d[q] for q in KEEP]
        elif l.startswith('{"kind":"summary"'):
            d = json.loads(l)
            if d['stand'] is not None: S[sea, d['wave'], d['script']] = d['fellAfterStand'] or 99
    if os.path.exists(f + '.legs'):
        for l in open(f + '.legs'): d = json.loads(l); U[sea, d['wave'], d['script']] = d.get('ups')
def stick(h):
    """When the stick goes out, s, how long it stays, and to which side of the script's."""
    if re.match(r'[hk]?m', h): return 3.5, 1.2, -1
    m = re.match(r'[hk]?e(\d+)', h); return (int(m[1]) / 10 if m else 1.0), 1.0, 1
rows = defaultdict(list)
for k in S:
    s, w, h, a = k[2].split(':'); other = (k[0], k[1], f'{s}:{w}:{h}:{B}')
    if a == A and other in S and (HANDS == 'all' or h in HANDS.split(',')): rows[s, h].append((k, other, {'left': 1, 'right': -1}.get(w, 0)))
def line(name, P):
    down = lambda i, t: sum(S[p[i]] <= t for p in P)
    lost = [p for p in P if S[p[0]] > END >= S[p[1]]]; won = [p for p in P if S[p[1]] > END >= S[p[0]]]; waves = lambda L: len({p[0][:2] for p in L})
    by = defaultdict(int)
    for p in P: by[p[0][:2]] += (S[p[0]] <= END) - (S[p[1]] <= END)
    count = f"{sum(v > 0 for v in by.values())}, {sum(v < 0 for v in by.values())}, {sum(v == 0 for v in by.values())}"
    out = []
    pairs = [(F[a], F[b], way * stick(a[2].split(':')[2])[2], round(stick(a[2].split(':')[2])[0] * 60)) for a, b, way in P if way]
    for q in (0, 1):
        for t in (30, 60, 90, 120):
            D = [side * (wrap(b[z + t][q] - b[z][q]) - wrap(a[z + t][q] - a[z][q])) for a, b, side, z in pairs if all(x in y for x in (z, z + t) for y in (a, b))]
            out.append(f'{median(D):+.1f}' if D else '-')
    n = [sum(all(x in y for x in (z, z + t) for y in (a, b)) for a, b, _, z in pairs) for t in (30, 60, 90, 120)]
    late = []
    for t in (90, 120, 150, 180, 240, 300):
        D = [(side * wrap(a[t][1] - a[z][1]), side * wrap(b[t][1] - b[z][1])) for a, b, side, z in pairs if t > z and all(x in y for x in (z, t) for y in (a, b))]
        late.append(f'{median(x for x, _ in D):.0f}, {median(y - x for x, y in D):+.1f} ({len(D)})' if D else '-')
    noses.append(f"| {name} | {' | '.join(late)} |")
    speed = []
    for t in (60, 120, 180):
        D = [b[z + t][2] - a[z + t][2] for a, b, _, z in pairs if z + t in a and z + t in b]; speed.append(f'{median(D):+.2f}' if D else '-')
    push = []
    for i in (0, 1):
        L = [[p[i][z + t][3] for t in range(61) if z + t in p[i]] for *p, _, z in pairs]; L = [x for x in L if len(x) > 40]
        push.append(f'{median(map(min, L)):.2f} to {median(map(max, L)):.2f}' if L else '-')
    up = [sum(any(abs(u[0] - sum(stick(p[i][2].split(':')[2])[:2])) < .3 for u in U.get(p[i]) or []) for p in P) if all(U.get(p[i]) is not None for p in P) else '?' for i in (0, 1)]
    print(f"| {name} | {len(P)} | {down(0, 2.5)} -> {down(1, 2.5)} | {down(0, 5)} -> {down(1, 5)} | {down(0, 7)} -> {down(1, 7)} | {len(lost)} ({waves(lost)}) / {len(won)} ({waves(won)}) | {count} | {', '.join(out[:4])} | {', '.join(out[4:])} | {', '.join(map(str, n))} | {', '.join(speed)} | {push[0]} -> {push[1]} | {up[0]} -> {up[1]} |")
    return lost, won
print(f'{A} -> {B}\n| hands | pairs | down by 2.5 s | by 5 s | by 7 s | lost / saved at {END:g} s (waves) | waves better, worse, equal | the way 0.5, 1, 1.5, 2 s after the stick, deg | the nose | pairs then | over the ground 1, 2, 3 s after, m/s | the push in the first second, body weights | up the quick way |\n' + '| --- ' * 13 + '|')
bad, noses = [], []
for (s, h), P in sorted(rows.items()): bad.append(line(h if s == 'crouch' else f'{s}, {h}', P))
if len(rows) > 1: line('**all**', [p for P in rows.values() for p in P])
print(f'\n| the nose, deg: {A}, and the change with {B} (pairs) | 1.5 s | 2 s | 2.5 s | 3 s | 4 s | 5 s |\n' + '| --- ' * 7 + '|', *noses, sep='\n')
if 'detail' in MORE:
    for i, n in enumerate(('lost', 'saved')):
        for L in bad:
            for p in L[i]: print(n, *p[0], '->', p[1][2].split(':')[3], S[p[0]], '->', S[p[1]])
if 'pulses' in MORE:
    print('\n| hands | R2 up at | pairs | the legs come up, cm | in s | and go down again, cm | in s |\n' + '| --- ' * 7 + '|')
    for (s, h), P in sorted(rows.items()):
        if 'pump' not in h: continue
        for n in range(4):
            a = 1.2 if n == 0 else 2.5 + 1.3 * (n - 1); b = 1.5 + 1.3 * n; Q = []
            for p in P:
                q = []
                for i in (0, 1):
                    r = F[p[i]]; i0, i1, i2 = round(a * 60), round(b * 60), round((b + 1) * 60)
                    if any(x not in r for x in range(i0, i2 + 1)): break
                    top = min(range(i0, i1 + 25), key=lambda x: r[x][4]); low = max(range(top, i2 + 1), key=lambda x: r[x][4])
                    way = r[i0][4] - r[top][4]; back = r[low][4] - r[top][4]
                    q.append((100 * way, next(x for x in range(i0, top + 1) if r[i0][4] - r[x][4] >= .9 * way) / 60 - a, 100 * back, next(x for x in range(top, low + 1) if r[x][4] - r[top][4] >= .9 * back) / 60 - b))
                if len(q) == 2: Q.append(q)
            if Q: print(f"| {h if s == 'crouch' else s + ', ' + h} | {a:.1f} s | {len(Q)} | " + ' | '.join(' -> '.join(f'{median(q[i][j] for q in Q):.{d}f}' for i in (0, 1)) for j, d in enumerate((1, 2, 1, 2))) + ' |')
