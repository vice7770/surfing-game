"""3.9q phase 21, amendment AD.3 controls 2-3 and AD.4's read of the aim itself, from the `oa` rows and the `lq` rows'
`am` field (`OFFAIM`, with `AIMHOLD=roll`). Read only.

usage: python3 -I p21off.py <runs dir> <run> <scripts, comma-separated> <seeds, comma-separated>

Controls, on every row of the run's scripts (every standing held step, all of the ride):
  2. on every `lq` row with an `am` field of its own tick: raw1 = raw0 - T + off within 2e-9 rad; T recomputed from the
     row's k0, xh, rx (states 0, 1) within phase 19's rounding bound; sent1 = clamp(raw1, lo, hi); the row's `raw` and
     `sent` equal raw1 and sent1 within 1e-7; raw0 closes with every term within the rounding bound; fc = sent1; on
     consecutive ticks the next row's fp = sent1; ar = -raw1.
  3. on every `oa` row: I and dI are 0 before tS 0.5 s; |dI| <= R dt; I = clamp(the ride's previous row's I + dI, +-C)
     within 2e-6 deg; the mode agrees with the law (0: dI = clamp(K_I err dt, +-R dt) and no freeze; 1: dI 0 with the
     freeze's condition on the growth's side; 2: the ankle past 96 N m on I's side and dI the bleed); the next tick's
     `off` = -side I pi/180 within 3e-8 rad; the side equals the `bd` row's `ss` where it has one.
The aim by window (U.7's rides, standing steps to the fall or 4 s; pooled over 0.5-3 and 1-4 s too): theta (the leg line less the rider's 0.2 s mean
force line, plane A), the error, I, the ankle's torque toward the face, and the shares frozen, bleeding and at the cap;
the command (deg, + toward the face): T, u_I, sent0, sent1, the terms by group.
"""
import json
import math
import os
import sys

root, run, scripts, seeds = sys.argv[1], sys.argv[2], sys.argv[3].split(','), sys.argv[4].split(',')
DEG = 180 / math.pi
DT = 1 / 60
KI, RATE, CAP, FROM, FREEZE, SOLE = 1.0, 4.0, 10.0, 0.5, 86.0, 96.0
HELD = (0, 1)
WINS = (('0-0.5 s', 0, 29), ('0.5-1 s', 30, 59), ('1-2 s', 60, 119), ('2-3 s', 120, 180), ('3-4 s', 181, 240),
        ('0.5-3 s pooled', 30, 180), ('1-4 s pooled', 60, 240))
GROUPS = (('roll', (0, 1)), ('bank', (2, 3)), ('yaw', (4, 5)), ('twist', (6, 7)), ('lags', (8, 9)))


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def unit(v):
    m = math.sqrt(dot(v, v))
    return [x / m for x in v]


def axes(b):
    sx, sz = b['sl']
    n = unit([-sx, 1, -sz])
    s = unit([(1 if i == 1 else 0) - n[1] * n[i] for i in range(3)])
    return n, s


