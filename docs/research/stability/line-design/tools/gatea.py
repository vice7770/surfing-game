"""3.9t gate A: the ride, the falls, the bank and the gate's lines (REGISTRATION.md §1, §3 and §8.3). Read only.

usage: python3 -I gatea.py <runs dir> <run> <scripts, comma-separated> <seeds, comma-separated> [control script]

Rides and words as `claude/held-line`'s `tools/p16hread.py` (phase 16) reads them:
- U.7's 15 rides: placed (`pp.placed`), standing (`summary.stand`), with a `b` row at tS 0 whose board is tilted 3 deg or
  more across the fall line (|left_y| >= sin 3 deg).
- At a time T: standing = a `b` row at round(60 T) and no fall at or before T; on the face = the `b` row's `ff` >= 0.2;
  ahead of the crest = its `aoc` (m); ground speed = |vb| horizontal (m/s).
- Falls: `summary.fellAfterStand` within 2 s, within 4 s, by 8 s.
- A crest fall (§1): a fall whose rider was within 1.5 m ahead of the crest 0.25 s before it: the `b` row 15 steps before
  the fall step (the last one standing if the ride fell sooner), aoc <= 1.5 m (a rider behind the crest counts too; such
  a fall is flagged).
- The bank: beta from the `bk` row (from the face's normal toward its top, as phase 16), against the target the step ran
  with (the `bk` row's `tgt`); on a line arm the `ln` column gives the holding bank, the ask and the frame's reads.
- The lowest reserve: each ride's lowest `res` of its standing `f` rows, from tS 0 and from tS 2 s, to the fall or 8 s.
- A4 against A3: the slide (`sh.slip`, the system's slide through the water, deg, + toward the low side by `sh.sig`)
  and the board's heading from the wave's travel (the horizontal of `bf` against the `b` row's dX, dZ), deg.
- A5: the time from each step of the height asked (tS 3 s to 3 m, 5.5 s to 5 m) to the first step within 0.5 m of it.
- The water's roll by bank and speed: the `w` row's water parts (as p16hread's QW, + into the face), binned by beta and
  by ground speed, standing on the face, tS 0.25 s to the fall or 8 s.
- §8.3: per seed pair (1-2, then 3-4), an arm's falls within 2 s against the control's (`bank20` unless named).
"""
import json
import math
import os
import sys

root, run, scripts, seeds = sys.argv[1], sys.argv[2], sys.argv[3].split(','), [int(x) for x in sys.argv[4].split(',')]
CONTROL = sys.argv[5] if len(sys.argv) > 5 else 'hisway:bank20'
DEG = 180 / math.pi
TIMES = (1, 2, 3, 4, 6, 8)
QW = ('qB', 'qP', 'qAm', 'qRad', 'qFr', 'qBed', 'qFin', 'qRail', 'qFro', 'qSuc')
KINDS = ('b', 'w', 'sh', 'bk', 'summary', 'pp', 'f')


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


def axes(b):
    sx, sz = b['sl']
    n = unit([-sx, 1, -sz])
    s = unit([(1 if i == 1 else 0) - n[1] * n[i] for i in range(3)])
    return n, s, list(cross(n, s))


def load(seed, sc):
    base = os.path.join(root, run, f'big_s{seed}')
    tag = f'"script":"{sc}"'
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


def rides_of(sc, sds):
    out = []
    for seed in sds:
        if not os.path.exists(os.path.join(root, run, f'big_s{seed}.jsonl')):
            continue
        for wave, rd in sorted(load(seed, sc).items()):
            sm = rd.get('summary') or {}
            if sm.get('stand') is None or not (rd.get('pp') or {}).get('placed'):
                continue
            B = rd.get('b', {})
            if 0 not in B:
                continue
            l0 = cross(B[0]['bu'], B[0]['bf'])
            if abs(l0[1]) < math.sin(3 / DEG):
                continue
            rd['seed'] = seed
            rd['wave'] = wave
            rd['tf'] = sm.get('fellAfterStand')
            out.append(rd)
    return out


def heading_from_travel(b):
    bf = b['bf']
    h = math.hypot(bf[0], bf[2])
    if h < 1e-6 or b.get('dX') is None:
        return None
    return math.degrees(math.acos(max(-1, min(1, (bf[0] * b['dX'] + bf[2] * b['dZ']) / h))))


R = {sc: rides_of(sc, seeds) for sc in scripts}

print(f'# 3.9t gate A (`tools/gatea.py`): `{run}`, Big seeds {seeds}\n')

