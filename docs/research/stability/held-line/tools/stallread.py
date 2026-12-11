"""3.9q phase 7 (the coordinator's 20:21 UTC order): where the speed goes, and where the stall happens. Read only: no
run, no game process.

usage: python3 -I stallread.py <runs dir>      files <runs dir>/p5/{sl,hw}/{A0,F11,F13}/big_s<seed>.jsonl
  1a: `hisway:sline`, `hisway:sline1` and the bench's plain `hisway`, Big seeds 1-5; hw: `hisway`, `hisway:left|right|rev|revR`, Big seeds 1-3.

The speed is through the water (`f` row `vW`, standing frames), as the coordinator's `fallspeed.py` reads it.

Amendment O, per arm and bench (every ride that stood):
- falls by tS 8 (balance; all causes beside), split by the speed at the last `f` row at or before the fall: at 6 m/s or
  more, and under 6 m/s (a stall);
- the time from the stand to the first drop under 6 m/s: the first standing frame from tS 0.75 s under 6 m/s after a
  frame from tS 0.75 s at 6 m/s or more (the pop-up's first half second dips under 6 m/s and back); rides that fall
  first, stand 8 s without dropping, or never reach 6 m/s from tS 0.75 s are counted apart.

Where the stall happens (A0, every ride that drops under 6 m/s): the `b` row's wave frame (3.8h's columns, read before
the step) at the last drop through 9 m/s before the first drop under 6 m/s (t9), and at that drop (t6):
- `aoc` metres ahead of the crest (+ on the face, - behind it: the wave has gone on), `ff` the height on the face
  (0 the trough, 1 the crest), `fh` the face's height, `cd` the curl's distance along the crest (-1: no curl found),
  `brk` and `vfr` the breaking and the void fraction under the board, `vSh`, `vAl` the board's speed over the ground
  shoreward and along the crest, `cs` the crest's speed; the slope under the board (atan |sl|, deg); the track's angle
  from the wave's travel (0 shoreward with the wave, 90 along the crest, more than 90 back toward the crest);
- the place, in this order: behind the crest (aoc < 0); in the whitewater (brk > 0 or vfr > 0.05); on the face
  (ff >= 0.2, 3.9f's line); at the foot (ff < 0.2).

Where the speed goes: the along-path budget of board and rider together, per frame, in m/s^2 along the board's own
velocity over the ground (u = vb / |vb|, world): gravity -9.81 u_y; each water force on the board (`Fb`, `Fp`, `Fam`,
`Frad`, `Ffr`, `Fbed`, `Ffin`, `Frl`, `Ffro`, `Fsuc`, the step's mean) and the water on the rider's body (`Fbod` + `Fhd`,
the nine parts' step mean), each . u / (mb + mr); their sum against the measured d|vb|/dt (central, +-1 frame) and the
speed through the water's own d vW/dt. The rest (measured - sum) is the rider's own motion on the board and what the
budget leaves out [I].
- 1a: per segment of the S-line's phase (the `s` rows; segments under 0.1 s left out), the speed through the water at
  its first and last frame, and the budget's mean over it; per kind and ordinal (the first up turn, the first down
  turn, ...), cut by a fall or not;
- hw: per stick window (before the steer 0-1 s, the steer 1-2 s, the reversal 2-3 s on `rev|revR`, then 1 s windows with
  the stick centred) and per bench;
- both: the budget's mean over [t9 - 0.5 s, t9], [t9, t6] and [t6, the fall or + 1 s].

The line or the physics (A0): per ride, the share of standing frames from tS 0.5 to the first drop under 6 m/s (or the
fall, or 8 s) on the face (ff >= 0.3, 3.9j's line) and the share with a curl within 30 m (0 <= cd < 30); the time to the
first drop under 6 m/s by tercile of the face share; on 1a, each up turn's height on the face at its start and its
highest, and the speed through the water at its start and end.

Added after the first reading (A0, standing frames from tS 1.5 s to the fall, every 3rd frame):
- the budget by the height on the face at 6-12 m/s, and at the foot (height under 0.1) by the speed through the water,
  with the angle the water meets the bottom at (asin(-(vb - w) . bu / |vb - w|), `w` the flow sample at the board's
  centre) and the wetted area (`wet`);
- the rides standing at tS 3 and 4 s at 6 m/s or more, on the face or at the foot then, and what follows by tS 6;
- the line over time: at fixed tS, the speed, the height, the distance ahead of the crest, the track, the track that would
  keep pace with the crest (acos(cs / |vb horizontal|); 0 when the board is slower over the ground than the crest), and
  the shoreward speed less the crest's;
- on the face (height 0.3 or more) at 6-12 m/s, the budget by the track, and the water's rise (`w` y) by the height;
- at the stand, the S-lines' `sd` row: the breaking found along the crest within 80 m either side (`plus`, `minus`).
"""
import json
import math
import os
import sys

root = sys.argv[1]
# 3.9q phase 22: the arms and the runs' folder may be named (env ARMS, default A0,F11,F13; PHASE_DIR, default p5); the
# first is the reference. Unset, the tool is phase 7's.
ARMS = tuple(os.environ.get('ARMS', 'A0,F11,F13').split(','))
PHASE_DIR = os.environ.get('PHASE_DIR', 'p5')
BENCH = {'1a': ('sl', (1, 2, 3, 4, 5), ('hisway:sline', 'hisway:sline1', 'hisway')),
         'hw': ('hw', (1, 2, 3), ('hisway', 'hisway:left', 'hisway:right', 'hisway:rev', 'hisway:revR'))}
