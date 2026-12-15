"""The orchestration's own check of 3.9z phase 2, from the raw rows (cp, o, s, c, b, f, summary) only.
Usage: python3 -I p2check.py <rows dir> <drives> <climb|lock>
Measures, per class (iii) balance fall, how the body's and the board's speed across the board's own heading grow over
the last 1.5 s (board axes, x across; tau = the turn side from the yaw rate), and for the climbs the up-turn episodes'
turn rate and board slip, falling against surviving."""
import json, math, os, statistics as st, sys
ROWS, DRIVES, MODE = sys.argv[1], sys.argv[2].split(','), sys.argv[3]
rides = {}
for name in sorted(os.listdir(ROWS)):
    if not (name.startswith('big_s') and name.endswith('.jsonl')): continue
    seed = int(name[5:].split('.')[0])
    with open(os.path.join(ROWS, name)) as fh:
        for line in fh:
            r = json.loads(line); k = r.get('kind')
            if r.get('script') not in DRIVES: continue
            key = (r['script'], seed, r['wave'])
            d = rides.setdefault(key, {'sum': None, 'f': {}, 'o': {}, 's': {}, 'c': {}, 'b': {}, 'cp': {}})
            if k == 'summary': d['sum'] = r
            elif k in ('f', 'o', 's', 'c', 'b', 'cp') and r.get('tS') is not None: d[k][round(r['tS'], 4)] = r

def phases(d):
    ts = sorted(d['cp']); out = {}; first = None; done = False; tFire = None; downEnd = None
    for t in ts:
        s, c, b = d['s'].get(t, {}), d['c'].get(t, {}), d['b'].get(t, {})
        m = c.get('m', 0); ph = s.get('ph')
        p = None
        if m == 1 or (m == 0 and ph == 1): p = 'up'
        elif m == 0 and ph == 2: p = 'down'
        elif m == 2:
            if tFire is None and c.get('T'): tFire = t
            if tFire is not None and downEnd is None:
                th, aim = c.get('th'), c.get('aim')
                if t - tFire > 1.2 + 1e-9 or (th is not None and aim is not None and abs(th - aim) <= 10): downEnd = t
            if tFire is not None and downEnd is None: p = 'down'
        if p is None and ph == -1 and m == 0 and not done:
            first = first if first is not None else t
            if s.get('pH') is not None and abs(s['pH']) >= 40: done = True
            p = 'first'
        if p is None:
            p = 'run-out' if t >= 1.0 and (b.get('fv') == 0 or (b.get('aoc') or 0) >= 9) else 'line'
        out[t] = p
    return out

falls = []
for key, d in sorted(rides.items()):
    s = d['sum']
    if not s or s.get('stand') is None or s.get('fellAfterStand') is None: continue
    f = s['fellAfterStand']
    if f < 2.0 or s.get('cause') != 'balance': continue
    vw = [r['vW'] for t, r in d['f'].items() if r.get('at') == 1 and f - 0.6 - 1e-9 <= t <= f - 0.3 + 1e-9]
    if f <= 8.0 and vw and st.median(vw) < 6.0: continue
    ph = phases(d) if MODE == 'climb' else {}
    last = max((t for t in d['cp'] if t <= f + 1e-9), default=None)
    falls.append((key, f, ph.get(last, 'all'), d, ph))

def bin_mean(d, lo, hi, fn):
    v = [fn(d['cp'][t]) for t in d['cp'] if lo - 1e-9 <= t < hi - 1e-9]
    return st.fmean(v) if v else None

print(f'balance falls: {len(falls)}', {p: sum(1 for x in falls if x[2] == p) for p in sorted({x[2] for x in falls})})
groups = {}
for key, f, p, d, ph in falls:
    win = [d['cp'][t] for t in d['cp'] if f - 1.5 - 1e-9 <= t < f - 1e-9]
    if not win: continue
    tau = 1 if st.fmean(c['wB'][1] for c in win) > 0 else -1
    rec = {}
    for who, v in (('body', 'vB'), ('board', 'vC')):
        a = bin_mean(d, f - 1.5, f - 1.4, lambda c: tau * c[v][0]); z = bin_mean(d, f - 0.1, f, lambda c: tau * c[v][0])
        h = bin_mean(d, f - 0.5, f - 0.4, lambda c: tau * c[v][0])
        rec[who] = (z - a if None not in (a, z) else None, z - h if None not in (h, z) else None)
    rec['slip'] = st.fmean(math.degrees(math.atan2(tau * c['vC'][0], c['vC'][2])) for c in win)
    groups.setdefault(p, []).append(rec)
