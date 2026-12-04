"""3.9c (3.8v's, the `s` rows keyed by t too; 3.8u's, 3.8s's `same.py`, cut down): identity checks (REGISTRATION.md §6): the rows of one variant against another's, field
for field.

usage: [SEEDS=1,2,3] [GROUP=big] python3 -I same.py <run dir> <reference dir> [--scripts a,b] [--stances none,crouch]
       [--before 1.0] [--kinds f,o,w,b,r] [--ignore dC]

Every row of the run of the kinds asked (default f, o, w, b, r; r only where the reference has r rows) is matched to the
reference's row of the same kind, script, wave and tS and compared on every field but the `o` row's `ep`, `bf` and `rv`
(read-outs absent on a rider without their switch), and any `--ignore` fields (the port control: 3.8q's E2 wrote its
sink's clock into the `o` row's `dC`, the read-out of 3.8n's `dipClock`; this round's sink keeps its own clock, so `dC` is −1). `--before T`: only rows with tS < T. `--scripts`: only these scripts;
`--stances`: only scripts of these stances. Prints the rows compared, equal, differing (the first five), missing.
"""
import json
import os
import sys

SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
GROUP = os.environ.get('GROUP', 'big')
args = sys.argv[1:]
IGNORE = {'ep', 'bf', 'rv'} | (set(args[args.index('--ignore') + 1].split(',')) if '--ignore' in args else set())
run_dir, ref_dir = args[0], args[1]


def opt(name, default=None):
    return args[args.index(name) + 1] if name in args else default


scripts = set(opt('--scripts').split(',')) if opt('--scripts') else None
stances = set(opt('--stances').split(',')) if opt('--stances') else None
before = float(opt('--before', 'inf'))
kinds = tuple(opt('--kinds', 'f,o,w,b,r').split(','))


def want(s):
    return (scripts is None or s in scripts) and (stances is None or s.split(':')[0] in stances)


def rows(path):
    out = {}
    if not os.path.exists(path):
        return out
    for line in open(path):
        if not line.startswith('{"kind":"'):
            continue
        d = json.loads(line)
        k = d.get('kind')
        ts = d.get('tS')
        if k not in kinds or 'script' not in d or not want(d['script']) or (ts if ts is not None else -1e9) >= before:
            continue
        # 3.9c: the `s` rows run from the cue (tS null before the stand), so they are keyed by their `t` as well.
        out[(k, d['script'], d['wave'], ts, d.get('t') if k == 's' else None)] = {x: y for x, y in d.items() if x not in IGNORE}
    return out


total = equal = missing = 0
diffs = []
for s in SEEDS:
    run = rows(f'{run_dir}/{GROUP}_s{s}.jsonl')
    ref = rows(f'{ref_dir}/{GROUP}_s{s}.jsonl')
    has_r = any(k[0] == 'r' for k in ref)
    for key, row in run.items():
        if key[0] == 'r' and not has_r:
            continue
        total += 1
        other = ref.get(key)
        if other is None:
            missing += 1
        elif other == row:
            equal += 1
        else:
            fields = sorted(x for x in set(row) | set(other) if row.get(x) != other.get(x))
            diffs.append((s, key, fields[:6]))
print(f'{run_dir} against {ref_dir} (seeds {SEEDS}, kinds {kinds}, before {before}, scripts {sorted(scripts) if scripts else "all"}, stances {sorted(stances) if stances else "all"}): '
      f'{total} rows, {equal} equal, {len(diffs)} differ, {missing} missing in the reference')
for s, key, fields in diffs[:5]:
    print(f'  s{s} {key}: {fields}')
