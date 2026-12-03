"""3.8y: the proof that a rerun equals the saved rows (REGISTRATION.md §3).

For each bench, arm and seed: every f, o, w, b, r, tw, stand and summary row of the kept scripts in the rerun
(<scratch>/38y/runs/<bench>/<arm>/<group>_s<seed>.jsonl) equals 3.8u's saved row (<scratch>/38u/runs/<bench>/<arm>/...) on
every field, in the same order. The control and done rows are set aside; the rerun's p rows are new.

usage: python3 -I same.py [bench ...]   (default b1 m8)
"""
import json
import os
import sys

S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
KINDS = {'f', 'o', 'w', 'b', 'r', 'tw', 'stand', 'summary'}
KEEP = {'b1': {'compress:left', 'compress:right', 'twin'}, 'm8': {'hisway:left', 'hisway:right', 'twin'}}
GROUP = {'b1': 'big', 'm8': 'med'}


def rows(path, keep):
    out = []
    for line in open(path):
        d = json.loads(line)
        k = d.get('kind')
        if k not in KINDS:
            continue
        if k != 'tw' and d.get('script') not in keep:
            continue
        out.append(d)
    return out


bad = 0
for bench in sys.argv[1:] or ['b1', 'm8']:
    for arm in ('A0', 'U3'):
        for seed in (1, 2, 3):
            new = f'{S}/38y/runs/{bench}/{arm}/{GROUP[bench]}_s{seed}.jsonl'
            old = f'{S}/38u/runs/{bench}/{arm}/{GROUP[bench]}_s{seed}.jsonl'
            if not os.path.exists(new) or '"kind":"done"' not in open(new).read()[-400:]:
                print(f'{bench} {arm} s{seed}: not done')
                continue
            a, b = rows(new, KEEP[bench]), rows(old, KEEP[bench])
            diff = sum(1 for x, y in zip(a, b) if x != y) + abs(len(a) - len(b))
            first = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), None)
            kinds = {}
            for x in a:
                kinds[x['kind']] = kinds.get(x['kind'], 0) + 1
            print(f'{bench} {arm} s{seed}: {len(a)} rows rerun, {len(b)} saved, {diff} differ' + (f' (first at {first}: {a[first]} vs {b[first]})' if first is not None else '') + f'; {kinds}')
            bad += diff
print('ALL EQUAL' if bad == 0 else f'DIFFER: {bad}')
