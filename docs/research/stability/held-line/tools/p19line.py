"""3.9q phase 19, amendment AB.1: the lean asked against the body, the force lines, the centre of mass, the roll moment
and the ankle, on rows already written. Read only.

usage: python3 -I p19line.py <runs dir> <run:script,run:script,...> <seeds, comma-separated> [late]

3.9q phase 21: with `late`, a 3-4 s window is added (standing steps to the fall or 4 s); every other read is as before.

U.7's rides (placed, standing, a `b` row at tS 0 with |left_y| >= sin 3 deg); standing steps to the fall or 3 s.
Windows by tS: 0-0.5, 0.5-1, 1-2, 2-3 s; each cell p50 (p10 / p90).

Two planes, + toward the face (the side of the face read once per ride: the sign of the board's left on s at its first
standing `b` row, which is the lean arms' `ss`):
- A, across the heading: the axis ss * (the heading's horizontal left), the plane of the stick's lean, the balance's
  bank and the game's `bank` (the `o` row's angles are the game's, + to the board's left, signed here by ss);
- B, about the face's level axis: h, the horizontal part of s (toward the top of the face).
A vector's tilt in a plane is atan2(v . axis, v_y).

The force lines:
- the rider's own: the mean contact force on him over the step (`lc` row `cf`);
- the system's: f = a + g y, a the step's change of the mass-weighted velocity of `vb` and `vr` (as p16hread), split into
  the part along the system's mean velocity over the step (the path's speed-up) and the part across it (the turn's
  centripetal part); each part's tilt is atan(part . axis / f_y).
"""
import json
import math
import os
import sys

root, pairs, seeds = sys.argv[1], sys.argv[2].split(','), sys.argv[3].split(',')
DT = 1 / 60
G = 9.81
DEG = 180 / math.pi
SOLE = 96.0
WINS = (('0-0.5 s', 0, 29), ('0.5-1 s', 30, 59), ('1-2 s', 60, 119), ('2-3 s', 120, 180), ('0.5-3 s pooled', 30, 180))
LATE = len(sys.argv) > 4 and sys.argv[4] == 'late'
if LATE:
    WINS = WINS[:4] + (('3-4 s', 181, 240),) + WINS[4:]
KEND = 240 if LATE else 180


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
    return n, s, list(cross(n, s))


def tilt(v, ax):
    return math.atan2(dot(v, ax), v[1]) * DEG


