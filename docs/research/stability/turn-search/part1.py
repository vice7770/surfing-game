#!/usr/bin/env python3
"""3.6x's Part 1 read (README §0.6), registered with §0 before the first search runs.

    python3 -I part1.py <scratch> [--json out.json]

Reads `results/cases.json` (my case reader's), the search files `<scratch>/36x/p1/*.jsonl` (each search's `ride` and `gen`
rows, the controls' rows and every new best ride's rows), the replays `<scratch>/36x/replay/*.jsonl`, and 3.6j's off rows
for today's rides (`<scratch>/36j/scr/off/big_s<seed>.jsonl`). Angles toward the steer (s = +1 left, −1 right), the board's
heading `hdg` in the world frame; tS = s after the first standing frame.
"""
import collections, glob, json, os, statistics as st, sys

S = sys.argv[1]
OUT = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
HERE = os.path.dirname(os.path.abspath(__file__))
CASES = json.load(open(os.path.join(HERE, 'results', 'cases.json')))['cases']
FROTH_LINE, BRIDGE, STEP, HOLD = -0.1, 0.05, 1 / 60, 5.0
wrap = lambda d: (d + 180) % 360 - 180
fmt = lambda x, n=1: '-' if x is None else f'{x:.{n}f}'


def load_rows(path, keep):
    rows = {'stand': [], 'f': [], 'o': []}
    if not os.path.exists(path): return rows
    for line in open(path):
        if line.startswith('{"kind":"f"') or line.startswith('{"kind":"o"') or line.startswith('{"kind":"stand"'):
            o = json.loads(line)
            if keep(o): rows[o['kind']].append(o)
    return rows


def last_run(frames, hit):
    if not frames: return None
    end = frames[-1]['tS']
    idx = [i for i, f in enumerate(frames) if hit(f)]
    if not idx or end - frames[idx[-1]]['tS'] > BRIDGE + 1e-9: return None
    onset = prev = frames[idx[-1]]['tS']
    for i in range(idx[-1] - 1, -1, -1):
        if not hit(frames[i]): continue
        if prev - frames[i]['tS'] > BRIDGE + STEP + 1e-9: break
        onset = prev = frames[i]['tS']
    return onset


def at(rows, t, tol=0.009):
    r = min(rows, key=lambda o: abs(o['tS'] - t)) if rows else None
    return r if r and abs(r['tS'] - t) < tol else None


def read(rows, side, guard):
    """One ride's quantities (README §0.6) from its f and o rows."""
    F, O = rows['f'], rows['o']
    standing = [f for f in F if isinstance(f.get('res'), (int, float))]
    off = [f for f in F if not f.get('at')]
    fell = bool(off)
    fellAt = off[0]['tS'] if fell else None
    lastS = standing[-1]['tS'] if standing else 0
    lasts = bool(standing) and not fell and lastS >= HOLD - 1e-6
    cause = None
    if fell:
        esc = last_run(standing, lambda f: f.get('m1') or f.get('m2') or f.get('m3') or f.get('mf'))
        esc = esc if esc is not None else fellAt
        froth = min([0] + [f['fr'] for f in standing if 0 <= f['tS'] <= esc + 1e-9])
        cause = 'whitewater' if froth <= FROTH_LINE else 'balance'
    a0, a25 = at(O, 1.0), at(O, 2.5)
    up = lambda t: standing and (lastS >= t - 1e-9)
    h25 = side * wrap(a25['hdg'] - a0['hdg']) if a0 and a25 and up(2.5) else None
    pk30 = max(side * wrap(o['hdg'] - a0['hdg']) for o in O if 1.0 - 1e-9 <= o['tS'] <= 3.0 + 1e-9) if a0 and up(3.0) else None
    f25 = at(standing, 2.5)
    v25 = f25['vW'] if f25 and up(2.5) else None
    lowest = min(f['res'] for f in standing) if standing else None
    win = [o for o in O if 1.0 - 1e-9 <= o['tS'] < 3.0 - 1e-9]
    fwin = [f for f in standing if 1.0 - 1e-9 <= f['tS'] < 3.0 - 1e-9]
    n = len(win)
    share = lambda xs, hit: (sum(1 for x in xs if hit(x)) / len(xs)) if xs else None
    lim = {
        'ankle': share(win, lambda o: o.get('aSat') == 1),
        'hip': share(win, lambda o: abs(o.get('sw', 0)) >= o.get('hip', 9) - 0.001),
        'twist': share(win, lambda o: o.get('uRawT') is not None and o.get('uT') is not None and abs(o['uRawT']) > abs(o['uT']) + 0.001),
        'knees': share(fwin, lambda f: f.get('kn') is not None and f['kn'] <= 0.0001),
    }
    early = [side * wrap(o['hdg'] - a0['hdg']) for o in O if 1.0 - 1e-9 <= o['tS'] <= 1.6 + 1e-9] if a0 else []
    least = min(early) if early else None
    def half(get):
        xs = [(o['tS'], get(o)) for o in win if get(o) is not None]
        if not xs: return None, None, None
        pk = max(xs, key=lambda x: x[1])
        if pk[1] <= 0: return None, pk[1], pk[0]
        t = next(t for t, v in xs if v >= 0.5 * pk[1])
        return t, pk[1], pk[0]
    tTw, pkTw, _ = half(lambda o: side * o['twA'] if o.get('twA') is not None else None)
    tBk, pkBk, tPkBk = half(lambda o: side * o['bank'] if o.get('bank') is not None else None)
    asks = [side * o['ask'] for o in win if o.get('ask') is not None]
    def total(o):
        a = o['ask']; pl = o.get('pL', 0) or 0
        if pl == 0: return a
        bound = max(min(o['cap'], 50.0), abs(a))
        return max(-bound, min(bound, a + side * pl))
    tot = [side * total(o) for o in win if o.get('ask') is not None]
    return {'fell': fell, 'fellAt': fellAt, 'cause': cause, 'lasts': lasts, 'h25': h25, 'pk30': pk30, 'v25': v25, 'lowest': lowest, 'frames': n,
            'lim': lim, 'least16': least, 'wrongWay': (least is not None and least < -1.0), 'tTwist': tTw, 'tBank': tBk, 'lead': (tBk - tTw) if tTw is not None and tBk is not None else None,
            'peakBank': pkBk, 'peakBankAt': tPkBk, 'askPeak': max(asks) if asks else None, 'askMean': st.mean(asks) if asks else None,
            'totalPeak': max(tot) if tot else None, 'totalMean': st.mean(tot) if tot else None, 'meets': None}


