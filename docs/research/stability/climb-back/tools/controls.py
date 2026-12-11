"""3.9h: the controls of REGISTRATION.md §9 (and amendment A.5). Read only.

  c1 <new file> <old file>   §9.1: this round's rows of `hisway`, `hisway:sline` and `hisway:sline1` against 3.9q's file
                             of the same arm and seed: row for row, every key, zero tolerance, on the kinds the old file
                             holds. Left out: `variant`, `variants`, the `done` row's `seconds`, the `control` row's
                             `spinUp` and `scripts` (this round rides five scripts), the climb scripts' rows, and the new
                             `c` and `bd` rows.
  c2 <new file>              §9.2: each `hisway:climb` (`climb1`) ride against the `hisway:sline` (`sline1`) ride of the
                             same wave: every row before the step the S-line's first down turn starts on must be equal
                             (the script's name and the `c` rows left out), and the first row that differs is on that step.
  c3 <new file>...           §9.3: the dose (of the first climbs standing 1.2 s after the label: the heading reaches
                             62 deg from the wave's travel, or T1 fires first) and the triggers (a `c` row's `T` is 1,
                             2 or 3 only where that condition's own flag is set, and the mode changes only on such rows).
  c4 <run.json> <C2b json>   §9.4: the original S-line riders of `climb-held.ts` against 3.9j's C2b file (every field of
                             `slines`); A0's new S-line rider against the original (the original's fields, sample for
                             sample); each arm's climb rider against its S-line rider before the climb takes the stick.

usage: python3 -I controls.py c1|c2|c3|c4 ...
"""
import json
import sys

OLD_SCRIPTS = ('hisway', 'hisway:sline', 'hisway:sline1')
PAIR = {'hisway:climb': 'hisway:sline', 'hisway:climb1': 'hisway:sline1', 'hisway:climb0': 'hisway:sline0'}


def rows(path, scripts=None, drop=()):
    out = []
    for line in open(path):
        if not line.strip():
            continue
        d = json.loads(line)
        if scripts is not None and d.get('script') is not None and d['script'] not in scripts:
            continue
        if d.get('kind') in drop:
            continue
        d.pop('variant', None)
        d.pop('variants', None)
        if d.get('kind') == 'done':
            d.pop('seconds', None)
        if d.get('kind') == 'control':
            d.pop('spinUp', None)
            d.pop('scripts', None)
        out.append(d)
    return out


def first_diff(a, b):
    for i, (x, y) in enumerate(zip(a, b)):
        if x != y:
            keys = sorted(k for k in set(x) | set(y) if x.get(k) != y.get(k))
            return i, f'row {i} ({x.get("kind")}, wave {x.get("wave")}, {x.get("script")}, tS {x.get("tS")}): ' + ', '.join(f'{k} {x.get(k)!r} vs {y.get(k)!r}' for k in keys[:4])
    if len(a) != len(b):
        return min(len(a), len(b)), f'rows {len(a)} vs {len(b)}'
    return None, None


def c1(new, old, scripts=OLD_SCRIPTS):
    b = rows(old, scripts)
    kinds = {d.get('kind') for d in b}
    a_all = rows(new, scripts)
    left = {}
    for d in a_all:
        if d.get('kind') not in kinds:
            left[d.get('kind')] = left.get(d.get('kind'), 0) + 1
    a = [d for d in a_all if d.get('kind') in kinds]
    if scripts is not OLD_SCRIPTS:
        # Amendment D.3: the rows with no script (`control`, `built`, `weights`, `done`) are written once a process, the
        # `weights` row after the process's first `stand` row, whichever script that is. So with a script list they are
        # compared among themselves, and the rows that carry a script among themselves, each in order.
        for name, pick in (('the rows with a script', lambda d: d.get('script') is not None), ('the rows with no script', lambda d: d.get('script') is None)):
            aa, bb = [d for d in a if pick(d)], [d for d in b if pick(d)]
            i, why = first_diff(aa, bb)
            print(f'c1 {new} against {old}, {name} of {", ".join(scripts)}: {"EQUAL" if i is None else "NOT EQUAL: " + why}: {len(aa)} rows')
            if i is not None:
                return False
        return True
    i, why = first_diff(a, b)
    print(f'c1 {new} against {old}: {"EQUAL" if i is None else "NOT EQUAL: " + why}: {len(a)} rows; kinds compared {sorted(k for k in kinds if k)}; this round\'s other kinds left out: {left}')
    return i is None


