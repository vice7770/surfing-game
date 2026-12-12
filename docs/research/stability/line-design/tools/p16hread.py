"""3.9q phase 16, amendment Y: the hands inside the solve, read as W.6 (and Y.3's controls). Read only.

usage: python3 -I p16hread.py <runs dir> <run> <scripts, comma-separated> <seeds, comma-separated> <mode: solve | kick>

As `p15read.py` (W.6), with:
- the bank hand's `bk` rows read as the push's `bp` rows (its qH about f, mH about -left, qAct, mAct);
- in the solve (`solve`), the ledgers' totals hold every hand, so the roll closure is qAct on qTot and the yaw one yTot
  on I dw/dt; the coupling is the rider residual less the hands: roll qRid - qH - yq, pitch mRid - mH - ym (`yq`, `ym`
  the yaw hand's parts in the `sh` row); kicked (`kick`), as phase 15 read it;
- the water's roll by part over tS 0-0.5 s and 0.25-3 s (+ into the face);
- the bank hand's beta against its target, and the yaw hand's service: |w_y at a step's end - the command set before it|.

Rides: placed, standing (`summary.stand`), with a `b` row at tS 0 tilted 3 deg or more across the fall line there (U.7's
15 rides). Steps: standing (before `fellAfterStand`). The face's axes per step from the `b` row (V.1): n, s, t = n x s;
beta = atan2(bu.s, bu.n). The tilt split as the coordinator's `tools/p13split.py`: bu.s = (bu.fp)(fp.s) + (bu.lp)(lp.s),
fp the board's nose direction in the face's plane and lp = n x fp, the nose's part and the rail's part.

Moments about f are shown x sign(f.t) and about -left x sign(-left.t), so + tilts the board toward the top of the face.
Along s and along the ground path (the horizontal of the board-and-rider's velocity), on the face (ff >= 0.2), the
system's M a from the `vb`, `vr` differences.
"""
import json
import math
import os
import sys

root, run, scripts, seeds = sys.argv[1], sys.argv[2], sys.argv[3].split(','), [int(x) for x in sys.argv[4].split(',')]
SOLVE = sys.argv[5] == 'solve'
QW = ('qB', 'qP', 'qAm', 'qRad', 'qFr', 'qBed', 'qFin', 'qRail', 'qFro', 'qSuc')
G, DT, DEG = 9.81, 1 / 60, 180 / math.pi
IB = [[0.4258658616990128, 0.0, 0.0], [0.0, 0.4494053898546335, -0.009407104443640556], [0.0, -0.009407104443640556, 0.026205078447844657]]
WPARTS = ('Fb', 'Fp', 'Fam', 'Frad', 'Ffr', 'Fbed', 'Ffin', 'Frl', 'Ffro', 'Fsuc', 'Fbod', 'Fhd')
TIMES = (1, 2, 3, 4, 6, 8)
WINS = (('0.25-1 s', 15, 60), ('1-3 s', 61, 180))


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
        if kind not in ('b', 'w', 'p', 'sh', 'bp', 'bk', 'summary', 'pp'):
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


KEYS = ('beta', 'nose', 'rail', 'psi', 'roll', 'pitch', 'qH', 'mH', 'rid', 'prid', 'yaw', 'aT', 'aT0', 'cl_act', 'cl_sum', 'cl_tot',
        'pl_act', 'pl_sum', 'pl_tot', 'ya_x', 'ya_y', 'ya_yh', 'cs_x', 'cs_y', 'yq', 'ym', 'serve', 'slipe', 'tgt')
