"""3.9q phase 6, part 1 (the coordinator's 19:20 UTC order): the hull's roll moment on the Canyon's face, fitted from the
ride rows already on disk, against the game's picture and the flat-water rows. Read only: no run, no game process.

usage: python3 -I facefit.py <worktree> <runs dir> [--boot 500]
  <runs dir> holds p2/{sl,hw}/A0 (A0) and p5/{sl,hw}/{F11,F13}; 1a seeds 1-5, hw seeds 1-3; every script.

The ticks. Every standing tick (60 Hz) with the board in the water (the `b` row's flow not [0,0,0]), from tS 0.25 to
0.25 s before a fall, with both neighbours present. F11's and F13's ticks only from the first tick their `o` row differs
from A0's same ride (before that they are A0's, bit for bit). The `o`, `w` and `b` rows joined by (script, wave, tS).

The signs, the model's (3.6e §0.1): K = + the roll ledger (`w` row `q*`, about the board's centre of mass; + lifts the
board's +x, left, rail); phi = -o.rail (the board's roll from the water's up, rad); p = w.p (the roll rate about the
board's own long axis); r = -w.om (the world-up yaw rate, + nose right); beta = atan2(-(v . left), v . forward), v the
board's velocity less the flow under it (x and z, 3.6d's formula), left and forward the heading's level axes (o.hdg).
Rates of change by central differences over +-1 tick. Checked on the rows: d(roll)/dt against p, -d(hdg)/dt against r.
Each tick is folded by s = sign(phi): phi, beta, r, p, their rates and every moment and force are multiplied by s, so
the rail is always positive and a left turn reads as a right one.

The moments. Each of the ledger's rails, fins, pressure and buoyancy; S4 (their sum); S10 (the ten water terms:
buoyancy, pressure, addedMass, radiation, friction, bed, fins, rails, froth, suction; gyro and rider left out, as 3.6e);
S10deck = S10 moved to the deck, 0.031 m above the board's centre of mass (`plantAt`'s deckHeight), where the picture
and the flat-water rows give K: K_deck = K_cm + 0.031 Fx, Fx the ten water forces (`b` row) on the board's +x axis
(bu x bf). Fx is fitted too, as a check on beta.

The fits, per bin (speed through the water o.vS 9-10, 10-11, 11-12, 12-13 m/s x |rail| 0-12, 12-20 deg):
  A: least squares on [1, phi, beta, r, p] (the order's four);
  B: on [1, phi, beta, r, p, phi'', r', beta'] (3.6e's water regressors: the rates soak up the added mass's share);
  W: B's regressors within each ride (a ride's own mean taken out: ride fixed effects).
The uncertainty: a bootstrap by ride (a ride = bench, seed, wave and script, its A0, F11 and F13 ticks together),
percentiles 5-95. The collinearity: the scaled condition number (regressors centred, unit RMS) and each VIF. Beside,
spec A on each arm's ticks alone (the same physics on different paths).

The comparison, averaged over the bin's own ticks (speed and |rail|), model signs (`boardDerivatives`: K per roll = lab
roll K, per slip = lab slip K, per roll rate = lab rate K, per yaw rate = -lab yaw K - 0.236 slip K / v):
  pic:  the game's picture, `PLANT_SPEEDS` at v (held at 12 m/s above) plus `RAIL_PLANT`'s 9 m/s rail delta at |rail|;
  flat: the flat-water rows (phase 4, `out/p4-cells.jsonl`), the cells' own derivatives, bilinear in v (9, 11, 13) and
        |rail| (0, 10, 15, 20, 30).
"closer": the share of bootstrap draws in which the face's number is nearer the flat-water rows than the picture.
The flat-water `split` is not compared term by term: its K is booked about the lab's mass centre (its fins' K / Y is
0.92 m, the game's ledger's about 0.08 m). Fx against the lab's Y is compared per slip only, under 12 deg of rail (the
lab's Y is level, Fx is on the board's tilted axis).
"""
import json
import math
import random
import re
import sys

