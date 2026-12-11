"""3.9q phase 15 (post hoc, not registered): why the pushed rides fall. Rides as p15read (U.7's 15), standing held steps.
usage: python3 -I p15why.py <runs dir> <run> <scripts> <seeds>
Per arm: the fall's side against the face (the capture point's side at the last standing step, dotted with s: up or
down the face); beta at tS 0.1 / 0.2 / 0.3 s; over tS 0-0.5 s the roll budget about f x sign(f.t) (+ into the face):
the push qH, the water (qTot - qRid - qGy, and its largest parts), the gyro qGy, the coupling qRid, the net qAct; the
pitch budget about -left x sign(-left.t) the same way; the yaw hand toward the low side; the ankle |aT| and the body's
tilt on the board; the ground speed at 0.5 / 1 / 2 s with the board's nose up; and beta p50 with the rail's share
(the coordinator's split) by sixths of a second over the first second."""
import json, math, os, sys, collections
root, run, scripts, seeds = sys.argv[1], sys.argv[2], sys.argv[3].split(','), [int(x) for x in sys.argv[4].split(',')]
DEG = 180 / math.pi
QW = ('qB', 'qP', 'qAm', 'qRad', 'qFr', 'qBed', 'qFin', 'qRail', 'qFro', 'qSuc')
MW = ('mB', 'mP', 'mAm', 'mRad', 'mFr', 'mBed', 'mFin', 'mRl', 'mFro', 'mSuc')
def dot(a, b): return sum(x * y for x, y in zip(a, b))
def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def unit(a):
    m = math.sqrt(dot(a, a)); return [x / m for x in a]
def axes(b):
    sx, sz = b['sl']; n = unit([-sx, 1, -sz]); s = unit([(1 if i == 1 else 0) - n[1] * n[i] for i in range(3)])
    return n, s, list(cross(n, s))
def q(xs, p=.5):
    xs = sorted(x for x in xs if x is not None)
    if not xs: return None
    i = (len(xs) - 1) * p; lo = int(i); hi = min(lo + 1, len(xs) - 1); return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)
