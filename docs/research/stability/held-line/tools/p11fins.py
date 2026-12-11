"""3.9q phase 11 (b), amendment S.6: the fins' accounting, from the fins' tap (`fn` rows, `<run>/A0/big_s<seed>.fin.jsonl`)
and the `b` rows of the same steps.

usage: python3 -I p11fins.py <runs dir> <run, e.g. p11x1> <seeds, e.g. 1,2,3,4,5>

Added after the rows were read (not registered): `band` and `hold` read apart (the hold's hand sets the board's yaw rate
after each step, and the tap is written after it); the replica by yaw rate, with the tap at the frame's start (the frame
before) and end; and the slope of S6 and S7 on S5, the fins' own attack.

Samples (S.6): the placed rides of `hisway:band` and `hisway:hold`, and his way's rides (`hisway`), from tS 0.25 s to the
last standing frame, at most 1.5 s; the S-line's first up turns (`upturn.py` `turn_of`), from the turn's first step to its
last standing step or its end.
Per fin (left, right, centre) and step, from the tap: the immersed share, the void fraction, the speed along the chord
(al), the across speed's parts (the board's centre through the water at its own sample, xc, with the toe's turn of the
normal in it; the rotation's, xr; the flow at the fin against the board's sample, xf), the attack, and the force along
the fin's normal (Fn, + the board's left). The board's centre slip bc (deg, + its centre sliding toward its left) and
its speed along U.
The accounting, as N per degree of the board's centre slip (ordinary least squares on bc, with an intercept), cumulative:
  S0 the law at 7.5 m/s, fully immersed, the attack = the slip: 3 fins x 0.5 rho A U^2 x slope x pi/180 (x the dose);
  S1 the speed: K_i at each fin's chord speed, immersed fully, times the centre slip at that speed (s_i);
  S2 + the immersion;  S3 + the toe (t_i);  S4 + the rotation (r_i);  S5 + the flow difference (w_i): the linear law;
  S6 the law itself as the tap calls it (stall and drag in): -sum Fn;  S7 the board's own mean fin force (`b` Ffin).
The attack's parts (deg) are cumulative: s_i = atan(ucx/al), t_i = atan(xc/al) - s_i, r_i = atan((xc+xr)/al) - atan(xc/al),
w_i = attack - atan((xc+xr)/al). Also the binned medians as phase 10 read them (p10side B: the force against the slip by
|bc|), the immersion, the void fraction, the stall's share and the replica's check.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import upturn  # noqa: E402

root, RUN = sys.argv[1], sys.argv[2]
SEEDS = [int(x) for x in sys.argv[3].split(',')]
DEG = 180 / math.pi
RHO, AREA, AR = 1025.0, 0.0095, 0.115 ** 2 / 0.0095
SLOPE = 2 * math.pi * AR / (2 + math.sqrt(AR * AR + 4))
KPD = 0.5 * RHO * AREA * SLOPE / DEG  # N per (m/s)^2 per degree, per fin, fully immersed
# The dose (`WOBBLE.fins`) from the run's name, p11x<f>: the law's K_i and S0 carry it, as the board's fins do.
DOSE = float(RUN.split('x')[-1]) if RUN.startswith('p11x') else 1.0
S0 = 3 * KPD * 7.5 ** 2 * DOSE
NAMES = ('left', 'right', 'centre')


def q(xs, p=0.5):
    xs = sorted(x for x in xs if x is not None)
    if not xs:
        return None
    k = (len(xs) - 1) * p
    lo, hi = int(math.floor(k)), int(math.ceil(k))
    return xs[lo] + (xs[hi] - xs[lo]) * (k - lo)


def f(x, n=1):
    return '-' if x is None else f'{x:.{n}f}'


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def ols(xs, ys):
    n = len(xs)
    if n < 10:
        return None, None
    mx, my = sum(xs) / n, sum(ys) / n
    sxx = sum((x - mx) ** 2 for x in xs)
    sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    syy = sum((y - my) ** 2 for y in ys)
    if sxx <= 0 or syy <= 0:
        return None, None
    return sxy / sxx, sxy / math.sqrt(sxx * syy)


# Load the rows.
FR = {}   # (sample, seed, script, wave, k) -> (fn row, b row)
FIN = {}  # (seed, script, wave, k) -> fn row: the frame before a step, for the replica by yaw rate
for seed in SEEDS:
    base = os.path.join(root, RUN, 'A0', f'big_s{seed}')
    if not os.path.exists(base + '.fin.jsonl'):
        continue
    fin = {}
    for line in open(base + '.fin.jsonl'):
        r = json.loads(line)
        fin[(r['script'], r['wave'], round(r['tS'] * 60))] = r
    FIN.update({(seed,) + k: v for k, v in fin.items()})
    B, SUM, PP = {}, {}, {}
    for line in open(base + '.jsonl'):
        if line.startswith('{"kind":"b"'):
            r = json.loads(line)
            B[(r['script'], r['wave'], round(r['tS'] * 60))] = r
        elif line.startswith('{"kind":"summary"'):
            r = json.loads(line)
            SUM[(r.get('script'), r['wave'])] = r
        elif line.startswith('{"kind":"pp"'):
            r = json.loads(line)
            PP[(r['script'], r['wave'])] = r
    # placed rides and his way
    for (sc, wave), sm in SUM.items():
        if sc not in ('hisway', 'hisway:band', 'hisway:hold') or sm.get('stand') is None:
            continue
        if sc != 'hisway' and not (PP.get((sc, wave)) or {}).get('placed'):
            continue
        tf = sm.get('fellAfterStand')
        kend = min(90, round(tf * 60) if tf is not None else 90)
        # The hold's hand sets the board's yaw rate after each step (amendment Q), so its rows are read apart from the band's.
        sample = {'hisway': 'his way', 'hisway:band': 'band (placed)', 'hisway:hold': 'hold (placed)'}[sc]
        for k in range(15, kend + 1):
            if (sc, wave, k) in fin and (sc, wave, k) in B:
                FR[(sample, seed, sc, wave, k)] = (fin[(sc, wave, k)], B[(sc, wave, k)])
    # the S-line's first up turns
    for sc in ('hisway:sline', 'hisway:sline1'):
        for wave, rd in upturn.rides_of(base + '.jsonl', sc).items():
            t = upturn.turn_of(rd, 1, 0.0)
            if t is None:
                continue
            k0 = t['k0']
            for k in range(k0, k0 + round(t['length'] * 60) + 1):
                if (sc, wave, k) in fin and (sc, wave, k) in B:
                    FR[('up turns', seed, sc, wave, k)] = (fin[(sc, wave, k)], B[(sc, wave, k)])

print(f'# 3.9q phase 11 (b): the fins\' accounting on `{RUN}` (amendment S.6; `tools/p11fins.py`)\n')
print(f'Seeds {SEEDS}, the dose x{DOSE:g} (S0 and S1-S5 carry it). The law: Helmbold\'s slope {SLOPE:.3f} /rad at AR {AR:.2f}; {KPD * 7.5 ** 2:.2f} N/deg per fin fully '
      f'immersed at 7.5 m/s; S0 = {S0:.1f} N/deg for three.\n')

for sample in ('band (placed)', 'hold (placed)', 'his way', 'up turns'):
    rows = [(fn, b) for key, (fn, b) in FR.items() if key[0] == sample]
    if not rows:
        continue
    # the replica's check
    rt, xa, ya = [], [], []
    for fn, b in rows:
        left = cross(b['bu'], b['bf'])
        fb = dot(b['Ffin'], left)
        ft = sum(x[8] for x in fn['f'])
        xa.append(fb)
        ya.append(ft)
        if abs(fb) > 20:
            rt.append(ft / fb)
    _, corr = ols(xa, ya)
    print(f'## {sample}: {len(rows)} steps\n')
    print(f'- **The replica** (the tap\'s fins on the board\'s side axis against the `b` row\'s `Ffin`, steps over 20 N): ratio p50 '
          f'{f(q(rt), 3)} (p25-p75 {f(q(rt, .25), 3)}-{f(q(rt, .75), 3)}), correlation {f(corr, 3)}.')
    # The replica by the board's yaw rate: the tap at the frame's end and at its start (the frame before) against the
    # board's mean over the frame's substeps (`b` Ffin); a mean outside both taps is not the frame's sampling.
    by = {}
    for key, (fn, b) in FR.items():
        if key[0] != sample:
            continue
        prev = FIN.get((key[1], key[2], key[3], key[4] - 1))
        left = cross(b['bu'], b['bf'])
        fb = dot(b['Ffin'], left)
        if prev is None or abs(fb) <= 20:
            continue
        t1 = sum(x[8] for x in fn['f'])
        t0 = sum(x[8] for x in prev['f'])
        yaw = abs(fn['wb'][1])
        lo = next(edge for edge in (1.0, 0.5, 0.2, 0.0) if yaw >= edge)
        e = by.setdefault(lo, ([], [], []))
        e[0].append(t1 / fb)
        e[1].append(t0 / fb)
        e[2].append(min(t0, t1) <= fb <= max(t0, t1))
    print('- **The replica by the yaw rate** (|world yaw rate| bin: steps; tap/`b` p50 at the frame\'s end / its start; share of steps '
          'whose `b` lies between the two taps): ' + '; '.join(
              f"{lo:g}+ rad/s: {len(e[0])}; {f(q(e[0]), 2)} / {f(q(e[1]), 2)}; {f(sum(e[2]) / len(e[2]), 2)}" for lo, e in sorted(by.items())) + '.')
    # per fin descriptors
    for i, nm in enumerate(NAMES):
        imm = [fn['f'][i][0] for fn, _ in rows]
        vfr = [fn['f'][i][1] for fn, _ in rows]
        al = [fn['f'][i][3] for fn, _ in rows]
        att = [abs(fn['f'][i][7]) for fn, _ in rows]
        print(f"- **{nm} fin**: immersed p50 {f(q(imm), 2)}, under 0.5 on {sum(1 for x in imm if x < 0.5) / len(imm):.3f} of steps, 0 on "
              f"{sum(1 for x in imm if x <= 0) / len(imm):.3f}; void fraction p50 {f(q(vfr), 3)}, p90 {f(q(vfr, .9), 3)}; chord speed p50 "
              f"{f(q(al), 2)} m/s; |attack| p50 {f(q(att))}, p90 {f(q(att, .9))} deg, over 16 deg on {sum(1 for x in att if x > 16) / len(att):.3f}, "
              f"over 18 on {sum(1 for x in att if x > 18) / len(att):.3f}")
    # the cumulative decomposition
    cols = {n: [] for n in ('bc', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7')}
    parts = {n: [] for n in ('s', 't', 'r', 'w')}
    for fn, b in rows:
        bc, U = fn['bc'], fn['U']
        if abs(bc) > 20 or not all(x[3] > 2 for x in fn['f']):
            continue
        ucx = U * math.tan(bc / DEG)
        acc = {n: 0.0 for n in ('S1', 'S2', 'S3', 'S4', 'S5')}
        for i, x in enumerate(fn['f']):
            imm, _, _, al, xc, xr, xf, att, Fn, _ = x
            s = math.atan2(ucx, al) * DEG
            t = math.atan2(xc, al) * DEG - s
            r = math.atan2(xc + xr, al) * DEG - math.atan2(xc, al) * DEG
            w = att - math.atan2(xc + xr, al) * DEG
            kf = KPD * al * al * DOSE
            acc['S1'] += kf * s
            acc['S2'] += kf * imm * s
            acc['S3'] += kf * imm * (s + t)
            acc['S4'] += kf * imm * (s + t + r)
            acc['S5'] += kf * imm * att
            if abs(bc) >= 4:
                sg = 1 if bc > 0 else -1
                for n, v in (('s', s), ('t', t), ('r', r), ('w', w)):
                    parts[n].append(sg * v)
        left = cross(b['bu'], b['bf'])
        cols['bc'].append(bc)
        for n in acc:
            cols[n].append(acc[n])
        cols['S6'].append(-sum(x[8] for x in fn['f']))
        cols['S7'].append(-dot(b['Ffin'], left))
    print(f"\n| step | N per degree of the board's centre slip (OLS, {len(cols['bc'])} steps with |bc| <= 20 deg) | correlation |")
    print('|---|---|---|')
    print(f'| S0 the law at 7.5 m/s, fully immersed, attack = slip | {S0:.1f} | - |')
    labels = {'S1': 'S1 + the chord speed as ridden', 'S2': 'S2 + the immersion', 'S3': 'S3 + the toe', 'S4': 'S4 + the rotation (omega x r)',
              'S5': 'S5 + the flow at the fin (the linear law on the attack as ridden)', 'S6': 'S6 the law as called (stall, drag)',
              'S7': "S7 the board's mean fin force (`b` Ffin)"}
    for n in ('S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7'):
        sl, c = ols(cols['bc'], cols[n])
        print(f'| {labels[n]} | {f(sl, 2)} | {f(c, 3)} |')
    # The slope on the fins' own attack: the force against the linear law on each fin's attack as ridden (S5), so 1.0 is
    # the law's own slope at the ridden speed and immersion.
    s6, c6 = ols(cols['S5'], cols['S6'])
    s7, c7 = ols(cols['S5'], cols['S7'])
    print(f"\n- **On the fins' own attack** (OLS against S5, the linear law on each fin's attack as ridden; 1.00 = the law's slope): "
          f"the law as called {f(s6, 2)} (correlation {f(c6, 3)}); the board's mean fin force {f(s7, 2)} (correlation {f(c7, 3)}).")
    print(f"\n- **The attack's parts on steps with |bc| >= 4 deg** (signed with the slip, all three fins, p50 / p25-p75, deg): "
          + '; '.join(f"{n} {f(q(v))} ({f(q(v, .25))} to {f(q(v, .75))})" for n, v in (('the centre slip', parts['s']), ('the toe', parts['t']),
                                                                                    ('the rotation', parts['r']), ('the flow difference', parts['w']))))
    # phase 10's binned reading on this sample
    bins = {}
    for bc, s7, s6 in zip(cols['bc'], cols['S7'], cols['S6']):
        a = abs(bc)
        lo = next(lo for lo, hi in ((0, 1), (1, 2), (2, 4), (4, 8), (8, 90)) if lo <= a < hi)
        sg = 1 if bc > 0 else -1
        e = bins.setdefault(lo, {'b': [], 't': [], 'bc': []})
        e['b'].append(sg * s7)
        e['t'].append(sg * s6)
        e['bc'].append(a)
    print('- **Binned as phase 10 read it** (the fins against the slip, p50 N; |bc| p50): ' + '; '.join(
        f"{lo}+ deg: {f(q(e['b']), 0)} N (tap {f(q(e['t']), 0)}) at {f(q(e['bc']))} deg, {f(q(e['b']) / q(e['bc']) if q(e['bc']) else None)} N/deg"
        for lo, e in sorted(bins.items())))
    print()