def c2(new):
    by = {}
    for d in rows(new):
        s, w = d.get('script'), d.get('wave')
        if s is None or w is None or 'tS' not in d or d.get('kind') in ('c', 'summary', 'stand', 'sd'):
            continue
        by.setdefault((s, w), []).append(d)
    ok = True
    n = eq_before = first_on = no_down = 0
    notes = []
    for (s, w), cl in sorted(by.items()):
        if s not in PAIR:
            continue
        sl = by.get((PAIR[s], w))
        if not sl:
            notes.append(f'{s} wave {w}: no {PAIR[s]} ride')
            ok = False
            continue
        n += 1
        td = next((d['tS'] for d in sl if d['kind'] == 's' and d.get('ph') == 2), None)
        norm = lambda L: [{k: v for k, v in d.items() if k != 'script'} for d in L]
        a, b = norm(cl), norm(sl)
        if td is None:
            # The S-line never starts a down turn: the climb ride is the S-line to its end.
            no_down += 1
            i, why = first_diff(a, b)
            if i is not None:
                ok = False
                notes.append(f'{s} wave {w}: the S-line has no down turn, yet {why}')
            continue
        a0 = [d for d in a if d['tS'] < td - 1e-9]
        b0 = [d for d in b if d['tS'] < td - 1e-9]
        i, why = first_diff(a0, b0)
        if i is None:
            eq_before += 1
        else:
            ok = False
            notes.append(f'{s} wave {w}: differs before the down turn at tS {td}: {why}')
        a1 = [d for d in a if d['tS'] >= td - 1e-9]
        b1 = [d for d in b if d['tS'] >= td - 1e-9]
        j, _ = first_diff(a1, b1)
        if j is not None and abs(a1[j]['tS'] - td) < 1e-9:
            first_on += 1
        elif j is not None:
            notes.append(f'{s} wave {w}: the first row that differs is at tS {a1[j]["tS"]}, the down turn at {td}')
    print(f'c2 {new}: {"PASS" if ok else "FAIL"}: {n} climb rides paired; equal before the S-line\'s first down turn on {eq_before}; the S-line has no down turn on {no_down} (equal to the end); the first differing row is on the down turn\'s step on {first_on}')
    for x in notes[:12]:
        print('   ', x)
    return ok


def c3(files):
    n_first = n_stand = n_dose = 0
    bad = []
    fires = {1: 0, 2: 0, 3: 0}
    for path in files:
        by = {}
        for line in open(path):
            d = json.loads(line)
            if d.get('kind') == 'c':
                by.setdefault((d['script'], d['wave']), []).append(d)
        for key, cs in sorted(by.items()):
            prev = None
            for d in cs:
                T = d['T']
                if T:
                    fires[T] += 1
                    flag = d[f'T{T}']
                    earlier = any(d[f'T{j}'] for j in range(1, T))
                    if not flag or earlier or d['m'] != 2:
                        bad.append(f'{path} {key} tS {d["tS"]}: T {T} with T1 {d["T1"]} T2 {d["T2"]} T3 {d["T3"]} m {d["m"]}')
                if prev is not None and prev['m'] != d['m']:
                    legal = (prev['m'] == 0 and d['m'] in (1, 2)) or (prev['m'] == 1 and d['m'] == 2 and T) or (prev['m'] == 2 and d['m'] == 1 and d['ag'])
                    if prev['m'] == 0 and d['m'] == 2 and not T:
                        legal = False
                    if not legal:
                        bad.append(f'{path} {key} tS {d["tS"]}: mode {prev["m"]} -> {d["m"]} with T {T} ag {d["ag"]}')
                prev = d
            # the first climb's dose
            lab = next((d['lb'] for d in cs if d['lb'] is not None), None)
            if lab is None:
                continue
            n_first += 1
            at = [d for d in cs if d['tS'] >= lab + 1.2 - 1e-9]
            if not at:
                continue
            n_stand += 1
            first = [d for d in cs if d['n'] == 1 and d['tS'] >= lab - 1e-9]
            t_fire = next((d['tS'] for d in first if d['T'] == 1), None)
            t_62 = next((d['tS'] for d in first if d['m'] == 1 and d['th'] is not None and d['th'] >= 62), None)
            if t_fire is not None or t_62 is not None:
                n_dose += 1
    ok = not bad and n_stand > 0 and n_dose * 2 >= n_stand
    print(f'c3: {"PASS" if ok else "FAIL"}: first climbs labelled {n_first}; standing 1.2 s after the label {n_stand}; of those the heading reaches 62 deg or T1 fires first on {n_dose}; fires T1 {fires[1]}, T2 {fires[2]}, T3 {fires[3]}; rows against the triggers\' rule {len(bad)}')
    for x in bad[:12]:
        print('   ', x)
    return ok


