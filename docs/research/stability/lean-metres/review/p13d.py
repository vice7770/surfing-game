"""One ride's release, from the rows: tS, the lean sent (mS, or ask), the body's bank, the board's roll, M = -g qRid, the
yaw rate (f rows), the stick's ask, toward the steer. usage: p13d.py <run dir> <seed> <script> <wave> [t0 t1]"""
import json, sys
d, s, sc, wv = sys.argv[1], int(sys.argv[2]), sys.argv[3], int(sys.argv[4])
t0, t1 = (float(sys.argv[5]), float(sys.argv[6])) if len(sys.argv) > 6 else (1.9, 2.6)
g = 1 if sc.endswith('left') else -1
O, W, F = {}, {}, {}
for l in open(f'{d}/big_s{s}.jsonl'):
    if not (l.startswith('{"kind":"o"') or l.startswith('{"kind":"w"') or l.startswith('{"kind":"f"')): continue
    x = json.loads(l)
    if 'rid' in x or x.get('script') != sc or x.get('wave') != wv: continue
    {'o': O, 'w': W, 'f': F}[x['kind']][round(x['tS'], 4)] = x
for t in sorted(O):
    if t0 - 1e-9 <= t <= t1 + 1e-9 and abs((t * 20) - round(t * 20)) < 1e-6:
        o, w, f = O[t], W.get(t, {}), F.get(t, {})
        sent = o['mS'] if o.get('mS') not in (None, 0) else o['ask']
        print(f"{t:5.2f} sent {g*sent:6.1f} ask {g*o['ask']:6.1f} body {g*o['bank']:6.1f} roll {g*o['roll']:6.1f} M {(-g*w.get('qRid', float('nan'))):6.1f} yawR {g*f.get('yaw', float('nan')):6.1f} rail {g*o['rail']:5.1f} ph {f.get('ph')} at {f.get('at')}")
