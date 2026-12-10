"""3.9q: 1a's reader (REGISTRATION.md §2.4), on sline-probe.ts' organic rows.

usage: python3 -I sline.py <runs dir> [<base arm> <arm>] [--seeds 1,2,3] [--rides]     files <runs dir>/<arm>/big_s<seed>.jsonl; arms default sl/A0 sl/A1
Per ride (arm, seed, wave, script): the speed at tS 1-8 over the ground (`vG`) and through the water (`vW`); the time
above 0.3 of the face; each turn (from the `s` rows' phases: 1 up, 2 down) with its length, heading change toward the
turn (the `o` rows' heading, unwrapped), psi at its start and end, the speed kept; the turn pair; how the ride ends.
Writes the per-ride table to stdout with the summaries; `--rides` prints every ride.
"""
import json
import os
import statistics as stt
import sys

SCRIPTS = ('hisway:sline', 'hisway:sline1', 'hisway')
PHASE = {-2: 'straight', -1: 'held line', 0: 'released', 1: 'up turn', 2: 'down turn', None: 'before the drive'}


def q(xs, p):
    v = sorted(x for x in xs if x is not None)
    if not v:
        return None
    at = p * (len(v) - 1)
    lo, hi = int(at), min(len(v) - 1, int(at) + 1)
    return v[lo] + (v[hi] - v[lo]) * (at - lo)


def fm(x, n=2):
    return '-' if x is None else f'{x:.{n}f}'


def med(xs, n=2):
    return f'{fm(q(xs, 0.5), n)} ({fm(q(xs, 0.1), n)}..{fm(q(xs, 0.9), n)})' if any(x is not None for x in xs) else '-'


def unwrap(hs):
    out, prev, acc = [], None, 0.0
    for h in hs:
        if prev is not None:
            d = (h - prev + 180) % 360 - 180
            acc += d
        else:
            acc = h
        out.append(acc)
        prev = h
    return out


def load(path):
    rides = {}
    for line in open(path):
        r = json.loads(line)
        s = r.get('script')
        if r['kind'] == 'summary':
            rides.setdefault((r['wave'], s), {})['summary'] = r
            continue
        if s not in SCRIPTS or 'tS' not in r:
            continue
        ride = rides.setdefault((r['wave'], s), {})
        ride.setdefault(r['kind'], []).append(r)
    return rides


def at(rows, t, tol=1 / 120 + 1e-6):
    best = None
    for r in rows:
        if r['tS'] is None:
            continue
        d = abs(r['tS'] - t)
        if d <= tol and (best is None or d < abs(best['tS'] - t)):
            best = r
    return best


def ride_stats(ride):
    sm = ride.get('summary', {})
    f = [r for r in ride.get('f', []) if r.get('ph') == 'standing']
    stood = sm.get('stand') is not None
    if not stood:
        return None
    fell = sm.get('fellAfterStand')
    out = {'fell': fell, 'cause': sm.get('cause'), 'v': {}, 'w': {}}
    for k in range(1, 9):
        r = at(f, k) if k < 8 else (at(f, 8) or at(f, 7.9833))
        out['v'][k] = r['vG'] if r else None
        out['w'][k] = r['vW'] if r else None
    s = ride.get('s', [])
    o = ride.get('o', [])
    hd = dict(zip([r['tS'] for r in o], unwrap([r['hdg'] for r in o])))
    fv = {r['tS']: r for r in f}
    # time above 0.3 of the face: the s rows (standing, after the step)
    above_drive = [r for r in s if r['tS'] >= 0.5 - 1e-9]
    out['above'] = sum(1 for r in above_drive if (r['sh'] or 0) > 0.3) / len(above_drive) if above_drive else None
    out['above8'] = sum(1 for r in s if r['tS'] <= 8 + 1e-9 and (r['sh'] or 0) > 0.3) / 480
    out['dir'] = s[0]['dir'] if s else None
    # the turns
    turns = []
    cur = None
    for i, r in enumerate(s):
        ph = r['ph']
        if cur and ph != cur['ph']:
            cur['end'] = r['tS']
            cur['cut'] = False
            turns.append(cur)
            cur = None
        if ph in (1, 2) and cur is None:
            cur = {'ph': ph, 'start': r['tS'], 'pStart': r['pB'], 'aim': r.get('aim')}
    if cur:
        cur['end'] = s[-1]['tS']
        cur['cut'] = fell is not None
        turns.append(cur)
    d = out['dir'] or 1
    sv = {r['tS']: r for r in s}
    for t in turns:
        sign = d if t['ph'] == 1 else -d
        h0, h1 = hd.get(t['start']), hd.get(t['end'])
        # The heading over the turn: from the step it began on to the step it ended on (both after the step).
        t['dh'] = sign * (h1 - h0) if h0 is not None and h1 is not None else None
        t['len'] = t['end'] - t['start']
        e = sv.get(t['end'])
        t['pEnd'] = e['pB'] if e else None
        a, b = fv.get(t['start']), fv.get(t['end'])
        t['kG'] = b['vG'] / a['vG'] if a and b and a['vG'] else None
        t['kW'] = b['vW'] / a['vW'] if a and b and a['vW'] else None
        t['vG0'] = a['vG'] if a else None
        t['vG1'] = b['vG'] if b else None
        t['vW0'] = a['vW'] if a else None
        t['vW1'] = b['vW'] if b else None
    out['turns'] = turns
    up = [t for t in turns if t['ph'] == 1]
    out['firstUp'] = up[0]['start'] if up else None
    out['psiUp'] = up[0]['pStart'] if up else None
    pairs = []
    for i, t in enumerate(turns):
        if t['ph'] == 1 and i + 1 < len(turns) and turns[i + 1]['ph'] == 2 and t['vG0'] and turns[i + 1]['vG1'] is not None:
            pairs.append({'kG': turns[i + 1]['vG1'] / t['vG0'], 'kW': (turns[i + 1]['vW1'] / t['vW0']) if t['vW0'] else None, 'cut': turns[i + 1]['cut']})
    out['pairs'] = pairs
    # how it ends, and in which phase
    last = s[-1]['ph'] if s else None
    if fell is None:
        out['end'] = 'held 8 s'
    else:
        out['end'] = f"{sm.get('cause')} at {fell:.2f} s, {PHASE.get(last, '?') if s else 'before the drive'}"
        out['endPhase'] = PHASE.get(last, '?') if s else 'before the drive'
    # fell in an up turn or within 0.5 s after one
    out['fellUp'] = fell is not None and any(t['ph'] == 1 and t['start'] <= fell <= t['end'] + 0.5 + 1e-9 for t in turns)
    return out


