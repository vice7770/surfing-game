"""rides.py <folder>: line (d)'s rides, today's floor against the others: the same surfer on the same wave. Runs are named ride.B<sea><t|e|h>.jsonl, from the ride bench `docs/research/canyon-floor-2026-12-24/rides/turn.ts` on `claude/canyon-floor`
(b3bb995e2), its floor named by `canyonReef` and nothing else changed. Down: fallen within 5 s of the stand. Gone: the crest more than 2 m past them by then, still on the board."""
import json, math, os, sys
F = sys.argv[1].rstrip('/') + '/'; FLOORS = {'t': 'today', 'e': 'edge', 'h': 'edge14'}; R = {}
for name in sorted(os.listdir(F)):
    if not name.endswith('.jsonl') or not name.split('.')[-3] == 'ride': continue
    tag = name.split('.')[-2]; rows = [json.loads(l) for l in open(F + name)]
    if rows[-1]['kind'] != 'done': print('NOT FINISHED', name); continue
    h = rows[0]; assert h['floor'] == FLOORS[tag[-1]] and h['seed'] == int(tag[1:-1]) and h['swell'] == 'big' and h['face'] == 'steep', name
    C = {k: i for i, k in enumerate(h['cols'])}; ends = [r for r in rows if r['kind'] == 'end']; at = {}
    for r in rows:
        if r['kind'] == 'f': at.setdefault((r['wave'], r['start'], r['style']), []).append(r)
    R[h['seed'], tag[-1]] = [dict(placed=e['placed'], start=e['start'], hand=e['style'], stood=e['stand'] is not None, fell=(e['fell'] - e['stand']) if e['stand'] is not None and e['fell'] is not None else None, lost=e['lost'], f=at.get((e['wave'], e['start'], e['style']), [])) for e in ends]
def pairs(A, B): return [(a, min(near, key=lambda b: abs(b['placed'] - a['placed']))) for a in A for near in [[b for b in B if (b['start'], b['hand']) == (a['start'], a['hand']) and abs(b['placed'] - a['placed']) <= 2]] if near]
down = lambda q: q['fell'] is not None and q['fell'] < 5
gone = lambda q: q['stood'] and not down(q) and q['lost'] is not None and q['lost'] < 5
total = {}
for (sea, f), B in sorted(R.items()):
    if f == 't' or (sea, 't') not in R: continue
    V = pairs(R[sea, 't'], B); print(f"\nBig {sea}, today -> {FLOORS[f]}: {len({round(a['placed']) for a, _ in V if a['start'] == 0})} waves at the surfer's own start")
    for hand in ('along', 'straight', 'quick', 'pump', 'check'):
        for title, S in (("the surfer's own start", [v for v in V if v[0]['start'] == 0 and v[0]['hand'] == hand]), ('all three starts', [v for v in V if v[0]['hand'] == hand])):
            if not S or (hand == 'check' and title[0] == 'a'): continue
            q = [sum(a['stood'] for a, _ in S), sum(b['stood'] for _, b in S), sum(down(a) for a, _ in S), sum(down(b) for _, b in S), sum(gone(a) for a, _ in S), sum(gone(b) for _, b in S)]
            more = sum(down(b) and not down(a) for a, b in S); less = sum(down(a) and not down(b) for a, b in S); same = sum(a['fell'] == b['fell'] and a['lost'] == b['lost'] for a, b in S)
            print(f"  {hand:9s} {title:23s} {len(S):3d} placed; stood {q[0]} -> {q[1]}; down within 5 s {q[2]} -> {q[3]} (only on the new {more}, only today {less}); lost the wave by then {q[4]} -> {q[5]}; the same ride to the hundredth {same}")
            t = total.setdefault((f, hand, title), [0] * 6); total[f, hand, title] = [x + y for x, y in zip(t, q)]
    # Where the two rides part: the first tenth of a second in which the same surfer is 10 cm off, and where that is.
    parts = []
    for a, b in V:
        if a['hand'] not in ('along', 'straight') or not a['f']: continue
        Q = {q['tS']: q for q in b['f']}; first = next((p for p in a['f'] if p['tS'] in Q and math.hypot(p['x'] - Q[p['tS']]['x'], p['z'] - Q[p['tS']]['z']) >= .1), None)
        if first: parts.append((first['tS'], first['x']))
    if parts: parts.sort(); m = len(parts) // 2; print(f"  two rides of one surfer are 10 cm apart from {parts[m][0]:.1f} s after the stand on in the middle (first {parts[0][0]:.1f}), at x {sorted(p[1] for p in parts)[m]:.0f}; {len(parts)} of {sum(a['hand'] in ('along', 'straight') and bool(a['f']) for a, _ in V)} rides ever")
print('\nAll seas together')
for (f, hand, title), q in total.items(): print(f"  {FLOORS[f]:7s} {hand:9s} {title:23s} stood {q[0]} -> {q[1]}; down within 5 s {q[2]} -> {q[3]}; lost the wave {q[4]} -> {q[5]}")
