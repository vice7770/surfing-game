"""3.9c C3, read further (descriptive, added after C3 showed DH differs before the stand): the board's speed through the
water while he paddles and pops, A0 against an arm, on the same wave and script, at fixed times since placed; and the
take-off's times (sx).

usage: [GROUP=big] [SEEDS=1,2,3] [SCRIPT=compress:straight] python3 -I paddle.py <A0 dir> <arm dir>
"""
import json
import os
import statistics as st
import sys

GROUP = os.environ.get('GROUP', 'big')
SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
SCRIPT = os.environ.get('SCRIPT', 'compress:straight')


def load(d):
    s, sx = {}, {}
    for seed in SEEDS:
        p = f'{d}/{GROUP}_s{seed}.jsonl'
        if not os.path.exists(p):
            continue
        for line in open(p):
            if line.startswith('{"kind":"s"') and f'"script":"{SCRIPT}"' in line:
                r = json.loads(line)
                s.setdefault((seed, r['wave']), {})[round(r['t'] * 60)] = r
            elif line.startswith('{"kind":"sx"') and f'"script":"{SCRIPT}"' in line:
                r = json.loads(line)
                sx[(seed, r['wave'])] = r
    return s, sx


a, ax = load(sys.argv[1])
b, bx = load(sys.argv[2])
print(f'{sys.argv[2]} against {sys.argv[1]} ({GROUP}, seeds {SEEDS}, {SCRIPT})')
print('| wave | A0 cue / stand | arm cue / stand | vW at A0\'s cue - 0.5, cue, pop + 0.6 (A0 -> arm) | phase at A0\'s cue (A0 / arm) |')
print('| --- | --- | --- | --- | --- |')
d_all = {0: [], 1: [], 2: []}
for k in sorted(set(ax) & set(bx)):
    c = ax[k].get('cue')
    if c is None:
        continue
    cells = []
    for i, t in enumerate((c - 0.5, c, c + 0.6)):
        n = round(t * 60)
        ra, rb = a.get(k, {}).get(n), b.get(k, {}).get(n)
        if ra and rb:
            cells.append(f'{ra["vW"]:.2f} -> {rb["vW"]:.2f}')
            d_all[i].append(rb['vW'] - ra['vW'])
        else:
            cells.append('-')
    n = round(c * 60)
    pa, pb = (a.get(k, {}).get(n) or {}).get('ph'), (b.get(k, {}).get(n) or {}).get('ph')
    print(f'| s{k[0]} w{k[1]} | {c} / {ax[k].get("stand")} | {bx[k].get("cue")} / {bx[k].get("stand")} | ' + '; '.join(cells) + f' | {pa} / {pb} |')
for i, name in enumerate(('cue - 0.5', 'cue', 'cue + 0.6')):
    xs = d_all[i]
    if xs:
        print(f'arm - A0 vW at A0\'s {name}: median {st.median(xs):+.3f} m/s (n {len(xs)}, lower on {sum(x < -1e-9 for x in xs)})')
