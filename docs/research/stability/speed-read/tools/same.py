"""3.9a C1: the reruns equal the saved rows (REGISTRATION.md §3; 3.8y's same.py, paths and kinds moved).

For each bench and seed: every f, o, w, b, r, p, tw, stand and summary row of 3.8y's scripts in N's file
(<scratch>/39a/runs/<bench>/N/<group>_s<seed>.jsonl) equals 3.8y's saved A0 row (<scratch>/38y/runs/<bench>/A0/...) on every
field, in the same order. Control, built, weights and done rows are set aside; the s and sx rows are new.

usage: python3 -I same.py [bench ...]   (default b1 m8)
"""
import json
import os
import sys

S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
KINDS = {'f', 'o', 'w', 'b', 'r', 'p', 'tw', 'stand', 'summary'}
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
done = 0
for bench in sys.argv[1:] or ['b1', 'm8']:
    for seed in (1, 2, 3):
        new = f'{S}/39a/runs/{bench}/N/{GROUP[bench]}_s{seed}.jsonl'
        old = f'{S}/38y/runs/{bench}/A0/{GROUP[bench]}_s{seed}.jsonl'
        if not os.path.exists(new) or '"kind":"done"' not in open(new).read()[-400:]:
            print(f'{bench} s{seed}: not done')
            continue
        a, b = rows(new, KEEP[bench]), rows(old, KEEP[bench])
        diff = sum(1 for x, y in zip(a, b) if x != y) + abs(len(a) - len(b))
        first = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), None)
        kinds = {}
        for x in a:
            kinds[x['kind']] = kinds.get(x['kind'], 0) + 1
        print(f'{bench} s{seed}: {len(a)} rows rerun, {len(b)} saved, {diff} differ' + (f' (first at {first}: {a[first]} vs {b[first]})' if first is not None else '') + f'; {kinds}')
        bad += diff
        done += 1
print(f'{done} files read: ' + ('ALL EQUAL' if bad == 0 else f'DIFFER: {bad}'))
