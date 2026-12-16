"""backread.py <root> <seas> <label=arm>...: at the turn at the top (mode 4's first tick = the order, the stick's change of sides, and R1's press), how fast the weight really gets to the back foot, the rail changes sides, the nose and the surfer's way turn, and the fins let go (BACKROW's six numbers).
Columns are medians at 0, 0.1, 0.2, 0.3, 0.4, 0.6, 0.8, 1.0 s after the order, over the rides still up then."""
import json, re, statistics as st, sys
root, seas = sys.argv[1], sys.argv[2].split(',')
med = lambda a, n=0: (round(st.median(a), n) if n else int(round(st.median(a)))) if a else '-'
T = (0, 6, 12, 18, 24, 36, 48, 60)
for arg in sys.argv[3:]:
    lab, arm = arg.split('='); R = {}
    for s in seas:
        try: f = open(f'{root}/{arm}/V/big_s{s}.jsonl')
        except FileNotFoundError: continue
        for l in f:
            d = json.loads(l)
            if d.get('kind') == 'ride' and 'cm' in d and 'bk' in d:
                m = re.search(r'([LR])(c.*)$', d['script']); R.setdefault(m.group(2), []).append((1 if m.group(1) == 'L' else -1, d))
    print(lab)
    for k in sorted(R, key=lambda k: (len(k), k)):
        rows = {n: [[] for _ in T] for n in ('weight on the back foot', 'lean toward the wave', 'rail toward the wave', 'nose turned', 'way turned', 'nose against way', 'centre fin', 'speed', 'bar', 'nose up')}
        n4 = 0; revb, revr, w80 = [], [], []
        for o, d in R[k]:
            cm = [c % 10 if c >= 0 else -1 for c in d['cm']]
            if 4 not in cm: continue
            a = cm.index(4); n4 += 1; bk = d['bk']; e = len(cm)
            h0, c0 = o * d['h'][a], o * bk[a][3]
            for j, t in enumerate(T):
                i = a + t
                if i >= e: continue
                rows['weight on the back foot'][j].append(bk[i][0]); rows['lean toward the wave'][j].append(o * -d['b'][i] if False else o * d['b'][i]); rows['rail toward the wave'][j].append(o * d['r'][i])
                rows['nose turned'][j].append(h0 - o * d['h'][i]); rows['way turned'][j].append((c0 - o * bk[i][3] + 180) % 360 - 180); rows['nose against way'][j].append(abs(bk[i][2])); rows['centre fin'][j].append(abs(bk[i][1])); rows['speed'][j].append(d['v'][i]); rows['bar'][j].append(d['q'][i]); rows['nose up'][j].append(bk[i][5])
            sb = 1 if o * d['b'][a] > 0 else -1
            x = next((i - a for i in range(a, min(e, a + 120)) if o * d['b'][i] * sb < 0), None); revb += [x / 60] if x is not None else []
            sr = 1 if o * d['r'][a] > 0 else -1
            x = next((i - a for i in range(a, min(e, a + 120)) if o * d['r'][i] * sr < 0), None); revr += [x / 60] if x is not None else []
            x = next((i - a for i in range(a, min(e, a + 90)) if bk[i][0] >= 0.8), None); w80 += [x / 60] if x is not None else []
        print(f"  {k}: {n4} rides at the top; the lean crosses upright after {med(revb, 2)} s ({len(revb)}), the board flat after {med(revr, 2)} s ({len(revr)}); 80 % on the back foot after {med(w80, 2)} s ({len(w80)})")
        for n, q in rows.items(): print(f"    {n:24s} " + '  '.join(f"{med(z, 2 if n in ('weight on the back foot', 'bar') else 1 if n == 'speed' else 0)!s:>5}" for z in q))
