#!/usr/bin/env python3
"""3.6u's frame identities (README §0.5), written and committed before any game run of this round.

    python3 -I ident.py A=<dir> B=<dir> [--scripts s1,s2,...] [--tw]

Each <dir> holds a probe's big_s1..3.jsonl (Canyon Big, seeds 1-3) and, with --tw, the test wave's
tw-<catch|ride>_<stance>_<left|right>.jsonl. A ride is (seed, wave, script) on Big and the file on the test wave. Two
rides are **identical** when they have the same number of `stand`, `f` and `o` rows and every `stand` and `f` row is equal
in every field, and every `o` row is equal in every field the two rows share (the probes differ only by read-only `o`
fields added at the end). Printed per script: identical / rides present in both, and for the rides that differ the
median and range of the first differing frame's tS (the earlier of the first `f` and `o` row that differ).
"""
import argparse, collections, glob, json, os, statistics as st

ap = argparse.ArgumentParser()
ap.add_argument('pair', nargs=2)
ap.add_argument('--scripts', default='')
ap.add_argument('--tw', action='store_true')
# 3.6u amendment 3: `o` fields left out of the comparison (`eOn`, the entry mark's own read-out, differs by construction
# between a build that keeps the mark and one that does not).
ap.add_argument('--ignore', default='')
a = ap.parse_args()
want = set(s for s in a.scripts.split(',') if s)
IGNORE = set(s for s in a.ignore.split(',') if s)


def load(d):
    rides = collections.defaultdict(lambda: {'stand': [], 'f': [], 'o': []})
    for seed in (1, 2, 3):
        p = os.path.join(d, f'big_s{seed}.jsonl')
        if not os.path.exists(p): continue
        for line in open(p):
            if not (line.startswith('{"kind":"f"') or line.startswith('{"kind":"o"') or line.startswith('{"kind":"stand"')): continue
            o = json.loads(line)
            if want and o.get('script') not in want: continue
            rides[('big', seed, o['wave'], o['script'])][o['kind']].append(o)
    if a.tw:
        for p in sorted(glob.glob(os.path.join(d, 'tw-*_*_*.jsonl'))):
            name = os.path.basename(p)[:-6]
            if name.endswith('_twin'): continue
            for line in open(p):
                if not (line.startswith('{"kind":"f"') or line.startswith('{"kind":"o"') or line.startswith('{"kind":"stand"')): continue
                o = json.loads(line)
                rides[('tw', name)][o['kind']].append(o)
    return rides


def first_diff(x, y):
    """None if identical; else the tS of the first differing frame (or -1 if the stand rows or the row counts differ first)."""
    if x['stand'] != y['stand']: return -1.0
    t = None
    for k in ('f', 'o'):
        for p, q in zip(x[k], y[k]):
            if k == 'f':
                same = p == q
            else:
                shared = (set(p) & set(q)) - IGNORE
                same = all(p[f] == q[f] for f in shared)
            if not same:
                ts = p.get('tS', -1.0)
                t = ts if t is None else min(t, ts)
                break
        if t is None and len(x[k]) != len(y[k]):
            n = min(len(x[k]), len(y[k]))
            t = (x[k][n - 1].get('tS', -1.0) if n else -1.0)
    return t


(na, da), (nb, db) = (s.split('=', 1) for s in a.pair)
X, Y = load(da), load(db)
by = collections.defaultdict(lambda: [0, 0, []])
for key in sorted(set(X) & set(Y), key=str):
    script = key[3] if key[0] == 'big' else key[1].split('_', 1)[1].replace('_', ':')
    group = (key[0], script)
    t = first_diff(X[key], Y[key])
    by[group][1] += 1
    if t is None: by[group][0] += 1
    else: by[group][2].append(t)
print(f'| group | script | identical, {na} against {nb}{" (o fields left out: " + ", ".join(sorted(IGNORE)) + ")" if IGNORE else ""} | rides that differ: first differing tS, median [min, max] |')
print('| --- | --- | --- | --- |')
for (g, s), (same, n, ts) in sorted(by.items()):
    cell = f'{st.median(ts):.3f} [{min(ts):.3f}, {max(ts):.3f}]' if ts else '-'
    print(f'| {g} | {s} | {same} of {n} | {cell} |')
only = len(set(X) ^ set(Y))
print(f'rides in only one of the two: {only}')
