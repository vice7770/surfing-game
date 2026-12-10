"""3.9q phase 8 (b), amendment P: the placed trim (`hisway:place`) beside his way (`hisway`) on the same waves, A0, 8 s.

usage: python3 -I placeread.py <runs dir> <seeds, e.g. 1,2,3,4>      files <runs>/p8/A0/big_s<seed>.jsonl

Reads, per amendment P (P.3-P.4):
- the dose: D1 (the placed nose within 3 deg of the keep-pace heading recomputed on the tS 0 `b` row) and D2 (the face
  share `ff` within 0.35-0.65 at tS 1 and tS 2, the nearest standing row within +-1 step); on the line = both;
- per script: the 8 s balance falls, amendment O's O1 (balance falls at >= 6 m/s on the last standing `f` row at or
  before the fall), O2 (the same under 6), O3 (the first standing frame from tS 0.75 s under 6 m/s after one at 6 or
  more; paired where both drop), the speed through the water at tS 3, 5 and 8, the face share and the nose and track
  from the wave's travel over time, and the keep-pace track acos(cs / |vG|);
- the placed rides' falls in their first 2 s: cause, time, speed, the lean rate toward the fall's side 0.25 s before;
  the controller's turn before the fall: the stick toward the open side (+, along the wave) or down the face (-), its
  mean over the last 0.5 s and its largest, the shifts seen in the last 1 s, and the fall's side against the stick
  (the body's bank on the last `o` row, regress.py's rule: inside or outside by more than 10 deg)
  (`o.bankRate` x the sign of the last row's bank, nextfall.py's read);
- the coordinator's addition: on both scripts' standing `b` rows from tS 0.5 s (valid frame), the water's rise under
  the board (`w` y) by face band; the drag D = -(sum of the water's forces on board and rider along vb - w) / (board +
  rider mass), by the speed through the water (|vb - w|) and band; the implied trim v = g w / D(v) per band (solved on
  the band's own D curve, else all bands'); the rise and the face slope (w = c tan(beta)) an 8 m/s and a 6 m/s trim
  would need; and the check w / (c tan(beta)) with beta the surface slope under the board (`sl`);
- added once the first rows were read (the face changes over the ride): the rise, the slope and the crest speed by
  band and by time since the stand (0.5-1.5, 1.5-3, 3-5, 5-8 s); and the measured change of the speed through the water
  (`f` vW, centred over +-2 steps) on the face (0.2 or more) by band and by the track's angle from the wave's travel
  (0-15, 15-30, 30-45, 45-60, 60+ deg), with the implied trim at each cell's own w (both scripts, standing frames from
  tS 0.5 s, none within 0.5 s of a fall);
- the same by the distance ahead of the crest (the wave frame's `aoc`: 0-2, 2-4, 4-6, 6-9, 9-12, 12+ m), since late in
  the rides the face share reads boards far ahead of the crest as mid-face (a long, gentle lower face): the rise, the
  slope, the face share and height, D, and the implied trim at the cell's w (all bands' D curve), by time since the
  stand; and the face's height at the tracked crest point over time (`pf`); the trim again with the rise 0.5 and
  0.7 m/s lower (3.9g's measured excess of today's upward flow at the stand, `?flowW=kinematic` off by default); and the
  measured speed change by the distance ahead of the crest and the track (dvW/dt, none within 0.5 s of a fall), per
  script;
- the peel prints: on each ride's side (the placed ride's dir, his way's own `side`), at tS 0, 1, 2 and 3, the
  breaking on that side (found to the edge, within 50 m), its distance and the peel rate; the open shoulder's end; and
  per wave (`pf`), the breaking length along the crest and the nearest breaking each side of the tracked point over time.
Every reading carries amendment P.6's caveat: the placed start is not natural.
"""
import json
import math
import os
import sys

root = sys.argv[1]
SEEDS = [int(x) for x in sys.argv[2].split(',')]
SCRIPTS = ('hisway', 'hisway:place')
G = 9.81
ARM = 45
WATER = ('Fb', 'Fp', 'Fam', 'Frad', 'Ffr', 'Fbed', 'Ffin', 'Frl', 'Ffro', 'Fsuc', 'Frw')
BANDS = ((0.2, 0.4), (0.4, 0.6), (0.6, 0.8), (0.8, 1.0))


def q(xs, p=0.5):
    xs = sorted(x for x in xs if x is not None and x == x)
    if not xs:
        return None
    k = (len(xs) - 1) * p
    lo, hi = int(math.floor(k)), int(math.ceil(k))
    return xs[lo] + (xs[hi] - xs[lo]) * (k - lo)