for p, rs in sorted(groups.items()):
    med = lambda w, i: st.median(r[w][i] for r in rs if r[w][i] is not None)
    bigger = sum(1 for r in rs if r['body'][0] is not None and r['board'][0] is not None and abs(r['body'][0]) > abs(r['board'][0]))
    inward = sum(1 for r in rs if r['body'][0] is not None and r['body'][0] > 0)
    print(f"{p:<8} n {len(rs):>2}  1.5 s growth toward the inside: body {med('body', 0):+.2f}  board {med('board', 0):+.2f} m/s"
          f"  (body inward {inward}/{len(rs)}, body larger {bigger}/{len(rs)})  last 0.5 s: body {med('body', 1):+.2f}"
          f" board {med('board', 1):+.2f}  mean slip {st.median(r['slip'] for r in rs):+.1f} deg")

if MODE == 'climb':
    ep = {'fall': [], 'ok': []}
    fallset = {(x[0], x[1]): x for x in falls}
    for key, d in rides.items():
        s = d['sum']
        if not s or s.get('stand') is None: continue
        ph = phases(d); ts = sorted(ph); fa = s.get('fellAfterStand'); cut = None
        if fa is not None: cut = max(ts) if ts else None
        cls = next((x for x in falls if x[0] == key), None)
        cur = []
        eps = []
        for t in ts:
            if ph[t] == 'up':
                if cur and t - cur[-1] > 0.05 + 1e-9: eps.append(cur); cur = []
                cur.append(t)
            elif cur: eps.append(cur); cur = []
        if cur: eps.append(cur)
        for e in eps:
            isfall = cls is not None and cls[2] == 'up' and e[0] <= cls[1] and e[-1] >= cls[1] - 0.1 - 1e-9
            lim = None if isfall else (cut - 1.5 if fa is not None else None)
            rows = [t for t in e if lim is None or t < lim - 1e-9]
            if not rows: continue
            bins = {}
            for i, t in enumerate(rows):
                k = int((t - e[0]) / 0.1 + 1e-9)
                o0 = d['o'].get(rows[i - 1]) if i else None; o1 = d['o'].get(t)
                if k < 15 and o0 and o1 and i:
                    dh = (o1['hdg'] - o0['hdg'] + 180) % 360 - 180; dt = t - rows[i - 1]
                    if dt > 0: bins.setdefault(k, {}).setdefault('yaw', []).append(abs(dh) / dt)
                if k < 15:
                    for nm, src, fld in (('speed', 'f', 'vW'), ('vg', 'f', 'vG'), ('lean', 'o', 'bank'), ('roll', 'o', 'roll')):
                        x = d[src].get(t, {}).get(fld)
                        if x is not None: bins.setdefault(k, {}).setdefault(nm, []).append(abs(x))
                if k < 15: bins.setdefault(k, {'yaw': [], 'slip': []}).setdefault('slip', []).append(abs(math.degrees(math.atan2(d['cp'][t]['vC'][0], d['cp'][t]['vC'][2]))))
            ep['fall' if isfall else 'ok'].append(bins)
    print(f"up-turn episodes: falling {len(ep['fall'])}, surviving {len(ep['ok'])}")
    for k in range(6, 15):
        def m(g, f): v = [st.fmean(b[k][f]) for b in ep[g] if k in b and b[k].get(f)]; return (st.median(v), len(v)) if v else (float('nan'), 0)
        yf, nf = m('fall', 'yaw'); yo, no = m('ok', 'yaw'); sf, _ = m('fall', 'slip'); so, _ = m('ok', 'slip')
        print(f"  +{k/10:.1f}-{(k+1)/10:.1f} s  yaw rate: falling {yf:5.1f} (n {nf})  surviving {yo:5.1f} (n {no})  diff {yo - yf:+5.1f} deg/s   slip: {sf:.1f} / {so:.1f} deg   speed {m('fall','speed')[0]:.1f}/{m('ok','speed')[0]:.1f}   body lean {m('fall','lean')[0]:.0f}/{m('ok','lean')[0]:.0f}   deck roll {m('fall','roll')[0]:.0f}/{m('ok','roll')[0]:.0f}")
    print('  lean the turn calls for, atan(vG*w/g) from bin means; excess = body lean less it (medians over episodes):')
    for k in range(6, 15):
        out = []
        for g in ('fall', 'ok'):
            need, exc = [], []
            for b in ep[g]:
                if k not in b or not all(b[k].get(x) for x in ('yaw', 'vg', 'lean')): continue
                w = math.radians(st.fmean(b[k]['yaw'])); v = st.fmean(b[k]['vg'])
                n = math.degrees(math.atan2(v * w, 9.81)); need.append(n); exc.append(st.fmean(b[k]['lean']) - n)
            out.append(f"{g:<4} calls for {st.median(need):4.1f}  excess {st.median(exc):+5.1f} (n {len(need)})" if need else f"{g} none")
        print(f'  +{k/10:.1f}-{(k+1)/10:.1f} s  ' + '   '.join(out))
    print('  the episodes themselves:')
    import collections
    kinds = {'fall': collections.Counter(), 'ok': collections.Counter()}; info = {'fall': [], 'ok': []}
    for key, d in rides.items():
        s_ = d['sum']
        if not s_ or s_.get('stand') is None: continue
        ph = phases(d); ts = sorted(ph); fa = s_.get('fellAfterStand'); cut = max(ts) if ts else None
        cls = next((x for x in falls if x[0] == key), None); cur = []; eps = []
        for t in ts + [None]:
            if t is not None and ph[t] == 'up':
                if cur and t - cur[-1] > 0.05 + 1e-9: eps.append(cur); cur = []
                cur.append(t)
            elif cur: eps.append(cur); cur = []
        for e in eps:
            isfall = cls is not None and cls[2] == 'up' and e[0] <= cls[1] and e[-1] >= cls[1] - 0.1 - 1e-9
            lim = None if isfall else (cut - 1.5 if fa is not None else None)
            rows = [t for t in e if lim is None or t < lim - 1e-9]
            if len(rows) < 2 or rows[-1] - e[0] < 0.6: continue
            g = 'fall' if isfall else 'ok'
            rule = 'climb c.m=1' if d['c'].get(e[0], {}).get('m') == 1 else 'S-line'
            kinds[g][(key[0], rule)] += 1
            asks = [abs(d['o'][t]['ask']) for t in rows if t in d['o'] and t - e[0] >= 0.6]
            info[g].append((e[0], st.median(asks) if asks else float('nan'), d['f'].get(e[0], {}).get('vW', float('nan'))))
    for g in ('fall', 'ok'):
        if not info[g]: continue
        a = [x for x in info[g]]
        print(f"  {g:<4} {dict(kinds[g])}  start tS {st.median(x[0] for x in a):.1f} s  ask (0.6 s on) {st.median(x[1] for x in a):.0f} deg  speed at start {st.median(x[2] for x in a):.1f} m/s")
    print('  up turns by speed at their start (S-line, at least 0.6 s long, ride not cut before it):')
    rows_ = [('fall', x[2]) for x in info['fall']] + [('ok', x[2]) for x in info['ok']]
    for lo, hi in ((0, 9.5), (9.5, 10.7), (10.7, 11.5), (11.5, 99)):
        sel = [g for g, v in rows_ if lo <= v < hi]
        print(f"    {lo:>4}-{hi:<4} m/s: {sel.count('fall')} of {len(sel)} fall in the turn")
    allv = sorted(v for _, v in rows_); print('    speeds:', ' '.join(f'{v:.1f}' for v in allv))