wt, runs = sys.argv[1], sys.argv[2]
BOOT = int(sys.argv[sys.argv.index('--boot') + 1]) if '--boot' in sys.argv else 500
DEG = 180 / math.pi
SETS = ('roll', 'slip', 'yaw', 'rate')
WATER = ('qB', 'qP', 'qAm', 'qRad', 'qFr', 'qBed', 'qFin', 'qRail', 'qFro', 'qSuc')
FORCES = ('Fb', 'Fp', 'Fam', 'Frad', 'Ffr', 'Fbed', 'Ffin', 'Frl', 'Ffro', 'Fsuc')
Z_DECK = 0.031
AHEAD = 0.236
TARGETS = {'rails': ('qRail',), 'fins': ('qFin',), 'pressure': ('qP',), 'buoyancy': ('qB',),
           'S4': ('qRail', 'qFin', 'qP', 'qB'), 'S10': WATER, 'S10deck': WATER + ('Fxd',), 'Fx': ('Fx',)}
NAMES = ('1', 'phi', 'beta', 'r', 'p', "phi''", "r'", "beta'")
SPEEDS = ((9, 10), (10, 11), (11, 12), (12, 13))
RAILS = ((0, 12), (12, 20))
SOURCES = [('A0', 'p2', 'sl', range(1, 6)), ('A0', 'p2', 'hw', range(1, 4)),
           ('F11', 'p5', 'sl', range(1, 6)), ('F11', 'p5', 'hw', range(1, 4)),
           ('F13', 'p5', 'sl', range(1, 6)), ('F13', 'p5', 'hw', range(1, 4))]

# ---- the tables
src = open(f'{wt}/src/physics/predictiveBalance.ts').read()
RAIL = {}
for m in re.finditer(r"'(\d+)\|(\d+)': \{ roll: \[([^\]]*)\], slip: \[([^\]]*)\], yaw: \[([^\]]*)\], rate: \[([^\]]*)\], trimYaw", src):
    RAIL[(int(m[1]), int(m[2]))] = {k: [float(x) for x in m[i].split(',')] for k, i in zip(SETS, (3, 4, 5, 6))}
STRAIGHT = {}
for m in re.finditer(r"'([\d.]+)': \{ roll: \[([^\]]*)\], slip: \[([^\]]*)\], yaw: \[([^\]]*)\], rate: \[([^\]]*)\], drag", src):
    STRAIGHT[float(m[1])] = {k: [float(x) for x in m[i].split(',')] for k, i in zip(SETS, (2, 3, 4, 5))}
assert sorted({v for v, _ in RAIL}) == [5, 7, 9], 'RAIL_PLANT is not 5, 7, 9 m/s'
ANG = (0, 10, 15, 20, 30, 40)
CELLS = {}
for line in open(f'{wt}/docs/research/stability/held-line/out/p4-cells.jsonl'):
    if line.strip():
        c = json.loads(line)
        CELLS[(c['v'], c['rail'])] = c


def seg(a, grid):
    j = 0
    while j < len(grid) - 2 and a > grid[j + 1]:
        j += 1
    return j, (a - grid[j]) / (grid[j + 1] - grid[j])


def lab_at(v):
    sp = sorted(STRAIGHT)
    v = max(sp[0], min(sp[-1], v))
    i, f = seg(v, sp)
    return {k: [x + f * (y - x) for x, y in zip(STRAIGHT[sp[i]][k], STRAIGHT[sp[i + 1]][k])] for k in SETS}


def picture(v, a):
    lab = lab_at(v)
    j, f = seg(a, ANG)
    lo, hi, base = RAIL[(9, ANG[j])], RAIL[(9, ANG[j + 1])], RAIL[(9, 0)]
    return {k: [lab[k][q] + lo[k][q] + f * (hi[k][q] - lo[k][q]) - base[k][q] for q in range(3)] for k in SETS}


def flat(v, a):
    vs = (9, 11, 13)
    i, fv = seg(max(9, min(13, v)), vs)
    j, fa = seg(a, ANG[:5])
    out = {}
    for k in SETS:
        g = [[CELLS[(vs[i + di], ANG[j + dj])][k]['per'][:3] for dj in (0, 1)] for di in (0, 1)]
        out[k] = [(1 - fv) * ((1 - fa) * g[0][0][q] + fa * g[0][1][q]) + fv * ((1 - fa) * g[1][0][q] + fa * g[1][1][q]) for q in range(3)]
    return out


def model_k(t, v):
    return [t['roll'][2], t['slip'][2], -t['yaw'][2] - AHEAD * t['slip'][2] / v, t['rate'][2]]


def model_fx(t, v):
    return [t['roll'][1], t['slip'][1], -t['yaw'][1] - AHEAD * t['slip'][1] / v, t['rate'][1]]


