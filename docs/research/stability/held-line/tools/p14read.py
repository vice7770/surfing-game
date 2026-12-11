"""3.9q phase 14, amendment V: the held bank's read (V.5's controls 3-5, V.6's reads, V.7's rule). Read only.

usage: python3 -I p14read.py <runs dir> <run> <scripts, comma-separated> <seeds, comma-separated>

Rides: placed, standing (`summary.stand`), with a `b` row at tS 0 tilted 3 deg or more across the fall line there (the face's
low side defined: U.7's 15 rides; the rest are counted and left out). Steps: standing (before `fellAfterStand`), tS 0.25-3 s
(k 15-180), unless said. The face's axes per step from the `b` row (V.1): n = normalise(-slX, 1, -slZ),
s = normalise(y - (y.n) n), t = n x s; beta = atan2(bu.s, bu.n), + with the downhill rail up.

The bank hand (V.2c) turns the board about t; its moment `qHb` (+ raises beta), split into its roll part about the board's
long axis f (`qH`, the roll ledger's datum) and its pitch part about the board's -left (`mH`, the pitch ledger's datum).
Moments about f are shown x sign(f.t) and moments about -left x sign(-left.t), so + banks the board INTO the face
(raises beta): per axis the hand, the coupling's residual (`qRid`, `mRid`; the feet's measured `mFt` beside the pitch),
the water (`qB`..`qSuc`, `mB`..`mSuc`), the gyroscopic term, and the board's own `qAct`, `mAct`. The yaw hand's roll part
is `sh.tau` x f_y.

Along s (on the face, ff >= 0.2): the board's water by part, the body's water (`Fbod` + `Fhd`, the step means), gravity
on board and rider, and the system's M a.s from the `vb`, `vr` differences (the coordinator's `tools/p13bank.py`).
"""
import json
import math
import os
import sys

root, run, scripts, seeds = sys.argv[1], sys.argv[2], sys.argv[3].split(','), [int(x) for x in sys.argv[4].split(',')]
G, DT, DEG = 9.81, 1 / 60, 180 / math.pi
IB = [[0.4258658616990128, 0.0, 0.0], [0.0, 0.4494053898546335, -0.009407104443640556], [0.0, -0.009407104443640556, 0.026205078447844657]]
PARTS = (('fins', ('Ffin',)), ('rails', ('Frl',)), ('pressure', ('Fp',)), ('added mass', ('Fam',)), ('radiation', ('Frad',)),
         ('buoyancy', ('Fb',)), ('friction', ('Ffr',)), ('bed, froth, suction', ('Fbed', 'Ffro', 'Fsuc')), ('body', ('Fbod', 'Fhd')))
QW = ('qB', 'qP', 'qAm', 'qRad', 'qFr', 'qBed', 'qFin', 'qRail', 'qFro', 'qSuc')
TIMES = (1, 2, 3, 4, 6, 8)


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def unit(a):
    m = math.sqrt(dot(a, a))
    return [x / m for x in a]


