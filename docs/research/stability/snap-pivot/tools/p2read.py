#!/usr/bin/env python3
"""3.9s phase 2: one record per snap (a press of the stick, with Snap or as a plain carve) from the round's probe rows
on flat water and on the face, and the tables against F1-F4. Read only.

  python3 -I p2read.py flat <out prefix> <arm>=<file.jsonl> ...     snap-probe.ts, MODE=flat (rows `cell`, `ev`, `sn`, `en`, `summary`)
  python3 -I p2read.py face <out prefix> <arm>=<file.sn.jsonl> ...  snap-face.ts (rows `bot`, `ev`, `sn`, `en`, `end`)
  writes <out prefix>-snaps.jsonl (the records) and prints the tables (markdown).

Every time is from the press (the `ev` row's tS: the step the stick first acts on); a row's values are its step's end,
so the row with tS = t - 1/60 is "at t". Angles are degrees, + the stick's way (the `ev` row's `dir`, turned over).

Per snap:
- `h025`, `h05`, `h075`, `h10`, `h15`: the heading turned since the press; `t45`, `t90`: the time to 45 and 90 deg;
  `c05`, `c10`, `c15`: the course's turn (through the water).
- `peak`: the most heading turned up to 2 s after the release; `back1`: the most turned up to 1.0 s after the release
  less the heading turned 1.0 s after it (F1b's "come back"); `slipRel1`: |slip| 1.0 s after the release.
- `fellPress`, `fellRel`: the fall's time from the press and from the release (None: no fall in the ride), `cause`;
  `fell2`: a fall before the release or within 2 s of it (3.9r's count); `on90`: still on 1.0 s after reaching 90 deg; `v10`: the speed through the
  water at +1.0 s; `v90`: 1.0 s after reaching 90 deg.
- the entry: `top` (the first window's top; without an arm, the ask's own top: the stick's `want` within `cap`),
  `bank025` ... `bank10`, `tHalf` (the bank first at half the top), `tTop` (first within 2 deg of it), `bankPeak`,
  `over` (the peak less the top), `railPeak`, `slipMin`, `slipMax` (the nose's most out and most in while the stick is
  held), `finPeak` (the largest fin attack while held), `xc05`, `xc10` (the feet's load centre from the tail),
  `resMin` (the lowest balance reserve from the press to 2 s after the release).
- the window (armed rides): `wins`, `winLen` (s open in this snap), `how` (1 the top, 2 the time, 3 the press's end),
  `cl<bit>` the share of open ticks with that clamp (1 the rail's bounds, 2 the soles, 4 the rest's range or room,
  8 the nose's bounds, 16 the twist's bound on the total, 32 the drift's twist at its bound), `stop` the share of the
  held steps with the trunk within 0.5 deg of its range's end (49.85 deg).
- C3: `c3` the worst excess over a bound in an open tick (the rest sent over the range: rad; the twist sent over its
  bound: N m, over 100; the ankle's spring and damper over the soles' moment: N m, over 100), 0 when none. The
  soles' term leaves out the ticks on which the rest sits at its range's bound (the ankle's angle is past what the
  rest reaches, so the two bounds cannot both hold; the range is the game's own): `c3r` counts those that are over.
- `gap05`, `gap10`: the water's side force toward the turn less the balance line n W tan(bank) - M / leg, in body
  weights (M = 76 N m tanh(rail / 14 deg) n): + means the water holds him up more than the lean needs.
- C4: `close`: over the press to the release (while on), the whole system's change of angular momentum about the
  vertical through the composite centre less the water's summed yaw impulse about that centre, over the larger of the
  two (a share; `closeN` the water's impulse, N m s, + the stick's way). The system is the board (the ledger's own
  I dw, less its gyroscopic term), the two centres' orbit about the composite centre (the reduced mass times r x u),
  and the rider's own yaw: two flywheels about its leg line n, the lower body turning with the board and the trunk.
  With the probe's `lg` file beside the rows (`LG=on`: n, the two inertias and the trunk's rate, each step) the
  flywheels' share is the sum of n_y dS, S = lower (n . w) + trunk x its rate: what the game's solve exchanges with the
  board (`closeHow` "lg"). Without it the flywheels are read as `yI` w_y + `twI` x the trunk's rate ("rows"), which
  leaves the lean out and is 7 to 29 % off on today's rider.
"""
import json
import math
import os
import statistics
import sys

