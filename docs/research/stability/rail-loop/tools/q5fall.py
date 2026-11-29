#!/usr/bin/env python3
"""3.6v Q5 item 2 (README §0.6), deciding nothing: the bench's balance falls against the swing at the steer's start.

    python3 -I q5fall.py <off dir> <on dir> [--json <out>]

Each dir holds big_s1..3.jsonl with rides.jsonl, and the test wave's eight in tw/ (rides.jsonl and
tw-<catch|ride>_<stance>_<dir>.jsonl, here or one level up), as 3.6j's measure.sh leaves them. The bench is
compress|crouch:left|right on Big and the test wave (80 rides). A fall: cause 'balance' at tS >= 1.0 (the report's
labels). The delay: fellAt - 1.0 s. The swing at the steer's start: max - min of the board's yaw rate (f rows' `yaw`,
deg/s) over tS 0.5-1.0 s (inclusive).
"""
import argparse, json, math, os, statistics as st

ap = argparse.ArgumentParser()
ap.add_argument('off')
ap.add_argument('on')
ap.add_argument('--json')
a = ap.parse_args()
BENCH = ('compress:left', 'compress:right', 'crouch:left', 'crouch:right')


def rides(d):
    out = {}
    for p, groups in ((os.path.join(d, 'rides.jsonl'), ('big',)), (os.path.join(d, 'tw', 'rides.jsonl'), ('tw-catch', 'tw-ride'))):
        for line in open(p):
            r = json.loads(line)
            if r['group'] in groups and r['script'] in BENCH: out[r['id']] = r
    return out


def swings(d):
    """Per ride id, the yaw-rate range over tS 0.5-1.0."""
    sw = {}
    def add(key, row):
        if 0.5 - 1e-9 <= row['tS'] <= 1.0 + 1e-9 and row.get('yaw') is not None:
            lo, hi = sw.get(key, (math.inf, -math.inf))
            sw[key] = (min(lo, row['yaw']), max(hi, row['yaw']))
    for s in (1, 2, 3):
        for line in open(os.path.join(d, f'big_s{s}.jsonl')):
            if not line.startswith('{"kind":"f"'): continue
            r = json.loads(line)
            if r['script'] in BENCH: add(f"big:s{s}:w{r['wave']}:{r['script']}", r)
    for g in ('tw-catch', 'tw-ride'):
        for sc in BENCH:
            name = f"{g}_{sc.replace(':', '_')}.jsonl"
            p = os.path.join(d, 'tw', name)
            if not os.path.exists(p): p = os.path.join(d, name)
            for line in open(p):
                if line.startswith('{"kind":"f"'): add(f'{g}:{sc}', json.loads(line))
    return {k: hi - lo for k, (lo, hi) in sw.items()}


def falls(d):
    rs, sw = rides(d), swings(d)
    out = {}
    for k, r in rs.items():
        if r.get('cause') == 'balance' and r.get('fellAt') is not None and r['fellAt'] >= 1.0 and k in sw:
            out[k] = {'delay': r['fellAt'] - 1.0, 'swing': sw[k], 'script': r['script']}
    return out, rs, sw


off, roff, soff = falls(a.off)
on, ron, son = falls(a.on)
print('# 3.6v Q5 item 2: the bench\'s falls against the swing at the steer\'s start (deciding nothing)')
print()
print(f'*Off: `{a.off}`; on (`deepPicture=on`, 3.6t): `{a.on}`. The bench: `compress|crouch:left|right`, Big seeds 1-3 and the test wave\'s eight ({len(roff)} / {len(ron)} rides). A fall: the report\'s cause `balance`, at tS >= 1.0 s. The delay: the fall\'s tS - 1.0 s (the steer\'s start). The swing: max - min of the board\'s yaw rate about the world\'s up (`f` rows, deg/s) over tS 0.5-1.0 s.*')
print()
print('## Table 1: per configuration')
print()
print('| configuration | falls | swing at the start, median [25-75 %] deg/s | delay, median [25-75 %] s |')
print('| --- | --- | --- | --- |')
q = lambda xs: (st.median(xs), *(st.quantiles(xs, n=4)[0::2] if len(xs) >= 4 else (math.nan, math.nan)))
for name, f in (('off', off), ('on', on)):
    s, dl = [x['swing'] for x in f.values()], [x['delay'] for x in f.values()]
    qs, qd = q(s), q(dl)
    print(f'| {name} | {len(f)} | {qs[0]:.1f} [{qs[1]:.1f}, {qs[2]:.1f}] | {qd[0]:.2f} [{qd[1]:.2f}, {qd[2]:.2f}] |')