out = {'cases': []}
search_rows = collections.defaultdict(list)
files = sorted(glob.glob(f'{S}/36x/p1/*.jsonl'))
for p in files:
    for line in open(p):
        if line.startswith('{"kind":"ride"') or line.startswith('{"kind":"gen"') or line.startswith('{"kind":"ctl"') or line.startswith('{"kind":"control"'):
            o = json.loads(line); o['_file'] = p; search_rows[o['kind']].append(o)
controls = {}
for o in search_rows['control']:
    for s in o.get('searches', []): controls[(o['seed'], o['wave'], s['script'], s['seed'])] = (o['_file'], s['i'], s['guard'])
print('# 3.6x Part 1\n')
print('## Per case (README §0.6)\n')
print('| kind | case | ride | lasts / falls (tS, cause) | H tS 1.0 → 2.5 (target) | largest to 3.0 | V at 2.5 (guard) | lowest reserve | ankle / hip / twist / knees bind (share of tS 1.0–3.0) | exists |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
curves = []
for c in CASES:
    seed, wave, script, side = c['seed'], c['wave'], c['script'], c['side']
    # Today's ride: the search process's no-plan control (frame-identical to 3.6j's off rows, §0.8, and carrying the
    # later probes' read-only fields, `uRawT` among them); 3.6j's own rows until a search has run.
    ctl_files = sorted({v[0] for k, v in controls.items() if k[0] == seed and k[1] == wave and k[2] == script})
    today_rows = load_rows(ctl_files[0], lambda o: 'rid' not in o and o.get('wave') == wave and o.get('script') == script) if ctl_files else {'f': []}
    if not today_rows['f']: today_rows = load_rows(f'{S}/36j/scr/off/big_s{seed}.jsonl', lambda o: o.get('wave') == wave and o.get('script') == script)
    today = read(today_rows, side, c['guard'])
    mine = [o for o in search_rows['ride'] if (controls.get((seed, wave, o['script'], o['rng'])) or (None, None))[0] == o['_file'] and o['script'] == script
            and controls[(seed, wave, o['script'], o['rng'])][1] == o['search']]
    best = max(mine, key=lambda o: (o['score'], -o['n'])) if mine else None
    rep = None
    if best:
        tag = f"s{best['search']}:g{best['gen']}:k{best['k']}"
        rp = f'{S}/36x/replay/{c["id"].replace(":", "_")}.jsonl'
        rows = load_rows(rp, lambda o: o.get('rid') == f'best:{c["id"]}')
        if not rows['f']: rows = load_rows(best['_file'], lambda o: o.get('rid') == tag)
        else: rep = rp
        bq = read(rows, side, c['guard'])
        bq['meets'] = bool(bq['lasts'] and bq['h25'] is not None and bq['h25'] >= c['target'] and bq['v25'] is not None and bq['v25'] >= c['guard'])
    else:
        bq = None
    for label, q in (('today', today), ('best plan' + ('' if rep else ' (search rows)'), bq)):
        if q is None: continue
        L = q['lim']
        lims = ' / '.join(fmt(L[k] * 100 if L[k] is not None else None, 0) + ' %' for k in ('ankle', 'hip', 'twist', 'knees'))
        fall = 'lasts' if q['lasts'] else f"falls at {fmt(q['fellAt'], 2)} ({q['cause']})"
        print(f"| {c['kind']} | `{c['id']}` | {label} | {fall} | {fmt(q['h25'])} ({c['target']:.1f}) | {fmt(q['pk30'])} | {fmt(q['v25'], 2)} ({c['guard']:.2f}) | {fmt(q['lowest'], 3)} | {lims} | {'' if label == 'today' else ('**yes**' if q['meets'] else 'no')} |")
    by = collections.defaultdict(list)
    for o in mine: by[o['rng']].append(o)
    for rng_seed, rs in sorted(by.items()):
        rs.sort(key=lambda o: o['n'])
        run, bestAt, b = [], None, float('-inf')
        for o in rs:
            if o['score'] > b: b, bestAt = o['score'], o['n']
            run.append(b)
        pts = {k: run[k - 1] for k in (25, 50, 100, 200, 300, 400) if k <= len(run)}
        exists_in = any(o['lasts'] and o['h25'] is not None and o['h25'] >= c['target'] and o['v25'] is not None and o['v25'] >= c['guard'] for o in rs)
        curves.append((c, rng_seed, len(rs), pts, bestAt, b, sum(1 for o in rs if o['lasts']) / len(rs), exists_in))
    out['cases'].append({'case': c, 'today': today, 'best': bq, 'bestRide': best, 'replay': rep})
print('\n## Each search: the best score against the rides it took (README §0.4: lasting with the guard 4000 + H, lasting under it 2000 + H, a fall 100 × tS)\n')
print('| case | generator seed | rides | best at 25 / 50 / 100 / 200 / 300 / 400 rides | the final best (set at ride) | rides that lasted | a ride that meets all three |')
print('| --- | --- | --- | --- | --- | --- | --- |')
for c, rs, n, pts, at_, b, share, ex in curves:
    print(f"| `{c['id']}` | {rs} | {n} | {' / '.join(f'{pts[k]:.1f}' if k in pts else '-' for k in (25, 50, 100, 200, 300, 400))} | {b:.2f} ({at_}) | {share * 100:.0f} % | {'yes' if ex else 'no'} |")
print('\n## What the plans do (README §0.6; deciding nothing)\n')
print('| case | ride | least heading tS 1.0–1.6 (wrong way first?) | twist half-peak tS / bank half-peak tS (lead, s) | peak bank (tS) | lean asked: peak / mean (today\'s ask: peak / mean) |')
print('| --- | --- | --- | --- | --- | --- |')
for e in out['cases']:
    for label, q in (('today', e['today']), ('best plan', e['best'])):
        if not q: continue
        print(f"| `{e['case']['id']}` | {label} | {fmt(q['least16'])} ({'yes' if q['wrongWay'] else 'no'}) | {fmt(q['tTwist'], 2)} / {fmt(q['tBank'], 2)} ({fmt(q['lead'], 2)}) | {fmt(q['peakBank'])} ({fmt(q['peakBankAt'], 2)}) | {fmt(q['totalPeak'])} / {fmt(q['totalMean'])} ({fmt(q['askPeak'])} / {fmt(q['askMean'])}) |")
print('\n## The best plans\' values (toward the steer; knots at tS 1.4 / 1.8 / 2.2 / 2.6)\n')
print('| case | ankle (rad) | twist (N·m) | lean (deg) | twist asked (rad) |')
print('| --- | --- | --- | --- | --- |')
B = [0.25, 100, 50.0, 0.87]
for e in out['cases']:
    b = e['bestRide']
    if not b: continue
    x = b['x']
    cells = [' / '.join(f'{x[ch * 4 + k] * B[ch]:.3g}' for k in range(4)) for ch in range(4)]
    print(f"| `{e['case']['id']}` | {' | '.join(cells)} |")
comp = [e for e in out['cases'] if e['case']['kind'] == 'Compress']
ex = [e['case']['id'] for e in comp if e['best'] and e['best']['meets']]
nf = len(ex)
call = 'possible in Compress' if nf >= 5 else 'not found in Compress' if nf <= 1 else 'mixed'
print(f'\n## The decision for Compress (README §0.6)\n\nA plan meets all three (lasts, the target, the guard) in **{nf} of {len(comp)}** falling Compress cases ({", ".join(ex) or "none"}) by the best plans\' rows; **{call}** (subject to the replays and to two searches per case where none is found).')
out['decision'] = {'exists': ex, 'n': nf, 'call': call}
if OUT: json.dump(out, open(OUT, 'w'), indent=1, default=str)