STEP = 1 / 60
G = 9.81
W = 741.0
TRUNK = 49.35


def wrap(a):
    return (a + 180) % 360 - 180


def med(xs):
    xs = [x for x in xs if x is not None]
    return statistics.median(xs) if xs else None


def f(x, n=1):
    if x is None:
        return '—'
    if isinstance(x, str):
        return x
    return f'{x:.{n}f}'


def load(mode, arm, path):
    rides = {}
    for line in open(path):
        if line[9:11] not in ('sn', 'en', 'ev', 'ce', 'bo', 'su') and not line.startswith('{"kind":"end"'):
            continue
        r = json.loads(line)
        kind = r['kind']
        if kind not in ('sn', 'en', 'ev', 'cell', 'bot', 'summary', 'end'):
            continue
        key = r.get('id') if mode == 'face' else r.get('script')
        if key is None:
            continue
        ride = rides.setdefault(key, {'key': key, 'arm': arm, 'sn': [], 'en': {}, 'lg': {}, 'evs': [], 'params': {}, 'meta': None, 'fell': None, 'cause': None})
        if kind == 'sn':
            ride['sn'].append(r)
        elif kind == 'en':
            ride['en'][round(r['tS'] / STEP)] = r
        elif kind == 'ev':
            ride['evs'].append(r)
        elif kind in ('cell', 'bot'):
            ride['params'] = {a: b for a, b in r.items() if a != 'meta'}
            ride['meta'] = r.get('meta')
        elif kind == 'summary':
            ride['fell'], ride['cause'] = r.get('fell'), r.get('cause')
        elif kind == 'end':
            ride['fell'], ride['cause'] = (r['t'] if r.get('fell') else None), r.get('cause')
    side = path[:-6] + '.lg.jsonl' if path.endswith('.jsonl') else None
    if side and os.path.exists(side):
        for line in open(side):
            r = json.loads(line)
            if r.get('script') in rides:
                rides[r['script']]['lg'][round(r['tS'] / STEP)] = r
    return [x for x in rides.values() if x['sn']]


