"""3.9q phase 13, amendment U.1-U.3: the water's side grip by the slide, by part, with each part's lever, the conditions,
the coefficients and the closures, read only.

usage: python3 -I p13bins.py <runs dir> <run, e.g. p12/A0> <scripts, comma-separated> [seeds, default 1,...,8] [title]

Placed rides only (the `pp` row's `placed`). Window tS 0.25-1.5 s, standing steps before the fall.
- The low side per ride: sigma = sign(-left_y) at tS 0.25 (rides with |left_y| < sin 3 deg there are left out, counted);
  the slide slip_low = sigma x atan2(rel . left, rel . fwd), + toward the low side; h = -sigma left, the high-side axis.
- Side force by part on h (+ holding the board against the slide down): the `b` row's step means. Lever by part:
  sum(sigma tau_up) / sum(sigma F . left), m from the board's centre of mass, + forward; tau_up T.2c's reconstruction.
- Conditions: V = |vb - w|, along the board; roll against the face asin(h . n) (+ the high-side rail up from the face),
  trim asin(fwd . n) (+ nose up), n from the `b` row's slope; the `p` row's attack `at`; the slope's pull
  (m_b + m_r) g h_y (+ toward the low side). Wetted: `A`, `Lw`, `wA`-`wF`, the wetted beam A / Lw.
- Coefficients: C_A = F / (1/2 rho V^2 A), C_b = F / (1/2 rho V^2 b^2) (each the bin's mean force over its mean dynamic
  term), rho 1025, b 0.464 m (`shape.maxWidth`); C_V = V / sqrt(g b).
- Closures: the system (board and rider) from `vb`, `vr`; the board alone with the `lc` row's contact (F_c = -cf).
- The feet: their side force F_c . h (from `lc` when present, else inferred as phase 12's) and lever
  sum(sigma R_f,up) / sum(sigma F_c . left), R_f,up = R_up - R_L - R_tw (phase 12).
- Post hoc (not registered), with env SIGMA=place: sigma per ride from the tilt at the placement (tS 0), where the
  board lies flat on the face (n . left about 0), so the face's own downhill side; the held rides' own rule (U.2).
  At tS 0.25 the placed boards are mid-rock with the tilt reversed (on every held ride tilted 3 deg or more).
- Post hoc (not registered), with env SIGMA=step: sigma per step, the side the slope pulls to at that step
  (sign(-left_y)); steps with |left_y| < sin 3 deg are left out. Registered (U.1): sigma per ride at tS 0.25.
- U.6 (1): every water part on its own (fins, rails, pressure, added mass, radiation, buoyancy, friction, bed, froth,
  suction), with its mean moment about the board's up toward the low side (sigma tau_up, + turns the nose to the low side).
  U.6 (2): the fins by side from the fins' tap (`fn` rows: per fin the immersed share and `Fn` along its normal, about
  the board's left; on h, -sigma Fn): the low-side fin, the high-side fin, the centre fin, and their sum against the
  `b` row's `Ffin` . h. The system's lateral momentum M a . h and the body's water forces F_body . h per bin (the terms
  that close the water against the pull). Env CMZ: the board's centre of mass z (m, default the flat board's), for
  arm R's rail board (U.6).
"""
import json
import math
import os
import sys

