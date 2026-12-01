"""ctl-braced (3.8c's probe, legTwist=braced, no knob) against 3.8a's fix-braced: every f, o and w row in order, every
field, the two new w fields (copX, lLen) left out."""
import json, sys
S = sys.argv[1]
tot = eq = 0; first = None
for s in (1, 2, 3):
    def rows(p):
        for l in open(p):
            if l.startswith('{"kind":"f"') or l.startswith('{"kind":"o"') or l.startswith('{"kind":"w"'):
                x = json.loads(l)
                if x['kind'] == 'w': x.pop('copX', None); x.pop('lLen', None)
                yield x
    a = list(rows(f'{S}/38c/runs/ctl-braced/big_s{s}.jsonl')); b = list(rows(f'{S}/38a/runs/fix-braced/big_s{s}.jsonl'))
    n = max(len(a), len(b)); tot += n
    for i in range(min(len(a), len(b))):
        if a[i] == b[i]: eq += 1
        elif first is None: first = (s, i, a[i], b[i])
    print(f'seed {s}: ctl {len(a)} rows, fix-braced {len(b)} rows')
print(f'{eq} of {tot} rows equal' + ('' if first is None else f'; first difference {first[:2]}'))