def snaps_of(ride, mode):
    rows = ride['sn']
    idx = {round(r['tS'] / STEP): r for r in rows}
    presses = [e for e in ride['evs'] if e['what'] == 'press']
    meta = ride['meta'] or {}
    mb, mr = meta.get('mb', 2.54), meta.get('mr', 73.0)
    out = []
    for n, ev in enumerate(presses):
        t0, h0, sgn = ev['tS'], ev['hdg'], -ev.get('dir', 1)
        k0 = round(t0 / STEP)
        rel = next((e for e in ride['evs'] if e['what'] == 'release' and e['tS'] > t0 - 1e-9), None)
        nxt = presses[n + 1]['tS'] if n + 1 < len(presses) else None
        t_rel = rel['tS'] if rel else None
        seq = [r for r in rows if r['tS'] >= t0 - 1e-9 and (nxt is None or r['tS'] < nxt - 1e-9) and r.get('at')]
        if not seq:
            continue
        pre = idx.get(k0 - 1) or seq[0]
        ts = [r['tS'] + STEP - t0 for r in seq]
        turned, course = [], []
        last, acc, lastc, cacc = h0, 0.0, pre['crs'], 0.0
        for r in seq:
            acc += sgn * wrap(r['hdg'] - last)
            last = r['hdg']
            turned.append(acc)
            cacc += sgn * wrap(r['crs'] - lastc)
            lastc = r['crs']
            course.append(cacc)

        def val(series, t):
            i = round(t / STEP) - 1
            return series[i] if 0 <= i < len(series) and abs(ts[i] - t) < 1e-3 else None

        def first(series, test):
            for i, x in enumerate(series):
                if x is not None and test(x):
                    return ts[i]
            return None

        def cross(level):
            for i, x in enumerate(turned):
                if x >= level:
                    if i == 0:
                        return ts[0]
                    x0 = turned[i - 1]
                    return ts[i - 1] + (level - x0) / (x - x0) * STEP if x > x0 else ts[i]
            return None

        col = lambda key: [sgn * r[key] if r.get(key) is not None else None for r in seq]
        bank, rail, slip = col('bank'), col('rail'), col('slip')
        d_rel = (t_rel - t0) if t_rel is not None else 1.0
        held = [i for i, t in enumerate(ts) if t <= d_rel + 1e-9]
        horizon = [i for i, t in enumerate(ts) if t <= d_rel + 2.0 + 1e-9]
        to1 = [i for i, t in enumerate(ts) if t <= d_rel + 1.0 + 1e-9]
        fell = ride['fell']
        mine = fell is not None and (nxt is None or fell <= nxt + 1e-9)
        fell_press = fell - t0 if mine else None
        fell_rel = fell - t_rel if mine and t_rel is not None else None
        t45, t90 = cross(45), cross(90)
        # The window (armed rides).
        ens = [ride['en'].get(round(r['tS'] / STEP)) for r in seq]
        opened = [e for e in ens if e and e.get('op')]
        top = opened[0]['top'] if opened else None
        if top is None:
            want, cap = pre.get('want'), pre.get('cap')
            r1 = seq[min(len(seq) - 1, 5)]
            want, cap = r1.get('want'), r1.get('cap')
            top = min(abs(want), cap) if want is not None and cap is not None else None
        c3 = 0.0
        c3r = 0
        cl = {b: 0 for b in (1, 2, 4, 8, 16, 32)}
        for e in opened:
            for b in cl:
                if int(e.get('cl') or 0) & b:
                    cl[b] += 1
            if e.get('rsS') is not None:
                over = (abs(800 * (e['ang'] - e['rsS']) + (e.get('aD') or 0)) - e['sole']) / 100
                # The ankle's angle past what the rest's range reaches: the range (the game's own) holds, the soles'
                # bound cannot. Counted apart (`c3r`), as today's game has the same stretch.
                ranged = (int(e.get('cl') or 0) & 4) or abs(abs(e['rsS']) - 0.25) < 1e-6
                if ranged and over > 0.001:
                    c3r += 1
                c3 = max(c3, abs(e['rsS']) - 0.25, 0.0 if ranged else over)
            if e.get('tSent') is not None and e.get('tLim') is not None:
                c3 = max(c3, (abs(e['tSent']) - e['tLim']) / 100)
        drift = [e for e in ens if e and e.get('tH') is not None]
        for e in drift:
            c3 = max(c3, (abs(e['tH']) - e['tLim']) / 100)
            if int(e.get('cl') or 0) & 32:
                cl[32] += 1
        how = next((e['how'] for e in ens[::-1] if e and e.get('how')), None) if opened else None
        tw = [abs(r['twA']) if r.get('twA') is not None else None for r in seq]
        stop = statistics.mean([1 if tw[i] is not None and tw[i] >= TRUNK else 0 for i in held]) if held else None
        # The side force against the balance line.
        def gap(t):
            i = round(t / STEP) - 1
            if not (0 <= i < len(seq)) or abs(ts[i] - t) > 1e-3:
                return None
            r = seq[i]
            if r.get('bank') is None or r.get('F') is None:
                return None
            crs = math.radians(r['crs'])
            lx, lz = math.cos(crs), -math.sin(crs)
            side = sgn * sum(p[0] * lx + p[2] * lz for p in r['F'].values())
            n = r.get('ld') or 1.0
            leg = (ens[i] or {}).get('leg') or 0.575
            m = 76.0 * math.tanh(math.radians(rail[i]) / math.radians(14)) * n
            return (side - (n * W * math.tan(math.radians(bank[i])) - m / leg)) / W
        # C4: the system's angular momentum about the vertical through the composite centre, press to release.
        def momentum(r):
            xb, xr, vb, vr = r['xc'], r['xr'], r['v'], r['vr']
            mu = mb * mr / (mb + mr)
            rx, rz, ux, uz = xb[0] - xr[0], xb[2] - xr[2], vb[0] - vr[0], vb[2] - vr[2]
            return r['om'][1] * (r.get('yI') or 0) + math.radians(r['twU']) * (r.get('twI') or 0) + mu * (rz * ux - rx * uz)
        sel = [seq[i] for i in held if seq[i].get('xr') and seq[i].get('Y') and seq[i].get('twU') is not None]
        def orbit(r):
            xb, xr, vb, vr = r['xc'], r['xr'], r['v'], r['vr']
            rx, rz, ux, uz = xb[0] - xr[0], xb[2] - xr[2], vb[0] - vr[0], vb[2] - vr[2]
            return mb * mr / (mb + mr) * (rz * ux - rx * uz)
        close = close_n = close_how = None
        if len(sel) > 6:
            lgs = [ride['lg'].get(round(r['tS'] / STEP)) for r in sel]
            exact = all(lgs)
            spin = lambda r, g: g['lo'] * sum(a * b for a, b in zip(g['n'], r['om'])) + g['up'] * g['tu']
            water = board = wheels = 0.0
            for i in range(1, len(sel)):
                r = sel[i]
                xb, xr = r['xc'], r['xr']
                cx, cz = (mb * xb[0] + mr * xr[0]) / (mb + mr), (mb * xb[2] + mr * xr[2]) / (mb + mr)
                rx, rz = xb[0] - cx, xb[2] - cz
                Y, F = r['Y'], r['F']
                for key in ('P', 'B', 'fr', 'fin', 'rl', 'am', 'rad', 'fro', 'suc', 'bed'):
                    water += ((Y[key] or 0) + rz * F[key][0] - rx * F[key][2]) * STEP
                board += ((Y['tot'] or 0) - (Y.get('gy') or 0)) * STEP
                if exact:
                    wheels += (lgs[i]['n'][1] + lgs[i - 1]['n'][1]) / 2 * (spin(r, lgs[i]) - spin(sel[i - 1], lgs[i - 1]))
            if exact:
                change = board + wheels + orbit(sel[-1]) - orbit(sel[0])
            else:
                change = board + momentum(sel[-1]) - momentum(sel[0])
            close_how = 'lg' if exact else 'rows'
            close_n = sgn * water
            close = (change - water) / max(abs(change), abs(water), 1e-6)
        p = ride['params']
        fa = [max((abs(a) for a in (seq[i].get('fa') or []) if a is not None), default=None) for i in held]
        item = {
            'arm': ride['arm'], 'key': str(ride['key']), 'name': p.get('bot') or p.get('mode') or '', 'n': n + 1, 'V': p.get('V'), 'stick': p.get('stick', 1), 'side': p.get('side'),
            'holdSet': p.get('hold'), 't0': round(t0, 4), 'hold': round(d_rel, 4) if t_rel is not None else None, 'v0': pre.get('vW'),
            'h025': val(turned, 0.25), 'h05': val(turned, 0.5), 'h075': val(turned, 0.75), 'h10': val(turned, 1.0), 'h15': val(turned, 1.5), 't45': t45, 't90': t90,
            'c05': val(course, 0.5), 'c10': val(course, 1.0), 'c15': val(course, 1.5),
            'peak': max(turned[i] for i in horizon),
            'back1': (max(turned[i] for i in to1) - val(turned, round((d_rel + 1.0) / STEP) * STEP)) if val(turned, round((d_rel + 1.0) / STEP) * STEP) is not None else None,
            'slipRel1': abs(val(slip, round((d_rel + 1.0) / STEP) * STEP)) if val(slip, round((d_rel + 1.0) / STEP) * STEP) is not None else None,
            'fellPress': fell_press, 'fellRel': fell_rel, 'cause': ride['cause'] if mine else None,
            'fell2': bool(mine and (fell_rel is None or fell_rel <= 2.0 + 1e-9)), 'fellRide': bool(mine),
            'on90': (t90 is not None and (fell_press is None or fell_press > t90 + 1.0 + 1e-9)) if t90 is not None else None,
            'v10': val([r.get('vW') for r in seq], 1.0), 'v90': val([r.get('vW') for r in seq], round((t90 + 1.0) / STEP) * STEP) if t90 is not None else None,
            'top': top, 'bank025': val(bank, 0.25), 'bank05': val(bank, 0.5), 'bank075': val(bank, 0.75), 'bank10': val(bank, 1.0),
            'tHalf': first(bank, lambda x: x >= top / 2) if top else None, 'tTop': first(bank, lambda x: abs(x - top) <= 2) if top else None,
            'bankPeak': max((bank[i] for i in horizon if bank[i] is not None), default=None),
            'railPeak': max((rail[i] for i in horizon if rail[i] is not None), default=None),
            'slipMin': min((slip[i] for i in held if slip[i] is not None), default=None), 'slipMax': max((slip[i] for i in held if slip[i] is not None), default=None),
            'finPeak': max((x for x in fa if x is not None), default=None),
            'xc05': val([(r.get('pc') or {}).get('Nz') for r in seq], 0.5), 'xc10': val([(r.get('pc') or {}).get('Nz') for r in seq], 1.0),
            'resMin': min((seq[i]['res'] for i in horizon if seq[i].get('res') is not None), default=None),
            'wins': len({e['wn'] for e in opened}) if opened else 0, 'winLen': len(opened) * STEP, 'how': how,
            **{f'cl{b}': (cl[b] / len(opened) if opened else None) for b in cl}, 'stop': stop, 'c3': round(c3, 5), 'c3r': c3r,
            'gap05': gap(0.5), 'gap10': gap(1.0), 'close': close, 'closeN': close_n, 'closeHow': close_how,
        }
        item['over'] = item['bankPeak'] - top if top and item['bankPeak'] is not None else None
        out.append(item)
    return out


