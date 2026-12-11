"""3.9k part 6: controls C1 (the chain is part 4's H3, per water) and C2 (flat rows are part 4's H1 rows).

usage: SCRATCH=<scratch> python3 -I controls.py c1 <rows.jsonl> <seed> [<minutes of part 4>=3]
       SCRATCH=<scratch> python3 -I controls.py c2 <flat rows.jsonl>
"""
import json
import os
import sys

A = os.environ['SCRATCH']
P4 = f'{A}/39k4/runs'


def rows(path):
    with open(path) as f:
        for line in f:
            if line.strip():
                yield json.loads(line)


def c1(path, seed, minutes=3.0):
    mine = list(rows(path))
    chain_sets = {r['set']: r for r in mine if r['kind'] == 'set' and r.get('chain') == 1}
    ok = True
    for w in sorted({r['w'] for r in mine if r['kind'] == 'dx'}):
        p4 = json.load(open(f'{P4}/duck/{w}-s{seed}.json'))
        got = {}
        for r in mine:
            if r['kind'] == 'dx' and r.get('w') == w and r['set'] in chain_sets and 'setback' in r:
                # Part 4's run held a result only if it was measured within its minutes of sea.
                if r['hitSea'] + 4 <= minutes * 60 + 1e-6:
                    got.setdefault(r['v'], []).append(r)
        for v, lst in got.items():
            lst.sort(key=lambda r: (r['spawnedAt'], r['hitAt']))
        n = bad = 0
        for v, want in p4['results'].items():
            have = got.get(v, [])
            if len(have) != len(want):
                print(f'C1 {w} s{seed} {v}: part 4 has {len(want)} results, the chain {len(have)}')
                ok = False
            for a, b in zip(want, have):
                n += 1
                fa = a['fell']['cause'] if a.get('fell') else None
                fb = b['fell']['cause'] if b.get('fell') else None
                same = abs(a['setback'] - b['setback']) <= 1e-6 and abs(a['depth'] - b['depth']) <= 1e-6 and (1 if a['stayedOn'] else 0) == b['stayedOn'] and fa == fb
                if not same:
                    bad += 1
                    ok = False
                    print(f'C1 {w} s{seed} {v}: part 4 {a["setback"]:.6f} {a["depth"]:.6f} {a["stayedOn"]} {fa} | chain {b["setback"]:.6f} {b["depth"]:.6f} {b["stayedOn"]} {fb}')
        # The far-out dive rows: part 4's `dv` (every 6th frame) against the chain's `ds` at the same frames.
        p4rows = [r for r in rows(f'{P4}/duck/{w}-s{seed}.jsonl') if r['kind'] == 'dv']
        mine_ds = {}
        for r in mine:
            if r['kind'] == 'ds' and r.get('w') == w and r['set'] in chain_sets and not r.get('pre'):
                mine_ds.setdefault((r['v'], round(r['t'] * 60)), r)  # the first dive of each variant, as part 4's
        # Part 4's episode numbers count measured episodes; within one seed a variant's chain dives are in order.
        cmp = worst = 0
        fields = ['pit', 'rol', 'wr', 'dM', 'dN', 'dT', 'cN', 'cM', 'cT', 'vy', 'eta', 'dr', 'vG', 'brk']
        bad_rows = 0
        seen = {}
        for r in p4rows:
            key = (r['v'], round(r['t'] * 60))
            if key in seen:
                continue  # a later dive of the same variant: compared only if the chain kept it apart (not needed here)
            seen[key] = 1
            m = mine_ds.get(key)
            if m is None:
                continue
            cmp += 1
            for f in fields:
                d = abs(r[f] - m[f])
                if d > (1e-2 if f == 'wr' else 1e-3):  # the rows' rounding: wr to 0.01 here, the rest to 0.001 or finer
                    bad_rows += 1
                    worst = max(worst, d)
                    break
        print(f'C1 {w} s{seed}: {n} results compared, {bad} differ; {cmp} dive rows compared, {bad_rows} differ (worst {worst:.4g})')
        if bad_rows:
            ok = False
    print('C1', 'pass' if ok else 'FAIL')


def c2(path):
    h1 = {}
    for r in rows(f'{P4}/flat/h1-T.jsonl'):
        if r.get('kind') == 'dk':
            h1[(r['seg'], round(r['t'] * 60))] = r
    n = bad = 0
    for r in rows(path):
        if r['kind'] != 'ds' or r.get('pre'):
            continue
        hold, frm = r['v'].split(' ')[1].split('@')
        seg = f'duck{float(hold):g}@{frm}'
        h = h1.get((seg, round(r['t'] * 60) + 1))  # H1 labels a row by the step's end; this round by its start
        if not h:
            continue
        n += 1
        for f, tol in [('pit', 2e-3), ('rol', 2e-3), ('wr', 1e-2), ('dM', 1e-4), ('dN', 1e-4), ('dT', 1e-4), ('vy', 2e-3), ('vG', 2e-3)]:
            if abs(r[f] - h[f]) > tol:
                bad += 1
                break
    print(f'C2: {n} shared frames, {bad} differ ->', 'pass' if n > 0 and bad == 0 else 'FAIL')


def c3(t_path, k_path):
    """C3 (amendment A1): K's sea survey equals T's at every shared row, every value of the line (to 1e-6)."""
    def load(p):
        out = {}
        for line in open(p):
            r = json.loads(line)
            out[round(r['sea'], 3)] = r
        return out
    t, k = load(t_path), load(k_path)
    shared = sorted(set(t) & set(k))
    bad = 0
    worst = 0.0
    for sea in shared:
        a, b = t[sea], k[sea]
        if a.get('from') != b.get('from') or len(a['line']) != len(b['line']):
            bad += 1
            continue
        d = max((abs(x - y) for pa, pb in zip(a['line'], b['line']) for x, y in zip(pa, pb)), default=0.0)
        worst = max(worst, d)
        if d > 1e-6:
            bad += 1
    print(f'C3 {k_path.split("/")[-1]} against {t_path.split("/")[-1]}: {len(shared)} shared rows, {bad} differ (worst {worst:.3g})')
    print('C3 pass' if shared and bad == 0 else 'C3 FAIL')


if sys.argv[1] == 'c3':
    c3(sys.argv[2], sys.argv[3])
elif sys.argv[1] == 'c1':
    c1(sys.argv[2], int(sys.argv[3]), float(sys.argv[4]) if len(sys.argv) > 4 else 3.0)
else:
    c2(sys.argv[2])
