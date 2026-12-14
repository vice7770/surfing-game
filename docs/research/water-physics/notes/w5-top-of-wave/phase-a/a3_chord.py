"""W5 phase A3: a wave-only measure of the top, the steepest 2 m chord 0-2 m ahead of the crest in the board's column
(read only; the profile probe's `col` field).

Usage: python3 -I a3_chord.py <dir with prof_s<seed>.jsonl> [t0 t1]
Input: at each board sample (every 0.1 s of a standing ride), nine lines along the board's wave-frame direction at
along-crest offsets -4..+4 m (1 m apart) from the board's crest point; on each, the crest found by the wave frame's own
search and the felt height from that crest to 4 m ahead every 0.25 m. It does not depend on where the board is on the
face, only on which stretch of crest it rides.
Per line:
  chord02   atan((h(0) - h(2 m)) / 2 m): the chord from the crest to 2 m ahead, the A3 measure;
  chord1    the steepest 1 m chord inside 0-2 m (starts 0, 0.25, ..., 1 m);
  chord2x   the steepest 2 m chord starting inside 0-2 m (it reaches up to 4 m ahead), for context.
Per sample: the column's steepest (max over the nine lines) and its median. H/d: the line's face height over the still
depth at its crest cell. Tables give p25/p50/p75 over samples, by seed and pooled, and by H/d.
"""
import json
import math
import os
import statistics as st
import sys

OUT = sys.argv[1]
T0 = float(sys.argv[2]) if len(sys.argv) > 2 else 2.0
T1 = float(sys.argv[3]) if len(sys.argv) > 3 else 6.0


def q(xs, p):
    xs = sorted(xs)
    return xs[min(len(xs) - 1, max(0, int(round(p * (len(xs) - 1)))))] if xs else float('nan')


def chord(h, a, b):
    return math.degrees(math.atan((h[a] - h[b]) / ((b - a) * 0.25)))


rows = []
for name in sorted(os.listdir(OUT)):
    if not (name.startswith('prof_s') and name.endswith('.jsonl')):
        continue
    seed = int(name[6:-6])
    for line in open(os.path.join(OUT, name)):
        if line.startswith('{"kind":"s"'):
            r = json.loads(line)
            if 'col' not in r or not (T0 <= r['tS'] <= T1):
                continue
            lines = []
            for off, c in r['col'].items():
                h = c['h']
                if any(v is None for v in h):
                    continue
                lines.append({'off': int(off), 'c02': chord(h, 0, 8), 'c1': max(chord(h, a, a + 4) for a in range(0, 5)),
                              'c2x': max(chord(h, a, a + 8) for a in range(0, 9)), 'hd': c['fh'] / c['d'] if c['d'] else float('nan')})
            if not lines:
                continue
            rows.append({'seed': seed, 'ride': r['ride'], 'tS': r['tS'], 'aoc': r['me']['aoc'],
                         'max02': max(x['c02'] for x in lines), 'med02': st.median(x['c02'] for x in lines),
                         'at0': next((x['c02'] for x in lines if x['off'] == 0), float('nan')),
                         'max1': max(x['c1'] for x in lines), 'max2x': max(x['c2x'] for x in lines),
                         'hd': st.median(x['hd'] for x in lines)})

print(f'# W5 A3: {len(rows)} samples, seeds {sorted({r["seed"] for r in rows})}; window tS {T0}-{T1} s; column -4..+4 m along the crest')
HEAD = ('| samples | n | rides | 0-2 m chord, steepest in the column p25/p50/p75 | column median p50 | through the board p50 | '
        'steepest 1 m chord in 0-2 m p50 | steepest 2 m chord starting in 0-2 m p50 | H/d p50 |\n|---|---|---|---|---|---|---|---|---|')


def line(label, sel):
    if not sel:
        return f'| {label} | 0 |'
    v = [r['max02'] for r in sel]
    return (f'| {label} | {len(sel)} | {len({(r["seed"], r["ride"]) for r in sel})} | {q(v, .25):.1f} / {q(v, .5):.1f} / {q(v, .75):.1f} | '
            f'{st.median(r["med02"] for r in sel):.1f} | {st.median(r["at0"] for r in sel):.1f} | {st.median(r["max1"] for r in sel):.1f} | '
            f'{st.median(r["max2x"] for r in sel):.1f} | {st.median(r["hd"] for r in sel):.2f} |')


print('\n## By seed (degrees)')
print(HEAD)
for seed in sorted({r['seed'] for r in rows}):
    print(line(f'seed {seed}', [r for r in rows if r['seed'] == seed]))
print(line('all seeds', rows))
print('\n## By H/d of the column (degrees)')
print(HEAD)
for lo, hi in ((0, 0.6), (0.6, 0.7), (0.7, 0.75), (0.75, 0.8), (0.8, 0.9), (0.9, 9)):
    print(line(f'H/d {lo:.2f}-{hi:.2f}', [r for r in rows if lo <= r['hd'] < hi]))
print('\n## By where the board is (metres ahead of the crest; the measure itself does not move with the board)')
print(HEAD)
for lo, hi in ((-99, 0), (0, 2), (2, 4), (4, 6), (6, 9), (9, 99)):
    print(line(f'board {lo}-{hi} m', [r for r in rows if r['aoc'] is not None and lo <= r['aoc'] < hi]))
