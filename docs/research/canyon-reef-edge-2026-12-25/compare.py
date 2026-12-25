"""compare.py <folder>: the runs of `sea.ts`, each floor against today's, by the lines written in README.md before them. Runs are named <game|film>.B<sea><t|e|h>.jsonl: the game's 64 wave parts or the films' 24; today's floor, `edge`, `edge14`.
Everything that has a place along the reef is told for the whole reef and for its two halves: near (x 5 and more, toward the surfer's start) and far (less than x 5)."""
import json, math, os, statistics as st, sys
F = sys.argv[1].rstrip('/') + '/'
M = lambda v: st.median(v) if v else float('nan')
P = lambda v, q: sorted(v)[min(len(v) - 1, int(q * len(v)))] if v else float('nan')
edge = lambda x: -150 + (55 - x) * math.tan(math.radians(42))   # the reef's edge, as `canyonReefEdgeZ`
FLOORS = {'t': 'today', 'e': 'edge', 'h': 'edge14'}
HALVES = [('whole reef', -1e9, 1e9), ('near half', 5, 1e9), ('far half', -1e9, 5)]
runs = {}
for name in sorted(os.listdir(F)):
    if not name.endswith('.jsonl'): continue
    kind, tag = name.split('.')[-3:-1]
    if kind not in ('game', 'film'): continue
    rows = [json.loads(l) for l in open(F + name)]
    if rows[-1]['kind'] != 'done': print('NOT FINISHED', name); continue
    head = rows[0]; assert head['floor'] == FLOORS[tag[-1]] and head['seed'] == int(tag[1:-1]) and head['face'] == 'steep' and head['pace'] == 'half', name
    W = {}
    for r in rows:
        if r['kind'] == 'wall': W.setdefault(r['id'], []).append(r)
    start = {k: [v for r in rows if r['kind'] == 'start' for v in r[k]] for k in ('eta', 'u', 'w')}; t0 = next(r['t'] for r in rows if r['kind'] == 'start') - .95
    runs[kind, head['seed'], tag[-1]] = dict(xs=head['xs'], parts=head.get('parts', 24), W=W, start=start, t0=t0, lines=[(r['t'], r['cols']) for r in rows if r['kind'] == 'crests'], span=(rows[1]['t'], rows[-2]['t']))
STEP = .05
up = lambda r: r['at'][0][1] >= .9
whole = lambda R: STEP * sum(map(up, R))
def twins(A, B):
    """The same waves on the other floor, one to one: {today's wave: the other's}. Two belong together when their white's end and crest stay near to each other over the time both are there; the longest time together is taken first."""
    pairs = []
    for i, R in A.items():
        at = {round(r['t'] / STEP): r for r in R if r['z'] is not None}
        for j, Q in B.items():
            d = [(abs(q['x'] - at[k]['x']), abs(q['z'] - at[k]['z'])) for q in Q if q['z'] is not None and (k := round(q['t'] / STEP)) in at]
            if len(d) >= 10 and M([b for _, b in d]) <= 8 and M([a for a, _ in d]) <= 15: pairs.append((-len(d), M([a for a, _ in d]), i, j))
    out = {}
    for _, _, i, j in sorted(pairs):
        if i not in out and j not in out.values(): out[i] = j
    return out