def fmt(x, n=2):
    return '-' if x is None else f'{x:.{n}f}'


def dist(xs, n=2):
    xs = [x for x in xs if x is not None]
    return f'{fmt(q(xs), n)} ({fmt(q(xs, .25), n)}-{fmt(q(xs, .75), n)})' if xs else '-'


def wrap(a):
    return (a + 180.0) % 360.0 - 180.0


def load(path):
    rides, fronts = {}, {}
    for line in open(path):
        r = json.loads(line)
        k = r['kind']
        if k == 'pf':
            fronts.setdefault(r['wave'], []).append(r)
            continue
        s = r.get('script')
        if s not in SCRIPTS:
            continue
        key = (s, r['wave'])
        if k == 'summary':
            rides.setdefault(key, {})['sum'] = r
        elif k == 'pp':
            rides.setdefault(key, {})['pp'] = r
        elif k in ('f', 'o', 'b', 'pt', 'pl') and 'tS' in r:
            if k == 'f' and r.get('ph') != 'standing':
                continue
            rides.setdefault(key, {}).setdefault(k, {})[round(r['tS'] * 60)] = r
    return rides, fronts


R, FR = {}, {}
for seed in SEEDS:
    path = os.path.join(root, 'p8', 'A0', f'big_s{seed}.jsonl')
    if not os.path.exists(path):
        continue
    rides, fronts = load(path)
    for key, rd in rides.items():
        R[(seed,) + key] = rd
    for w, rows in fronts.items():
        FR[(seed, w)] = rows


def near(D, k, d=(0, 1, -1)):
    for e in d:
        if k + e in D:
            return D[k + e]
    return None


def angle_from(vx, vz, dx, dz):
    h = math.hypot(vx, vz)
    if h < 0.3:
        return None
    return math.degrees(math.acos(max(-1, min(1, (vx * dx + vz * dz) / h / math.hypot(dx, dz)))))


def frame(b):
    """Nose and track from the wave's travel (unsigned), the keep-pace track and heading, vW through the water."""
    if b is None or not b.get('fv'):
        return None
    v, w, f = b['vb'], b['w'], b.get('bf')
    dx, dz = b['dX'], b['dZ']
    vh = math.hypot(v[0], v[2])
    rx, rz = v[0] - w[0], v[2] - w[2]
    vW = math.hypot(rx, rz)
    fd = w[0] * dx + w[2] * dz
    cosk = (b['cs'] - fd) / vW if vW > 0.3 else None
    return {
        'nose': angle_from(f[0], f[2], dx, dz) if f else None, 'track': angle_from(v[0], v[2], dx, dz),
        'needT': math.degrees(math.acos(min(1.0, b['cs'] / vh))) if vh > 0.3 else None,
        'needH': math.degrees(math.acos(max(-1, min(1, cosk)))) if cosk is not None else None, 'cosk': cosk,
        'ff': b['ff'], 'aoc': b['aoc'], 'cs': b['cs'], 'vW': vW,
    }


