"""3.8o's controls C1 and C2 (REGISTRATION.md §5): this round's rows against 3.8l's, on 3.8l's fields (f, o, w, b).

C1 (whole rides): every row of the rides both rounds ride (`compress:left`) equals 3.8l's row of the same kind, wave and tS.
C2 (the prefix): each reversal's rows up to and including t_rev (the last frame with the first stick) equal 3.8l's ride of
the same wave with the first stick held (`:rev` against `:left`, `:revR` against `:right`); his way has no 3.8l ride on Big.

usage: [SEEDS=1,2,3] [GROUP=big] python3 -I samerows.py <run variant dir> <3.8l variant dir>
"""
import json
import os
import sys

SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
GROUP = os.environ.get('GROUP', 'big')
KINDS = ('f', 'o', 'w', 'b')
TWIN = {'none:rev': 'none:left', 'compress:rev': 'compress:left', 'crouch:rev': 'crouch:left',
        'none:revR': 'none:right', 'compress:revR': 'compress:right', 'crouch:revR': 'crouch:right'}
SHARED = ('compress:left',)


def rows(path, scripts):
    out = {}
    for line in open(path):
        if not line.startswith('{"kind":"') or line[10:11] != '"' or line[9:10] not in KINDS:
            continue
        d = json.loads(line)
        if d.get('script') not in scripts:
            continue
        out[(d['kind'], d['script'], d['wave'], round(d['tS'] * 60))] = d
    return out


def same(a, b, skip=()):
    """a (this round's) equals b (3.8l's) on every field b has (but `skip`: the script's name, in C2)."""
    return all(k in skip or (k in a and a[k] == v) for k, v in b.items())


all_c1 = [0, 0]
all_c2 = [0, 0]
for s in SEEDS:
    mine = rows(f'{sys.argv[1]}/{GROUP}_s{s}.jsonl', set(SHARED) | set(TWIN))
    ref = rows(f'{sys.argv[2]}/{GROUP}_s{s}.jsonl', set(SHARED) | set(TWIN.values()))
    # C1: the shared rides, every row both ways.
    keys_m = {k for k in mine if k[1] in SHARED}
    keys_r = {k for k in ref if k[1] in SHARED}
    eq = sum(1 for k in keys_r if k in mine and same(mine[k], ref[k]))
    first = next((k for k in sorted(keys_r | keys_m) if not (k in mine and k in ref and same(mine[k], ref[k]))), None)
    print(f'seed {s} C1: {eq} of {len(keys_r | keys_m)} rows equal (this round {len(keys_m)}, 3.8l {len(keys_r)})' + ('' if first is None else f'; first difference {first}'))
    all_c1[0] += eq
    all_c1[1] += len(keys_r | keys_m)
    # C2: the prefix of each reversal, to t_rev (the last frame whose f row's stick is the first turn's).
    rev = {}
    for k, d in mine.items():
        if k[1] in TWIN and k[0] == 'f':
            rev.setdefault((k[1], k[2]), []).append((k[3], d.get('st', 0)))
    n = m = 0
    bad = []
    for (script, wave), fr in rev.items():
        s1 = -1 if script.endswith('revR') else 1
        fr.sort()
        cut = None
        for i in range(1, len(fr)):
            if fr[i][1] == -s1 and fr[i - 1][1] == s1:
                cut = fr[i - 1][0]
                break
        last = cut if cut is not None else fr[-1][0]
        for kind in KINDS:
            for tick in range(fr[0][0], last + 1):
                a = mine.get((kind, script, wave, tick))
                b = ref.get((kind, TWIN[script], wave, tick))
                if a is None and b is None:
                    continue
                n += 1
                if a is not None and b is not None and same(a, b, ('script',)):
                    m += 1
                elif len(bad) < 3:
                    bad.append((kind, script, wave, tick))
    print(f'seed {s} C2: {m} of {n} prefix rows equal' + ('' if not bad else f'; first differences {bad}'))
    all_c2[0] += m
    all_c2[1] += n
print(f'all: C1 {all_c1[0]} of {all_c1[1]}; C2 {all_c2[0]} of {all_c2[1]}')