say = lambda v, n=2: '-' if v is None or v != v else f'{v:.{n}f}'
ok = lambda v: 'holds' if v else 'FAILS'
def part(R, a, b): return [r for r in R if a <= r['x'] < b]
def moment(A, B, a, b):
    print(f'  {a}-{b} s'); same = twins(A['W'], B['W'])
    for i, R in A['W'].items():
        now = [r for r in R if a <= r['t'] <= b and up(r)]
        if len(now) * STEP < .5 * (b - a): continue
        j = same.get(i); there = B['W'].get(j, []); Q = {round(r['t'] / STEP): r for r in there}
        print(f"    wave {i} (white's end x {now[0]['x']:.0f} to {now[-1]['x']:.0f}) -> {j}")
        for title, lo, hi in HALVES:
            R1 = part(now, lo, hi); both = [(r, Q[k]) for r in R1 if (k := round(r['t'] / STEP)) in Q]
            if len(R1) < 6: continue
            if not both: print(f'      {title}: no wall there'); continue
            H = [(M([r['at'][n][0] for r, _ in both if r['at'][n][0] is not None]), M([q['at'][n][0] for _, q in both if q['at'][n][0] is not None])) for n in range(3)]
            deg = [(M([r['at'][n][2] for r, _ in both if r['at'][n][2] is not None]), M([q['at'][n][2] for _, q in both if q['at'][n][2] is not None])) for n in range(4)]
            dx = [q['x'] - r['x'] for r, q in both]; dz = [q['z'] - r['z'] for r, q in both if q['z'] is not None]; far = [math.hypot(q['x'] - r['x'], q['z'] - r['z']) for r, q in both if q['z'] is not None]
            print(f"      {title}, {len(R1) * STEP:.1f} s: height {say(H[0][0])} -> {say(H[0][1])} m, {say(H[0][1] / H[0][0])} ({ok(H[0][1] >= .95 * H[0][0])}); 2 and 4 m ahead {say(H[1][0])} -> {say(H[1][1])}, {say(H[2][0])} -> {say(H[2][1])}")
            print(f"        steepest at 0/2/4/8 m: {'/'.join(say(x, 0) for x, _ in deg)} -> {'/'.join(say(y, 0) for _, y in deg)} deg; at 0, 2 and 4 m off by {', '.join(f'{y - x:+.1f}' for x, y in deg[:3])} ({ok(all(abs(y - x) <= 2 for x, y in deg[:3]))}); whole in {100 * sum(up(q) for _, q in both) / len(R1):.0f} % of these seconds")
            print(f"        white's end at the same second: along the beach {say(M(dx), 1)} m (furthest {say(max(dx, key=abs), 1)}), toward the beach {say(M(dz), 1)} (furthest {say(max(dz, key=abs), 1)}); middle distance {say(M(far), 1)} m ({ok(M(far) <= 2)})")
        print(f"      this wave's wall whole in all, whole reef / near / far: {' / '.join(say(whole(part(R, lo, hi)), 1) for _, lo, hi in HALVES)} -> {' / '.join(say(whole(part(there, lo, hi)), 1) for _, lo, hi in HALVES)} s, {say(whole(there) / whole(R))} ({ok(whole(there) >= .9 * whole(R))})")
def walls(A, B):
    same = twins(A['W'], B['W']); used = set(same.values()); lost = 0
    print("  wave: whole, s (near + far half); height at the white's end while whole, m; steepest, deg; from s at x, to x")
    def tell(R):
        w = [r for r in R if up(r)]
        return f"{whole(R):4.1f} s ({whole(part(R, 5, 1e9)):.1f} + {whole(part(R, -1e9, 5)):.1f}) {M([r['at'][0][0] for r in w]):.2f} m {M([r['at'][0][2] for r in w]):.0f} deg, {w[0]['t']:.1f} s x {w[0]['x']:.0f} to {w[-1]['x']:.0f}" if w else f"never whole (share up to {max(r['at'][0][1] for r in R):.2f})"
    n = [sum(whole(R) >= 2 for R in S['W'].values()) for S in (A, B)]; T = [[sum(whole(part(R, lo, hi)) for R in S['W'].values()) for _, lo, hi in HALVES] for S in (A, B)]
    for i, R in A['W'].items():
        Q = B['W'].get(same.get(i), [])
        if whole(R) < 1 and whole(Q) < 1: continue
        gone = whole(R) >= 2 and whole(Q) < 1; lost += gone
        print(f"    {i:3d}: {tell(R)} -> {tell(Q) if Q else 'not there'}{'  LOST' if gone else ''}")
    new = [(i, R) for i, R in B['W'].items() if i not in used and whole(R) >= 1]; close = min([math.hypot(r['x'] - 105, r['z'] + 225) for R in B['W'].values() for r in R if r['z'] is not None and r['at'][0][1] >= .5] or [float('nan')])
    for i, R in new: print(f"    new {i}: {tell(R)}")
    print(f"  walls whole for 2 s and more: {n[0]} -> {n[1]}; whole in all (near + far half) {T[0][0]:.0f} ({T[0][1]:.0f} + {T[0][2]:.0f}) -> {T[1][0]:.0f} ({T[1][1]:.0f} + {T[1][2]:.0f}) s; lost {lost} ({ok(not lost)}); new {len(new)}; the nearest any wall comes to the surfer's start: {close:.0f} m ({ok(not close < 10)})")
