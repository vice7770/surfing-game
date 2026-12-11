"""3.9q phase 17, amendment Z.4: the bank's moment made by the rider, read beside `p16hread.py`. Read only.

usage: python3 -I p17body.py <runs dir> <run> <scripts, comma-separated; the first is the control> <seeds, comma-separated>

U.7's 15 rides per script (placed, standing, a `b` row at tS 0 tilted 3 deg or more across the fall line). Steps
standing (before `fellAfterStand`), tS 0.25-3 s unless said. The face's axes per step from the `b` row: n, s (up the
face), t = n x s.

- The falls, placed: at the crest (ahead of it 1 m or less at 0.25 s before the fall), below the face (its share on the
  face under 0.2 there) or across the face (the rest); and the side the capture point (`cT`, the last `w` row before
  the fall) leaves by, up or down the face (as `p15why.py`).
- The pair (`bk`): the substeps paired, apart and not standing (Z.2 control 2); the share through the rider about
  `rollAxis` and `across` and the part along the leg, p50, signed as `p16hread.py`'s hand (+ toward the top of the face);
  the board's felt hand less M (`eq` about its long axis, `em` about -left, signed the same, `ey` about up), and |F|.
- The reserve: each ride's lowest `res` (the `f` rows, standing) from the stand to the fall or 8 s, and from tS 0.25 s.
- The body (`bd`): its centre of mass less the uphill rail along s (the board's centre + hw |lf.s|), less the feet along
  s, its height along n, the leg's lean from the face's normal toward s and from the vertical toward s's horizontal, the
  ankle's torque and the bank angle. Leans into the face: the lean from the vertical toward s at least 2 deg past the
  control's, p50 (Z.4).

Added after the first read (not registered): the pair over the steps wholly paired (every substep of the step paired);
the reserve's limiter (`lim`) at the last standing `f` row before each fall; the lean from the vertical toward s over
tS 0.25-1 s and 1-3 s apart.
"""
import json
import math
import os
import sys

root, run, scripts, seeds = sys.argv[1], sys.argv[2], sys.argv[3].split(','), [int(x) for x in sys.argv[4].split(',')]
DEG = 180 / math.pi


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


def f(x, n=1):
    return '-' if x is None else f'{x:.{n}f}'


def tri(xs, n=1):
    return f'{f(q(xs, .5), n)} ({f(q(xs, .1), n)} / {f(q(xs, .9), n)})'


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
        if kind not in ('b', 'w', 'bk', 'bd', 'f', 'summary', 'pp'):
            continue
        r = json.loads(line)
        if r.get('script') != sc:
            continue
        rd = rides.setdefault(r['wave'], {})
        if kind in ('summary', 'pp'):
            rd[kind] = r
        elif kind == 'f':
            rd.setdefault('f', []).append(r)
        else:
            rd.setdefault(kind, {})[round(r['tS'] * 60)] = r
    return rides


