"""3.8c's two checks on 3.9j b1/A0 rows (vb, dry legs): (1) paired Compress − tall rider roll moment M per 0.25 s window;
(2) median rail per 20 N·m bin of M, attached standing frames tS 1.0–2.5 at vW 8.5–10.5 m/s. Plus the Compress CoM height."""
import json, sys, statistics as st, collections
rides = collections.defaultdict(dict)
for f in sys.argv[1:]:
    seed = f.split('_s')[-1].split('.')[0]
    for l in open(f):
        d = json.loads(l)
        if d['kind'] not in ('f', 'o', 'w'): continue
        sc = d.get('script', '')
        if not (sc.endswith(':left') or sc.endswith(':right')): continue
        rides[(seed, d['wave'], sc)].setdefault(round(d['tS'] * 60), {})[d['kind']] = d
def med(x): return st.median(x) if x else float('nan')
wins = [(60 + 15 * i, 75 + 15 * i) for i in range(6)]   # tS 1.0-1.25 ... 2.25-2.5
perride = {}
for key, fr in rides.items():
    s = 1 if key[2].endswith('left') else -1
    row = {}
    for a, b in wins:
        ts = [t for t in range(a, b) if t in fr and 'o' in fr[t]]
        if b - 1 not in fr or 'o' not in fr.get(b - 1, {}): continue
        row[a] = (med([-s * fr[t]['o']['rRider'] for t in ts]), med([s * fr[t]['o']['rail'] for t in ts]))
    perride[key] = row
print('window tS | paired M: compress − none (N·m), median (n) | crouch − none | M none / compress | rail none / compress')
for a, b in wins:
    out = []
    for deep in ('compress', 'crouch'):
        d = []
        for (seed, wave, sc), row in perride.items():
            st_, side = sc.split(':')
            if st_ != deep or a not in row: continue
            tall = perride.get((seed, wave, 'none:' + side), {})
            if a in tall: d.append(row[a][0] - tall[a][0])
        out.append(f'{med(d):.1f} ({len(d)})')
    Mn = [r[a][0] for k, r in perride.items() if k[2].startswith('none') and a in r]
    Mc = [r[a][0] for k, r in perride.items() if k[2].startswith('compress') and a in r]
    Rn = [r[a][1] for k, r in perride.items() if k[2].startswith('none') and a in r]
    Rc = [r[a][1] for k, r in perride.items() if k[2].startswith('compress') and a in r]
    print(f'{a/60:.2f}-{b/60:.2f} | {out[0]} | {out[1]} | {med(Mn):.1f} / {med(Mc):.1f} | {med(Rn):.1f} / {med(Rc):.1f}')
print('\nbinned: median rail (deg, toward) per 20 N·m bin of M, tS 1.0-2.5, vW 8.5-10.5')
bins = collections.defaultdict(lambda: collections.defaultdict(list))
for (seed, wave, sc), fr in rides.items():
    s = 1 if sc.endswith('left') else -1; stc = sc.split(':')[0]
    for t in range(60, 151):
        if t not in fr or 'o' not in fr[t]: continue
        if not 8.5 <= fr[t]['f']['vW'] <= 10.5: continue
        M = -s * fr[t]['o']['rRider']; bins[stc][int(M // 20) * 20].append(s * fr[t]['o']['rail'])
for stc in ('none', 'compress', 'crouch', 'snap'):
    print(stc, ' '.join(f'[{k},{k+20}):{med(v):.1f}°(n{len(v)})' for k, v in sorted(bins[stc].items()) if -20 <= k <= 120))
print('\nCoM height cH (m) at tS 1.0 by stance:', {stc: round(med([fr[60]['w']['cH'] for (sd, wv, sc), fr in rides.items() if sc.startswith(stc + ':') and 60 in fr and 'w' in fr[60]]), 3) for stc in ('none', 'compress', 'crouch', 'snap')})
print('load lL (N) at tS 1.0 by stance:', {stc: round(med([fr[60]['w']['lL'] for (sd, wv, sc), fr in rides.items() if sc.startswith(stc + ':') and 60 in fr and 'w' in fr[60]]), 1) for stc in ('none', 'compress', 'crouch', 'snap')})
