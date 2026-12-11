#!/usr/bin/env python3
"""3.9r: the snap's reader. Reads the round's probe rows and writes one line per snap (a press of Snap, or the plain turn
in its place on a reference ride) and the yaw ledger by term about the composite centre.

  python3 -I snapread.py flat <label> <file.jsonl> ...     D1 and the what-ifs (snap-probe.ts, MODE=flat)
  python3 -I snapread.py catch <label> <file.jsonl> ...    D3 (snap-probe.ts, MODE=organic, SNAPTAP=on)
  python3 -I snapread.py face <label> <file.sn.jsonl> ...  D2 (snap-face.ts, --snap 1)
  options: --out <dir> (writes <dir>/<label>-snaps.jsonl, -snaps.md, -ledger.md, -curves.json)

Every time is from the press (the `ev` row's tS, the step the input first acts on; `h0` is the heading before that step).
`turned` is the heading turned the stick's way since the press (deg).
"""
import json
import math
import os
import statistics
import sys

G = 9.81
STEP = 1 / 60


def wrap(a):
    return (a + 180) % 360 - 180


def med(xs):
    xs = [x for x in xs if x is not None]
    return statistics.median(xs) if xs else None


def fmt(x, n=1):
    if x is None:
        return '—'
    if isinstance(x, str):
        return x
    return f'{x:.{n}f}'


def load(mode, paths):
    """Rides: {key, kind, name, meta, evs, rows, fell, cause, params}."""
    rides = []
    for path in paths:
        by = {}
        info = {}
        with open(path) as f:
            for line in f:
                k = line[9:13]
                if not (line.startswith('{"kind":"sn"') or line.startswith('{"kind":"ev"') or line.startswith('{"kind":"cell"') or line.startswith('{"kind":"bot"')
                        or line.startswith('{"kind":"end"') or line.startswith('{"kind":"summary"') or line.startswith('{"kind":"control"')):
                    continue
                r = json.loads(line)
                kind = r['kind']
                if kind == 'control':
                    info['control'] = r
                    continue
                key = r['id'] if mode == 'face' else (r.get('script'), r.get('wave'))
                if kind == 'summary' and mode == 'catch' and 'script' not in r:
                    continue
                ride = by.setdefault(key, {'key': key, 'path': path, 'evs': [], 'rows': [], 'fell': None, 'cause': None, 'params': {}, 'meta': None})
                if kind == 'sn':
                    ride['rows'].append(r)
                elif kind == 'ev':
                    ride['evs'].append(r)
                elif kind in ('cell', 'bot'):
                    ride['params'] = {a: b for a, b in r.items() if a != 'meta'}
                    ride['meta'] = r.get('meta')
                elif kind == 'end':
                    ride['fell'] = r['t'] if r.get('fell') else None
                    ride['cause'] = r.get('cause')
                elif kind == 'summary':
                    ride['summary'] = r
                    if mode == 'flat':
                        ride['fell'] = r.get('fell')
                        ride['cause'] = r.get('cause')
        for key, ride in by.items():
            if not ride['rows']:
                continue
            ride['name'] = ride['params'].get('bot') or (key[0] if isinstance(key, tuple) else str(key))
            if ride['fell'] is None:
                # catch mode: a fall is the first row off the board.
                off = [r for r in ride['rows'] if not r.get('at')]
                if off:
                    ride['fell'] = off[0]['tS'] + (STEP if mode != 'catch' else 0)
                    ride['cause'] = ride['cause'] or (ride.get('summary') or {}).get('cause')
            rides.append(ride)
    return rides


def at(rows, t):
    """The row whose step ends at t (its tS is the step's start, so tS = t - STEP), or None."""
    i = round((t - STEP - rows[0]['tS']) / STEP)
    if 0 <= i < len(rows) and abs(rows[i]['tS'] - (t - STEP)) < 1e-3:
        return rows[i]
    for r in rows:
        if abs(r['tS'] - (t - STEP)) < 1e-3:
            return r
    return None