PARTS = ('Fp', 'Fb', 'Ffr', 'Ffin', 'Frl', 'Fam', 'Frad', 'Ffro', 'Fsuc', 'Fbed')
TERMS = ('grav',) + PARTS + ('body',)
ARM = 45  # frames: tS 0.75 s
PHASE = {-2: 'straight', -1: 'held line', 0: 'released', 1: 'up turn', 2: 'down turn'}
ORD = ('first', 'second', 'third', 'fourth', 'fifth', 'sixth')


def q(xs, p):
    v = sorted(x for x in xs if x is not None)
    if not v:
        return None
    a = p * (len(v) - 1)
    lo, hi = int(a), min(len(v) - 1, int(a) + 1)
    return v[lo] + (v[hi] - v[lo]) * (a - lo)


def fmt(x, n=2):
    return '-' if x is None else f'{x:.{n}f}'


def dist(xs, n=2):
    xs = [x for x in xs if x is not None]
    return f'{fmt(q(xs, .5), n)} ({fmt(q(xs, .1), n)}..{fmt(q(xs, .9), n)}), n {len(xs)}' if xs else '-'


def mean(xs):
    xs = [x for x in xs if x is not None]
    return sum(xs) / len(xs) if xs else None


def load(path, scripts):
    rides = {}
    for line in open(path):
        r = json.loads(line)
        s = r.get('script')
        if s not in scripts:
            continue
        if r['kind'] == 'summary':
            rides.setdefault((s, r['wave']), {})['sum'] = r
        elif r['kind'] in ('f', 'o', 'b', 's') and 'tS' in r:
            if r['kind'] == 'f' and r.get('ph') != 'standing':
                continue
            rides.setdefault((s, r['wave']), {}).setdefault(r['kind'], {})[round(r['tS'] * 60)] = r
    return rides


def budget(b, b0, b1):
    """The along-path terms of one frame (m/s^2), the measured d|vb|/dt; None if a row is missing."""
    v = b['vb']
    sp = math.sqrt(v[0] ** 2 + v[1] ** 2 + v[2] ** 2)
    if sp < 0.3:
        return None
    u = (v[0] / sp, v[1] / sp, v[2] / sp)
    m = b['mb'] + b['mr']
    out = {'grav': -9.81 * u[1]}
    for k in PARTS:
        F = b.get(k)
        out[k] = (F[0] * u[0] + F[1] * u[1] + F[2] * u[2]) / m if F and None not in F else 0.0
    body = [0.0, 0.0, 0.0]
    for k in ('Fbod', 'Fhd'):
        F = b.get(k)
        if F and None not in F:
            body = [body[i] + F[i] for i in range(3)]
    out['body'] = (body[0] * u[0] + body[1] * u[1] + body[2] * u[2]) / m
    out['sum'] = sum(out[k] for k in TERMS)
    if b0 is not None and b1 is not None:
        s0 = math.sqrt(sum(x * x for x in b0['vb']))
        s1 = math.sqrt(sum(x * x for x in b1['vb']))
        out['meas'] = (s1 - s0) * 30.0
    else:
        out['meas'] = None
    return out


def avg_budget(rd, k0, k1):
    B, F = rd.get('b', {}), rd.get('f', {})
    acc = {}
    n = 0
    for k in range(k0, k1 + 1):
        b = B.get(k)
        if b is None or 'vb' not in b:
            continue
        g = budget(b, B.get(k - 1), B.get(k + 1))
        if g is None:
            continue
        f0, f1 = F.get(k - 1), F.get(k + 1)
        g['dvW'] = (f1['vW'] - f0['vW']) * 30.0 if f0 and f1 else None
        n += 1
        for key, x in g.items():
            if x is not None:
                acc.setdefault(key, []).append(x)
    return {key: sum(xs) / len(xs) for key, xs in acc.items()}, n


def place(b):
    if b is None or not b.get('fv'):
        return 'no frame'
    if b['aoc'] < 0:
        return 'behind the crest'
    if (b.get('brk') or 0) > 0 or (b.get('vfr') or 0) > 0.05:
        return 'whitewater'
    return 'on the face' if b['ff'] >= 0.2 else 'at the foot'


def aoa(b):
    """The angle the water meets the bottom at, deg: asin(-(vb - w) . bu / |vb - w|), + into the bottom."""
    v, w, u = b.get('vb'), b.get('w'), b.get('bu')
    if not v or not w or not u or None in w or None in u:
        return None
    r = [v[i] - w[i] for i in range(3)]
    sp = math.sqrt(sum(x * x for x in r))
    if sp < 0.3:
        return None
    return math.degrees(math.asin(max(-1.0, min(1.0, -(r[0] * u[0] + r[1] * u[1] + r[2] * u[2]) / sp))))


def frame_at(b):
    if b is None:
        return None
    v = b['vb']
    track = None
    if b.get('dX') is not None and math.hypot(v[0], v[2]) > 0.3:
        c = (v[0] * b['dX'] + v[2] * b['dZ']) / math.hypot(v[0], v[2]) / math.hypot(b['dX'], b['dZ'])
        track = math.degrees(math.acos(max(-1, min(1, c))))
    sl = b.get('sl') or [0, 0]
    vh = math.hypot(v[0], v[2])
    need = math.degrees(math.acos(min(1.0, b['cs'] / vh))) if b.get('cs') is not None and vh > 0.3 else None
    gap = b['vSh'] - b['cs'] if b.get('vSh') is not None and b.get('cs') is not None else None
    nose = None
    f = b.get('bf')
    if f and b.get('dX') is not None and math.hypot(f[0], f[2]) > 1e-6:
        c = (f[0] * b['dX'] + f[2] * b['dZ']) / math.hypot(f[0], f[2]) / math.hypot(b['dX'], b['dZ'])
        nose = math.degrees(math.acos(max(-1, min(1, c))))
    return {'nose': nose, 'need': need, 'gap': gap, 'aoa': aoa(b), 'wet': b.get('wet'), 'aoc': b.get('aoc'), 'ff': b.get('ff'), 'fh': b.get('fh'), 'cd': b.get('cd'), 'brk': b.get('brk'), 'vfr': b.get('vfr'),
            'vSh': b.get('vSh'), 'vAl': b.get('vAl'), 'cs': b.get('cs'), 'slope': math.degrees(math.atan(math.hypot(sl[0], sl[1]))),
            'track': track, 'place': place(b)}


