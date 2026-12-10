"""3.9p: the leg-driven press's lines (REGISTRATION.md §5, amended §9), read from the probe's raw rows. Read only.

usage: R39P=<scratch>/39p python3 -I legs.py [s1|speed|press|board|feet|ctrl|a1|t1|all] [cells] [seeds]

  cells: comma-separated '<bench>/<variant>' folders under <scratch>/39p/runs (default: every R/*, N/legs, G/*, Nx/legs,
  Nl/legs, Nlate/legs found). Rows: <cell>/big_s<seed>.jsonl. A pair is `pump:X` and `hold:X` of one cell (its own holds;
  Nx, Nl and R pair with their own holds too), the same seed and wave, the same `standSea`. A ride "lasted" when its
  summary's `fellAfterStand` is null or above 5.0 s. Times are tS (s after the stand), the f row nearest within half a frame.
"""
import json
import os
import statistics
import sys
from collections import defaultdict

A = os.environ['R39P'].rstrip('/')
WHAT = sys.argv[1] if len(sys.argv) > 1 else 'all'
SEEDS = [int(s) for s in (sys.argv[3] if len(sys.argv) > 3 else '1,2,3').split(',')]
HOLD = 5.0
STEP = 1 / 60
BW = 73 * 9.81
STANCES = ['normal', 'crouch72', 'compress', 'crouch']
TIMES = [1.5, 2.0, 3.0, 4.0, 4.5, 5.0]
LINES = {'normal': 1, 'crouch72': 1, 'compress': 0, 'crouch': 0}
_cache = {}


def cells():
    if len(sys.argv) > 2 and sys.argv[2] not in ('', 'default'):
        return sys.argv[2].split(',')
    out = []
    for bench in ('R', 'N', 'G', 'Nx', 'Nl', 'Nlate'):
        d = f'{A}/runs/{bench}'
        if os.path.isdir(d):
            out += [f'{bench}/{v}' for v in sorted(os.listdir(d)) if v != 'off']
    return out


def load(cell, seed):
    """{(script, wave): {'f': [...], 'b': [...], 'summary': row}} for one file, or None if absent or unfinished."""
    key = (cell, seed)
    if key in _cache:
        return _cache[key]
    path = f'{A}/runs/{cell}/big_s{seed}.jsonl'
    if not os.path.exists(path):
        _cache[key] = None
        return None
    rides = defaultdict(lambda: {'f': [], 'b': [], 'summary': None})
    done = False
    for line in open(path):
        r = json.loads(line)
        k = r.get('kind')
        if k == 'done':
            done = True
        elif k in ('f', 'b'):
            rides[(r['script'], r['wave'])][k].append(r)
        elif k == 'summary' and r.get('stand') is not None:
            rides[(r['script'], r['wave'])]['summary'] = r
    if not done:
        raise SystemExit(f'{path}: not done')
    out = {k: v for k, v in rides.items() if v['summary'] is not None}
    _cache[key] = out
    return out


def fell(ride):
    s = ride['summary']
    return s['fellAfterStand'] is not None and s['fellAfterStand'] <= HOLD + 1e-6


def at(rows, t):
    best = None
    for r in rows:
        if abs(r['tS'] - t) <= STEP / 2 + 1e-9 and r.get('at', 1) == 1:
            best = r
    return best


def index(rows):
    return {round(r['tS'] * 60): r for r in rows}


def low_reserve(ride):
    vals = [r['res'] for r in ride['f'] if r.get('res') is not None and 1.0 - 1e-9 <= r['tS'] <= HOLD + 1e-9]
    return min(vals) if vals else None


def pairs(cell, stance):
    out = []
    for seed in SEEDS:
        rides = load(cell, seed)
        if rides is None:
            continue
        for (script, wave), h in rides.items():
            if script != f'hold:{stance}':
                continue
            p = rides.get((f'pump:{stance}', wave))
            if p and p['summary'].get('standSea') == h['summary'].get('standSea'):
                out.append((seed, wave, p, h))
    return out


def med(xs):
    return statistics.median(xs) if xs else float('nan')


