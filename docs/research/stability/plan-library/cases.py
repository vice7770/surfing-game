#!/usr/bin/env python3
"""3.6y: the builder's own case reader (README §0.3), written apart from the coordinator's `coordinator-cases.py`.

The 36 Big Compress turns stood on today (3.6j's off labels `<scratch>/review36j/m/off/big/rides.jsonl`, rows
`<scratch>/36j/scr/off/big_s<seed>.jsonl`). Per case: today's outcome by the report's labels, H today (the side's sign x the
wrapped change of the `o` row's `hdg` from the frame within 0.009 s of tS 1.0 to that of tS 2.5, on rides up at 2.5), the
target and the guard by 3.6x's rule (tall's same-wave H and 0.8 x vW at tS 2.5 when tall, `none:<side>`, is up at 2.5;
else tall's Big medians), the twin's vW at the stand + 0.7 s (the report's wave rule), and the order: seed, wave, left
before right.

    python3 -I cases.py <scratch> <out.json> > cases.md
"""
import json, statistics, sys

S, OUT = sys.argv[1], sys.argv[2]
lab = {}
for line in open(f'{S}/review36j/m/off/big/rides.jsonl'):
    o = json.loads(line); lab[o['id']] = o
rows = {}
for seed in (1, 2, 3):
    for line in open(f'{S}/36j/scr/off/big_s{seed}.jsonl'):
        if line.startswith('{"kind":"o"') or line.startswith('{"kind":"f"'):
            o = json.loads(line)
            rows.setdefault((f"big:s{seed}:w{o['wave']}:{o['script']}", o['kind']), []).append(o)


def frame(cid, kind, t):
    best = None
    for o in rows.get((cid, kind), []):
        if abs(o['tS'] - t) < 0.009 and (best is None or abs(o['tS'] - t) < abs(best['tS'] - t)): best = o
    return best


def up_at(L, t):
    return L['stood'] and not (L['fell'] and L['fellAt'] <= t) and not (L['cut'] and L['exposure'] <= t)


def wrap(d): return (d + 180.0) % 360.0 - 180.0


def side(cid): return 1 if cid.endswith(':left') else -1


def heading(cid):
    L = lab.get(cid)
    if not L or not up_at(L, 2.5): return None
    a, b = frame(cid, 'o', 1.0), frame(cid, 'o', 2.5)
    return side(cid) * wrap(b['hdg'] - a['hdg']) if a and b else None


def speed(cid):
    L = lab.get(cid)
    if not L or not up_at(L, 2.5): return None
    f = frame(cid, 'f', 2.5)
    return f['vW'] if f else None


tall = [k for k, L in lab.items() if L['group'] == 'big' and L['script'] in ('none:left', 'none:right') and up_at(L, 2.5)]
mH = statistics.median(heading(k) for k in tall)
mV = statistics.median(speed(k) for k in tall)
ids = [k for k, L in lab.items() if L['group'] == 'big' and L['script'] in ('compress:left', 'compress:right') and L['stood']]
ids.sort(key=lambda k: (lab[k]['seed'], lab[k]['wave'], 0 if k.endswith('left') else 1))
out = []
print(f"tall's Big medians at tS 2.5 ({len(tall)} rides): H {mH:.4f} deg, V {mV:.4f} m/s\n")
print('| # | case | today | H today | target | guard | twin vW +0.7 |')
print('| --- | --- | --- | --- | --- | --- | --- |')
for n, k in enumerate(ids, 1):
    L = lab[k]
    tk = k.rsplit(':', 2)[0] + ':none:' + k.rsplit(':', 1)[1]
    th, tv = heading(tk), speed(tk)
    same = th is not None and tv is not None
    target, guard = (th, 0.8 * tv) if same else (mH, 0.8 * mV)
    today = 'lasts' if (not L['fell'] and not L['cut']) else (f"{L['cause']} at {L['fellAt']:.2f}" if L['fell'] else 'cut')
    h = heading(k)
    out.append({'n': n, 'id': k, 'seed': L['seed'], 'wave': L['wave'], 'script': L['script'], 'today': today, 'cause': L['cause'], 'fellAt': L['fellAt'],
                'lasts': not L['fell'] and not L['cut'], 'H': h, 'V': speed(k), 'lowest': L['lowest'], 'target': target, 'guard': guard,
                'from': 'tall, same wave' if same else "tall's median", 'twinVW': L['twinVW'], 'standSea': L['standSea']})
    print(f"| {n} | `{k}` | {today} | {'-' if h is None else f'{h:.1f}'} | {target:.2f} ({out[-1]['from']}) | {guard:.3f} | {L['twinVW']} |")
c = {}
for o in out: c[o['today'].split(' ')[0]] = c.get(o['today'].split(' ')[0], 0) + 1
print(f"\ntoday: {c}; cases {len(out)} on {len({(o['seed'], o['wave']) for o in out})} waves")
json.dump({'tallMedianH': mH, 'tallMedianV': mV, 'cases': out}, open(OUT, 'w'), indent=1)
