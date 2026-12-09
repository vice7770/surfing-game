"""3.9j C2b read a (REGISTRATION.md §13): which term of the speed budget carries the speed an arm loses after the
reversal, from the tap's 0.25 s bins (`hold-tap.ts`, `budget.ts`), arm against base on the same wave and script.

usage: [SEEDS=1,2,3] [FROM=2.0] [TO=5.0] python3 -I budget_rev.py <bench dir> <tap prefix> <base> <arm> [scripts]
  e.g. budget_rev.py <scratch>/runs/rb1 <scratch>/runs/tap/rb1-A0 A0 A1 compress:rev,compress:revR

The tap file of seed s is `<tap prefix>_big_s<s>.tap.jsonl`; its ids are mapped as `tap.py` (variants and scripts from
the variant folders' control rows: wave = n // (V*S) + 1, variant = variants[(n % (V*S)) // S], script = scripts[n % S]).
A bin row (tS = end of the bin, 0.25 s; `end` rows, a fall's partial bin, are left out) carries each term's sum over
the bin in m/s. Terms: gravity along the line (`slope`), hull pressure (`Fp` + `Fb`), friction (`Ffr`), fins (`Ffin`),
the rails' lift (`Frl`), the legs' pump (`rel`), the rest (`Fam` + `Frad` + `Fbed` + `Ffro` + `Fsuc` + `Fr` + `wch` +
`res`, each also shown in the cumulative table), and `du` (the change of the speed through the water at the board, the sum of all).
Per bin ending in (FROM, TO]: paired arm - base on the rides with a bin row at that tS in both (standing through it):
median and mean, and n. Cumulative from FROM to t = 3, 4, 5: the sum of each term's paired difference over the bins, on
the rides standing in both through t.
"""
import json
import os
import statistics as st
import sys

SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
FROM, TO = float(os.environ.get('FROM', '2.0')), float(os.environ.get('TO', '5.0'))
bench, prefix, base, arm = sys.argv[1:5]
want = set(sys.argv[5].split(',')) if len(sys.argv) > 5 else None
TERMS = ['du', 'slope', 'hull', 'Ffr', 'Ffin', 'Frl', 'rel', 'rest']
REST = ['Fam', 'Frad', 'Fbed', 'Ffro', 'Fsuc', 'Fr', 'wch', 'res']
NAMES = {'du': 'du (all)', 'slope': 'gravity', 'hull': 'hull pressure', 'Ffr': 'friction', 'Ffin': 'fins', 'Frl': 'rails',
         'rel': 'legs (pump)', 'rest': 'rest'}


def terms(b):
    return {'du': b['du'], 'slope': b['slope'], 'hull': b['Fp'] + b['Fb'], 'Ffr': b['Ffr'], 'Ffin': b['Ffin'], 'Frl': b['Frl'],
            'rel': b['rel'], 'rest': b['Fam'] + b['Frad'] + b['Fbed'] + b['Ffro'] + b['Fsuc'] + b['Fr'] + b['wch'] + b['res'],
            **{k: b[k] for k in REST}}


bins = {}  # (seed, wave, script) -> {variant: {tick: terms}}
for s in SEEDS:
    with open(os.path.join(bench, base, f'big_s{s}.jsonl')) as f:
        c = json.loads(f.readline())
    variants, scripts = c['variants'], c['scripts']
    V, S = len(variants), len(scripts)
    vb, va = next(v for v in variants if v.endswith('/' + base)), next(v for v in variants if v.endswith('/' + arm))
    with open(f'{prefix}_big_s{s}.tap.jsonl') as f:
        for line in f:
            r = json.loads(line)
            if 'id' not in r or 'b' not in r or r.get('end'):
                continue
            n = r['id']
            wave, variant, script = n // (V * S) + 1, variants[(n % (V * S)) // S], scripts[n % S]
            if r['script'] != script:
                sys.exit(f'tap id {n}: script {r["script"]} but the order gives {script}')
            if variant not in (vb, va) or (want and script not in want):
                continue
            tick = round(r['tS'] * 4)
            bins.setdefault((s, wave, script), {}).setdefault('arm' if variant == va else 'base', {})[tick] = terms(r['b'])

lo, hi = round(FROM * 4), round(TO * 4)
print(f'== {bench}: {arm} - {base}, seeds {SEEDS}, scripts {sorted(want) if want else "all"}, bins ({FROM}, {TO}] s; m/s')
print('| bin end tS | n | ' + ' | '.join(NAMES[t] for t in TERMS) + ' |')
print('| --- | --- |' + ' --- |' * len(TERMS))
for k in range(lo + 1, hi + 1):
    d = {t: [] for t in TERMS}
    for ride in bins.values():
        a, b = ride.get('arm', {}).get(k), ride.get('base', {}).get(k)
        if a and b:
            for t in TERMS:
                d[t].append(a[t] - b[t])
    n = len(d['du'])
    if n:
        print(f'| {k / 4:.2f} | {n} | ' + ' | '.join(f'{st.median(d[t]):+.3f} ({st.mean(d[t]):+.3f})' for t in TERMS) + ' |')
ALL = TERMS + REST
print('\ncumulative from tS', FROM, '(paired, rides standing in both through t): median (mean) [n]')
print('| to tS | n | ' + ' | '.join(NAMES.get(t, t) for t in ALL) + ' |')
print('| --- | --- |' + ' --- |' * len(ALL))
for t_end in (3.0, 4.0, 5.0):
    ke = round(t_end * 4)
    if ke > hi:
        continue
    d = {t: [] for t in ALL}
    for ride in bins.values():
        a, b = ride.get('arm', {}), ride.get('base', {})
        if all(k in a and k in b for k in range(lo + 1, ke + 1)):
            for t in ALL:
                d[t].append(sum(a[k][t] - b[k][t] for k in range(lo + 1, ke + 1)))
    n = len(d['du'])
    if n:
        print(f'| {t_end:.1f} | {n} | ' + ' | '.join(f'{st.median(d[t]):+.3f} ({st.mean(d[t]):+.3f})' for t in ALL) + ' |')
