"""The falls between two times, R2 held, first turn on a caught wave: what the last second looks like, by what happens to the surfer.
python3 -I late.py <arm> <from s> <to s> files…"""
import json, re, sys, collections, statistics as st
arm, A, Z = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
def caught(r):
    c = r['climb'][min(2, len(r['climb']) - 1)]
    return c[2] >= 7 and (c[6] or 0) >= 1 and c[19] < .5
rows = []
for f in sys.argv[4:]:
    for l in open(f):
        r = json.loads(l)
        if r['kind'] != 'approach' or not r['plan'] or r['end'] == 'cut off' or r['face'] != arm or (r['plan'].get('stance') or 'R2') != 'R2' or r['plan'].get('trim') or r['plan'].get('sticks') or not caught(r): continue
        rows.append((int(re.search(r'(\d+)\.jsonl', f).group(1)), r))
F = [(s, r) for s, r in rows if r['end'] == 'fell' and A <= r['up'] < Z]
print(len(rows), 'turns;', len(F), f'down between {A} and {Z} s')
kinds = collections.Counter()
for s, r in sorted(F, key=lambda x: (x[0], x[1]['wave'], x[1]['x'], x[1]['plan']['dir'])):
    d = r['plan']['dir']; c = r['climb']; n = len(c)
    # rows are every 0.1 s, plus the last three steps
    at = lambda s_: c[max(0, min(n - 1, round((r['up'] - s_) * 10)))]
    a, b, e = at(1.0), at(.5), c[-1]
    flow = max(abs(x[22]) for x in c[-12:]); white = flow > 3.5
    into = d * e[4] > 0
    edge = any(abs(x[14]) >= .125 and x[15] > .05 for x in c[-4:])
    kind = 'whitewater' if white else 'stall' if e[2] < 5 else 'into the wave' if into else 'away from the wave'
    kinds[kind, 'edge' if edge else 'not at the edge'] += 1
    print(f"sea {s} wave {r['wave']} x {r['x']} {'left' if d > 0 else 'right'}: {r['up']:.2f} s | 1 s before: {a[2]:.1f} m/s nose {d*a[0]:.0f} face {a[5]:.0f} ahead {a[6]} lean {d*a[4]:.0f} | 0.5: {b[2]:.1f} nose {d*b[0]:.0f} face {b[5]:.0f} lean {d*b[4]:.0f} board {-d*b[16]:.0f} | end: {e[2]:.1f} nose {d*e[0]:.0f} face {e[5]:.0f} lean {d*e[4]:.0f} board {-d*e[16]:.0f} feet {-1000*d*e[14]:.0f} load {e[15]:.2f} flow {flow:.1f} | {kind}{', edge' if edge else ''}")
print(kinds)