def places(sets):
    """The two walls of a wave with the white's end at the same place, x by x, over all the waves of these seas: how high the other floor's is against today's, how much steeper, and how much later it comes there. Not one of the lines; it shows where along the reef the change is felt."""
    by = {}
    def at(R):
        out = {}
        for r in R:
            if r['at'][0][0] is not None and r['at'][0][2] is not None: out.setdefault(10 * round(r['x'] / 10), []).append(r)
        return {x: (M([r['at'][0][0] for r in v]), M([r['at'][0][2] for r in v]), M([r['t'] for r in v]), max(r['at'][0][1] for r in v)) for x, v in out.items() if len(v) >= 6}
    for A, B in sets:
        for i, j in twins(A['W'], B['W']).items():
            P1, P2 = at(A['W'][i]), at(B['W'][j])
            for x in P1:
                if x in P2 and P1[x][3] >= .9 and -50 <= x <= 50: by.setdefault(x, []).append((P2[x][0] / P1[x][0], P2[x][1] - P1[x][1], P2[x][2] - P1[x][2], P1[x][0], P2[x][3] >= .9))
    print('  by place, all waves whole there today: height against today, middle (worst tenth); steepest, deg; later by, s; still whole')
    for x, v in sorted(by.items(), reverse=True): print(f"    x {x:4d}: {len(v):2d} waves, {M([q[3] for q in v]):.2f} m today: {M([q[0] for q in v]):.2f} ({P([q[0] for q in v], .1):.2f}); {M([q[1] for q in v]):+.1f} ({P([q[1] for q in v], .1):+.1f}); {M([q[2] for q in v]):+.2f}; {sum(q[4] for q in v)}")
def follow(cols, i0, c, step=6.0):
    L = {i0: c}
    for s in (-1, 1):
        z = c[0]; i = i0
        while 0 <= i + s < len(cols):
            i += s; near = [k for k in cols[i] if abs(k[0] - z) <= step]
            if not near: break
            k = min(near, key=lambda k: abs(k[0] - z)); z = k[0]; L[i] = k
    return L
def slopes(L, xs):
    """The crest's angle to the beach over each 40 m of it between x -90 and 90, where it has not come to the reef's edge line yet, deg."""
    out = {}
    for i in L:
        w = [k for k in range(i - 4, i + 5)]
        if any(k not in L or not -90 <= xs[k] <= 90 or L[k][0] > edge(xs[k]) or L[k][0] < -215 for k in w): continue
        z = [L[k][0] for k in w]; m = sum(z) / 9; out[i] = math.degrees(math.atan(sum((k - 4) * (v - m) for k, v in enumerate(z)) / 60 / 5))
    return out
def crests(A, B):
    xs = A['xs']; i0 = xs.index(60); D = []
    for (t, p), (u, q) in zip(A['lines'], B['lines']):
        assert abs(t - u) < .02
        for c in p[i0]:
            if not -215 <= c[0] <= edge(60) or c[1] < .5: continue
            near = [d for d in q[i0] if abs(d[0] - c[0]) <= 4]
            if not near: continue
            X, Y = slopes(follow(p, i0, c), xs), slopes(follow(q, i0, min(near, key=lambda d: abs(d[0] - c[0]))), xs)
            D += [(xs[i], Y[i] - X[i], abs(X[i]), abs(Y[i])) for i in X if i in Y]
    for title, lo, hi in [('x -90 to 90', -1e9, 1e9), ('near half and before it', 5, 1e9), ('far half and past it', -1e9, 5)]:
        v = [q for q in D if lo <= q[0] < hi]; d = [abs(q[1]) for q in v]
        if v: print(f"  (c) {title}, {len(v)} stretches of 40 m: off today's by {M(d):.2f} deg in the middle, {P(d, .9):.2f} nine in ten, {P(d, .99):.2f} 99 in 100, {max(d):.1f} most ({ok(P(d, .9) <= 2)}); the crest's own angle to the beach, middle / nine in ten {M([q[2] for q in v]):.2f} / {P([q[2] for q in v], .9):.2f} -> {M([q[3] for q in v]):.2f} / {P([q[3] for q in v], .9):.2f} deg")
    by = {}
    for x, d, *_ in D: by.setdefault(20 * round(x / 20), []).append(d)
    print('      by x, middle (with its sign) and nine in ten (without), deg: ' + '; '.join(f"{x}: {M(v):+.2f}, {P([abs(q) for q in v], .9):.2f}" for x, v in sorted(by.items())))
