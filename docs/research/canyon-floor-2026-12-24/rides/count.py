"""count.py <folder>: the rides of `turn.ts` on both floors, by the lines written in ../README.md before them. Runs are named <M|P|S><sea><t|c>.jsonl: Medium, Practice, Small; today's floor or the climbing one.
A surfer's life ends at the fall or when the crest is more than 2 m past them. The front is the steepest metre of the wave's front beside the surfer at the stand, read from `straight` (as in the surfer track's `medium7.py`)."""
import collections, json, os, statistics as st, sys
H = sys.argv[1].rstrip('/') + '/'
HANDS = ['along', 'quick', 'quickfree', 'pump', 'straight', 'pumpstraight']
R, runs, bad = [], [], 0
for name in sorted(os.listdir(H)):
    if not name.endswith('.jsonl'): continue
    run = name.split('.')[-2]; rows = [json.loads(line) for line in open(H + name)]
    if not any(d['kind'] == 'done' for d in rows): print('NOT FINISHED', run); continue
    head = rows[0]; assert (head['floor'] == 'climb') == (run[-1] == 'c'), run
    C = {k: i for i, k in enumerate(head['cols'])}; runs.append(run)
    ends = {(d['wave'], d['start'], d['style']): d for d in rows if d['kind'] == 'end'}
    fine = collections.defaultdict(list); last = {}
    for d in rows:
        if d['kind'] == 'p': fine[d['wave'], d['start'], d['style']].append(d['p'])
        elif d['kind'] == 'last': last[d['wave'], d['start'], d['style']] = d['rows']
    front = {(d['wave'], d['start']): d['w'][1][0] for d in rows if d['kind'] == 'w' and d['style'] == 'straight' and abs(d['tS']) < .03}
    for key, e in ends.items():
        if key[2] == 'check' and fine[key] != fine[key[0], key[1], 'straight']: bad += 1
        if e['stand'] is None or key[2] not in HANDS: continue
        fell = e['fell'] - e['stand'] if e['fell'] is not None else 99; lost = e['lost'] if e['lost'] is not None else 99
        life = min(fell, lost); p = fine[key]; rows_ = last.get(key, []) + p
        white = life < 6 and any((q[C['white']] or 0) > .15 and life - .5 <= q[0] <= life + .01 for q in rows_)
        # the turn: the first time the nose is 45 degrees round within 3 s of the stick (1 s), and still up half a second later
        round_ = next((q[0] for q in p if q[C['nose']] is not None and q[C['nose']] >= 45 and 1 <= q[0] <= 4), None)
        near = [q[1] for q in p if abs(q[0] - 2) < .03]
        R.append(dict(run=run, size=run[0], sea=run[1:-1], floor=run[-1], placed=e['placed'], start=key[1], hand=key[2], fell=fell, life=life, white=white,
                      front=front.get(key[:2]), turned=round_ is not None and life > round_ + .5, v=near[0] if near and life > 2 else None))
print('runs', *runs, '| a surfer who paddled in alone rides differently from the copy:', bad)
def line(rows):
    n = len(rows); flat = [r for r in rows if r['front'] is not None and r['front'] < 16]; early = [r for r in rows if r['life'] < 3]
    if not n: return 'nobody stood'
    f = [r['front'] for r in rows if r['front'] is not None]; v = [r['v'] for r in rows if r['v'] is not None]
    return (f"{n:3d} stood; front {st.median(f):4.1f} deg, under 16: {len(flat):2d}; early (3 s) {len(early):2d}, before 2.5 s {sum(r['life'] < 2.5 for r in rows):2d}, on a flat front {sum(r['life'] < 3 for r in flat):2d} of {len(flat)}, on a steeper {len(early) - sum(r['life'] < 3 for r in flat):2d} of {n - len(flat)};"
            f" down by 5 s {sum(r['life'] < 5 for r in rows):3d}, of these in white water {sum(r['white'] and r['life'] < 5 for r in rows):2d}; turned {sum(r['turned'] for r in rows):2d}; at 2 s {st.median(v) if v else float('nan'):.2f} m/s")
for size, title in (('M', 'Medium'), ('P', 'Practice'), ('S', 'Small')):
    for floor in 'tc':
        S = [r for r in R if r['size'] == size and r['floor'] == floor]
        if not S: continue
        print(f"\n{title}, {'today' if floor == 't' else 'climb'}, seas {','.join(sorted({r['sea'] for r in S}))}")
        print("  along, the owner's start ", line([r for r in S if r['hand'] == 'along' and r['start'] == 0]))
        for hand in HANDS: print(f"  {hand:12s} three starts ", line([r for r in S if r['hand'] == hand]))
        print('  all hands together       ', line(S))
