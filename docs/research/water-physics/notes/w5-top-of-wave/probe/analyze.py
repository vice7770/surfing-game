"""W5: the measured cross-sections (profile-probe output), read-only. Bins by metres ahead of the crest, medians and
quartiles, for the riding window and for breaking vs unbroken sections; the reconstruction check against the rows."""
import json, math, os, statistics as st, sys
OUT = sys.argv[1]
T0, T1 = float(sys.argv[2]) if len(sys.argv) > 2 else 2.0, float(sys.argv[3]) if len(sys.argv) > 3 else 6.0
BINS = [(-1, 0), (0, 1), (1, 2), (2, 4), (4, 6), (6, 9), (9, 14)]
deg = lambda v: math.degrees(math.atan(abs(v)))
q = lambda xs, p: sorted(xs)[min(len(xs) - 1, max(0, int(round(p * (len(xs) - 1)))))] if xs else float('nan')
rows = []
for name in sorted(os.listdir(OUT)):
    if not (name.startswith('prof_s') and name.endswith('.jsonl')): continue
    seed = int(name[6:-6])
    for line in open(os.path.join(OUT, name)):
        if line.startswith('{"kind":"s"'):
            r = json.loads(line); r['seed'] = seed; rows.append(r)
print(f'{len(rows)} samples, seeds {sorted({r["seed"] for r in rows})}')
# 1. Reconstruction check: my frame vs the row's frame; the board's own slope vs the section's at the board.
da = [abs(r['me']['aoc'] - r['row']['aoc']) for r in rows if r['row']['aoc'] is not None and r['me']['aoc'] is not None]
dff = [abs(r['me']['ff'] - r['row']['ff']) for r in rows if r['row']['ff'] is not None and r['me']['ff'] is not None]
dfh = [abs(r['me']['fh'] - r['row']['fh']) for r in rows if r['row']['fh'] is not None and r['me']['fh'] is not None]
print(f'reconstruction |aoc| p50 {q(da,.5):.3f} p90 {q(da,.9):.3f} m; |ff| p50 {q(dff,.5):.4f} p90 {q(dff,.9):.4f}; |fh| p50 {q(dfh,.5):.4f} p90 {q(dfh,.9):.4f} m')
sl_err = []
for r in rows:
    sec = r['secs']['0']['sec']; s = sec['s']; a = r['me']['aoc']
    if a is None or not (-8 <= a <= 16): continue
    j = min(range(len(s)), key=lambda i: abs(s[i] - a))
    if r['row']['sl'] is None: continue
    sl_err.append(deg(math.hypot(*r['row']['sl'])) - deg(sec['g'][j]))
print(f'board slope (row) minus section slope at the board: p10 {q(sl_err,.1):+.2f} p50 {q(sl_err,.5):+.2f} p90 {q(sl_err,.9):+.2f} deg (n {len(sl_err)})')

def per_section(sec):
    s = sec['s']; i0 = s.index(0.0)
    g = [deg(v) for v in sec['g']]
    out = {}
    for lo, hi in BINS:
        idx = [i for i in range(len(s)) if lo <= s[i] < hi]
        out[(lo, hi)] = {'g': st.mean(g[i] for i in idx),
                         'raw': st.mean(deg((sec['raw'][min(i + 1, len(s) - 1)] - sec['raw'][max(i - 1, 0)]) / (s[min(i + 1, len(s) - 1)] - s[max(i - 1, 0)])) for i in idx),
                         'b': st.mean(sec['b'][i] for i in idx), 'bpos': sum(sec['b'][i] > 0 for i in idx) / len(idx),
                         'nu': st.mean(sec['nu'][i] for i in idx), 'mask0': sum(sec['m'][i] == 0 for i in idx) / len(idx),
                         'rl': st.mean(sec['rl'][i] for i in idx)}
    face = [i for i in range(len(s)) if 0 <= s[i] <= 12]
    imax = max(face, key=lambda i: g[i])
    # Crest curvature: parabola through the felt surface at -1, 0, +1 m, and through the raw (bilinear) at -1.5, 0, +1.5 m.
    f = sec['f']; raw = sec['raw']
    jm, jp = s.index(-1.0), s.index(1.0)
    kf = (f[jm] - 2 * f[i0] + f[jp]) / 1.0
    jm2, jp2 = s.index(-1.5), s.index(1.5)
    kr = (raw[jm2] - 2 * raw[i0] + raw[jp2]) / 2.25
    return out, {'smax': s[imax], 'gmax': g[imax], 'Rf': -1 / kf if kf < 0 else float('inf'), 'Rr': -1 / kr if kr < 0 else float('inf'),
                 'd': sec['d'][i0], 'eta': f[i0], 'bmaxface': max(sec['b'][i] for i in face), 'mask_crest': sec['m'][i0]}