def table(title, head, rows):
    print(f'\n**{title}**\n')
    print('| ' + ' | '.join(head) + ' |')
    print('| ' + ' | '.join('---' for _ in head) + ' |')
    for row in rows:
        print('| ' + ' | '.join(str(c) for c in row) + ' |')


def count(items, key):
    return f"{sum(1 for x in items if x.get(key))} of {len(items)}"


def pace_rows(groups):
    rows = []
    for label, items in groups:
        if not items:
            continue
        m = lambda key, nd=1: f(med([x.get(key) for x in items]), nd)
        reach = [x for x in items if x['t90'] is not None]
        rows.append([label, len(items), m('v0'), m('h025'), m('h05'), m('h075'), m('h10'), m('h15'), m('t45', 2), f'{m("t90", 2)} ({len(reach)})', m('c05'), m('c10'), m('c15'),
                     m('peak', 0), m('back1'), m('slipRel1'), count(items, 'fell2'), count(items, 'fellRide'),
                     f"{sum(1 for x in reach if x['on90'])} of {len(reach)}", m('v10'), m('v90'), m('resMin', 2)])
    return rows


PACE_HEAD = ['', 'snaps', 'speed at the press', 'heading +0.25 s', '+0.5 s', '+0.75 s', '+1.0 s', '+1.5 s', 'to 45° s', 'to 90° s (reach it)', 'course +0.5 s', '+1.0 s', '+1.5 s',
             'peak °', 'come back by 1 s after the release °', 'slip 1 s after the release °', 'fall within 2 s of the release', 'fall in the ride', 'on 1 s after 90°', 'speed at +1.0 s', 'speed 1 s after 90°', 'lowest reserve']