root, RUN = sys.argv[1], sys.argv[2]
SCRIPTS = sys.argv[3].split(',')
SEEDS = [int(x) for x in sys.argv[4].split(',')] if len(sys.argv) > 4 and sys.argv[4] else list(range(1, 9))
TITLE = sys.argv[5] if len(sys.argv) > 5 else ', '.join(SCRIPTS)
DEG = 180 / math.pi
DT = 1 / 60
STEPSIG = os.environ.get('SIGMA') == 'step'
PLACESIG = os.environ.get('SIGMA') == 'place'
G = 9.81
RHO = 1025.0
BEAM = 0.464
CM_TAIL = 1.778 / 2 + float(os.environ.get('CMZ', '-0.05603833454838039'))
PARTS = {  # name: (force keys, ledger parts)
    'fins': (('Ffin',), ('Fin',)), 'rails': (('Frl',), ('Rail',)), 'pressure': (('Fp',), ('P',)),
    'added mass': (('Fam',), ('Am',)), 'radiation': (('Frad',), ('Rad',)), 'buoyancy': (('Fb',), ('B',)),
    'friction': (('Ffr',), ('Fr',)), 'bed': (('Fbed',), ('Bed',)), 'froth': (('Ffro',), ('Fro',)), 'suction': (('Fsuc',), ('Suc',)),
}
LEDGER = {
    'B': ('yB', 'qB', 'mB'), 'P': ('yP', 'qP', 'mP'), 'Am': ('yAm', 'qAm', 'mAm'), 'Rad': ('yRad', 'qRad', 'mRad'),
    'Fr': ('yFr', 'qFr', 'mFr'), 'Bed': ('yBed', 'qBed', 'mBed'), 'Fin': ('yFin', 'qFin', 'mFin'), 'Rail': ('yRail', 'qRail', 'mRl'),
    'Fro': ('yFro', 'qFro', 'mFro'), 'Suc': ('ySuc', 'qSuc', 'mSuc'), 'Rid': ('yRid', 'qRid', 'mRid'),
}
BINS = ((-90, 0, '< 0'), (0, 2, '0-2'), (2, 4, '2-4'), (4, 6, '4-6'), (6, 8, '6-8'), (8, 10, '8-10'), (10, 90, '>= 10'))