def ride_read(rd):
    sm = rd.get('sum', {})
    if sm.get('stand') is None:
        return None
    F = rd.get('f', {})
    ks = sorted(F)
    if not ks:
        return None
    tf = sm.get('fellAfterStand')
    kf = round(tf * 60) if tf is not None else None
    out = {'fell': tf, 'cause': sm.get('cause')}
    last = [k for k in ks if kf is None or k <= kf]
    out['vfall'] = F[last[-1]]['vW'] if (tf is not None and last) else None
    # armed from tS 0.75 s once the speed is 6 m/s or more: the pop-up's first half second dips under 6 m/s and back
    reach = next((k for k in ks if k >= ARM and F[k]['vW'] >= 6), None)
    k6 = next((k for k in ks if reach is not None and k > reach and F[k]['vW'] < 6 and (kf is None or k <= kf)), None)
    out['reached6'] = reach is not None
    out['k6'] = k6
    out['t6'] = k6 / 60 if k6 is not None else None
    k9 = None
    if k6 is not None:
        for k in ks:
            if k >= k6:
                break
            if F[k]['vW'] >= 9 and F.get(k + 1) and F[k + 1]['vW'] < 9:
                k9 = k + 1
    out['k9'] = k9
    B = rd.get('b', {})

    def near(k):
        if k is None:
            return None
        for d in (0, 1, -1, 2, -2):
            if B.get(k + d) and B[k + d].get('fv') is not None:
                return B[k + d]
        return None
    out['at9'] = frame_at(near(k9))
    out['at6'] = frame_at(near(k6))
    # the line: the share of frames on the face and near a curl, from tS 0.5 to the drop, the fall or 8 s
    kend = k6 if k6 is not None else (kf if kf is not None else 480)
    fr = [B[k] for k in range(30, kend + 1) if k in B and B[k].get('fv')]
    out['onface'] = sum(1 for b in fr if b['ff'] >= 0.3) / len(fr) if fr else None
    out['nearcurl'] = sum(1 for b in fr if 0 <= (b.get('cd') if b.get('cd') is not None else -1) < 30) / len(fr) if fr else None
    out['anycurl'] = any((b.get('cd') if b.get('cd') is not None else -1) >= 0 for b in fr)
    return out


def segments_1a(rd):
    S, F = rd.get('s', {}), rd.get('f', {})
    ks = sorted(S)
    segs, cur = [], None
    for k in ks:
        ph = S[k]['ph']
        if cur is None or ph != cur['ph']:
            if cur:
                segs.append(cur)
            cur = {'ph': ph, 'k0': k, 'k1': k}
        else:
            cur['k1'] = k
    if cur:
        segs.append(cur)
    n = {}
    tf = rd['sum'].get('fellAfterStand')
    out = []
    for i, sg in enumerate(segs):
        if (sg['k1'] - sg['k0']) / 60 < 0.1:
            continue
        n[sg['ph']] = n.get(sg['ph'], 0) + 1
        f0, f1 = F.get(sg['k0']), F.get(sg['k1'])
        if not f0 or not f1:
            continue
        cut = tf is not None and i == len(segs) - 1
        bud, nb = avg_budget(rd, sg['k0'], sg['k1'])
        B = rd.get('b', {})
        ffs = [B[k]['ff'] for k in range(sg['k0'], sg['k1'] + 1) if k in B and B[k].get('fv')]
        out.append({'ph': sg['ph'], 'ord': n[sg['ph']], 'len': (sg['k1'] - sg['k0']) / 60, 'v0': f0['vW'], 'v1': f1['vW'], 'cut': cut,
                    'bud': bud, 'ff0': ffs[0] if ffs else None, 'ffmax': max(ffs) if ffs else None, 'ff1': ffs[-1] if ffs else None})
    return out


def windows_hw(rd, script):
    F = rd.get('f', {})
    tf = rd['sum'].get('fellAfterStand')
    kf = round(tf * 60) if tf is not None else 480
    wins = [('before the steer, 0-1 s', 0, 60)] if script == 'hisway' else [('before the steer, 0-1 s', 0, 60), ('the steer, 1-2 s', 60, 120)]
    if script == 'hisway':
        wins.append(('no stick, 1-2 s', 60, 120))
    if script in ('hisway:rev', 'hisway:revR'):
        wins.append(('the reversal, 2-3 s', 120, 180))
        start = 180
    else:
        start = 120
    for a in range(start, 480, 60):
        wins.append((f'stick centred, {a // 60}-{a // 60 + 1} s' if script != 'hisway' else f'no stick, {a // 60}-{a // 60 + 1} s', a, a + 60))
    out = []
    for name, a, b in wins:
        if a >= kf:
            break
        b2 = min(b, kf)
        f0, f1 = F.get(a), F.get(b2)
        if not f0 or not f1 or b2 - a < 6:
            continue
        bud, _ = avg_budget(rd, a, b2)
        out.append({'name': name, 'v0': f0['vW'], 'v1': f1['vW'], 'len': (b2 - a) / 60, 'cut': b2 < b, 'bud': bud})
    return out


