"""3.9j: part C's reader (REGISTRATION.md §5), on the extended bot probe's JSON files.

usage: python3 -I bots.py <bots dir> <base arm> [<arm> ...]     files: <bots dir>/<arm>/<water>_s<seed>.json, water today|kin
       python3 -I bots.py --same <file a> <file b>             the S-line control: every key but the wall clock and 3.9j's
                                                              own keys (extra, heldSteer, slines) equal
C1, the held line (per arm, water, ψ and stance; W1b's `bots` table plus the stick):
- lines; W1's pass (at least 2 s standing with share >= 0.3 at >= 6 m/s over the ground); the ends;
- ground and through-water speed at 1, 2, 3 s (p50 of the lines standing then);
- **the held ψ**: `psiNow` of the standing samples from 0.5 s, p50 (p10-p90);
- **the full-lock share**: of the same samples, the share with |stick| = 1 (`heldSteer`); and the proxy
  |ψ - psiNow of the previous sample| >= 180 / (π · gain), with its agreement with the recorded stick.
C2, the S-line (per arm and water):
- ground and through-water speed at 1-8 s (p50 (n standing));
- the time above 0.3 of the face: seconds standing with share >= 0.3, over 8 s (a fall counts as time off) and over the
  time standing;
- the turns: count per line, and per side (up, down): the length (s), the heading change toward the turn's side (deg),
  the speed kept (ground at its end / at its start; through the water likewise), p50;
- the ends.
V2 (each arm against the base, paired by water, seed and crest): the S-line's ground speed at 5 s and 8 s (a fallen line
counts 0 m/s; the median over lines standing in both beside it) and its time above 0.3; the median > 0 passes.
"""
import json
import math
import os
import statistics as stt
import sys


def load(p):
    with open(p) as f:
        return json.load(f)


if sys.argv[1] == '--same':
    a, b = load(sys.argv[2]), load(sys.argv[3])
    skip = {'wallSeconds', 'extra', 'heldSteer', 'slines'}
    keys = sorted((set(a) | set(b)) - skip)
    diff = [k for k in keys if a.get(k) != b.get(k)]
    print(f'{len(keys)} keys compared; differ: {", ".join(diff) or "none"}')
    if 'bots' in diff:
        n = sum(1 for x, y in zip(a['bots'], b['bots']) if x != y)
        print(f'  bots: {len(a["bots"])} / {len(b["bots"])} lines, {n} differ')
    sys.exit(1 if diff else 0)

root, base, arms = sys.argv[1], sys.argv[2], sys.argv[3:]


def q(xs, p):
    v = sorted(x for x in xs if x is not None)
    if not v:
        return None
    at = p * (len(v) - 1)
    lo, hi = int(at), min(len(v) - 1, int(at) + 1)
    return v[lo] + (v[hi] - v[lo]) * (at - lo)


def f(x, n=2):
    return '-' if x is None else f'{x:.{n}f}'


def runs(arm):
    out = {}
    d = os.path.join(root, arm)
    for name in sorted(os.listdir(d)) if os.path.isdir(d) else []:
        if name.endswith('.json'):
            water, seed = name[:-5].split('_s')
            out[(water, int(seed))] = load(os.path.join(d, name))
    return out


def at(samples, t):
    x = next((s for s in samples if s['t'] >= t - 1e-6), None)
    return x if x is not None and x['riding'] else None


