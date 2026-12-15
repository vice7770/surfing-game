"""Stance step 1: a full stability report of an arm against the one with `fastRail` alone (REGISTRATION.md §10).
usage: python3 -I stab.py <reference out dir> <arm out dir> <name>"""
import glob
import json
import os
import statistics as st
import sys
from collections import Counter, defaultdict

REF, ARM, NAME = sys.argv[1:4]
load = lambda d: {r['id']: r for r in map(json.loads, open(f'{d}/rides.jsonl'))}
B, A = load(REF), load(ARM)
med = lambda v: None if not v else st.median(v)
fm = lambda x, n=1: '–' if x is None else f'{x:+.{n}f}'
stance = lambda s: 'his way' if s == 'hisway' else s.split(':')[0]
steer = lambda s: s.endswith((':left', ':right'))
print(f'# {NAME} against `fastRail` alone: the full stability report\n')


def frames(d):
    out = defaultdict(list)
    for p in sorted(glob.glob(f'{d}/*.jsonl')):
        if p.endswith('rides.jsonl'):
            continue
        for line in open(p):
            if line.startswith(('{"kind":"f"', '{"kind":"tw"')):
                r = json.loads(line)
                out[(os.path.basename(p), r['kind'], r.get('script'), r.get('wave'))].append(line)
    return out


fa, fb = frames(ARM), frames(REF)
same, rows, diff = Counter(), Counter(), defaultdict(list)
for k in fb:
    s = k[2] or k[0].split('_', 1)[1].rsplit('.', 1)[0].replace('_', ':')
    g = 'twin' if 'twin' in s or k[1] == 'tw' else ('Compress, steered' if s.startswith('compress') and steer(s) else 'crouch, steered' if s.startswith('crouch') and steer(s) else 'straight' if s.endswith('straight') else stance(s))
    rows[g] += len(fb[k])
    (same.update([g]) if fa.get(k) == fb[k] else diff[g].append(k))
print('**The control inside the report:** streams of `f` rows equal to the reference\'s, as text.\n')
for g in sorted(rows):
    print(f'- {g}: {same[g]} of {same[g] + len(diff[g])} equal ({rows[g]} rows)' + (f'; differ: {diff[g][:6]}' if diff[g] and g not in ('Compress, steered', 'crouch, steered') else ''))
print(f'- rides: {len(A)} against {len(B)}; ids equal: {set(A) == set(B)}\n')

reg, better = defaultdict(list), defaultdict(list)
for i, b in B.items():
    c = A.get(i)
    g = stance(b['script'])
    if not c:
        reg[g].append(f'{i}: missing')
        continue
    lasted = b['stood'] and not b['fell'] and not b['cut']
    if lasted and (not c['stood'] or c['fell']):
        reg[g].append(f"{i}: lasted, now falls at {c['fellAt']:.2f} s ({c['cause']})" if c['fell'] else f'{i}: no stand')
    if b['fell'] and c['fell'] and c['cause'] == 'balance' and c['fellAt'] <= b['fellAt'] - 0.25 + 1e-6:
        reg[g].append(f"{i}: falls sooner, {b['fellAt']:.2f} → {c['fellAt']:.2f} s")
    if b['lowest'] is not None and c['lowest'] is not None and c['lowest'] < b['lowest'] - 0.10:
        reg[g].append(f"{i}: lowest reserve {b['lowest']:.3f} → {c['lowest']:.3f}")
    if b['fell'] and c['stood'] and not c['fell'] and not c['cut']:
        better[g].append(f"{i}: fell at {b['fellAt']:.2f} s, now lasts")
    elif b['fell'] and c['fell'] and c['fellAt'] >= b['fellAt'] + 0.25 - 1e-6:
        better[g].append(f"{i}: falls later, {b['fellAt']:.2f} → {c['fellAt']:.2f} s")
    if b['lowest'] is not None and c['lowest'] is not None and c['lowest'] > b['lowest'] + 0.10:
        better[g].append(f"{i}: lowest reserve {b['lowest']:.3f} → {c['lowest']:.3f}")
