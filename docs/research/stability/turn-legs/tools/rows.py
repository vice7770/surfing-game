"""rows.py <wave> <stance:side:hands> <arm,arm,...> <from s> <to s> <every n steps> <file.jsonl> ...: one surfer of `arms.ts` tick by tick, one arm under the other: the time after the stand, the push under the feet in body weights, the legs' fold in cm,
the lean and the lean asked for, the board's roll against the water, the feet's place across the board, m, how much of their reach is left (`rawMargin`), the bar on the screen and what holds it down, the speed through the water and over the ground, the nose (yaw) against the stand, and the board's pitch.
With `equal` in place of the times: whether the arms' rows are the same in every field."""
import json, sys
W, S = int(sys.argv[1]), sys.argv[2]; ARMS = sys.argv[3].split(','); EQ = sys.argv[4] == 'equal'
FILES = sys.argv[5:] if EQ else sys.argv[7:]
R = {a: [] for a in ARMS}
for f in FILES:
    for l in open(f):
        if f'"wave":{W},' in l and any(f'"{S}:{a}"' in l for a in ARMS) and l.startswith(('{"kind":"f"', '{"kind":"summary"')):
            d = json.loads(l); a = d.pop('script').split(':')[3]
            if a in R: R[a].append(d)
if EQ: print(S, 'wave', W, [len(R[a]) for a in ARMS], 'equal' if all(R[a] == R[ARMS[0]] for a in ARMS) and R[ARMS[0]] else 'NOT equal'); sys.exit()
A, B, N = float(sys.argv[4]), float(sys.argv[5]), int(sys.argv[6])
Q = (('t', 'tS', 2), ('push', 'ld', 2), ('fold', 'fd', 3), ('lean', 'b', 1), ('asked', 'as', 1), ('roll', 'rl', 1), ('foot', 'cp', 3), ('raw', 'rm', 2), ('bar', 'res', 2), ('limit', 'lim', 0), ('vW', 'vW', 2), ('vG', 'vG', 2), ('nose', 'hd', 1), ('pitch', 'ns', 1))
for a in ARMS:
    end = [d for d in R[a] if d['kind'] == 'summary']
    print(f"{S}:{a}, wave {W}: falls at {end[0]['fellAfterStand'] if end else '?'} ({end[0]['cause'] if end else '?'})")
    print(''.join(f'{n:>8s}' for n, _, _ in Q)); n0 = next((d['hd'] for d in R[a] if d['kind'] == 'f' and d['tS'] >= 0 and 'hd' in d), 0)
    for d in R[a]:
        if d['kind'] != 'f' or not A - 1e-6 <= d['tS'] <= B + 1e-6 or round(d['tS'] * 60) % N: continue
        print(''.join(f"{((d[q] - n0 + 180) % 360 - 180 if q == 'hd' else 100 * d[q] if q == 'fd' else d[q]):8.{k}f}" if isinstance(d.get(q), (int, float)) else f"{str(d.get(q, '-'))[:7]:>8s}" for _, q, k in Q))