def c1(arm, rs):
    print(f'\n### C1, the held line: {arm}\n')
    print('| water | ψ | stance | lines | pass | ends | ground 1 / 2 / 3 s | through 1 / 2 / 3 s | held ψ p50 (p10-p90) | full lock (stick) | full lock (proxy; agrees) |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    for water in ('today', 'kin'):
        rr = [r for (w, s), r in rs.items() if w == water]
        if not rr:
            continue
        gain = rr[0].get('gain', 2.5)
        lim = 180 / (math.pi * gain)
        for psi, comp in ((50, 0), (60, 0), (50, 1), (60, 1)):
            lines = [(b, r['heldSteer'][i] if 'heldSteer' in r else None) for r in rr for i, b in enumerate(r['bots']) if b['psi'] == psi and b.get('compress', 0) == comp]
            good = [sum(1 for x in b['samples'] if x['riding'] and x['share'] >= 0.3 and x['ground'] >= 6) / 60 for b, _ in lines]
            ends = {}
            for b, _ in lines:
                e = str(b.get('end') or '?').split(' at ')[0]
                ends[e] = ends.get(e, 0) + 1
            psis, lock, proxy, agree = [], [], [], []
            for b, st in lines:
                for i, x in enumerate(b['samples']):
                    if not (x['riding'] and x['t'] >= 0.5 and x['psiNow'] is not None):
                        continue
                    psis.append(x['psiNow'])
                    if st is not None and i < len(st):
                        lock.append(abs(st[i]) >= 1 - 1e-9)
                    if i > 0 and b['samples'][i - 1]['psiNow'] is not None:
                        p = abs(psi - b['samples'][i - 1]['psiNow']) >= lim
                        proxy.append(p)
                        if st is not None and i < len(st):
                            agree.append(p == (abs(st[i]) >= 1 - 1e-9))
            g = ' / '.join(f(q([at(b['samples'], t)['ground'] for b, _ in lines if at(b['samples'], t)], 0.5)) for t in (1, 2, 2.98))
            w = ' / '.join(f(q([at(b['samples'], t)['through'] for b, _ in lines if at(b['samples'], t)], 0.5)) for t in (1, 2, 2.98))
            share = lambda xs: f'{100 * sum(xs) / len(xs):.0f} %' if xs else '-'
            print(f"| {water} | {psi} | {'Compress' if comp else 'tall'} | {len(lines)} | {sum(1 for x in good if x >= 2)} | "
                  + ', '.join(f'{k} {n}' for k, n in sorted(ends.items(), key=lambda kv: -kv[1]))
                  + f' | {g} | {w} | {f(q(psis, 0.5), 1)} ({f(q(psis, 0.1), 1)}-{f(q(psis, 0.9), 1)}) | {share(lock)} | {share(proxy)}; {share(agree)} |')


def sline_stats(line):
    s = line['samples']
    up = [x for x in s if x['riding']]
    above = sum(1 for x in up if x['share'] >= 0.3) / 60
    standing = len(up) / 60
    return {'above8': above / 8, 'aboveStand': above / standing if standing else None,
            'g5': (at(s, 5) or {}).get('ground', 0.0), 'g8': (at(s, 7.98) or {}).get('ground', 0.0),
            'g5s': (at(s, 5) or {}).get('ground'), 'g8s': (at(s, 7.98) or {}).get('ground')}


def c2(arm, rs):
    print(f'\n### C2, the S-line: {arm}\n')
    for water in ('today', 'kin'):
        rr = [r for (w, s), r in rs.items() if w == water]
        lines = [l for r in rr for l in r.get('slines', [])]
        if not lines:
            continue
        print(f'{water}: {len(lines)} lines; ends: ' + ', '.join(f'{k} {v}' for k, v in sorted({e: sum(1 for l in lines if l["end"].split(" at ")[0] == e) for e in {l["end"].split(" at ")[0] for l in lines}}.items())))
        print('  speed p50 (n standing), ground / through: ' + '; '.join(
            f"{t} s {f(q([at(l['samples'], t)['ground'] for l in lines if at(l['samples'], t)], 0.5))} / {f(q([at(l['samples'], t)['through'] for l in lines if at(l['samples'], t)], 0.5))} ({sum(1 for l in lines if at(l['samples'], t))})"
            for t in (1, 2, 3, 4, 5, 6, 7, 7.98)))
        st = [sline_stats(l) for l in lines]
        print(f"  time above 0.3 of the face: p50 {f(q([x['above8'] for x in st], 0.5))} of 8 s; {f(q([x['aboveStand'] for x in st], 0.5))} of the time standing")
        for side in ('up', 'down'):
            ts = [t for l in lines for t in l['turns'] if t['side'] == side and t.get('t1') is not None]
            sign = 1 if side == 'up' else -1
            ch = [sign * (((t['h1'] - t['h0']) + 180) % 360 - 180) for t in ts]
            kept = [t['ground1'] / t['ground0'] for t in ts if t['ground0'] > 0]
            keptw = [t['through1'] / t['through0'] for t in ts if t['through0'] > 0]
            print(f"  {side} turns: {len(ts)} ({f(len(ts) / len(lines), 1)} a line); length p50 {f(q([t['t1'] - t['t0'] for t in ts], 0.5))} s; "
                  f"heading change toward its side p50 {f(q(ch, 0.5), 1)} deg; speed kept p50 ground {f(q(kept, 0.5))}, through {f(q(keptw, 0.5))}")


def v2(arm, rs, brs):
    print(f'\n### V2: {arm} against {base}')
    for water in ('today', 'kin'):
        pairs = []
        for (w, s), r in rs.items():
            if w != water or (w, s) not in brs:
                continue
            bl = {l['crest']: l for l in brs[(w, s)].get('slines', [])}
            for l in r.get('slines', []):
                if l['crest'] in bl:
                    pairs.append((sline_stats(bl[l['crest']]), sline_stats(l)))
        if not pairs:
            continue
        def d(key):
            return [a[key] - b[key] for b, a in pairs if a[key] is not None and b[key] is not None]
        out = {k: q(d(k), 0.5) for k in ('g5', 'g8', 'above8', 'g5s', 'g8s')}
        ok = all(out[k] is not None and out[k] > 0 for k in ('g5', 'g8', 'above8'))
        print(f"  {water}: {len(pairs)} crests paired; ground 5 s {f(out['g5'])} (standing in both {f(out['g5s'])}), 8 s {f(out['g8'])} (standing in both {f(out['g8s'])}) m/s; "
              f"time above 0.3 {f(out['above8'])} of 8 s; V2 {'met' if ok else 'not met'}")


brs = runs(base)
c1(base, brs)
c2(base, brs)
for a in arms:
    rs = runs(a)
    c1(a, rs)
    c2(a, rs)
    v2(a, rs, brs)