WWIN = (('0-0.5 s', 1, 30), ('0.25-3 s', 15, 180))
OUT = {}
for sc in scripts:
    o = OUT[sc] = {k: [] for k in KEYS}
    for name, _, _ in WINS:
        o['mas ' + name] = []
        o['map ' + name] = []
    o['n'] = o['left out'] = 0
    for wn, _, _ in WWIN:
        for x in QW + ('water',):
            o[wn + x] = []
    o['falls'] = [0, 0, 0]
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
                o['left out'] += 1
                continue
            o['n'] += 1
            tf = sm.get('fellAfterStand')
            o['falls'][0] += tf is not None and tf <= 2
            o['falls'][1] += tf is not None and tf <= 4
            o['falls'][2] += tf is not None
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
            W, P, SH, FN = rd.get('w', {}), rd.get('p', {}), rd.get('sh', {}), rd.get('fn', {})
            BP = rd.get('bp') or rd.get('bk') or {}
            for wn, k0, k1 in WWIN:
                for k in range(k0, min(k1, kend) + 1):
                    w, b = W.get(k), B.get(k)
                    if w is None or b is None:
                        continue
                    n_, s_, t_ = axes(b)
                    sg_ = 1 if dot(b['bf'], t_) >= 0 else -1
                    for x in QW:
                        o[wn + x].append(sg_ * w.get(x, 0))
                    o[wn + 'water'].append(sg_ * sum(w.get(x, 0) for x in QW))
            for k in range(1, kend + 1):
                s0, s1 = SH.get(k - 1), SH.get(k)
                if s0 is not None and s1 is not None and s0.get('wc') is not None and s1.get('wB') is not None:
                    o['serve'].append(abs(s1['wB'] - s0['wc']))
                if s1 is not None and k >= 15 and s1.get('slip') is not None:
                    o['slipe'].append(abs(s1['slip'] - s1['tgt']))
            for k in range(0, 31):
                w = W.get(k)
                if w is not None and (tf is None or k < round(tf * 60)):
                    o['aT0'].append(abs(w['aT']))
            # W.5's controls 2-4 over every standing held step to 3 s (from tS 1/60 s, so the rides that fall inside
            # the ramp count); W.6's reads over tS 0.25-3 s.
            for k in range(1, kend + 1):
                b, prev = B.get(k), B.get(k - 1)
                if b is None or prev is None:
                    continue
                n, s, t = axes(b)
                bu, bf = b['bu'], b['bf']
                left = cross(bu, bf)
                sg = 1 if dot(bf, t) >= 0 else -1
                sl = 1 if -dot(left, t) >= 0 else -1
                w, pr, sh, bp = W.get(k), P.get(k), SH.get(k), BP.get(k)
                if w is not None:
                    if bp is not None and bp.get('qAct') is not None and not bp.get('first'):
                        o['cl_act'].append(bp['qAct'])
                        o['cl_sum'].append(w['qTot'] + (0 if SOLVE else bp['qH']))
                        o['cl_tot'].append(w['qTot'])
                    fn1, sh0 = FN.get(k), SH.get(k - 1)
                    if bp is not None and bp.get('w0') and bp.get('wE'):
                        w0, w1 = bp['w0'], bp['wE']
                    elif fn1 is not None and sh0 is not None:
                        w0, w1 = sh0['wbA'], fn1['wb']
                    else:
                        w0 = w1 = None
                    if w0 is not None:
                        yr = yrow(b)
                        o['ya_x'].append(sum(yr[j] * (w1[j] - w0[j]) for j in range(3)) / DT)
                        o['ya_y'].append(w['yTot'])
                        o['ya_yh'].append(w['yTot'] + (bp.get('yH', 0) if bp is not None and not bp.get('first') and not SOLVE else 0))
                if pr is not None and bp is not None and bp.get('mAct') is not None and not bp.get('first'):
                    o['pl_act'].append(bp['mAct'])
                    o['pl_sum'].append(pr['mTot'] + (0 if SOLVE else bp['mH']))
                    o['pl_tot'].append(pr['mTot'])
                if (b.get('ff') or 0) >= 0.2:
                    M = b['mb'] + b['mr']
                    acc = [(b['mb'] * (b['vb'][i] - prev['vb'][i]) + b['mr'] * (b['vr'][i] - prev['vr'][i])) / DT for i in range(3)]
                    o['cs_x'].append(sum(dot(b.get(x, [0, 0, 0]), s) for x in WPARTS) - M * G * s[1])
                    o['cs_y'].append(dot(acc, s))
                if k < 15:
                    continue
                o['beta'].append(math.atan2(dot(bu, s), dot(bu, n)) * DEG)
                fp = unit([bf[i] - dot(bf, n) * n[i] for i in range(3)])
                lp = list(cross(n, fp))
                o['nose'].append(dot(bu, fp) * dot(fp, s))
                o['rail'].append(dot(bu, lp) * dot(lp, s))
                o['psi'].append(math.degrees(math.acos(max(-1, min(1, -dot(fp, s))))))
                o['pitch'].append(-math.degrees(math.asin(max(-1, min(1, dot(bu, fp))))))
                o['roll'].append(abs(math.degrees(math.asin(max(-1, min(1, dot(bu, lp)))))))
                hq = bp['qH'] if bp is not None and not bp.get('first') else 0
                hm = bp['mH'] if bp is not None and not bp.get('first') else 0
                yq = (sh.get('yq') or 0) if sh is not None else 0
                ym = (sh.get('ym') or 0) if sh is not None else 0
                if bp is not None and not bp.get('first'):
                    o['qH'].append(sg * hq)
                    o['mH'].append(sl * hm)
                    if bp.get('tgt') is not None:
                        o['tgt'].append(bp['beta'] - bp['tgt'])
                if sh is not None:
                    o['yaw'].append(sh['sig'] * sh['tau'])
                    o['yq'].append(sg * yq)
                    o['ym'].append(sl * ym)
                if w is not None:
                    o['rid'].append(sg * (w['qRid'] - (hq + yq if SOLVE else 0)))
                    o['aT'].append(abs(w['aT']))
                if pr is not None:
                    o['prid'].append(sl * (pr['mRid'] - (hm + ym if SOLVE else 0)))
                if (b.get('ff') or 0) < 0.2:
                    continue
                v = [(b['mb'] * b['vb'][i] + b['mr'] * b['vr'][i]) / M for i in range(3)]
                ph = unit([v[0], 0, v[2]])
                for name, k0, k1 in WINS:
                    if k0 <= k <= k1:
                        o['mas ' + name].append(dot(acc, s))
                        o['map ' + name].append(dot(acc, ph))