# ---- the ticks
def load(arm, phase, bench, seed):
    O, Wr, B, fell = {}, {}, {}, {}
    for line in open(f'{runs}/{phase}/{bench}/{arm}/big_s{seed}.jsonl'):
        if line.startswith('{"kind":"o"'):
            d = json.loads(line)
            O[(d['script'], d['wave'], round(d['tS'] * 60))] = (d, line)
        elif line.startswith('{"kind":"w"'):
            d = json.loads(line)
            Wr[(d['script'], d['wave'], round(d['tS'] * 60))] = d
        elif line.startswith('{"kind":"b"'):
            d = json.loads(line)
            B[(d['script'], d['wave'], round(d['tS'] * 60))] = d
        elif line.startswith('{"kind":"summary"'):
            d = json.loads(line)
            fell[(d['script'], d['wave'])] = d.get('fellAfterStand')
    return O, Wr, B, fell


def slip(o, b):
    h = o['hdg'] / DEG
    fw, lf = (math.sin(h), math.cos(h)), (math.cos(h), -math.sin(h))
    vx, vz = b['vb'][0] - b['w'][0], b['vb'][2] - b['w'][2]
    return math.atan2(-(vx * lf[0] + vz * lf[1]), vx * fw[0] + vz * fw[1])


A0_LINES = {}
TICKS = []   # (ride, arm, v, |rail| deg, x = [1, phi, beta, r, p, phi'', r', beta'], {moment: value})
checks = {'droll_p': [], 'dhdg_r': []}
for arm, phase, bench, seeds in SOURCES:
    for seed in seeds:
        O, Wr, B, fell = load(arm, phase, bench, seed)
        rides = {}
        for (sc, wv, k) in O:
            rides.setdefault((sc, wv), []).append(k)
        for (sc, wv), ks in rides.items():
            ks.sort()
            if arm == 'A0':
                for k in ks:
                    A0_LINES[(bench, seed, sc, wv, k)] = O[(sc, wv, k)][1]
                start = ks[0]
            else:
                start = next((k for k in ks if A0_LINES.get((bench, seed, sc, wv, k)) != O[(sc, wv, k)][1]), None)
                if start is None:
                    continue
            f = fell.get((sc, wv))
            last = (f - 0.25) * 60 if f is not None else 1e9
            for k in ks:
                if k < start or k < 15 or k > last:
                    continue
                kk = [(sc, wv, k + d) for d in (-1, 0, 1)]
                if not all(x in O and x in Wr and x in B for x in kk):
                    continue
                o, w, b = O[kk[1]][0], Wr[kk[1]], B[kk[1]]
                if any(B[x]['w'] == [0, 0, 0] for x in kk):
                    continue
                v, rail = o['vS'], o['rail']
                if not (9 <= v < 13 and abs(rail) < 20):
                    continue
                phi = -rail / DEG
                beta = slip(o, b)
                betad = (slip(O[kk[2]][0], B[kk[2]]) - slip(O[kk[0]][0], B[kk[0]])) * 30
                p, r = w['p'], -w['om']
                phidd = (Wr[kk[2]]['p'] - Wr[kk[0]]['p']) * 30
                rd = (-Wr[kk[2]]['om'] + Wr[kk[0]]['om']) * 30
                droll = (-O[kk[2]][0]['roll'] + O[kk[0]][0]['roll']) / DEG * 30
                dh = (O[kk[2]][0]['hdg'] - O[kk[0]][0]['hdg'] + 180) % 360 - 180
                checks['droll_p'].append((droll, p))
                checks['dhdg_r'].append((-dh / DEG * 30, r))
                s = 1 if phi >= 0 else -1
                M = {q: s * w[q] for q in WATER}
                u, f_ = b['bu'], b['bf']
                xb = (u[1] * f_[2] - u[2] * f_[1], u[2] * f_[0] - u[0] * f_[2], u[0] * f_[1] - u[1] * f_[0])
                fx = sum(sum(b[F][i] * xb[i] for i in range(3)) for F in FORCES)
                M['Fx'] = s * fx
                M['Fxd'] = s * Z_DECK * fx
                x = [1.0, s * phi, s * beta, s * r, s * p, s * phidd, s * rd, s * betad]
                TICKS.append(((bench, seed, sc, wv), arm, v, abs(rail), x, M))
        del O, Wr, B