def caught(A, B):
    e, f, w, v = A['start']['eta'], B['start']['eta'], A['start']['w'], B['start']['w']; n = min(len(e), len(f)); rows = []; k = 1
    while k < n - 1:
        if e[k] >= max(e[max(0, k - 40):k + 41]) and e[k] - min(e[max(0, k - 100):k + 1]) >= .72:
            a = max(0, k - 100); H = lambda s: max(s[max(0, k - 20):min(n, k + 21)]) - min(s[a:k + 1]); S = lambda s: max(s[max(0, k - 20):min(n, k + 21)])
            rows.append((A['t0'] + k * STEP, H(e), H(f), S(w), S(v))); k += 40
        k += 1
    dh = [abs(b / a - 1) * 100 for _, a, b, _, _ in rows]; dv = [abs(d / c - 1) * 100 for *_, c, d in rows]
    print(f"  (d) at x 105, 225 m out, {len(rows)} waves of 0.72 m and more ({min(r[1] for r in rows):.2f} to {max(r[1] for r in rows):.2f} m): height off by {M(dh):.2f} % in the middle, {max(dh):.2f} most; highest speed toward the beach {M(dv):.2f} %, {max(dv):.2f} most ({ok(max(dh + dv) <= 3)}); any moment: water height {max(abs(a - b) for a, b in zip(e, f)) * 100:.1f} cm, speed {max(abs(a - b) for a, b in zip(w, v)):.2f} m/s")
def tracks(A):
    """Each crest followed in its column, x -45 to 50: (x, when it passes 190 m out, [(t, z, height over the low water ahead, white)]). The nearest go together first; a wave of two humps whose top jumps to the front one is found again up to 10 m on, if no other wave has that crest, or if that hump has been followed as a crest of its own since after the 190 m."""
    for i, x in enumerate(A['xs']):
        if not -45 <= x <= 50: continue
        live = []
        for t, cols in A['lines']:
            C = cols[i]; open_ = [q for q in live if 0 < t - q[-1][0] <= .6]; free = set(range(len(C)))
            for far in (5, 10):
                for _, a, k in sorted((abs(C[k][0] - q[-1][1] - 6.4 * (t - q[-1][0])), a, k) for a, q in enumerate(open_) for k in free if -.5 <= C[k][0] - q[-1][1] <= far):
                    if k in free and open_[a][-1][0] < t: open_[a].append((t, C[k][0], C[k][1], C[k][3])); free.discard(k)
            live += [[(t, C[k][0], C[k][1], C[k][3])] for k in sorted(free)]
        for q in live:
            on = next(((a, b) for a, b in zip(q, q[1:]) if a[1] <= -190 < b[1]), None)
            for _ in range(4):   # its front hump was followed as a crest of its own before the rear one ended
                more = min(([r for r in p if r[0] > q[-1][0]] for p in live if on and p is not q and p[0][1] > -190 and any(0 < r[0] - q[-1][0] <= .6 and 0 <= r[1] - q[-1][1] <= 10 for r in p)), key=lambda p: p[0][1], default=None)
                if more: q = q + more
            if on: a, b = on; yield x, a[0] + (b[0] - a[0]) * (-190 - a[1]) / (b[1] - a[1]), q
def heights(A):
    """Each wave at the reef: {its clock: [(x, approach, step)]}, one height a column: the most over the low water ahead, 12 to 25 m before the edge and from there to 2 m past it."""
    waves = {}
    for x, clock, q in tracks(A):
        E = edge(x); near = [r[2] for r in q if E - 25 <= r[1] <= E - 12]; step = [r[2] for r in q if E - 12 < r[1] <= E + 2]
        if near and step: waves.setdefault(min(waves, key=lambda k: abs(k - clock)) if waves and min(abs(k - clock) for k in waves) < 2 else clock, []).append((x, max(near), max(step)))
    return {k: v for k, v in sorted(waves.items()) if len(v) >= 14}
def way(A):
    """Where each wave of 0.72 m and more on the approach is first white, column by column, and what is left of it 30 and 45 m past the reef's edge line: {x: [(its clock, z, (height, white) at 30 m, at 45 m)]}, z None if it never is."""
    out = {}
    for x, clock, q in tracks(A):
        E = edge(x); near = [r[2] for r in q if E - 25 <= r[1] <= E - 12]
        if not near or max(near) < .72 or q[-1][1] < E: continue
        z = q[0][1] if q[0][3] >= .5 else next((a[1] + (b[1] - a[1]) * (.5 - a[3]) / (b[3] - a[3]) for a, b in zip(q, q[1:]) if a[3] < .5 <= b[3]), None)
        def past(line):
            on = next(((a, b) for a, b in zip(q, q[1:]) if a[1] <= line < b[1]), None)
            if on is None: return None
            a, b = on; f = (line - a[1]) / (b[1] - a[1]); return a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f
        out.setdefault(x, []).append((clock, z, past(E + 30), past(E + 45)))
    return out