def ride(rd, script):
    sm = rd.get('sum', {})
    if sm.get('stand') is None:
        return None
    F, B, O = rd.get('f', {}), rd.get('b', {}), rd.get('o', {})
    ks = sorted(F)
    if not ks:
        return None
    tf = sm.get('fellAfterStand')
    kf = round(tf * 60) if tf is not None else None
    out = {'fell': tf, 'cause': sm.get('cause'), 'script': script}
    last = [k for k in ks if kf is None or k <= kf]
    out['vfall'] = F[last[-1]]['vW'] if (tf is not None and last) else None
    reach = next((k for k in ks if k >= ARM and F[k]['vW'] >= 6), None)
    k6 = next((k for k in ks if reach is not None and k > reach and F[k]['vW'] < 6 and (kf is None or k <= kf)), None)
    out['reached6'] = reach is not None
    out['t6'] = k6 / 60 if k6 is not None else None
    for t in (0, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8):
        k = min(round(t * 60), 479) if t == 8 else round(t * 60)
        f = near(F, k)
        out[f'v{t}'] = f['vW'] if f and (kf is None or k <= kf) else None
        fr = frame(near(B, k))
        out[f'fr{t}'] = fr if (kf is None or k <= kf) else None
    # the fall's lean rate (nextfall.py's read): toward the fall's side 0.25 s before
    if tf is not None and O:
        ko = [k for k in sorted(O) if k <= kf]
        if ko:
            lastO = O[ko[-1]]
            sf = 1 if (lastO.get('bank') or 0) >= 0 else -1
            pre = O.get(ko[-1] - 15)
            out['rate'] = sf * pre['bankRate'] if pre and pre.get('bankRate') is not None else None
    if script == 'hisway:place':
        pp = rd.get('pp')
        out['pp'] = pp
        b0 = frame(near(B, 0, (0,)))
        out['D1'] = None
        if pp and pp.get('placed') and b0 is not None and b0['needH'] is not None:
            out['D1'] = abs(pp['after']['nose'] - b0['needH'])
            out['D1track'] = abs(b0['track'] - b0['needT']) if b0['track'] is not None and b0['needT'] is not None else None
        out['k0'] = pp['k'] if pp else None
        f1, f2 = frame(near(B, 60)), frame(near(B, 120))
        out['D2'] = None if (f1 is None or f2 is None) else (0.35 <= f1['ff'] <= 0.65 and 0.35 <= f2['ff'] <= 0.65)
        out['online'] = bool(out['D1'] is not None and out['D1'] <= 3 and out['D2'])
        PT = rd.get('pt', {})
        out['shift'] = {t: (PT[round(t * 60)]['shift'] if round(t * 60) in PT else None) for t in (0, 0.5, 1, 2, 3, 5)}
        if tf is not None and PT:
            dr = (pp or {}).get('dir') or 1
            kp = [k for k in sorted(PT) if k <= kf]
            last30 = [PT[k]['st'] * dr for k in kp if k > kf - 30 and PT[k].get('st') is not None]
            out['stUp'] = sum(last30) / len(last30) if last30 else None
            out['stMax'] = max(last30, key=abs) if last30 else None
            out['shifts'] = sorted(set(PT[k]['shift'] for k in kp if k > kf - 60))
            st_last = next((PT[k]['st'] for k in reversed(kp) if abs(PT[k].get('st') or 0) > 0.05), None)
            ko = [k for k in sorted(O) if k <= kf] if O else []
            if ko and st_last is not None:
                bk = (O[ko[-1]].get('bank') or 0) * (1 if st_last > 0 else -1)
                out['side'] = 'inside' if bk > 10 else ('outside' if bk < -10 else 'upright')
    # the peel prints on the ride's side
    PL = rd.get('pl', {})
    out['peel'] = {}
    for t in (0, 1, 2, 3):
        p = PL.get(round(t * 60))
        if not p or not p.get('ok'):
            continue
        side = (rd.get('pp') or {}).get('dir') if script == 'hisway:place' else p['side']
        mine, other = (p['p'], p['m']) if side == 1 else (p['m'], p['p'])
        out['peel'][t] = {'brk': mine[0], 'end': mine[2], 'edge': mine[3], 'brkO': other[0], 'pr': p['prP'] if side == 1 else p['prM'], 'H0': p['H0'], 'a0': p['a0']}
    return out


X = {k: ride(rd, k[1]) for k, rd in R.items()}
X = {k: x for k, x in X.items() if x is not None}
print('# 3.9q phase 8 (b): the placed trim beside his way (amendment P; `tools/placeread.py`)\n')
print(f'Seeds {",".join(map(str, SEEDS))}, Big, A0, 8 s. The placed start is not natural (amendment P.6): the board is turned onto the line in '
      'one step and the rider re-mounted plumb, so the balance restarts.\n')

# the dose
P = [x for k, x in X.items() if k[1] == 'hisway:place']
H = [x for k, x in X.items() if k[1] == 'hisway']
print('## The dose (P.3)\n')
d1 = [x for x in P if x.get('D1') is not None]
print(f"- placed rides: {len(P)} (his way on the same waves: {len(H)}); placed: {sum(1 for x in P if (x.get('pp') or {}).get('placed'))}; "
      f"cos k clamped: {sum(1 for x in P if (x.get('pp') or {}).get('clamped'))}")
print(f"- D1 (nose within 3 deg of the keep-pace heading at tS 0): {sum(1 for x in d1 if x['D1'] <= 3)} of {len(d1)}; |nose - k| p50 {dist([x['D1'] for x in d1])} deg; "
      f"|track - acos(cs/|vG|)| {dist([x.get('D1track') for x in d1])} deg")
