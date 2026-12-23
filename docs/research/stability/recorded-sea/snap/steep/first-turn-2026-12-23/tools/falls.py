"""First turns on a caught wave (Compress, or --stance L2 / tall): what each early fall looks like at its last moment, on two boards.
python3 -I falls.py <base> <arm> <seconds> [--stance L2] files…   A fall "at the sole's edge" has the feet still carrying weight and pressing 125 mm or more out in its last tenth of a second."""
import json, re, sys, collections
a = sys.argv[1:]; stance = 'R2'
if '--stance' in a: i = a.index('--stance'); stance = a[i + 1]; del a[i:i + 2]
base, arm, T = a[0], a[1], float(a[2])
def caught(r):
    c = r['climb'][min(2, len(r['climb']) - 1)]
    return c[2] >= 7 and (c[6] or 0) >= 1 and c[19] < .5
B = collections.defaultdict(dict)
for f in a[3:]:
    for l in open(f):
        r = json.loads(l)
        if r['kind'] != 'approach' or not r['plan'] or r['end'] == 'cut off' or (r['plan'].get('stance') or 'R2') != stance or r['plan'].get('trim') or r['plan'].get('sticks'): continue
        B[(int(re.search(r'(\d+)\.jsonl', f).group(1)), r['wave'], r['x'], r['plan']['dir'])][r['face']] = r
up = lambda r, t: r['end'] != 'fell' or r['up'] >= t
Q = {k: v for k, v in sorted(B.items()) if base in v and arm in v and caught(v[base])}
print(f"{stance}: {len(Q)} turns on {len({k[:2] for k in Q})} caught waves in {len({k[0] for k in Q})} seas")
for name in (base, arm):
    F = [(k, v[name]) for k, v in Q.items() if not up(v[name], T)]
    edge = [x for x in F if abs(x[1]['climb'][-1][14]) >= .125 and x[1]['climb'][-1][15] > .05]
    fast = [x for x in edge if x[1]['climb'][-1][2] >= 10]
    print(f"  {name}: {len(F)} down before {T} s, {len(edge)} of them at the sole's edge, {len(fast)} of those at 10 m/s or more")
    for k, r in F:
        c = r['climb'][-1]; d = k[3]
        print(f"     sea {k[0]} wave {k[1]} x {k[2]} {'left' if d > 0 else 'right'}: {r['up']:.2f} s, {c[2]:.1f} m/s, lean {d * c[4]:.0f}, board {-d * c[16]:.0f} deg, feet {1000 * abs(c[14]):.0f} mm out, load {c[15]:.2f}" + ('' if name != base else (', SAVED' if up(Q[k][arm], T) else ', falls on both')))
