"""3.9q phase 12, amendment T.2c: the board's yaw split about the board's OWN up, from the three closed ledgers (yaw about
the world's up in the `w` row, roll about the board's forward in the `w` row, pitch about the board's lateral axis in the
`p` row, PITCH=on), read only, with the closure against the motion (the fins' tap's `wb`).

usage: python3 -I p12up.py <runs dir> [run, default p12/A0] [seeds, default 1,...,8]

For each part X: tau_left = -m_X (the pitch ledger's + lifts the nose, about -left), tau_fwd = q_X,
  X_up = (y_X - tau_left * left_y - tau_fwd * fwd_y) / up_y, the frame the `b` row's (`bu`, `bf`, left = bu x bf).
Signed with the slip as T.2 (+ turns the nose toward the side the board slides to). Window tS 0.25-1.5 s, standing;
sliding steps |slip| >= 4 deg. R's parts about the body's up (approximate on the board's up; T.2c):
  R_L = -low * d(turn)/dt, R_tw = jTw / (sH * uy), R_f = R_up - R_L - R_tw.
"""
import json
import math
import os
import sys

root = sys.argv[1]
RUN = sys.argv[2] if len(sys.argv) > 2 else 'p12/A0'
SEEDS = [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else list(range(1, 9))
DEG = 180 / math.pi
DT = 1 / 60
SCRIPTS = ('hisway:band', 'hisway')
IB = [[0.4258658616990128, 0.0, 0.0], [0.0, 0.4494053898546335, -0.009407104443640556], [0.0, -0.009407104443640556, 0.026205078447844657]]
# part: (yaw key, roll key, pitch key)
PARTS = {
    'B': ('yB', 'qB', 'mB'), 'P': ('yP', 'qP', 'mP'), 'Am': ('yAm', 'qAm', 'mAm'), 'Rad': ('yRad', 'qRad', 'mRad'),
    'Fr': ('yFr', 'qFr', 'mFr'), 'Bed': ('yBed', 'qBed', 'mBed'), 'Fin': ('yFin', 'qFin', 'mFin'), 'Rail': ('yRail', 'qRail', 'mRl'),
    'Fro': ('yFro', 'qFro', 'mFro'), 'Suc': ('ySuc', 'qSuc', 'mSuc'), 'Gy': ('yGy', 'qGy', 'mGy'), 'Rid': ('yRid', 'qRid', 'mRid'),
    'Tot': ('yTot', 'qTot', 'mTot'),
}
WATER = ('B', 'P', 'Am', 'Rad', 'Fr', 'Bed', 'Fin', 'Rail', 'Fro', 'Suc')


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


def load(path, script):
    rides = {}
    for line in open(path):
        if not line.startswith('{"kind":"'):
            continue
        kind = line[9:line.index('"', 9)]
        if kind not in ('w', 'b', 'p', 'pp', 'summary') or f'"script":"{script}"' not in line:
            continue
        r = json.loads(line)
        rd = rides.setdefault(r['wave'], {})
        if kind == 'summary':
            rd['sum'] = r
        elif kind == 'pp':
            rd['pp'] = r
        else:
            rd.setdefault(kind, {})[round(r['tS'] * 60)] = r
    return rides


def taps(path, script):
    out = {}
    if not os.path.exists(path):
        return out
    for line in open(path):
        if f'"script":"{script}"' in line:
            r = json.loads(line)
            out[(r['wave'], round(r['tS'] * 60))] = r['wb']
    return out


def iw_dw(b, w1, w0):
    """(R I_b R^T dw) / dt in the world, R's columns the board's left, up and forward."""
    up, fw = b['bu'], b['bf']
    left = cross(up, fw)
    Rm = [[left[i], up[i], fw[i]] for i in range(3)]
    dw = [(w1[j] - w0[j]) / DT for j in range(3)]
    loc = [sum(Rm[k][i] * dw[k] for k in range(3)) for i in range(3)]          # R^T dw
    il = [sum(IB[i][j] * loc[j] for j in range(3)) for i in range(3)]          # I_b R^T dw
    return [sum(Rm[i][j] * il[j] for j in range(3)) for i in range(3)]         # R I_b R^T dw


def call(A):
    if A['R'] > 0 and A['W'] <= 0:
        return 'rider'
    if A['W'] > 0 and A['R'] <= 0:
        return 'water'
    if A['W'] > 0 and A['R'] > 0:
        return 'mixed'
    return 'none'


GROUPS = ('T', 'W', 'fin', 'rail', 'hull', 'rest', 'R', 'RL', 'Rtw', 'Rf', 'G')
STEPS, RIDES, CLOS, ARITH, ANG = {}, {}, {}, {}, {}
for script in SCRIPTS:
    st, rs = [], []
    clos = {ax: ([], []) for ax in ('y', 'fwd', 'pitch', 'up')}
    arith = {'y': [], 'roll': [], 'pitch': []}
    ang = []
    for seed in SEEDS:
        base = os.path.join(root, RUN, f'big_s{seed}')
        if not os.path.exists(base + '.jsonl'):
            continue
        wb = taps(base + '.fin.jsonl', script)
        for wave, rd in sorted(load(base + '.jsonl', script).items()):
            sm = rd.get('sum') or {}
            if sm.get('stand') is None:
                continue
            if script != 'hisway' and not (rd.get('pp') or {}).get('placed'):
                continue
            tf = sm.get('fellAfterStand')
            kend = 90 if tf is None else min(90, round(tf * 60))
            ride = {'seed': seed, 'wave': wave, 'f2': tf is not None and tf <= 2, 'n': 0, 'nw': 0,
                    'A': {k: 0.0 for k in GROUPS}, 'Ay': {k: 0.0 for k in GROUPS}}
            W_, B_, P_ = rd.get('w', {}), rd.get('b', {}), rd.get('p', {})
            for k in range(15, kend + 1):
                w, b, p, w0 = W_.get(k), B_.get(k), P_.get(k), W_.get(k - 1)
                if w is None or b is None or p is None or w0 is None:
                    continue
                ride['nw'] += 1
                up, fw = b['bu'], b['bf']
                left = cross(up, fw)
                arith['y'].append(w['yTot'] - sum(w[PARTS[x][0]] for x in WATER + ('Gy', 'Rid')))
                arith['roll'].append(w['qTot'] - sum(w[PARTS[x][1]] for x in WATER + ('Gy', 'Rid')))
                arith['pitch'].append(p['mTot'] - sum(p[PARTS[x][2]] for x in WATER + ('Gy', 'Rid')))
                vals = {}
                for x, (ky, kq, km) in PARTS.items():
                    t_left, t_fwd = -p[km], w[kq]
                    vals[x] = ((w[ky] - t_left * left[1] - t_fwd * fw[1]) / up[1], w[ky])
                a1, a0 = wb.get((wave, k)), wb.get((wave, k - 1))
                if a1 is not None and a0 is not None:
                    v = iw_dw(b, a1, a0)
                    clos['y'][0].append(v[1]); clos['y'][1].append(w['yTot'])
                    clos['fwd'][0].append(dot(v, fw)); clos['fwd'][1].append(w['qTot'])
                    clos['pitch'][0].append(-dot(v, left)); clos['pitch'][1].append(p['mTot'])
                    clos['up'][0].append(dot(v, up)); clos['up'][1].append(vals['Tot'][0])
                ang.append(abs(math.acos(max(-1, min(1, w['uy']))) - math.acos(max(-1, min(1, up[1])))) * DEG)
                rel = [b['vb'][i] - b['w'][i] for i in range(3)]
                sl = math.atan2(dot(rel, left), max(dot(rel, fw), 1e-6)) * DEG
                if abs(sl) < 4:
                    continue
                s = 1 if sl > 0 else -1
                RL = -w['low'] * (w['turn'] - w0['turn']) / DT
                Rtw = w['jTw'] / (w['sH'] * w['uy']) if w.get('sH') else 0.0
                RLy = RL * w['uy']
                Rtwy = w['jTw'] / w['sH'] if w.get('sH') else 0.0
                e, ey = {}, {}
                for j, dst in ((0, e), (1, ey)):
                    dst['T'] = vals['Tot'][j]
                    dst['W'] = sum(vals[x][j] for x in WATER)
                    dst['fin'] = vals['Fin'][j]
                    dst['rail'] = vals['Rail'][j]
                    dst['hull'] = vals['P'][j] + vals['Am'][j] + vals['Rad'][j]
                    dst['rest'] = vals['B'][j] + vals['Fr'][j] + vals['Bed'][j] + vals['Fro'][j] + vals['Suc'][j]
                    dst['R'] = vals['Rid'][j]
                    dst['G'] = vals['Gy'][j]
                e['RL'], e['Rtw'] = RL, Rtw
                e['Rf'] = e['R'] - RL - Rtw
                ey['RL'], ey['Rtw'] = RLy, Rtwy
                ey['Rf'] = ey['R'] - RLy - Rtwy
                for d in (e, ey):
                    for kk in GROUPS:
                        d[kk] *= s
                wv = wb.get((wave, k))
                e['yrUp'] = s * dot(wv, up) * DEG if wv is not None else None
                e['yrY'] = s * w['om'] * DEG
                e['slip'] = abs(sl)
                e['y'] = ey
                st.append(e)
                ride['n'] += 1
                for kk in GROUPS:
                    ride['A'][kk] += e[kk] * DT
                    ride['Ay'][kk] += ey[kk] * DT
            rs.append(ride)
    STEPS[script], RIDES[script], CLOS[script], ARITH[script], ANG[script] = st, rs, clos, arith, ang

print('# 3.9q phase 12: the yaw split about the board\'s own up (amendment T.2c; `tools/p12up.py`)\n')
print(f"Read only: the three closed ledgers (yaw on the world's up and roll on the board's forward in the `w` rows, pitch on its "
      f"lateral axis in the `p` rows, PITCH=on) and the fins' tap's `wb`, from `{RUN}`, Big seeds {SEEDS}, A0, 8 s, fins 1. "
      f"Window tS 0.25-1.5 s, standing; sliding steps |slip| >= 4 deg; `hisway:band` placed rides only. Torques in N m, signed so "
      f"+ turns the nose toward the side the board slides to; impulses in N m s.\n")
print('## The closure (T.2c)\n')
print('| arm | ledger | rows | arithmetic |total - parts| max, N m | slope on the motion (through the origin) | R2 |')
print('|---|---|---|---|---|---|')
ok = True
for script in SCRIPTS:
    for ax, lab, ar in (('y', 'yaw, world up', 'y'), ('fwd', 'roll, board forward', 'roll'), ('pitch', 'pitch, board -left', 'pitch'), ('up', 'T_up, board up (reconstructed)', None)):
        xs, ys = CLOS[script][ax]
        if not xs:
            print(f'| `{script}` | {lab} | 0 | - | - | - |')
            ok = False
            continue
        sl = sum(x * y for x, y in zip(xs, ys)) / sum(x * x for x in xs)
        r2 = 1 - sum((y - sl * x) ** 2 for x, y in zip(xs, ys)) / sum(y * y for y in ys)
        ok = ok and 0.95 <= sl <= 1.05 and r2 >= 0.95
        amax = f(max(abs(x) for x in ARITH[script][ar]), 3) if ar else '-'
        print(f'| `{script}` | {lab} | {len(xs)} | {amax} | {f(sl, 3)} | {f(r2, 4)} |')
print(f"\n- **The closure {'PASSES' if ok else 'FAILS'}** (each axis and arm: slope 0.95-1.05, R2 >= 0.95).")
for script in SCRIPTS:
    a = ANG[script]
    print(f"- The angle between the body's up and the board's up (proxy |acos(uy) - acos(bu_y)|) on `{script}`: p50 {f(q(a))} deg, p90 {f(q(a, .9))} deg"
          f" ({'R split read' if q(a, .9) is not None and q(a, .9) <= 20 else 'R split not read'}; T.2c's line 20 deg).")
print()
if not ok:
    print('**The board-up split is not read (T.2c).**')
    sys.exit(0)

NAMES = (('T', 'T, the board itself'), ('W', 'W, the water'), ('fin', '  the fins'), ('rail', '  the rails'),
         ('hull', '  the hull (pressure, added mass, radiation)'), ('rest', '  the rest (buoyancy, friction, bed, froth, suction)'),
         ('R', 'R, the rider (the residual)'), ('RL', '  R_L, the lower body held to the turn'), ('Rtw', '  R_tw, the twist joint'),
         ('Rf', '  R_f, the feet (residual)'), ('G', 'G, gyroscopic'))
for script in SCRIPTS:
    st, rs = STEPS[script], RIDES[script]
    nwin = sum(r['nw'] for r in rs)
    print(f"## `{script}`\n")
    print(f"- Rides standing{' (placed)' if script != 'hisway' else ''}: {len(rs)}; window steps {nwin}; sliding steps {len(st)} "
          f"({f(len(st) / max(1, nwin) * 100, 1)} %); rides with 6 or more sliding steps {sum(1 for r in rs if r['n'] >= 6)}.")
    if not st:
        print()
        continue
    yu = [e['yrUp'] for e in st if e['yrUp'] is not None]
    print(f"- On the sliding steps: |slip| p50 {f(q([e['slip'] for e in st]))} deg; the board's yaw rate toward the slide about its own up p50 "
          f"{f(q(yu))} deg/s (p25 {f(q(yu, .25))}, p75 {f(q(yu, .75))}), about the world's up {f(q([e['yrY'] for e in st]))} deg/s; "
          f"turning toward the slide about its own up on {f(sum(1 for x in yu if x > 0) / max(1, len(yu)) * 100, 0)} % of them.")
    print()
    print("| part | about the board's up: p50, N m (p25 / p75) | pooled impulse, N m s | toward the slide, % of steps | about the world's up (T's read on these steps): p50 | pooled impulse |")
    print('|---|---|---|---|---|---|')
    for kk, nm in NAMES:
        v = [e[kk] for e in st]
        vy = [e['y'][kk] for e in st]
        print(f"| {nm} | {f(q(v))} ({f(q(v, .25))} / {f(q(v, .75))}) | {f(sum(v) * DT, 2)} | {f(sum(1 for x in v if x > 0) / len(v) * 100, 0)} | "
              f"{f(q(vy))} | {f(sum(vy) * DT, 2)} |")
    print()
    print("**The call per ride about the board's up** (6 or more sliding steps; impulses toward the slide):\n")
    print('| rides | n | rider-driven | water-driven | mixed | none | W p50, N m s | R p50 | T p50 | fins | hull | rails | rest | R_L | R_tw | R_f |')
    print('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')
    for nm, g in (('all', [r for r in rs if r['n'] >= 6]), ('fell within 2 s', [r for r in rs if r['n'] >= 6 and r['f2']]),
                  ('survived 2 s', [r for r in rs if r['n'] >= 6 and not r['f2']])):
        if not g:
            print(f'| {nm} | 0 |' + ' - |' * 14)
            continue
        c = [call(r['A']) for r in g]
        A = lambda kk: f(q([r['A'][kk] for r in g]), 2)
        print(f"| {nm} | {len(g)} | {c.count('rider')} | {c.count('water')} | {c.count('mixed')} | {c.count('none')} | {A('W')} | {A('R')} | {A('T')} | "
              f"{A('fin')} | {A('hull')} | {A('rail')} | {A('rest')} | {A('RL')} | {A('Rtw')} | {A('Rf')} |")
    g = [r for r in rs if r['n'] >= 6]
    if g:
        c = [call(r['A']) for r in g]
        pooled = {kk: sum(r['A'][kk] for r in g) for kk in ('W', 'R')}
        top = max(('rider', 'water', 'mixed', 'none'), key=c.count)
        share = c.count(top) / len(c)
        pat = 'rider' if pooled['R'] > 0 >= pooled['W'] else 'water' if pooled['W'] > 0 >= pooled['R'] else 'mixed'
        verdict = top if top in ('rider', 'water') and share >= 2 / 3 and pat == top else 'mixed'
        cy = [call(r['Ay']) for r in g]
        print(f"\n- **The arm's call about the board's up (T.4's rules): {verdict + '-driven' if verdict != 'mixed' else 'mixed'}** "
              f"({c.count(top)} of {len(c)} rides {top}; pooled W {f(pooled['W'], 2)}, R {f(pooled['R'], 2)} N m s). "
              f"The same rides about the world's up: rider {cy.count('rider')}, water {cy.count('water')}, mixed {cy.count('mixed')}, none {cy.count('none')}.")
        hu = abs(sum(e['hull'] for e in st)); hy = abs(sum(e['y']['hull'] for e in st))
        fu = abs(sum(e['Rf'] for e in st)); fy = abs(sum(e['y']['Rf'] for e in st))
        print(f"- Pooled |hull| about the board's up over the world's: {f(hu / max(1e-9, hy), 2)}; |R_f|: {f(fu / max(1e-9, fy), 2)}.")
    print()