# The swing at the start of every bench ride (not only the falls), beside.
for name, sw, rs in (('off', soff, roff), ('on', son, ron)):
    xs = [sw[k] for k in rs if k in sw]
    print(f'| {name}, every bench ride (beside) | {len(xs)} rides | {st.median(xs):.1f} | — |')
print()
allf = [x['swing'] for x in off.values()] + [x['swing'] for x in on.values()]
t1, t2 = st.quantiles(allf, n=3)
print(f'Per tercile of the swing (terciles over both configurations\' falls: < {t1:.1f}, {t1:.1f}-{t2:.1f}, >= {t2:.1f} deg/s):')
print()
print('| tercile | off: falls, median delay s | on: falls, median delay s |')
print('| --- | --- | --- |')
for lab, lo, hi in (('low', -1, t1), ('middle', t1, t2), ('high', t2, math.inf)):
    cells = []
    for f in (off, on):
        d = [x['delay'] for x in f.values() if lo <= x['swing'] < hi]
        cells.append(f'{len(d)}, {st.median(d):.2f}' if d else '0, —')
    print(f'| {lab} | {cells[0]} | {cells[1]} |')
print()
print('## Table 2: the rides falling in both, paired')
print()
pairs = []
for k in sorted(set(off) & set(on)):
    if off[k]['swing'] > 0 and on[k]['swing'] > 0:
        kk = off[k]['swing'] / on[k]['swing']
        pairs.append({'id': k, 'k': kk, 'lnk': math.log(kk), 'dd': on[k]['delay'] - off[k]['delay'], 'off': off[k], 'on': on[k]})
band = lambda p, r: p['lnk'] / r
inside = [p for p in pairs if min(band(p, 1.3), band(p, 1.9)) <= p['dd'] <= max(band(p, 1.3), band(p, 1.9))]
calmer = [p for p in pairs if p['k'] > 1]
print(f'*{len(pairs)} rides fall (balance, tS >= 1.0) in both. k = swing off / swing on; Δ = delay on - delay off (s). The hypothesis: Δ ≈ ln k / rate, rate 1.3-1.9 per second.*')
print()
if pairs:
    print('| | pairs | median k | median ln k | median Δ, s | the band ln k / 1.9 … ln k / 1.3 at the median ln k, s | Δ inside its own band | Δ > 0 |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- |')
    for lab, ps in (('all', pairs), ('the start calmer on (k > 1)', calmer)):
        if not ps: continue
        ml = st.median([p['lnk'] for p in ps])
        ins = [p for p in ps if p in inside]
        print(f"| {lab} | {len(ps)} | {st.median([p['k'] for p in ps]):.2f} | {ml:.2f} | {st.median([p['dd'] for p in ps]):+.2f} | {ml / 1.9:+.2f} … {ml / 1.3:+.2f} | {len(ins)} of {len(ps)} | {sum(1 for p in ps if p['dd'] > 0)} of {len(ps)} |")
    # Spearman's rank correlation of ln k and Δ.
    def ranks(xs):
        o = sorted(range(len(xs)), key=lambda i: xs[i]); r = [0.0] * len(xs)
        for j, i in enumerate(o): r[i] = j
        return r
    if len(pairs) >= 3:
        rx, ry = ranks([p['lnk'] for p in pairs]), ranks([p['dd'] for p in pairs])
        n = len(pairs); mx = (n - 1) / 2
        num = sum((x - mx) * (y - mx) for x, y in zip(rx, ry)); den = sum((x - mx) ** 2 for x in rx)
        print()
        print(f'Spearman\'s rank correlation of ln k and Δ over the {n} pairs: {num / den:+.2f} (the hypothesis predicts > 0).')
    print()
    print('| ride | swing off / on, deg/s | k | delay off / on, s | Δ, s | ln k / 1.9 … ln k / 1.3, s |')
    print('| --- | --- | --- | --- | --- | --- |')
    for p in pairs:
        print(f"| `{p['id']}` | {p['off']['swing']:.1f} / {p['on']['swing']:.1f} | {p['k']:.2f} | {p['off']['delay']:.2f} / {p['on']['delay']:.2f} | {p['dd']:+.2f} | {p['lnk'] / 1.9:+.2f} … {p['lnk'] / 1.3:+.2f} |")
if a.json:
    json.dump({'off': off, 'on': on, 'pairs': pairs}, open(a.json, 'w'))
