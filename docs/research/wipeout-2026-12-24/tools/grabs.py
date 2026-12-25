"""grabs.py [swell] <file> ... : what the climb waits for once the hands have the board, from `count.ts`'s rows with GRABS=1 (`watchGrab` in `common.ts`): every grab of the unchanged surfer, which condition came true last, and how long each was not met."""
import json, sys
from collections import Counter, defaultdict
rows = [json.loads(l) for f in sys.argv[1:] for l in open(f) if l.endswith('}\n')]
def mean(v): return sum(v) / len(v) if v else 0
def mid(v): v = sorted(v); return v[(len(v) - 1) // 2] if v else 0
for swim in (False, True):
    G = [q for q in rows if q['kind'] == 'grab' and q['arm'] == 'today' and q['swim'] == swim]
    done = [g for g in G if g.get('how') in ('over', 'wait')]
    print(f"\n== {'get-up and swim key' if swim else 'get-up key alone'}: {len(G)} grabs in {len({g['fall'] for g in G})} falls; {len(done)} led to a climb, {sum(g.get('how') == 'lost' for g in G)} lost the board, {sum('end' not in g for g in G)} not over; turned back again {sum(g['again'] for g in G)} times")
    if not done: continue
    A = [g['turned'] - g['from'] for g in done]; B = [g['end'] - g['turned'] for g in done]
    print(f"hands to climb: mean {mean([a+b for a,b in zip(A,B)]):.2f}, middle {mid([a+b for a,b in zip(A,B)]):.2f} s | 1 turning the board: mean {mean(A):.2f}, middle {mid(A):.2f}, most {max(A):.2f} | 2 bringing it under the chest: mean {mean(B):.2f}, middle {mid(B):.2f}, most {max(B):.2f}")
    print('  at the grab: board upside down (up < 0) in', sum(g['start']['up'] < 0 for g in done), ', more than 25 degrees off the heading in', sum(g['start']['yaw'] >= 25 for g in done), ', turning over 2 rad/s in', sum(g['start']['turning'] >= 2 for g in done))
    print('  mean of 1 by the board at the grab: upside down', round(mean([a for a, g in zip(A, done) if g['start']['up'] < 0]), 2), ', deck up', round(mean([a for a, g in zip(A, done) if g['start']['up'] >= 0]), 2))
    last = Counter(max(g['first'], key=lambda k: g['first'][k][1]) if g['first'] else 'at once' for g in done); off = defaultdict(list)
    for g in done:
        for k in ('yaw', 'up', 'turning'): off[k].append(g['first'].get(k, [0, 0])[0])
    print('  1, true last:', dict(last), '| not met, mean s:', {k: round(mean(v), 2) for k, v in off.items()})
    print('  2, the climb began', dict(Counter(g['how'] for g in done)), '(over: chest and body over the deck; wait: after half a second)')
    OVER = ('chestSide', 'chestHeight', 'chestEnds', 'centre'); GATE = ('up', 'turning', 'far', 'apart', 'body'); last = Counter(); off = defaultdict(list)
    for g in done:
        ks = GATE + (OVER if g['how'] == 'over' else ('wait',)); t = {k: g['then'][k][1] for k in ks if k in g['then']}
        last[max(t, key=t.get) if t else 'at once'] += 1
        for k in GATE + OVER: off[k].append(g['then'].get(k, [0, 0])[0])
    print('  2, true last:', dict(last), '| not met, mean s:', {k: round(mean(v), 2) for k, v in off.items()})
    print('  2, never met before a climb that began by waiting:', {k: sum(g['then'].get(k, [0, 0])[1] >= g['end'] - g['from'] - 0.02 for g in done if g['how'] == 'wait') for k in OVER}, 'of', sum(g['how'] == 'wait' for g in done))
