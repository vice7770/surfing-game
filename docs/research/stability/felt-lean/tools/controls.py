"""The felt-lean round: the controls of REGISTRATION.md section 5 (R0, R1, R2 and the correction's own sum), from the rows as text.

usage: FL1=<session scratch>/fl1 python3 tools/controls.py <seeds: 1 | 1-5> [r0] [r1] [r2] [sum]      (all of them by default; R1 only on seed 1)
"""
import json, os, re, sys
from collections import Counter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rides import SETS

FL1 = os.environ['FL1'].rstrip('/')
args = sys.argv[1:]
lo, _, hi = args[0].partition('-')
SEEDS = list(range(int(lo), int(hi or lo) + 1))
DO = set(args[1:]) or {'r0', 'r1', 'r2', 'sum'}
OLD = {'T1': 'T/on/T1', 'T2': 'T/on/T2', 'C': 'C/on'}
HEAD = re.compile(r'^\{"kind":"(\w+)"')
WHO = re.compile(r'"script":"([^"]+)","wave":(\d+)')
WHEN = re.compile(r'"tS":(-?[\d.]+)')
EP = re.compile(r',"ep":\{([^}]*)\}')
FL = re.compile(r',"fl":\[([^\]]*)\]')


def path(arm, kind, seed, folder='A'):
    return f'{FL1}/runs/{folder}/{arm}/{kind}/big_s{seed}.jsonl'


def rides(p, skip=()):
    """{(script, wave): [(kind, step or None, the line)]} in file order; the lines that belong to no ride are left out."""
    out = {}
    with open(p) as fh:
        for line in fh:
            h, w = HEAD.match(line), WHO.search(line, 0, 200)
            kind = h.group(1) if h else None
            # `summary` names its script after its header; `stand` too
            if kind is None or (w is None and not (w := WHO.search(line))):
                continue
            if kind in skip:
                continue
            t = WHEN.search(line, 0, 200)
            out.setdefault((w.group(1), int(w.group(2))), []).append((kind, round(float(t.group(1)) * 60) if t else None, line))
    return out


def first_difference(a, b, before=None, clean=lambda kind, line: line):
    """The step of the first row that differs (in file order), None when all are equal; only rows of steps under `before`."""
    if before is not None:
        a, b = ([x for x in v if x[1] is not None and x[1] < before] for v in (a, b))
    for x, y in zip(a, b):
        if clean(x[0], x[2]) != clean(y[0], y[2]):
            return x[0], x[1], x[2][:160], y[2][:160]
    if len(a) != len(b):
        k = min(len(a), len(b))
        more = (a if len(a) > len(b) else b)[k]
        return 'length', more[1], f'{len(a)} rows', f'{len(b)} rows'
    return None


def bare(kind, line):
    """The row without what only a rider with the switch writes."""
    return EP.sub('', line) if kind == 'o' else FL.sub('', line) if kind == 'lq' else line


if 'r0' in DO:
    print('R0: the control against 3.9z phase 2\'s rows, as text (left out: the `lq` row, which is new, and the headers)')
    for s in SEEDS:
        for d in SETS:
            old, new = rides(f'{FL1}/../39z/p2/runs/{OLD[d]}/big_s{s}.jsonl'), rides(path('on', d, s), ('lq',))
            n = sum(len(v) for v in old.values())
            bad = {k: first_difference(old[k], new.get(k, [])) for k in old}
            bad = {k: v for k, v in bad.items() if v}
            print(f'  seed {s} {d:2s}: {len(old)} rides, {n} rows; {"EQUAL" if not bad and set(old) == set(new) else f"{len(bad)} rides differ: " + str(list(bad.items())[:3])}')

if 'r1' in DO and 1 in SEEDS:
    print('R1: the three new switches with their weight at nothing against the control, as text, seed 1 (left out: `fl` in the `lq` row, `ep` in the `o` row)')
    for arm in ('F1', 'F2', 'P'):
        for d in SETS:
            skip = () if arm in ('F1', 'F2') else ('lq',)
            a, c = rides(path(arm, d, 1, 'Z')), rides(path('on', d, 1), skip)
            bad = {k: first_difference(c[k], a.get(k, []), clean=bare) for k in c}
            bad = {k: v for k, v in bad.items() if v}
            extra = sum(1 for v in a.values() for kind, k, line in v if (FL.search(line) if kind == 'lq' else EP.search(line) if kind == 'o' else None))
            print(f'  {arm} {d:2s}: {len(c)} rides, {sum(map(len, c.values()))} rows; {"EQUAL" if not bad and set(a) == set(c) else f"{len(bad)} rides differ: " + str(list(bad.items())[:2])}; rows with the switch\'s own field {extra}')

