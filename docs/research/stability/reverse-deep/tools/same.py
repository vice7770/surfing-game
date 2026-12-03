"""3.8r (3.8p's, with the `o` row's `rv` read-out): identity checks (REGISTRATION.md §5, §6): rows of one run against rows of another, field for field.

usage: [SEEDS=1,2,3] [GROUP=big] python3 -I same.py <run variant dir> <reference variant dir> [--prefix] [--scripts a,b]
       [--map rev:left]

Every f, o, w, b and r row of the run (r only where the reference has r rows) is matched to the reference's row of the same
kind, script, wave and tS and compared on every field but the `o` row's `bf` and `rv` (the board-first and the reverse dip's read-outs, absent on a
rider without the switch). `--prefix`: only reversal rides (`:rev`, `:revR`), only rows up to and including t_rev (the last frame with the
first stick), against the reference's same script (C2). `--scripts`: only these scripts. `--map rev:left`: a run's
`<stance>:rev` against the reference's `<stance>:left` (and `:revR` against `:right`), for the prefix against 3.8l.
Also counts the rows whose `bf.n` or `rv.n` is not 0 (the trigger fired).
"""
import json
import os
import sys

SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
GROUP = os.environ.get('GROUP', 'big')
KINDS = ('f', 'o', 'w', 'b', 'r')
IGNORE = {'bf', 'rv'}
args = sys.argv[1:]
run_dir, ref_dir = args[0], args[1]
prefix = '--prefix' in args
only = set(args[args.index('--scripts') + 1].split(',')) if '--scripts' in args else None
mapping = '--map' in args


def ref_script(s):
    if not mapping:
        return s
    if s.endswith(':revR'):
        return s[:-5] + ':right'
    if s.endswith(':rev'):
        return s[:-4] + ':left'
    return s


def rows(path, want):
    out, fired = {}, 0
    for line in open(path):
        if not line.startswith('{"kind":"'):
            continue
        d = json.loads(line)
        k = d.get('kind')
        if k not in KINDS or 'script' not in d or not want(d['script']):
            continue
        if k == 'o' and any(isinstance(d.get(x), dict) and d[x].get('n', 0) != 0 for x in ('bf', 'rv')):
            fired += 1
        out[(k, d['script'], d['wave'], d['tS'])] = d
    return out, fired


def t_rev_of(run, script, wave):
    s1 = -1 if script.endswith(':revR') else 1
    prev = None
    for key in sorted((k for k in run if k[0] == 'f' and k[1] == script and k[2] == wave), key=lambda k: k[3]):
        st = run[key].get('st', 0) or 0
        if prev is not None and st == -s1 and prev[1] == s1:
            return prev[0]
        prev = (key[3], st)
    return None


total = {'rows': 0, 'equal': 0, 'missing': 0, 'fired': 0}
firsts = []
for seed in SEEDS:
    run_path = f'{run_dir}/{GROUP}_s{seed}.jsonl'
    ref_path = f'{ref_dir}/{GROUP}_s{seed}.jsonl'
    if not (os.path.exists(run_path) and os.path.exists(ref_path)):
        print(f's{seed}: missing file', run_path if not os.path.exists(run_path) else ref_path)
        continue
    want = (lambda s: s.endswith(':rev') or s.endswith(':revR')) if prefix else (lambda s: only is None or s in only)
    run, fired = rows(run_path, want)
    ref_want = (lambda s: True)
    ref, _ = rows(ref_path, ref_want)
    total['fired'] += fired
    has_r = any(k[0] == 'r' for k in ref)
    trev = {}
    n = eq = miss = 0
    for key, d in run.items():
        k, script, wave, ts = key
        if k == 'r' and not has_r:
            continue
        if prefix:
            if (script, wave) not in trev:
                trev[(script, wave)] = t_rev_of(run, script, wave)
            tr = trev[(script, wave)]
            if tr is None or ts > tr + 1e-9:
                continue
        other = ref.get((k, ref_script(script), wave, ts))
        n += 1
        if other is None:
            miss += 1
            continue
        a = {x: v for x, v in d.items() if not (k == 'o' and x in IGNORE) and x != 'script'}
        b = {x: v for x, v in other.items() if not (k == 'o' and x in IGNORE) and x != 'script'}
        if a == b:
            eq += 1
        elif len(firsts) < 5:
            diff = sorted(x for x in set(a) | set(b) if a.get(x) != b.get(x))
            firsts.append(f's{seed} {k} {script} w{wave} tS {ts}: {diff[:8]}')
    print(f's{seed}: rows {n}, equal {eq}, missing in the reference {miss}, rows with bf.n or rv.n != 0: {fired}')
    total['rows'] += n
    total['equal'] += eq
    total['missing'] += miss
print(f'all: rows {total["rows"]}, equal {total["equal"]}, missing {total["missing"]}, fired rows {total["fired"]}')
for f in firsts:
    print('  first differences:', f)