def table(arm, seeds, rides_by, script):
    st = [x for x in (rides_by[(arm, sd, w, script)] for sd, w, s in sorted(k[1:] for k in rides_by if k[0] == arm and k[3] == script)) if x]
    stats = [x for x in st]
    n = len(stats)
    if not n:
        return
    print(f'\n#### {arm}, `{script}`: {n} rides stood (seeds {",".join(map(str, seeds))})\n')
    standing = [sum(1 for x in stats if x['v'][k] is not None) for k in range(1, 9)]
    print(f"- standing at tS 1..8: {' / '.join(map(str, standing))}")
    ends = {}
    for x in stats:
        k = 'held 8 s' if x['fell'] is None else f"{x['cause']} ({x.get('endPhase')})"
        ends[k] = ends.get(k, 0) + 1
    print('- ends: ' + ', '.join(f'{k} {v}' for k, v in sorted(ends.items(), key=lambda kv: -kv[1])))
    print(f"- ground speed p50 of those standing, 1..8 s: {' / '.join(fm(q([x['v'][k] for x in stats], 0.5)) for k in range(1, 9))}")
    print(f"- ground speed p50, a ride down counting 0, 1..8 s: {' / '.join(fm(q([x['v'][k] or 0.0 for x in stats], 0.5)) for k in range(1, 9))}")
    print(f"- through the water p50 of those standing, 1..8 s: {' / '.join(fm(q([x['w'][k] for x in stats], 0.5)) for k in range(1, 9))}")
    print(f"- time above 0.3 of the face: of the standing steps from tS 0.5 {med([x['above'] for x in stats])}; of the 8 s {med([x['above8'] for x in stats])}")
    if script == 'hisway':
        return
    reach = [x for x in stats if x['firstUp'] is not None]
    print(f"- reached a first up turn: {len(reach)} of {n}, at tS {med([x['firstUp'] for x in reach])}; ψ there {med([x['psiUp'] for x in reach], 1)} deg")
    for ph, name in ((1, 'up'), (2, 'down')):
        ts = [t for x in stats for t in x['turns'] if t['ph'] == ph]
        if not ts:
            print(f'- {name} turns: none')
            continue
        done = [t for t in ts if not t['cut']]
        print(f"- {name} turns: {len(ts)} ({len(ts) - len(done)} cut by a fall); length {med([t['len'] for t in ts])} s; heading change toward the turn "
              f"{med([t['dh'] for t in ts], 1)} deg; ψ start {med([t['pStart'] for t in ts], 1)} → end {med([t['pEnd'] for t in ts], 1)}; "
              f"speed kept, ground {med([t['kG'] for t in done], 3)}, through the water {med([t['kW'] for t in done], 3)} (turns not cut)")
    pairs = [p for x in stats for p in x['pairs'] if not p['cut']]
    print(f"- turn pairs (an up turn and its down turn, not cut): {len(pairs)}; speed kept, ground {med([p['kG'] for p in pairs], 3)}, through the water {med([p['kW'] for p in pairs], 3)}")
    fu = [x for x in reach if x['fellUp']]
    print(f"- fell in an up turn or within 0.5 s after it: {len(fu)} of {len(reach)} that reached one")


