"""Stance step 1, L4: the Big half of the stability reports, read by the report's own reader (--reuse --only big), then
compared by the report's own rule (scripts/stability-report.ts, compare(): strict 0.25 s and 0.10) against the committed
baseline and against 3.9v phase 2's report with `fastRail` alone.
usage: python3 -I stab_big.py <baseline-full.json> <3.9v full-on rides.jsonl> <l4 folder: ref, moment, height>"""
import glob
import json
import os
import statistics as st
import sys
from collections import defaultdict

BASE, SAVED, L4 = sys.argv[1:4]
rd = lambda p: {r['id']: r for r in map(json.loads, open(p)) if r['group'] == 'big'}
bj = json.load(open(BASE))
R = {'baseline': {r['id']: r for r in bj['rides'] if r['group'] == 'big'}}
for a in ('ref', 'moment', 'height'):
    R[a] = rd(f'{L4}/{a}/rides.jsonl')
print('# L4: the Big half of the stability reports, seeds 1 to 3\n')
print(f"- the committed baseline's build: `{bj['extra']}`, {bj['created'][:10]}")
print(f"- `fastRail` alone, read again here, equals its saved rides: {R['ref'] == rd(SAVED)}")
print(f"- rides: {', '.join(f'{k} {len(v)}' for k, v in R.items())}; the same ids: {len({frozenset(v) for v in R.values()}) == 1}\n")


def frames(d):
    out = defaultdict(list)
    for p in sorted(glob.glob(f'{d}/big_s*.jsonl')):
        for line in open(p):
            r = json.loads(line)
            if r['kind'] in ('f', 'tw', 'summary'):
                out[(os.path.basename(p), r.get('script'), r['wave'])].append((r, line))
    return out


F = {a: frames(f'{L4}/{a}') for a in ('ref', 'moment', 'height')}
print('Streams (seed, wave) whose rows are the same text as with `fastRail` alone, and rides whose every reported value is the same:\n')
print('| Drive | moment, streams | moment, rides | height, streams | height, rides |\n| --- | --- | --- | --- | --- |')
SC = ['hisway', 'none:left', 'none:right', 'snap:left', 'snap:right', 'crouch:left', 'crouch:right', 'compress:left', 'compress:right']
for s in SC + ['twin']:
    row = []
    for a in ('moment', 'height'):
        ks = [k for k in F['ref'] if k[1] == s]
        row.append(f"{sum([l for _, l in F[a].get(k, [])] == [l for _, l in F['ref'][k]] for k in ks)} of {len(ks)}")
        ids = [i for i, r in R['ref'].items() if r['script'] == s]
        row.append(f"{sum(R[a][i] == R['ref'][i] for i in ids)} of {len(ids)}" if ids else '–')
    print(f'| {s} | ' + ' | '.join(row) + ' |')

print('\n## The falls\n\nBalance / wave / whitewater / rides that last 5 s.\n')
print('| Drive | Rides | baseline | `fastRail` alone | `moment` | `height` |\n| --- | --- | --- | --- | --- | --- |')


def cell(v, ss):
    g = [r for r in v.values() if r['script'] in ss]
    n = lambda c: sum(r['fell'] and r['cause'] == c for r in g)
    return f"{n('balance')} / {n('wave')} / {n('whitewater')} / {sum(not r['fell'] and not r['cut'] for r in g)}"


for nm, ss in [(s, [s]) for s in SC] + [('**Compress, both**', SC[7:]), ('**crouch, both**', SC[5:7]), ('**all**', SC)]:
    print(f"| {nm} | {sum(r['script'] in ss for r in R['ref'].values())} | " + ' | '.join(cell(R[a], ss) for a in ('baseline', 'ref', 'moment', 'height')) + ' |')

print('\n## The turn: course toward the steer 1 s after the stick, arm less `fastRail` alone, paired\n')
print('| Drive | Arm | Pairs | Medians | Paired median | Further |\n| --- | --- | --- | --- | --- | --- |')
for nm in ('compress', 'crouch'):
    for a in ('moment', 'height'):
        p = [(r['course10'], R[a][i]['course10']) for i, r in R['ref'].items() if r['script'].startswith(nm) and r['course10'] is not None and R[a][i]['course10'] is not None]
        print(f"| {nm} | {a} | {len(p)} | {st.median(x for x, _ in p):.1f} → {st.median(y for _, y in p):.1f} | {st.median(y - x for x, y in p):+.1f} | {sum(y > x for x, y in p)} of {len(p)} |")


