"""3.9l, the first control (the stop rule, REGISTRATION.md §2): on b1 seed 1 Compress turns, E1 against A0, the deck's
roll by the swing's source and the rail at +0.05 ... +0.3 s after the stick (tS 1.0 = tick 60). Every value toward the steer
(left turns as read, right negated); the `r` row's sign is + toward the board's +x (its left), about `rollAxis`.
- `dk.swing` the deck's roll acceleration from the swing's couple (rad/s^2), `brd.swing` its moment on the board's rows
  (N.m), `bm.swing` its moment on the body's bank row (N.m); `dkT` the deck's total roll acceleration;
- `o.rail`, `o.roll`, `o.bank`, H (`o.hdg` from tS 1.0), `hl.dm` the demand, `o.swT` the rotor's torque, `o.sw` its angle.
usage: python3 -I control.py <dir holding A0/ and E1/> [seed]"""
import json, sys, collections, statistics as st
D = sys.argv[1]; SEED = sys.argv[2] if len(sys.argv) > 2 else '1'
def load(v):
    R = collections.defaultdict(lambda: collections.defaultdict(dict))
    for l in open(f'{D}/{v}/big_s{SEED}.jsonl'):
        d = json.loads(l)
        if d['kind'] not in ('o', 'r', 'f'): continue
        sc = d.get('script', '')
        if sc not in ('compress:left', 'compress:right'): continue
        R[(d['wave'], sc)][round(d['tS'] * 60)][d['kind']] = d
    return R
A0, E1 = load('A0'), load('E1')
def val(fr, t, s, what):
    x = fr.get(t, {})
    o, r = x.get('o'), x.get('r')
    if o is None or r is None: return None
    if what == 'H': return s * (((o['hdg'] - fr[60]['o']['hdg']) + 180) % 360 - 180) if 60 in fr and 'o' in fr[60] else None
    if what in ('rail', 'roll', 'bank', 'swT', 'sw'): return s * o[what]
    if what == 'dm': return s * o.get('hl', {}).get('dm', 0)
    src, key = what.split('.')
    return s * r.get(src, {}).get(key, 0.0) if key != 'T' else s * r[src + 'T']
COLS = ['dk.swing', 'brd.swing', 'bm.swing', 'dk.T', 'rail', 'roll', 'bank', 'H', 'swT', 'sw', 'dm']
for dt in (3, 6, 9, 12, 18):
    print(f'\n+{dt/60:.2f} s (tick {60+dt}); medians toward the steer, E1 | A0 | paired E1 - A0 (up / n)')
    for c in COLS:
        e, a, p = [], [], []
        for k in E1:
            s = 1 if k[1].endswith('left') else -1
            ve = val(E1[k], 60 + dt, s, c); va = val(A0.get(k, {}), 60 + dt, s, c) if k in A0 else None
            if ve is not None: e.append(ve)
            if va is not None: a.append(va)
            if ve is not None and va is not None: p.append(ve - va)
        med = lambda x: f'{st.median(x):+.2f}' if x else '-'
        print(f'  {c:10s} {med(e):>9} | {med(a):>9} | {med(p):>9} ({sum(x > 0 for x in p)}/{len(p)})')
print('\nper ride at +0.10 s: wave script | dk.swing brd.swing rail(E1) rail(A0)')
for k in sorted(E1):
    s = 1 if k[1].endswith('left') else -1
    print(' ', k, [None if val(E1[k], 66, s, c) is None else round(val(E1[k], 66, s, c), 2) for c in ('dk.swing', 'brd.swing', 'rail')], None if k not in A0 or val(A0[k], 66, s, 'rail') is None else round(val(A0[k], 66, s, 'rail'), 2))
