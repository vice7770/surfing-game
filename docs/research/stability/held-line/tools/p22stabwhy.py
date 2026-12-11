"""3.9q phase 22 (AE.4 5): the stability report with the option on against the same report off, ride by ride, by
CLAUDE.md's three rules, and for each ride that moves: where it parts from the off ride and how fast the board runs.
Read only. The off report's files equal the baseline's rides in every field (`p22stab.py equal`), so the off files stand
for the baseline's rides step by step.

usage: python3 -I p22stabwhy.py <on report dir> <off report dir>

Rules (CLAUDE.md, the stability README's section 5): a ride that lasted its hold now falls; a balance fall 0.25 s or more
sooner (the current fall's cause `balance`, as the report's amended rule reads it); a lowest reserve lower by more
than 0.10. Improvements are the mirror: a fall gone, a fall 0.25 s or more later,
a lowest reserve higher by more than 0.10.

For each ride listed: the fall time and cause on and off; the speed through the water (`vW`, m/s) 0.25 s before the fall
(or at the end); the most `vW` reached standing; the share of standing steps at `vW` >= 8.5 m/s (the option acts from
8.5 m/s of the schedule's speed, which the `f` rows do not carry, so `vW` stands in for it [I]); and the first standing
step where the two rides' `f` rows differ (tS and `vW` there).
"""
import json
import os
import sys
from collections import defaultdict

on_dir, off_dir = sys.argv[1], sys.argv[2]


def rides(d):
    return {r['id']: r for r in map(json.loads, open(os.path.join(d, 'rides.jsonl')))}


def ride_file(d, rid):
    parts = rid.split(':')
    if parts[0].startswith('tw-'):
        return os.path.join(d, '_'.join(parts) + '.jsonl'), ':'.join(parts[1:]), None
    group, seed, wave = parts[0], parts[1], int(parts[2][1:])
    return os.path.join(d, f'{group}_{seed}.jsonl'), ':'.join(parts[3:]), wave


_cache = {}


def frows(d, rid):
    path, script, wave = ride_file(d, rid)
    if path not in _cache:
        by = defaultdict(list)
        for line in open(path):
            if not line.startswith('{"kind":"f",'):
                continue
            r = json.loads(line)
            by[(r.get('script'), r.get('wave'))].append(r)
        _cache[path] = by
    by = _cache[path]
    if wave is None:
        # A test-wave file is one ride, and its `f` rows carry no script or wave.
        return [r for rows in by.values() for r in rows]
    return by.get((script, wave), [])


def describe(rid, a, b):
    fa, fb = frows(on_dir, rid), frows(off_dir, rid)
    sa = [r for r in fa if r.get('ph') == 'standing']
    end = a['fellAt'] if a['fell'] else (sa[-1]['tS'] if sa else None)
    v25 = None
    if end is not None:
        prior = [r for r in sa if r['tS'] <= end - 0.25 + 1e-9]
        v25 = prior[-1]['vW'] if prior else None
    vmax = max((r['vW'] for r in sa), default=None)
    fast = sum(1 for r in sa if r['vW'] >= 8.5)
    part = None
    for x, y in zip(fa, fb):
        if x != y:
            part = x
            break
    pt = f"tS {part['tS']:.2f} at vW {part['vW']:.2f}" if part else 'never'
    def fell(r):
        return f"{r['fellAt']:.2f} ({r['cause']})" if r['fell'] else 'lasted'
    v25s = f'{v25:.2f}' if v25 is not None else '-'
    vms = f'{vmax:.2f}' if vmax is not None else '-'
    share = f'{fast}/{len(sa)}' if sa else '-'
    return (f"| {rid} | {fell(b)} | {fell(a)} | {b['lowest']:.3f} | {a['lowest']:.3f} | {v25s} | {vms} | {share} | {pt} |")


A, B = rides(on_dir), rides(off_dir)
reg, imp, moved = [], [], []
for rid in sorted(set(A) & set(B)):
    a, b = A[rid], B[rid]
    why_r, why_i = [], []
    if b['stood'] and not b['fell'] and a['fell']:
        why_r.append('lasted, now falls')
    if b['stood'] and not b['fell'] and not a['stood']:
        why_r.append('lasted, now no stand')
    if b['fell'] and a['fell'] and a['cause'] == 'balance' and a['fellAt'] <= b['fellAt'] - 0.25 + 1e-9:
        why_r.append('balance fall 0.25 s or more sooner')
    if a['lowest'] is not None and b['lowest'] is not None and a['lowest'] < b['lowest'] - 0.10:
        why_r.append('lowest reserve down by more than 0.10')
    if b['fell'] and not a['fell']:
        why_i.append('fall gone')
    if b['fell'] and a['fell'] and a['fellAt'] >= b['fellAt'] + 0.25 - 1e-9:
        why_i.append('fall 0.25 s or more later')
    if a['lowest'] is not None and b['lowest'] is not None and a['lowest'] > b['lowest'] + 0.10:
        why_i.append('lowest reserve up by more than 0.10')
    if why_r:
        reg.append((rid, why_r))
    if why_i:
        imp.append((rid, why_i))
    if (a['fell'], a['fellAt'], a['cause'], a['lowest']) != (b['fell'], b['fellAt'], b['cause'], b['lowest']):
        moved.append(rid)

print(f'# 3.9q phase 22: the stability report on against off, ride by ride (`tools/p22stabwhy.py`)\n')
print(f'{len(set(A) & set(B))} rides in both; only on {len(set(A) - set(B))}, only off {len(set(B) - set(A))}. '
      f'Rides whose fall, fall time, cause or lowest reserve moved: {len(moved)}.\n')
by_group = defaultdict(lambda: [0, 0, 0])
for rid in set(A) & set(B):
    g = rid.split(':')[0]
    by_group[g][0] += 1
    by_group[g][1] += rid in moved
for rid, _ in reg:
    by_group[rid.split(':')[0]][2] += 1
print('| group | rides | moved | regressions |\n|---|---|---|---|')
for g in sorted(by_group):
    print(f'| {g} | {by_group[g][0]} | {by_group[g][1]} | {by_group[g][2]} |')
head = ('| ride | off: fell at (cause) | on | lowest off | lowest on | on: vW 0.25 s before the fall or end | on: most vW '
        'standing | on: standing steps at vW >= 8.5 | first step that differs | rule |\n|---|---|---|---|---|---|---|---|---|---|')
print(f'\n## Regressions ({len(reg)})\n')
print(head)
for rid, why in reg:
    print(describe(rid, A[rid], B[rid]) + ' ' + '; '.join(why) + ' |')
print(f'\n## Improvements ({len(imp)})\n')
print(head)
for rid, why in imp:
    print(describe(rid, A[rid], B[rid]) + ' ' + '; '.join(why) + ' |')
