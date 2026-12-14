"""W5 phase A3's reference [C]: chord slopes of the advisor's stream-function waves, from their printed face fractions.

Usage: python3 -I a3_reference.py
Input: the face fraction (height over the trough as a share of H) at 1 and 2 m ahead of the crest, as the advisor's
`probe/streamfn.mjs` printed them (`out/streamfn-conv.txt` at N 128; answer.md §2 for d 3.12 and 3.1 m), rounded to 0.01.
Chord over a bin = atan(H x (fraction drop) / bin length). The rounding moves a 0-1 m chord by up to about 0.3 deg.
"""
import math

WAVES = [  # H/d, d m, H m, T s, face fraction at 1 m and 2 m, source
    (0.63, 3.4, 2.14, 14, 0.93, 0.78, 'streamfn-conv.txt N 128'),
    (0.69, 3.2, 2.20, 14, 0.90, 0.71, 'streamfn-conv.txt N 128'),
    (0.70, 3.12, 2.18, 14, 0.88, 0.70, 'answer.md section 2'),
    (0.72, 3.0, 2.15, 14, 0.86, 0.66, 'streamfn-conv.txt N 128'),
    (0.73, 3.1, 2.25, 14, 0.86, 0.66, 'answer.md section 2'),
]
print('| H/d | d m | H m | chord 0-1 m | chord 1-2 m | chord 0-2 m (A3) | source |')
print('|---|---|---|---|---|---|---|')
for hd, d, H, T, f1, f2, src in WAVES:
    c = lambda drop, L: math.degrees(math.atan(H * drop / L))
    print(f'| {hd:.2f} | {d} | {H} | {c(1 - f1, 1):.1f} | {c(f1 - f2, 1):.1f} | {c(1 - f2, 2):.1f} | {src} |')
