"""3.9q phase 18, amendment AA.4: the lean asked toward the face, read beside `p16hread.py`. Read only.

usage: python3 -I p18body.py <runs dir> <run> <scripts, comma-separated> <seeds, comma-separated>

As `p17body.py` (the falls placed, the pair, the reserve, the body in the face's frame), with:
- the side of the face per ride (`ss` on the lean arms; otherwise the sign of the board's left on s at the ride's first
  `bd` row), and every lean signed toward the face (+);
- the lean asked (`o` row `ask`), the body's bank (`o` row `bank`, the rider's own bank angle about the heading, the
  frame the ask is in) and the stick (`f` row `st`), toward the face; the bank less the ask;
- the yaw hand (`sh` row `tau`, the mean moment about the vertical over the step): abs p50 / p90, and toward the low
  side (sig tau) p50;
- each arm against its reference (the arm without `:lean<D>`; `hisway:lean<D>` against `hisway:slip0`): the change of
  the body's bank toward the face and of the lean from the vertical toward s, p50.
Steps standing, tS 0.25-3 s (the lean asked and the bank also over tS 0.5-3 s).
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


def ref_of(sc):
    if ':lean' not in sc:
        return None
    base = sc[:sc.index(':lean')]
    return 'hisway:slip0' if base == 'hisway' else base


def load(seed, sc):
    base = os.path.join(root, run, f'big_s{seed}')
    tag = f'"script":"{sc}"'
    rides = {}
    for line in open(base + '.jsonl'):
        if tag not in line or not line.startswith('{"kind":"'):
            continue
        kind = line[9:line.index('"', 9)]
        if kind not in ('b', 'w', 'bk', 'bd', 'f', 'o', 'sh', 'summary', 'pp'):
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


KEYS = ('pr', 'pp', 'pu', 'eq', 'em', 'ey', 'lin', 'qH', 'rail', 'feet', 'hgt', 'leanF', 'leanV', 'aT', 'bank', 'leanV1', 'leanV3',
        'ask', 'obank', 'gap', 'ask5', 'obank5', 'gap5', 'stick', 'yawA', 'yawS')
OUT = {}
for sc in scripts:
    o = OUT[sc] = {'n': 0, 'falls': [], 'res': [], 'nP': 0, 'nA': 0, 'nU': 0, 'lim': {}, 'sides': {}, 'byride': {}}
    for k in KEYS:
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
            BK, BD, O, SH = rd.get('bk', {}), rd.get('bd', {}), rd.get('o', {}), rd.get('sh', {})
            # The side of the face for the ride.
            side = None
            for k in sorted(BD):
                if BD[k].get('ss') is not None:
                    side = BD[k]['ss']
                    break
                if k in B and k > 0:
                    side = 1 if dot(BD[k]['lf'], axes(B[k])[1]) >= 0 else -1
                    break
            o['sides'][side] = o['sides'].get(side, 0) + 1
            if tf is not None:
                kb = max((k for k in B if k <= kf - 15), default=None)
                W = rd.get('w', {})
                kw = max((k for k in W if k < kf and k in B), default=None)
                where = sd = ct = None
                if kb is not None:
                    b = B[kb]
                    aoc, ff = b.get('aoc'), b.get('ff') or 0
                    where = 'at the crest' if aoc is not None and aoc <= 1 else ('below the face' if ff < 0.2 else 'across the face')
                if kw is not None:
                    b = B[kw]
                    s_ = axes(b)[1]
                    left = cross(b['bu'], b['bf'])
                    ct = W[kw].get('cT')
                    d = {'left': left, 'right': [-x for x in left], 'nose': b['bf'], 'tail': [-x for x in b['bf']]}.get(ct)
                    sd = None if d is None else ('up' if dot(d, s_) > 0 else 'down')
                o['falls'].append((seed, wave, tf, where, sd, ct))
            fr = [r for r in rd.get('f', []) if r.get('ph') == 'standing' and 'res' in r and r['tS'] * 60 < kf + 0.5 and r['tS'] <= 8]
            if fr and tf is not None:
                lm = fr[-1].get('lim')
                o['lim'][lm] = o['lim'].get(lm, 0) + 1
            if fr:
                o['res'].append(min(r['res'] for r in fr))
            o['byride'][(seed, wave)] = (min(r['res'] for r in fr) if fr else None, tf)
            sg_ = side or 1
            for r in fr:
                k = round(r['tS'] * 60)
                if 15 <= k <= min(180, kf - 1):
                    o['stick'].append(sg_ * r.get('st', 0))
            for k in range(15, min(180, kf - 1) + 1):
                b = B.get(k)
                if b is None:
                    continue
                n, s, t = axes(b)
                bu, bf = b['bu'], b['bf']
                left = cross(bu, bf)
                sg = 1 if dot(bf, t) >= 0 else -1
                sl = 1 if -dot(left, t) >= 0 else -1
                ob = O.get(k)
                if ob is not None and ob.get('ask') is not None and ob.get('bank') is not None:
                    a_, b_ = sg_ * ob['ask'], sg_ * ob['bank']
                    o['ask'].append(a_); o['obank'].append(b_); o['gap'].append(b_ - a_)
                    if k >= 30:
                        o['ask5'].append(a_); o['obank5'].append(b_); o['gap5'].append(b_ - a_)
                shr = SH.get(k)
                if shr is not None and shr.get('tau') is not None:
                    o['yawA'].append(abs(shr['tau']))
                    o['yawS'].append(shr.get('sig', 1) * shr['tau'])
                bk = BK.get(k)
                if bk is not None and not bk.get('first'):
                    o['qH'].append(sg * bk['qH'])
                    if 'nP' in bk:
                        o['nP'] += bk['nP']; o['nA'] += bk['nA']; o['nU'] += bk['nU']
                        o['pr'].append(-sg * bk['pr'])
                        o['pp'].append(-sl * bk['pp'])
                        o['pu'].append(bk['pu'])
                        o['eq'].append(sg * bk['eq'])
                        o['em'].append(sl * bk['em'])
                        o['ey'].append(bk['ey'])
                        o['lin'].append(bk['lin'])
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

print('# 3.9q phase 18: the lean asked toward the face (amendment AA.4; `tools/p18body.py`)\n')
print(f'`{run}`, Big seeds {seeds}. U.7\'s rides; steps standing, tS 0.25-3 s unless said. Leans + toward the face.\n')
print('## The falls, placed\n')
print('| script | rides (face side: +1 the board\'s left up the face) | falls | at the crest / across the face / below the face | capture point leaves up / down the face | each fall: seed/wave, tS s, where, side (cT) |')
print('|---|---|---|---|---|---|')
for sc in scripts:
    o = OUT[sc]
    F = o['falls']
    wh = [sum(1 for x in F if x[3] == w) for w in ('at the crest', 'across the face', 'below the face')]
    sd = [sum(1 for x in F if x[4] == w) for w in ('up', 'down')]
    each = '; '.join(f'{x[0]}/{x[1]} {x[2]:.2f} {x[3]}, {x[4]} ({x[5]})' for x in sorted(F, key=lambda x: x[2]))
    print(f"| `{sc}` | {o['n']} ({o['sides']}) | {len(F)} | {wh[0]} / {wh[1]} / {wh[2]} | {sd[0]} / {sd[1]} | {each} |")
print('\n## The lean: asked, reached, and the stick, deg toward the face, p50 (p10 / p90)\n')
print('| script | stick (steer, tS 0.25-3 s) | asked, tS 0.25-3 s | his bank, tS 0.25-3 s | bank less asked | asked, tS 0.5-3 s | his bank, tS 0.5-3 s | bank less asked |')
print('|---|---|---|---|---|---|---|---|')
for sc in scripts:
    o = OUT[sc]
    print(f"| `{sc}` | {tri(o['stick'], 3)} | {tri(o['ask'])} | {tri(o['obank'])} | {tri(o['gap'])} | {tri(o['ask5'])} | {tri(o['obank5'])} | {tri(o['gap5'])} |")
print('\n## The yaw hand (U.7\'s, in the solve): N m\n')
print('| script | steps | abs p50 / p90 | toward the low side p50 (p10 / p90) |')
print('|---|---|---|---|')
for sc in scripts:
    o = OUT[sc]
    print(f"| `{sc}` | {len(o['yawA'])} | {f(q(o['yawA']))} / {f(q(o['yawA'], .9))} | {tri(o['yawS'])} |")
print('\n## The pair (Z.0): p50 (p10 / p90), N m\n')
print('| script | substeps paired / apart / not standing (paired share) | bank hand qH | through the rider about rollAxis | about across | along the leg |')
print('|---|---|---|---|---|---|')
for sc in scripts:
    o = OUT[sc]
    tot = o['nP'] + o['nA'] + o['nU']
    sh_ = o['nP'] / tot if tot else None
    print(f"| `{sc}` | {o['nP']} / {o['nA']} / {o['nU']} ({f(sh_, 3)}) | {tri(o['qH'])} | {tri(o['pr'])} | {tri(o['pp'])} | {tri(o['pu'])} |")
print('\n## The reserve: each ride\'s lowest, from the stand to the fall or 8 s\n')
print('| script | p50 (p10 / p90) | under 0.3 | limiter at the last standing step before each fall | against its reference on the same wave: lowest down by more than 0.10 / up by more than 0.10; falls new or 0.25 s or more sooner / gone or 0.25 s or more later |')
print('|---|---|---|---|---|')
for sc in scripts:
    o = OUT[sc]
    rf = ref_of(sc)
    cmp_ = '-'
    if rf in OUT:
        R = OUT[rf]['byride']
        dn = up = sooner = later = 0
        for key, (lo, tf) in o['byride'].items():
            if key not in R:
                continue
            lo0, tf0 = R[key]
            if lo is not None and lo0 is not None:
                dn += lo0 - lo > 0.10
                up += lo - lo0 > 0.10
            if tf is not None and (tf0 is None or tf <= tf0 - 0.25):
                sooner += 1
            if tf0 is not None and (tf is None or tf >= tf0 + 0.25):
                later += 1
        cmp_ = f'`{rf}`: {dn} / {up}; {sooner} / {later}'
    print(f"| `{sc}` | {tri(o['res'], 3)} | {sum(1 for x in o['res'] if x < 0.3)} of {len(o['res'])} | {dict(sorted(o['lim'].items(), key=lambda x: -x[1]))} | {cmp_} |")
print('\n## The body (`bd`), in the face\'s frame: p50 (p10 / p90)\n')
print('| script | steps | centre of mass less the uphill rail along s, m | less the feet along s, m | leg lean from the face\'s normal toward s, deg | from the vertical toward s, deg (tS 0.25-1 s; 1-3 s p50) | ankle aT, N m |')
print('|---|---|---|---|---|---|---|')
for sc in scripts:
    o = OUT[sc]
    print(f"| `{sc}` | {len(o['rail'])} | {tri(o['rail'], 3)} | {tri(o['feet'], 3)} | {tri(o['leanF'])} | {tri(o['leanV'])} ({f(q(o['leanV1']))}; {f(q(o['leanV3']))}) | {tri(o['aT'], 0)} |")
print()
for sc in scripts:
    rf = ref_of(sc)
    if rf not in OUT:
        continue
    a, b = OUT[sc], OUT[rf]
    db_ = None if q(a['obank5']) is None or q(b['obank5']) is None else q(a['obank5']) - q(b['obank5'])
    dv = None if q(a['leanV']) is None or q(b['leanV']) is None else q(a['leanV']) - q(b['leanV'])
    print(f"- `{sc}` against `{rf}`: his bank toward the face p50 over tS 0.5-3 s {f(db_, 1, ) if db_ is None else f'{db_:+.1f}'} deg; the lean from the vertical toward s p50 {'-' if dv is None else f'{dv:+.1f}'} deg")
