"""3.8d controls (adapted from my 3.8c p12.py): a run's f, o and w rows against 3.8a's fix-braced, in order, every field,
the probe's added fields left out (w: copX, lLen; o: mK, mX, mS, dC). SCRIPTS limits to some scripts; SEEDS to some seeds."""
import json, sys, os
S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad'
run = sys.argv[1]
seeds = [int(x) for x in os.environ.get('SEEDS', '1,2,3').split(',')]
scripts = set(os.environ['SCRIPTS'].split(',')) if 'SCRIPTS' in os.environ else None
DROP = {'w': ('copX', 'lLen'), 'o': ('mK', 'mX', 'mS', 'dC', 'edOn', 'edR', 'edM', 'edC', 'pM')}
tot = eq = 0; first = None
for s in seeds:
    def rows(p):
        for l in open(p):
            if l.startswith('{"kind":"f"') or l.startswith('{"kind":"o"') or l.startswith('{"kind":"w"'):
                x = json.loads(l)
                if scripts is not None and x.get('script') not in scripts: continue
                for f in DROP.get(x['kind'], ()): x.pop(f, None)
                yield x
    a = list(rows(f'{run}/big_s{s}.jsonl')); b = list(rows(f'{S}/38a/runs/fix-braced/big_s{s}.jsonl'))
    n = max(len(a), len(b)); tot += n
    for i in range(min(len(a), len(b))):
        if a[i] == b[i]: eq += 1
        elif first is None: first = (s, i, {k: (a[i].get(k), b[i].get(k)) for k in set(a[i]) | set(b[i]) if a[i].get(k) != b[i].get(k)})
    print(f'seed {s}: run {len(a)} rows, fix-braced {len(b)} rows')
print(f'{eq} of {tot} rows equal' + ('' if first is None else f'; first difference {first}'))