def corr_slope(pairs):
    n = len(pairs)
    mx = sum(a for a, _ in pairs) / n
    my = sum(b for _, b in pairs) / n
    sxx = sum((a - mx) ** 2 for a, _ in pairs)
    syy = sum((b - my) ** 2 for _, b in pairs)
    sxy = sum((a - mx) * (b - my) for a, b in pairs)
    return sxy / math.sqrt(sxx * syy), sxy / sxx


# ---- linear algebra (pure Python)
def solve(A, b):
    n = len(A)
    M = [row[:] + [b[i]] for i, row in enumerate(A)]
    for c in range(n):
        piv = max(range(c, n), key=lambda i: abs(M[i][c]))
        if abs(M[piv][c]) < 1e-300:
            return None
        M[c], M[piv] = M[piv], M[c]
        for i in range(c + 1, n):
            f = M[i][c] / M[c][c]
            for j in range(c, n + 1):
                M[i][j] -= f * M[c][j]
    x = [0.0] * n
    for i in range(n - 1, -1, -1):
        x[i] = (M[i][n] - sum(M[i][j] * x[j] for j in range(i + 1, n))) / M[i][i]
    return x


def inverse(A):
    n = len(A)
    cols = [solve(A, [1.0 if i == j else 0.0 for i in range(n)]) for j in range(n)]
    return [[cols[j][i] for j in range(n)] for i in range(n)]


def jacobi_eig(A):
    n = len(A)
    a = [row[:] for row in A]
    for _ in range(100):
        if sum(a[i][j] ** 2 for i in range(n) for j in range(n) if i != j) < 1e-22:
            break
        for p in range(n):
            for q in range(p + 1, n):
                if abs(a[p][q]) < 1e-300:
                    continue
                th = (a[q][q] - a[p][p]) / (2 * a[p][q])
                t = (1 if th >= 0 else -1) / (abs(th) + math.sqrt(th * th + 1))
                c = 1 / math.sqrt(t * t + 1)
                s = t * c
                for k in range(n):
                    akp, akq = a[k][p], a[k][q]
                    a[k][p], a[k][q] = c * akp - s * akq, s * akp + c * akq
                for k in range(n):
                    apk, aqk = a[p][k], a[q][k]
                    a[p][k], a[q][k] = c * apk - s * aqk, s * apk + c * aqk
    return sorted(a[i][i] for i in range(n))


def value(t, g):
    return sum(t[5][q] for q in TARGETS[g])


def stats(ticks, dim):
    """Per ride: X'X, X'y for every moment, on the first `dim` regressors (column 0 the constant)."""
    cl = {}
    for t in ticks:
        x = t[4][:dim]
        c = cl.get(t[0])
        if c is None:
            c = cl[t[0]] = {'xx': [[0.0] * dim for _ in range(dim)], 'xy': {g: [0.0] * dim for g in TARGETS}}
        for i in range(dim):
            xi, row = x[i], c['xx'][i]
            for j in range(dim):
                row[j] += xi * x[j]
        for g in TARGETS:
            y, acc = value(t, g), c['xy'][g]
            for i in range(dim):
                acc[i] += x[i] * y
    return cl


def within(cl):
    """Ride fixed effects: each ride's own mean taken out (from its sums), the constant dropped."""
    out = {}
    for k, c in cl.items():
        n = c['xx'][0][0]
        sx = c['xx'][0]
        dim = len(sx)
        xx = [[c['xx'][i][j] - sx[i] * sx[j] / n for j in range(1, dim)] for i in range(1, dim)]
        xy = {g: [c['xy'][g][i] - sx[i] * c['xy'][g][0] / n for i in range(1, dim)] for g in TARGETS}
        out[k] = {'xx': xx, 'xy': xy}
    return out


def fit(cl, weights):
    dim = len(next(iter(cl.values()))['xx'])
    XX = [[0.0] * dim for _ in range(dim)]
    XY = {g: [0.0] * dim for g in TARGETS}
    for k, wgt in weights.items():
        c = cl[k]
        for i in range(dim):
            ci, Xi = c['xx'][i], XX[i]
            for j in range(dim):
                Xi[j] += wgt * ci[j]
        for g in TARGETS:
            cg, Xg = c['xy'][g], XY[g]
            for i in range(dim):
                Xg[i] += wgt * cg[i]
    return {g: solve(XX, XY[g]) for g in TARGETS}