if 'r2' in DO:
    print('R2: each arm against the control, as text, up to the first step it can act on')
    for arm in ('F1', 'F2', 'P', 'E', 'P0'):
        for s in SEEDS:
            acts, still, wrong, starts, speeds, late, last = 0, 0, [], [], [], [], []
            for d in SETS:
                skip = () if arm in ('F1', 'F2') else ('lq',)
                a, c = rides(path(arm, d, s)), rides(path('on', d, s), skip)
                for key in sorted(c):
                    A, C = a.get(key, []), c[key]
                    if not any(kind == 'o' for kind, _, _ in C):
                        if first_difference(C, A, clean=bare):
                            wrong.append((d, key, 'a ride that never stood'))
                        continue
                    k = None
                    for kind, step, line in A:
                        if arm in ('F1', 'F2') and kind == 'lq':
                            if float(FL.search(line).group(1).split(',')[0]) > 0:
                                k = step; break
                        elif arm in ('P', 'P0') and kind == 'o':
                            ep = json.loads('{' + EP.search(line).group(1) + '}')
                            if ep['pc'] == 1:
                                k = step; break
                    if arm == 'E':
                        diff = first_difference(C, A)
                        if diff is None:
                            still += 1; continue
                        acts += 1
                        v = {step: json.loads(line)['vS'] for kind, step, line in C if kind == 'o'}
                        speeds.append(v.get(diff[1] - 1, v.get(diff[1], 0)))
                        continue
                    if k is None:
                        still += 1
                        diff = first_difference(C, A, clean=bare)
                        # The step on which the ride falls has no `lq` row, so a weight that first passes 0 on that very
                        # tick cannot be seen in the rows: a difference on that step alone is listed apart.
                        end = max(step for kind, step, _ in A if kind == 'o')
                        if diff and diff[1] is not None and diff[1] > end and first_difference(C, A, before=end + 1, clean=bare) is None:
                            last.append((d, key, diff[0], diff[1])); diff = None
                    else:
                        acts += 1; starts.append(k)
                        diff = first_difference(C, A, before=k, clean=bare)
                        if arm in ('P', 'P0'):
                            press = next(step for kind, step, line in A if kind == 'f' and not '"st":0,' in line)
                            late.append(k - press)
                    if diff:
                        wrong.append((d, key, k, diff))
            extra = f'; the speed the balance reads on the step before the first difference: lowest {min(speeds):.3f} m/s' if speeds else ''
            extra += f'; {len(last)} of these differ on the step of the fall alone, which has no `lq` row: {last[0]}' if last else ''
            extra += f'; the quicker pace starts {min(late) / 60:.2f} to {max(late) / 60:.2f} s after the stick' if late else ''
            print(f'  {arm:2s} seed {s}: acts on {acts} rides, never on {still}; {"EQUAL before it acts and where it never does" if not wrong else f"{len(wrong)} WRONG: {wrong[:2]}"}{extra}')

if 'sum' in DO:
    print('The correction: the ankle\'s command before its limits, less the aim\'s part - the gains x (the forecast + the weight x the miss - the aim) - the bias')
    for arm in ('on', 'F1', 'F2'):
        worst, plain, n, acted = 0.0, 0.0, 0, 0
        for s in SEEDS:
            for d in SETS:
                with open(path(arm, d, s)) as fh:
                    for line in fh:
                        if not line.startswith('{"kind":"lq"'):
                            continue
                        r = json.loads(line)
                        w, m = (r['fl'][0], r['fl'][1:]) if 'fl' in r else (0, [0, 0, 0, 0])
                        x = [a + w * m[i] if i < 4 else a for i, a in enumerate(r['xh'])]
                        own = r['ru'][0] - sum(g * (a - b) for g, a, b in zip(r['k0'], x, r['rx'])) - r['b0']
                        without = r['ru'][0] - sum(g * (a - b) for g, a, b in zip(r['k0'], r['xh'], r['rx'])) - r['b0']
                        worst = max(worst, abs(r['raw'] - own)); plain = max(plain, abs(r['raw'] - without))
                        n += 1; acted += w > 0
        print(f'  {arm:2s}: {n} ticks, the weight over 0 on {acted}; largest difference {worst:.1e} rad with the correction, {plain:.1e} without it')