def snaps_of(ride, mode):
    rows = ride['rows']
    out = []
    presses = [e for e in ride['evs'] if e['what'] == 'press']
    for n, ev in enumerate(presses):
        t0 = ev['tS']
        h0 = ev['hdg']
        sgn = -ev.get('dir', 1)
        rel = next((e for e in ride['evs'] if e['what'] == 'release' and e['tS'] > t0 - 1e-9), None)
        nxt = presses[n + 1]['tS'] if n + 1 < len(presses) else None
        t_rel = rel['tS'] if rel else None
        # The snap's window: to the next press, or the ride's end.
        seq = [r for r in rows if r['tS'] >= t0 - 1e-9 and (nxt is None or r['tS'] < nxt - 1e-9)]
        seq = [r for r in seq if r.get('at')]
        if not seq:
            continue
        pre = at(rows, t0) or seq[0]
        # The turn, unwrapped.
        turned = []
        last = h0
        acc = 0.0
        for r in seq:
            acc += sgn * wrap(r['hdg'] - last)
            last = r['hdg']
            turned.append(acc)
        ts = [r['tS'] + STEP - t0 for r in seq]

        def first(level):
            for i, x in enumerate(turned):
                if x >= level:
                    if i == 0:
                        return ts[0]
                    x0 = turned[i - 1]
                    return ts[i - 1] + (level - x0) / (x - x0) * STEP if x > x0 else ts[i]
            return None

        def val(series, t):
            i = round(t / STEP) - 1
            return series[i] if 0 <= i < len(series) and abs(ts[i] - t) < 1e-3 else None

        rate = [None] * len(turned)
        for i in range(len(turned)):
            a, b = max(0, i - 3), min(len(turned) - 1, i + 3)
            if b > a:
                rate[i] = (turned[b] - turned[a]) / ((b - a) * STEP)
        horizon = [i for i, t in enumerate(ts) if t <= (t_rel - t0 if t_rel is not None else 1.0) + 2.0 + 1e-9]
        ipk = max(horizon, key=lambda i: rate[i] if rate[i] is not None else -1e9)
        ipeak = max(horizon, key=lambda i: turned[i])
        t15, t45, t75, t90 = first(15), first(45), first(75), first(90)
        # The swing's end: the first time after the peak rate that the rate falls under 20 deg/s.
        iend = next((i for i in horizon if i > ipk and rate[i] is not None and rate[i] < 20), horizon[-1])
        back = turned[ipeak] - min(turned[i] for i in horizon if i >= ipeak)
        crs0 = pre['crs']
        course = []
        lastc = crs0
        cacc = 0.0
        for r in seq:
            cacc += sgn * wrap(r['crs'] - lastc)
            lastc = r['crs']
            course.append(cacc)
        slip = [sgn * r['slip'] for r in seq]
        fa = [[(r.get('fa') or [None] * 3)[j] for r in seq] for j in range(3)]
        stall = [sum((seq[i].get('fs') or [0] * 3)[j] or 0 for i in horizon) for j in range(3)]
        peak_fa = [max((abs(fa[j][i]) for i in horizon if fa[j][i] is not None), default=None) for j in range(3)]
        over_after = [ts[i] for i in horizon if i >= iend and any(fa[j][i] is not None and abs(fa[j][i]) > 18 for j in range(3))]
        regrip = (max(over_after) + STEP - ts[iend]) if over_after else 0.0
        hold = [i for i, t in enumerate(ts) if t_rel is None or t <= t_rel - t0 + 1e-9]
        g = lambda r, key: r.get(key) if r is not None else None
        b = lambda key: [sgn * r[key] if r.get(key) is not None else None for r in seq]
        bank, ask, rail = b('bank'), b('ask'), b('rail')
        twa = b('twA')
        twj = [sgn * r['twJ'] if r.get('twJ') is not None else None for r in seq]
        cross = next((ts[i] for i in range(len(bank)) if bank[i] is not None and bank[i] > 0), None)
        # On a face the body's lean from the vertical holds the face's own tilt; the lean that turns the board is the
        # lean from the water's normal across the board: bank - (roll - rail), all three about the heading, the snap's side +.
        roll = b('roll')
        lw = [bank[i] - (roll[i] - rail[i]) if None not in (bank[i], roll[i], rail[i]) else None for i in range(len(seq))]
        lead = [ask[i] - bank[i] if None not in (ask[i], bank[i]) else None for i in range(len(seq))]
        pre_lw = sgn * (pre['bank'] - (pre['roll'] - pre['rail'])) if None not in (pre.get('bank'), pre.get('roll'), pre.get('rail')) else None
        shares = [(r.get('S') or {}).get('sh') for r in seq]
        first1 = [i for i, t in enumerate(ts) if t <= 1.0 + 1e-9]
        res = [r.get('res') for r in seq if r.get('res') is not None]
        fell = ride['fell']
        fell_after = fell - t0 if fell is not None and (nxt is None or fell <= nxt + 1e-9) else None
        S = pre.get('S') or {}
        vt = lambda t: g(at(rows, t0 + t), 'vW') if (fell is None or t0 + t < fell - 1e-9) else None
        item = {
            'ride': str(ride['key']), 'name': ride['name'], 'n': n + 1, 'file': os.path.basename(os.path.dirname(ride['path'])) + '/' + os.path.basename(ride['path']),
            't0': round(t0, 4), 'hold': round(t_rel - t0, 4) if t_rel is not None else None, 'sgn': sgn,
            'v0': pre.get('vW'), 'vG0': pre.get('vG'), 'psi0': S.get('pH', ev.get('psi')), 'sh0': S.get('sh', ev.get('sh')), 'bank0': sgn * pre['bank'] if pre.get('bank') is not None else None,
            'res0': pre.get('res'),
            't15': t15, 't45': t45, 't75': t75, 't90': t90, 'mid60': (t75 - t15) if t15 is not None and t75 is not None else None,
            'h025': val(turned, 0.25), 'h05': val(turned, 0.5), 'h10': val(turned, 1.0), 'h15': val(turned, 1.5), 'hRel': val(turned, round((t_rel - t0) / STEP) * STEP) if t_rel is not None else None,
            'wrong': min(turned[i] for i in range(len(turned)) if ts[i] <= 0.5 + 1e-9),
            'peakRate': rate[ipk], 'tPeakRate': ts[ipk], 'peak': turned[ipeak], 'tPeak': ts[ipeak], 'tEnd': ts[iend], 'back': back,
            'c05': val(course, 0.5), 'c10': val(course, 1.0),
            'slipMax': max(slip[i] for i in horizon), 'slipMin': min(slip[i] for i in horizon), 'slipHold': max((abs(slip[i]) for i in hold), default=None),
            'finPeak': peak_fa, 'finPeak06': max((abs(fa[j][i]) for j in range(3) for i in range(len(ts)) if ts[i] <= 0.6 + 1e-9 and fa[j][i] is not None), default=None),
            'finStall': [round(x, 4) for x in stall], 'regrip': regrip,
            'bank025': val(bank, 0.25), 'bank05': val(bank, 0.5), 'bank10': val(bank, 1.0), 'ask05': val(ask, 0.5), 'ask10': val(ask, 1.0),
            'bankPeak': max((x for x in (bank[i] for i in horizon) if x is not None), default=None),
            'railPeak': max((x for x in (rail[i] for i in horizon) if x is not None), default=None),
            'cross': cross,
            'tilt0': sgn * (pre['roll'] - pre['rail']) if None not in (pre.get('roll'), pre.get('rail')) else None,
            'rail0': sgn * pre['rail'] if pre.get('rail') is not None else None, 'rail05': val(rail, 0.5), 'rail10': val(rail, 1.0),
            'leanW0': pre_lw, 'leanW025': val(lw, 0.25), 'leanW05': val(lw, 0.5), 'leanW10': val(lw, 1.0),
            'crossW': next((ts[i] for i in range(len(lw)) if lw[i] is not None and lw[i] > 2), None),
            'askLead0': (sgn * (pre['ask'] - pre['bank'])) if None not in (pre.get('ask'), pre.get('bank')) else None,
            'askCatch': next((ts[i] for i in range(len(lead)) if lead[i] is not None and lead[i] > 0), None),
            'shMax10': max((shares[i] for i in first1 if shares[i] is not None), default=None),
            'psi05': (lambda r: (r.get('S') or {}).get('pH') if r else None)(at(rows, t0 + 0.5)),
            'psi10': (lambda r: (r.get('S') or {}).get('pH') if r else None)(at(rows, t0 + 1.0)),
            'twAsk': max((abs(r['twAsk']) for r in (seq[i] for i in hold) if r.get('twAsk') is not None), default=None),
            'twA05': val(twa, 0.5), 'twPeak': max((x for x in (twa[i] for i in horizon) if x is not None), default=None),
            'twJhold': statistics.mean([twj[i] for i in hold if twj[i] is not None]) if any(twj[i] is not None for i in hold) else None,
            'twSat': statistics.mean([1 if abs(seq[i].get('twCmd') or 0) >= 99.5 else 0 for i in hold]) if hold else None,
            'copPre': (pre.get('cop') or [None, None])[1], 'copMin': min((r['cop'][1] for r in (seq[i] for i in hold) if r.get('cop')), default=None),
            'fs0Min': min((r['fs0'] for r in (seq[i] for i in hold) if r.get('fs0') is not None), default=None),
            'ldMax': max((r['ld'] for r in (seq[i] for i in horizon) if r.get('ld') is not None), default=None),
            'ldMin': min((r['ld'] for r in (seq[i] for i in horizon) if r.get('ld') is not None), default=None),
            'dep': max((r['dep'] for r in (seq[i] for i in hold) if r.get('dep') is not None), default=None),
            'v05': vt(0.5), 'v10': vt(1.0), 'v20': vt(2.0), 'vEnd': seq[iend].get('vW'),
            'resMin': min(res) if res else None, 'fellAfter': fell_after, 'cause': ride['cause'] if fell_after is not None else None,
            'shEnd': (seq[min(len(seq) - 1, round(1.0 / STEP))].get('S') or {}).get('sh'),
            'params': ride['params'],
        }
        item['lost90'] = (item['v0'] - item['vEnd']) / (turned[iend] / 90) if item['v0'] is not None and item['vEnd'] is not None and turned[iend] > 20 else None
        item['_seq'] = seq
        item['_ts'] = ts
        item['_turned'] = turned
        out.append(item)
    return out


