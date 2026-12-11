"""3.9q phase 12, post hoc (not registered; read after T.2c's split): WHERE along the board the side loads act, on
`hisway:band`'s sliding steps (the same window, slip and sign as T.2c), from `p12/A0`.

usage: python3 -I p12where.py <runs dir> [run, default p12/A0] [seeds, default 1,...,8]

For each group of the water, its side force F_lat (the `b` row's mean force per part, on the board's left) and its
moment about the board's up (T.2c's reconstruction); the effective lever = sum(moment) / sum(F_lat), m from the board's
centre of mass, + forward. tau_up = z F_lat - x F_along, so the lever is z where the along-board load's offset is small.
The feet's side force on the board is the board's own side momentum less the water and the board's weight:
F_c = m_b (a_lat - g_lat) - F_water,lat (m_b 2.54 kg), and its lever R_f,up / F_c.
Places from the `p` rows (from the tail, m; the board's centre of mass is 0.833 m from the tail): the feet's normal-load
centre `Nz`, the wetted span `wA`-`wF`. The fins (`p12-inertia.ts`): the side fins 0.553 m and the centre fin 0.743 m
behind the centre of mass.
"""
import json
import math
import os
import sys

root = sys.argv[1]
RUN = sys.argv[2] if len(sys.argv) > 2 else 'p12/A0'
SEEDS = [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else list(range(1, 9))
DT = 1 / 60
DEG = 180 / math.pi
MB = 2.54
CM_FROM_TAIL = 1.778 / 2 - 0.05603833454838039
PARTS = {
    'B': ('yB', 'qB', 'mB', 'Fb'), 'P': ('yP', 'qP', 'mP', 'Fp'), 'Am': ('yAm', 'qAm', 'mAm', 'Fam'), 'Rad': ('yRad', 'qRad', 'mRad', 'Frad'),
    'Fr': ('yFr', 'qFr', 'mFr', 'Ffr'), 'Bed': ('yBed', 'qBed', 'mBed', 'Fbed'), 'Fin': ('yFin', 'qFin', 'mFin', 'Ffin'),
    'Rail': ('yRail', 'qRail', 'mRl', 'Frl'), 'Fro': ('yFro', 'qFro', 'mFro', 'Ffro'), 'Suc': ('ySuc', 'qSuc', 'mSuc', 'Fsuc'),
}
GROUPS = {'fins': ('Fin',), 'hull': ('P', 'Am', 'Rad'), 'rails': ('Rail',), 'rest': ('B', 'Fr', 'Bed', 'Fro', 'Suc')}


def q(xs, p=0.5):
    xs = sorted(x for x in xs if x is not None)
    if not xs:
        return None
    i = (len(xs) - 1) * p
    lo = int(math.floor(i))
    hi = min(lo + 1, len(xs) - 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def f(x, n=2):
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
        if kind in ('summary', 'pp'):
            rd[kind] = r
        else:
            rd.setdefault(kind, {})[round(r['tS'] * 60)] = r
    return rides


def up_of(w, p, ky, kq, km, left, fw, up):
    return (w[ky] + p[km] * left[1] - w[kq] * fw[1]) / up[1]


for script in ('hisway:band', 'hisway'):
    acc = {g: [0.0, 0.0] for g in list(GROUPS) + ['water', 'feet']}
    per = {g: [] for g in list(GROUPS) + ['water', 'feet']}
    Nz, wA, wF, Lz, n = [], [], [], [], 0
    nb = []   # (slip rad, water's moment about the board's up, speed) on every window step, for the weathervane's slope
    for seed in SEEDS:
        path = os.path.join(root, RUN, f'big_s{seed}.jsonl')
        if not os.path.exists(path):
            continue
        for wave, rd in sorted(load(path, script).items()):
            sm = rd.get('summary') or {}
            if sm.get('stand') is None or (script != 'hisway' and not (rd.get('pp') or {}).get('placed')):
                continue
            tf = sm.get('fellAfterStand')
            kend = 90 if tf is None else min(90, round(tf * 60))
            W_, B_, P_ = rd.get('w', {}), rd.get('b', {}), rd.get('p', {})
            for k in range(15, kend + 1):
                w, b, p, w0, b0 = W_.get(k), B_.get(k), P_.get(k), W_.get(k - 1), B_.get(k - 1)
                if None in (w, b, p, w0, b0):
                    continue
                up, fw = b['bu'], b['bf']
                left = cross(up, fw)
                rel = [b['vb'][i] - b['w'][i] for i in range(3)]
                sl = math.atan2(dot(rel, left), max(dot(rel, fw), 1e-6)) * DEG
                wup = sum(up_of(w, p, *PARTS[x][:3], left, fw, up) for x in PARTS)
                nb.append((sl / DEG, wup, math.sqrt(dot(rel, rel))))
                if abs(sl) < 4:
                    continue
                s = 1 if sl > 0 else -1
                n += 1
                tw, fl = 0.0, 0.0
                for g, parts in GROUPS.items():
                    t = sum(up_of(w, p, *PARTS[x][:3], left, fw, up) for x in parts)
                    F = sum(dot(b[PARTS[x][3]], left) for x in parts)
                    acc[g][0] += s * t
                    acc[g][1] += s * F
                    if abs(F) > 20:
                        per[g].append(t / F)
                    tw += t
                    fl += F
                acc['water'][0] += s * tw
                acc['water'][1] += s * fl
                if abs(fl) > 20:
                    per['water'].append(tw / fl)
                a_lat = dot([(b['vb'][i] - b0['vb'][i]) / DT for i in range(3)], left)
                g_lat = -9.81 * left[1]
                Fc = MB * (a_lat - g_lat) - fl
                rid = up_of(w, p, 'yRid', 'qRid', 'mRid', left, fw, up)
                RL = -w['low'] * (w['turn'] - w0['turn']) / DT
                Rtw = w['jTw'] / (w['sH'] * w['uy']) if w.get('sH') else 0.0
                Rf = rid - RL - Rtw
                acc['feet'][0] += s * Rf
                acc['feet'][1] += s * Fc
                if abs(Fc) > 20:
                    per['feet'].append(Rf / Fc)
                for lst, key in ((Nz, 'Nz'), (wA, 'wA'), (wF, 'wF'), (Lz, 'Lz')):
                    if p.get(key) is not None:
                        lst.append(p[key])
    print(f"## `{script}`: where the side loads act (post hoc)\n")
    print(f"Sliding steps: {n}. Side force signed so + pushes toward the side the board slides to; moment signed so + turns the nose "
          f"toward it. Lever: m from the board's centre of mass (0.833 m from the tail), + forward.\n")
    print('| load | side force, pooled mean N | moment about the board\'s up, pooled mean N m | effective lever, pooled (m) | per-step lever p50 (p25 / p75), steps with abs(F) > 20 N |')
    print('|---|---|---|---|---|')
    for g in list(GROUPS) + ['water', 'feet']:
        T, F = acc[g]
        lab = {'feet': "the feet (the rider's contact: R_f and the board's side balance)", 'water': 'the water, all'}.get(g, g)
        lev = T / F if abs(F) > 1e-9 else None
        pl = per[g]
        print(f"| {lab} | {f(F / max(1, n), 1)} | {f(T / max(1, n), 1)} | {f(lev)} | {f(q(pl))} ({f(q(pl, .25))} / {f(q(pl, .75))}), {len(pl)} |")
    if nb:
        sxx = sum(x * x for x, _, _ in nb)
        sxy = sum(x * y for x, y, _ in nb)
        k = sxy / sxx
        r2 = 1 - sum((y - k * x) ** 2 for x, y, _ in nb) / sum(y * y for _, y, _ in nb)
        U = q([u for _, _, u in nb])
        print(f"\n- The water's moment about the board's up against the slip (every window step, {len(nb)}; OLS through the origin): "
              f"{f(k, 0)} N m per rad of slip (R2 {f(r2, 2)}), + turning the nose into the slide; speed through the water p50 {f(U, 1)} m/s, "
              f"so {f(k * (6.5 / U) ** 2, 0)} N m/rad scaled by the square of the speed to 6.5 m/s.")
    print(f"\n- From the tail (the `p` rows, p50 over the same steps): the feet's normal-load centre {f(q(Nz))} m (that is "
          f"{f(q(Nz) - CM_FROM_TAIL if Nz else None)} m from the centre of mass); the hull's lift centre {f(q(Lz))} m; the wetted span "
          f"{f(q(wA))}-{f(q(wF))} m. The board's centre of mass is {f(CM_FROM_TAIL, 3)} m from the tail; the side fins -0.553 m and the "
          f"centre fin -0.743 m from it.\n")
