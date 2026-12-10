"""3.9q: 1b's reader (REGISTRATION.md §3.3 with amendment A), on held-probe.ts' JSON files (the tap's `taps`).

usage: python3 -I held.py <bots dir> <arm> [<water>]          files <bots dir>/<arm>/<water>_s<seed>.json (water today|kin)
       python3 -I held.py --check                            the synthetic checks (§5.3)
       python3 -I held.py --pair <bots dir> <base arm> <arm>  per cell, paired bot for bot: the held psi and the terms

Per held-line bot and step (the tap's row, after the step), in the face's plane:
- n the face's normal from the surface gradient, h the board's forward projected on the face's plane, c across the heading
  in that plane, + up the face. Forces across (N, + up the face): gravity (board, rider), the hull (B buoyancy, P pressure,
  fr friction), rails, fins, other water (added mass, radiation, froth, suction, bed), the water on the rider, the legs'
  push on the deck.
- Yaw moments about the board's centre of mass, world up, + raises psi (dir x the ledger): hull (B+P+fr+am+rad), rails,
  fins, rider (the ledger's residual), gyro, other (froth, suction, bed), total.
- The rail to the face: atan2(up_board . c, up_board . n), + the uphill rail into the face. The slip: psi_H - psi_W (through
  the water), psi_H - psi_G (over the ground), + sliding down the face.
- His place `Ch` against 3.8y's band (B, G >= 0.9) at 30 and 40 deg, the nearest whole m/s of his speed through the water.
- The lean: asked, reached (the bank toward the ask), the stick, the reserve, the nearest limit.
The exit (amendment A): the first 0.25 s grid sample where psi_H (`psiNow`) or psi_W (`pW`) is 10 deg or more below the ask;
its label (c) / (e-face) / (a) / (b) / (e) in that order.
"""
import json
import math
import os
import statistics as stt
import sys

G = 9.81
# 3.8y's band (rider-place README §2.1-2.2): B at a 30 deg and a 40 deg rail, m from mid-length; None where none pulls.
BAND = {
    4: {30: None, 40: None}, 5: {30: (-0.20, 0.00), 40: None}, 6: {30: (-0.15, 0.05), 40: (-0.25, -0.05)},
    7: {30: (-0.10, 0.05), 40: (-0.15, 0.00)}, 8: {30: (-0.05, 0.05), 40: (-0.10, 0.05)}, 9: {30: (0.05, 0.05), 40: (-0.05, 0.05)},
    10: {30: None, 40: (0.05, 0.05)}, 11: {30: None, 40: None}, 12: {30: None, 40: None},
}


def qrot(q, v):
    x, y, z, w = q
    vx, vy, vz = v
    tx, ty, tz = 2 * (y * vz - z * vy), 2 * (z * vx - x * vz), 2 * (x * vy - y * vx)
    return (vx + w * tx + (y * tz - z * ty), vy + w * ty + (z * tx - x * tz), vz + w * tz + (x * ty - y * tx))


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def unit(a):
    n = math.sqrt(dot(a, a))
    return (a[0] / n, a[1] / n, a[2] / n) if n > 0 else (0.0, 0.0, 0.0)


def wrapd(a):
    return (a + 180) % 360 - 180


def frame(q, gr):
    """The face's frame at a step: n, h, c (c + up the face), the board's up and forward."""
    f = qrot(q, (0, 0, 1))
    ub = qrot(q, (0, 1, 0))
    gx, gz = gr
    n = unit((-gx, 1, -gz))
    uh = unit((gx, 0, gz))
    h = unit(tuple(f[i] - dot(f, n) * n[i] for i in range(3)))
    c = cross(n, h)
    if dot(c, uh) < 0:
        c = (-c[0], -c[1], -c[2])
    return n, h, c, ub, f


def rail_h(ub, n, f, c):
    """`prepareBank`'s datum: about the horizontal heading, against the world's up, the board's tilt less the face's tilt
    toward the horizontal across unit s (s signed up the face, as c); a level board reads atan(tan θ sin ψ)."""
    s = unit((f[2], 0.0, -f[0]))
    if dot(s, c) < 0:
        s = (-s[0], -s[1], -s[2])
    return math.degrees(math.atan2(dot(ub, s), ub[1]) - math.atan2(dot(n, s), n[1]))