OUT = {}
for sc in scripts:
    o = OUT[sc] = {'n': 0, 'falls': [], 'res': [], 'res25': [], 'nP': 0, 'nA': 0, 'nU': 0, 'lim': {}}
    for k in ('pr', 'pp', 'pu', 'eq', 'em', 'ey', 'lin', 'qH', 'rail', 'feet', 'hgt', 'leanF', 'leanV', 'aT', 'bank',
              'wpr', 'wpp', 'weq', 'wem', 'wey', 'wlin', 'wqH', 'leanV1', 'leanV3'):
        o[k] = []
    for seed in seeds:
        if not os.path.exists(os.path.join(root, run, f'big_s{seed}.jsonl')):
            continue
        for wave, rd in sorted(load(seed, sc).items()):
            sm = rd.get('summary') or {}
            if sm.get('stand') is None or not (rd.get('pp') or {}).get('placed'):
                continue
            B = rd.get('b', {})
            if 0 not in B or abs(cross(B[0]['bu'], B[0]['bf'])[1]) < math.sin(3 / DEG):
                continue
            o['n'] += 1
            tf = sm.get('fellAfterStand')
            kf = round(tf * 60) if tf is not None else 8 * 60 + 1
            # The falls, placed.
            if tf is not None:
                kb = max((k for k in B if k <= kf - 15), default=None)
                W = rd.get('w', {})
                kw = max((k for k in W if k < kf and k in B), default=None)
                where = side = None
                if kb is not None:
                    b = B[kb]
                    aoc, ff = b.get('aoc'), b.get('ff') or 0
                    where = 'at the crest' if aoc is not None and aoc <= 1 else ('below the face' if ff < 0.2 else 'across the face')
                if kw is not None:
                    b = B[kw]
                    n_, s_, t_ = axes(b)
                    left = cross(b['bu'], b['bf'])
                    ct = W[kw].get('cT')
                    d = {'left': left, 'right': [-x for x in left], 'nose': b['bf'], 'tail': [-x for x in b['bf']]}.get(ct)
                    side = None if d is None else ('up' if dot(d, s_) > 0 else 'down')
                o['falls'].append((seed, wave, tf, where, side, ct if kw is not None else None))
            # The reserve.
            fr = [r for r in rd.get('f', []) if r.get('ph') == 'standing' and 'res' in r and r['tS'] * 60 < kf + 0.5 and r['tS'] <= 8]
            if fr and tf is not None:
                lm = fr[-1].get('lim')
                o['lim'][lm] = o['lim'].get(lm, 0) + 1
            if fr:
                o['res'].append(min(r['res'] for r in fr))
                late = [r['res'] for r in fr if r['tS'] >= 0.25]
                if late:
                    o['res25'].append(min(late))
            BK, BD = rd.get('bk', {}), rd.get('bd', {})
            for k in range(15, min(180, kf - 1) + 1):
                b = B.get(k)
                if b is None:
                    continue
                n, s, t = axes(b)
                bu, bf = b['bu'], b['bf']
                left = cross(bu, bf)
                sg = 1 if dot(bf, t) >= 0 else -1
                sl = 1 if -dot(left, t) >= 0 else -1
                bk = BK.get(k)
                if bk is not None and not bk.get('first'):
                    o['qH'].append(sg * bk['qH'])
                    if 'nP' in bk:
                        o['nP'] += bk['nP']; o['nA'] += bk['nA']; o['nU'] += bk['nU']
                        # rollAxis is the heading's -z (about -f), across about +left: signed as qH and mH.
                        o['pr'].append(-sg * bk['pr'])
                        o['pp'].append(-sl * bk['pp'])
                        o['pu'].append(bk['pu'])
                        o['eq'].append(sg * bk['eq'])
                        o['em'].append(sl * bk['em'])
                        o['ey'].append(bk['ey'])
                        o['lin'].append(bk['lin'])
                        if bk['nA'] == 0 and bk['nU'] == 0 and bk['nP'] > 0:
                            o['wqH'].append(sg * bk['qH'])
                            o['wpr'].append(-sg * bk['pr'])
                            o['wpp'].append(-sl * bk['pp'])
                            o['weq'].append(sg * bk['eq'])
                            o['wem'].append(sl * bk['em'])
                            o['wey'].append(bk['ey'])
                            o['wlin'].append(bk['lin'])
                bd = BD.get(k)
                if bd is not None:
                    d, db, lf, up = bd['d'], bd['db'], bd['lf'], bd['up']
                    o['rail'].append(dot(d, s) - bd['hw'] * abs(dot(lf, s)))
                    o['feet'].append(dot(db, s))
                    o['hgt'].append(dot(d, n))
                    o['leanF'].append(math.atan2(dot(up, s), dot(up, n)) * DEG)
                    sh = unit([s[0], 0, s[2]])
                    o['leanV'].append(math.atan2(dot(up, sh), up[1]) * DEG)
                    o['leanV1' if k <= 60 else 'leanV3'].append(o['leanV'][-1])
                    o['aT'].append(bd['aT'])
                    if bd.get('bank') is not None:
                        o['bank'].append(bd['bank'] * DEG)

print(f'# 3.9q phase 17: the bank made by the rider (amendment Z.4; `tools/p17body.py`)\n')
print(f'`{run}`, Big seeds {seeds}. U.7\'s rides; steps standing, tS 0.25-3 s. + toward the top of the face.\n')
print('## The falls, placed\n')
print('| script | rides | falls | at the crest / across the face / below the face | capture point leaves up / down the face | each fall: seed, wave, tS s, where, side (cT) |')
print('|---|---|---|---|---|---|')
for sc in scripts:
    o = OUT[sc]
    F = o['falls']
    wh = [sum(1 for x in F if x[3] == w) for w in ('at the crest', 'across the face', 'below the face')]
    sd = [sum(1 for x in F if x[4] == w) for w in ('up', 'down')]
    each = '; '.join(f'{x[0]}/{x[1]} {x[2]:.2f} {x[3]}, {x[4]} ({x[5]})' for x in sorted(F, key=lambda x: x[2]))
    print(f"| `{sc}` | {o['n']} | {len(F)} | {wh[0]} / {wh[1]} / {wh[2]} | {sd[0]} / {sd[1]} | {each} |")