# --- The ride table.
print('## The ride: at each time the rides standing, on the face, ahead of the crest p50 m, ground speed p50 m/s\n')
print('| arm | rides | ' + ' | '.join(f'{T} s' for T in TIMES) + ' |')
print('|---|---|' + '---|' * len(TIMES))
AT = {}
for sc in scripts:
    at = AT[sc] = {T: {'stand': 0, 'face': 0, 'aoc': [], 'sp': [], 'faoc': [], 'fsp': []} for T in TIMES}
    for rd in R[sc]:
        B, tf = rd['b'], rd['tf']
        for T in TIMES:
            b = B.get(round(T * 60))
            if b is None or (tf is not None and tf <= T):
                continue
            a = at[T]
            a['stand'] += 1
            sp = math.hypot(b['vb'][0], b['vb'][2])
            a['aoc'].append(b.get('aoc'))
            a['sp'].append(sp)
            if (b.get('ff') or 0) >= 0.2:
                a['face'] += 1
                a['faoc'].append(b.get('aoc'))
                a['fsp'].append(sp)
    print(f"| `{sc}` | {len(R[sc])} | " + ' | '.join(f"{at[T]['stand']}, {at[T]['face']}, {f(q(at[T]['aoc']))}, {f(q(at[T]['sp']))}" for T in TIMES) + ' |')

# --- Falls.
print('\n## Falls: within 2 s / 4 s / by 8 s, and where each fell (0.25 s before it)\n')
print('| arm | within 2 s / 4 s / by 8 s | crest falls (aoc <= 1.5 m) | fall times p50 (p25-p75), s | each fall: tS s, aoc m, on the face, ground speed m/s |')
print('|---|---|---|---|---|')
FALLS = {}
for sc in scripts:
    w2 = w4 = w8 = 0
    crest = 0
    each = []
    tfs = []
    for rd in R[sc]:
        tf = rd['tf']
        if tf is None:
            continue
        w2 += tf <= 2
        w4 += tf <= 4
        w8 += 1
        tfs.append(tf)
        kf = round(tf * 60)
        ks = [k for k in rd['b'] if k <= kf - 15]
        if not ks:
            ks = [k for k in rd['b'] if k < kf]
        b = rd['b'][max(ks)] if ks else None
        aoc = b.get('aoc') if b else None
        onf = b is not None and (b.get('ff') or 0) >= 0.2
        sp = math.hypot(b['vb'][0], b['vb'][2]) if b else None
        isc = aoc is not None and aoc <= 1.5
        crest += isc
        each.append(f"{tf:.2f}, {f(aoc)}{'*' if aoc is not None and aoc < 0 else ''}, {'face' if onf else 'off'}, {f(sp)}{' C' if isc else ''}")
    FALLS[sc] = {'w2': w2, 'w4': w4, 'w8': w8, 'crest': crest}
    print(f"| `{sc}` | {w2} / {w4} / {w8} | {crest} | {f(q(tfs), 2)} ({f(q(tfs, .25), 2)}-{f(q(tfs, .75), 2)}) | {'; '.join(each) or '-'} |")
print('\n(C: a crest fall; *: behind the crest.)')

# --- The bank.
print('\n## The bank: the target the step ran with against the bank reached (beta), deg, p50 at each time; |beta - target| over tS 0.25 s to the fall or 8 s\n')
print('| arm | ' + ' | '.join(f'{T} s: target, beta' for T in TIMES) + ' | abs(beta - target) p50 / p90 | the holding bank p50 (p10 / p90) | the ask at its clamp (under / over / 25) share | frame invalid share |')
print('|---|' + '---|' * len(TIMES) + '---|---|---|---|')
for sc in scripts:
    cells = []
    for T in TIMES:
        tg, be = [], []
        for rd in R[sc]:
            tf = rd['tf']
            if tf is not None and tf <= T:
                continue
            bk = rd.get('bk', {}).get(round(T * 60))
            if bk is None:
                continue
            tg.append(bk['tgt'])
            be.append(bk['beta'])
        cells.append(f'{f(q(tg))}, {f(q(be))}')
    err, hold, cu, co, cm, inv, nln = [], [], 0, 0, 0, 0, 0
    for rd in R[sc]:
        tf = rd['tf']
        kend = 480 if tf is None else min(480, round(tf * 60) - 1)
        BK = rd.get('bk', {})
        for k in range(15, kend + 1):
            bk = BK.get(k)
            if bk is None or bk.get('first'):
                continue
            err.append(abs(bk['beta'] - bk['tgt']))
            ln = bk.get('ln')
            if ln:
                nln += 1
                hold.append(ln['hold'])
                inv += ln['fv'] == 0
                if ln['fv']:
                    if ln['ask'] >= 25 - 1e-6 and ln['raw'] > ln['ask']:
                        cm += 1
                    elif ln['raw'] > ln['hold'] + 10:
                        co += 1
                    elif ln['raw'] < ln['hold'] - 8:
                        cu += 1
    share = (lambda x: f(x / nln, 2)) if nln else (lambda x: '-')
    print(f"| `{sc}` | " + ' | '.join(cells) + f" | {f(q(err), 2)} / {f(q(err, .9), 2)} | {f(q(hold))} ({f(q(hold, .1))} / {f(q(hold, .9))}) | {share(cu)} / {share(co)} / {share(cm)} | {share(inv)} |")

