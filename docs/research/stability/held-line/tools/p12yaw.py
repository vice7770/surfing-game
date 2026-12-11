"""3.9q phase 12, amendment T: the board's yaw on the gentle line split into the water's part and the rider's, from the
closed yaw ledger already in every `w` row (PROBE on by default since 3.6c), read only.

usage: python3 -I p12yaw.py <runs dir> [seeds, default 1,2,3,4,5,6,7,8]
  `hisway:band` placed rides from <runs>/p9/A0, `hisway` from <runs>/p8/A0 (equal to p11x1's rows on seeds 1-5).

Window: tS 0.25-1.5 s, standing steps before the fall. The slip: the board's centre through the water at its own sample,
in the board's frame (`b` row: `vb` - `w` on `bu` x `bf`), + toward the board's left; sliding steps |slip| >= 4 deg.
Every torque (N m, the step's mean about the world's up, + turning the nose toward the board's left) is signed with the
slip, so + turns the nose toward the side the board slides to.
  T  `yTot`, the board's own I dw/dt;  G `yGy`;
  W  the water: yB + yP + yAm + yRad + yFr + yBed + yFin + yRail + yFro + ySuc; apart: fins `yFin`, rails `yRail`,
     hull `yP + yAm + yRad`, rest `yB + yFr + yBed + yFro + ySuc`;
  R  `yRid`, the residual (everything the rider's coupling carries); within it R_L = -low * uy * d(turn)/dt (the lower
     body held to the board's turn), R_tw = jTw / sH (the twist joint's reaction), R_f = R - R_L - R_tw (the feet).
The closure (T.3): T = W + R + G per row; T against the observed (om_k - om_k-1) / dt, OLS through the origin.
The call (T.4), per ride with 6 or more sliding steps, from the impulses toward the slide: rider-driven R > 0 >= W;
water-driven W > 0 >= R; mixed both > 0; none both <= 0.
"""
import json
import math
import os
import sys

root = sys.argv[1]
SEEDS = [int(x) for x in sys.argv[2].split(',')] if len(sys.argv) > 2 else list(range(1, 9))
DEG = 180 / math.pi
DT = 1 / 60
ARMS = (('hisway:band', 'p9/A0'), ('hisway', 'p8/A0'))
WATER = ('yB', 'yP', 'yAm', 'yRad', 'yFr', 'yBed', 'yFin', 'yRail', 'yFro', 'ySuc')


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
        if kind not in ('w', 'b', 'pp', 'summary'):
            continue
        if f'"script":"{script}"' not in line:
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


def slip_of(b):
    left = cross(b['bu'], b['bf'])
    rel = [b['vb'][i] - b['w'][i] for i in range(3)]
    return math.atan2(dot(rel, left), max(dot(rel, b['bf']), 1e-6)) * DEG