def asked(sets):
    """What the owner will ask: where the waves break and what the water between the reef and the beach does, today's wave and the same one on the other floor."""
    V = []
    for A, B in sets:
        now, new = way(A), way(B)
        for x in now:
            for r in now[x]:
                q = min(new.get(x, []), key=lambda q: abs(q[0] - r[0]), default=None)
                if q and abs(q[0] - r[0]) < 1: V.append((x, r, q))
    for title, lo, hi in HALVES:
        S = [v for v in V if lo <= v[0] < hi]; d = [q[1] - r[1] for _, r, q in S if r[1] is not None and q[1] is not None]
        if not d: continue
        print(f"  where they break, {title}, {len(S)} places on waves: {M(d):+.1f} m in the middle (+ is nearer to the beach), a tenth over {P(d, .9):+.1f}, a tenth under {P(d, .1):+.1f}; today {M([r[1] - edge(x) for x, r, _ in S if r[1] is not None]):+.1f} m from the reef's edge line, now {M([q[1] - edge(x) for x, _, q in S if q[1] is not None]):+.1f}; never white {sum(r[1] is None for _, r, _ in S)} -> {sum(q[1] is None for *_, q in S)}")
        for k, m in ((2, 30), (3, 45)):
            a, b = [r[k] for _, r, _ in S if r[k]], [q[k] for *_, q in S if q[k]]
            if not a or not b: print(f"    {m} m past the edge: no waves"); continue
            h1, h2, w1, w2 = M([v[0] for v in a]), M([v[0] for v in b]), 100 * sum(v[1] >= .5 for v in a) / len(a), 100 * sum(v[1] >= .5 for v in b) / len(b)
            print(f"    {m} m past the edge: a crest of 0.25 m and more in {len(a)} -> {len(b)} of {len(S)} places, {h1:.2f} -> {h2:.2f} m high, still white in {w1:.0f} -> {w2:.0f} % ({'changes' if abs(h2 / h1 - 1) > .1 or abs(w2 - w1) > 10 else 'as today'})")
def reef(sets):
    all_ = {f: heights(A) for f, A in sets.items()}; T = all_['t']
    print("  heights at the reef, crest over the low water ahead, middle of its 20 places (best place): 12 to 25 m before the edge | over the step")
    for k in T:
        line = []
        for f, X in all_.items():
            j = min(X, key=lambda q: abs(q - k), default=None); q = X[j] if j is not None and abs(j - k) < 1.5 else None
            line.append(f"{FLOORS[f]} {M([a for _, a, _ in q]):.2f} ({max(a for _, a, _ in q):.2f}) | {M([b for *_, b in q]):.2f} ({max(b for *_, b in q):.2f})" if q else f"{FLOORS[f]} -")
        print(f"    {k:5.1f} s: " + ';  '.join(line))
    for f, X in all_.items():
        for title, lo, hi in HALVES:
            V = [[q for q in v if lo <= q[0] < hi] for v in X.values()]; V = [v for v in V if v]; a, b = [M([q[1] for q in v]) for v in V], [M([q[2] for q in v]) for v in V]
            print(f"    {FLOORS[f]:7s} {title:10s} {len(V)} waves: before the step median {M(a):.2f}, best {max(a):.2f} (best place {max(q[1] for v in V for q in v):.2f}); over the step median {M(b):.2f}, best {max(b):.2f} (best place {max(q[2] for v in V for q in v):.2f}); waves of 2.3 m and more before the step {sum(v >= 2.3 for v in a)}, of 2.2 {sum(v >= 2.2 for v in a)}, of 2.0 {sum(v >= 2 for v in a)}")
MOMENTS = {1: [(58, 61)], 2: [(83.3, 86.3), (87, 90)]}
if __name__ == '__main__':
    for kind, title in (('film', "the films' sea, 24 wave parts"), ('game', "the game's sea, 64 wave parts")):
        for sea in (1, 2, 3):
            if (kind, sea, 't') not in runs: continue
            A = runs[kind, sea, 't']; print(f"\n==== Big {sea}, {title} ({A['parts']}), {A['span'][0]:.0f} to {A['span'][1]:.0f} s")
            for f in 'eh':
                B = runs.get((kind, sea, f))
                if not B: continue
                print(f"\n-- today -> {FLOORS[f]}")
                if kind == 'film' and sea in MOMENTS:
                    print('  (a) the approved moments')
                    for a, b in MOMENTS[sea]: moment(A, B, a, b)
                print('  (b) all walls'); walls(A, B); crests(A, B); caught(A, B)
            print(); reef({f: runs[kind, sea, f] for f in 'teh' if (kind, sea, f) in runs})
        for f in 'eh':
            pairs = [(runs[kind, sea, 't'], runs[kind, sea, f]) for sea in (1, 2, 3) if (kind, sea, 't') in runs and (kind, sea, f) in runs]
            if pairs: print(f"\n==== {title}, {len(pairs)} seas together: today -> {FLOORS[f]}"); places(pairs); asked(pairs)