def band_place(ch, speed):
    v = max(4, min(12, round(speed)))
    out = {}
    for rail in (30, 40):
        b = BAND[v][rail]
        if b is None:
            out[rail] = 'none'
        elif b[0] - 1e-9 <= ch <= b[1] + 1e-9:
            out[rail] = 'in'
        elif ch < b[0]:
            out[rail] = f'behind {b[0] - ch:.2f}'
        else:
            out[rail] = f'ahead {ch - b[1]:.2f}'
    return v, out


def terms(row, meta):
    """Every term of one tap row in the face's frame (None if the row has no pose)."""
    n, h, c, ub, f = frame(row['q'], row['gr'])
    d = meta['dir']
    F = row['F']
    across = lambda k: dot(F[k], c) if F.get(k) and None not in F[k] else 0.0
    out = {
        't': row['t'],
        'gB': -meta['mb'] * G * c[1], 'gR': -meta['mr'] * G * c[1],
        'B': across('B'), 'P': across('P'), 'fr': across('fr'), 'rl': across('rl'), 'fin': across('fin'),
        'oth': across('am') + across('rad') + across('fro') + across('suc') + across('bed'),
        'Frw': dot(row['Frw'], c) if row.get('Frw') else None, 'Fl': dot(row['Fl'], c) if row.get('Fl') else None,
        'railF': math.degrees(math.atan2(dot(ub, c), dot(ub, n))),
        'railH': rail_h(ub, n, f, c),
        'hdg': math.degrees(math.atan2(f[0], f[2])),
        'pH': row['pH'], 'pW': row['pW'], 'pG': row['pG'], 'fh': row['fh'], 'sh': row['sh'],
        'st': row['st'],
    }
    out['hull'] = out['B'] + out['P'] + out['fr']
    out['g'] = out['gB'] + out['gR']
    out['bW'] = None if row['pH'] is None or row['pW'] is None else row['pH'] - row['pW']
    out['bG'] = None if row['pH'] is None or row['pG'] is None else row['pH'] - row['pG']
    Y = row['Y']
    ys = lambda *ks: d * sum((Y.get(k) or 0.0) for k in ks)
    out.update({'yHull': ys('B', 'P', 'fr', 'am', 'rad'), 'yRl': ys('rl'), 'yFin': ys('fin'), 'yRid': ys('rid'), 'yGy': ys('gy'),
                'yOth': ys('fro', 'suc', 'bed'), 'yTot': ys('tot')})
    out['yWater'] = out['yHull'] + out['yRl'] + out['yFin'] + out['yOth']
    v, w = row['v'], row['w']
    out['vW'] = math.hypot(v[0] - w[0], v[2] - w[2])
    out['vG'] = math.hypot(v[0], v[2])
    if 'ask' in row:
        ask = row['ask'] or 0.0
        sgn = 1 if ask >= 0 else -1
        out.update({'ask': ask, 'bank': row['bank'], 'reach': (row['bank'] or 0.0) * sgn, 'rail': row['rail'], 'roll': row['roll'],
                    'cap': row['cap'], 'res': row['res'], 'lim': row['lim'], 'mg': row['mg'], 'aSat': row['aSat'], 'Ch': row['Ch'],
                    'trm': row['trm'], 'tw': row['tw'], 'limT': row['limT'], 'fs': row['fs']})
        if row.get('fa'):
            out['faL'], out['faR'], out['faC'] = row['fa']
    return out


def lines_of(doc):
    out = []
    for i, b in enumerate(doc['bots']):
        taps = doc['taps'][i]
        meta = doc['tapMeta'][i]
        if not taps or meta is None:
            continue
        rows = [terms(r, meta) for r in taps]
        out.append({'bot': b, 'rows': rows, 'meta': meta, 'steer': doc['heldSteer'][i]})
    return out


