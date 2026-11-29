#!/usr/bin/env python3
"""3.6t's reported quantities in the steer (README §0.6), deciding nothing; written before any game run of this round.

    python3 -I steer.py NAME=DIR ...   (each DIR: the probe's big_s1..3.jsonl over Big seeds 1-3)

Per configuration and stance (none, compress, crouch; the left and right steers), from the `o` rows while attached:
  - the board's slip through the water in the steer, as 3.6q §0.9 reads it: per ride the mean over tS [1.25, 2.0] (at
    least 30 frames) of beta toward the steer (-beta x sign of the lean asked, deg; the model's beta, this probe's field),
    the median over rides with the 5-95 % range;
  - over the steer's frames tS [1.0, 2.0): the share of frames with the ankle at its range or the rail's bite (`aSat`),
    with the twist's raw command past 100 N.m (|uRawT|), with the feet's torque over the soles' moment (fTq > 1), and the
    largest fTq (median over rides).
Rows without the probe's 3.6t fields (`beta`, `fTq`, `uRawT`; 3.6j's off) print '-' there.
"""
import json, sys, statistics as st, collections
STANCES = {'none': ('none:left', 'none:right'), 'compress': ('compress:left', 'compress:right'), 'crouch': ('crouch:left', 'crouch:right')}
WANT = {s: k for k, v in STANCES.items() for s in v}


def q(xs, p):
    xs = sorted(xs)
    if not xs: return float('nan')
    i = (len(xs) - 1) * p
    lo = int(i)
    return xs[lo] + (xs[min(len(xs) - 1, lo + 1)] - xs[lo]) * (i - lo)


print('| configuration | stance | slip toward the steer, tS 1.25-2.0, median over rides [5-95 %] (rides) | ankle at range | twist raw > 100 N.m | feet over the bound | largest feet / bound, median (rides) |')
print('| --- | --- | --- | --- | --- | --- | --- |')
for spec in sys.argv[1:]:
    name, _, d = spec.partition('=')
    rides = collections.defaultdict(list)
    for seed in (1, 2, 3):
        for l in open(f'{d}/big_s{seed}.jsonl'):
            if not l.startswith('{"kind":"o"'): continue
            o = json.loads(l)
            if o['script'] in WANT: rides[(seed, o['wave'], o['script'])].append(o)
    for s in STANCES:
        slips, fr, sat, tw, ft, ftmax = [], 0, 0, 0, 0, []
        has = False
        for (seed, w, sc), rows in rides.items():
            if WANT[sc] != s: continue
            b = [-(o['beta']) * (1 if o['ask'] > 0 else -1) for o in rows if 1.25 - 1e-9 <= o['tS'] <= 2.0 + 1e-9 and o.get('beta') is not None and o.get('ask')]
            if 'beta' in rows[0]: has = True
            if len(b) >= 30: slips.append(st.mean(b))
            steer = [o for o in rows if 1.0 - 1e-9 <= o['tS'] < 2.0 - 1e-9]
            fr += len(steer)
            sat += sum(1 for o in steer if o.get('aSat'))
            tw += sum(1 for o in steer if o.get('uRawT') is not None and abs(o['uRawT']) > 100)
            ft += sum(1 for o in steer if o.get('fTq') is not None and o['fTq'] > 1)
            m = [o['fTq'] for o in steer if o.get('fTq') is not None]
            if m: ftmax.append(max(m))
        pct = lambda n: f'{100 * n / fr:.1f} %' if fr else '-'
        slip = f'{st.median(slips):+.2f}° [{q(slips, 0.05):+.2f}, {q(slips, 0.95):+.2f}] ({len(slips)})' if slips else '-'
        print(f"| {name} | {s} | {slip} | {pct(sat)} | {pct(tw) if has else '-'} | {pct(ft) if has else '-'} | {(f'{st.median(ftmax):.2f} ({len(ftmax)})' if ftmax else '-')} |")
