"""hand.py <folder> [--try]: reads the searches of REGISTRATION.md (S-<B|M><sea><part>.jsonl) and lays the best ride found on each wave beside today's 18 hands.
It refuses while one of the 29 waves is missing or a file is not whole. --try: any seas, for a test on water that isn't counted. --prove=<folder>: the found rides ridden again as plain hands (R-<B|M><sea><part>.jsonl)."""
import glob, json, os, re, sys
from collections import defaultdict

folder, trying = sys.argv[1], '--try' in sys.argv; prove = next((a[8:] for a in sys.argv if a.startswith('--prove=')), None)
WAVES = {('M', 1): [1, 3, 4, 5, 6], ('M', 2): [6, 7, 8, 9, 10, 11, 12, 13], ('M', 3): [3, 4, 5], ('B', 1): [1, 3, 8], ('B', 2): [4, 5, 6, 8, 11, 15], ('B', 3): [2, 3, 6, 12]}   # order 21's 29 waves
LOST = {('M', 1, 1), ('M', 1, 5), ('M', 1, 6), ('M', 2, 7), ('M', 2, 9), ('M', 2, 10), ('M', 2, 12), ('M', 2, 13), ('M', 3, 4), ('M', 3, 5)}   # all 18 hands of today down by 5.1 s
TODAY = re.compile(r'^(r2|l2|p[236][ir])-[\d.]+$'); DRIVE = re.compile(r'^(line|surf)')
CAP, MORE, TURN_BY = 10.0, 2.0, 3.2

ends, found, best = defaultdict(dict), {}, defaultdict(list)
for f in sorted(glob.glob(os.path.join(folder, 'S-*.jsonl'))):
    z, sea = re.match(r'S-([BM])(\d+)', os.path.basename(f)).groups(); done = False
    for l in open(f):
        d = json.loads(l); at = (z, int(sea), d.get('wave'))
        if d['kind'] == 'control': assert (d['swell'][0].upper(), d['seed']) == at[:2], f
        elif d['kind'] == 'end' and d['stand'] is not None: ends[at][d['style']] = d
        elif d['kind'] == 'ended': assert at not in found, at; found[at] = d['all']
        elif d['kind'] == 'best': best[at].append(d)
        elif d['kind'] == 'done': done = True
    if not done: sys.exit(f'{os.path.basename(f)} is not whole')
want = {(z, s, w) for (z, s), W in WAVES.items() for w in W}
if not trying and set(found) != want: sys.exit(f'waves missing: {sorted(want - set(found))}, not asked for: {sorted(set(found) - want)}')

def ride(e):
    """How long, how long after the nose first came 45 deg round (0 if the first turn was never finished), how far along the wave."""
    t = [x for x in (None if e['fell'] is None else e['fell'] - e['stand'], e['lost']) if x is not None]; T = min(min(t) if t else CAP, CAP)
    return T, max(0.0, T - e['turned']) if e['turned'] is not None and T - e['turned'] >= 0.5 else 0.0, e['along']
def copy(x):
    plan, T, how, turned, far, nose, start = x; T = CAP if T is None else min(T, CAP)
    return dict(plan=(start + ' > ' if start else '') + plan.lstrip('.'), T=T, A=T - turned if T - turned >= 0.5 and turned <= TURN_BY else 0.0, far=far, along=(nose or 0) >= 30)

