"""3.9m's reader for the brief's §6 fields that K0's readers lack, per arm, over the arm's own windows (BRIEF §6):
  - the nose's height (cN, the bottom at the nose over the surface) and the tail's (cT) in the second before the window, cm;
  - the speed through the water (vW) and over the ground (vG) in the 3 s before the window, m/s;
  - the weight split over the 3 s and the 1 s before the window, N, vertical parts: the board's buoyancy (Fb[1]) and the
    hull's pressure (Fp[1]); the body's own buoyancy (bB) by group (bBp: pelvis, torso, head, arms, legs); the water's other
    forces on the body (bO); their sum (bWF[1], which K0's rows have); and the paddle's (hF[1]).
Medians of per-window medians (q25-q75), lying rows only (ph 'prone'). Waves without a window are left out.

usage: python3 -I catch.py <arm dir with big_s1..3.jsonl> [...]
"""
import json
import math
import os
import statistics as st
import sys

SCRIPT = 'none:straight'
GROUPS = ['pelvis', 'torso', 'head', 'arms', 'legs']


def q(xs, p):
    xs = sorted(xs)
    if not xs:
        return None
    k = (len(xs) - 1) * p
    lo, hi = math.floor(k), math.ceil(k)
    return xs[lo] + (xs[hi] - xs[lo]) * (k - lo)


def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else None


FIELDS = {
    'cN cm (1 s)': (1, lambda r: None if r.get('cN') is None else 100 * r['cN']),
    'cT cm (1 s)': (1, lambda r: None if r.get('cT') is None else 100 * r['cT']),
    'pit deg (1 s)': (1, lambda r: r.get('pit')),
    'vW m/s (3 s)': (3, lambda r: r.get('vW')),
    'vG m/s (3 s)': (3, lambda r: r.get('vG')),
}
SPLIT = {
    'board buoyancy': lambda r: r['Fb'][1] if r.get('Fb') else None,
    'hull pressure': lambda r: r['Fp'][1] if r.get('Fp') else None,
    'body buoyancy': lambda r: r.get('bB'),
    **{f'  {g}': (lambda i: (lambda r: r['bBp'][i] if r.get('bBp') else None))(i) for i, g in enumerate(GROUPS)},
    'body other water': lambda r: r.get('bO'),
    'body water total': lambda r: r['bWF'][1] if r.get('bWF') else None,
    'paddle (hands)': lambda r: r['hF'][1] if r.get('hF') else None,
}


def read(d):
    per = {k: [] for k in FIELDS}
    split = {span: {k: [] for k in SPLIT} for span in (3, 1)}
    n = 0
    for seed in (1, 2, 3):
        p = f'{d}/big_s{seed}.jsonl'
        if not os.path.exists(p):
            continue
        qs, sx = {}, {}
        for line in open(p):
            if '"kind":"q"' not in line and '"kind":"sx"' not in line:
                continue
            r = json.loads(line)
            if r.get('script') != SCRIPT:
                continue
            if r['kind'] == 'q':
                qs.setdefault(r['wave'], []).append(r)
            else:
                sx[r['wave']] = r
        for w, x in sx.items():
            if x.get('today') is None:
                continue
            n += 1
            t0 = x['today']
            rows = [r for r in qs.get(w, []) if r['ph'] == 'prone']
            for k, (span, fn) in FIELDS.items():
                per[k].append(med([fn(r) for r in rows if t0 - span <= r['t'] < t0]))
            for span in (3, 1):
                for k, fn in SPLIT.items():
                    split[span][k].append(med([fn(r) for r in rows if t0 - span <= r['t'] < t0]))
    return n, per, split


def fmt(xs, n=1):
    xs = [x for x in xs if x is not None]
    if not xs:
        return '—'
    return f'{st.median(xs):.{n}f} ({q(xs, .25):.{n}f} to {q(xs, .75):.{n}f})'


for d in sys.argv[1:]:
    n, per, split = read(d)
    print(f'## {d.split("/runs/")[-1]}: {n} windows (medians of per-window medians, q25 to q75)')
    for k in FIELDS:
        print(f'  {k}: {fmt(per[k], 3 if "m/s" in k else 1)}')
    print('  weight split, vertical N: ' + ' | '.join(f'{k.strip()} 3 s {fmt(split[3][k], 0)}; 1 s {fmt(split[1][k], 0)}' for k in SPLIT))