ORIG = ('t', 'ground', 'through', 'share', 'riding', 'psiNow', 'res', 'st', 'ph', 'bud')


def c4(run, ref):
    new = json.load(open(run))
    old = json.load(open(ref))
    a, b = new['slines'], old['slines']
    same = a == b
    where = ''
    if not same:
        for i, (x, y) in enumerate(zip(a, b)):
            if x != y:
                ks = [k for k in x if x.get(k) != y.get(k)]
                where = f' (first at line {i}: {ks}'
                if 'samples' in ks:
                    j = next((j for j, (p, q) in enumerate(zip(x['samples'], y['samples'])) if p != q), None)
                    where += f', sample {j}'
                where += ')'
                break
        if len(a) != len(b):
            where += f' (lines {len(a)} vs {len(b)})'
    print(f'c4 {run}: the original S-line riders against {ref}: {"EQUAL" if same else "NOT EQUAL" + where}: {len(a)} lines, {sum(len(l["samples"]) for l in a)} samples')
    ok = same
    climbs = [json.loads(line) for line in open(run.replace('.json', '.climbs.jsonl'))]
    arms = sorted({c['arm'] for c in climbs})
    for arm in arms:
        sl = [c for c in climbs if c['arm'] == arm and c['drive'] == 'sline']
        cl = [c for c in climbs if c['arm'] == arm and c['drive'] == 'climb']
        if new['arms'][[x['name'] for x in new['arms']].index(arm)]['extra'] == '':
            eq = len(sl) == len(a) and all(x['crest'] == y['crest'] and x['end'] == y['end'] and x['turns'] == y['turns'] and [{k: s[k] for k in ORIG} for s in x['samples']] == y['samples'] for x, y in zip(sl, a))
            print(f'   arm {arm}: the new S-line rider against the original, sample for sample on the original\'s fields: {"EQUAL" if eq else "NOT EQUAL"} ({len(sl)} lines)')
            ok = ok and eq
        n = good = took = 0
        for x, y in zip(sl, cl):
            n += 1
            k = next((i for i, s in enumerate(y['samples']) if s['m'] != 0), None)
            took += k is not None
            upto = len(y['samples']) if k is None else k
            strip = lambda S: [{kk: v for kk, v in s.items()} for s in S]
            if strip(x['samples'][:upto]) == strip(y['samples'][:upto]) and (k is not None or len(x['samples']) == len(y['samples'])):
                good += 1
        print(f'   arm {arm}: the climb rider equals its S-line rider before the climb takes the stick on {good} of {n} (the climb takes the stick on {took})')
        ok = ok and good == n
    print(f'c4: {"PASS" if ok else "FAIL"}')
    return ok


what = sys.argv[1] if len(sys.argv) > 1 else ''
if what == 'c1':
    # an optional fourth argument names the scripts compared (amendment D.3: 'hisway:sline,hisway:climb')
    sys.exit(0 if c1(sys.argv[2], sys.argv[3], tuple(sys.argv[4].split(',')) if len(sys.argv) > 4 else OLD_SCRIPTS) else 1)
elif what == 'c2':
    sys.exit(0 if c2(sys.argv[2]) else 1)
elif what == 'c3':
    sys.exit(0 if c3(sys.argv[2:]) else 1)
elif what == 'c4':
    sys.exit(0 if c4(sys.argv[2], sys.argv[3]) else 1)
else:
    raise SystemExit(__doc__)