def q(xs, p=0.5):
    if not xs:
        return None
    xs = sorted(xs)
    i = p * (len(xs) - 1)
    lo = int(math.floor(i))
    hi = min(lo + 1, len(xs) - 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def tri(xs, d=2):
    if not xs:
        return '-'
    return f'{q(xs):.{d}f} ({q(xs, .1):.{d}f} / {q(xs, .9):.{d}f})'


def share(xs):
    return '-' if not xs else f'{100 * sum(xs) / len(xs):.0f} %'


ROWS = (
    ('th', 'theta: the leg line less the rider\'s 0.2 s mean force line (plane A), deg'),
    ('err', 'the error, target less theta, deg'),
    ('I', 'the integral I, deg of rest toward the face'),
    ('aTf', 'the ankle\'s torque toward the face, N m (the sole 96)'),
    ('T', 'the roll term taken out, T'),
    ('uI', 'the aim added, u_I'),
    ('sent0', 'the original command sent (clamped)'),
    ('sent1', 'the rewritten command sent (clamped)'),
    ('g_roll', 'the roll term (phi, phi-dot), as the tick formed it'),
    ('g_bank', 'the bank term (theta, theta-dot)'),
    ('g_yaw', 'the yaw term (r, beta)'),
    ('g_twist', 'the twist term (theta_t, omega_u)'),
    ('g_lags', 'the lags\' term (delta, tau_a)'),
    ('b0', 'less the bias, -b0'),
)
SHARES = (('frz', 'frozen (mode 1)'), ('bld', 'bleeding (mode 2)'), ('cap', 'I at its cap (|I| >= C - 1e-6)'),
          ('p86', 'ankle toward the face 86 N m or more'), ('p96', 'ankle toward the face past 96 N m'))

print(f'# 3.9q phase 21: the offset aim (amendment AD; `tools/p21off.py`), `{run}`\n')
print(f'Big seeds {", ".join(seeds)}; U.7\'s rides for the windows; every row for the controls. Degrees, + toward the '
      f'face. p50 (p10 / p90). The law: K_I {KI} 1/s, R {RATE} deg/s, C {CAP} deg, from tS {FROM} s, frozen at '
      f'{FREEZE:.0f} N m, bled past {SOLE:.0f} N m.\n')
for sc in scripts:
    O = {w[0]: {k: [] for k, _ in ROWS + SHARES} for w in WINS}
    c = dict(rows=0, own=0, rawT=0, Tre=0, clamp=0, rowraw=0, rowsent=0, close=0, fc=0, fp=0, fpn=0, ar=0, maxT=0.0,
             oa=0, pre=0, prebad=0, rate=0, Ilaw=0, maxI=0.0, mode=0, modebad=[], offn=0, offok=0, maxoff=0.0, side=0,
             siden=0, nooff=0, tgt=None, peak=0.0, n96=0, n86=0)
    nride = 0
    tag = f'"script":"{sc}",'
    for seed in seeds:
        base = os.path.join(root, run, f'big_s{seed}')
        rides = {}
        for line in open(base + '.jsonl'):
            if tag not in line or not line.startswith('{"kind":"'):
                continue
            kind = line[9:line.index('"', 9)]
            if kind not in ('b', 'lq', 'oa', 'bd', 'summary', 'pp'):
                continue
            r = json.loads(line)
            if r.get('script') != sc:
                continue
            rd = rides.setdefault(r['wave'], {})
            if kind in ('summary', 'pp'):
                rd[kind] = r
            elif kind in ('lq', 'oa'):
                rd.setdefault(kind + 's', []).append(r)
            else:
                rd.setdefault(kind, {})[round(r['tS'] * 60)] = r
        for wave, rd in rides.items():
            # Control 2: every lq row, in order.
            prev = None
            offByTk = {}
            for lq in rd.get('lqs', []):
                a = lq.get('am')
                if a is None:
                    continue
                c['rows'] += 1
                if 'off' not in a:
                    c['nooff'] += 1
                    continue
                offByTk[a['tk']] = a['off']
                if a['tk'] != lq['tk']:
                    prev = None
                    continue
                c['own'] += 1
                n = lq['n']
                rx, xh, k0 = lq['rx'], lq['xh'], lq['k0']
                terms = [-k0[j] * (xh[j] - rx[j]) for j in range(n)]
                bound = sum(5e-7 * abs(xh[j] - rx[j]) + abs(k0[j]) * 1e-7 for j in range(n)) + 1.5e-7
                hbound = sum(5e-7 * abs(xh[j] - rx[j]) + abs(k0[j]) * 1e-7 for j in HELD) + 1e-9
                Tre = sum(terms[j] for j in HELD)
                e = abs(a['raw1'] - (a['raw0'] - a['term'] + a['off']))
                c['rawT'] += e <= 2e-9
                c['maxT'] = max(c['maxT'], e)
                c['Tre'] += abs(Tre - a['term']) <= hbound
                c['clamp'] += abs(a['sent1'] - max(lq['lo'], min(lq['hi'], a['raw1']))) <= 1e-9
                c['rowraw'] += abs(lq['raw'] - a['raw1']) <= 1e-7
                c['rowsent'] += abs(lq['sent'] - a['sent1']) <= 1e-7
                total = lq['ru'][0] - lq['b0'] + sum(terms) + (lq.get('pl') or 0)
                c['close'] += abs(total - a['raw0']) <= bound
                c['fc'] += abs(a['fc'] - a['sent1']) <= 1e-9
                c['ar'] += a['ar'] is not None and abs(a['ar'] + a['raw1']) <= 1e-9
                if prev is not None and a['tk'] == prev['tk'] + 1:
                    c['fpn'] += 1
                    c['fp'] += a['fp'] is not None and abs(a['fp'] - prev['sent1']) <= 1e-9
                prev = a
            # Control 3: every oa row, in order.
            pI = 0.0
            BD = rd.get('bd', {})
            for oa in rd.get('oas', []):
                c['oa'] += 1
                tS, dI, I, mode, aTf, err, sat, side = oa['tS'], oa['dI'], oa['I'], oa['mode'], oa['aTf'], oa['err'], oa['sat'], oa['side']
                c['peak'] = max(c['peak'], aTf)
                if tS < FROM - 1e-9:
                    c['pre'] += 1
                    c['prebad'] += not (I == 0 and dI == 0)
                c['rate'] += abs(dI) <= RATE * DT + 1e-6
                want = max(-CAP, min(CAP, pI + dI))
                c['Ilaw'] += abs(I - want) <= 2e-6
                c['maxI'] = max(c['maxI'], abs(I - want))
                if tS >= FROM - 1e-9:
                    c['mode'] += 1
                    free = max(-RATE * DT, min(RATE * DT, KI * err * DT))
                    ok = False
                    if mode == 2:
                        ok = (pI > 0 and aTf > SOLE and abs(dI + min(pI, RATE * DT)) <= 2e-6) or (pI < 0 and aTf < -SOLE and abs(dI - min(-pI, RATE * DT)) <= 2e-6)
                    elif mode == 1:
                        ok = dI == 0 and ((free > 0 and (aTf >= FREEZE or sat > 0)) or (free < 0 and (aTf <= -FREEZE or sat < 0)))
                    else:
                        frz = (free > 0 and (aTf >= FREEZE or sat > 0)) or (free < 0 and (aTf <= -FREEZE or sat < 0))
                        bld = (pI > 0 and aTf > SOLE) or (pI < 0 and aTf < -SOLE)
                        ok = not bld and (abs(dI - free) <= 3e-6 or (frz and abs(free) <= 3e-6))
                    if not ok and len(c['modebad']) < 5:
                        c['modebad'].append((seed, wave, tS, mode, dI, err, aTf, sat, pI))
                    c['modebad_n'] = c.get('modebad_n', 0) + (not ok)
                nx = offByTk.get(oa['tk'] + 1)
                if nx is not None:
                    c['offn'] += 1
                    e = abs(nx - (-side * I / DEG))
                    c['offok'] += e <= 3e-8
                    c['maxoff'] = max(c['maxoff'], e)
                bd = BD.get(round(tS * 60))
                if bd is not None and bd.get('ss') is not None:
                    c['siden'] += 1
                    c['side'] += bd['ss'] == side
                c['tgt'] = oa['off'] + err
                pI = I
            # The windows: U.7's rides.
            sm = rd.get('summary') or {}
            if sm.get('stand') is None or not (rd.get('pp') or {}).get('placed'):
                continue
            B = rd.get('b', {})
            if 0 not in B or abs(cross(B[0]['bu'], B[0]['bf'])[1]) < math.sin(3 / DEG):
                continue
            nride += 1
            n0, s0 = axes(B[0])
            ss = 1 if dot(cross(B[0]['bu'], B[0]['bf']), s0) >= 0 else -1
            tf = sm.get('fellAfterStand')
            kend = 240 if tf is None else min(240, round(tf * 60) - 1)
            LQ = {round(lq['tS'] * 60): lq for lq in rd.get('lqs', [])}
            OA = {round(oa['tS'] * 60): oa for oa in rd.get('oas', [])}
            F = -ss * DEG
            for k in range(0, kend + 1):
                outs = [O[w[0]] for w in WINS if w[1] <= k <= w[2]]
                oa = OA.get(k)
                if oa is not None:
                    for o in outs:
                        o['th'].append(oa['off']); o['err'].append(oa['err']); o['I'].append(oa['I']); o['aTf'].append(oa['aTf'])
                        o['frz'].append(oa['mode'] == 1); o['bld'].append(oa['mode'] == 2); o['cap'].append(abs(oa['I']) >= CAP - 1e-6)
                        o['p86'].append(oa['aTf'] >= FREEZE); o['p96'].append(oa['aTf'] > SOLE)
                lq = LQ.get(k)
                if lq is None or lq.get('am') is None or lq['am']['tk'] != lq['tk']:
                    continue
                a = lq['am']
                n = lq['n']
                rx, xh, k0 = lq['rx'], lq['xh'], lq['k0']
                terms = [-k0[j] * (xh[j] - rx[j]) for j in range(n)]
                for o in outs:
                    o['T'].append(F * a['term']); o['uI'].append(F * a.get('off', 0)); o['sent0'].append(F * a['sent0']); o['sent1'].append(F * a['sent1'])
                    for key, (name, idx) in zip(('g_roll', 'g_bank', 'g_yaw', 'g_twist', 'g_lags'), GROUPS):
                        o[key].append(F * sum(terms[j] for j in idx))
                    o['b0'].append(-F * lq['b0'])
    print(f'## `{sc}`: {nride} rides read for the windows; the target read back from the rows {c["tgt"]:.4f} deg\n' if c['tgt'] is not None else f'## `{sc}`: {nride} rides; no `oa` rows\n')
    print(f'Control 2 over {c["rows"]} rows with a rewrite ({c["own"]} of their own tick; {c["nooff"]} without `off`): '
          f'raw1 = raw0 - T + off on {c["rawT"]} (largest {c["maxT"]:.1e}); T recomputed on {c["Tre"]}; sent1 = clamp on '
          f'{c["clamp"]}; raw on {c["rowraw"]}, sent on {c["rowsent"]}; raw0 closes on {c["close"]}; fc on {c["fc"]}; '
          f'fp on {c["fp"]} of {c["fpn"]}; ar on {c["ar"]}.')
    print(f'Control 3 over {c["oa"]} `oa` rows: before tS {FROM} s {c["pre"]} rows, {c["prebad"]} with I or dI not 0; '
          f'|dI| <= R dt on {c["rate"]}; I = clamp(previous + dI) on {c["Ilaw"]} (largest {c["maxI"]:.1e}); the mode agrees '
          f'on {c["mode"] - c.get("modebad_n", 0)} of {c["mode"]}{" (first misses " + str(c["modebad"]) + ")" if c["modebad"] else ""}; '
          f'the next tick\'s off on {c["offok"]} of {c["offn"]} (largest {c["maxoff"]:.1e}); the side = `bd` ss on '
          f'{c["side"]} of {c["siden"]}. The ankle toward the face, largest {c["peak"]:.1f} N m.\n')
    print('| quantity | ' + ' | '.join(f'{w[0]} (n {len(O[w[0]]["th"])})' for w in WINS) + ' |')
    print('|---|' + '---|' * len(WINS))
    for key, label in ROWS:
        print(f'| {label} | ' + ' | '.join(tri(O[w[0]][key], 1 if key in ('aTf',) else 2) for w in WINS) + ' |')
    for key, label in SHARES:
        print(f'| {label} | ' + ' | '.join(share(O[w[0]][key]) for w in WINS) + ' |')
    print()
