"""W5 phase A1: the profile table, from the profile probe's sections (read only; the advisor's `probe/analyze.py`
measures, per seed and per offset along the crest).

Usage: python3 -I a1_profile.py <dir with prof_s<seed>.jsonl> [t0 t1]
Input: one line per board sample (every 0.1 s of a standing ride; hisway:climb and climb1 on 3.9w's `on` rows). Each
carries sections along the board's wave-frame direction through the crest found by the wave frame's own search, at
along-crest offsets 0 (through the board), +-6 and +-12 m; s is metres ahead of that crest (+ toward the beach).
Per section:
  slope bins   the mean felt slope (atan |grad|, PhysicalSurfWater) over the 0.25 m points in each bin;
  steepest     the steepest felt point 0-12 m ahead, and where;
  crest radius -1/curvature of a parabola through the felt surface at -1, 0, +1 m (raw: the solver's bilinear surface at
               -1.5, 0, +1.5 m);
  H, d, H/d    the frame's face height (crest to trough ahead) and the still depth at the crest's cell;
  breaking     the face is breaking when any cell 0-12 m ahead has breaking strength b > 0.05.
Tables give medians over sections (slope bins also the quartiles). Window: tS (seconds since the stand) t0..t1.
"""
import json
import math
import os
import statistics as st
import sys

OUT = sys.argv[1]
T0 = float(sys.argv[2]) if len(sys.argv) > 2 else 2.0
T1 = float(sys.argv[3]) if len(sys.argv) > 3 else 6.0
BINS = [(-1, 0), (0, 1), (1, 2), (2, 4), (4, 6), (6, 9), (9, 14)]
OFFS = ['0', '-6', '6', '-12', '12']


def deg(v):
    return math.degrees(math.atan(abs(v)))


def q(xs, p):
    xs = sorted(xs)
    return xs[min(len(xs) - 1, max(0, int(round(p * (len(xs) - 1)))))] if xs else float('nan')


rows = []
for name in sorted(os.listdir(OUT)):
    if not (name.startswith('prof_s') and name.endswith('.jsonl')):
        continue
    seed = int(name[6:-6])
    for line in open(os.path.join(OUT, name)):
        if line.startswith('{"kind":"s"'):
            r = json.loads(line)
            r['seed'] = seed
            rows.append(r)
print(f'# W5 A1: {len(rows)} samples, seeds {sorted({r["seed"] for r in rows})}; window tS {T0}-{T1} s')
da = [abs(r['me']['aoc'] - r['row']['aoc']) for r in rows if r['row']['aoc'] is not None and r['me']['aoc'] is not None]
print(f'# reconstruction against the rows: |aoc| p50 {q(da, .5):.3f} p90 {q(da, .9):.3f} m (n {len(da)})')
sl_err = []
for r in rows:
    sec = r['secs']['0']['sec']
    s = sec['s']
    a = r['me']['aoc']
    if a is None or not (-8 <= a <= 16) or r['row']['sl'] is None:
        continue
    j = min(range(len(s)), key=lambda i: abs(s[i] - a))
    sl_err.append(deg(math.hypot(*r['row']['sl'])) - deg(sec['g'][j]))
print(f'# board slope (row) minus section slope under it: p10 {q(sl_err, .1):+.2f} p50 {q(sl_err, .5):+.2f} p90 {q(sl_err, .9):+.2f} deg (n {len(sl_err)})')


def per_section(sec, fh):
    s = sec['s']
    i0 = s.index(0.0)
    g = [deg(v) for v in sec['g']]
    out = {}
    for lo, hi in BINS:
        idx = [i for i in range(len(s)) if lo <= s[i] < hi]
        out[(lo, hi)] = st.mean(g[i] for i in idx)
    face = [i for i in range(len(s)) if 0 <= s[i] <= 12]
    imax = max(face, key=lambda i: g[i])
    f, raw = sec['f'], sec['raw']
    kf = (f[s.index(-1.0)] - 2 * f[i0] + f[s.index(1.0)]) / 1.0
    kr = (raw[s.index(-1.5)] - 2 * raw[i0] + raw[s.index(1.5)]) / 2.25
    # Chord bins: the mean slope over each bin from the heights at its ends (no point-sampling bias; the reference's
    # bins are midpoint means every 0.05 m, which agree with chords to a few tenths of a degree).
    ch = {}
    for lo, hi in ((0, 1), (1, 2), (2, 4), (4, 6), (0, 2)):
        ch[(lo, hi)] = math.degrees(math.atan(abs(f[s.index(float(lo))] - f[s.index(float(hi))]) / (hi - lo)))
    return out, {'ch': ch, 'smax': s[imax], 'gmax': g[imax], 'Rf': -1 / kf if kf < 0 else float('inf'),
                 'Rr': -1 / kr if kr < 0 else float('inf'), 'd': sec['d'][i0], 'eta': f[i0], 'fh': fh,
                 'brk': max(sec['b'][i] for i in face) > 0.05}