print(f"- the keep-pace heading at the stand k: {dist([x['k0'] for x in P], 1)} deg; the speed through the water placed: {dist([(x.get('pp') or {}).get('vW') for x in P])} m/s; "
      f"the face share before: {dist([((x.get('pp') or {}).get('before') or {}).get('ff') for x in P])}; ahead of the crest before: {dist([((x.get('pp') or {}).get('before') or {}).get('aoc') for x in P], 1)} m")
st2 = [x for x in P if x['fell'] is None or x['fell'] > 2]
on = [x for x in P if x['online']]
print(f"- standing at tS 2: {len(st2)}; D2 (0.35-0.65 at tS 1 and 2): {sum(1 for x in st2 if x['D2'])}; on the line (D1 and D2): {len(on)} of {len(st2)}; "
      f"dose {'DELIVERED' if len(st2) and len(on) >= len(st2) / 2 else 'NOT delivered'} (at least half needed)")
for t in (0, 0.5, 1, 2, 3):
    print(f"  - the controller's shift at tS {t}: +15 {sum(1 for x in P if x['shift'].get(t) == 15)}, 0 {sum(1 for x in P if x['shift'].get(t) == 0)}, -15 {sum(1 for x in P if x['shift'].get(t) == -15)}")
print()


def lines(name, xs):
    bal = [x for x in xs if x['fell'] is not None and x['cause'] == 'balance']
    oth = [x for x in xs if x['fell'] is not None and x['cause'] != 'balance']
    o1 = sum(1 for x in bal if x['vfall'] is not None and x['vfall'] >= 6)
    o2 = sum(1 for x in bal if x['vfall'] is not None and x['vfall'] < 6)
    dropped = [x for x in xs if x['t6'] is not None]
    fell_first = sum(1 for x in xs if x['t6'] is None and x['reached6'] and x['fell'] is not None)
    held = sum(1 for x in xs if x['t6'] is None and x['reached6'] and x['fell'] is None)
    never = sum(1 for x in xs if not x['reached6'])
    print(f"| {name} | {len(xs)} | {len(bal)} | {o1} | {o2} | {len(oth)} | {len(dropped)} / {fell_first} / {held} / {never} | {dist([x['t6'] for x in dropped])} | "
          f"{dist([x['v3'] for x in xs])} ({sum(1 for x in xs if x['v3'] is not None)}) | {dist([x['v5'] for x in xs])} ({sum(1 for x in xs if x['v5'] is not None)}) | "
          f"{dist([x['v8'] for x in xs])} ({sum(1 for x in xs if x['v8'] is not None)}) |")


print('## The lines (amendment O, P.4)\n')
print('| script | rides | balance falls by 8 s | O1 at >= 6 m/s | O2 stalls | other causes | first drop under 6: dropped / fell first / stood 8 s without / never at 6 | O3 time to it, s | vW at tS 3, m/s (n) | at tS 5 | at tS 8 |')
print('|---|---|---|---|---|---|---|---|---|---|---|')
lines('hisway', H)
lines('hisway:place', P)
lines('hisway:place, on the line', on)
lines('hisway, the same waves as the on-the-line rides', [X[(k[0], 'hisway', k[2])] for k, x in X.items() if k[1] == 'hisway:place' and x['online'] and (k[0], 'hisway', k[2]) in X])
print()
pairs = []
for k, x in X.items():
    if k[1] != 'hisway:place':
        continue
    h = X.get((k[0], 'hisway', k[2]))
    if h and x['t6'] is not None and h['t6'] is not None:
        pairs.append((x['t6'] - h['t6'], x['online']))
print(f"- O3 paired (placed - his way, both drop): p50 {dist([d for d, _ in pairs])} s, n {len(pairs)}; on the line: {dist([d for d, o in pairs if o])} s, n {sum(1 for _, o in pairs if o)}")
for name, xs in (('placed', P), ('on the line', on)):
    still = [x for x in xs if x['v5'] is not None]
    print(f"- {name}: at 6 m/s or more at tS 5: {sum(1 for x in still if x['v5'] >= 6)} of {len(xs)} ({len(still)} standing); at 8 or more: {sum(1 for x in still if x['v5'] >= 8)}")
print()