rows = []
for at in sorted(found):
    z, sea, wave = at; H = {h: ride(e) for h, e in ends[at].items() if TODAY.match(h)}; D = {h: ride(e) for h, e in ends[at].items() if DRIVE.match(h)}
    assert len(H) == 18, (at, len(H))
    for h in ('l2-1', 'r2-1'): assert ride(ends[at][h]) == ride(ends[at][h + '~']), ('a surfer replaced by copies rides otherwise', at, h)
    top = max(H, key=lambda h: (H[h][0], H[h][2])); T, A, far = H[top][0], max(v[1] for v in H.values()), max(v[2] for v in H.values())
    C = [copy(x) for x in found[at]]; fair = [c for c in C if c['A'] > 0 and c['far'] >= far - 1e-9]
    good = [c for c in C if c['T'] >= T + MORE - 1e-9 and c['A'] >= A + MORE - 1e-9 and c['far'] >= far - 1e-9]
    drives = [h for h, v in D.items() if v[0] >= T + MORE - 1e-9 and v[1] >= A + MORE - 1e-9 and v[2] >= far - 1e-9]
    rows.append(dict(at=at, straight=ride(ends[at]['straight'])[0], hand=top, T=T, A=A, far=far, D=D, drives=drives, best=max(fair, key=lambda c: (c['T'], c['far'])) if fair else None, good=good, lost=at in LOST))

print("wave (* = lost)  straight on   today's 18: longest, farthest       December's longest that turned       the search's longest that turned and got as far")
for r in rows:
    d = max(((v[0], v[2], h) for h, v in r['D'].items() if v[1] > 0), default=None); c = r['best']
    print(f"{'Big' if r['at'][0] == 'B' else 'Medium'} {r['at'][1]}/{r['at'][2]}{'*' if r['lost'] else ' '}".ljust(14), f"{r['straight']:6.2f} s   {r['T']:5.2f} s {r['far']:5.1f} m {r['hand']:9}", f"{d[0]:5.2f} s {d[1]:5.1f} m {d[2]:16}" if d else ' ' * 32,
          '|', 'none' if c is None else f"{c['T']:5.2f} s, {c['far']:4.1f} m, {'still along' if c['along'] else 'straightened out'}, {c['plan']}", '| FOUND' if r['good'] or r['drives'] else '')
def count(R, name):
    room = [r for r in R if r['T'] <= CAP - MORE + 1e-9]; yes = [r for r in room if r['good'] or r['drives']]
    print(f"{name}: {len(R)} waves; room for two seconds more on {len(room)}; a better hand found on {len(yes)}; by a ride of the search on {sum(bool(r['good']) for r in room)}, one of them still going along the wave at the end on {sum(any(c['along'] for c in r['good']) for r in yes)}; by one of December's surfers on {sum(bool(r['drives']) for r in room)}")
    return len(yes)
print()
L = [r for r in rows if r['lost']]
if len(L) == 10:
    n = count(L, "THE COUNT, Medium's ten lost waves"); print('so:', 'IT BELONGS TO THE HAND' if n >= 5 else 'IT BELONGS TO THE WAVE' if n <= 2 else 'in between: told, no design')
elif not trying: sys.exit('not ten lost waves')
for z, name in (('M', 'told: all of Medium'), ('B', 'told: all of Big')):
    R = [r for r in rows if r['at'][0] == z]
    if R: count(R, name)
if prove:
    same = other = 0
    for f in sorted(glob.glob(os.path.join(prove, 'R-*.jsonl'))):
        z, sea = re.match(r'R-([BM])(\d+)', os.path.basename(f)).groups(); W = json.load(open(f[:-1 - len('jsonl')] + '.json'))['want']; done = False
        for l in open(f):
            d = json.loads(l)
            if d['kind'] == 'done': done = True
            if d['kind'] != 'end' or d['style'] not in W or d['wave'] != W[d['style']]['wave']: continue
            w = W[d['style']]; T, _, far = ride(d); ok = abs(T - (CAP if w['T'] is None else min(w['T'], CAP))) < 0.011 and abs(far - w['far']) < 0.051 and d['turned'] is not None and abs(d['turned'] - w['turned']) < 0.011
            same += ok; other += not ok
            if not ok: print('  NOT THE SAME when ridden again:', z, sea, d['style'], (T, far, d['turned']), w)
        assert done, f
    print(f'ridden again from the stand as plain hands: {same} the same, {other} not')