def q(xs, p=0.5):
    xs = sorted(x for x in xs if x is not None)
    if not xs:
        return None
    i = (len(xs) - 1) * p
    lo = int(math.floor(i))
    hi = min(lo + 1, len(xs) - 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def f(x, n=1):
    return '-' if x is None else f'{x:.{n}f}'


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def mean(xs):
    xs = [x for x in xs if x is not None]
    return sum(xs) / len(xs) if xs else None


def load(path, script):
    rides = {}
    tag = f'"script":"{script}"'
    for line in open(path):
        if not line.startswith('{"kind":"') or tag not in line:
            continue
        kind = line[9:line.index('"', 9)]
        if kind not in ('w', 'b', 'p', 'lc', 'sh', 'pp', 'summary'):
            continue
        r = json.loads(line)
        rd = rides.setdefault(r['wave'], {})
        if kind in ('summary', 'pp'):
            rd[kind] = r
        else:
            rd.setdefault(kind, {})[round(r['tS'] * 60)] = r
    return rides


def taps(path, script):
    out = {}
    if not os.path.exists(path):
        return out
    tag = f'"script":"{script}"'
    for line in open(path):
        if tag in line:
            r = json.loads(line)
            out[(r['wave'], round(r['tS'] * 60))] = r['f']
    return out


def up_of(w, p, keys, left, fw, up):
    ky, kq, km = keys
    return (w[ky] + p[km] * left[1] - w[kq] * fw[1]) / up[1]


steps, unsigned, rides_n, sig_agree = [], 0, 0, [0, 0]
clos_sys, clos_brd = ([], []), ([], [])
for script in SCRIPTS:
    for seed in SEEDS:
        path = os.path.join(root, RUN, f'big_s{seed}.jsonl')
        if not os.path.exists(path):
            continue
        FT = taps(os.path.join(root, RUN, f'big_s{seed}.fin.jsonl'), script)
        for wave, rd in sorted(load(path, script).items()):
            sm = rd.get('summary') or {}
            if sm.get('stand') is None or not (rd.get('pp') or {}).get('placed'):
                continue
            W_, B_, P_, L_, H_ = rd.get('w', {}), rd.get('b', {}), rd.get('p', {}), rd.get('lc', {}), rd.get('sh', {})
            b15 = B_.get(15)
            if b15 is None:
                continue
            l15 = cross(b15['bu'], b15['bf'])
            if H_:
                # U.2: a held ride's low side is the hold's own sigma (fixed at its first held step); flagged rides
                # (|left_y| < sin 1 deg there) are left out and counted. Its agreement with U.1's tilt at tS 0.25 is counted.
                first = H_[min(H_)]
                if first['flag']:
                    unsigned += 1
                    continue
                sig = first['sig']
                if abs(l15[1]) >= math.sin(3 / DEG):
                    sig_agree[0 if sig == (1 if l15[1] < 0 else -1) else 1] += 1
            elif PLACESIG:
                b0p = B_.get(0)
                l0 = cross(b0p['bu'], b0p['bf']) if b0p else (0, 0, 0)
                if abs(l0[1]) < math.sin(3 / DEG):
                    unsigned += 1
                    continue
                sig = 1 if l0[1] < 0 else -1
            else:
                if abs(l15[1]) < math.sin(3 / DEG):
                    unsigned += 1
                    continue
                sig = 1 if l15[1] < 0 else -1
            rides_n += 1
            tf = sm.get('fellAfterStand')
            kend = 90 if tf is None else min(90, round(tf * 60))
            for k in range(15, kend + 1):
                w, b, p, w0, b0 = W_.get(k), B_.get(k), P_.get(k), W_.get(k - 1), B_.get(k - 1)
                if None in (w, b, p, w0, b0):
                    continue
                up, fw = b['bu'], b['bf']
                left = cross(up, fw)
                if STEPSIG:
                    if abs(left[1]) < math.sin(3 / DEG):
                        continue
                    sig = 1 if left[1] < 0 else -1
                h = [-sig * c for c in left]
                rel = [b['vb'][i] - b['w'][i] for i in range(3)]
                V = math.sqrt(dot(rel, rel))
                va = dot(rel, fw)
                slip = sig * math.atan2(dot(rel, left), max(va, 1e-6)) * DEG
                sl = b.get('sl') or [0, 0]
                nn = [-sl[0], 1.0, -sl[1]]
                nl = math.sqrt(dot(nn, nn))
                n = [c / nl for c in nn]
                mb, mr = b['mb'], b['mr']
                e = {'slip': slip, 'V': V, 'va': va, 'roll': math.asin(max(-1, min(1, dot(h, n)))) * DEG,
                     'trim': math.asin(max(-1, min(1, dot(fw, n)))) * DEG, 'at': p.get('at'), 'pull': (mb + mr) * G * h[1],
                     'A': p.get('A'), 'Lw': p.get('Lw'), 'wA': p.get('wA'), 'wF': p.get('wF'), 'k': k,
                     'ride': (script, seed, wave), 'f2': tf is not None and tf <= 2}
                Fw = [0.0, 0.0, 0.0]
                for part, (fk, lk) in PARTS.items():
                    F = [sum(b[x][i] for x in fk) for i in range(3)]
                    Fw = [Fw[i] + F[i] for i in range(3)]
                    e[part] = dot(F, h)
                    e[part + '|L'] = sig * dot(F, left)
                    e[part + '|T'] = sig * sum(up_of(w, p, LEDGER[x], left, fw, up) for x in lk)
                e['water'] = dot(Fw, h)
                e['water|L'] = sig * dot(Fw, left)
                e['water|T'] = sum(e[pt + '|T'] for pt in PARTS)
                # closures: the system, and the board alone with the measured contact
                ab = [(b['vb'][i] - b0['vb'][i]) / DT for i in range(3)]
                ar = [(b['vr'][i] - b0['vr'][i]) / DT for i in range(3)]
                Fbody = [b['Fbod'][i] + b['Fhd'][i] for i in range(3)]
                ysys = [mb * ab[i] + mr * ar[i] - Fbody[i] + (mb + mr) * G * (1 if i == 1 else 0) for i in range(3)]
                clos_sys[0].append(dot(Fw, h))
                clos_sys[1].append(dot(ysys, h))
                e['Mah'] = sum((mb * ab[i] + mr * ar[i]) * h[i] for i in range(3))
                e['Fbh'] = dot(Fbody, h)
                ft = FT.get((wave, k))
                if ft is not None and len(ft) == 3:
                    lo_i, hi_i = (0, 1) if sig == 1 else (1, 0)
                    for nm, i in (('Low', lo_i), ('High', hi_i), ('Ctr', 2)):
                        e['fin' + nm] = -sig * ft[i][8]
                        e['imm' + nm] = ft[i][0]
                        e['att' + nm] = sig * ft[i][7]
                    c = ft[2]
                    if c[3] and c[3] > 1:
                        e['ctrC'], e['ctrR'], e['ctrF'] = (sig * math.atan2(c[j], c[3]) * DEG for j in (4, 5, 6))
                lc = L_.get(k)
                rid = sig * up_of(w, p, LEDGER['Rid'], left, fw, up)
                RL = sig * -w['low'] * (w['turn'] - w0['turn']) / DT
                Rtw = sig * (w['jTw'] / (w['sH'] * w['uy']) if w.get('sH') else 0.0)
                e['Rf|T'] = rid - RL - Rtw
                if lc is not None:
                    Fc = [-c for c in lc['cf']]
                    ybrd = [mb * ab[i] - Fc[i] + mb * G * (1 if i == 1 else 0) for i in range(3)]
                    clos_brd[0].append(dot(Fw, h))
                    clos_brd[1].append(dot(ybrd, h))
                    e['feet'] = dot(Fc, h)
                    e['feet|L'] = sig * dot(Fc, left)
                    e['feetSrc'] = 'lc'
                else:
                    Fc = [mb * (ab[i] + G * (1 if i == 1 else 0)) - Fw[i] for i in range(3)]
                    e['feet'] = dot(Fc, h)
                    e['feet|L'] = sig * dot(Fc, left)
                    e['feetSrc'] = 'inferred'
                sh = H_.get(k)
                if sh is not None:
                    e['tgt'] = abs(sh['tgt'])
                    e['tau'] = sig * sh['tau']
                    e['dw'] = abs(sh['wA'] - sh['wB']) * DEG
                    e['sat'] = sh['sat']
                    if sh.get('mode') == 'sys':
                        e['slipS'] = sig * sh['slip']
                steps.append(e)


def ols(xs, ys):
    sxx = sum(x * x for x in xs)
    if not sxx:
        return None, None
    k = sum(x * y for x, y in zip(xs, ys)) / sxx
    sst = sum(y * y for y in ys)
    return k, (1 - sum((y - k * x) ** 2 for x, y in zip(xs, ys)) / sst) if sst else None


LOWSIDE = ('per step, the side the slope pulls to (post hoc; SIGMA=step)' if STEPSIG else
           ("per ride at the placement, tS 0, where the board lies flat on the face, so the face's own downhill side "
            "(post hoc; SIGMA=place; the held rides' own rule)") if PLACESIG else 'per ride at tS 0.25 (registered, U.1)')
print(f'# 3.9q phase 13: the side grip by the slide, {TITLE} (amendment U; `tools/p13bins.py`)\n')
print(f"`{RUN}`, scripts {SCRIPTS}, Big seeds {SEEDS}, A0, 8 s; placed rides, tS 0.25-1.5 s, standing. Rides read {rides_n}; "
      f"left out (a tilt under 3 deg where the low side is taken, or a flagged hold): {unsigned}. Steps {len(steps)}. "
      f"The low side: {LOWSIDE}."
      + (f" Held rides take the hold's own sigma (U.2; flagged rides left out, counted above); it agrees with U.1's tilt at tS 0.25 on {sig_agree[0]} of {sum(sig_agree)} held rides tilted 3 deg or more." if sum(sig_agree) else '') + '\n')
print('## The closures (U.1, U.3)\n')
print('| closure | steps | slope of the momentum side on the water side (through the origin) | R2 | residual on h, p50 / p90 abs, N |')
print('|---|---|---|---|---|')
for lab, (xs, ys) in (('the system: (m_b a_b + m_r a_r + M g - F_body) . h against sum F_water . h', clos_sys),
                      ('the board alone: (m_b (a_b + g) - F_c) . h against sum F_water . h, F_c = -cf', clos_brd)):
    if not xs:
        print(f'| {lab} | 0 | - | - | - |')
        continue
    k, r2 = ols(xs, ys)
    res = [abs(y - x) for x, y in zip(xs, ys)]
    print(f'| {lab} | {len(xs)} | {f(k, 3)} | {f(r2, 4)} | {f(q(res))} / {f(q(res, .9))} |')
print()

PARTN = list(PARTS) + ['water']


def table(groups, label):
    print(f'### Side force by part (+ toward the high side, holding the board against the slide down), {label}: mean N\n')
    print('| ' + label + ' | steps | slide p50, deg | ' + ' | '.join(PARTN) + ' | water p50 | the slope\'s pull, mean N | water minus pull | '
          'the system\'s M a . h | the body\'s water F_body . h |')
    print('|---' * (len(PARTN) + 8) + '|')
    for nm, g in groups:
        if not g:
            continue
        m = {pt: mean([e[pt] for e in g]) for pt in PARTN}
        pull = mean([e['pull'] for e in g])
        print(f"| {nm} | {len(g)} | {f(q([e['slip'] for e in g]))} | " + ' | '.join(f(m[pt]) for pt in PARTN)
              + f" | {f(q([e['water'] for e in g]))} | {f(pull)} | {f(m['water'] - pull)} | {f(mean([e['Mah'] for e in g]))} | {f(mean([e['Fbh'] for e in g]))} |")
    print()
    print(f'### Moment about the board\'s up by part, {label}: mean N m, + turning the nose toward the low side\n')
    print('| ' + label + ' | ' + ' | '.join(PARTN) + ' | the feet (R_f) |')
    print('|---' * (len(PARTN) + 2) + '|')
    for nm, g in groups:
        if not g:
            continue
        print(f"| {nm} | " + ' | '.join(f(mean([e[pt + '|T'] for e in g])) for pt in PARTN) + f" | {f(mean([e['Rf|T'] for e in g]))} |")
    print()
    gf = [(nm, [e for e in g if 'finLow' in e]) for nm, g in groups]
    if any(g for _, g in gf):
        print(f'### The fins by side from the fins\' tap, {label}: mean side force on h, N (+ up the face, toward the high side), and immersed share p50\n')
        print('| ' + label + ' | steps | low-side fin | high-side fin | centre fin | the side pair | the three (tap) | `Ffin` . h (`b` row) | '
              'immersed: low / high / centre | each fin\'s attack p50, deg, + moving toward the low side (pushed up the face): low / high / centre |')
        print('|---' * 10 + '|')
        allf0 = [e for _, g in gf for e in g]
        for nm, g in gf + [('abs slide < 1 (U.6 (2))', [e for e in allf0 if abs(e['slip']) < 1]), ('all', allf0)]:
            if not g:
                continue
            lo, hi, ce = (mean([e['fin' + x] for e in g]) for x in ('Low', 'High', 'Ctr'))
            print(f"| {nm} | {len(g)} | {f(lo)} | {f(hi)} | {f(ce)} | {f(lo + hi)} | {f(lo + hi + ce)} | {f(mean([e['fins'] for e in g]))} | "
                  f"{f(q([e['immLow'] for e in g]), 2)} / {f(q([e['immHigh'] for e in g]), 2)} / {f(q([e['immCtr'] for e in g]), 2)} | "
                  f"{f(q([e['attLow'] for e in g]))} / {f(q([e['attHigh'] for e in g]))} / {f(q([e['attCtr'] for e in g]))} |")
        print(f'\n**The centre fin\'s slide by source,** {label} (the tap: its velocity across its chord over along, deg, + toward the low side): '
              'the board\'s centre\'s own slide, the yaw rate\'s part at the fin, the flow\'s difference between the fin and the centre\n')
        print('| ' + label + ' | the centre\'s slide (tap), p50 | the yaw\'s part, p50 | the flow\'s part, p50 | sum, p50 | the fin\'s attack, p50 |')
        print('|---' * 6 + '|')
        for nm, g in gf:
            g = [e for e in g if 'ctrC' in e]
            if not g:
                continue
            print(f"| {nm} | {f(q([e['ctrC'] for e in g]))} | {f(q([e['ctrR'] for e in g]))} | {f(q([e['ctrF'] for e in g]))} | "
                  f"{f(q([e['ctrC'] + e['ctrR'] + e['ctrF'] for e in g]))} | {f(q([e['attCtr'] for e in g]))} |")
        allf = [e for _, g in gf for e in g]
        k, r2 = ols([e['fins'] for e in allf], [e['finLow'] + e['finHigh'] + e['finCtr'] for e in allf])
        print(f"\n- The tap's three fins on the `b` row's `Ffin` . h (through the origin): slope {f(k, 3)}, R2 {f(r2, 4)}, {len(allf)} steps.\n")
    print(f'### Levers by part, {label}: m from the board\'s centre of mass (0.833 m from the tail), + forward\n')
    print('| ' + label + ' | ' + ' | '.join(PARTN) + ' | the feet | water: from the tail, m | water: over the wetted length | fins: over the wetted length |')
    print('|---' * (len(PARTN) + 5) + '|')
    for nm, g in groups:
        if not g:
            continue
        lev = {}
        for pt in PARTN + ['feet']:
            sF = sum(e[pt + '|L'] for e in g)
            sT = sum(e[(pt if pt != 'feet' else 'Rf') + '|T'] for e in g)
            lev[pt] = sT / sF if abs(sF) > 1e-6 * len(g) and abs(sF / len(g)) > 2 else None
        Lw = q([e['Lw'] for e in g])
        xt = lev['water'] + CM_TAIL if lev['water'] is not None else None
        xf = lev['fins'] + CM_TAIL if lev['fins'] is not None else None
        print(f"| {nm} | " + ' | '.join(f(lev[pt], 2) for pt in PARTN) + f" | {f(lev['feet'], 2)} | {f(xt, 2)} | "
              f"{f(xt / Lw if xt is not None and Lw else None, 2)} | {f(xf / Lw if xf is not None and Lw else None, 2)} |")
    print()
    print(f'### The conditions and the coefficient form, {label}\n')
    print('| ' + label + ' | V through the water, p50 m/s | along the board | C_V = V / sqrt(g b) | roll against the face, p50 deg (+ high rail up) | '
          'trim against the face, p50 deg | the p row\'s attack `at`, p50 deg | wetted area A, p50 m2 | wetted length Lw, m | wetted span from the tail, m | '
          'wetted beam A / Lw, m | C_A = F / (q A), the water | C_A, the fins | C_b = F / (q b2), the water |')
    print('|---' * 14 + '|')
    for nm, g in groups:
        if not g:
            continue
        qa = mean([0.5 * RHO * e['V'] ** 2 * e['A'] for e in g if e['A']])
        qb = mean([0.5 * RHO * e['V'] ** 2 * BEAM ** 2 for e in g])
        mw = mean([e['water'] for e in g])
        mf = mean([e['fins'] for e in g])
        A = q([e['A'] for e in g])
        Lw = q([e['Lw'] for e in g])
        print(f"| {nm} | {f(q([e['V'] for e in g]), 2)} | {f(q([e['va'] for e in g]), 2)} | {f(q([e['V'] / math.sqrt(G * BEAM) for e in g]), 2)} | "
              f"{f(q([e['roll'] for e in g]))} | {f(q([e['trim'] for e in g]))} | {f(q([e['at'] for e in g]))} | {f(A, 3)} | {f(Lw, 2)} | "
              f"{f(q([e['wA'] for e in g]), 2)}-{f(q([e['wF'] for e in g]), 2)} | {f(A / Lw if A and Lw else None, 3)} | "
              f"{f(mw / qa if qa else None, 3)} | {f(mf / qa if qa else None, 3)} | {f(mw / qb if qb else None, 3)} |")
    print()


groups = [(lab, [e for e in steps if lo <= e['slip'] < hi]) for lo, hi, lab in BINS]
table(groups, 'slide bin, deg toward the low side')
# the balance slide: interpolate (bin's mean slide, water - pull) across the first sign change from 0 deg up
pts = [(mean([e['slip'] for e in g]), mean([e['water'] for e in g]) - mean([e['pull'] for e in g]), len(g)) for lab, g in groups[1:] if len(g) >= 20]
cross_at = None
for (x0, y0, _), (x1, y1, _) in zip(pts, pts[1:]):
    if y0 < 0 <= y1:
        cross_at = x0 + (0 - y0) * (x1 - x0) / (y1 - y0)
        break
if cross_at is None and pts and pts[0][1] >= 0:
    print(f'- **The balance slide:** the water already meets the pull in the first bin with 20 or more steps (mean slide {f(pts[0][0])} deg).')
elif cross_at is None:
    print('- **The balance slide:** the water\'s mean side force does not reach the pull in any bin with 20 or more steps.')
else:
    print(f'- **The balance slide** (the water\'s mean side force reaches the slope\'s mean pull; bins with 20 or more steps, linear between '
          f'the bins\' mean slides): **{f(cross_at)} deg**.')
fs = {e['feetSrc'] for e in steps}
print(f"- The feet's side force from: {sorted(fs)}.")
if any('tgt' in e for e in steps):
    print('\n## The held rides by target (U.2)\n')
    print('| target, deg | rides | fell within 2 s | steps | achieved slide (the board\'s own) p50 (p10 / p90), deg | the system\'s (U.7), p50 (p10 / p90) | the hand\'s moment toward the slide, p50 (p25 / p75) N m | the hand\'s |dw| per step, p50 (p90) deg/s | saturated, % of steps |')
    print('|---|---|---|---|---|---|---|---|---|')
    for t in sorted({e['tgt'] for e in steps if 'tgt' in e}):
        g = [e for e in steps if e.get('tgt') == t]
        rr = {e['ride']: e['f2'] for e in g}
        print(f"| {f(t, 0)} | {len(rr)} | {sum(rr.values())} | {len(g)} | {f(q([e['slip'] for e in g]))} ({f(q([e['slip'] for e in g], .1))} / {f(q([e['slip'] for e in g], .9))}) | "
              f"{f(q([e['slipS'] for e in g if 'slipS' in e]))} ({f(q([e['slipS'] for e in g if 'slipS' in e], .1))} / {f(q([e['slipS'] for e in g if 'slipS' in e], .9))}) | "
              f"{f(q([e['tau'] for e in g]))} ({f(q([e['tau'] for e in g], .25))} / {f(q([e['tau'] for e in g], .75))}) | "
              f"{f(q([e['dw'] for e in g]))} ({f(q([e['dw'] for e in g], .9))}) | {f(sum(e['sat'] for e in g) / len(g) * 100, 0)} |")
    print()
    print('### The held rides by target: the side grip, the pull and the levers\n')
    print('| target, deg | water, mean N | fins | radiation | added mass | buoyancy | the slope\'s pull | water minus pull | M a . h | '
          'the centre fin\'s attack p50, deg | the side fins\' attack (low / high) p50 | the water\'s lever, m | the fins\' lever | the feet\'s lever |')
    print('|---' * 14 + '|')
    for t in sorted({e['tgt'] for e in steps if 'tgt' in e}):
        g = [e for e in steps if e.get('tgt') == t]

        def lev(pt):
            sF = sum(e[pt + '|L'] for e in g)
            return sum(e[(pt if pt != 'feet' else 'Rf') + '|T'] for e in g) / sF if abs(sF / len(g)) > 2 else None
        m = {pt: mean([e[pt] for e in g]) for pt in ('water', 'fins', 'radiation', 'added mass', 'buoyancy', 'pull', 'Mah')}
        ga = [e for e in g if 'attCtr' in e]
        print(f"| {f(t, 0)} | {f(m['water'])} | {f(m['fins'])} | {f(m['radiation'])} | {f(m['added mass'])} | {f(m['buoyancy'])} | {f(m['pull'])} | "
              f"{f(m['water'] - m['pull'])} | {f(m['Mah'])} | {f(q([e['attCtr'] for e in ga]))} | {f(q([e['attLow'] for e in ga]))} / {f(q([e['attHigh'] for e in ga]))} | "
              f"{f(lev('water'), 2)} | {f(lev('fins'), 2)} | {f(lev('feet'), 2)} |")
    print()