# --- The hand's moment and the rider's, by arm.
print('\n## The moments by arm, standing, tS 0.25 s to the fall or 8 s: p50 (p25 / p75), N m, + toward the top of the face\n')
print('| arm | the bank hand about t (`qHb`) | the bank hand about the long axis (`qH`, x sign f.t) | the rider\'s coupling about the long axis | the water about the long axis (+ into the face) |')
print('|---|---|---|---|---|')
for sc in scripts:
    hb, hq, rid, wat = [], [], [], []
    for rd in R[sc]:
        tf = rd['tf']
        kend = 480 if tf is None else min(480, round(tf * 60) - 1)
        B, W, BK, SH = rd['b'], rd.get('w', {}), rd.get('bk', {}), rd.get('sh', {})
        for k in range(15, kend + 1):
            b, w, bk, sh = B.get(k), W.get(k), BK.get(k), SH.get(k)
            if b is None:
                continue
            n, s, t = axes(b)
            sg = 1 if dot(b['bf'], t) >= 0 else -1
            hqv = bk['qH'] if bk is not None and not bk.get('first') else 0
            if bk is not None and not bk.get('first'):
                hb.append(bk['qHb'])
                hq.append(sg * hqv)
            if w is not None:
                yq = (sh.get('yq') or 0) if sh is not None else 0
                rid.append(sg * (w['qRid'] - hqv - yq))
                wat.append(sg * sum(w.get(x, 0) for x in QW))
    print(f"| `{sc}` | {tri(hb)} | {tri(hq)} | {tri(rid)} | {tri(wat)} |")

# --- The water's roll by bank and speed (D2's table extended).
print('\n## The water\'s roll by bank and by ground speed: mean (steps), N m, + into the face; standing on the face, tS 0.25 s to the fall or 8 s, every arm listed pooled\n')
BB = ((0, 5), (5, 10), (10, 15), (15, 20), (20, 25), (25, 30))
VB = ((6, 7), (7, 8), (8, 9), (9, 10), (10, 11), (11, 13))
cell = {(bb, vb): [] for bb in BB for vb in VB}
for sc in scripts:
    for rd in R[sc]:
        tf = rd['tf']
        kend = 480 if tf is None else min(480, round(tf * 60) - 1)
        B, W = rd['b'], rd.get('w', {})
        for k in range(15, kend + 1):
            b, w = B.get(k), W.get(k)
            if b is None or w is None or (b.get('ff') or 0) < 0.2:
                continue
            n, s, t = axes(b)
            beta = math.atan2(dot(b['bu'], s), dot(b['bu'], n)) * DEG
            sp = math.hypot(b['vb'][0], b['vb'][2])
            sg = 1 if dot(b['bf'], t) >= 0 else -1
            for bb in BB:
                if bb[0] <= beta < bb[1]:
                    for vb in VB:
                        if vb[0] <= sp < vb[1]:
                            cell[(bb, vb)].append(sg * sum(w.get(x, 0) for x in QW))
print('| beta, deg | ' + ' | '.join(f'{a}-{b} m/s' for a, b in VB) + ' |')
print('|---|' + '---|' * len(VB))
for bb in BB:
    print(f'| {bb[0]}-{bb[1]} | ' + ' | '.join((f"{f(mean(cell[(bb, vb)]), 0)} ({len(cell[(bb, vb)])})" if len(cell[(bb, vb)]) >= 30 else (f"({len(cell[(bb, vb)])})" if cell[(bb, vb)] else '-')) for vb in VB) + ' |')
print('\n(Cells with fewer than 30 steps show only their count.)')

