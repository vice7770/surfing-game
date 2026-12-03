"""3.8z: how the place follows the shift (descriptive, after the S15 b1 read): per Compress steered ride stood in both, at fixed
tS, the shift added to the trim's target (`o.ct.dz`, m), his place `p.Cz` - 0.889 (m), the feet's pressure `p.Nz` - 0.889 and
the planing load's centre `p.Lz` - 0.889, the body's bank and the rail toward the steer (deg); medians of the arm, of the base,
and of the paired difference.

usage: [SEEDS=1,2,3] [GROUP=big] [SCRIPTS=compress:left,compress:right] python3 -I lag.py <bench dir> <base> <arm>
"""
import json
import os
import statistics as st
import sys

SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
GROUP = os.environ.get('GROUP', 'big')
SCRIPTS = os.environ.get('SCRIPTS', 'compress:left,compress:right').split(',')
TIMES = (1.1, 1.25, 1.5, 1.75, 2.0, 2.1, 2.25, 2.5, 2.75, 3.0, 3.5)
HALF = 0.889


def load(folder):
    out = {}
    for s in SEEDS:
        for line in open(f'{folder}/{GROUP}_s{s}.jsonl'):
            if line[9:11] not in ('o"', 'p"'):
                continue
            d = json.loads(line)
            if d.get('script') not in SCRIPTS:
                continue
            k = round(d['tS'] * 60)
            out.setdefault((s, d['wave'], d['script']), {}).setdefault(k, {})[d['kind']] = d
    return out


def val(fr, t, f):
    x = fr.get(round(t * 60))
    if not x or 'o' not in x or 'p' not in x:
        return None
    side = 1 if x['o']['script'].endswith('left') else -1
    return f(x['o'], x['p'], side)


FIELDS = {
    'shift dz': lambda o, p, s: (o.get('ct') or {}).get('dz', 0.0),
    'place Cz': lambda o, p, s: p['Cz'] - HALF,
    'feet Nz': lambda o, p, s: None if p.get('Nz') is None else p['Nz'] - HALF,
    'load Lz': lambda o, p, s: None if p.get('Lz') is None else p['Lz'] - HALF,
    'bank': lambda o, p, s: s * o['bank'],
    'rail': lambda o, p, s: s * o['rail'],
}
base, arm = load(f'{sys.argv[1]}/{sys.argv[2]}'), load(f'{sys.argv[1]}/{sys.argv[3]}')
print(f'# 3.8z lag read: {sys.argv[1]} {sys.argv[2]} -> {sys.argv[3]}, {SCRIPTS}, seeds {SEEDS}\n')
print('| tS | n | ' + ' | '.join(f'{n} (base -> arm; paired)' for n in FIELDS) + ' |')
print('|' + ' --- |' * (2 + len(FIELDS)))
for t in TIMES:
    keys = [k for k in arm if k in base and val(arm[k], t, FIELDS['place Cz']) is not None and val(base[k], t, FIELDS['place Cz']) is not None]
    cells = []
    for n, f in FIELDS.items():
        a = [val(arm[k], t, f) for k in keys]
        b = [val(base[k], t, f) for k in keys]
        d = [x - y for x, y in zip(a, b) if x is not None and y is not None]
        m = lambda xs: st.median([x for x in xs if x is not None]) if any(x is not None for x in xs) else float('nan')
        cells.append(f'{m(b):+.3f} -> {m(a):+.3f}; {m(d):+.3f}')
    print(f'| {t} | {len(keys)} | ' + ' | '.join(cells) + ' |')
