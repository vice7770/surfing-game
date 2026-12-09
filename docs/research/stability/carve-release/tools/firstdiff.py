"""3.9b control C2 (REGISTRATION.md §7): where an arm first differs from its base on the same water. The stance moves from
the pop-up's landing on (the feet, the stance point and the upright postures), so the rows before it must be equal.

usage: [SEEDS=1,2,3] [GROUP=big] python3 -I firstdiff.py <arm dir> <base dir>

Per ride: the `summary` row's `placed`, `cue` and `pop` (equal expected) and `stand` (the first standing frame; may move);
the twin's `tw` rows (from the catch window, every phase): the first `t` whose row differs and its phase in each; the first
standing `f` row that differs (tS, by field). Counts and the first five of each kind.
"""
import json
import os
import sys

SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
GROUP = os.environ.get('GROUP', 'big')
arm_dir, base_dir = sys.argv[1], sys.argv[2]


def load(folder):
    summ, tw, f = {}, {}, {}
    for seed in SEEDS:
        p = f'{folder}/{GROUP}_s{seed}.jsonl'
        if not os.path.exists(p):
            continue
        for line in open(p):
            k = line[9:13]
            if k.startswith('summ'):
                d = json.loads(line)
                summ[(seed, d['wave'], d['script'])] = d
            elif k.startswith('tw"'):
                d = json.loads(line)
                tw.setdefault((seed, d['wave']), []).append(d)
            elif k.startswith('f"'):
                d = json.loads(line)
                f.setdefault((seed, d['wave'], d['script']), []).append(d)
    return summ, tw, f


a_s, a_tw, a_f = load(arm_dir)
b_s, b_tw, b_f = load(base_dir)
keys = sorted(set(a_s) & set(b_s))
pre = [k for k in keys if any(a_s[k].get(x) != b_s[k].get(x) for x in ('placed', 'cue', 'pop'))]
stand = [k for k in keys if a_s[k].get('stand') != b_s[k].get('stand')]
print(f'{arm_dir} against {base_dir} ({GROUP}, seeds {SEEDS}): {len(keys)} rides in both')
print(f'  placed, cue or pop differ: {len(pre)}' + ''.join(f'\n    {k}: {[(x, b_s[k].get(x), a_s[k].get(x)) for x in ("placed", "cue", "pop")]}' for k in pre[:5]))
d = [a_s[k]['stand'] - b_s[k]['stand'] for k in stand if a_s[k].get('stand') is not None and b_s[k].get('stand') is not None]
print(f'  the stand moves on {len(stand)} rides (both stood: {len(d)}; later {sum(x > 0 for x in d)}, sooner {sum(x < 0 for x in d)}; '
      f'largest {max(d, key=abs) if d else 0:+.4f} s)')
firsts = []
for w in sorted(set(a_tw) & set(b_tw)):
    A, B = a_tw[w], b_tw[w]
    n = next((i for i in range(min(len(A), len(B))) if A[i] != B[i]), None)
    if n is None:
        continue
    firsts.append((w, B[n]['t'], B[n].get('ph'), A[n].get('ph'), B[0]['t']))
print(f'  twin rides whose tw rows differ: {len(firsts)} of {len(set(a_tw) & set(b_tw))}; the phase at the first differing row: '
      + ', '.join(f'{ph}' for ph in sorted({x[2] for x in firsts})))
for x in firsts[:5]:
    print(f'    s{x[0][0]} w{x[0][1]}: first differs at t {x[1]} (base phase {x[2]}, arm {x[3]}; rows from t {x[4]})')
fd = []
for k in keys:
    A, B = a_f.get(k, []), b_f.get(k, [])
    n = next((i for i in range(min(len(A), len(B))) if A[i] != B[i]), None)
    if n is not None:
        fd.append((k, B[n]['tS'], sorted(x for x in set(A[n]) | set(B[n]) if A[n].get(x) != B[n].get(x))[:6]))
print(f'  rides whose standing f rows differ: {len(fd)} of {len(keys)}; at the first row tS 0: {sum(1 for x in fd if x[1] == 0)}')
for x in fd[:5]:
    print(f'    {x[0]}: tS {x[1]} {x[2]}')