def q(xs, p=0.5):
    if not xs:
        return None
    xs = sorted(xs)
    i = p * (len(xs) - 1)
    lo = int(math.floor(i))
    hi = min(lo + 1, len(xs) - 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def tri(xs, d=1):
    if not xs:
        return '-'
    return f'{q(xs):.{d}f} ({q(xs, .1):.{d}f} / {q(xs, .9):.{d}f})'


class _Multi:
    """Appends to every window the step falls in."""

    def __init__(self, outs):
        self.outs = outs

    def __getitem__(self, key):
        return _Fan([o[key] for o in self.outs])


class _Fan:
    def __init__(self, lists):
        self.lists = lists

    def append(self, v):
        for x in self.lists:
            x.append(v)


KINDS = ('b', 'o', 'w', 'lc', 'bd', 'sh', 'bk', 'summary', 'pp')


def load(run, sc, seed):
    base = os.path.join(root, run, f'big_s{seed}')
    tag = f'"script":"{sc}",'
    rides = {}
    for line in open(base + '.jsonl'):
        if tag not in line or not line.startswith('{"kind":"'):
            continue
        kind = line[9:line.index('"', 9)]
        if kind not in KINDS:
            continue
        r = json.loads(line)
        if r.get('script') != sc:
            continue
        rd = rides.setdefault(r['wave'], {})
        if kind in ('summary', 'pp'):
            rd[kind] = r
        else:
            rd.setdefault(kind, {})[round(r['tS'] * 60)] = r
    return rides


ROWS = (
    ('ask', 'A: the lean asked (`ask`)'),
    ('tgt', 'A: the balance\'s target bank (`rBank`)'),
    ('tgtR', 'A: its reference roll of the board (`rRoll`)'),
    ('est', 'A: its estimate of the bank (`pBank`)'),
    ('gb', 'A: the body\'s `bank` (the game\'s, sway left out)'),
    ('legA', 'A: the leg line (centre of mass less the feet) from the vertical'),
    ('rfA', 'A: the rider\'s own force line (`cf`)'),
    ('sfA', 'A: the system\'s force line'),
    ('sfAt', 'A: of which the path\'s speed-up'),
    ('sfAn', 'A: of which the turn (centripetal)'),
    ('lrA', 'A: the leg line less the rider\'s force line'),
    ('lsA', 'A: the leg line less the system\'s force line'),
    ('shortA', 'A: the ask less the body\'s `bank` (the shortfall)'),
    ('legB', 'B: the leg line from the vertical'),
    ('rfB', 'B: the rider\'s own force line'),
    ('sfB', 'B: the system\'s force line'),
    ('sfBt', 'B: of which the path\'s speed-up'),
    ('sfBn', 'B: of which the turn (centripetal)'),
    ('lrB', 'B: the leg line less the rider\'s force line'),
    ('lsB', 'B: the leg line less the system\'s force line'),
    ('aL', 'the system\'s acceleration along its path, m/s2'),
    ('aN', 'its centripetal part, m/s2'),
    ('cmF', 'centre of mass across the deck less the feet, m (+ toward the face rail)'),
    ('cmC', 'centre of mass across the deck less the board\'s centre, m'),
    ('mR', 'the rider\'s roll moment on the board, N m (+ toward the top of the face)'),
    ('lev', 'its lever, the moment over the contact force, m'),
    ('aT', 'the ankle abs aT, N m (the sole 96)'),
    ('off', 'the leg line off the rider\'s force line, 3-D, deg'),
    ('allow', 'the most the sole allows off it, asin(96 / (cf L)), deg'),
    ('cfr', 'control 3: the contact force over m_r (a_r + g y), magnitudes'),
)
PCT = {'aL': 2, 'aN': 2, 'cmF': 3, 'cmC': 3, 'lev': 3, 'cfr': 3, 'aT': 0, 'mR': 0}

print('# 3.9q phase 19: the lean asked, the body and the force lines (amendment AB.1; `tools/p19line.py`)\n')
print(f'Big seeds {", ".join(seeds)}; U.7\'s rides; standing steps. Angles in deg, + toward the face (plane A, across the '
      'heading) or toward the top of the face (plane B, about the face\'s level axis). p50 (p10 / p90).\n')
summary = {}
for pair in pairs:
    run, sc = pair.split(':', 1)
    O = {w[0]: {k: [] for k, _ in ROWS} for w in WINS}
    nride = 0
    match = [0, 0]
    psi = []
    for seed in seeds:
        rides = load(run, sc, seed)
        for wave, rd in rides.items():
            sm = rd.get('summary') or {}
            if sm.get('stand') is None or not (rd.get('pp') or {}).get('placed'):
                continue
            B = rd.get('b', {})
            if 0 not in B or abs(cross(B[0]['bu'], B[0]['bf'])[1]) < math.sin(3 / DEG):
                continue
            nride += 1
            n0, s0, _ = axes(B[0])
            ss = 1 if dot(cross(B[0]['bu'], B[0]['bf']), s0) >= 0 else -1
            BD = rd.get('bd', {})
            ssb = next((v['ss'] for _, v in sorted(BD.items()) if v.get('ss') is not None), None)
            if ssb is not None and ssb != ss:
                print(f'side mismatch {sc} seed {seed} wave {wave}: {ss} against ss {ssb}')
            tf = sm.get('fellAfterStand')
            kend = KEND if tf is None else min(KEND, round(tf * 60) - 1)
            Ob, W, LC, SH, BK = rd.get('o', {}), rd.get('w', {}), rd.get('lc', {}), rd.get('sh', {}), rd.get('bk', {})
            for k in range(1, kend + 1):
                b, pv = B.get(k), B.get(k - 1)
                if b is None or pv is None:
                    continue
                wins = [O[w[0]] for w in WINS if w[1] <= k <= w[2]]
                if not wins:
                    continue
                o = _Multi(wins)
                n, s, t = axes(b)
                h = unit([s[0], 0, s[2]])
                bf, bu = b['bf'], b['bu']
                fh = unit([bf[0], 0, bf[2]])
                eA = [ss * fh[2], 0, -ss * fh[0]]
                if 30 <= k <= 180:
                    psi.append(math.degrees(math.acos(max(-1, min(1, -dot(unit([bf[i] - dot(bf, n) * n[i] for i in range(3)]), s))))))
                ob = Ob.get(k)
                if ob is not None and ob.get('ask') is not None:
                    o['ask'].append(ss * ob['ask'])
                    if ob.get('rBank') is not None:
                        o['tgt'].append(ss * ob['rBank'])
                        if 30 <= k <= 180:
                            match[0] += 1
                            match[1] += abs(ob['rBank'] - ob['ask']) <= 0.1
                    if ob.get('rRoll') is not None:
                        o['tgtR'].append(ss * ob['rRoll'])
                    if ob.get('pBank') is not None:
                        o['est'].append(ss * ob['pBank'])
                    o['gb'].append(ss * ob['bank'])
                    o['shortA'].append(ss * ob['ask'] - ss * ob['bank'])
                M = b['mb'] + b['mr']
                V1 = [(b['mb'] * b['vb'][i] + b['mr'] * b['vr'][i]) / M for i in range(3)]
                V0 = [(pv['mb'] * pv['vb'][i] + pv['mr'] * pv['vr'][i]) / M for i in range(3)]
                a = [(V1[i] - V0[i]) / DT for i in range(3)]
                f = [a[0], a[1] + G, a[2]]
                vh = unit([(V1[i] + V0[i]) / 2 for i in range(3)])
                al = dot(a, vh)
                at = [al * vh[i] for i in range(3)]
                an = [a[i] - at[i] for i in range(3)]
                o['aL'].append(al)
                o['aN'].append(math.sqrt(dot(an, an)))
                for ax, P in ((eA, 'A'), (h, 'B')):
                    o[f'sf{P}'].append(tilt(f, ax))
                    o[f'sf{P}t'].append(math.atan2(dot(at, ax), f[1]) * DEG)
                    o[f'sf{P}n'].append(math.atan2(dot(an, ax), f[1]) * DEG)
                lc = LC.get(k)
                bd = BD.get(k)
                cf = lc['cf'] if lc is not None else None
                if cf is not None:
                    o['rfA'].append(tilt(cf, eA))
                    o['rfB'].append(tilt(cf, h))
                    ar = [(b['vr'][i] - pv['vr'][i]) / DT for i in range(3)]
                    o['cfr'].append(math.sqrt(dot(cf, cf)) / (b['mr'] * math.sqrt(ar[0] ** 2 + (ar[1] + G) ** 2 + ar[2] ** 2)))
                if bd is not None:
                    db, d, lf = bd['db'], bd['d'], bd['lf']
                    eD = [ss * x for x in lf]
                    o['legA'].append(tilt(db, eA))
                    o['legB'].append(tilt(db, h))
                    o['lsA'].append(tilt(db, eA) - tilt(f, eA))
                    o['lsB'].append(tilt(db, h) - tilt(f, h))
                    o['cmF'].append(dot(db, eD))
                    o['cmC'].append(dot(d, eD))
                    if cf is not None:
                        o['lrA'].append(tilt(db, eA) - tilt(cf, eA))
                        o['lrB'].append(tilt(db, h) - tilt(cf, h))
                        c = dot(unit(db), unit(cf))
                        o['off'].append(math.degrees(math.acos(max(-1, min(1, c)))))
                        o['allow'].append(math.degrees(math.asin(min(1, SOLE / (math.sqrt(dot(cf, cf)) * bd['L'])))))
                w = W.get(k)
                if w is not None:
                    sg = 1 if dot(bf, t) >= 0 else -1
                    bk = BK.get(k)
                    hq = bk['qH'] if bk is not None and not bk.get('first') and bk.get('qH') is not None else 0
                    sh = SH.get(k)
                    yq = (sh.get('yq') or 0) if sh is not None else 0
                    m = sg * (w['qRid'] - (hq + yq))
                    o['mR'].append(m)
                    o['aT'].append(abs(w['aT']))
                    if cf is not None:
                        o['lev'].append(m / math.sqrt(dot(cf, cf)))
    summary[sc] = O
    print(f'## `{sc}` (`{run}`): {nride} rides; the board\'s heading from straight down the face p50 over tS 0.5-3 s '
          f'{q(psi):.1f} deg; `rBank` within 0.1 deg of the ask on {match[1]} of {match[0]} steps over tS 0.5-3 s\n')
    print('| quantity | ' + ' | '.join(f'{w[0]} (n {len(O[w[0]]["sfA"])})' for w in WINS) + ' |')
    print('|---|' + '---|' * len(WINS))
    for key, label in ROWS:
        print(f'| {label} | ' + ' | '.join(tri(O[w[0]][key], PCT.get(key, 1)) for w in WINS) + ' |')
    # aT p90 on the whole 0.5-3 s
    allv = O['0.5-1 s']['aT'] + O['1-2 s']['aT'] + O['2-3 s']['aT']
    print(f'\nOver tS 0.5-3 s: |aT| p50 {q(allv) if allv else float("nan"):.0f}, p90 {q(allv, .9) if allv else float("nan"):.0f} N m; '
          f'the leg line off the rider\'s force line p50 {q(O["0.5-1 s"]["off"] + O["1-2 s"]["off"] + O["2-3 s"]["off"]) or float("nan"):.1f} deg, '
          f'the sole\'s allowance p50 {q(O["0.5-1 s"]["allow"] + O["1-2 s"]["allow"] + O["2-3 s"]["allow"]) or float("nan"):.1f} deg.\n')