print('## Over time (p50 over the rides standing then; angles from the wave\'s travel, unsigned)\n')
print('| script | tS | standing | vW, m/s | face share | ahead of the crest, m | nose, deg | track, deg | keep-pace track acos(cs/vG), deg | keep-pace heading, deg |')
print('|---|---|---|---|---|---|---|---|---|---|')
for name, xs in (('hisway', H), ('hisway:place', P), ('place, on the line', on)):
    for t in (0, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8):
        frs = [x[f'fr{t}'] for x in xs if x.get(f'fr{t}')]
        print(f"| {name} | {t} | {sum(1 for x in xs if x[f'v{t}'] is not None)} | {fmt(q([x[f'v{t}'] for x in xs]))} | {fmt(q([f['ff'] for f in frs]))} | {fmt(q([f['aoc'] for f in frs]), 1)} | "
              f"{fmt(q([f['nose'] for f in frs]), 0)} | {fmt(q([f['track'] for f in frs]), 0)} | {fmt(q([f['needT'] for f in frs]), 0)} | {fmt(q([f['needH'] for f in frs]), 0)} |")
print()

print('## The placed rides\' falls in their first 2 s\n')
early = [x for x in P if x['fell'] is not None and x['fell'] <= 2]
earlyH = [x for x in H if x['fell'] is not None and x['fell'] <= 2]
print(f"- placed: {len(early)} of {len(P)} (his way: {len(earlyH)} of {len(H)}); causes {sorted(set(x['cause'] for x in early))}; at tS {dist([x['fell'] for x in early])} s; "
      f"speed {dist([x['vfall'] for x in early])} m/s; lean rate toward the fall 0.25 s before {dist([x.get('rate') for x in early], 0)} deg/s")
for x in sorted(early, key=lambda x: x['fell']):
    print(f"  - {x['cause']} at tS {x['fell']:.2f}, {fmt(x['vfall'])} m/s, lean rate {fmt(x.get('rate'), 0)} deg/s, k {fmt(x['k0'], 1)} deg, face before {fmt(((x.get('pp') or {}).get('before') or {}).get('ff'))}; "
          f"stick toward the open side over the last 0.5 s: mean {fmt(x.get('stUp'))}, largest {fmt(x.get('stMax'))}; shifts in the last 1 s {x.get('shifts')}; {x.get('side')}")
ups = [x for x in early if (x.get('stUp') or 0) > 0.1]
dns = [x for x in early if (x.get('stUp') or 0) < -0.1]
print(f"- in the last 0.5 s the stick turned toward the open side (mean > 0.1) on {len(ups)} of {len(early)}, down the face (mean < -0.1) on {len(dns)}; "
      f"sides: inside {sum(1 for x in early if x.get('side') == 'inside')}, outside {sum(1 for x in early if x.get('side') == 'outside')}, upright {sum(1 for x in early if x.get('side') == 'upright')}")
print()

# the bands: the rise, the drag and the implied trim
rows = []
for k, rd in R.items():
    B = rd.get('b', {})
    for kk, b in B.items():
        if kk < 30 or not b.get('fv') or 'vb' not in b:
            continue
        v, w = b['vb'], b['w']
        rel = [v[i] - w[i] for i in range(3)]
        sp = math.sqrt(sum(x * x for x in rel))
        if sp < 1:
            continue
        u = [x / sp for x in rel]
        m = b['mb'] + b['mr']
        Fs = [0.0, 0.0, 0.0]
        for key in WATER:
            F = b.get(key)
            if F and None not in F:
                Fs = [Fs[i] + F[i] for i in range(3)]
        Dg = -(Fs[0] * u[0] + Fs[1] * u[1] + Fs[2] * u[2]) / m
        sl = b.get('sl') or [0, 0]
        beta = math.atan(math.hypot(sl[0], sl[1]))
        F = rd.get('f', {})
        acc = (F[kk + 2]['vW'] - F[kk - 2]['vW']) * 15.0 if kk - 2 in F and kk + 2 in F else None
        fa = (rd.get('sum') or {}).get('fellAfterStand')
        late = fa is not None and fa - kk / 60 < 0.5
        tr = frame(b)
        rows.append({'ff': b['ff'], 'w': w[1], 'v': sp, 'D': Dg, 'cs': b['cs'], 'beta': beta, 'script': k[1], 't': kk / 60, 'acc': None if late else acc, 'aoc': b['aoc'], 'fh': b['fh'],
                     'track': tr['track'] if tr else None, 'vW': F[kk]['vW'] if kk in F else None, 'ride': k})


def band_of(ff):
    for lo, hi in BANDS:
        if lo <= ff < hi or (hi == 1.0 and ff >= 1.0):
            return (lo, hi)
    return None


def curve(rs):
    """p50 D by 1 m/s speed bin (bins with 20 frames or more)."""
    out = {}
    for lo in range(3, 14):
        ds = [r['D'] for r in rs if lo <= r['v'] < lo + 1]
        if len(ds) >= 20:
            out[lo + 0.5] = q(ds)
    return out