STEPS = {}   # arm -> list of step dicts
RIDES = {}   # arm -> list of ride dicts
CLOS = {}    # arm -> (arith residuals, alpha, T)
for script, run in ARMS:
    st, rs, ar, al, tt = [], [], [], [], []
    for seed in SEEDS:
        path = os.path.join(root, run, f'big_s{seed}.jsonl')
        for wave, rd in sorted(load(path, script).items()):
            sm = rd.get('sum') or {}
            if sm.get('stand') is None:
                continue
            if script != 'hisway' and not (rd.get('pp') or {}).get('placed'):
                continue
            W_, B_ = rd.get('w', {}), rd.get('b', {})
            tf = sm.get('fellAfterStand')
            kf = round(tf * 60) if tf is not None else None
            kend = 90 if kf is None else min(90, kf)
            ride = {'seed': seed, 'wave': wave, 'fell': tf, 'f2': tf is not None and tf <= 2, 'n': 0, 'nw': 0,
                    'A': {k: 0.0 for k in ('T', 'W', 'R', 'G', 'fin', 'rail', 'hull', 'rest', 'RL', 'Rtw', 'Rf')}, 'yr': []}
            lows = []
            for k in range(15, kend + 1):
                w, b, w0 = W_.get(k), B_.get(k), W_.get(k - 1)
                if w is None or b is None or w0 is None:
                    continue
                ride['nw'] += 1
                Wsum = sum(w[x] for x in WATER)
                ar.append(w['yTot'] - (Wsum + w['yRid'] + w['yGy']))
                alpha = (w['om'] - w0['om']) / DT
                al.append(alpha)
                tt.append(w['yTot'])
                lows.append(w['low'])
                sl = slip_of(b)
                if abs(sl) < 4:
                    continue
                s = 1 if sl > 0 else -1
                RL = -w['low'] * w['uy'] * (w['turn'] - w0['turn']) / DT
                Rtw = w['jTw'] / w['sH'] if w.get('sH') else 0.0
                parts = {
                    'T': w['yTot'], 'W': Wsum, 'R': w['yRid'], 'G': w['yGy'], 'fin': w['yFin'], 'rail': w['yRail'],
                    'hull': w['yP'] + w['yAm'] + w['yRad'], 'rest': w['yB'] + w['yFr'] + w['yBed'] + w['yFro'] + w['ySuc'],
                    'RL': RL, 'Rtw': Rtw, 'Rf': w['yRid'] - RL - Rtw,
                }
                e = {kk: s * v for kk, v in parts.items()}
                e['alpha'] = s * alpha
                e['yr'] = s * w['om'] * DEG
                e['slip'] = abs(sl)
                e['f2'] = ride['f2']
                e['k'] = k
                st.append(e)
                ride['n'] += 1
                ride['yr'].append(e['yr'])
                for kk in ride['A']:
                    ride['A'][kk] += e[kk] * DT
            ride['lowSpread'] = (max(lows) - min(lows)) / max(1e-9, q(lows)) if lows else None
            ride['low'] = q(lows)
            rs.append(ride)
    STEPS[script], RIDES[script], CLOS[script] = st, rs, (ar, al, tt)


def call(A):
    if A['R'] > 0 and A['W'] <= 0:
        return 'rider'
    if A['W'] > 0 and A['R'] <= 0:
        return 'water'
    if A['W'] > 0 and A['R'] > 0:
        return 'mixed'
    return 'none'


print('# 3.9q phase 12: the yaw split on the gentle line (amendment T; `tools/p12yaw.py`)\n')
print(f"Read only: the closed yaw ledger in the `w` rows already on disk (PROBE on by default since 3.6c). `hisway:band` placed "
      f"rides from `p9/A0`, `hisway` from `p8/A0`, Big seeds {SEEDS}, A0, 8 s. Window tS 0.25-1.5 s, standing; sliding steps "
      f"|slip| >= 4 deg. Torques in N m, the step's mean about the world's up, signed so + turns the nose toward the side the "
      f"board slides to; impulses in N m s.\n")

print('## The closure (T.3)\n')
print('| arm | rows | arithmetic: |T - (W + R + G)| p50 / max, N m | T on the observed yaw acceleration: fitted inertia, kg m2 | R2 |')
print('|---|---|---|---|---|')
fits = {}
for script, _ in ARMS:
    ar, al, tt = CLOS[script]
    sxx = sum(a * a for a in al)
    sl = sum(a * t for a, t in zip(al, tt)) / sxx if sxx else None
    ss = sum((t - sl * a) ** 2 for a, t in zip(al, tt))
    st = sum(t * t for t in tt)
    r2 = 1 - ss / st if st else None
    fits[script] = (sl, r2)
    print(f"| `{script}` | {len(ar)} | {f(q([abs(x) for x in ar]), 4)} / {f(max(abs(x) for x in ar), 4)} | {f(sl, 3)} | {f(r2, 4)} |")
s1, s2 = fits['hisway:band'][0], fits['hisway'][0]
ok = all(r2 is not None and r2 >= 0.90 for _, r2 in fits.values()) and abs(s1 - s2) / ((s1 + s2) / 2) <= 0.15
print(f"\n- **The closure against the motion {'PASSES' if ok else 'FAILS'}** (T.3: R2 >= 0.90 on each arm, the inertias within 15 %: "
      f"{f(abs(s1 - s2) / ((s1 + s2) / 2) * 100, 1)} %).")