print('\n## The pair (Z.0, Z.2 control 2): p50 (p10 / p90), N m\n')
print('| script | substeps paired / apart / not standing (paired share) | bank hand qH | through the rider about rollAxis | about across | along the leg (board alone) | the board\'s felt hand less M: roll / pitch / yaw | abs F p50, N |')
print('|---|---|---|---|---|---|---|---|')
for sc in scripts:
    o = OUT[sc]
    tot = o['nP'] + o['nA'] + o['nU']
    sh = o['nP'] / tot if tot else None
    print(f"| `{sc}` | {o['nP']} / {o['nA']} / {o['nU']} ({f(sh, 3)}) | {tri(o['qH'])} | {tri(o['pr'])} | {tri(o['pp'])} | {tri(o['pu'])} | {f(q(o['eq']), 2)} / {f(q(o['em']), 2)} / {f(q(o['ey']), 2)} | {f(q(o['lin']), 1)} |")
print('\n## The pair over the steps wholly paired (added after the first read): p50 (p10 / p90), N m\n')
print('| script | steps | bank hand qH | through the rider about rollAxis | about across | felt hand less M: roll / pitch / yaw p50 | abs eq / abs qH, p50 of the ratio | abs F p50, N |')
print('|---|---|---|---|---|---|---|---|')
for sc in scripts:
    o = OUT[sc]
    rat = [abs(e) / abs(h) for e, h in zip(o['weq'], o['wqH']) if abs(h) > 1]
    print(f"| `{sc}` | {len(o['wqH'])} | {tri(o['wqH'])} | {tri(o['wpr'])} | {tri(o['wpp'])} | {f(q(o['weq']), 2)} / {f(q(o['wem']), 2)} / {f(q(o['wey']), 2)} | {f(q(rat), 3)} | {f(q(o['wlin']), 1)} |")
print('\n## The limiter of the reserve at the last standing step before each fall (added after the first read)\n')
for sc in scripts:
    print(f"- `{sc}`: {dict(sorted(OUT[sc]['lim'].items(), key=lambda x: -x[1]))}")
print('\n## The reserve: each ride\'s lowest, p50 (p10 / p90), and the rides under 0.3\n')
print('| script | from the stand to the fall or 8 s | under 0.3 | from tS 0.25 s | under 0.3 | each ride from the stand |')
print('|---|---|---|---|---|---|')
for sc in scripts:
    o = OUT[sc]
    print(f"| `{sc}` | {tri(o['res'], 3)} | {sum(1 for x in o['res'] if x < 0.3)} of {len(o['res'])} | {tri(o['res25'], 3)} | {sum(1 for x in o['res25'] if x < 0.3)} of {len(o['res25'])} | {', '.join(f'{x:.2f}' for x in o['res'])} |")
print('\n## The body (`bd`), in the face\'s frame: p50 (p10 / p90)\n')
print('| script | steps | centre of mass less the uphill rail along s, m | less the feet along s, m | height along n, m | leg lean from the face\'s normal toward s, deg | from the vertical toward s, deg | ankle aT, N m | bank angle, deg |')
print('|---|---|---|---|---|---|---|---|---|')
for sc in scripts:
    o = OUT[sc]
    print(f"| `{sc}` | {len(o['rail'])} | {tri(o['rail'], 3)} | {tri(o['feet'], 3)} | {tri(o['hgt'], 3)} | {tri(o['leanF'])} | {tri(o['leanV'])} | {tri(o['aT'], 0)} | {tri(o['bank'])} |")
print('\nThe lean from the vertical toward s by window (added after the first read), p50 (p10 / p90), deg:\n')
for sc in scripts:
    print(f"- `{sc}`: tS 0.25-1 s {tri(OUT[sc]['leanV1'])} ({len(OUT[sc]['leanV1'])} steps); 1-3 s {tri(OUT[sc]['leanV3'])} ({len(OUT[sc]['leanV3'])} steps)")
c = q(OUT[scripts[0]]['leanV'])
print()
for sc in scripts[1:]:
    v = q(OUT[sc]['leanV'])
    if c is not None and v is not None:
        print(f"- `{sc}`: lean from the vertical toward s p50 {v:.1f} deg against the control's {c:.1f} -> {'leans into the face' if v - c >= 2 else 'does not lean into the face'} by Z.4's rule ({v - c:+.1f} deg)")