def pumps(ride):
    """Each pump of a ride: (n, frames of its f rows while on)."""
    out = defaultdict(list)
    for r in ride['f']:
        fp = r.get('fp')
        if fp and fp.get('on') == 1:
            out[fp['n']].append(r)
    return sorted(out.items())


def pitch(b):
    import math
    return math.degrees(math.asin(max(-1.0, min(1.0, b['bf'][1]))))


def s1():
    print('## S1: lost of lasted, per cell and stance (line: normal <= 1, crouch72 <= 1, compress 0, the tuck 0; Nlate none)')
    for cell in cells():
        for st in STANCES:
            P = pairs(cell, st)
            if not P:
                continue
            lasted = [x for x in P if not fell(x[3])]
            lost = [x for x in lasted if fell(x[2])]
            line = 0 if cell.startswith('Nlate') else LINES[st]
            regs = []
            for seed, wave, p, h in P:
                ps, hs = p['summary'], h['summary']
                why = []
                if not fell(h) and fell(p):
                    why.append(f"lost at {ps['fellAfterStand']:.2f} {ps['cause']}")
                if fell(h) and fell(p) and hs['cause'] == 'balance' and ps['fellAfterStand'] <= hs['fellAfterStand'] - 0.25:
                    why.append(f"balance fall {hs['fellAfterStand'] - ps['fellAfterStand']:.2f} s sooner")
                a, b = low_reserve(h), low_reserve(p)
                if a is not None and b is not None and b < a - 0.10:
                    why.append(f'lowest reserve {a:.2f} -> {b:.2f}')
                if why:
                    regs.append(f's{seed} w{wave}: ' + '; '.join(why))
            dres = [low_reserve(p) - low_reserve(h) for _, _, p, h in P if low_reserve(p) is not None and low_reserve(h) is not None]
            verdict = 'PASS' if len(lost) <= line else 'FAIL'
            print(f'{cell:14s} {st:9s} lasted {len(lasted):2d} lost {len(lost):2d} (line {line}) {verdict}  lowest reserve change, median {med(dres):+.3f}')
            for r in regs:
                print(f'    regression {r}')


def speed():
    print('## Speed: median net vW (pump - hold), pairs both standing; line normal >= +0.19 at 4.0 and >= +0.21 at 5.0; Compress below normal')
    for cell in cells():
        rows = {}
        for st in STANCES:
            P = pairs(cell, st)
            if not P:
                continue
            cols = []
            for t in TIMES:
                v = []
                for _, _, p, h in P:
                    a, b = at(p['f'], t), at(h['f'], t)
                    if a and b:
                        v.append(a['vW'] - b['vW'])
                rows[(st, t)] = med(v)
                cols.append(f'{t}: {med(v):+.3f} ({len(v)})')
            mean = []
            for _, _, p, h in P:
                F, H = index(p['f']), index(h['f'])
                d = [F[n]['vW'] - H[n]['vW'] for n in range(210, 301) if n in F and n in H and F[n].get('at') == 1 and H[n].get('at') == 1]
                if len(d) == 91:
                    mean.append(sum(d) / len(d))
            print(f'{cell:14s} {st:9s} ' + '  '.join(cols) + f'  mean 3.5-5.0: {med(mean):+.3f} ({len(mean)})')
        if ('normal', 4.0) in rows:
            ok = rows[('normal', 4.0)] >= 0.19 and rows[('normal', 5.0)] >= 0.21
            cmp = ('compress', 4.0) in rows and rows[('compress', 4.0)] < rows[('normal', 4.0)] and rows[('compress', 5.0)] < rows[('normal', 5.0)]
            print(f'{cell:14s} speed line {"PASS" if ok else "FAIL"}; Compress below normal {"yes" if cmp else "no"}')


