"""3.8f (added after the first rows, not registered): the slow-end topple on every his-way rider of Medium, today
against braced, paired by (run, seed, wave). The topple's onset is the last upward crossing of |bank| = 5 deg (the
body's lean across, the o row, deg) after tS 2.5 that is followed by the fall within 8 s; read there: tS, the speed
through the water (f vW, m/s). Also |bank| rms over tS 2.5-3.5 (the lean the pair carries into the slow end).
usage: python3 -I onset.py <runs root> [groups, default g1,g099,g101]"""
import json
import math
import os
import sys
from statistics import median

R = sys.argv[1]
groups = (sys.argv[2] if len(sys.argv) > 2 else 'g1,g099,g101').split(',')
res = {}
for g in groups:
    for seed in (1, 2, 3):
        p = f'{R}/{g}/med_s{seed}.jsonl'
        if not os.path.exists(p):
            continue
        rows = [json.loads(l) for l in open(p)]
        if not any(r['kind'] == 'done' for r in rows):
            continue
        F, O, S = {}, {}, {}
        for r in rows:
            sc = r.get('script', '')
            if 'hisway' not in sc:
                continue
            k = (sc, r.get('wave'))
            if r['kind'] == 'f':
                F.setdefault(k, []).append(r)
            elif r['kind'] == 'o':
                O.setdefault(k, []).append(r)
            elif r['kind'] == 'summary':
                S[k] = r
        for k, s in S.items():
            if s['stand'] is None or k not in O:
                continue
            v, scr = k[0].split('/', 1)
            if v not in ('today', 'braced'):
                continue
            o = O[k]
            vw = {round(x['tS'], 3): x['vW'] for x in F[k]}
            fell = s['fellAfterStand']
            onset = None
            if fell is not None and fell > 2.5:
                prev = None
                for x in o:
                    if x['tS'] < 2.5 or x['bank'] is None:
                        continue
                    big = abs(x['bank']) > 5
                    if big and prev is False:
                        onset = x
                    prev = big
                if onset is None and o and abs(o[-1]['bank'] or 0) > 5:
                    onset = next((x for x in o if x['tS'] >= 2.5), None)
            win = [x['bank'] for x in o if 2.5 <= x['tS'] <= 3.5 and x['bank'] is not None]
            rms = math.sqrt(sum(b * b for b in win) / len(win)) if win else None
            run = g + {'hisway^': '', 'hisway~e^': '-e', 'hisway~l^': '-l'}[scr]
            res[(run, seed, k[1], v)] = dict(fell=fell, cause=s['cause'], onset=onset['tS'] if onset else None,
                                             vW=vw.get(round(onset['tS'], 3)) if onset else None, rms=rms, standVW=F[k][0]['vW'])
print('| run | wave | today: falls (s), onset tS, vW at onset, rms bank 2.5-3.5 | braced: the same |')
print('| --- | --- | --- | --- |')
d_on, d_v, d_rms, pairs = [], [], [], 0
f = lambda x, n=2: '—' if x is None else f'{x:.{n}f}'
for (run, seed, wave, v) in sorted(res):
    if v != 'today' or (run, seed, wave, 'braced') not in res:
        continue
    a, b = res[(run, seed, wave, 'today')], res[(run, seed, wave, 'braced')]
    if (a['fell'] or 9) <= 2.5 and (b['fell'] or 9) <= 2.5:
        continue
    pairs += 1
    print(f"| {run} | s{seed} w{wave} | {f(a['fell'])} {a['cause'] or 'lasts 8 s'}, {f(a['onset'])}, {f(a['vW'])}, {f(a['rms'])} | {f(b['fell'])} {b['cause'] or 'lasts 8 s'}, {f(b['onset'])}, {f(b['vW'])}, {f(b['rms'])} |")
    if a['onset'] is not None and b['onset'] is not None:
        d_on.append(b['onset'] - a['onset'])
        d_v.append(b['vW'] - a['vW'])
    if a['rms'] is not None and b['rms'] is not None:
        d_rms.append(b['rms'] / max(a['rms'], 1e-6))
print(f'\npairs (rides up past tS 2.5 in at least one): {pairs}')
if d_on:
    print(f'topple onset, braced - today: median {median(d_on):+.2f} s over {len(d_on)} pairs with both onsets ({sum(1 for x in d_on if x < 0)} sooner, {sum(1 for x in d_on if x > 0)} later); speed at onset braced - today median {median(d_v):+.2f} m/s')
if d_rms:
    print(f'rms bank tS 2.5-3.5, braced / today: median {median(d_rms):.2f} over {len(d_rms)} pairs ({sum(1 for x in d_rms if x > 1)} larger)')
