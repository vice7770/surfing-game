#!/usr/bin/env python3
"""3.6x's own case reader (README §0.3; the brief's Q3 and Q4), to confirm the coordinator's registered cases.

    python3 -I cases.py <scratch> [--json out.json]

From 3.6j's off rows (`<scratch>/36j/scr/off/big_s{1,2,3}.jsonl`, Canyon Big seeds 1-3 at his address with
`&cueLater=on&plantFloor=6`, the bench's drive: Compress or Crouch from tS 0.2, the full stick from tS 1.0 for 1.0 s) and
that run's labels by the report's own `measure` (`<scratch>/36j/scr/off/rides.jsonl`; the coordinator's own measurement,
`<scratch>/review36j/m/off/big/rides.jsonl`, checked equal on every case and target ride).
  - The selection (the coordinator's rule): Compress, per side and seed, the first wave in wave order with a balance fall
    after the stand (6); Crouch, per side, the first falling wave of the lowest seed with one (2); controls, Compress, per
    side, the first lasting ride in (seed, wave) order (2).
  - The heading toward the steer (`hdg`, the board's orientation, world frame, deg): the side's sign (+ left) times the
    wrapped change from the `o` row at tS 1.0 to the one at tS 2.5 (each within 0.009 s), on rides up then (stood, not
    fallen or cut by then); the largest over tS 1.0-3.0 on rides up at 3.0. The side's sign is checked against the sign
    of the mean lean asked over tS [1.0, 2.0) (the coordinator's reader).
  - The target (Q4): the same wave's standing-tall turn (`none:<side>`) at tS 2.5 if tall is up then; otherwise tall's
    Big median at tS 2.5 over every tall turn up then (both sides, seeds 1-3).
  - The speed guard (Q4): 0.8 x the speed through the water (`vW`, the `f` row nearest tS 2.5) of the same wave's tall
    turn if it is up at 2.5; otherwise 0.8 x tall's Big median `vW` at tS 2.5 over the same rides as the target's median.
"""
import collections, json, statistics as st, sys

S = sys.argv[1]
OUT = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
RAW = f'{S}/36j/scr/off'
L = {r['id']: r for r in map(json.loads, open(f'{RAW}/rides.jsonl')) if r['id'].startswith('big:')}
LC = {r['id']: r for r in map(json.loads, open(f'{S}/review36j/m/off/big/rides.jsonl'))}
O, F = collections.defaultdict(list), collections.defaultdict(list)
for seed in (1, 2, 3):
    for line in open(f'{RAW}/big_s{seed}.jsonl'):
        if line.startswith('{"kind":"o"'):
            o = json.loads(line); O[f"big:s{seed}:w{o['wave']}:{o['script']}"].append(o)
        elif line.startswith('{"kind":"f"'):
            o = json.loads(line); F[f"big:s{seed}:w{o['wave']}:{o['script']}"].append(o)
wrap = lambda d: (d + 180) % 360 - 180


def at(rows, t, tol=0.009):
    r = min(rows, key=lambda o: abs(o['tS'] - t)) if rows else None
    return r if r and abs(r['tS'] - t) < tol else None


up = lambda r, t: r['stood'] and (not r['fell'] or r['fellAt'] > t) and not r['cut']
bal = lambda r: r['stood'] and r['fell'] and r['cause'] == 'balance'
lasts = lambda r: r['stood'] and not r['fell'] and not r['cut']
side = lambda k: 1 if k.endswith(':left') else -1


def head(k, t=2.5):
    r = L.get(k)
    if not r or not up(r, t): return None
    a0, a1 = at(O[k], 1.0), at(O[k], t)
    return side(k) * wrap(a1['hdg'] - a0['hdg']) if a0 and a1 else None


def peak(k):
    r = L.get(k)
    if not r or not up(r, 3.0): return None
    a0 = at(O[k], 1.0)
    return max(side(k) * wrap(o['hdg'] - a0['hdg']) for o in O[k] if 1.0 - 1e-9 <= o['tS'] <= 3.0 + 1e-9)


