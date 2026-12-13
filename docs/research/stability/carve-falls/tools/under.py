"""3.9v amendment 2, control 1: under the arm's speed the ride is today's.

python3 -I under.py <runs root> <today's arm> <arm> <speed>

For every ride of the arm and of today (the same seed, wave, stick and drive), the `f`, `o`, `w`, `b` and `lc` rows are
compared as text, step by step. The first step whose rows differ is set against the first step at which the speed the
balance reads (`kSp`, the `b` row, today's ride; printed to 3 decimals, so "at or past" the line) reaches <speed>. The
control holds on a ride when
- the speed never passes it and no row differs, or
- no row differs before the step at which it first passes it.
(The row of a step is written after the step, and the balance read the speed during it: a difference may show on the
very step the speed passes the line, not before.)
"""
import json, os, sys

ROOT, BASE, ARM, SPEED = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
KINDS = ('f', 'o', 'w', 'b', 'lc')


def rows(path):
    out = {}
    with open(path) as fh:
        for line in fh:
            if not line.startswith('{"kind":"'):
                continue
            k = line[9:line.index('"', 9)]
            if k not in KINDS and k != 'summary':
                continue
            d = json.loads(line)
            ride = out.setdefault((d.get('script'), d.get('wave')), {'steps': {}, 'sum': None, 'ksp': {}})
            if k == 'summary':
                ride['sum'] = d
                continue
            n = round(d['tS'] * 60)
            ride['steps'].setdefault(n, {})[k] = line.rstrip('\n')
            if k == 'b' and d.get('kSp') is not None:
                ride['ksp'][n] = d['kSp']
    return out


total = never = never_equal = passing = passing_ok = bad = 0
rows_under = rows_under_equal = 0
worst = []
for variant in ('T1', 'T2'):
    for seed in (1, 2, 3, 4, 5):
        pa = f'{ROOT}/{ARM}/{variant}/big_s{seed}.jsonl'
        pb = f'{ROOT}/{BASE}/{variant}/big_s{seed}.jsonl'
        if not (os.path.exists(pa) and os.path.exists(pb)):
            continue
        a, b = rows(pa), rows(pb)
        for key, rb in b.items():
            ra = a.get(key)
            if not rb['sum'] or rb['sum'].get('stand') is None or ra is None or not ra['sum']:
                continue   # a ride with no summary in the arm's file is not finished
            total += 1
            ns = sorted(set(ra['steps']) | set(rb['steps']))
            first_diff = next((n for n in ns if ra['steps'].get(n) != rb['steps'].get(n)), None)
            # The row prints the speed to 3 decimals, so a printed value equal to the line may be a speed just past it.
            first_over = next((n for n in sorted(rb['ksp']) if rb['ksp'][n] >= SPEED), None)
            lim = first_over if first_over is not None else max(ns) + 1
            for n in ns:
                if n < lim:
                    for k in KINDS:
                        if k in rb['steps'].get(n, {}):
                            rows_under += 1
                            rows_under_equal += ra['steps'].get(n, {}).get(k) == rb['steps'][n][k]
            if first_over is None:
                never += 1
                if first_diff is None:
                    never_equal += 1
                else:
                    bad += 1
                    worst.append((variant, seed, key, 'never passes', first_diff / 60))
            else:
                passing += 1
                if first_diff is None or first_diff >= first_over:
                    passing_ok += 1
                else:
                    bad += 1
                    worst.append((variant, seed, key, f'passes at tS {first_over / 60:.3f}', first_diff / 60))
print(f'{ARM} against {BASE}, the line at {SPEED} m/s: {total} rides that stood')
print(f'  never pass the line: {never}; of those, equal to today on every row: {never_equal}')
print(f'  pass the line: {passing}; of those, equal to today on every row before the step it is first passed: {passing_ok}')
print(f'  rows before the line is passed: {rows_under_equal} of {rows_under} equal')
print(f'  rides that break the control: {bad}')
for w in worst[:8]:
    print('   ', w)