print(f'# 3.9q phase 16: the hands {"inside the solve" if SOLVE else "kicked"} (amendment Y; `tools/p16hread.py`)\n')
print(f'`{run}`, Big seeds {seeds}. U.7\'s 15 rides; steps standing, tS 0.25-3 s unless said. + tilts the board toward the top of the face.\n')
print('## Controls (W.5 2-4), over every standing held step to 3 s\n')
print('| script | roll: qAct on qTot + qH, slope, R2 | qAct on qTot alone, slope, R2 | pitch: mAct on mTot + mH, slope, R2 | mAct on mTot alone, slope, R2 | yaw: yTot + yH on I dw/dt, slope, R2 | yTot alone, slope, R2 | along s on the face: water + body + gravity on M a.s, slope, R2, residual p50 N |')
print('|---|---|---|---|---|---|---|---|')
for sc in scripts:
    o = OUT[sc]
    k1, r1 = ols(o['cl_sum'], o['cl_act'])
    k2, r2 = ols(o['cl_tot'], o['cl_act'])
    k6, r6 = ols(o['pl_sum'], o['pl_act'])
    k7, r7 = ols(o['pl_tot'], o['pl_act'])
    k3, r3 = ols(o['ya_x'], o['ya_yh'])
    k4, r4 = ols(o['ya_x'], o['ya_y'])
    k5, r5 = ols(o['cs_x'], o['cs_y'])
    res = q([abs(y - x) for x, y in zip(o['cs_x'], o['cs_y'])])
    print(f"| `{sc}` | {f(k1, 4)}, {f(r1, 4)} (n {len(o['cl_act'])}) | {f(k2, 4)}, {f(r2, 4)} | {f(k6, 4)}, {f(r6, 4)} (n {len(o['pl_act'])}) | {f(k7, 4)}, {f(r7, 4)} | "
          f"{f(k3, 4)}, {f(r3, 4)} | {f(k4, 4)}, {f(r4, 4)} (n {len(o['ya_x'])}) | {f(k5, 4)}, {f(r5, 4)}, {f(res, 2)} (n {len(o['cs_x'])}) |")
print('\n## The tilt (W.6): beta, and its nose and rail parts by the coordinator\'s split\n')
print('| script | steps | beta p50 (p10 / p90), deg | nose part, rail part (mean, sin units) | rail\'s share | heading from straight down p50, deg | roll p50, deg | nose up p50, deg |')
print('|---|---|---|---|---|---|---|---|')
for sc in scripts:
    o = OUT[sc]
    mn, mr = mean(o['nose']), mean(o['rail'])
    share = mr / (mn + mr) if mn is not None and abs(mn + mr) > 1e-9 else None
    print(f"| `{sc}` | {len(o['beta'])} | {f(q(o['beta']))} ({f(q(o['beta'], .1))} / {f(q(o['beta'], .9))}) | {f(mn, 3)}, {f(mr, 3)} | {f(share, 2)} | {f(q(o['psi']))} | {f(q(o['roll']))} | {f(q(o['pitch']))} |")