def exit_of(line):
    """Amendment A: the exit and its label, with the terms at that moment."""
    b, rows = line['bot'], line['rows']
    ask = b['psi']
    s = b['samples']
    if not rows:
        return None
    r0 = rows[0]
    h0, fh0, pw0 = r0['hdg'], r0['fh'], r0['pW']
    ph0 = s[0]['psiNow']
    for i, x in enumerate(s):
        if not x['riding']:
            return {'t': None, 'end': b['end']}
        k = round(x['t'] / 0.25)
        if abs(x['t'] - 0.25 * k) > 1 / 120 + 1e-9:
            continue
        r = rows[i]
        pH = x['psiNow']
        pW = r['pW']
        leftH = pH is not None and pH <= ask - 10
        leftW = pW is not None and pW <= ask - 10
        if not (leftH or leftW):
            continue
        own = wrapd(r['hdg'] - h0) * line['meta']['dir']
        face = -wrapd(r['fh'] - fh0) * line['meta']['dir'] if r['fh'] is not None and fh0 is not None else 0.0
        dH = pH - ph0
        dW = (pW - pw0) if pW is not None and pw0 is not None else None
        st = line['steer'][i]
        lab = None
        if 'ask' in r and ((abs(st) >= 0.5 and abs(r['ask']) > 1e-6 and r['reach'] < 0.7 * abs(r['ask'])) or r['aSat'] == 1 or (r['res'] is not None and r['res'] < 0.3)):
            lab = 'c'
        else:
            dl = dH if leftH else dW
            if dl is not None and dl < 0 and face / dl > 0.5:
                lab = 'e-face'
            elif leftH and dH < 0 and own / dH >= 0.5:
                lab = 'a'
            elif leftW and not leftH:
                lab = 'b'
            else:
                lab = 'e'
        return {'t': x['t'], 'i': i, 'lab': lab, 'leftH': leftH, 'leftW': leftW, 'dH': dH, 'dW': dW, 'own': own, 'face': face, 'st': st, 'row': r}
    return {'t': None, 'end': b['end']}


def q(xs, p):
    v = sorted(x for x in xs if x is not None)
    if not v:
        return None
    at = p * (len(v) - 1)
    lo, hi = int(at), min(len(v) - 1, int(at) + 1)
    return v[lo] + (v[hi] - v[lo]) * (at - lo)


def fm(x, n=1):
    return '-' if x is None else f'{x:.{n}f}'


def med(xs, n=1):
    return f'{fm(q(xs, 0.5), n)} ({fm(q(xs, 0.1), n)}..{fm(q(xs, 0.9), n)})'


KEYS = [('pH', 'ψ_H', 1), ('pW', 'ψ_W', 1), ('bW', 'slip W', 1), ('bG', 'slip G', 1), ('st', 'stick', 2), ('ask', 'lean asked', 1),
        ('reach', 'lean reached', 1), ('cap', 'cap', 1), ('rail', 'rail (rider)', 1), ('railF', 'rail to face', 1), ('railH', 'rail to face (horiz.)', 1), ('roll', 'roll', 1),
        ('res', 'reserve', 2), ('mg', 'margin', 2), ('vW', 'v through', 2), ('vG', 'v ground', 2), ('sh', 'share', 2), ('Ch', 'Ch', 3),
        ('trm', 'trim', 2), ('g', 'F gravity', 0), ('hull', 'F hull', 0), ('B', 'F buoy', 0), ('P', 'F press', 0), ('fr', 'F fric', 0),
        ('rl', 'F rails', 0), ('fin', 'F fins', 0), ('oth', 'F other', 0), ('Fl', 'F legs on deck', 0), ('Frw', 'F water on rider', 0),
        ('faL', 'fin attack L', 1), ('faR', 'fin attack R', 1), ('faC', 'fin attack C', 1),
        ('yHull', 'M hull', 0), ('yRl', 'M rails', 0), ('yFin', 'M fins', 0), ('yOth', 'M other', 0), ('yWater', 'M water', 0),
        ('yRid', 'M rider', 0), ('yGy', 'M gyro', 1), ('yTot', 'M total', 1)]


