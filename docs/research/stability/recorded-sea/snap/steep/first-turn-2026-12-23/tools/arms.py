"""Several settings on the same surfers: how many are up, how many are saved and lost against one of them, and on how many waves.
python3 -I arms.py <base> files…   An arm is the face, and the right stick when a plan has it. A plan is the stance, the way and the script."""
import json, sys, collections, statistics as st, re, math
base = sys.argv[1]
SPLIT = '--caught' in sys.argv
if SPLIT: sys.argv.remove('--caught')
def caught(r):                                   # at 0.2 s after the stand, before the stick moves: has the wave got the board?
    c = r['climb'][min(2, len(r['climb']) - 1)]
    return c[2] >= 7 and (c[6] or 0) >= 1 and c[19] < .5
B = collections.defaultdict(dict)
for f in sys.argv[2:]:
    sea = re.search(r'(\d+)\.jsonl', f).group(1)
    for l in open(f):
        r = json.loads(l)
        if r['kind'] != 'approach' or not r['plan'] or r['end'] == 'cut off': continue
        p = r['plan']; t = p.get('trim', 0)
        arm = r['face'] + (f", right stick {t:+.1f}" if t else '')
        B[(sea, r['wave'], r['x'], p.get('stance') or 'R2', p['dir'], json.dumps(p.get('sticks')) if p.get('sticks') else '')][arm] = r
up = lambda r, t: r['end'] != 'fell' or r['up'] >= t
arms = sorted({a for v in B.values() for a in v}, key=lambda a: (a != base, a))
T = (1.5, 2.5, 4, 5.1)
def sign(a, b):
    n = a + b
    return min(1, 2 * sum(math.comb(n, i) for i in range(min(a, b) + 1)) / 2 ** n) if n else 1
for stance, part in [(s, p) for s in ('R2', 'L2', 'tall') for p in ((True, False) if SPLIT else (None,))]:
    q = {k: v for k, v in B.items() if k[3] == stance and all(a in v for a in arms) and (part is None or caught(v[base]) == part)}
    if not q: continue
    if part is not None: print('\nWAVE CAUGHT' if part else '\nNOT CAUGHT (slow, behind the crest or in the air as the surfer stands)', end='')
    print(f"\n{stance}: {len(q)} turns of {len({k[:3] for k in q})} surfers on {len({k[:2] for k in q})} waves in {len({k[0] for k in q})} seas")
    for a in arms:
        out = []
        for t in T:
            now = sum(up(v[a], t) for v in q.values())
            s = collections.Counter(k[:2] for k, v in q.items() if up(v[a], t) and not up(v[base], t))
            l = collections.Counter(k[:2] for k, v in q.items() if up(v[base], t) and not up(v[a], t))
            better = sum(1 for w in set(s) | set(l) if s[w] > l[w]); worse = sum(1 for w in set(s) | set(l) if l[w] > s[w])
            out.append(f"{t} s {now}" + ('' if a == base else f" (+{sum(s.values())}/-{sum(l.values())}; waves better {better}, worse {worse}, p {sign(better, worse):.2f})"))
        g = []
        for t in (1.2, 1.7, 2.2):
            i = round(t * 10)
            d = [v[a]['plan']['dir'] * (v[a]['climb'][i][0] - v[base]['climb'][i][0]) for v in q.values() if min(len(v[a]['climb']), len(v[base]['climb'])) > i and up(v[a], t) and up(v[base], t)]
            s = [v[a]['climb'][i][2] - v[base]['climb'][i][2] for v in q.values() if min(len(v[a]['climb']), len(v[base]['climb'])) > i and up(v[a], t) and up(v[base], t)]
            if d: g.append(f"{t} s {st.median(d):+.1f} deg {st.median(s):+.2f} m/s")
        print(f"  {a:<34} up {' | '.join(out)}" + ('' if a == base else f"\n  {'':<34} nose and speed {' | '.join(g)}"))