def g(x, n=1): return '-' if x is None else f'{x:.{n}f}'
for sc in scripts:
    side = collections.Counter(); flagged = 0; bt = {6: [], 12: [], 18: []}; sp = {30: [], 60: [], 120: []}; nu = {30: [], 60: [], 120: []}
    acc = collections.defaultdict(list); six = collections.defaultdict(list)
    for seed in seeds:
        rides = {}
        for line in open(os.path.join(root, run, f'big_s{seed}.jsonl')):
            if f'"script":"{sc}"' not in line or not line.startswith('{"kind":"'): continue
            k = line[9:line.index('"', 9)]
            if k not in ('b', 'w', 'p', 'sh', 'bp', 'summary', 'pp'): continue
            r = json.loads(line)
            if r.get('script') != sc: continue
            rd = rides.setdefault(r['wave'], {})
            if k in ('summary', 'pp'): rd[k] = r
            else: rd.setdefault(k, {})[round(r['tS'] * 60)] = r
        for wave, rd in rides.items():
            sm = rd.get('summary') or {}
            if sm.get('stand') is None or not (rd.get('pp') or {}).get('placed'): continue
            B = rd.get('b', {})
            if 0 not in B: continue
            if abs(cross(B[0]['bu'], B[0]['bf'])[1]) < math.sin(3 / DEG): continue
            BP = rd.get('bp', {})
            if BP.get(0, {}).get('flag'): flagged += 1
            tf = sm.get('fellAfterStand'); kf = round(tf * 60) if tf is not None else 10 ** 6
            W, P, SH = rd.get('w', {}), rd.get('p', {}), rd.get('sh', {})
            ks = [k for k in sorted(W) if k < kf]
            if tf is not None and ks and ks[-1] in B:
                lw, b = W[ks[-1]], B[ks[-1]]
                n, s, t = axes(b); left = cross(b['bu'], b['bf'])
                ct = lw.get('cT')
                d = {'left': left, 'right': [-x for x in left], 'nose': b['bf'], 'tail': [-x for x in b['bf']]}.get(ct)
                side[(ct, 'up the face' if d and dot(d, s) > 0 else 'down the face')] += 1
            for kk in bt:
                b = B.get(kk)
                if b is not None and kk < kf:
                    n, s, t = axes(b); bt[kk].append(math.atan2(dot(b['bu'], s), dot(b['bu'], n)) * DEG)
            for kk in sp:
                b = B.get(kk)
                if b is not None and kk < kf:
                    sp[kk].append(math.hypot(b['vb'][0], b['vb'][2])); nu[kk].append(math.asin(max(-1, min(1, b['bf'][1]))) * DEG)
            for k in range(1, min(60, kf - 1) + 1):
                b = B.get(k)
                if b is None: continue
                n, s, t = axes(b); f = b['bf']; fp = unit([f[i] - dot(f, n) * n[i] for i in range(3)]); lp = cross(n, fp)
                six[(k - 1) // 10].append((math.atan2(dot(b['bu'], s), dot(b['bu'], n)) * DEG, dot(b['bu'], fp) * dot(fp, s), dot(b['bu'], lp) * dot(lp, s)))
            for k in range(1, min(30, kf - 1) + 1):
                b, w, pr = B.get(k), W.get(k), P.get(k)
                if b is None or w is None: continue
                n, s, t = axes(b); left = cross(b['bu'], b['bf'])
                sg = 1 if dot(b['bf'], t) >= 0 else -1; sl = 1 if -dot(left, t) >= 0 else -1
                bp = BP.get(k) or {}
                acc['push q'].append(sg * bp.get('qH', 0))
                acc['water q'].append(sg * (w['qTot'] - w['qRid'] - w['qGy']))
                for x in QW: acc['q ' + x].append(sg * w.get(x, 0))
                acc['gyro q'].append(sg * w['qGy']); acc['coupling q'].append(sg * w['qRid'])
                if bp.get('qAct') is not None: acc['net q'].append(sg * bp['qAct'])
                acc['aT'].append(abs(w['aT'])); acc['ank'].append(abs(w.get('ank') or 0) * DEG)
                if SH.get(k): acc['yaw hand'].append(SH[k]['sig'] * SH[k]['tau'])
                if pr is not None:
                    acc['push m'].append(sl * bp.get('mH', 0))
                    acc['water m'].append(sl * (pr['mTot'] - pr['mRid'] - pr['mGy']))
                    for x in MW: acc['m ' + x].append(sl * pr.get(x, 0))
                    acc['coupling m'].append(sl * pr['mRid'])
    print(f'- `{sc}`: flagged {flagged}; the fall\'s side {dict(side)}; beta p50 at 0.1 / 0.2 / 0.3 s {g(q(bt[6]))} / {g(q(bt[12]))} / {g(q(bt[18]))} deg (rides {len(bt[6])} / {len(bt[12])} / {len(bt[18])})')
    print(f'  - roll, tS 0-0.5 s, p50 N m: push {g(q(acc["push q"]))}, water {g(q(acc["water q"]))}, gyro {g(q(acc["gyro q"]))}, coupling {g(q(acc["coupling q"]))}, net {g(q(acc["net q"]))}; '
          'water parts ' + ', '.join(f'{x[1:]} {g(q(acc["q " + x]))}' for x in QW if q([abs(v) for v in acc['q ' + x]]) and q([abs(v) for v in acc['q ' + x]]) > 1))
    print(f'  - pitch, tS 0-0.5 s, p50 N m: push {g(q(acc["push m"]))}, water {g(q(acc["water m"]))}, coupling {g(q(acc["coupling m"]))}; '
          'water parts ' + ', '.join(f'{x[1:]} {g(q(acc["m " + x]))}' for x in MW if q([abs(v) for v in acc['m ' + x]]) and q([abs(v) for v in acc['m ' + x]]) > 1))
    print(f'  - tS 0-0.5 s: yaw hand toward the low side p50 {g(q(acc["yaw hand"]))} N m; ankle |aT| p50 / p90 {g(q(acc["aT"]), 0)} / {g(q(acc["aT"], .9), 0)} N m; the body\'s tilt on the board p50 / p90 {g(q(acc["ank"]))} / {g(q(acc["ank"], .9))} deg')
    cells = []
    for j in sorted(six):
        v = six[j]; mn = sum(x[1] for x in v) / len(v); mr = sum(x[2] for x in v) / len(v)
        cells.append(f'{(10 * j + 1) / 60:.2f}-{(10 * j + 10) / 60:.2f} s: {g(q([x[0] for x in v]))} deg, rail {g(mr / (mn + mr) if abs(mn + mr) > 1e-9 else None, 2)} (n {len(v)})')
    print('  - beta p50 and the rail\'s share by sixths of a second: ' + '; '.join(cells))
    print(f'  - ground speed p50 at 0.5 / 1 / 2 s {g(q(sp[30]))} / {g(q(sp[60]))} / {g(q(sp[120]))} m/s (rides {len(sp[30])} / {len(sp[60])} / {len(sp[120])}); nose up against the horizon p50 {g(q(nu[30]))} / {g(q(nu[60]))} / {g(q(nu[120]))} deg')