def D_at(cv, v):
    ks = sorted(cv)
    if not ks:
        return None
    if v <= ks[0]:
        return cv[ks[0]]
    if v >= ks[-1]:
        return cv[ks[-1]]
    for a, b in zip(ks, ks[1:]):
        if a <= v <= b:
            return cv[a] + (cv[b] - cv[a]) * (v - a) / (b - a)
    return None


def trim(w, cv):
    """The planing trim: the highest speed (2-14 m/s, scanned down) where g w / D(v) - v turns from negative above to
    non-negative; inf if g w / D stays above v at 14 m/s, 0 if it stays below v down to 2 m/s, None if w <= 0."""
    if w is None or w <= 0 or not cv:
        return None
    above = None
    for i in range(140, 19, -1):
        v = i / 10
        d = D_at(cv, v)
        if d is None or d <= 0:
            continue
        g = G * w / d - v
        if above is None:
            if g >= 0:
                return float('inf')
        elif above < 0 <= g:
            return v + 0.1 * g / (g - above)
        above = g
    return 0.0


def tfmt(t):
    return '-' if t is None else ('over 14' if t == float('inf') else ('under 2' if t == 0 else f'{t:.1f}'))


allc = curve(rows)
print('## The face\'s rise, the drag and the implied trim (both scripts, standing `b` rows from tS 0.5 s, valid frame) [M rows, I the trim]\n')
print('The drag D: the water\'s forces on board and rider along the through-water velocity (vb - w), over the total mass. '
      'The implied trim: v = g w / D(v), the board staying at the band while the water under it rises at w (the energy '
      'balance in the water\'s frame, its acceleration left out [I]).\n')
print('D by the speed through the water, all bands: ' + ', '.join(f'{k:.1f}: {v:.2f}' for k, v in sorted(allc.items())) + ' m/s^2\n')
print('| face band | frames (rides) | rise w, m/s p50 (p25-p75) | w p90 | speed through the water p50 | D at its speeds p50, m/s^2 | the band\'s own D curve | implied trim at w p50 / p75 / p90, m/s | crest speed c p50 | surface slope p50, deg | w / (c tan beta) p50 |')
print('|---|---|---|---|---|---|---|---|---|---|---|')
need = {}
for lo, hi in BANDS:
    rs = [r for r in rows if band_of(r['ff']) == (lo, hi)]
    if not rs:
        continue
    cv = curve(rs)
    use = cv if len(cv) >= 3 else allc
    ws = [r['w'] for r in rs]
    rides = len(set((r['script'],) for r in rs))
    tr = [trim(q(ws, p), use) for p in (0.5, 0.75, 0.9)]
    chk = [r['w'] / (r['cs'] * math.tan(r['beta'])) for r in rs if r['beta'] > 0.02 and r['cs'] > 2]
    print(f"| {lo:.1f}-{hi:.1f} | {len(rs)} | {dist(ws)} | {fmt(q(ws, .9))} | {fmt(q([r['v'] for r in rs]))} | {fmt(q([r['D'] for r in rs]))} | "
          f"{', '.join(f'{k:.1f}: {v:.2f}' for k, v in sorted(cv.items())) or '(too few; all bands used)'} | {' / '.join(tfmt(t) for t in tr)} | {fmt(q([r['cs'] for r in rs]))} | "
          f"{fmt(q([math.degrees(r['beta']) for r in rs]), 1)} | {fmt(q(chk))} |")
cs50 = q([r['cs'] for r in rows])
for target in (6, 8):
    d = D_at(allc, target)
    if d is not None:
        wn = target * d / G
        print(f"\n- a trim at {target} m/s needs D({target}) {d:.2f} m/s^2, so a rise of {wn:.2f} m/s; with the crest at {cs50:.2f} m/s (p50) that is a face slope of "
              f"{math.degrees(math.atan(wn / cs50)):.1f} deg (w = c tan beta)")
print()
for name, sc in (('hisway', 'hisway'), ('hisway:place', 'hisway:place')):
    rs = [r for r in rows if r['script'] == sc]
    print(f"- {name}: frames by band " + ', '.join(f"{lo:.1f}-{hi:.1f}: {sum(1 for r in rs if band_of(r['ff']) == (lo, hi))}" for lo, hi in BANDS) +
          f"; under 0.2: {sum(1 for r in rs if r['ff'] < 0.2)}")
print()

