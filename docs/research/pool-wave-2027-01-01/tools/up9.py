"""up9.py <name or ride.json>… [hands] [places]: the shares the Canyon's starts are counted by (reef-start/tools/count.py): of the rides that stood, down (fallen) by 2 s and by 5 s, still up at 9 s (on the board, and the crest not
more than 2 m past them), and how long the wave holds them (until they fall or the crest is 2 m past them). `hands`, `places`: the same by hand, by place."""
import json, os, sys
S = os.path.dirname(os.path.abspath(__file__))
def q(v, p):
    v = sorted(v); k = (len(v) - 1) * p; a = int(k); b = min(a + 1, len(v) - 1); return v[a] + (v[b] - v[a]) * (k - a) if v else float('nan')
def read(r, C):
    rows = [x for x in r['rows'] if x[0] >= r['stand']]; fell = None if r['fell'] is None else r['fell'] - r['stand']
    lost = next((x[0] - r['stand'] for x in rows if x[C['ahead']] is not None and x[C['ahead']] < -2), None); ends = rows[-1][0] - r['stand'] if rows else 0
    return fell, lost, ends
def line(name, R):
    n = len(R); pc = lambda k: f'{100 * k / n:3.0f} %'; d = lambda t: sum(f is not None and f <= t for f, _, _ in R)
    up = sum(not (f is not None and f < 9) and not (l is not None and l < 9) and e >= 8.9 for f, l, e in R); held = [min(x for x in (f, l, e) if x is not None) for f, l, e in R]
    print(f'{name:22s} {n:4d} rides | down by 2 s {pc(d(2))} | by 5 s {pc(d(5))} | still up at 9 s {pc(up)} | held {q(held, .25):4.1f} {q(held, .5):4.1f} {q(held, .75):4.1f} s (quarter, middle, three quarters)')
for a in [a for a in sys.argv[1:] if a not in ('hands', 'places')]:
    f = a if a.endswith('.json') else f'{S}/out/{a}.json'
    if not os.path.exists(f): print(a, 'not there'); continue
    d = json.load(open(f)); C = {k: i for i, k in enumerate(d['columns'])}; rides = [r for r in d['rides'] if r['stand'] is not None]
    put = {(r['wave'], r['along'], r.get('before')) for r in d['rides']}; stood = {(r['wave'], r['along'], r.get('before')) for r in rides}
    if not rides: print(a, 'nobody stood of', len(put) + len(d['missed'])); continue
    print(f"{a}: stood {len(stood)} of {len(put) + len(d['missed'])} surfers"); line('  all', [read(r, C) for r in rides])
    if 'hands' in sys.argv:
        for h in dict.fromkeys(r['hand'] for r in rides): line('  ' + h, [read(r, C) for r in rides if r['hand'] == h])
    if 'places' in sys.argv:
        for w in dict.fromkeys((r['along'], r.get('before')) for r in rides): line(f'  {w[0]}:{w[1]}', [read(r, C) for r in rides if (r['along'], r.get('before')) == w])