def collinearity(ticks, dim):
    n = len(ticks)
    z = []
    for i in range(1, dim):
        c = [t[4][i] for t in ticks]
        m = sum(c) / n
        s = math.sqrt(sum((x - m) ** 2 for x in c) / n) or 1.0
        z.append([(x - m) / s for x in c])
    C = [[sum(a * b for a, b in zip(z[i], z[j])) / n for j in range(len(z))] for i in range(len(z))]
    ev = jacobi_eig(C)
    inv = inverse(C)
    return math.sqrt(ev[-1] / ev[0]) if ev[0] > 0 else float('inf'), [inv[i][i] for i in range(len(z))], C


def q(xs, p):
    xs = sorted(xs)
    if not xs:
        return float('nan')
    i = (len(xs) - 1) * p
    lo = int(math.floor(i))
    hi = min(lo + 1, len(xs) - 1)
    return xs[lo] + (i - lo) * (xs[hi] - xs[lo])


def f0(x):
    return '–' if x is None or (isinstance(x, float) and math.isnan(x)) else f'{x:+.0f}'


def boot(cl, keys, rng):
    draws = []
    for _ in range(BOOT):
        w = {}
        for _ in keys:
            k = keys[rng.randrange(len(keys))]
            w[k] = w.get(k, 0) + 1
        draws.append(fit(cl, w))
    return draws


# ---- the report
say = print
say("# 3.9q phase 6, part 1: the hull's roll moment on the Canyon's face (read only; `tools/facefit.py`)\n")
cs, cr = corr_slope(checks['droll_p']), corr_slope(checks['dhdg_r'])
say(f'Sign checks on {len(checks["droll_p"])} ticks: d(roll)/dt (model sign) against p: correlation {cs[0]:+.3f}, slope '
    f'{cs[1]:+.3f}; -d(hdg)/dt against r: correlation {cr[0]:+.3f}, slope {cr[1]:+.3f}.\n')
arms = {}
for t in TICKS:
    arms[t[1]] = arms.get(t[1], 0) + 1
say(f'Ticks: {len(TICKS)} ({", ".join(f"{a} {n}" for a, n in sorted(arms.items()))}) in {len({t[0] for t in TICKS})} rides; '
    f'bootstrap {BOOT} draws by ride, percentiles 5-95.\n')
rng = random.Random(1)
BINS = {}
for t in TICKS:
    sb = next((x for x in SPEEDS if x[0] <= t[2] < x[1]), None)
    rb = next((x for x in RAILS if x[0] <= t[3] < x[1]), None)
    if sb and rb:
        BINS.setdefault((sb, rb), []).append(t)
