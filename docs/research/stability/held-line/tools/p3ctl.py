"""3.9q phase 3 (REGISTRATION.md amendment K.1): the controls of the rail-cap grid.

- Control 1: C = 12's rows (`p3/<bench>/C12`) against phase 2's A0 (`p2/<bench>/A0`), row for row, every key, zero
  tolerance. Left out: `variant`, `variants`, the `done` row's `seconds`, the `control` row's `spinUp`, `&railCap=12`
  in the `control` row's `search`, and `railCap` in the `built` row's switches (K.4).
- Control 2: on every ride whose schedule rail (`b.kRail`) stays below 12 deg throughout at C = 12, every row of that ride
  at C = 16 and C = 20 equals C = 12's (zero tolerance).

usage: python3 -I p3ctl.py <runs dir> <bench> <seeds csv> [--only 1|2]
"""
import json
import os
import sys

runs, bench, seeds = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3].split(',')]
only = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None


def rows(path):
    out = []
    for line in open(path):
        if not line.strip():
            continue
        d = json.loads(line)
        d.pop('variant', None)
        d.pop('variants', None)
        if d.get('kind') == 'done':
            d.pop('seconds', None)
        if d.get('kind') == 'control':
            d.pop('spinUp', None)
            if isinstance(d.get('search'), str):
                d['search'] = d['search'].replace('&railCap=12', '')
        if d.get('kind') == 'built' and isinstance(d.get('switches'), dict):
            d['switches'].pop('railCap', None)
        out.append(d)
    return out


def first_diff(a, b, label):
    if len(a) != len(b):
        return f'{label}: rows {len(a)} vs {len(b)}'
    for i, (x, y) in enumerate(zip(a, b)):
        if x != y:
            keys = sorted(k for k in set(x) | set(y) if x.get(k) != y.get(k))
            return f'{label} row {i} ({x.get("kind")}, wave {x.get("wave")}, {x.get("script")}, tS {x.get("tS")}): ' + ', '.join(f'{k} {x.get(k)!r} vs {y.get(k)!r}' for k in keys[:4])
    return None


bad = 0
if only in (None, '1'):
    n_rows = n_files = 0
    for s in seeds:
        new, old = f'{runs}/p3/{bench}/C12/big_s{s}.jsonl', f'{runs}/p2/{bench}/A0/big_s{s}.jsonl'
        if not (os.path.exists(new) and os.path.exists(old)):
            print(f'control 1 s{s}: missing ({os.path.exists(new)}, {os.path.exists(old)})')
            bad += 1
            continue
        a, b = rows(new), rows(old)
        d = first_diff(a, b, f'control 1 s{s}')
        n_files += 1
        n_rows += len(a)
        if d:
            print('DIFF', d)
            bad += 1
    print(f"control 1 ({bench}, C12 against phase 2's A0): {'EQUAL' if not bad else 'NOT EQUAL'}: seeds {seeds}, {n_files} files, {n_rows} rows")
if only in (None, '2'):
    bad2 = n_rides = n_rows = 0
    for s in seeds:
        per = {}
        for c in ('C12', 'C16', 'C20'):
            p = f'{runs}/p3/{bench}/{c}/big_s{s}.jsonl'
            if not os.path.exists(p):
                continue
            rides = {}
            for line in open(p):
                d = json.loads(line)
                if 'wave' in d and 'script' in d:
                    rides.setdefault((d['wave'], d['script']), []).append(d)
            per[c] = rides
        if 'C12' not in per:
            continue
        free = [k for k, rs in per['C12'].items() if not any(r.get('kind') == 'b' and r.get('kRail') is not None and abs(r['kRail']) >= 12 - 1e-9 for r in rs)
                and any(r.get('kind') == 'b' and r.get('kRail') is not None for r in rs)]
        for c in ('C16', 'C20'):
            if c not in per:
                continue
            for k in free:
                n_rides += 1
                n_rows += len(per['C12'][k])
                d = first_diff(per[c].get(k, []), per['C12'][k], f'control 2 s{s} {c} w{k[0]} {k[1]}')
                if d:
                    print('DIFF', d)
                    bad2 += 1
    print(f"control 2 ({bench}, rides whose schedule rail stays below 12 deg at C12): {'EQUAL' if not bad2 else 'NOT EQUAL'}: {n_rides} ride pairs, {n_rows} rows")
    bad += bad2
sys.exit(1 if bad else 0)