def table(sel, label, key='0'):
    secs = []
    for r in sel:
        sec = r['secs'][key]['sec']
        bins, meta = per_section(sec)
        meta['fh'] = r['secs'][key]['fh']; secs.append((bins, meta))
    if not secs: print(label, 'none'); return
    print(f'\n{label}: {len(secs)} sections')
    print(f'{"m ahead":>8} {"felt slope p25/p50/p75":>24} {"raw":>6} {"b>0":>5} {"b":>6} {"nu m2/s":>8} {"non-disp":>8} {"lens m":>7}')
    for lo, hi in BINS:
        g = [b[(lo, hi)]['g'] for b, _ in secs]
        print(f'{lo:>3}-{hi:<4} {q(g,.25):7.1f} {q(g,.5):7.1f} {q(g,.75):7.1f}   {st.median(b[(lo,hi)]["raw"] for b,_ in secs):5.1f} {st.mean(b[(lo,hi)]["bpos"] for b,_ in secs):5.2f} {st.mean(b[(lo,hi)]["b"] for b,_ in secs):6.3f} {st.mean(b[(lo,hi)]["nu"] for b,_ in secs):8.3f} {st.mean(b[(lo,hi)]["mask0"] for b,_ in secs):8.2f} {st.mean(b[(lo,hi)]["rl"] for b,_ in secs):7.4f}')
    m = [x for _, x in secs]
    med = lambda k: st.median(x[k] for x in m)
    print(f'  steepest {med("gmax"):.1f} deg at {med("smax"):.2f} m ahead (p25-p75 {q([x["smax"] for x in m],.25):.2f}-{q([x["smax"] for x in m],.75):.2f}); crest radius felt {med("Rf"):.1f} m, raw {med("Rr"):.1f} m;'
          f' still depth at crest {med("d"):.2f} m, crest {med("eta"):.2f} m over still, eta/d {st.median(x["eta"]/x["d"] for x in m):.2f}, H {med("fh"):.2f} m, H/d {st.median(x["fh"]/x["d"] for x in m):.2f}, crest/H {st.median(x["eta"]/x["fh"] for x in m):.2f};'
          f' crest non-dispersive {sum(x["mask_crest"]==0 for x in m)/len(m):.2f}; face breaking (b>0.05 within 12 m) {sum(x["bmaxface"]>0.05 for x in m)/len(m):.2f}')
    return secs

win = [r for r in rows if T0 <= r['tS'] <= T1]
table(win, f'Through the board, {T0}-{T1} s after the stand')
table([r for r in rows if 0.5 <= r['tS'] <= 8], 'Through the board, 0.5-8 s after the stand')
# Along the crest: breaking face vs unbroken, pooling every offset.
for key in ['0', '-6', '6', '-12', '12']:
    pass
pool_b, pool_u = [], []
for r in win:
    for key in ['0', '-6', '6', '-12', '12']:
        sec = r['secs'][key]['sec']; s = sec['s']
        bmax = max(sec['b'][i] for i in range(len(s)) if 0 <= s[i] <= 12)
        (pool_b if bmax > 0.05 else pool_u).append({'secs': {'0': r['secs'][key]}, 'tS': r['tS']})
table(pool_b, f'All offsets (0, +-6, +-12 m along the crest), {T0}-{T1} s: sections whose face is breaking (b > 0.05)')
table(pool_u, f'All offsets, {T0}-{T1} s: sections not breaking')