def speed(k, t=2.5):
    r = L.get(k)
    if not r or not up(r, t): return None
    f = at(F[k], t)
    return f['vW'] if f else None


def sign_ok(k):
    x = [o['ask'] for o in O[k] if 1.0 <= o['tS'] < 2.0 and o['ask'] != 0]
    return (1 if st.mean(x) > 0 else -1) == side(k) if x else None


key = lambda k: (int(k.split(':')[1][1:]), int(k.split(':')[2][1:]))
ids = sorted(L, key=key)
talls = [k for k in ids if k.split(':')[3] == 'none' and k.split(':')[4] in ('left', 'right') and head(k) is not None]
tall_med = st.median(head(k) for k in talls)
tall_v = st.median(speed(k) for k in talls)
picked = []
for sd in ('left', 'right'):
    for seed in (1, 2, 3):
        c = [k for k in ids if k.startswith(f'big:s{seed}:') and k.endswith(f':compress:{sd}') and bal(L[k])]
        if c: picked.append(('Compress', c[0]))
for sd in ('left', 'right'):
    for seed in (1, 2, 3):
        c = [k for k in ids if k.startswith(f'big:s{seed}:') and k.endswith(f':crouch:{sd}') and bal(L[k])]
        if c: picked.append(('Crouch', c[0])); break
for sd in ('left', 'right'):
    c = [k for k in ids if k.endswith(f':compress:{sd}') and lasts(L[k])]
    if c: picked.append(('Control', c[0]))
cases = []
print(f"tall's Big median heading tS 1.0 -> 2.5: {tall_med:.2f} deg over {len(talls)} rides up at 2.5; their median vW at 2.5: {tall_v:.3f} m/s (guard {0.8 * tall_v:.3f})")
print('| kind | case | today (balance fall at tS / lasts) | lowest reserve | heading tS 1.0 -> 2.5 | largest to 3.0 | vW at 2.5 | target | guard (0.8 x tall vW) | side check | labels = coordinator\'s |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for kind, k in picked:
    r = L[k]; parts = k.split(':'); tk = ':'.join(parts[:3]) + f':none:{parts[4]}'
    th, tv = head(tk), speed(tk)
    tgt, src = (th, 'tall, same wave') if th is not None else (tall_med, "tall's Big median")
    vt, vsrc = (tv, 'tall, same wave') if th is not None and tv is not None else (tall_v, "tall's Big median")
    same = all(LC.get(x) == L.get(x) for x in (k, tk))
    h, p, v = head(k), peak(k), speed(k)
    fmt = lambda x, n=1: '-' if x is None else f'{x:.{n}f}'
    print(f"| {kind} | `{k}` | {'falls at %.2f (%s)' % (r['fellAt'], r['cause']) if r['fell'] else 'lasts'} | {r['lowest']:.3f} | {fmt(h)} | {fmt(p)} | {fmt(v, 3)} | {tgt:.1f} ({src}) | {0.8 * vt:.3f} ({vsrc}) | {sign_ok(k)} | {same} |")
    cases.append({'kind': kind, 'id': k, 'seed': int(parts[1][1:]), 'wave': int(parts[2][1:]), 'script': f'{parts[3]}:{parts[4]}', 'side': side(k),
                  'today': {'fell': r['fell'], 'fellAt': r['fellAt'], 'cause': r['cause'], 'lowest': r['lowest'], 'heading25': h, 'largest30': p, 'vW25': v},
                  'target': tgt, 'targetFrom': src, 'tallVW': vt, 'guard': 0.8 * vt, 'guardFrom': vsrc})
if OUT: json.dump({'tallMedian': tall_med, 'tallVW': tall_v, 'talls': len(talls), 'cases': cases}, open(OUT, 'w'), indent=1)