def press():
    print('## The press: the hips (fp.hh) drop >= 0.8 x D_eff below their height at the pump start, every full pump on a standing rider')
    for cell in cells():
        for st in ('normal', 'crouch72', 'compress'):
            P = pairs(cell, st)
            n = miss = 0
            drops, ratio, misses = [], [], []
            for seed, wave, p, _ in P:
                F = index(p['f'])
                for k, rows in pumps(p):
                    de = max(r['fp'].get('de', 0) for r in rows)
                    T = rows[0]['fp'].get('T', 0)
                    if de <= 0 or len(rows) < round(T / STEP) - 1:
                        continue
                    n0 = round(rows[0]['tS'] * 60)
                    start = F.get(n0 - 1, rows[0])
                    end = F.get(round(rows[-1]['tS'] * 60) + 1)
                    if not end or end.get('at') != 1:
                        continue
                    d = start['fp']['hh'] - min(r['fp']['hh'] for r in rows)
                    n += 1
                    drops.append(d)
                    ratio.append(d / de)
                    if d < 0.8 * de:
                        miss += 1
                        misses.append(f's{seed} w{wave} pump {k} at {rows[0]["tS"]:.2f}: {d:.3f} of {de:.3f}')
            if n:
                print(f'{cell:14s} {st:9s} full pumps {n:3d}, missing the line {miss:2d}; hips drop median {med(drops):.3f} m, '
                      f'over D_eff median {med(ratio):.2f}')
                for m in misses[:12]:
                    print(f'    miss {m}')


def board():
    print('## The board per pump (reported): pump - hold pitch (deg, nose up +) its max and min; sink: pump - hold sy (cm, + deeper) max and min')
    for cell in cells():
        for st in ('normal', 'crouch72', 'compress'):
            up, down, deep, high = [], [], [], []
            for seed, wave, p, h in pairs(cell, st):
                PB, HB = index(p['b']), index(h['b'])
                for k, rows in pumps(p):
                    dp, ds = [], []
                    for r in rows:
                        n = round(r['tS'] * 60)
                        if n in PB and n in HB:
                            dp.append(pitch(PB[n]) - pitch(HB[n]))
                            ds.append(PB[n]['sy'] - HB[n]['sy'])
                    if dp:
                        up.append(max(dp)); down.append(min(dp)); deep.append(100 * max(ds)); high.append(100 * min(ds))
            if up:
                print(f'{cell:14s} {st:9s} pumps {len(up):3d}  nose up max med {med(up):+.1f}, nose down min med {med(down):+.1f} deg; '
                      f'sink max med {med(deep):+.1f}, rise min med {med(high):+.1f} cm')


def feet():
    print('## The feet per pump (reported): the feet normal low and peak (BW); pumps with a low under 0.2 BW; the gate; presses kept and ignored')
    for cell in cells():
        for st in ('normal', 'crouch72', 'compress'):
            lows, peaks, waits, ig, kept, under = [], [], [], 0, 0, 0
            for seed, wave, p, _ in pairs(cell, st):
                for k, rows in pumps(p):
                    nf = [r['fp'].get('nf', 0) / BW for r in rows if 'nf' in r['fp']]
                    if nf:
                        lows.append(min(nf)); peaks.append(max(nf)); under += min(nf) < 0.2
                wait = 0
                for r in p['f']:
                    fp = r.get('fp') or {}
                    if fp.get('g') == 1:
                        wait = max(wait, fp.get('gw', 0))
                    if fp.get('kp') == 1:
                        pass
                waits.append(wait)
                last = p['f'][-1].get('fp') or {}
                ig += last.get('ig', 0)
                kept += sum(1 for a, b in zip(p['f'], p['f'][1:]) if (b.get('fp') or {}).get('kp') == 1 and (a.get('fp') or {}).get('kp') != 1)
            if lows:
                print(f'{cell:14s} {st:9s} pumps {len(lows):3d} feet low med {med(lows):.2f} (min {min(lows):.2f}), peak med {med(peaks):.2f}; '
                      f'low < 0.2 BW in {under}; longest gate wait per ride med {med(waits):.3f} s; kept {kept}, ignored {ig}')


def same(a, b, drop=('fp', 'script', 'ms')):
    return {k: v for k, v in a.items() if k not in drop} == {k: v for k, v in b.items() if k not in drop}