# T.3b: the corrected check, T against (R I_b R^T dw)_y / dt with the board's own tensor (`p12-inertia.ts`) and the full
# world angular velocity from the fins' tap (`wb`, p11x1 seeds 1-5, rows equal to p9/p8 there). No fitted parameter.
IB = [[0.4258658616990128, 0.0, 0.0], [0.0, 0.4494053898546335, -0.009407104443640556], [0.0, -0.009407104443640556, 0.026205078447844657]]


def world_yrow(b):
    """The y row of R I_b R^T, R's columns the board's left, up and forward in the world."""
    up, fw = b['bu'], b['bf']
    left = cross(up, fw)
    Rm = [[left[i], up[i], fw[i]] for i in range(3)]
    RI = [[sum(Rm[i][k] * IB[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
    return [sum(RI[1][k] * Rm[j][k] for k in range(3)) for j in range(3)]


ok3b = True
print('\n**T.3b, the corrected check** (`p11x1` seeds 1-5; T against (R I_b R^T dw)_y / dt, no fitted parameter):\n')
print('| arm | rows | slope of T on the prediction (through the origin) | R2 | |T - prediction| p50 / p90, N m |')
print('|---|---|---|---|---|')
for script, _ in ARMS:
    xs, ys = [], []
    for seed in [s_ for s_ in SEEDS if s_ <= 5]:
        base = os.path.join(root, 'p11x1', 'A0', f'big_s{seed}')
        if not os.path.exists(base + '.fin.jsonl'):
            continue
        wb = {}
        for line in open(base + '.fin.jsonl'):
            if f'"script":"{script}"' in line:
                r = json.loads(line)
                wb[(r['wave'], round(r['tS'] * 60))] = r['wb']
        rides = load(base + '.jsonl', script)
        for wave, rd in rides.items():
            sm = rd.get('sum') or {}
            if sm.get('stand') is None or (script != 'hisway' and not (rd.get('pp') or {}).get('placed')):
                continue
            tf = sm.get('fellAfterStand')
            kend = 90 if tf is None else min(90, round(tf * 60))
            for k in range(15, kend + 1):
                w, b, w1, w0 = rd.get('w', {}).get(k), rd.get('b', {}).get(k), wb.get((wave, k)), wb.get((wave, k - 1))
                if w is None or b is None or w1 is None or w0 is None:
                    continue
                yr = world_yrow(b)
                xs.append(sum(yr[j] * (w1[j] - w0[j]) for j in range(3)) / DT)
                ys.append(w['yTot'])
    sxx = sum(x * x for x in xs)
    sl3 = sum(x * y for x, y in zip(xs, ys)) / sxx
    r23 = 1 - sum((y - sl3 * x) ** 2 for x, y in zip(xs, ys)) / sum(y * y for y in ys)
    err = [abs(y - x) for x, y in zip(xs, ys)]
    ok3b = ok3b and 0.95 <= sl3 <= 1.05 and r23 >= 0.95
    print(f"| `{script}` | {len(xs)} | {f(sl3, 3)} | {f(r23, 4)} | {f(q(err), 3)} / {f(q(err, .9), 3)} |")
print(f"\n- **T.3b {'PASSES' if ok3b else 'FAILS'}** (slope 0.95-1.05 and R2 >= 0.95 on each arm).")
ok = ok3b
for script, _ in ARMS:
    rs = RIDES[script]
    spread = [r['lowSpread'] for r in rs if r['lowSpread'] is not None]
    print(f"- `low` (the lower body's yaw inertia) on `{script}`: p50 {f(q([r['low'] for r in rs]), 3)} kg m2; its spread within a ride "
          f"(max - min over p50) p50 {f(q(spread), 3)}, max {f(max(spread) if spread else None, 3)}.")
print()
if not ok:
    print('**The split is not read (T.3).**')
    sys.exit(0)

for script, _ in ARMS:
    st, rs = STEPS[script], RIDES[script]
    nwin = sum(r['nw'] for r in rs)
    print(f"## `{script}`\n")
    print(f"- Rides standing{' (placed)' if script != 'hisway' else ''}: {len(rs)}; window steps {nwin}; sliding steps {len(st)} "
          f"({f(len(st) / max(1, nwin) * 100, 1)} %); rides with 6 or more sliding steps {sum(1 for r in rs if r['n'] >= 6)}.")
    if not st:
        print()
        continue
    print(f"- On the sliding steps: |slip| p50 {f(q([e['slip'] for e in st]))} deg; the board's yaw rate toward the slide p50 "
          f"{f(q([e['yr'] for e in st]))} deg/s (p25 {f(q([e['yr'] for e in st], .25))}, p75 {f(q([e['yr'] for e in st], .75))}); "
          f"turning toward the slide on {f(sum(1 for e in st if e['yr'] > 0) / len(st) * 100, 0)} % of them; its yaw accelerating "
          f"toward the slide on {f(sum(1 for e in st if e['alpha'] > 0) / len(st) * 100, 0)} %.")
    print()
    print('| part | p50 over the sliding steps, N m (p25 / p75) | pooled impulse, N m s | toward the slide on, % of steps |')
    print('|---|---|---|---|')
    names = (('T', 'T, the board itself (I dw/dt)'), ('W', 'W, the water'), ('fin', '  the fins'), ('rail', '  the rails'),
             ('hull', '  the hull (pressure, added mass, radiation)'), ('rest', '  the rest (buoyancy, friction, bed, froth, suction)'),
             ('R', 'R, the rider (the residual)'), ('RL', '  R_L, the lower body held to the turn'), ('Rtw', '  R_tw, the twist joint'),
             ('Rf', '  R_f, the feet (residual)'), ('G', 'G, gyroscopic'))
    for kk, nm in names:
        v = [e[kk] for e in st]
        print(f"| {nm} | {f(q(v))} ({f(q(v, .25))} / {f(q(v, .75))}) | {f(sum(v) * DT, 2)} | {f(sum(1 for x in v if x > 0) / len(v) * 100, 0)} |")
    rl_against = [e for e in st if e['alpha'] != 0]
    print(f"\n- R_L against the board's yaw acceleration on {f(sum(1 for e in rl_against if e['RL'] * e['alpha'] < 0) / max(1, len(rl_against)) * 100, 0)} % of the sliding steps.")
    print()
    print('**The call per ride** (6 or more sliding steps; impulses toward the slide):\n')
    print('| rides | n | rider-driven | water-driven | mixed | none | W impulse p50, N m s | R impulse p50 | T impulse p50 | fins | hull | rails | R_tw | R_f | R_L |')
    print('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')
    groups = [('all', [r for r in rs if r['n'] >= 6])]
    if script != 'hisway':
        groups += [('fell within 2 s', [r for r in rs if r['n'] >= 6 and r['f2']]), ('survived 2 s', [r for r in rs if r['n'] >= 6 and not r['f2']])]
    else:
        groups += [('fell within 2 s', [r for r in rs if r['n'] >= 6 and r['f2']]), ('survived 2 s', [r for r in rs if r['n'] >= 6 and not r['f2']])]
    for nm, g in groups:
        if not g:
            print(f'| {nm} | 0 | - | - | - | - | - | - | - | - | - | - | - | - | - |')
            continue
        c = [call(r['A']) for r in g]
        A = lambda kk: f(q([r['A'][kk] for r in g]), 2)
        print(f"| {nm} | {len(g)} | {c.count('rider')} | {c.count('water')} | {c.count('mixed')} | {c.count('none')} | {A('W')} | {A('R')} | {A('T')} | "
              f"{A('fin')} | {A('hull')} | {A('rail')} | {A('Rtw')} | {A('Rf')} | {A('RL')} |")
    g = [r for r in rs if r['n'] >= 6]
    if g:
        c = [call(r['A']) for r in g]
        pooled = {kk: sum(r['A'][kk] for r in g) for kk in ('W', 'R')}
        top = max(('rider', 'water', 'mixed', 'none'), key=c.count)
        share = c.count(top) / len(c)
        pat = 'rider' if pooled['R'] > 0 >= pooled['W'] else 'water' if pooled['W'] > 0 >= pooled['R'] else 'mixed'
        verdict = (top if top in ('rider', 'water') and share >= 2 / 3 and pat == top else 'mixed')
        print(f"\n- **The arm's call (T.4): {verdict}-driven**" if verdict != 'mixed' else "\n- **The arm's call (T.4): mixed**", end='')
        print(f" ({c.count(top)} of {len(c)} rides {top}; pooled W {f(pooled['W'], 2)}, R {f(pooled['R'], 2)} N m s).")
    print()