def q(xs, p=0.5):
    xs = sorted(x for x in xs if x is not None)
    if not xs:
        return None
    i = (len(xs) - 1) * p
    lo = int(i)
    hi = min(lo + 1, len(xs) - 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def mean(xs):
    xs = [x for x in xs if x is not None]
    return sum(xs) / len(xs) if xs else None


def f(x, n=1):
    return '-' if x is None else f'{x:.{n}f}'


def tri(xs, n=1):
    return f'{f(q(xs, .5), n)} ({f(q(xs, .25), n)} / {f(q(xs, .75), n)})'


def ols(xs, ys):
    if len(xs) < 3:
        return None, None
    sxx = sum(x * x for x in xs)
    k = sum(x * y for x, y in zip(xs, ys)) / sxx
    syy = sum(y * y for y in ys)
    return k, 1 - sum((y - k * x) ** 2 for x, y in zip(xs, ys)) / syy


def axes(b):
    sx, sz = b['sl']
    n = unit([-sx, 1, -sz])
    s = unit([(1 if i == 1 else 0) - n[1] * n[i] for i in range(3)])
    return n, s, list(cross(n, s))


def yrow(b):
    up, fw = b['bu'], b['bf']
    left = cross(up, fw)
    Rm = [[left[i], up[i], fw[i]] for i in range(3)]
    RI = [[sum(Rm[i][k] * IB[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
    return [sum(RI[1][k] * Rm[j][k] for k in range(3)) for j in range(3)]


def load(seed, sc):
    base = os.path.join(root, run, f'big_s{seed}')
    tag = f'"script":"{sc}"'
    rides = {}
    for line in open(base + '.jsonl'):
        if tag not in line or not line.startswith('{"kind":"'):
            continue
        kind = line[9:line.index('"', 9)]
        if kind not in ('b', 'w', 'p', 'sh', 'bk', 'summary', 'pp'):
            continue
        r = json.loads(line)
        if r.get('script') != sc:
            continue
        rd = rides.setdefault(r['wave'], {})
        if kind in ('summary', 'pp'):
            rd[kind] = r
        else:
            rd.setdefault(kind, {})[round(r['tS'] * 60)] = r
    if os.path.exists(base + '.fin.jsonl'):
        for line in open(base + '.fin.jsonl'):
            if tag not in line:
                continue
            r = json.loads(line)
            if r.get('script') == sc and r['wave'] in rides:
                rides[r['wave']].setdefault('fn', {})[round(r['tS'] * 60)] = r
    return rides


print(f'# 3.9q phase 14: the held bank (amendment V; `tools/p14read.py`)\n')
print(f'`{run}`, Big seeds {seeds}. Steps standing, tS 0.25-3 s unless said. Moments about f shown x sign(f.t): + banks the board into the face.\n')
OUT = {}
for sc in scripts:
    o = OUT[sc] = {k: [] for k in ('beta', 'sat', 'qHb', 'qH', 'mH', 'yawR', 'yawT', 'rid', 'wat', 'gy', 'act', 'aT', 'cl_act', 'cl_sum', 'cl_tot',
                                   'prid', 'pft', 'pwat', 'pact', 'pl_act', 'pl_sum', 'pl_tot', 'absft', 'abslt',
                                   'ya_x', 'ya_y', 'ya_yh', 'cs_x', 'cs_y', 'mas', 'vws', 'vwal', 'face', 'betaF', 'hiA', 'hiF', 'loA', 'loF', 'ceA', 'ceF', 'hiI', 'loI')}
    o['parts'] = {name: [] for name, _ in PARTS}
    o['grav'] = []
    o['n'] = o['nl'] = 0
    o['falls'] = [0, 0, 0]
    o['turn'] = []
    o['at'] = {T: {'stand': 0, 'face': 0, 'aoc': [], 'sp': [], 'ok': 0} for T in TIMES}
    for seed in seeds:
        if not os.path.exists(os.path.join(root, run, f'big_s{seed}.jsonl')):
            continue
        for wave, rd in load(seed, sc).items():
            sm = rd.get('summary') or {}
            if sm.get('stand') is None or not (rd.get('pp') or {}).get('placed'):
                continue
            B = rd.get('b', {})
            if 0 not in B:
                continue
            l0 = cross(B[0]['bu'], B[0]['bf'])
            if abs(l0[1]) < math.sin(3 / DEG):
                o['nl'] += 1               # left out: no low side at the placement (U.7's 15 rides are the rest)
                continue
            o['n'] += 1
            tf = sm.get('fellAfterStand')
            o['falls'][0] += tf is not None and tf <= 2
            o['falls'][1] += tf is not None and tf <= 4
            o['falls'][2] += tf is not None
            if True:
                sig = 1 if l0[1] < 0 else -1
                a, c = B.get(15), B.get(120)
                if a and c and (tf is None or tf > 2):
                    d = (math.atan2(c['vb'][0], c['vb'][2]) - math.atan2(a['vb'][0], a['vb'][2]) + math.pi) % (2 * math.pi) - math.pi
                    o['turn'].append(sig * d * DEG)
            for T in TIMES:
                b = B.get(round(T * 60))
                if b is None or (tf is not None and tf <= T):
                    continue
                at = o['at'][T]
                at['stand'] += 1
                sp = math.hypot(b['vb'][0], b['vb'][2])
                at['aoc'].append(b.get('aoc'))
                at['sp'].append(sp)
                onf = (b.get('ff') or 0) >= 0.2
                at['face'] += onf
                at['ok'] += onf and sp >= 8
            kend = 180 if tf is None else min(180, round(tf * 60) - 1)
            W, P, SH, BK, FN = rd.get('w', {}), rd.get('p', {}), rd.get('sh', {}), rd.get('bk', {}), rd.get('fn', {})
            for k in range(15, kend + 1):
                b, prev = B.get(k), B.get(k - 1)
                if b is None or prev is None:
                    continue
                n, s, t = axes(b)
                bu, bf = b['bu'], b['bf']
                left = cross(bu, bf)
                ft = dot(bf, t)
                sg = 1 if ft >= 0 else -1
                lt = dot(left, t)
                sl = 1 if -lt >= 0 else -1
                o['absft'].append(abs(ft))
                o['abslt'].append(abs(lt))
                beta = math.atan2(dot(bu, s), dot(bu, n)) * DEG
                o['beta'].append(beta)
                w, pr, sh, bk = W.get(k), P.get(k), SH.get(k), BK.get(k)
                if bk is not None and not bk.get('first'):
                    o['sat'].append(bk['sat'])
                    o['qHb'].append(bk['qHb'])
                    o['qH'].append(sg * bk['qH'])
                    o['mH'].append(sl * bk['mH'])
                if pr is not None:
                    o['prid'].append(sl * pr['mRid'])
                    o['pft'].append(sl * pr['mFt'])
                    o['pwat'].append(sl * sum(pr[x] for x in ('mB', 'mP', 'mAm', 'mRad', 'mFr', 'mBed', 'mFin', 'mRl', 'mFro', 'mSuc')))
                    if bk is not None and bk.get('mAct') is not None and not bk.get('first'):
                        o['pact'].append(sl * bk['mAct'])
                        o['pl_act'].append(bk['mAct'])
                        o['pl_sum'].append(pr['mTot'] + bk['mH'])
                        o['pl_tot'].append(pr['mTot'])
                if sh is not None:
                    o['yawT'].append(sh['sig'] * sh['tau'])
                    o['yawR'].append(sg * sh['tau'] * bf[1])
                if w is not None:
                    o['rid'].append(sg * w['qRid'])
                    o['wat'].append(sg * sum(w[x] for x in QW))
                    o['gy'].append(sg * w['qGy'])
                    o['aT'].append(w.get('aT'))
                    if bk is not None and bk.get('qAct') is not None and not bk.get('first'):
                        o['act'].append(sg * bk['qAct'])
                        o['cl_act'].append(bk['qAct'])
                        o['cl_sum'].append(w['qTot'] + bk['qH'])
                        o['cl_tot'].append(w['qTot'])
                    # the yaw ledger (U.7's check): yTot (+ the bank hand's world-y part qH f_y) on the board's own I dw/dt
                    fn1, sh0 = FN.get(k), SH.get(k - 1)
                    if bk is not None and bk.get('w0') and bk.get('wE'):
                        w0, w1 = bk['w0'], bk['wE']
                    elif fn1 is not None and sh0 is not None:
                        w0, w1 = sh0['wbA'], fn1['wb']
                    else:
                        w0 = w1 = None
                    if w0 is not None:
                        yr = yrow(b)
                        o['ya_x'].append(sum(yr[j] * (w1[j] - w0[j]) for j in range(3)) / DT)
                        o['ya_y'].append(w['yTot'])
                        o['ya_yh'].append(w['yTot'] + (bk['qHb'] * t[1] if bk is not None and not bk.get('first') else 0))
                if (b.get('ff') or 0) < 0.2:
                    continue
                M = b['mb'] + b['mr']
                grav = -M * G * s[1]
                parts = {name: sum(dot(b.get(k2, [0, 0, 0]), s) for k2 in keys) for name, keys in PARTS}
                acc = [(b['mb'] * (b['vb'][i] - prev['vb'][i]) + b['mr'] * (b['vr'][i] - prev['vr'][i])) / DT for i in range(3)]
                mas = dot(acc, s)
                for name in parts:
                    o['parts'][name].append(parts[name])
                o['grav'].append(grav)
                o['mas'].append(mas)
                o['cs_x'].append(sum(parts.values()) + grav)
                o['cs_y'].append(mas)
                o['face'].append(math.acos(max(-1, min(1, n[1]))) * DEG)
                o['betaF'].append(beta)
                v = [(b['mb'] * b['vb'][i] + b['mr'] * b['vr'][i]) / M for i in range(3)]
                d = unit([n[0], 0, n[2]])
                vw = [v[i] - (b.get('cs') or 0) * d[i] for i in range(3)]
                o['vws'].append(dot(vw, s))
                o['vwal'].append(math.sqrt(max(0, dot(vw, vw) - dot(vw, n) ** 2 - dot(vw, s) ** 2)))
                fn = FN.get(k)
                if fn is not None:
                    ls = dot(left, s)
                    hi = 0 if ls > 0 else 1          # the side fin whose rail is up the face (0 left, 1 right)
                    sgn = 1 if ls > 0 else -1
                    for idx, ka, kf, ki in ((hi, 'hiA', 'hiF', 'hiI'), (1 - hi, 'loA', 'loF', 'loI'), (2, 'ceA', 'ceF', None)):
                        fr = fn['f'][idx]
                        if ki:
                            o[ki].append(fr[0])
                        if fr[0] > 0:
                            o[ka].append(fr[7] * sgn)        # + : the fin slides up the face
                            o[kf].append(fr[8] * ls)         # its side force along s, N
print('## Controls (V.5 3-5)\n')
print('| script | roll: qAct on qTot + qH, slope, R2 | qAct on qTot alone (the confound), slope, R2 | pitch: mAct on mTot + mH, slope, R2 | mAct on mTot alone, slope, R2 | yaw: yTot + the hand\'s world-y part on I dw/dt, slope, R2 | yTot alone, slope, R2 | along s on the face: water + body + gravity on M a.s, slope, R2, residual p50 N |')
print('|---|---|---|---|---|---|---|---|')
for sc in scripts:
    o = OUT[sc]
    k1, r1 = ols(o['cl_sum'], o['cl_act'])
    k2, r2 = ols(o['cl_tot'], o['cl_act'])
    k3, r3 = ols(o['ya_x'], o['ya_yh'])
    k4, r4 = ols(o['ya_x'], o['ya_y'])
    k5, r5 = ols(o['cs_x'], o['cs_y'])
    k6, r6 = ols(o['pl_sum'], o['pl_act'])
    k7, r7 = ols(o['pl_tot'], o['pl_act'])
    res = q([abs(y - x) for x, y in zip(o['cs_x'], o['cs_y'])])
    print(f"| `{sc}` | {f(k1, 4)}, {f(r1, 4)} (n {len(o['cl_act'])}) | {f(k2, 4)}, {f(r2, 4)} | {f(k6, 4)}, {f(r6, 4)} (n {len(o['pl_act'])}) | {f(k7, 4)}, {f(r7, 4)} | {f(k3, 4)}, {f(r3, 4)} | {f(k4, 4)}, {f(r4, 4)} (n {len(o['ya_x'])}) | {f(k5, 4)}, {f(r5, 4)}, {f(res, 2)} (n {len(o['cs_x'])}) |")
print('\n## The hands (V.6): p50 (p25 / p75), N m; + into the face\n')
print('| script | beta p50 (p10 / p90), deg | abs f.t, abs left.t p50 | saturated share | bank hand about t, qHb | its roll part (about f) | its pitch part (about -left) | yaw hand: its moment toward the low side; its roll part |')
print('|---|---|---|---|---|---|---|---|')
for sc in scripts:
    o = OUT[sc]
    print(f"| `{sc}` | {f(q(o['beta']))} ({f(q(o['beta'], .1))} / {f(q(o['beta'], .9))}) | {f(q(o['absft']), 2)}, {f(q(o['abslt']), 2)} | {f(mean(o['sat']), 3)} | {tri(o['qHb'])} | {tri(o['qH'])} | {tri(o['mH'])} | "
          f"{tri(o['yawT'])}; {tri(o['yawR'])} |")
print('\n## Roll about f (x sign f.t) and pitch about -left (x sign(-left.t)): p50 (p25 / p75), N m; + into the face\n')
print('| script | roll: hand | coupling qRid | water | gyro | board qAct | ankle aT (as booked) | pitch: hand | coupling mRid | feet mFt | water | board mAct |')
print('|---|---|---|---|---|---|---|---|---|---|---|---|')
for sc in scripts:
    o = OUT[sc]
    print(f"| `{sc}` | {tri(o['qH'])} | {tri(o['rid'])} | {tri(o['wat'])} | {tri(o['gy'])} | {tri(o['act'])} | {tri(o['aT'])} | {tri(o['mH'])} | {tri(o['prid'])} | {tri(o['pft'])} | {tri(o['pwat'])} | {tri(o['pact'])} |")
print('\nMeans, N m (+ into the face): ')
for sc in scripts:
    o = OUT[sc]
    print(f"- `{sc}`: roll: hand {f(mean(o['qH']))}, yaw hand's roll part {f(mean(o['yawR']))}, coupling {f(mean(o['rid']))}, water {f(mean(o['wat']))}, gyro {f(mean(o['gy']))}, board {f(mean(o['act']))}; "
          f"pitch: hand {f(mean(o['mH']))}, coupling {f(mean(o['prid']))} (feet {f(mean(o['pft']))}), water {f(mean(o['pwat']))}, board {f(mean(o['pact']))}")
print('\n## Along s, on the face (ff >= 0.2): means, N (+ up the face)\n')
names = [name for name, _ in PARTS]
print('| script | steps | face slope, deg | beta, deg | ' + ' | '.join(names) + ' | water (board) | water + body | gravity | sum | M a.s mean | M a.s p50 (p25 / p75) |')
print('|---|' + '---|' * (len(names) + 10))
for sc in scripts:
    o = OUT[sc]
    m = {name: mean(o['parts'][name]) for name in names}
    if m['fins'] is None:
        print(f'| `{sc}` | 0 |')
        continue
    wb = sum(m[x] for x in names if x != 'body')
    print(f"| `{sc}` | {len(o['mas'])} | {f(mean(o['face']))} | {f(mean(o['betaF']))} | " + ' | '.join(f(m[x]) for x in names)
          + f" | {f(wb)} | {f(wb + m['body'])} | {f(mean(o['grav']))} | {f(wb + m['body'] + mean(o['grav']))} | {f(mean(o['mas']))} | {tri(o['mas'])} |")
print('\n## The ride (V.6): falls, the path, and at each time the rides standing, on the face, ahead of the crest and their ground speed\n')
print('| script | rides (left out: no low side) | fell within 2 s / 4 s / by 8 s | path turned toward the low side by 2 s, deg, p50 (p25 / p75) [rides] | wave-frame speed up the face / along it, m/s (means on the face) |')
print('|---|---|---|---|---|')
for sc in scripts:
    o = OUT[sc]
    print(f"| `{sc}` | {o['n']} ({o['nl']}) | {o['falls'][0]} / {o['falls'][1]} / {o['falls'][2]} | {tri(o['turn'])} [{len(o['turn'])}] | {f(mean(o['vws']), 2)} / {f(mean(o['vwal']), 2)} |")
print('\n| script | ' + ' | '.join(f'{T} s: standing, on the face, aoc p50 m, ground speed p50 m/s' for T in TIMES) + ' |')
print('|---|' + '---|' * len(TIMES))
for sc in scripts:
    o = OUT[sc]
    cells = []
    for T in TIMES:
        at = o['at'][T]
        cells.append(f"{at['stand']}, {at['face']}, {f(q(at['aoc']))}, {f(q(at['sp']))}")
    print(f"| `{sc}` | " + ' | '.join(cells) + ' |')
print('\n## The fins on the face: attack (the fin\'s own, toe included), + as the water meets a fin sliding up the face, p50 deg; side force along s, mean N; immersed share. The centre fin\'s attack is the board\'s slide at the fins.\n')
print('| script | high-side fin: attack, force on s, immersed | low-side fin: attack, force on s, immersed | centre fin: attack (+ up), force on s |')
print('|---|---|---|---|')
for sc in scripts:
    o = OUT[sc]
    print(f"| `{sc}` | {f(q(o['hiA']), 2)}, {f(mean(o['hiF']))}, {f(mean(o['hiI']), 2)} | {f(q(o['loA']), 2)}, {f(mean(o['loF']))}, {f(mean(o['loI']), 2)} | {f(q(o['ceA']), 2)}, {f(mean(o['ceF']))} |")
print('\n## V.7: holds the line?\n')
for sc in scripts:
    o = OUT[sc]
    p50 = q(o['mas'])
    a = p50 is not None and abs(p50) <= 20
    ok4 = o['at'][4]['ok']
    print(f"- `{sc}`: (a) M a.s p50 {f(p50)} N -> {'met' if a else 'not met'}; (b) at 4 s standing on the face at >= 8 m/s: {ok4} of {o['n']} -> {'met' if ok4 >= 8 else 'not met'}; holds the line: {'yes' if a and ok4 >= 8 else 'no'}")
