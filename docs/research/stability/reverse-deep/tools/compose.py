"""3.8t: composition, row for row (REGISTRATION.md §4).

usage: [SEEDS=1,2,3] [GROUP=big] [ALLV2=1] python3 -I compose.py <run dir> <V2 dir> <base dir>

Every f, o, w, b and r row of the run (r only where the reference has r rows) is matched to a reference row of the same kind,
script, wave and tS and compared on every field but the `o` row's `bf` and `rv` (the read-outs, absent without a switch):
  - a Compress reversal ride (`compress:rev`, `compress:revR`, `hisway:rev`, `hisway:revR`) against V2's rows;
  - every other ride (tall and Crouch reversals, `compress:left`, the twin, ...) against the base's rows.
With ALLV2=1 every ride is read against V2 (his way: all its rides are Compress). Also, per script group, the rows where the
gate acted (`rv.pc` 1 or `rv.sh` > 0) and where the trigger counted a reversal (`rv.n` > 0).
"""
import json
import os
import sys
from collections import defaultdict

SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
GROUP = os.environ.get('GROUP', 'big')
ALLV2 = os.environ.get('ALLV2') == '1'
KINDS = ('f', 'o', 'w', 'b', 'r')
IGNORE = {'bf', 'rv'}
run_dir, v2_dir, base_dir = sys.argv[1:4]
V2_SCRIPTS = {'compress:rev', 'compress:revR', 'hisway:rev', 'hisway:revR'}


def rows(path):
    out = {}
    for line in open(path):
        if not line.startswith('{"kind":"'):
            continue
        d = json.loads(line)
        if d.get('kind') in KINDS and 'script' in d:
            out[(d['kind'], d['script'], d['wave'], d['tS'])] = d
    return out


def strip(d):
    return {x: v for x, v in d.items() if not (d['kind'] == 'o' and x in IGNORE)}


tally = defaultdict(lambda: {'rows': 0, 'equal': 0, 'missing': 0, 'acted': 0, 'counted': 0, 'rides': set()})
firsts = []
for seed in SEEDS:
    paths = [f'{d}/{GROUP}_s{seed}.jsonl' for d in (run_dir, v2_dir, base_dir)]
    if not all(os.path.exists(p) for p in paths):
        print(f's{seed}: missing', [p for p in paths if not os.path.exists(p)])
        continue
    run, v2, base = (rows(p) for p in paths)
    has_r = {'v2': any(k[0] == 'r' for k in v2), 'base': any(k[0] == 'r' for k in base)}
    for key, d in run.items():
        k, script, wave, ts = key
        which = 'v2' if ALLV2 or script in V2_SCRIPTS else 'base'
        if k == 'r' and not has_r[which]:
            continue
        group = f'{script} vs {which}'
        t = tally[group]
        t['rows'] += 1
        t['rides'].add((seed, wave))
        if k == 'o' and isinstance(d.get('rv'), dict):
            rv = d['rv']
            if rv.get('pc', 0) == 1 or rv.get('sh', 0) > 0:
                t['acted'] += 1
            if rv.get('n', 0) > 0:
                t['counted'] += 1
        other = (v2 if which == 'v2' else base).get(key)
        if other is None:
            t['missing'] += 1
            continue
        if strip(d) == strip(other):
            t['equal'] += 1
        elif len(firsts) < 8:
            a, b = strip(d), strip(other)
            firsts.append(f's{seed} {k} {script} w{wave} tS {ts}: {sorted(x for x in set(a) | set(b) if a.get(x) != b.get(x))[:8]}')

all_rows = all_eq = all_miss = 0
print(f'run {run_dir}\nV2 {v2_dir}\nbase {base_dir}\nseeds {SEEDS} {GROUP}')
print(f'{"script vs reference":32} {"rides":>5} {"rows":>8} {"equal":>8} {"missing":>7} {"o rows gate acted":>18} {"o rows rv.n>0":>14}')
for group in sorted(tally):
    t = tally[group]
    print(f'{group:32} {len(t["rides"]):5} {t["rows"]:8} {t["equal"]:8} {t["missing"]:7} {t["acted"]:18} {t["counted"]:14}')
    all_rows += t['rows']
    all_eq += t['equal']
    all_miss += t['missing']
print(f'all: rows {all_rows}, equal {all_eq}, missing {all_miss}, differ {all_rows - all_eq - all_miss}')
for f in firsts:
    print('  first differences:', f)
