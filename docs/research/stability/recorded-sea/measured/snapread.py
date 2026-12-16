"""snapread.py <root> <seas> <label=arm>...: clip 49's Snap, drive by drive: rides, how many reach the turn at the top (drive mode 4), the nose and the speed then, how many come down to 45 deg on the first side (mode 6),
how long that takes, the quickest turning over any 0.1 s and 0.25 s, the nose's way overall, and who is still up 1, 2 and 4 s after the nose is down, with the speed."""
import json, re, statistics as st, sys
root, seas = sys.argv[1], sys.argv[2].split(',')
med = lambda a, n=1: round(st.median(a), n) if a else '-'
for arg in sys.argv[3:]:
    lab, arm = arg.split('='); R = {}
    for s in seas:
        try: f = open(f'{root}/{arm}/V/big_s{s}.jsonl')
        except FileNotFoundError: continue
        E = {}
        for l in f:
            d = json.loads(l)
            if d.get('kind') == 'ride' and 'cm' in d:
                m = re.search(r'([LR])(c.*)$', d['script']); R.setdefault(m.group(2), []).append((s, 1 if m.group(1) == 'L' else -1, d))
    print(lab)
    for k in sorted(R, key=lambda k: (k.split('k')[0], len(k), k)):
        rows = R[k]; got = []; down = []
        for s, o, d in rows:
            h, v, cm = [o * x for x in d['h']], d['v'], [c % 10 if c >= 0 else -1 for c in d['cm']]
            if 4 not in cm: continue
            a = cm.index(4); b = cm.index(6) if 6 in cm else None; n = len(v)
            e = {'a': a, 'h0': h[a], 'v0': v[a], 'sl': d['sl'][a], 'ah': d['ah'][a], 'top': max(h[a:a + 60]), 'n': n, 'd': d}
            got.append(e)
            e['q6'] = max([(h[i] - h[i + 6]) * 10 for i in range(a, min(n, (b or n) + 20) - 6)] or [0]); e['q15'] = max([(h[i] - h[i + 15]) * 4 for i in range(a, min(n, (b or n) + 20) - 15)] or [0])
            if b is not None: e.update(b=b, dt=(b - a) / 60, vb=v[b]); e['at45'] = next((i for i in range(a, n) if h[i] <= 45), None); down.append(e)
        up = lambda t: sum(e['n'] >= e['b'] + t * 60 for e in down)
        t45 = [(e['at45'] - e['a']) / 60 for e in down if e['at45'] is not None]
        print(f"  {k:16s} rides {len(rows):2d} | at the top {len(got):2d}, nose {med([e['h0'] for e in got], 0)}, then up to {med([e['top'] for e in got], 0)}, {med([e['v0'] for e in got])} m/s, slope {med([e['sl'] for e in got], 0)}, {med([e['ah'] for e in got])} m ahead | down to 45: {len(t45):2d} after {med(t45, 2)} s, quickest 0.1 s {med([e['q6'] for e in down], 0)} and 0.25 s {med([e['q15'] for e in down], 0)} deg/s, {med([e['vb'] for e in down])} m/s | up 1, 2, 4 s later {up(1)}, {up(2)}, {up(4)} | up at 8, 12 s {sum(len(d['v']) >= 480 for _, _, d in rows)}, {sum(len(d['v']) >= 720 for _, _, d in rows)}")
