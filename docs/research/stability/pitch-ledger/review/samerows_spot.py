"""Coordinator's spot check of 3.8l's C4: the probe's f, o, w and b rows on b2 braced (and dry) against 3.8j's on the same seeds,
on the fields both rows carry."""
import json, sys
S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
for arm in ('braced', 'dry'):
    for seed in (1, 2, 3):
        rows = {}
        for tag, p in (('l', f'{S}/38l/runs/b2/{arm}/big_s{seed}.jsonl'), ('j', f'{S}/38j/runs/b2/{arm}/big_s{seed}.jsonl')):
            out = {}
            for line in open(p):
                k = line[9:11]
                if k not in ('f"', 'o"', 'w"', 'b"'): continue
                d = json.loads(line); key = (d['kind'], d.get('script'), d.get('wave'), d.get('tS', d.get('t')))
                out[key] = d
            rows[tag] = out
        L, J = rows['l'], rows['j']; keys = set(L) & set(J)
        same = sum(1 for k in keys if all(L[k][f] == J[k][f] for f in L[k] if f in J[k]))
        print(f'b2 {arm} s{seed}: 3.8l rows {len(L)}, 3.8j rows {len(J)}, common {len(keys)}, equal on common fields {same}')