print('**The rise by band and by time since the stand** (w p50 m/s; slope p50 deg; crest speed p50 m/s; frames):\n')
print('| face band | tS 0.5-1.5 | 1.5-3 | 3-5 | 5-8 |')
print('|---|---|---|---|---|')
for lo, hi in BANDS:
    cells = []
    for t0, t1 in ((0.5, 1.5), (1.5, 3), (3, 5), (5, 8.1)):
        rs = [r for r in rows if band_of(r['ff']) == (lo, hi) and t0 <= r['t'] < t1]
        cells.append(f"{fmt(q([r['w'] for r in rs]))}; {fmt(q([math.degrees(r['beta']) for r in rs]), 1)}; {fmt(q([r['cs'] for r in rs]))}; {len(rs)}" if len(rs) >= 10 else f'({len(rs)})')
    print(f"| {lo:.1f}-{hi:.1f} | " + ' | '.join(cells) + ' |')
print()
print('**On the face (0.2 or more): the measured speed change by band and track** (dvW/dt p50 m/s^2, at vW p50, w p50; frames; none within 0.5 s of a fall), and the implied trim at that w:\n')
print('| face band | track 0-15 deg | 15-30 | 30-45 | 45-60 | 60+ |')
print('|---|---|---|---|---|---|')
for lo, hi in BANDS:
    cells = []
    for a0, a1 in ((0, 15), (15, 30), (30, 45), (45, 60), (60, 181)):
        rs = [r for r in rows if band_of(r['ff']) == (lo, hi) and r['track'] is not None and a0 <= r['track'] < a1 and r['acc'] is not None]
        if len(rs) < 10:
            cells.append(f'({len(rs)})')
            continue
        wq = q([r['w'] for r in rs])
        cells.append(f"{fmt(q([r['acc'] for r in rs]))} at {fmt(q([r['vW'] for r in rs]), 1)} m/s, w {fmt(wq)}; {len(rs)}; trim {tfmt(trim(wq, allc))}")
    print(f"| {lo:.1f}-{hi:.1f} | " + ' | '.join(cells) + ' |')
print()

print('**By the distance ahead of the crest** (w p50 m/s; slope p50 deg; face share p50; face height p50 m; D p50 m/s^2; implied trim at w p50, m/s; frames):\n')
print('| ahead of the crest, m | tS 0.5-1.5 | 1.5-3 | 3-5 | 5-8 | all |')
print('|---|---|---|---|---|---|')
for a0, a1 in ((0, 2), (2, 4), (4, 6), (6, 9), (9, 12), (12, 99)):
    cells = []
    for t0, t1 in ((0.5, 1.5), (1.5, 3), (3, 5), (5, 8.1), (0.5, 8.1)):
        rs = [r for r in rows if a0 <= r['aoc'] < a1 and t0 <= r['t'] < t1]
        if len(rs) < 10:
            cells.append(f'({len(rs)})')
            continue
        wq = q([r['w'] for r in rs])
        tr = trim(wq, allc)
        cells.append(f"{fmt(wq)}; {fmt(q([math.degrees(r['beta']) for r in rs]), 1)}; {fmt(q([r['ff'] for r in rs]))}; {fmt(q([r['fh'] for r in rs]))}; {fmt(q([r['D'] for r in rs]))}; "
                     f"{tfmt(tr)}; {len(rs)}")
    print(f"| {a0}-{a1 if a1 < 99 else ''} | " + ' | '.join(cells) + ' |')
print()
print('**The trim with 3.9g\'s correction** [I]: today\'s rise against the rise 0.5 and 0.7 m/s lower (3.9g measured today\'s upward flow '
      '0.5-0.7 m/s too large at the stand); all times from tS 0.5, all bands\' D curve:\n')
print('| ahead of the crest, m | frames | w p50 (p25-p75), m/s | trim at w | at w - 0.5 | at w - 0.7 |')
print('|---|---|---|---|---|---|')
for a0, a1 in ((0, 2), (2, 4), (4, 6), (6, 9), (9, 12)):
    rs = [r for r in rows if a0 <= r['aoc'] < a1]
    wq = q([r['w'] for r in rs])
    print(f"| {a0}-{a1} | {len(rs)} | {dist([r['w'] for r in rs])} | {tfmt(trim(wq, allc))} | {tfmt(trim(wq - 0.5, allc)) if wq else '-'} | {tfmt(trim(wq - 0.7, allc)) if wq else '-'} |")
print()
print('**The measured speed change by the distance ahead of the crest and the track** (dvW/dt p50 m/s^2 at vW p50; frames, rides; none within '
      '0.5 s of a fall; from tS 0.5):\n')