SUMMARY = []
LAB = ('per roll (phi)', 'per slip (beta)', 'per yaw rate (r)', 'per roll rate (p)')
for sb in SPEEDS:
    for rb in RAILS:
        ticks = BINS.get((sb, rb), [])
        rides = sorted({t[0] for t in ticks})
        say(f'## {sb[0]}-{sb[1]} m/s, |rail| {rb[0]}-{rb[1]} deg: {len(ticks)} ticks in {len(rides)} rides '
            f'(A0 {sum(t[1] == "A0" for t in ticks)}, F11 {sum(t[1] == "F11" for t in ticks)}, F13 {sum(t[1] == "F13" for t in ticks)})\n')
        if len(rides) < 8 or len(ticks) < 200:
            say('Too few to fit (fewer than 8 rides or 200 ticks).\n')
            continue
        n = len(ticks)
        vbar, abar = sum(t[2] for t in ticks) / n, sum(t[3] for t in ticks) / n
        pic, fl, picy, fly = ([0.0] * 4 for _ in range(4))
        for t in ticks:
            P, F = picture(t[2], t[3]), flat(t[2], t[3])
            for acc, val in ((pic, model_k(P, t[2])), (fl, model_k(F, t[2])), (picy, model_fx(P, t[2])), (fly, model_fx(F, t[2]))):
                for i in range(4):
                    acc[i] += val[i] / n
        mean_abs = {qq: sum(abs(t[5][qq]) for t in ticks) / n for qq in WATER}
        spread = [math.sqrt(sum((t[4][i] - sum(u[4][i] for u in ticks) / n) ** 2 for t in ticks) / n) for i in (1, 2, 3, 4)]
        say(f'Mean speed {vbar:.2f} m/s, mean |rail| {abar:.1f} deg; the regressors\' spread (SD): phi {spread[0] * DEG:.1f} deg, '
            f'beta {spread[1] * DEG:.2f} deg, r {spread[2] * DEG:.1f} deg/s, p {spread[3] * DEG:.1f} deg/s. Mean |K| by term (N·m): '
            + ', '.join(f'{qq[1:]} {mean_abs[qq]:.0f}' for qq in WATER) + '\n')
        say(f'The pictures here (K about the deck, N·m/rad or per rad/s): pic {" / ".join(f0(x) for x in pic)}; '
            f'flat {" / ".join(f0(x) for x in fl)} (per roll / slip / yaw rate / roll rate). Side force per slip, pic '
            f'{f0(picy[1])}, flat {f0(fly[1])} N/rad.\n')
        res = {}
        for spec, dim in (('A', 5), ('B', 8), ('W', 8)):
            kappa, vif, C = collinearity(ticks, dim)
            cl = stats(ticks, dim)
            if spec == 'W':
                cl = within(cl)
            keys = list(cl)
            est = fit(cl, {k: 1 for k in keys})
            draws = boot(cl, keys, rng)
            off = 0 if spec == 'W' else 1
            res[spec] = (est, draws, off)
            say(f'### Spec {spec}' + {'A': ': [1, phi, beta, r, p]', 'B': ": [1, phi, beta, r, p, phi'', r', beta']",
                                      'W': ": B's regressors within each ride"}[spec]
                + f'. Scaled condition number {kappa:.1f}; VIF ' + ', '.join(f'{NAMES[i + 1]} {vif[i]:.1f}' for i in range(dim - 1))
                + (f'; correlations phi-r {C[0][2]:+.2f}, beta-r {C[1][2]:+.2f}, phi-beta {C[0][1]:+.2f}' if spec == 'A' else '') + '\n')
            say('| moment | ' + ' | '.join(LAB) + ' |')
            say('|---|' + '---|' * 4)
            for g in (TARGETS if spec == 'A' else ('S4', 'S10', 'S10deck', 'Fx')):
                cells = []
                for i in range(4):
                    b = [d[g][i + off] for d in draws if d[g] is not None]
                    txt = f'{f0(est[g][i + off])} [{f0(q(b, 0.05))}, {f0(q(b, 0.95))}]'
                    if g == 'S10deck':
                        closer = sum(abs(x - fl[i]) < abs(x - pic[i]) for x in b) / len(b)
                        txt += f' (pic {f0(pic[i])}, flat {f0(fl[i])}; flat closer in {closer:.2f})'
                    if g == 'Fx' and i == 1 and rb[1] <= 12:
                        txt += f' (pic {f0(picy[1])}, flat {f0(fly[1])})'
                    cells.append(txt)
                say(f'| {g} | ' + ' | '.join(cells) + ' |')
            say('')
        byarm = {}
        for a in ('A0', 'F11', 'F13'):
            sel = [t for t in ticks if t[1] == a]
            if len({t[0] for t in sel}) >= 6 and len(sel) >= 150:
                c = stats(sel, 5)
                byarm[a] = fit(c, {k: 1 for k in c})
        if byarm:
            say("Spec A on each arm's ticks alone, S10deck per roll / slip / yaw rate / roll rate: " + '; '.join(
                f'{a} ' + ' / '.join(f0(e['S10deck'][i + 1]) for i in range(4)) for a, e in byarm.items()) + '\n')
        SUMMARY.append((sb, rb, n, len(rides), pic, fl, res))

say('## Summary: K per roll and per slip about the deck (S10deck), each spec, against the two pictures\n')
say('| bin | ticks / rides | pic per roll, per slip | flat per roll, per slip | A per roll | B per roll | W per roll | A per slip | B per slip | W per slip |')
say('|---|---|---|---|---|---|---|---|---|---|')
for sb, rb, n, nr, pic, fl, res in SUMMARY:
    row = [f'{sb[0]}-{sb[1]} m/s, {rb[0]}-{rb[1]}°', f'{n} / {nr}', f'{f0(pic[0])}, {f0(pic[1])}', f'{f0(fl[0])}, {f0(fl[1])}']
    for i in (0, 1):
        for spec in ('A', 'B', 'W'):
            est, draws, off = res[spec]
            b = [d['S10deck'][i + off] for d in draws if d['S10deck'] is not None]
            row.append(f'{f0(est["S10deck"][i + off])} [{f0(q(b, 0.05))}, {f0(q(b, 0.95))}]')
    say('| ' + ' | '.join(row) + ' |')