def cell_report(name, lines):
    exits = [exit_of(l) for l in lines]
    labs = {}
    for e in exits:
        k = e['lab'] if e and e.get('t') is not None else f"no exit ({str((e or {}).get('end', '?')).split(' at ')[0]})"
        labs[k] = labs.get(k, 0) + 1
    tl = [e['t'] for e in exits if e and e.get('t') is not None]
    print(f'\n#### {name}: {len(lines)} bots; exit at t {med(tl, 2)} s; labels ' + ', '.join(f'{k} {n}' for k, n in sorted(labs.items(), key=lambda kv: -kv[1])))
    ex = [e for e in exits if e and e.get('t') is not None]
    if ex:
        print(f"- at the exit: Δψ_H {med([e['dH'] for e in ex])}, the board's own yaw {med([e['own'] for e in ex])}, the face's turn {med([e['face'] for e in ex])}, Δψ_W {med([e['dW'] for e in ex])}; left on ψ_H {sum(e['leftH'] for e in ex)}, on ψ_W {sum(e['leftW'] for e in ex)}")
    print('\n| term | 0 s | 0.25 s | 0.5 s | 1.0 s | 2.0 s | at the exit | held seconds (0.5 s to the end, bot means) |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- |')
    for key, label, n in KEYS:
        cols = []
        for t in (0, 0.25, 0.5, 1.0, 2.0):
            xs = []
            for l in lines:
                s = l['bot']['samples']
                i = next((j for j, x in enumerate(s) if x['t'] >= t - 1e-6), None)
                if i is not None and s[i]['riding'] and abs(s[i]['t'] - t) < 0.02:
                    xs.append(l['rows'][i].get(key) if key != 'st' else l['steer'][i])
            cols.append(med(xs, n))
        xe = [(e['row'].get(key) if key != 'st' else e['st']) for e in ex]
        held = []
        for l in lines:
            vals = [(r.get(key) if key != 'st' else l['steer'][j]) for j, (r, x) in enumerate(zip(l['rows'], l['bot']['samples'])) if x['riding'] and x['t'] >= 0.5]
            vals = [v for v in vals if v is not None]
            if vals:
                held.append(sum(vals) / len(vals))
        print(f'| {label} | ' + ' | '.join(cols) + f' | {med(xe, n)} | {med(held, n)} |')
    # the limits and the band at the exit
    lims = {}
    bands = {30: {}, 40: {}}
    for e in ex:
        r = e['row']
        lims[r.get('lim')] = lims.get(r.get('lim'), 0) + 1
        if r.get('Ch') is not None:
            v, b = band_place(r['Ch'], r['vW'])
            for rail in (30, 40):
                k = b[rail].split(' ')[0]
                bands[rail][k] = bands[rail].get(k, 0) + 1
    print(f"\n- the nearest limit at the exit: {', '.join(f'{k} {n}' for k, n in lims.items())}")
    print(f"- his place at the exit against 3.8y's band (nearest m/s through the water): 30° rail {bands[30]}; 40° rail {bands[40]}")
    behind = [band_place(e['row']['Ch'], e['row']['vW']) for e in ex if e['row'].get('Ch') is not None]
    gaps = []
    for e in ex:
        r = e['row']
        if r.get('Ch') is None:
            continue
        v, _ = band_place(r['Ch'], r['vW'])
        b = BAND[v][40] or BAND[v][30]
        if b:
            gaps.append(b[0] - r['Ch'])
    print(f"- the step forward to the band's rear edge (40° row, else 30°), where a band exists: {med(gaps, 3)} m on {len(gaps)} of {len(behind)}")


