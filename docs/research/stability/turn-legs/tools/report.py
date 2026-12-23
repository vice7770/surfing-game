"""report.py <folder A> <folder B>: the stability report's own rides in both, ride by ride, each held to 8 s. Falls to 5 s by group and stance, what CLAUDE.md's rule finds, how far the largest field moves, and the change of nose and way since the stick went out (1 s after the stand)."""
import glob, json, os, sys
from collections import defaultdict
from statistics import median
A, B = sys.argv[1:3]
wrap = lambda d: (d + 180) % 360 - 180
def rides(f):
    name = os.path.basename(f)[:-6]; R = defaultdict(lambda: {'f': {}, 's': None})
    for l in open(f):
        if not l.startswith(('{"kind":"f"', '{"kind":"summary"')): continue
        d = json.loads(l); k = (name.split('_')[0], name if name.startswith('tw') else f"{name} w{d['wave']} {d['script']}")
        if d['kind'] == 'summary': R[k]['s'] = d
        elif d['at']: R[k]['f'][round(d['tS'] * 60)] = d
    return R
a, b = {}, {}
for f in sorted(glob.glob(f'{B}/*.jsonl')):
    g = f'{A}/{os.path.basename(f)}'
    if os.path.getsize(f) and '"kind":"done"' in open(f).read()[-400:]: a.update(rides(g)); b.update(rides(f))
fall = lambda r: (r['s'].get('fellAfterStand'), r['s'].get('cause'))
low = lambda r: min((d['res'] for t, d in r['f'].items() if 0 <= t <= 300 and d.get('res') is not None), default=None)
T = defaultdict(lambda: [0] * 9); moved = []; worse = []; turn = defaultdict(list); most = (0, None)
for k in a:
    x, y = a[k], b[k]
    if not x['f']: continue
    st = 'moves' if x['f'] != y['f'] else 'equal'; g = T[k[0], next((s for s in ('crouch', 'compress', 'snap', 'hisway', 'none') if s in k[1]), '?') + (' straight' if 'straight' in k[1] else '')]
    fx, fy = fall(x), fall(y); dx, dy = (v[0] is not None and v[0] <= 5 for v in (fx, fy)); g[0] += 1; g[1] += st == 'equal'; g[2] += dx; g[3] += dy; g[4] += dx and fx[1] == 'balance'; g[5] += dy and fy[1] == 'balance'; g[6] += dy and not dx; g[7] += dx and not dy
    if fx != fy: moved.append((k[1], fx, fy))
    lx, ly = low(x), low(y)
    if (dy and not dx) or (dx and dy and fy[1] == 'balance' and fy[0] <= fx[0] - .25) or (lx is not None and ly is not None and ly < lx - .1): worse.append((k[1], fx, fy, lx, ly))
    if k[1].endswith(('left', 'right')):
        s = 1 if k[1].endswith('left') else -1
        for n in (90, 120, 150, 180):
            if all(n in r['f'] and 60 in r['f'] for r in (x, y)) and 'yaw' in x['f'][n]: turn[n].append(s * wrap(y['f'][n]['yaw'] - y['f'][60]['yaw']) - s * wrap(x['f'][n]['yaw'] - x['f'][60]['yaw']))
    for t in x['f']:
        if t in y['f']:
            for h in ('b', 'vW'):
                if h in x['f'][t] and abs(x['f'][t][h] - y['f'][t][h]) > most[0]: most = (abs(x['f'][t][h] - y['f'][t][h]), f"{k[1]} {h} at {t / 60:.2f} s")
print('| group | hands | rides | equal in every field | down by 5 s | of them balance | lost / saved |\n| --- | --- | --- | --- | --- | --- | --- |')
for (g, h), v in sorted(T.items()): print(f'| {g} | {h} | {v[0]} | {v[1]} | {v[2]} -> {v[3]} | {v[4]} -> {v[5]} | {v[6]} / {v[7]} |')
v = [sum(x) for x in zip(*T.values())]; print(f'| **all** | | {v[0]} | {v[1]} | {v[2]} -> {v[3]} | {v[4]} -> {v[5]} | {v[6]} / {v[7]} |')
print('\nfalls that moved:', *moved, sep='\n  '); print('\nworse by the rule:', *worse, sep='\n  '); print('\nlargest difference of lean or speed:', most)
print('nose, change since the stick:', {n / 60: (len(L), round(median(L), 2), round(min(L), 2), round(max(L), 2)) for n, L in turn.items()})