def ledger(item, meta, windows):
    """The yaw ledger's mean moments about the composite centre (N m, + the stick's way), by window from the press."""
    mb, mr = meta['mb'], meta['mr']
    seq, ts, sgn = item['_seq'], item['_ts'], item['sgn']
    out = []
    for name, a, b in windows:
        sel = [r for r, t in zip(seq, ts) if a < t <= b + 1e-9 and r.get('xr') and r.get('Y')]
        if not sel:
            out.append((name, None))
            continue
        acc = {}
        cnt = 0
        for r in sel:
            xb, xr = r['xc'], r['xr']
            cx = (mb * xb[0] + mr * xr[0]) / (mb + mr)
            cz = (mb * xb[2] + mr * xr[2]) / (mb + mr)
            rx, rz = xb[0] - cx, xb[2] - cz
            Y, F = r['Y'], r['F']
            shift = lambda f: rz * f[0] - rx * f[2]
            terms = {}
            for key in ('P', 'B', 'fr', 'rl', 'am', 'rad', 'fro', 'suc', 'bed'):
                terms[key] = (Y[key] or 0) + shift(F[key])
            fY, fF = r.get('fY') or [0, 0, 0], r.get('fF') or [0] * 6
            for j, fin in enumerate(('finL', 'finR', 'finC')):
                terms[fin] = (fY[j] or 0) + shift([fF[j] or 0, 0, fF[3 + j] or 0])
            terms['fin'] = (Y['fin'] or 0) + shift(F['fin'])
            terms['gy'] = Y['gy'] or 0
            fc = r['Fc']
            terms['rid'] = (Y['rid'] or 0) + shift([-fc[0], 0, -fc[2]])
            terms['ridB'] = Y['rid'] or 0
            terms['tw'] = r.get('twJ') or 0
            terms['tot'] = Y['tot'] or 0
            terms['PB'] = Y['P'] or 0
            # The side force of the hull's pressure (along the board's left, level) and its lever about the composite centre.
            h = math.radians(r['hdg'])
            lx, lz = math.cos(h), -math.sin(h)
            terms['Pside'] = F['P'][0] * lx + F['P'][2] * lz
            terms['finSide'] = F['fin'][0] * lx + F['fin'][2] * lz
            terms['water'] = sum(terms[key] for key in ('P', 'B', 'fr', 'rl', 'am', 'rad', 'fro', 'suc', 'bed', 'fin'))
            terms['om'] = math.degrees(r['om'][1])
            for key, x in terms.items():
                acc[key] = acc.get(key, 0.0) + x
            cnt += 1
        row = {key: x / cnt for key, x in acc.items()}
        for key in row:
            if key not in ('Pside', 'finSide', 'om'):
                row[key] *= sgn
        row['om'] *= sgn
        row['Pside'] *= sgn
        row['finSide'] *= sgn
        out.append((name, row))
    return out


