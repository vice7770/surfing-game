"""Coordinator's own row-for-row control for 3.8g: a run's f, o and w rows against a reference run's, in order, on every
field the reference row has (the run's extra columns, e.g. aOn and the read-out's, left out; a reference field missing from
the run's row counts as a difference)."""
import json, sys
run, ref = sys.argv[1], sys.argv[2]
tot = eq = 0; first = None; extra = set()
for s in (1, 2, 3):
    def rows(p):
        for l in open(p):
            if l.startswith('{"kind":"f"') or l.startswith('{"kind":"o"') or l.startswith('{"kind":"w"'):
                yield json.loads(l)
    a = list(rows(f'{run}/big_s{s}.jsonl')); b = list(rows(f'{ref}/big_s{s}.jsonl'))
    tot += max(len(a), len(b))
    for i in range(min(len(a), len(b))):
        x, y = a[i], b[i]; extra |= set(x) - set(y)
        if all(k in x and x[k] == y[k] for k in y): eq += 1
        elif first is None: first = (s, i, {k: (x.get(k), y.get(k)) for k in y if x.get(k) != y[k]})
    if len(a) != len(b): print(f'seed {s}: run {len(a)} rows, ref {len(b)} rows')
print(f'{run.rsplit("/",1)[-1]} vs {ref.rsplit("/",1)[-1]}: {eq} of {tot} rows equal on the reference\'s fields; run\'s extra fields {sorted(extra)}' + ('' if first is None else f'; first difference {first}'))
