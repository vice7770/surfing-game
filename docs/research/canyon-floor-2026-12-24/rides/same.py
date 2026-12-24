"""same.py <folder> [<the surfer track's ends.jsonl> ...]: what `count.py`'s totals can't show (written after seas 1 to 3 were in).
The waves that were ridden on both floors, set side by side; who stood up late, on a wave after their own; and today's rides against the surfer track's."""
import collections, glob, json, os, statistics as st, sys
H = sys.argv[1].rstrip('/') + '/'; TURN = ('along', 'quick', 'quickfree', 'pump'); LATE = 11
life = lambda e: min(e['fell'] - e['stand'] if e['fell'] is not None else 99, e['lost'] if e['lost'] is not None else 99)
DATA = {}
for name in sorted(glob.glob(H + '*.jsonl')):
    rows = [json.loads(line) for line in open(name)]; C = {k: i for i, k in enumerate(rows[0]['cols'])}
    fine, last, ends = collections.defaultdict(dict), {}, {}
    for d in rows:
        if d['kind'] == 'p': fine[d['wave'], d['start'], d['style']][round(d['p'][0] * 20)] = d['p']
        elif d['kind'] == 'last': last[d['wave'], d['start'], d['style']] = d['rows']
        elif d['kind'] == 'end': ends[d['wave'], d['start'], d['style']] = d
    DATA[os.path.basename(name).split('.')[-2]] = C, fine, last, ends
def wet(C, fine, last, k, e):
    n = life(e); return n < 5 and any((q[C['white']] or 0) > .15 and n - .5 <= q[0] <= n + .01 for q in last.get(k, []) + list(fine[k].values()))
track = {}
for name in sys.argv[2:]:
    for line in open(name):
        d = json.loads(line)
        if d['kind'] == 'end': track[d['run'], d['wave'], d['start'], d['style']] = d
if track:
    told = [all(e[k] == u[k] for k in ('placed', 'stand', 'fell', 'lost', 'cause')) for run in DATA if run[-1] == 't' for key, e in DATA[run][3].items() for u in [track.get((run[:-1] + 'n',) + key)] if u]
    print(f"today's surfers who are also in the surfer track's runs: {len(told)}, the same {sum(told)}")
    E = [d for k, d in track.items() if k[0][0] == 'M' and k[0][-1] == 'n' and k[2] == 0 and k[3] == 'along' and d['stand'] is not None]
    late = [d for d in E if d['stand'] > LATE]
    print(f"the surfer track's own count, Medium, owner's start: {sum(life(d) < 3 for d in E)} of {len(E)} early; stood up more than {LATE} s after being placed: {len(late)}, early {sum(life(d) < 3 for d in late)}; the others {len(E) - len(late)}, early {sum(life(d) < 3 for d in E if d not in late)}")
for size in 'MPS':
    runs = sorted({r[:-1] for r in DATA if r[0] == size and r[:-1] + 't' in DATA and r[:-1] + 'c' in DATA})
    if not runs: continue
    print(f"\n{size}, seas {','.join(r[1:] for r in runs)}")
    for f, title in (('t', 'today'), ('c', 'climb')):
        R = [e for r in runs for k, e in DATA[r + f][3].items() if e['stand'] is not None and k[2] in TURN]; late = [e for e in R if e['stand'] > LATE]
        print(f"  {title}, the four hands that turn: stood late {len(late)}, early falls {sum(life(e) < 3 for e in late)}; the others {len(R) - len(late)}, early falls {sum(life(e) < 3 for e in R if e['stand'] <= LATE)}")
    same = []
    for r in runs:
        T, K = DATA[r + 't'][3], DATA[r + 'c'][3]
        for (w, s, hand), a in T.items():
            if a['stand'] is None: continue
            near = [(abs(b['placed'] - a['placed']), v) for (v, z, h), b in K.items() if z == s and h == hand and b['stand'] is not None and abs(b['placed'] - a['placed']) <= 2]
            if near: same.append((r, w, min(near)[1], s, hand))
    print(f"  waves ridden on both floors: {len({x[:2] for x in same})}")
    for hands, title in ((('along',), 'along'), (TURN, 'four hands that turn'), (('straight', 'pumpstraight'), 'straight')):
        P = [x for x in same if x[4] in hands]; n = collections.Counter()
        for r, w, v, s, hand in P:
            for f, k in (('t', (w, s, hand)), ('c', (v, s, hand))):
                C, fine, last, ends = DATA[r + f]; e = ends[k]; n[f, 3] += life(e) < 3; n[f, 5] += life(e) < 5; n[f, 'wet'] += wet(C, fine, last, k, e)
        print(f"  {title}, {len(P)} surfers: early {n['t', 3]} -> {n['c', 3]}, down by 5 s {n['t', 5]} -> {n['c', 5]}, of these in white water {n['t', 'wet']} -> {n['c', 'wet']}")
    for hand in ('along', 'pump', 'straight'):
        for col, name in (('v', 'speed, m/s'), ('nose', 'nose round, deg'), ('crestSpeed', "the wave's own speed, m/s")):
            out = []
            for t in (.5, 1, 2, 3):
                W, A = collections.defaultdict(list), []
                for r, w, v, s, h in same:
                    if h != hand: continue
                    C, ft, *_ = DATA[r + 't']; fc = DATA[r + 'c'][1]; a, b = ft[w, s, h].get(round(t * 20)), fc[v, s, h].get(round(t * 20))
                    if a and b and a[C[col]] is not None and b[C[col]] is not None: W[r, w].append(b[C[col]] - a[C[col]]); A.append(a[C[col]])
                D = [st.mean(d) for d in W.values()]
                if D: out.append(f"{t} s {st.median(A):.1f} {st.mean(D):+.2f} (lower on {sum(d < 0 for d in D)} of {len(D)} waves)")
            print(f"    {hand}, {name}, today and the change: " + '; '.join(out))