# ---- read everything
R = {}
for bench, (folder, seeds, scripts) in BENCH.items():
    for arm in ARMS:
        for seed in seeds:
            path = os.path.join(root, PHASE_DIR, folder, arm, f'big_s{seed}.jsonl')
            if not os.path.exists(path):
                continue
            for (script, wave), rd in load(path, scripts).items():
                x = ride_read(rd)
                if x is None:
                    continue
                x['rd'] = rd
                R[(bench, arm, script, seed, wave)] = x

print('# 3.9q phase 7: where the speed goes and where the stall happens (read only; `tools/stallread.py`)')

# ---- amendment O
print('\n## Amendment O: the judging lines, each arm (every ride that stood)\n')
print('| bench | arm | rides | balance falls by 8 s | at >= 6 m/s | under 6 m/s (stalls) | other causes | the first drop under 6 m/s: dropped / fell first / stood 8 s without / never at 6 from tS 0.75 | time to it p50 (p25..p75), s |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for bench in BENCH:
    for arm in ARMS:
        xs = [x for k, x in R.items() if k[0] == bench and k[1] == arm]
        if not xs:
            continue
        bal = [x for x in xs if x['fell'] is not None and x['cause'] == 'balance']
        oth = [x for x in xs if x['fell'] is not None and x['cause'] != 'balance']
        hi = sum(1 for x in bal if x['vfall'] >= 6)
        dropped = [x for x in xs if x['t6'] is not None]
        fellfirst = [x for x in xs if x['t6'] is None and x['fell'] is not None and x['reached6']]
        stood = [x for x in xs if x['t6'] is None and x['fell'] is None and x['reached6']]
        never = [x for x in xs if not x['reached6']]
        t6 = [x['t6'] for x in dropped]
        print(f"| {bench} | {arm} | {len(xs)} | {len(bal)} | {hi} | {len(bal) - hi} | {len(oth)} | {len(dropped)} / {len(fellfirst)} / {len(stood)} / {len(never)} | "
              f"{fmt(q(t6, .5))} ({fmt(q(t6, .25))}..{fmt(q(t6, .75))}) |")
    print('| | | | | | | | | |')

for bench in BENCH:
    pairs = []
    for k, x in R.items():
        if k[0] == bench and k[1] == 'A0':
            for arm in ARMS[1:]:
                y = R.get((bench, arm) + k[2:])
                if y and x['t6'] is not None and y['t6'] is not None:
                    pairs.append((arm, y['t6'] - x['t6']))
    for arm in ARMS[1:]:
        d = [p for a, p in pairs if a == arm]
        print(f"- {bench}, {arm} against A0, the time to the first drop under 6 m/s, paired where both drop: p50 {fmt(q(d, .5))} s "
              f"(p25 {fmt(q(d, .25))} .. p75 {fmt(q(d, .75))}), n {len(d)}, later in {sum(1 for x in d if x > 0.05)}, sooner in {sum(1 for x in d if x < -0.05)}")

# ---- where the stall happens
print('\n## Where the stall happens (A0, every ride that drops under 6 m/s)\n')
for bench in BENCH:
    xs = [x for k, x in R.items() if k[0] == bench and k[1] == 'A0' and x['t6'] is not None]
    st = [x for x in xs if x['fell'] is not None and x['cause'] == 'balance' and x['vfall'] < 6]
    print(f'### {bench}: {len(xs)} rides drop under 6 m/s ({len(st)} of them then fall in balance under 6 m/s)\n')
    for tag, key in (('at the drop through 9 m/s (t9)', 'at9'), ('at the drop under 6 m/s (t6)', 'at6')):
        fr = [x[key] for x in xs if x[key]]
        places = {}
        for f in fr:
            places[f['place']] = places.get(f['place'], 0) + 1
        print(f"- **{tag}**: tS {dist([x['k9' if key == 'at9' else 'k6'] / 60 for x in xs if x['k9' if key == 'at9' else 'k6'] is not None])}")
        print('  - the place: ' + ', '.join(f'{k} {v}' for k, v in sorted(places.items(), key=lambda kv: -kv[1])))
        for col, label, n in (('aoc', 'ahead of the crest, m', 1), ('ff', 'height on the face', 2), ('fh', "the face's height, m", 2),
                              ('slope', 'the slope under the board, deg', 1), ('track', "the track from the wave's travel, deg", 0),
                              ('need', "the track that would keep pace with the crest, acos(cs / |vb horizontal|), deg", 0),
                              ('vSh', 'shoreward speed over the ground, m/s', 2), ('cs', "the crest's speed, m/s", 2),
                              ('gap', "shoreward speed less the crest's (+ the board runs away from the wave), m/s", 2),
                              ('vAl', 'speed along the crest, m/s', 2), ('aoa', 'the angle the water meets the bottom at, deg', 1),
                              ('wet', 'the wetted area, m^2', 3)):
            print(f'  - {label}: {dist([f[col] for f in fr], n)}')
        cds = [f['cd'] for f in fr if f['cd'] is not None and f['cd'] >= 0]
        print(f"  - a curl found along the crest: {len(cds)} of {len(fr)}; its distance {dist(cds, 1)}")
        print(f"  - breaking under the board: {sum(1 for f in fr if (f['brk'] or 0) > 0)}; void fraction over 0.05: {sum(1 for f in fr if (f['vfr'] or 0) > 0.05)}")
    print()

# ---- the budget around the drop
print('## Where the speed goes around the drop (A0; m/s^2 along the path, board and rider together)\n')
HEAD = ['grav', 'Fp', 'Fb', 'Ffr', 'Ffin', 'Frl', 'Fam+Frad', 'body', 'other', 'sum', 'meas', 'rest', 'dvW']


def row(bud):
    if not bud:
        return ['-'] * len(HEAD)
    g = dict(bud)
    g['Fam+Frad'] = g.get('Fam', 0) + g.get('Frad', 0)
    g['other'] = g.get('Ffro', 0) + g.get('Fsuc', 0) + g.get('Fbed', 0)
    g['rest'] = (g['meas'] - g['sum']) if g.get('meas') is not None else None
    return [fmt(g.get(h)) for h in HEAD]


print('| bench, window | rides | ' + ' | '.join(HEAD) + ' |')
print('| --- | --- | ' + ' | '.join('---' for _ in HEAD) + ' |')
for bench in BENCH:
    xs = [x for k, x in R.items() if k[0] == bench and k[1] == 'A0' and x['t6'] is not None]
    for name, fn in (('t9 - 0.5 s to t9', lambda x: (x['k9'] - 30, x['k9']) if x['k9'] is not None else None),
                     ('t9 to t6', lambda x: (x['k9'], x['k6']) if x['k9'] is not None else None),
                     ('t6 to the fall (at most + 1 s)', lambda x: (x['k6'], min(x['k6'] + 60, round(x['fell'] * 60) if x['fell'] is not None else x['k6'] + 60)))):
        buds = []
        for x in xs:
            w = fn(x)
            if w is None or w[1] - w[0] < 3:
                continue
            bud, nb = avg_budget(x['rd'], w[0], w[1])
            if nb:
                buds.append(bud)
        keys = set(k for b in buds for k in b)
        m = {k: mean([b.get(k) for b in buds]) for k in keys}
        print(f'| {bench}, {name} | {len(buds)} | ' + ' | '.join(row(m)) + ' |')

# closure check
cl = []
for k, x in R.items():
    if k[1] != 'A0':
        continue
    B = x['rd'].get('b', {})
    for kk in range(30, 480, 6):
        b = B.get(kk)
        if b and 'vb' in b:
            g = budget(b, B.get(kk - 1), B.get(kk + 1))
            if g and g['meas'] is not None:
                cl.append((g['sum'], g['meas']))
if cl:
    n = len(cl)
    mx = sum(a for a, _ in cl) / n
    my = sum(b for _, b in cl) / n
    sxy = sum((a - mx) * (b - my) for a, b in cl)
    sxx = sum((a - mx) ** 2 for a, _ in cl)
    syy = sum((b - my) ** 2 for _, b in cl)
    print(f'\nThe budget against the measured d|vb|/dt (A0, every 6th standing frame from tS 0.5, {n} frames): correlation '
          f'{sxy / math.sqrt(sxx * syy):+.3f}, slope {sxy / sxx:+.3f}, mean measured {my:+.3f} against the sum {mx:+.3f} m/s^2')

# ---- per segment
print('\n## The speed lost per segment\n')
print('### 1a, the S-line by phase (A0; segments of 0.1 s or more; the speed through the water, m/s)\n')
print('| segment | n (cut by the fall) | length p50, s | speed at its start p50 | change, end - start, p50 (p25..p75) | per second p50 | height on the face: start / highest / end p50 | ' + ' | '.join(HEAD) + ' |')
print('| --- | --- | --- | --- | --- | --- | --- | ' + ' | '.join('---' for _ in HEAD) + ' |')
segs = {}
for k, x in R.items():
    if k[0] != '1a' or k[1] != 'A0':
        continue
    for sg in segments_1a(x['rd']):
        name = PHASE.get(sg['ph'], '?') if sg['ph'] not in (1, 2) else f"{ORD[min(sg['ord'], 6) - 1]} {PHASE[sg['ph']]}"
        segs.setdefault(name, []).append(sg)
order = ['straight', 'held line', 'first up turn', 'first down turn', 'released', 'second up turn', 'second down turn', 'third up turn', 'third down turn', 'fourth up turn', 'fourth down turn']
for name in order + sorted(set(segs) - set(order)):
    ss = segs.get(name)
    if not ss:
        continue
    loss = [s['v1'] - s['v0'] for s in ss]
    rate = [(s['v1'] - s['v0']) / s['len'] for s in ss if s['len'] > 0]
    keys = set(k for s in ss for k in s['bud'])
    m = {k: mean([s['bud'].get(k) for s in ss]) for k in keys}
    print(f"| {name} | {len(ss)} ({sum(1 for s in ss if s['cut'])}) | {fmt(q([s['len'] for s in ss], .5))} | {fmt(q([s['v0'] for s in ss], .5))} | "
          f"{fmt(q(loss, .5))} ({fmt(q(loss, .25))}..{fmt(q(loss, .75))}) | {fmt(q(rate, .5))} | "
          f"{fmt(q([s['ff0'] for s in ss], .5))} / {fmt(q([s['ffmax'] for s in ss], .5))} / {fmt(q([s['ff1'] for s in ss], .5))} | " + ' | '.join(row(m)) + ' |')

print('\n### hw, his way by the stick (A0; the speed through the water, m/s)\n')
print('| window | n (cut by the fall) | speed at its start p50 | change, end - start, p50 (p25..p75) | per second p50 | ' + ' | '.join(HEAD) + ' |')
print('| --- | --- | --- | --- | --- | ' + ' | '.join('---' for _ in HEAD) + ' |')
wins = {}
for k, x in R.items():
    if k[0] != 'hw' or k[1] != 'A0':
        continue
    for w in windows_hw(x['rd'], k[2]):
        wins.setdefault(w['name'], []).append(w)
for name in sorted(wins, key=lambda n: (n.split(',')[1], n)):
    ws = wins[name]
    loss = [w['v1'] - w['v0'] for w in ws]
    rate = [(w['v1'] - w['v0']) / w['len'] for w in ws]
    keys = set(k for w in ws for k in w['bud'])
    m = {k: mean([w['bud'].get(k) for w in ws]) for k in keys}
    print(f"| {name} | {len(ws)} ({sum(1 for w in ws if w['cut'])}) | {fmt(q([w['v0'] for w in ws], .5))} | {fmt(q(loss, .5))} ({fmt(q(loss, .25))}..{fmt(q(loss, .75))}) | "
          f"{fmt(q(rate, .5))} | " + ' | '.join(row(m)) + ' |')

# ---- the line or the physics
print('\n## The line or the physics (A0)\n')
for bench in BENCH:
    xs = [x for k, x in R.items() if k[0] == bench and k[1] == 'A0' and x['reached6']]
    of = sorted(x['onface'] for x in xs if x['onface'] is not None)
    if not of:
        continue
    t1, t2 = q(of, 1 / 3), q(of, 2 / 3)
    print(f"### {bench}: {len(xs)} rides that reached 6 m/s; the share of frames on the face (ff >= 0.3) to the drop, the fall or 8 s: {dist(of)}")
    print(f"- rides with a curl found along the crest at any frame: {sum(1 for x in xs if x['anycurl'])}; the share within 30 m of one: {dist([x['nearcurl'] for x in xs])}")
    for lo, hi, tag in ((-1, t1, 'lowest third'), (t1, t2, 'middle third'), (t2, 2, 'highest third')):
        g = [x for x in xs if x['onface'] is not None and lo < x['onface'] <= hi]
        if not g:
            continue
        d = [x for x in g if x['t6'] is not None]
        print(f"- {tag} of the face share ({fmt(lo if lo > 0 else 0)}-{fmt(min(hi, 1))}): {len(g)} rides; drop under 6 m/s {len(d)}, at tS {dist([x['t6'] for x in d])}; "
              f"balance falls at >= 6 m/s {sum(1 for x in g if x['fell'] is not None and x['cause'] == 'balance' and x['vfall'] >= 6)}; stand 8 s {sum(1 for x in g if x['fell'] is None)}")
    print()

print('### 1a: each up turn, A0 and F13 (height on the face and the speed through the water)\n')
print('| arm, up turn | n (cut) | height on the face: start / highest p50 | climbs by 0.1 or more | speed start / end p50, m/s | speed kept p50 | then: the next segment\'s change p50 |')
print('| --- | --- | --- | --- | --- | --- | --- |')
for arm in (ARMS[0], ARMS[-1]):
    ups = {}
    for k, x in R.items():
        if k[0] != '1a' or k[1] != arm:
            continue
        sg = segments_1a(x['rd'])
        for i, s in enumerate(sg):
            if s['ph'] == 1:
                nxt = sg[i + 1] if i + 1 < len(sg) else None
                ups.setdefault(s['ord'], []).append((s, nxt))
    for o in sorted(ups):
        ss = ups[o]
        cl = sum(1 for s, _ in ss if s['ff0'] is not None and s['ffmax'] is not None and s['ffmax'] - s['ff0'] >= 0.1)
        kept = [s['v1'] / s['v0'] for s, _ in ss if s['v0']]
        nl = [n['v1'] - n['v0'] for _, n in ss if n]
        print(f"| {arm}, {ORD[min(o, 6) - 1]} | {len(ss)} ({sum(1 for s, _ in ss if s['cut'])}) | {fmt(q([s['ff0'] for s, _ in ss], .5))} / {fmt(q([s['ffmax'] for s, _ in ss], .5))} | {cl} | "
              f"{fmt(q([s['v0'] for s, _ in ss], .5))} / {fmt(q([s['v1'] for s, _ in ss], .5))} | {fmt(q(kept, .5), 3)} | {fmt(q(nl, .5))} |")


# ---- the physics by place and by speed (A0)
TB = ['grav', 'Fp', 'Ffr', 'Ffin', 'rest of the water and the body', 'sum', 'meas']


def tb_row(gs):
    m = {k: mean([g.get(k) for g in gs]) for k in ('grav', 'Fp', 'Ffr', 'Ffin', 'sum', 'meas')}
    m['rest of the water and the body'] = m['sum'] - m['grav'] - m['Fp'] - m['Ffr'] - m['Ffin'] if m['sum'] is not None else None
    return [fmt(m[k]) for k in TB]


def frames(bench, lo_t=90, step=3):
    for k, x in R.items():
        if k[0] != bench or k[1] != 'A0':
            continue
        rd = x['rd']
        B, F = rd.get('b', {}), rd.get('f', {})
        kf = round(x['fell'] * 60) if x['fell'] is not None else 480
        for kk in range(lo_t, kf - 2, step):
            b, f = B.get(kk), F.get(kk)
            if not b or not f or not b.get('fv') or 'vb' not in b:
                continue
            g = budget(b, B.get(kk - 1), B.get(kk + 1))
            if g is None:
                continue
            yield k, f['vW'], b, frame_at(b), g


print('\n## The physics by place and by speed (A0; standing frames from tS 1.5 s to the fall, every 3rd; m/s^2 along the path)\n')
print('### By the height on the face, at 6-12 m/s through the water\n')
print('| bench, height on the face | frames | rides | speed p50 | ahead of the crest p50, m | slope p50, deg | track p50, deg | to keep pace p50, deg | water meets the bottom p50, deg | wetted p50, m^2 | ' + ' | '.join(TB) + ' |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | ' + ' | '.join('---' for _ in TB) + ' |')
FFB = ((0, 0.1), (0.1, 0.2), (0.2, 0.4), (0.4, 0.7), (0.7, 1.01))
for bench in BENCH:
    bins = {fb: [] for fb in FFB}
    for k, vW, b, fa, g in frames(bench):
        if not 6 <= vW < 12:
            continue
        for fb in FFB:
            if fb[0] <= b['ff'] < fb[1]:
                bins[fb].append((k, vW, fa, g))
    for fb in FFB:
        xs = bins[fb]
        if not xs:
            continue
        print(f"| {bench}, {fb[0]:.1f}-{min(fb[1], 1):.1f} | {len(xs)} | {len(set(x[0] for x in xs))} | {fmt(q([x[1] for x in xs], .5))} | {fmt(q([x[2]['aoc'] for x in xs], .5), 1)} | "
              f"{fmt(q([x[2]['slope'] for x in xs], .5), 1)} | {fmt(q([x[2]['track'] for x in xs if x[2]['track'] is not None], .5), 0)} | {fmt(q([x[2]['need'] for x in xs if x[2]['need'] is not None], .5), 0)} | "
              f"{fmt(q([x[2]['aoa'] for x in xs if x[2]['aoa'] is not None], .5), 1)} | {fmt(q([x[2]['wet'] for x in xs if x[2]['wet'] is not None], .5), 3)} | " + ' | '.join(tb_row([x[3] for x in xs])) + ' |')

print('\n### At the foot (height on the face under 0.1), by the speed through the water (both benches)\n')
print('| speed, m/s | frames | rides | water meets the bottom p50 (p25..p75), deg | wetted p50, m^2 | ' + ' | '.join(TB) + ' | hull pressure along the path / g |')
print('| --- | --- | --- | --- | --- | ' + ' | '.join('---' for _ in TB) + ' | --- |')
VB = ((1, 3), (3, 5), (5, 6), (6, 7), (7, 9), (9, 11), (11, 13))
bins = {vb: [] for vb in VB}
for bench in BENCH:
    for k, vW, b, fa, g in frames(bench):
        if b['ff'] >= 0.1:
            continue
        for vb in VB:
            if vb[0] <= vW < vb[1]:
                bins[vb].append((k, vW, fa, g))
for vb in VB:
    xs = bins[vb]
    if not xs:
        continue
    al = [x[2]['aoa'] for x in xs if x[2]['aoa'] is not None]
    fp = mean([x[3]['Fp'] for x in xs])
    print(f"| {vb[0]}-{vb[1]} | {len(xs)} | {len(set(x[0] for x in xs))} | {fmt(q(al, .5), 1)} ({fmt(q(al, .25), 1)}..{fmt(q(al, .75), 1)}) | {fmt(q([x[2]['wet'] for x in xs if x[2]['wet'] is not None], .5), 3)} | "
          + ' | '.join(tb_row([x[3] for x in xs])) + f' | {fmt(-fp / 9.81 if fp is not None else None, 3)} |')

print('\n### The rides still standing at tS 3 and 4 s at 6 m/s or more: on the face or at the foot then, and what follows\n')
print('| bench, at tS | place then | rides | speed then p50 | track then p50, deg | drop under 6 m/s by tS 6 | balance falls by tS 6 at >= 6 m/s | standing at tS 6 at >= 6 m/s |')
print('| --- | --- | --- | --- | --- | --- | --- | --- |')
for bench in BENCH:
    for t in (3, 4):
        kt = t * 60
        groups = {}
        for k, x in R.items():
            if k[0] != bench or k[1] != 'A0':
                continue
            rd = x['rd']
            F, B = rd.get('f', {}), rd.get('b', {})
            kf = round(x['fell'] * 60) if x['fell'] is not None else 10 ** 6
            if kf <= kt or kt not in F or F[kt]['vW'] < 6:
                continue
            b = next((B[kt + d] for d in (0, 1, -1, 2, -2) if B.get(kt + d) and B[kt + d].get('fv')), None)
            if b is None:
                continue
            fa = frame_at(b)
            pl = 'on the face (>= 0.2)' if fa['place'] == 'on the face' else fa['place']
            groups.setdefault(pl, []).append((x, F[kt]['vW'], fa, kf))
        for pl, gs in sorted(groups.items()):
            drop = sum(1 for x, _, _, _ in gs if x['k6'] is not None and x['k6'] <= 360)
            fast = sum(1 for x, _, _, kf in gs if kf <= 360 and x['cause'] == 'balance' and x['vfall'] >= 6)
            up = sum(1 for x, _, _, kf in gs if kf > 360 and (x['k6'] is None or x['k6'] > 360))
            print(f"| {bench}, {t} | {pl} | {len(gs)} | {fmt(q([g[1] for g in gs], .5))} | {fmt(q([g[2]['track'] for g in gs if g[2]['track'] is not None], .5), 0)} | {drop} | {fast} | {up} |")

print('\n### The line over time (A0, the rides standing then; p50)\n')
print('| bench, tS | standing | speed through the water, m/s | height on the face | ahead of the crest, m | nose from the wave\'s travel p50 (p75), deg | nose less track p50, deg | track from the wave\'s travel, deg | to keep pace, deg | shoreward less the crest\'s, m/s | on the face / at the foot / whitewater / behind |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for bench in BENCH:
    for t in (0, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7):
        kt = round(t * 60)
        rows = []
        for k, x in R.items():
            if k[0] != bench or k[1] != 'A0':
                continue
            rd = x['rd']
            F, B = rd.get('f', {}), rd.get('b', {})
            kf = round(x['fell'] * 60) if x['fell'] is not None else 10 ** 6
            if kf <= kt or kt not in F:
                continue
            b = next((B[kt + d] for d in (0, 1, -1, 2, -2) if B.get(kt + d) and B[kt + d].get('fv')), None)
            if b is None:
                continue
            rows.append((F[kt]['vW'], frame_at(b)))
        if not rows:
            continue
        pc = {}
        for _, fa in rows:
            pc[fa['place']] = pc.get(fa['place'], 0) + 1
        print(f"| {bench}, {t:g} | {len(rows)} | {fmt(q([r[0] for r in rows], .5))} | {fmt(q([r[1]['ff'] for r in rows], .5))} | {fmt(q([r[1]['aoc'] for r in rows], .5), 1)} | "
              f"{fmt(q([r[1]['nose'] for r in rows if r[1]['nose'] is not None], .5), 1)} ({fmt(q([r[1]['nose'] for r in rows if r[1]['nose'] is not None], .75), 1)}) | "
              f"{fmt(q([abs(r[1]['nose'] - r[1]['track']) for r in rows if r[1]['nose'] is not None and r[1]['track'] is not None], .5), 1)} | "
              f"{fmt(q([r[1]['track'] for r in rows if r[1]['track'] is not None], .5), 0)} | {fmt(q([r[1]['need'] for r in rows if r[1]['need'] is not None], .5), 0)} | "
              f"{fmt(q([r[1]['gap'] for r in rows if r[1]['gap'] is not None], .5))} | "
              f"{pc.get('on the face', 0)} / {pc.get('at the foot', 0)} / {pc.get('whitewater', 0)} / {pc.get('behind the crest', 0)} |")

print('\n### On the face (height 0.3 or more) at 6-12 m/s, by the track (A0, both benches; does an angled line keep speed?)\n')
print('| track from the wave\'s travel, deg | frames | rides | speed p50 | height p50 | to keep pace p50, deg | shoreward less the crest\'s p50, m/s | the water rising p50, m/s | ' + ' | '.join(TB) + ' |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | ' + ' | '.join('---' for _ in TB) + ' |')
TRB = ((0, 15), (15, 30), (30, 50), (50, 75), (75, 181))
bins = {tb: [] for tb in TRB}
for bench in BENCH:
    for k, vW, b, fa, g in frames(bench):
        if b['ff'] < 0.3 or not 6 <= vW < 12 or fa['track'] is None:
            continue
        for tb in TRB:
            if tb[0] <= fa['track'] < tb[1]:
                bins[tb].append((k, vW, fa, g, b))
for tb in TRB:
    xs = bins[tb]
    if not xs:
        continue
    print(f"| {tb[0]}-{min(tb[1], 180)} | {len(xs)} | {len(set(x[0] for x in xs))} | {fmt(q([x[1] for x in xs], .5))} | {fmt(q([x[4]['ff'] for x in xs], .5))} | "
          f"{fmt(q([x[2]['need'] for x in xs if x[2]['need'] is not None], .5), 0)} | {fmt(q([x[2]['gap'] for x in xs if x[2]['gap'] is not None], .5))} | "
          f"{fmt(q([x[4]['w'][1] for x in xs if x[4].get('w') and x[4]['w'][1] is not None], .5))} | " + ' | '.join(tb_row([x[3] for x in xs])) + ' |')

print('\n### The water rising under the board by the height on the face (A0, both benches, standing frames from tS 1.5 s; the flow sample `w`, its y)\n')
print('| height on the face | frames | the water rising p50 (p25..p75), m/s | its shoreward flow p50, m/s |')
print('| --- | --- | --- | --- |')
wb = {fb: [] for fb in FFB}
for bench in BENCH:
    for k, vW, b, fa, g in frames(bench):
        w = b.get('w')
        if not w or None in w:
            continue
        for fb in FFB:
            if fb[0] <= b['ff'] < fb[1]:
                dn = math.hypot(b['dX'], b['dZ']) if b.get('dX') is not None else None
                wb[fb].append((w[1], (w[0] * b['dX'] + w[2] * b['dZ']) / dn if dn else None))
for fb in FFB:
    xs = wb[fb]
    if not xs:
        continue
    ys = [x[0] for x in xs]
    print(f"| {fb[0]:.1f}-{min(fb[1], 1):.1f} | {len(xs)} | {fmt(q(ys, .5))} ({fmt(q(ys, .25))}..{fmt(q(ys, .75))}) | {fmt(q([x[1] for x in xs if x[1] is not None], .5))} |")

print('\n### At the stand, the breaking along the crest (A0, the S-lines\' `sd` row: a breaking cell within 80 m either side, 8 m across)\n')
cnt = {'none either side': 0, 'one side': 0, 'both sides': 0}
dists = []
for seed in BENCH['1a'][1]:
    path = os.path.join(root, PHASE_DIR, 'sl', ARMS[0], f'big_s{seed}.jsonl')
    for line in open(path):
        if not line.startswith('{"kind":"sd"'):
            continue
        d = json.loads(line)
        found = [x for x in (d.get('plus'), d.get('minus')) if x is not None]
        cnt[('none either side', 'one side', 'both sides')[len(found)]] += 1
        dists += found
print(f"- stands: {sum(cnt.values())}; " + ', '.join(f'{k} {v}' for k, v in cnt.items()) + f"; the distance where found, m: {dist(dists, 1)}")

print('\n### After the drop (A0): the time from the first drop under 6 m/s to the balance fall, on the stalls that follow it\n')
for bench in BENCH:
    xs = [x for k, x in R.items() if k[0] == bench and k[1] == 'A0' and x['t6'] is not None and x['fell'] is not None and x['cause'] == 'balance' and x['vfall'] < 6]
    print(f"- {bench}: {len(xs)} rides; the fall comes {dist([x['fell'] - x['t6'] for x in xs])} s after the drop, at {dist([x['vfall'] for x in xs])} m/s")
for bench in BENCH:
    for arm in ARMS:
        xs = [x for k, x in R.items() if k[0] == bench and k[1] == arm and not x['reached6']]
        print(f"- {bench} {arm}: never at 6 m/s from tS 0.75 s: {len(xs)}, of them fell before tS 0.75 s: {sum(1 for x in xs if x['fell'] is not None and x['fell'] < 0.75)}")