def v2(rides_by, base, arm, script):
    keys = sorted(k[1:3] for k in rides_by if k[0] == base and k[3] == script)
    d5, d8, da, both5, both8 = [], [], [], [], []
    for sd, w in keys:
        a, b = rides_by.get((base, sd, w, script)), rides_by.get((arm, sd, w, script))
        if not a or not b:
            continue
        d5.append((b['v'][5] or 0) - (a['v'][5] or 0))
        d8.append((b['v'][8] or 0) - (a['v'][8] or 0))
        da.append(b['above8'] - a['above8'])
        if a['v'][5] is not None and b['v'][5] is not None:
            both5.append(b['v'][5] - a['v'][5])
        if a['v'][8] is not None and b['v'][8] is not None:
            both8.append(b['v'][8] - a['v'][8])
    print(f"\n#### V2 (descriptive in phase 1), `{script}`: {arm} minus {base}, paired by seed and wave ({len(d5)} pairs)\n")
    print(f"- ground speed at tS 5: median {fm(q(d5, 0.5))} m/s (a ride down counts 0); on the {len(both5)} standing in both {fm(q(both5, 0.5))}")
    print(f"- ground speed at tS 8: median {fm(q(d8, 0.5))} m/s; on the {len(both8)} standing in both {fm(q(both8, 0.5))}")
    print(f"- time above 0.3 of the 8 s: median {fm(q(da, 0.5), 3)}")
    print(f"- V2 {'met' if (q(d5, 0.5) or 0) > 0 and (q(d8, 0.5) or 0) > 0 and (q(da, 0.5) or 0) > 0 else 'not met'} (each median must be above 0)")


def main():
    # 3.9q phase 2: `--seeds 1,2,3` reads only those seeds (default: every seed file present, as phase 1).
    argv = sys.argv[1:]
    only = None
    if '--seeds' in argv:
        i = argv.index('--seeds')
        only = {int(x) for x in argv[i + 1].split(',')}
        argv = argv[:i] + argv[i + 2:]
    args = [a for a in argv if not a.startswith('--')]
    root = args[0]
    base, arm = (args[1], args[2]) if len(args) >= 3 else ('sl/A0', 'sl/A1')
    rides_by = {}
    seeds = set()
    for a in (base, arm):
        d = os.path.join(root, a)
        for name in sorted(os.listdir(d)) if os.path.isdir(d) else []:
            if not (name.startswith('big_s') and name.endswith('.jsonl')):
                continue
            sd = int(name[5:-6])
            if only is not None and sd not in only:
                continue
            seeds.add(sd)
            for (w, s), ride in load(os.path.join(d, name)).items():
                if s in SCRIPTS:
                    rides_by[(a, sd, w, s)] = ride_stats(ride)
    for script in SCRIPTS:
        for a in (base, arm):
            table(a, sorted(seeds), rides_by, script)
        if script != 'hisway':
            v2(rides_by, base, arm, script)
    if '--rides' in sys.argv:
        print('\n#### Every ride\n')
        print('| arm | seed | wave | script | dir | first up (tS, ψ) | turns (side, length s, Δheading toward it °, kept vG; * cut by the fall) | vG 1..8 s | vW 1..8 s | above 0.3 (of 8 s) | end |')
        print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
        for (a, sd, w, s), x in sorted(rides_by.items(), key=lambda kv: (kv[0][0], kv[0][1], kv[0][2], kv[0][3])):
            if not x or s == 'hisway':
                continue
            turns = '; '.join(f"{'U' if t['ph'] == 1 else 'D'} {t['len']:.2f} {fm(t['dh'], 0)} {fm(t['kG'])}{'*' if t['cut'] else ''}" for t in x['turns']) or '-'
            print(f"| {a} | {sd} | {w} | {s} | {x['dir']} | {fm(x['firstUp'])}, {fm(x['psiUp'], 0)} | {turns} | {' '.join(fm(x['v'][k], 1) for k in range(1, 9))} | {' '.join(fm(x['w'][k], 1) for k in range(1, 9))} | {fm(x['above8'], 2)} | {x['end']} |")


main()