def run(root, arm, waters):
    for water in waters:
        docs = []
        d = os.path.join(root, arm)
        for name in sorted(os.listdir(d)) if os.path.isdir(d) else []:
            if name.startswith(water + '_s') and name.endswith('.json'):
                docs.append(json.load(open(os.path.join(d, name))))
        if not docs:
            continue
        lines = [l for doc in docs for l in lines_of(doc)]
        print(f'\n### {arm}, {water}: {len(docs)} seeds, {len(lines)} bots')
        for psi, comp in ((50, 0), (60, 0), (50, 1), (60, 1)):
            cell = [l for l in lines if l['bot']['psi'] == psi and l['bot']['compress'] == comp]
            cell_report(f"ψ {psi}, {'Compress' if comp else 'tall'}", cell)


def check():
    """§5.3: a level board on a 20.4 deg face at psi 55 deg reads the rail to the face atan(tan 20.4 sin 55)."""
    theta, psi = math.radians(20.4), math.radians(55)
    # The face rises toward -z (uphill u = (0, -1) horizontally): gradient (0, -tan theta).
    gr = (0.0, -math.tan(theta))
    fall = math.atan2(0.0, 1.0)  # downhill +z: heading 0
    hdg = fall + psi  # toward +t = (-uz, ux) = (1, 0): heading +90 deg is +x
    q = (0.0, math.sin(hdg / 2), 0.0, math.cos(hdg / 2))  # yaw about world up, level
    n, h, c, ub, f = frame(q, gr)
    rail = math.degrees(math.atan2(dot(ub, c), dot(ub, n)))
    railh = rail_h(ub, n, f, c)
    want = math.degrees(math.atan(math.tan(theta) * math.sin(psi)))
    print(f'level board: rail to the face (about h, in the face) {rail:.3f} deg; about the horizontal heading {railh:.3f} deg, '
          f'expected atan(tan θ sin ψ) {want:.3f}; c up the face: {c[1] > 0}')
    assert abs(railh - want) < 1e-9 and c[1] > 0 and want < rail < math.degrees(theta)
    # A board rolled about h until it lies flush on the face reads 0 (iterated: the roll moves h a little).
    qq = q
    flush = rail
    for _ in range(8):
        n2, h2, c2, ub2, f2 = frame(qq, gr)
        flush = math.degrees(math.atan2(dot(ub2, c2), dot(ub2, n2)))
        ang = math.radians(flush)
        sn = math.sin(ang / 2)
        x1, y1, z1, w1 = h2[0] * sn, h2[1] * sn, h2[2] * sn, math.cos(ang / 2)
        x2, y2, z2, w2 = qq
        qq = (w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2, w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2, w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2, w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2)
    n2, h2, c2, ub2, f2 = frame(qq, gr)
    flush = math.degrees(math.atan2(dot(ub2, c2), dot(ub2, n2)))
    tilt = math.degrees(math.acos(max(-1.0, min(1.0, dot(ub2, n2)))))
    print(f'flush board (rolled about h by + the reading, 8 times): rail to the face {flush:.6f} deg; its normal {tilt:.3f} deg from n (the pitch left)')
    assert abs(flush) < 1e-4
    # Gravity across: the weight's component up the face is negative (it pulls down the face).
    meta = {'mb': 6.0, 'mr': 75.0, 'dir': 1}
    row = {'t': 0, 'q': list(q), 'gr': list(gr), 'F': {}, 'Frw': [0, 0, 0], 'Fl': [0, 0, 0], 'pH': 55.0, 'pW': 50.0, 'pG': 45.0, 'fh': 0.0, 'sh': 0.5,
           'st': 1.0, 'Y': {'fin': -10.0, 'tot': -1.0}, 'v': [1, 0, 1], 'w': [0, 0, 0]}
    tm = terms(row, meta)
    want_g = -(81.0) * G * math.sin(math.atan(math.tan(theta) * math.sin(psi)))
    print(f"gravity across {tm['g']:.1f} N (expected about {want_g:.1f}: the weight down the face's cross-slope); slip W {tm['bW']} (+ = down the face)")
    assert tm['g'] < 0 and tm['bW'] == 5.0 and tm['yFin'] == -10.0
    print('checks pass')


if __name__ == '__main__':
    if sys.argv[1] == '--check':
        check()
    else:
        root, arm = sys.argv[1], sys.argv[2]
        run(root, arm, sys.argv[3:] or ['today', 'kin'])