print('| script | ahead of the crest, m | track 0-15 deg | 15-30 | 30-45 | 45-60 | 60+ |')
print('|---|---|---|---|---|---|---|')
for scr in ('hisway', 'hisway:place'):
    for a0, a1 in ((0, 2), (2, 4), (4, 6), (6, 9), (9, 99)):
        cells = []
        for t0, t1 in ((0, 15), (15, 30), (30, 45), (45, 60), (60, 181)):
            rs = [r for r in rows if r['script'] == scr and a0 <= r['aoc'] < a1 and r['track'] is not None and t0 <= r['track'] < t1 and r['acc'] is not None]
            nr = len(set(r['ride'] for r in rs))
            cells.append(f"{fmt(q([r['acc'] for r in rs]))} at {fmt(q([r['v'] for r in rs]), 1)}; {len(rs)}, {nr}" if len(rs) >= 10 else f'({len(rs)})')
        print(f"| {scr} | {a0}-{a1 if a1 < 99 else ''} | " + ' | '.join(cells) + ' |')
print()
print('**The wave\'s face at the tracked crest point (`pf`)**, p50 over the waves: ', end='')
hs = {}
for rows_ in FR.values():
    for r in rows_:
        if r.get('ok'):
            h0 = next((h for s_, h in r['Hs'] if s_ == 0), None)
            hs.setdefault(round(r['tW'] * 2) / 2, []).append(h0)
print('; '.join(f"tW {t:g}: {fmt(q(v))} m ({len(v)})" for t, v in sorted(hs.items()) if t in (0, 1, 2, 3, 4, 5, 6, 7, 8)))
print()

print('## The peel prints (on each ride\'s side)\n')
print('| script | tS | prints | breaking found on the ride\'s side (to the edge) | within 50 m | distance to it p50, m | the other side: found / within 50 m | open shoulder\'s end (face under half) p50, m | the peel rate p50 (n), m/s | face height H0 p50, m |')
print('|---|---|---|---|---|---|---|---|---|---|')
for name, xs in (('hisway', H), ('hisway:place', P)):
    for t in (0, 1, 2, 3):
        ps = [x['peel'][t] for x in xs if t in x['peel']]
        if not ps:
            continue
        f = [p['brk'] for p in ps if p['brk'] is not None]
        o = [p['brkO'] for p in ps if p['brkO'] is not None]
        prs = [p['pr'] for p in ps if p['pr'] is not None]
        print(f"| {name} | {t} | {len(ps)} | {len(f)} | {sum(1 for d in f if d <= 50)} | {fmt(q(f), 0)} | {len(o)} / {sum(1 for d in o if d <= 50)} | {fmt(q([p['end'] for p in ps if p['end'] is not None]), 0)} "
              f"({sum(1 for p in ps if p['end'] is not None)}) | {fmt(q(prs))} ({len(prs)}) | {fmt(q([p['H0'] for p in ps]))} |")
print()
print('**Per wave, the breaking along the crest (`pf`)**: total breaking length (m) and the nearest breaking each side of the tracked crest point, at tW 0 / 2 / 4 / 6 / 8 s.\n')
print('| seed, wave | tW 0 | 2 | 4 | 6 | 8 | crest walk length (both sides), m |')
print('|---|---|---|---|---|---|---|')
for (seed, w), rows_ in sorted(FR.items()):
    cells = []
    walk = None
    for t in (0, 2, 4, 6, 8):
        r = next((x for x in rows_ if abs(x['tW'] - t) < 0.01), None)
        if not r or not r.get('ok'):
            cells.append('-')
            continue
        segs = r['segs']
        total = sum(abs(s[1] - s[0]) + 1 for s in segs)
        plus = min((min(s[0], s[1]) for s in segs if max(s[0], s[1]) >= 0 and min(s[0], s[1]) >= 0), default=None)
        minus = max((max(s[0], s[1]) for s in segs if min(s[0], s[1]) <= 0 and max(s[0], s[1]) <= 0), default=None)
        across = any(min(s[0], s[1]) < 0 < max(s[0], s[1]) for s in segs)
        cells.append(f"{total} m; {'at the point' if across else (str(minus) if minus is not None else 'none')} / {'at the point' if across else (str(plus) if plus is not None else 'none')}")
        walk = r['edges'][1] - r['edges'][0]
    print(f"| {seed}, {w} | " + ' | '.join(cells) + f" | {walk} |")