def entry_rows(groups):
    rows = []
    for label, items in groups:
        if not items:
            continue
        m = lambda key, nd=1: f(med([x.get(key) for x in items]), nd)
        sh = lambda key: f(med([x.get(key) for x in items]), 2)
        hows = [x['how'] for x in items if x.get('how')]
        rows.append([label, len(items), m('top'), m('bank025'), m('bank05'), m('bank075'), m('bank10'), m('tHalf', 2), m('tTop', 2), m('bankPeak'), m('over'), m('railPeak'),
                     m('slipMin'), m('slipMax'), m('finPeak'), m('xc05', 2), m('xc10', 2), m('gap05', 2), m('gap10', 2), m('winLen', 2),
                     '/'.join(str(hows.count(k)) for k in (1, 2, 3)), sh('cl1'), sh('cl2'), sh('cl4'), sh('cl8'), sh('cl16'), sh('stop'),
                     f(max((x['c3'] for x in items), default=0), 4), m('close', 3), f(max((abs(x['close']) for x in items if x.get('close') is not None), default=None), 3)])
    return rows


ENTRY_HEAD = ['', 'snaps', 'top °', 'bank +0.25 s', '+0.5 s', '+0.75 s', '+1.0 s', 'to half the top s', 'to within 2° s', 'bank peak °', 'over the top °', 'rail peak °',
              'nose most out °', 'most in °', 'fin attack peak °', 'station +0.5 s m', '+1.0 s m', 'side force less the line +0.5 s (W)', '+1.0 s (W)', 'window s',
              'shut: top/time/press', 'ticks at: rail bound', 'soles', 'rest range', 'nose bound', 'twist bound', 'trunk at its stop', 'C3 worst', 'ledger gap, median (share)', 'ledger gap, worst']