# the same surfer on the same wave, by when the sea placed them
key = lambda r: (r['size'], r['sea'], r['start'], r['hand'])
for size in 'MPS':
    T = [r for r in R if r['size'] == size and r['floor'] == 't']; K = [r for r in R if r['size'] == size and r['floor'] == 'c']
    pairs = [(a, min(near, key=lambda b: abs(b['placed'] - a['placed']))) for a in T for near in [[b for b in K if key(b) == key(a) and abs(b['placed'] - a['placed']) <= 2]] if near]
    for hand in HANDS:
        P = [(a, b) for a, b in pairs if a['hand'] == hand]
        if not P: continue
        waves = lambda q: len({(a['sea'], round(a['placed'] / 5)) for a, _ in q})
        saved = [x for x in P if x[0]['life'] < 3 <= x[1]['life']]; hurt = [x for x in P if x[1]['life'] < 3 <= x[0]['life']]
        cured = [x for x in P if x[0]['front'] is not None and x[1]['front'] is not None and x[0]['front'] < 16 <= x[1]['front']]
        print(f"{size} {hand:12s} {len(P)} on both floors: early only today {len(saved)} ({waves(saved)} waves), early only on the new {len(hurt)} ({waves(hurt)}); front flat today and not on the new {len(cured)} ({waves(cured)} waves), of these early {sum(a['life'] < 3 for a, _ in cured)} -> {sum(b['life'] < 3 for _, b in cured)}")
# wave by wave, both floors: the front at the stand and how long the ride lasts (capped at 6 s), the surfers of one wave taken together
def order(d):
    n = len(d)
    if n < 3: return float('nan')
    rank = lambda v: [sum(b < a for b in v) + (sum(b == a for b in v) - 1) / 2 for a in v]
    x, y = rank([a for a, _ in d]), rank([b for _, b in d]); mx, my = st.mean(x), st.mean(y)
    down = (sum((a - mx) ** 2 for a in x) * sum((b - my) ** 2 for b in y)) ** .5
    return sum((a - mx) * (b - my) for a, b in zip(x, y)) / down if down else float('nan')
for size in 'MPS':
    T = [r for r in R if r['size'] == size and r['floor'] == 't' and r['front'] is not None]; K = [r for r in R if r['size'] == size and r['floor'] == 'c' and r['front'] is not None]
    pairs = [(a, min(near, key=lambda b: abs(b['placed'] - a['placed']))) for a in T for near in [[b for b in K if key(b) == key(a) and abs(b['placed'] - a['placed']) <= 2]] if near]
    for hands, title in ((['along'], 'along'), (['along', 'quick', 'quickfree', 'pump'], 'the four hands that turn')):
        W = collections.defaultdict(list)
        for a, b in pairs:
            if a['hand'] in hands: W[a['sea'], round(a['placed'] / 5)].append((a, b))
        if not W: continue
        rows = []
        for (sea, at), P in sorted(W.items()):
            rows.append((st.mean(a['front'] for a, _ in P), st.mean(b['front'] for _, b in P), st.mean(min(a['life'], 6) for a, _ in P), st.mean(min(b['life'], 6) for _, b in P), len(P),
                         *(sum(r['life'] < limit for r in side) for limit in (2.5, 3, 5) for side in ([a for a, _ in P], [b for _, b in P])), sea, at * 5))
        print(f"\n{size}, {title}, wave by wave: {len(rows)} waves; a steeper front with a longer ride, by rank: {order([(r[1] - r[0], r[3] - r[2]) for r in rows]):+.2f}")
        for low, high, name in ((2, 99, 'at least 2 degrees steeper'), (0.5, 2, '0.5 to 2 steeper'), (-99, 0.5, 'as today or flatter')):
            G = [r for r in rows if low <= r[1] - r[0] < high]
            if G: print(f"  {name}: {len(G)} waves, front {st.mean(r[0] for r in G):.1f} -> {st.mean(r[1] for r in G):.1f}, ride {st.mean(r[2] for r in G):.2f} -> {st.mean(r[3] for r in G):.2f} s, longer on {sum(r[3] > r[2] + .1 for r in G)}, shorter on {sum(r[3] < r[2] - .1 for r in G)}; down of {sum(r[4] for r in G)}: before 2.5 s {sum(r[5] for r in G)} -> {sum(r[6] for r in G)}, before 3 s {sum(r[7] for r in G)} -> {sum(r[8] for r in G)}, before 5 s {sum(r[9] for r in G)} -> {sum(r[10] for r in G)}; waves with anybody down before 3 s {sum(r[7] > 0 for r in G)} -> {sum(r[8] > 0 for r in G)}")
        if hands == ['along']:
            for r in rows: print(f"    sea {r[11]}, {r[12]:3d} s: front {r[0]:.1f} -> {r[1]:.1f}, ride {r[2]:.1f} -> {r[3]:.1f} s, down before 3 s {r[7]} -> {r[8]} of {r[4]}")