print('\n## The moments (W.6): p50 (p25 / p75), N m, + toward the top of the face\n')
print('| script | the push or bank hand: roll | its pitch | the yaw hand: roll / pitch p50 | coupling roll (rider) | coupling pitch (rider) | ankle abs aT p50 / p90, tS 0.25-3 s | ankle abs aT p50 / p90, tS 0-0.5 s | yaw hand toward the low side | yaw service abs(w_y - cmd) p50 / p90 rad/s | slip error p50 deg | beta - target p50 deg |')
print('|---|---|---|---|---|---|---|---|---|---|---|---|')
for sc in scripts:
    o = OUT[sc]
    print(f"| `{sc}` | {tri(o['qH'])} | {tri(o['mH'])} | {f(q(o['yq']))} / {f(q(o['ym']))} | {tri(o['rid'])} | {tri(o['prid'])} | {f(q(o['aT']), 0)} / {f(q(o['aT'], .9), 0)} | {f(q(o['aT0']), 0)} / {f(q(o['aT0'], .9), 0)} | {tri(o['yaw'])} | "
          f"{f(q(o['serve']), 3)} / {f(q(o['serve'], .9), 3)} | {f(q(o['slipe']), 2)} | {f(q(o['tgt']), 2)} |")
print('\n## The water\'s roll by part (mean, N m, + into the face)\n')
print('| script | window | the water (p50) | ' + ' | '.join(x[1:] for x in QW) + ' |')
print('|---|---|---|' + '---|' * len(QW))
for sc in scripts:
    o = OUT[sc]
    for wn, _, _ in WWIN:
        print(f"| `{sc}` | {wn} ({len(o[wn + 'water'])}) | {f(mean(o[wn + 'water']))} ({f(q(o[wn + 'water']))}) | " + ' | '.join(f(mean(o[wn + x])) for x in QW) + ' |')
print('\n## The ride (W.6): falls, and at each time the rides standing, on the face, ahead of the crest and their ground speed\n')
print('| script | rides (left out) | fell within 2 s / 4 s / by 8 s | ' + ' | '.join(f'{T} s: standing, on the face, aoc p50 m, ground speed p50 m/s' for T in TIMES) + ' |')
print('|---|---|---|' + '---|' * len(TIMES))
for sc in scripts:
    o = OUT[sc]
    cells = []
    for T in TIMES:
        at = o['at'][T]
        cells.append(f"{at['stand']}, {at['face']}, {f(q(at['aoc']))}, {f(q(at['sp']))}")
    print(f"| `{sc}` | {o['n']} ({o['left out']}) | {o['falls'][0]} / {o['falls'][1]} / {o['falls'][2]} | " + ' | '.join(cells) + ' |')
print('\n## On the face (W.6): M a.s p50 (p25 / p75) and M a along the ground path (mean), N\n')
print('| script | ' + ' | '.join(f'{name}: steps, M a.s, M a along the path' for name, _, _ in WINS) + ' |')
print('|---|' + '---|' * len(WINS))
for sc in scripts:
    o = OUT[sc]
    print(f"| `{sc}` | " + ' | '.join(f"{len(o['mas ' + name])}, {tri(o['mas ' + name], 0)}, {f(mean(o['map ' + name]), 0)}" for name, _, _ in WINS) + ' |')
print('\n## V.7: holds the line?\n')
for sc in scripts:
    o = OUT[sc]
    allmas = o['mas 0.25-1 s'] + o['mas 1-3 s']
    p50 = q(allmas)
    a = p50 is not None and abs(p50) <= 20
    ok4 = o['at'][4]['ok']
    print(f"- `{sc}`: (a) M a.s p50 over tS 0.25-3 s on the face {f(p50)} N -> {'met' if a else 'not met'}; (b) at 4 s standing on the face at >= 8 m/s: {ok4} of {o['n']} -> {'met' if ok4 >= 8 else 'not met'}; holds the line: {'yes' if a and ok4 >= 8 else 'no'}")
