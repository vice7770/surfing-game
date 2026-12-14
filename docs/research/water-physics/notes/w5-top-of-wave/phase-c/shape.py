"""W5 phase C: the shape line, like with like (../REGISTRATION.md §3.2), from the profile probe's sections per arm.

Usage: python3 -I shape.py <phase-b table-n96.json> <arm>=<dir with prof_s<seed>.jsonl> ... [t0 t1]
Per section through the board (offset 0), tS t0..t1 (default 2-6 s): the game's felt heights f at the section's points
(A1's measures: chords 0-1 and 1-2 m from the heights at their ends, the crest radius from a parabola through -1, 0, +1 m,
the steepest felt point 0-12 m ahead), and the reference for that section's own still depth d, H/d = fh/d (held at the
table's edges) and T 14 s (Big's peak period), crest at the game's crest, scaled by fh and sampled at the same points,
measured the same way (its point slopes by central differences on 0.25 m). Medians over unbroken faces (A1's split:
breaking b > 0.05 anywhere 0-12 m ahead), and over breaking ones beside.
"""
import json
import math
import os
import statistics as st
import sys

table = json.load(open(sys.argv[1]))
args = [a for a in sys.argv[2:] if '=' in a]
rest = [a for a in sys.argv[2:] if '=' not in a]
T0 = float(rest[0]) if rest else 2.0
T1 = float(rest[1]) if len(rest) > 1 else 6.0
DS, HDS = table['d'], table['hd']
cells = {(c['d'], c['hd']): c['F'] for c in table['cells'] if c['T'] == 14}


def F_at(d, hd, s):
    d = min(DS[-1], max(DS[0], d))
    hd = min(HDS[-1], max(HDS[0], hd))
    a = max(i for i in range(len(DS) - 1) if DS[i] <= d) if d < DS[-1] else len(DS) - 2
    b = max(i for i in range(len(HDS) - 1) if HDS[i] <= hd) if hd < HDS[-1] else len(HDS) - 2
    ta = (d - DS[a]) / (DS[a + 1] - DS[a])
    tb = (hd - HDS[b]) / (HDS[b + 1] - HDS[b])
    s = abs(s)
    k = min(95.999, s / 0.25)
    i = int(k)
    f = k - i

    def one(c):
        return c[i] * (1 - f) + c[i + 1] * f
    return ((one(cells[(DS[a], HDS[b])]) * (1 - tb) + one(cells[(DS[a], HDS[b + 1])]) * tb) * (1 - ta)
            + (one(cells[(DS[a + 1], HDS[b])]) * (1 - tb) + one(cells[(DS[a + 1], HDS[b + 1])]) * tb) * ta)


def deg(v):
    return math.degrees(math.atan(abs(v)))


def measure(s, f, g):
    i0 = s.index(0.0)
    ch = {k: deg((f[s.index(float(k[0]))] - f[s.index(float(k[1]))]) / (k[1] - k[0])) for k in ((0, 1), (1, 2))}
    k = f[s.index(-1.0)] - 2 * f[i0] + f[s.index(1.0)]
    face = [i for i in range(len(s)) if 0 <= s[i] <= 12]
    imax = max(face, key=lambda i: g[i])
    return {'c01': ch[(0, 1)], 'c12': ch[(1, 2)], 'R': -1 / k if k < 0 else float('inf'), 'smax': s[imax], 'gmax': g[imax]}


def sections(folder):
    out = []
    for name in sorted(os.listdir(folder)):
        if not (name.startswith('prof_s') and name.endswith('.jsonl')):
            continue
        for line in open(os.path.join(folder, name)):
            if not line.startswith('{"kind":"s"'):
                continue
            r = json.loads(line)
            if not (T0 <= r['tS'] <= T1):
                continue
            sec0 = r['secs']['0']
            sec, fh = sec0['sec'], sec0['fh']
            if not fh or fh <= 0:
                continue
            s = sec['s']
            i0 = s.index(0.0)
            d = sec['d'][i0]
            if not d or d <= 0:
                continue
            game = measure(s, sec['f'], [deg(v) for v in sec['g']])
            crest = sec['f'][i0]
            ref_f = [crest - fh * (1 - F_at(d, fh / d, x)) for x in s]
            ref_g = [deg(((1 - F_at(d, fh / d, x + 0.125)) - (1 - F_at(d, fh / d, abs(x - 0.125)))) * fh / 0.25) for x in s]
            ref = measure(s, ref_f, ref_g)
            brk = max(sec['b'][i] for i in range(len(s)) if 0 <= s[i] <= 12) > 0.05
            out.append({'game': game, 'ref': ref, 'brk': brk, 'hd': fh / d, 'd': d, 'ride': (name, r['ride'])})
    return out


def row(label, xs):
    if not xs:
        return f'| {label} | 0 | | | | | |'
    m = lambda side, key: st.median(x[side][key] for x in xs)
    return (f'| {label} | {len(xs)} ({len({x["ride"] for x in xs})} rides) | {m("game", "c01"):.1f} / {m("ref", "c01"):.1f} | '
            f'{m("game", "c12"):.1f} / {m("ref", "c12"):.1f} | {m("game", "R"):.2f} / {m("ref", "R"):.2f} | '
            f'{m("game", "gmax"):.1f} at {m("game", "smax"):.2f} / {m("ref", "gmax"):.1f} at {m("ref", "smax"):.2f} | '
            f'{st.median(x["hd"] for x in xs):.2f} |')


print(f'# W5 phase C shape line: sections through the board, tS {T0}-{T1} s; game / reference at the same points')
print('| arm, faces | sections | chord 0-1 m deg | chord 1-2 m deg | crest radius m | steepest deg at m | H/d |')
print('|---|---|---|---|---|---|---|')
for a in args:
    name, folder = a.split('=', 1)
    secs = sections(folder)
    print(row(f'{name}, not breaking', [x for x in secs if not x['brk']]))
    print(row(f'{name}, breaking', [x for x in secs if x['brk']]))