# --- The slide and the heading (A4 against A3; Amendment A2 adds 1.5 and 3 s).
HT = (1, 1.5, 2, 3, 4, 6, 8)
print('\n## The slide and the heading: p50 (p10 / p90) at each time; the slide deg (+ toward the low side), the heading from the wave\'s travel deg\n')
print('| arm | ' + ' | '.join(f'{T} s: slide; heading' for T in HT) + ' | abs(slide) p50 / p90, tS 0.25-6 s | abs(slide) p50 / p90 from tS 1 s to the fall or 8 s | heading change from tS 0.25 s p50 at 2 / 4 / 6 s |')
print('|---|' + '---|' * len(HT) + '---|---|---|')
for sc in scripts:
    cells = []
    for T in HT:
        sl, hd = [], []
        for rd in R[sc]:
            tf = rd['tf']
            if tf is not None and tf <= T:
                continue
            sh, b = rd.get('sh', {}).get(round(T * 60)), rd['b'].get(round(T * 60))
            if sh is not None and sh.get('slip') is not None:
                sl.append(sh['sig'] * sh['slip'])
            if b is not None:
                hd.append(heading_from_travel(b))
        cells.append(f'{f(q(sl))} ({f(q(sl, .1))} / {f(q(sl, .9))}); {f(q(hd))}')
    asl, dh, asl1 = [], {2: [], 4: [], 6: []}, []
    for rd in R[sc]:
        tf = rd['tf']
        for k in range(60, (480 if tf is None else min(480, round(tf * 60) - 1)) + 1):
            sh = rd.get('sh', {}).get(k)
            if sh is not None and sh.get('slip') is not None:
                asl1.append(abs(sh['slip']))
        kend = 360 if tf is None else min(360, round(tf * 60) - 1)
        for k in range(15, kend + 1):
            sh = rd.get('sh', {}).get(k)
            if sh is not None and sh.get('slip') is not None:
                asl.append(abs(sh['slip']))
        b0 = rd['b'].get(15)
        h0 = heading_from_travel(b0) if b0 else None
        for T in dh:
            b = rd['b'].get(round(T * 60))
            if b is None or h0 is None or (tf is not None and tf <= T):
                continue
            h = heading_from_travel(b)
            if h is not None:
                dh[T].append(h - h0)
    print(f"| `{sc}` | " + ' | '.join(cells) + f" | {f(q(asl))} / {f(q(asl, .9))} | {f(q(asl1))} / {f(q(asl1, .9))} | {f(q(dh[2]))} / {f(q(dh[4]))} / {f(q(dh[6]))} |")

# --- The ankle (Amendment A2): |aT| from the `w` rows, standing, over two windows.
print('\n## The ankle\'s |aT|, N m: p50 / p90 over tS 0-0.5 s and 0.9-1.5 s (standing steps)\n')
print('| arm | tS 0-0.5 s | tS 0.9-1.5 s |')
print('|---|---|---|')
for sc in scripts:
    wins = {(0, 30): [], (54, 90): []}
    for rd in R[sc]:
        tf = rd['tf']
        kf = 10 ** 9 if tf is None else round(tf * 60)
        for (a, b_), xs in wins.items():
            for k in range(a, b_ + 1):
                w = rd.get('w', {}).get(k)
                if w is not None and k < kf and w.get('aT') is not None:
                    xs.append(abs(w['aT']))
    print(f"| `{sc}` | " + ' | '.join(f'{f(q(xs), 0)} / {f(q(xs, .9), 0)} (n {len(xs)})' for xs in wins.values()) + ' |')

# --- A5's steps.
for sc in scripts:
    if not sc.endswith('lineA5'):
        continue
    print(f'\n## `{sc}`: the height asked stepped (4 m, 3 m from tS 3 s, 5 m from tS 5.5 s)\n')
    for t0, H, t1 in ((3.0, 3, 5.5), (5.5, 5, 8.0)):
        got, never, gone = [], 0, 0
        for rd in R[sc]:
            tf = rd['tf']
            if tf is not None and tf <= t0:
                gone += 1
                continue
            hit = None
            for k in range(round(t0 * 60), round(t1 * 60) + 1):
                b = rd['b'].get(k)
                if b is None or (tf is not None and k >= round(tf * 60)):
                    break
                if b.get('aoc') is not None and abs(b['aoc'] - H) <= 0.5:
                    hit = k / 60 - t0
                    break
            if hit is None:
                never += 1
            else:
                got.append(hit)
        print(f'- step to {H} m at tS {t0} s: {len(got)} rides reached within 0.5 m, after p50 {f(q(got), 2)} s (p25 {f(q(got, .25), 2)} / p75 {f(q(got, .75), 2)}); {never} did not by {t1} s or fell first; {gone} had fallen before the step.')
    for name, a, b_ in (('H 4 m, tS 2-3 s', 120, 180), ('H 3 m, tS 4.5-5.5 s', 270, 330), ('H 5 m, tS 7-8 s', 420, 480)):
        aocs, sps = [], []
        for rd in R[sc]:
            tf = rd['tf']
            for k in range(a, b_ + 1):
                bb = rd['b'].get(k)
                if bb is None or (tf is not None and k >= round(tf * 60)):
                    continue
                aocs.append(bb.get('aoc'))
                sps.append(math.hypot(bb['vb'][0], bb['vb'][2]))
        print(f'- {name}: ahead of the crest p50 {f(q(aocs))} m (p25 {f(q(aocs, .25))} / p75 {f(q(aocs, .75))}); ground speed p50 {f(q(sps))} m/s')

