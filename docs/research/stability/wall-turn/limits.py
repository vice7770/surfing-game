#!/usr/bin/env python3
"""The table of `limits.ts`: limits.py <file.jsonl> [...] : for each case and hand, over all given pieces of sea, each of the study's lines with the best of the grid (the one nearest to the clips' middle) and the share of the grid inside the clips' range."""
import gzip, json, os, sys
LINES = {'A1': (0.32, 0, 0.73), 'A2': (0.50, 0.34, 0.83), 'A3': (0.20, 0.10, 0.27), 'A4': (0.42, 0.25, 0.57), 'A5': (3.0, 1.9, 3.7), 'A6': (1.45, 1.23, 1.86), 'A7': (0.40, 0.27, 0.65), 'A8': (0.39, 0.0, 0.8), 'A9': (1.06, 0.86, 1.83)}
rides, trunks, order = {}, {}, []
for f in sys.argv[1:]:
    for l in (gzip.open(f, 'rt') if f.endswith('.gz') else open(f)):
        q = json.loads(l); k = (q['case'] + (f" x{q['x']} r{q['again']} l{q.get('let',0)}" if os.environ.get('BY') and 'x' in q else ''), q['hands'])
        if k not in order: order.append(k)
        (trunks if q.get('trunk') else rides).setdefault(k, []).append((f.split('/')[-1].split('.')[0], q))
print('low turn, R2 held, stick to the wave: body 30 / 45 over at, board 34 over at, 10 / 80 deg round at, quickest deg/s, pull g (from 10 deg on), load, sole (mean, most), tilt most, falls')
for k in order:
    for name, q in trunks.get(k, []): print(f"  {k[0]:16s} {k[1]:6s} {name:10s}", q['body30'], q['body45'], '|', q['tilt34'], '|', q['round10'], q['round80'], '|', q['rate'], '|', q['pull0'], q['pull'], '|', q['load'], '|', q['sole'], q['soleMost'], '|', q['tilt'], '|', q['fell'])
print('grid: best (share inside, %)')
for k in order:
    L = [q for _, q in rides.get(k, [])]
    if not L: continue
    n = int(os.environ.get('PLANNED', 0)) * len({name for name, _ in rides.get(k, [])}) or len(L); out = []  # PLANNED: how many hands the grid has on one piece; the ones a fall came before count as outside
    for a, (mid, lo, hi) in LINES.items():
        v = [q[a] for q in L if q[a] is not None]
        out.append(f"{a} {min(v, key=lambda x: abs(x - mid)) if v else '-'} ({100 * sum(lo <= x <= hi for x in v) // n})")
    all6 = sum(all(q[a] is not None and LINES[a][1] <= q[a] <= LINES[a][2] for a in ('A1', 'A2', 'A4', 'A5', 'A6')) for q in L)
    up = [q for q in L if q['nose'] is not None]; med = lambda v: sorted(v)[len(v) // 2] if v else None
    print(f"  {k[0]:16s} {k[1]:6s} n {n}", ' | '.join(out), '| up all of A1 A2 A4 A5 A6', 100 * all6 // n, '| deck, legs at the quickest rise', med([q['deck'] for q in L if q['deck'] is not None]), med([q['legs'] for q in L if q['legs'] is not None]), '| nose up 20', 100 * len(up) // n, 'most', max([q['noseMost'] or 0 for q in L]), '| falls', 100 * sum(q['fell'] is not None for q in L) // n)
