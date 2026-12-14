"""W5 phase B: gather the stream-function cells into the table, apply the hold, check convergence and the profile's collapse.

Usage: python3 -I gather.py  (reads out/n96, out/n96s48, out/n128; writes out/table-n96.json and prints the checks).
The hold (the brief): where a cell has no converged wave, the (d, T) column holds its highest converged H/d's profile.
"""
import json, glob, math, os, re
HD = [0.45, 0.50, 0.55, 0.60, 0.65, 0.70, 0.75]
DS = [2, 2.5, 3, 3.5, 4, 4.5]
TS = [10, 12, 14, 16]

def load(path):
    rec = None
    for line in open(path):
        if line.startswith('JSON '):
            rec = json.loads(line[5:])
    return rec if rec and rec.get('ok') and all(math.isfinite(v) for v in rec['F']) else None

def cell(d, hd, T):
    name = f'd{d:g}_hd{hd:.2f}_T{T}.txt'
    for folder in ('out/n96', 'out/n96s48'):
        p = os.path.join(folder, name)
        if os.path.exists(p):
            r = load(p)
            if r:
                return r
    return None

table, held = {}, []
for d in DS:
    for T in TS:
        last = None
        for hd in HD:
            r = cell(d, hd, T)
            if r:
                last = (hd, r)
                table[(d, hd, T)] = dict(r, held=None)
            else:
                if last is None:
                    raise SystemExit(f'no converged cell at all below d {d} H/d {hd} T {T}')
                table[(d, hd, T)] = dict(last[1], held=last[0])
                held.append((d, hd, T, last[0]))

print(f'cells {len(table)}, converged {len(table) - len(held)}, held {len(held)}:')
for d, hd, T, h in held:
    print(f'  d {d:g} H/d {hd:.2f} T {T}: held at H/d {h:.2f}')

# Convergence: N 96 against N 128 at the same (d, H, T).
print('\nconvergence, N 96 against N 128 (F = (eta - trough)/H; chords 0-1/1-2/2-4/4-6/0-2 deg; radius m; steepest deg @ m):')
for p in sorted(glob.glob('out/n128/*.txt')):
    m = re.match(r'd([\d.]+)_H([\d.]+)_T(\d+)', os.path.basename(p))
    d, H, T = float(m.group(1)), float(m.group(2)), int(m.group(3))
    hd = round(H / d, 2)
    hi = load(p)
    lo = cell(d, hd, T)
    tag = f'd {d:g} H/d {hd:.2f} T {T}'
    if not hi:
        print(f'  {tag}: N 128 did not converge' + ('' if lo else '; N 96 neither'))
        continue
    if not lo:
        print(f'  {tag}: N 96 did not converge')
        continue
    dF = max(abs(a - b) for a, b in zip(hi['F'][:49], lo['F'][:49]))
    dc = max(abs(a - b) for a, b in zip(hi['chords'], lo['chords']))
    print(f'  {tag}: max |dF| 0-12 m {dF:.5f}; max chord diff {dc:.3f} deg; radius {lo["radius"]:.3f}/{hi["radius"]:.3f}; '
          f'steepest {lo["steepest"]:.2f}@{lo["steepestAt"]:.2f} / {hi["steepest"]:.2f}@{hi["steepestAt"]:.2f}')

# The collapse: does F at s/d depend on d and T at fixed H/d? (s ahead in units of d, F interpolated.)
def F_at(r, s):
    k = s / 0.25
    i = int(k)
    if i >= len(r['F']) - 1:
        return r['F'][-1]
    t = k - i
    return r['F'][i] * (1 - t) + r['F'][i + 1] * t

print('\ncollapse: spread of F across d and T at fixed H/d, by s/d (converged cells only):')
for hd in HD:
    rows = [table[(d, hd, T)] for d in DS for T in TS if table[(d, hd, T)]['held'] is None]
    spread = []
    for sd in (0.25, 0.5, 1, 1.5, 2):
        vals = [F_at(r, sd * r['d']) for r in rows if sd * r['d'] <= 24]
        spread.append(f'{sd}:{min(vals):.3f}-{max(vals):.3f}')
    print(f'  H/d {hd:.2f} (n {len(rows)}): ' + '  '.join(spread))

print('\nchords 0-1/1-2 m, crest radius, steepest @ m, by H/d at T 14 (d 2 / 3 / 4):')
for hd in HD:
    parts = []
    for d in (2, 3, 4):
        r = table[(d, hd, 14)]
        parts.append(f'd {d}: {r["chords"][0]:.1f}/{r["chords"][1]:.1f} R {r["radius"]:.2f} {r["steepest"]:.1f}@{r["steepestAt"]:.2f}' + (f' (held {r["held"]:.2f})' if r['held'] else ''))
    print(f'  H/d {hd:.2f}: ' + ';  '.join(parts))

out = {'note': 'W5 phase B: stream-function (Rienecker-Fenton) front profiles, N 96, 24 continuation steps; F(s) = (eta - trough)/(crest - trough) at s = 0..24 m ahead of the crest every 0.25 m (symmetric behind); held = the H/d whose profile a cell holds where it has none.',
       'hd': HD, 'd': DS, 'T': TS, 'cells': [dict(d=d, hd=hd, T=T, held=table[(d, hd, T)]['held'], L=table[(d, hd, T)]['L'], radius=table[(d, hd, T)]['radius'],
            steepest=table[(d, hd, T)]['steepest'], steepestAt=table[(d, hd, T)]['steepestAt'], chords=table[(d, hd, T)]['chords'], F=table[(d, hd, T)]['F'])
            for d in DS for hd in HD for T in TS]}
json.dump(out, open('out/table-n96.json', 'w'), separators=(',', ':'))
print('\nwrote out/table-n96.json')