def ctrl():
    print('## C1 (hold off = hold legs), C2 (off: pump = hold), C3 (legs: pump = hold before tS 1.0), C4 (every press accounted for)')
    for seed in SEEDS:
        off, legs = load('N/off', seed), load('N/legs', seed)
        if off is None or legs is None:
            continue
        c1 = c2 = c3 = 0
        bad = []
        for (script, wave), h in off.items():
            if script.startswith('hold:') and (script, wave) in legs:
                g = legs[(script, wave)]
                ok = len(h['f']) == len(g['f']) and all(same(x, y) for x, y in zip(h['f'], g['f'])) and same(h['summary'], g['summary'])
                c1 += ok
                if not ok:
                    bad.append(f'C1 {script} w{wave}')
                p = off.get(('pump:' + script[5:], wave))
                if p:
                    ok = len(p['f']) == len(h['f']) and all(same(x, y) for x, y in zip(p['f'], h['f']))
                    c2 += ok
                    if not ok:
                        bad.append(f'C2 {script[5:]} w{wave}')
                q = legs.get(('pump:' + script[5:], wave))
                if q:
                    a = [r for r in q['f'] if r['tS'] < 1.0 - 1e-9]
                    b = [r for r in g['f'] if r['tS'] < 1.0 - 1e-9]
                    ok = len(a) == len(b) and all(same(x, y) for x, y in zip(a, b))
                    c3 += ok
                    if not ok:
                        bad.append(f'C3 {script[5:]} w{wave}')
        print(f's{seed}: C1 {c1} same, C2 {c2} same, C3 {c3} same; differing: {bad or "none"}')
    for cell in cells():
        pr = n = ig = 0
        lines = []
        for seed in SEEDS:
            rides = load(cell, seed)
            if rides is None:
                continue
            for (script, wave), r in rides.items():
                if not script.startswith('pump:'):
                    continue
                prev = {}
                for row in r['f']:
                    fp = row.get('fp') or {}
                    if fp.get('ig', 0) > prev.get('ig', 0):
                        why = 'the gate\'s wait' if prev.get('g') == 1 else 'a press already kept or waiting' if prev.get('on') == 1 or prev.get('g') == 1 or prev.get('kp') == 1 else 'not standing on the water'
                        lines.append(f's{seed} w{wave} {script} at {row["tS"]:.2f}: {why}')
                    prev = fp or prev
                last = prev
                pr += last.get('pr', 0); n += last.get('n', 0); ig += last.get('ig', 0)
        print(f'C4 {cell:14s} presses {pr}, pumps {n}, ignored {ig}')
        for l in lines[:20]:
            print(f'    ignored {l}')


def a1():
    print('## A1: b1 with legs and no presses equals off, every ride')
    for seed in SEEDS:
        off, legs = load('b1/off', seed), load('b1/legs', seed)
        if off is None or legs is None:
            continue
        ok = bad = 0
        for k, r in off.items():
            g = legs.get(k)
            if g and len(r['f']) == len(g['f']) and all(same(x, y) for x, y in zip(r['f'], g['f'])) and same(r['summary'], g['summary']):
                ok += 1
            else:
                bad += 1
        print(f's{seed}: same {ok}, differing {bad}')


def t1():
    print('## T1: RideSession.step per standing frame, ms: median and p95 (line: legs no presses within 3 % of off, during a pump within 5 %)')
    groups = defaultdict(list)
    for v in ('off', 'legs'):
        # The tm job's rows: jobs.txt names it 'tm', so they are under runs/tm/t/<variant> (fixed after the round; was runs/t).
        rides = load(f'tm/t/{v}', 1)
        if rides is None:
            continue
        for (script, _), r in rides.items():
            for row in r['f']:
                if row.get('ph') != 'standing' or 'ms' not in row:
                    continue
                fp = row.get('fp') or {}
                key = v if v == 'off' else ('legs, pump' if fp.get('on') == 1 else 'legs, no pump')
                groups[key].append(row['ms'])
    for k, xs in groups.items():
        xs.sort()
        print(f'{k:14s} n {len(xs):6d} median {med(xs):.4f} p95 {xs[int(0.95 * (len(xs) - 1))]:.4f}')


for name, fn in (('s1', s1), ('speed', speed), ('press', press), ('board', board), ('feet', feet), ('ctrl', ctrl), ('a1', a1), ('t1', t1)):
    if WHAT in (name, 'all'):
        fn()
        print()