def table_rows(label, secs):
    if not secs:
        return f'| {label} | 0 |' + ' |' * 13
    m = [x for _, x in secs]
    med = lambda k: st.median(x[k] for x in m)
    bins = ' | '.join(f'{st.median(b[k] for b, _ in secs):.1f}' for k in BINS)
    return (f'| {label} | {len(secs)} | {bins} | {med("gmax"):.1f} at {med("smax"):.2f} | {med("Rf"):.1f} ({med("Rr"):.1f}) | '
            f'{med("d"):.2f} | {med("fh"):.2f} | {st.median(x["fh"] / x["d"] for x in m):.2f} | {sum(x["brk"] for x in m) / len(m):.2f} |')


HEAD = ('| sections | n | -1-0 | 0-1 | 1-2 | 2-4 | 4-6 | 6-9 | 9-14 | steepest deg at m | crest radius m (raw) | d m | H m | H/d | breaking |\n'
        '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')

win = [r for r in rows if T0 <= r['tS'] <= T1]
cache = {}


def sections(sel, key):
    out = []
    for r in sel:
        k = (r['seed'], r['ride'], r['tS'], key)
        if k not in cache:
            cache[k] = per_section(r['secs'][key]['sec'], r['secs'][key]['fh'])
        out.append(cache[k])
    return out


print(f'\n## Through the board (offset 0), by seed; median felt slope (deg) by metres ahead of the crest')
print(HEAD)
for seed in sorted({r['seed'] for r in win}):
    sel = [r for r in win if r['seed'] == seed]
    print(table_rows(f'seed {seed} ({len({r["ride"] for r in sel})} rides)', sections(sel, '0')))
print(table_rows(f'all seeds ({len({(r["seed"], r["ride"]) for r in win})} rides)', sections(win, '0')))

print(f'\n## By offset along the crest, all seeds')
print(HEAD)
for key in OFFS:
    print(table_rows(f'offset {key} m', sections(win, key)))
allsec = [x for key in OFFS for x in sections(win, key)]
print(table_rows('all offsets', allsec))

print(f'\n## Breaking against unbroken faces, all offsets, all seeds')
print(HEAD)
print(table_rows('face breaking (b > 0.05 within 12 m)', [x for x in allsec if x[1]['brk']]))
print(table_rows('face not breaking', [x for x in allsec if not x[1]['brk']]))

print(f'\n## Chord bins (atan of the height drop over the bin), median, by seed and offset 0; all offsets pooled')
print('| sections | n | chord 0-1 | chord 1-2 | chord 2-4 | chord 4-6 | chord 0-2 | point bins 0-1 / 1-2 (as above) |')
print('|---|---|---|---|---|---|---|---|')
def chord_row(label, secs):
    m = [x for _, x in secs]
    cs = ' | '.join(f'{st.median(x["ch"][k] for x in m):.1f}' for k in ((0, 1), (1, 2), (2, 4), (4, 6), (0, 2)))
    return f'| {label} | {len(secs)} | {cs} | {st.median(b[(0, 1)] for b, _ in secs):.1f} / {st.median(b[(1, 2)] for b, _ in secs):.1f} |'
for seed in sorted({r['seed'] for r in win}):
    print(chord_row(f'seed {seed}', sections([r for r in win if r['seed'] == seed], '0')))
print(chord_row('all seeds, offset 0', sections(win, '0')))
print(chord_row('all offsets', allsec))
print(chord_row('all offsets, breaking', [x for x in allsec if x[1]['brk']]))
print(chord_row('all offsets, not breaking', [x for x in allsec if not x[1]['brk']]))
for lo, hi in ((0.6, 0.7), (0.7, 0.75), (0.75, 0.8), (0.8, 0.9)):
    print(chord_row(f'all offsets, H/d {lo:.2f}-{hi:.2f}', [x for x in allsec if lo <= x[1]['fh'] / x[1]['d'] < hi]))

print(f'\n## Through the board, slope quartiles (p25/p50/p75), all seeds')
secs0 = sections(win, '0')
for lo, hi in BINS:
    v = [b[(lo, hi)] for b, _ in secs0]
    print(f'   {lo:>3}-{hi:<3} m: {q(v, .25):5.1f} {q(v, .5):5.1f} {q(v, .75):5.1f}')
print(f'   crest radius felt p25/p50/p75: {q([m["Rf"] for _, m in secs0], .25):.1f} {q([m["Rf"] for _, m in secs0], .5):.1f} {q([m["Rf"] for _, m in secs0], .75):.1f} m')
print(f'   H/d p25/p50/p75: {q([m["fh"] / m["d"] for _, m in secs0], .25):.2f} {q([m["fh"] / m["d"] for _, m in secs0], .5):.2f} {q([m["fh"] / m["d"] for _, m in secs0], .75):.2f}')