def compare(B, A):
    bad, good = defaultdict(list), defaultdict(list)
    for i, b in B.items():
        c = A.get(i)
        s = b['script']
        if b['stood'] and not b['fell'] and not b['cut'] and (not c or not c['stood'] or c['fell']):
            bad[s].append((i, 'lasted 5 s, now ' + (f"falls at {c['fellAt']:.2f} s ({c['cause']})" if c and c['stood'] else 'no stand')))
        if not c:
            continue
        lo = b['lowest'] is not None and c['lowest'] is not None
        if lo and c['lowest'] < b['lowest'] - 0.10:
            bad[s].append((i, f"lowest reserve {b['lowest']:.3f} → {c['lowest']:.3f}"))
        if lo and c['lowest'] > b['lowest'] + 0.10:
            good[s].append((i, f"lowest reserve {b['lowest']:.3f} → {c['lowest']:.3f}"))
        if b['fell'] and c['stood'] and not c['fell'] and not c['cut']:
            good[s].append((i, f"fell at {b['fellAt']:.2f} s, now lasts 5 s"))
        elif b['fell'] and c['fell'] and c['fellAt'] > b['fellAt'] + 0.25:
            good[s].append((i, f"falls later, {b['fellAt']:.2f} → {c['fellAt']:.2f} s"))
        elif b['fell'] and c['fell'] and c['fellAt'] < b['fellAt'] - 0.25 and c['cause'] == 'balance':
            bad[s].append((i, f"falls sooner, {b['fellAt']:.2f} → {c['fellAt']:.2f} s (balance)"))
    return bad, good


print("\n## Regressions and improvements, by the report's rule (a ride can count twice: a fall and a lower reserve)\n")
print('| Against | Run | ' + ' | '.join(f'{g}' for g in ('his way', 'none', 'snap', 'crouch', 'Compress')) + ' | all |\n| --- | --- |' + ' --- |' * 6)
keep = {}
for bn, B in (('`fastRail` alone', 'ref'), ('the baseline', 'baseline')):
    for a in ('moment', 'height') + (('ref',) if B == 'baseline' else ()):
        bad, good = keep[(B, a)] = compare(R[B], R[a])
        t = [(sum(len(v) for s, v in bad.items() if s.startswith(g)), sum(len(v) for s, v in good.items() if s.startswith(g))) for g in ('hisway', 'none', 'snap', 'crouch', 'compress')]
        print(f"| {bn} | {'`fastRail` alone' if a == 'ref' else a} | " + ' | '.join(f'{x} / {y}' for x, y in t) + f' | **{sum(x for x, _ in t)} / {sum(y for _, y in t)}** |')
for (B, a), (bad, good) in keep.items():
    print(f"\n### {a} against {'`fastRail` alone' if B == 'ref' else 'the baseline'}\n")
    for s in SC:
        for i, x in bad[s]:
            print(f'- REGRESSION {i}: {x}')
        for i, x in good[s]:
            print(f'- better {i}: {x}')
    if B != 'ref':
        continue
    print('\nThe regressed rides, `fastRail` alone → the arm: the fall, the course 1 s after the stick, the peak yaw rate; and the arm\'s water speed as the stick goes off.\n')
    print('| Ride | stick on | falls | course +1.0 s, deg | peak yaw, deg/s | vW at the release, m/s |\n| --- | --- | --- | --- | --- | --- |')
    g = lambda x, n: '–' if x is None else f'{x:.{n}f}'
    for i in sorted({i for s in SC for i, _ in bad[s]}):
        b, r = R['ref'][i], R[a][i]
        fr = [q for q, _ in F[a][(f"big_s{r['seed']}.jsonl", r['script'], r['wave'])] if q['kind'] == 'f']
        on = [q for q in fr if q['st']]
        print(f"| {i} | {on[0]['tS']:.2f}–{on[-1]['tS']:.2f} | {g(b['fellAt'], 2)} → {g(r['fellAt'], 2)} | {g(b['course10'], 1)} → {g(r['course10'], 1)} | {g(b['yawPeak'], 0)} → {g(r['yawPeak'], 0)} | {on[-1]['vW']:.1f} |")