# --- The lowest reserve.
print('\n## Each ride\'s lowest reserve (`f.res`, standing): p50 (p10 / p90), and the rides under 0.3\n')
print('| arm | from tS 0 | under 0.3 | from tS 2 s | under 0.3 |')
print('|---|---|---|---|---|')
for sc in scripts:
    lo0, lo2 = [], []
    for rd in R[sc]:
        tf = rd['tf']
        kend = 480 if tf is None else round(tf * 60) - 1
        F = rd.get('f', {})
        r0 = [F[k]['res'] for k in F if k <= kend and F[k].get('res') is not None]
        r2 = [F[k]['res'] for k in F if 120 <= k <= kend and F[k].get('res') is not None]
        if r0:
            lo0.append(min(r0))
        if r2:
            lo2.append(min(r2))
    print(f"| `{sc}` | {f(q(lo0), 3)} ({f(q(lo0, .1), 3)} / {f(q(lo0, .9), 3)}) | {sum(x < 0.3 for x in lo0)} of {len(lo0)} | {f(q(lo2), 3)} ({f(q(lo2, .1), 3)} / {f(q(lo2, .9), 3)}) | {sum(x < 0.3 for x in lo2)} of {len(lo2)} |")

# --- §8.3, by seed pair.
if CONTROL in scripts:
    print(f'\n## §8.3: falls within 2 s by seed pair, against `{CONTROL}`\n')
    for pair in ((1, 2), (3, 4)):
        ctl = sum(1 for rd in R[CONTROL] if rd['seed'] in pair and rd['tf'] is not None and rd['tf'] <= 2)
        cells = []
        for sc in scripts:
            n = sum(1 for rd in R[sc] if rd['seed'] in pair and rd['tf'] is not None and rd['tf'] <= 2)
            cells.append(f"`{sc}` {n}{' (STOP: 3 or more over the control)' if sc != CONTROL and n - ctl >= 3 else ''}")
        print(f'- seeds {pair[0]}-{pair[1]}: ' + ', '.join(cells))

# --- The gate.
print('\n## The gate (§3): A.1-A.5 on each line arm\n')
a1c = FALLS.get(CONTROL, {}).get('w2')
for sc in scripts:
    if 'line' not in sc:
        continue
    at = AT[sc]
    fs = FALLS[sc]
    p = lambda T: q(at[T]['sp'])
    a = lambda T: q(at[T]['aoc'])
    l1 = at[4]['face'] >= 13 and at[6]['face'] >= 12 and at[8]['face'] >= 11
    l2 = all(p(T) is not None for T in (4, 6, 8)) and p(4) >= 9.0 and p(6) >= 9.0 and p(8) >= 8.5
    l3 = all(a(T) is not None and 2 <= a(T) <= 6 for T in (2, 3, 4, 6, 8))
    l4 = fs['crest'] <= 1
    l5 = a1c is not None and fs['w2'] <= a1c
    print(f"- `{sc}`:")
    print(f"  - A.1 on the face at 4 / 6 / 8 s: {at[4]['face']} / {at[6]['face']} / {at[8]['face']} (13 / 12 / 11 needed): {'met' if l1 else 'MISSED'}")
    print(f"  - A.2 ground speed p50 at 4 / 6 / 8 s: {f(p(4), 2)} / {f(p(6), 2)} / {f(p(8), 2)} m/s (9.0 / 9.0 / 8.5 needed): {'met' if l2 else 'MISSED'}")
    print(f"  - A.3 ahead of the crest p50 at 2 / 3 / 4 / 6 / 8 s: {' / '.join(f(a(T), 2) for T in (2, 3, 4, 6, 8))} m (2-6 needed): {'met' if l3 else 'MISSED'}")
    print(f"  - A.4 crest falls: {fs['crest']} of {len(R[sc])} (at most 1): {'met' if l4 else 'MISSED'}")
    print(f"  - A.5 falls within 2 s: {fs['w2']} against `{CONTROL}`'s {a1c}: {'met' if l5 else 'MISSED'}")
    print(f"  - all five: {'PASS' if all((l1, l2, l3, l4, l5)) else 'FAIL'}")