WINDOWS = [('0-0.1', 0, 0.1), ('0.1-0.3', 0.1, 0.3), ('0.3-0.6', 0.3, 0.6), ('0.6-1.0', 0.6, 1.0), ('1.0-1.5', 1.0, 1.5)]
COLS = [('v0', 2), ('psi0', 0), ('sh0', 2), ('hold', 2), ('wrong', 1), ('h025', 1), ('h05', 1), ('h10', 1), ('t45', 2), ('t90', 2), ('mid60', 2), ('peakRate', 0), ('tPeakRate', 2),
        ('peak', 0), ('back', 0), ('c05', 1), ('slipMax', 1), ('slipMin', 1), ('bank05', 1), ('ask05', 1), ('bank10', 1), ('bankPeak', 0), ('cross', 2), ('twA05', 0), ('twJhold', 1),
        ('copMin', 3), ('ldMax', 2), ('ldMin', 2), ('v05', 2), ('v10', 2), ('v20', 2), ('lost90', 2), ('resMin', 2), ('fellAfter', 2), ('cause', 0)]


def main():
    args = sys.argv[1:]
    out_dir = None
    if '--out' in args:
        i = args.index('--out')
        out_dir = args[i + 1]
        del args[i:i + 2]
    mode, label, paths = args[0], args[1], args[2:]
    rides = load(mode, paths)
    items = []
    for ride in rides:
        for item in snaps_of(ride, mode):
            item['meta'] = ride['meta']
            items.append(item)
    lines = ['| ride | n | ' + ' | '.join(c for c, _ in COLS) + ' | fins peak (L R C) | fins past stall s | regrip |', '|' + ' --- |' * (len(COLS) + 5)]
    for it in items:
        lines.append(f"| {it['file']} {it['name']} {it['ride'] if mode != 'flat' else ''} | {it['n']} | " + ' | '.join(fmt(it[c], n) for c, n in COLS)
                     + f" | {' '.join(fmt(x, 0) for x in it['finPeak'])} | {' '.join(fmt(x, 2) for x in it['finStall'])} | {fmt(it['regrip'], 2)} |")
    led = ['| ride | n | window | spin deg/s | water (sum) | hull P | hull side N | fins | fin L | fin R | fin C | fins side N | rails | buoyancy | water inertia | friction | rider | of it twist | board I dw | P about board |',
           '|' + ' --- |' * 20]
    for it in items:
        meta = it['meta']
        if not meta:
            continue
        for name, row in ledger(it, meta, WINDOWS):
            if row is None:
                continue
            led.append(f"| {it['file']} {it['name']} {it['ride'] if mode != 'flat' else ''} | {it['n']} | {name} | {row['om']:.0f} | {row['water']:.1f} | {row['P']:.1f} | {row['Pside']:.0f} | {row['fin']:.1f} | {row['finL']:.1f} | {row['finR']:.1f} | {row['finC']:.1f} | {row['finSide']:.0f} | {row['rl']:.1f} | {row['B']:.1f} | {row['am']:.1f} | {row['fr']:.1f} | {row['rid']:.1f} | {row['tw']:.1f} | {row['tot']:.2f} | {row['PB']:.1f} |")
    if out_dir:
        os.makedirs(out_dir, exist_ok=True)
        with open(f'{out_dir}/{label}-snaps.md', 'w') as f:
            f.write('\n'.join(lines) + '\n')
        with open(f'{out_dir}/{label}-ledger.md', 'w') as f:
            f.write('\n'.join(led) + '\n')
        with open(f'{out_dir}/{label}-snaps.jsonl', 'w') as f:
            for it in items:
                f.write(json.dumps({k: v for k, v in it.items() if not k.startswith('_') and k != 'meta'}) + '\n')
        with open(f'{out_dir}/{label}-curves.json', 'w') as f:
            json.dump([{'ride': it['ride'], 'name': it['name'], 'n': it['n'], 'file': it['file'], 'v0': it['v0'], 't': [round(t, 4) for t in it['_ts']][::2], 'turned': [round(x, 2) for x in it['_turned']][::2]} for it in items], f)
    else:
        print('\n'.join(lines))
        print()
        print('\n'.join(led))
    print(f'{label}: {len(rides)} rides, {len(items)} snaps', file=sys.stderr)


main()