for g in ('none', 'snap', 'his way', 'compress', 'crouch'):
    n = len({x.split(': ')[0] for x in reg[g]})
    print(f'**{g}: {len(reg[g])} regressions on {n} rides, {len(better[g])} improvements.**\n')
    for x in reg[g]:
        print(f'- REGRESSION {x}')
    for x in better[g]:
        print(f'- better {x}')
    print()

print('## The big waves, steered (seeds 1 to 3, 36 turns a stance, 1 s of full stick)\n')
print('| Stance, side | balance falls, reference → arm | all falls | +0.5 s course, paired | +1.0 s course, paired | 1.0 s: reference → arm |')
print('| --- | --- | --- | --- | --- | --- |')


def big(R, s, side):
    return {(r['seed'], r['wave'], r['script'].split(':')[1]): r for r in R.values() if r['group'] == 'big' and steer(r['script']) and stance(r['script']) == s and r['stood'] and (side == 'both' or r['script'].endswith(side))}


for s in ('compress', 'crouch'):
    for side in ('left', 'right', 'both'):
        x, y = big(B, s, side), big(A, s, side)
        n = lambda R, c=None: sum(r['fell'] and (c is None or r['cause'] == c) for r in R.values())
        cell = []
        for fld in ('course05', 'course10'):
            p = [(x[k][fld], y[k][fld]) for k in x if k in y and x[k][fld] is not None and y[k][fld] is not None]
            cell.append((p, f"{fm(med([b - a for a, b in p]), 2)} ({sum(b > a for a, b in p)} of {len(p)} further)"))
        p = cell[1][0]
        print(f"| {s}, {side} | {n(x, 'balance')} → {n(y, 'balance')} of {len(x)} | {n(x)} → {n(y)} | {cell[0][1]} | {cell[1][1]} | {fm(med([a for a, _ in p]))} → {fm(med([b for _, b in p]))} |")
print('\n**Against normal\'s turn on the same wave and side** (course 1 s after the stick goes over):\n')
print('| Stance, side | Run | Pairs | normal | stance | paired median | of normal\'s (median ratio) | turns less |')
print('| --- | --- | --- | --- | --- | --- | --- | --- |')
for s in ('compress', 'crouch'):
    for side in ('left', 'right', 'both'):
        tall = big(B, 'none', side)
        for nm, R in (('reference', B), (NAME, A)):
            y = big(R, s, side)
            p = [(tall[k]['course10'], y[k]['course10']) for k in tall if k in y and tall[k]['course10'] is not None and y[k]['course10'] is not None]
            ratio = med([b / a for a, b in p if abs(a) > 1])
            print(f"| {s}, {side} | {nm} | {len(p)} | {fm(med([a for a, _ in p]))} | {fm(med([b for _, b in p]))} | {fm(med([b - a for a, b in p]))} | {'–' if ratio is None else f'{ratio:.2f}'} | {sum(b < a for a, b in p)} |")
x, y, z = big(B, 'compress', 'both'), big(A, 'compress', 'both'), big(B, 'none', 'both')
k3 = [k for k in x if all(R[k]['course10'] is not None for R in (x, y, z))]
print(f"\nCompress on the {len(k3)} turns with a 1.0 s course in normal, the reference and the arm: less normal's {fm(med([x[k]['course10'] - z[k]['course10'] for k in k3]))} → {fm(med([y[k]['course10'] - z[k]['course10'] for k in k3]))}; of normal's {med([x[k]['course10'] / z[k]['course10'] for k in k3 if abs(z[k]['course10']) > 1]):.2f} → {med([y[k]['course10'] / z[k]['course10'] for k in k3 if abs(z[k]['course10']) > 1]):.2f}.")
print('\nThe Compress rides whose fall changes (reference → arm):')
for i, b in sorted(B.items()):
    c = A[i]
    if stance(b['script']) == 'compress' and (b['fell'], b['fellAt']) != (c['fell'], c['fellAt']):
        t = lambda r: 'lasts' if not r['fell'] else f"{r['fellAt']:.2f} s {r['cause']}"
        print(f'- {i}: {t(b)} → {t(c)}; lowest {b["lowest"]:.3f} → {c["lowest"]:.3f}')