def main():
    mode, prefix, pairs = sys.argv[1], sys.argv[2], sys.argv[3:]
    items = []
    arms = []
    for pair in pairs:
        arm, path = pair.split('=', 1)
        if arm not in arms:
            arms.append(arm)
        for ride in load(mode, arm, path):
            items.extend(snaps_of(ride, mode))
    os.makedirs(os.path.dirname(prefix) or '.', exist_ok=True)
    with open(prefix + '-snaps.jsonl', 'w') as out:
        for x in items:
            out.write(json.dumps(x) + '\n')
    if mode == 'flat':
        speeds = sorted({x['V'] for x in items})
        for name, pick in (('his way (Snap), full stick', lambda x: x['name'] == 'his' and x['stick'] == 1), ('his way, half stick', lambda x: x['name'] == 'his' and x['stick'] == 0.5),
                           ('the plain carve, full stick', lambda x: x['name'] == 'carve' and x['stick'] == 1)):
            groups = [(f'{arm}, V{V}', [x for x in items if x['arm'] == arm and x['V'] == V and pick(x)]) for V in speeds for arm in arms]
            table(f'The pace, {name}, by nominal speed and arm', PACE_HEAD, pace_rows(groups))
            table(f'The entry, {name}', ENTRY_HEAD, entry_rows(groups))
            groups1 = [(f'{arm}, V{V}, hold 1.0', [x for x in items if x['arm'] == arm and x['V'] == V and pick(x) and x['holdSet'] == 1]) for V in speeds for arm in arms]
            table(f'The pace, {name}, hold 1.0 s only', PACE_HEAD, pace_rows(groups1))
        rows = []
        for arm in arms:
            mine = [x for x in items if x['arm'] == arm]
            his = [x for x in mine if x['name'] in ('his',) and x['V'] in (8, 10, 12)]
            carve = [x for x in mine if x['name'] == 'carve' and x['V'] in (8, 10, 12)]
            f1 = [x for x in mine if x['name'] == 'his' and x['stick'] == 1 and x['V'] in (8, 10)]
            reach = [x for x in his if x['t90'] is not None]
            f1b = [x for x in f1 if x['slipRel1'] is not None]
            rows.append([arm, f(med([x['t90'] for x in f1]), 2) + f" ({sum(1 for x in f1 if x['t90'] is not None)} of {len(f1)} reach 90°)", f(med([x['h05'] for x in f1])),
                         f"{sum(1 for x in f1b if x['slipRel1'] < 15 and x['back1'] <= 20)} of {len(f1b)} still on", count(his, 'fell2'), count(his, 'fellRide'), count(carve, 'fellRide'), count(carve, 'fell2'),
                         f"{sum(1 for x in reach if x['on90'])} of {len(reach)}", f(max((x['c3'] for x in mine), default=0), 4)])
        table('The lines on flat water (7.0, 9.4 and 11.4 m/s; F1 at 7.0 and 9.4 m/s, full stick)',
              ['arm', 'F1: median press to 90° s (≤ 0.8)', 'F1: median heading at +0.5 s ° (≥ 45)', 'F1b: slip < 15° and come back ≤ 20°, 1 s after the release', 'F2: his way, fall within 2 s of the release (≤ 20 of 36)',
               'his way, fall in the ride (≤ 25 of 36)', 'the plain carve, fall in the ride (15 of 24 today)', 'the plain carve, within 2 s', 'F3: on 1 s after 90°', 'C3 worst'], rows)
    else:
        for name in ('top', 'cut', 'slinesnap', 'sline'):
            groups = [(f'{arm}, {name}', [x for x in items if x['arm'] == arm and x['name'] == name]) for arm in arms]
            table(f'The pace on the face, `{name}`', PACE_HEAD, pace_rows(groups))
            table(f'The entry on the face, `{name}`', ENTRY_HEAD, entry_rows(groups))
        rows = []
        for arm in arms:
            mine = [x for x in items if x['arm'] == arm]
            row = [arm]
            for name in ('top', 'cut'):
                sel = [x for x in mine if x['name'] == name]
                reach = [x for x in sel if x['t90'] is not None]
                row += [count(sel, 'fell2'), f(med([x['h05'] for x in sel])), f(med([x['h10'] for x in sel])), f"{sum(1 for x in reach if x['on90'])} of {len(reach)}"]
            row.append(f(max((x['c3'] for x in mine), default=0), 4))
            rows.append(row)
        table('The lines on the face', ['arm', 'F2 `top`: fall within 2 s of the release (≤ 110 of 114)', '`top` heading +0.5 s °', '+1.0 s °', '`top` on 1 s after 90°',
                                         'F2 `cut` (≤ 78 of 117)', '`cut` heading +0.5 s °', '+1.0 s °', '`cut` on 1 s after 90°', 'C3 worst'], rows)


main()
