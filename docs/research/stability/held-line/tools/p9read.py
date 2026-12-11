"""3.9q phase 9, amendment Q: the gentle held line (`hisway:band`) and the probe's yaw hold (`hisway:hold`) beside his
way (`hisway`) on the same waves, A0, 8 s.

usage: python3 -I p9read.py <runs dir> <seeds, e.g. 1,2,3,4>      files <runs>/p9/A0/big_s<seed>.jsonl
Phase 11 (amendment S): RUN=p11x2 (or another run) reads <runs>/<RUN>/A0 the same way; the default is p9.

Reads, per amendment Q (Q.3-Q.4):
- the placement: placed, and not placed for broken water (`pp` brk, vfr, unbroken);
- the hold's validity: |nose - A| at p90 over its standing `pt` rows from tS 0.25 s (5 deg or less), and the hand's
  saturation and torque on the board alone;
- the dose: on the line at t = standing, the nose 25 deg or more toward dir (`pt` nose) and 2-6 m ahead of the crest
  (`b` aoc), the nearest standing rows within +-1 step; the share of the arm's placed rides at tS 1, 2, 4 and 6 (and of
  those standing); the dose met if at least half the placed rides are on the line at tS 2; the dosed set = those;
- per script: the 8 s balance falls and other causes, O1 (balance falls at 6 m/s or more on the last standing `f` row at
  or before the fall), O2 (under 6), O3 (the first standing frame from tS 0.75 s under 6 m/s after one at 6 or more;
  paired with `hisway` on the same wave where both drop), vW at tS 3, 5 and 8;
- the time on the band (standing `b` rows with aoc 2-6 m, from the stand to the fall or 8 s) and the speed gained there
  (the sum of `f` vW's changes over consecutive standing steps both on the band);
- the fast falls (balance or lost board at 6 m/s or more) by turn phase: the mean over the last 0.5 s of the stick x dir
  (band: along > +0.035, down < -0.035, else held) or of the hand's rate command x dir (hold: along > +0.05 rad/s, down
  < -0.05, else held); the side (the body's bank on the last `o` row against the steer's sign, more than 10 deg); the shift
  at the fall; the falls in the first 2 s by cause and phase;
- agility: the nose from the wave's travel (toward dir on the placed arms, unsigned on `hisway`) at tS 0.5, 1, 1.5, 2, 3,
  and the share 25 deg or more at tS 1.5;
- Q1's call per dosed arm (Q.4).
Every reading carries amendment Q.6's caveat.
"""
import json
import math
import os
import sys

root = sys.argv[1]
SEEDS = [int(x) for x in sys.argv[2].split(',')]
SCRIPTS = ('hisway', 'hisway:band', 'hisway:hold')
ARMS = ('hisway:band', 'hisway:hold')
ARM = 45
STEP = 1 / 60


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


def load(path):
    rides = {}
    for line in open(path):
        r = json.loads(line)
        k = r['kind']
        s = r.get('script')
        if s not in SCRIPTS:
            continue
        key = (s, r['wave'])
        if k == 'summary':
            rides.setdefault(key, {})['sum'] = r
        elif k == 'pp':
            rides.setdefault(key, {})['pp'] = r
        elif k in ('f', 'o', 'b', 'pt') and 'tS' in r:
            if k == 'f' and r.get('ph') != 'standing':
                continue
            rides.setdefault(key, {}).setdefault(k, {})[round(r['tS'] * 60)] = r
    return rides


R = {}
for seed in SEEDS:
    path = os.path.join(root, os.environ.get('RUN', 'p9'), 'A0', f'big_s{seed}.jsonl')
    if not os.path.exists(path):
        continue
    for key, rd in load(path).items():
        R[(seed,) + key] = rd


def near(D, k, d=(0, 1, -1)):
    for e in d:
        if k + e in D:
            return D[k + e]
    return None


def nose_unsigned(b):
    f = b.get('bf') if b else None
    if not f:
        return None
    h = math.hypot(f[0], f[2])
    if h < 0.1:
        return None
    return math.degrees(math.acos(max(-1, min(1, (f[0] * b['dX'] + f[2] * b['dZ']) / h))))


def ride(rd, script):
    sm = rd.get('sum', {})
    if sm.get('stand') is None:
        return None
    F, B, O, PT = rd.get('f', {}), rd.get('b', {}), rd.get('o', {}), rd.get('pt', {})
    ks = sorted(F)
    if not ks:
        return None
    tf = sm.get('fellAfterStand')
    kf = round(tf * 60) if tf is not None else None
    pp = rd.get('pp') or {}
    out = {'fell': tf, 'cause': sm.get('cause'), 'script': script, 'placed': bool(pp.get('placed')), 'pp': pp}
    last = [k for k in ks if kf is None or k <= kf]
    out['vfall'] = F[last[-1]]['vW'] if (tf is not None and last) else None
    reach = next((k for k in ks if k >= ARM and F[k]['vW'] >= 6), None)
    k6 = next((k for k in ks if reach is not None and k > reach and F[k]['vW'] < 6 and (kf is None or k <= kf)), None)
    out['reached6'] = reach is not None
    out['t6'] = k6 / 60 if k6 is not None else None
    for t in (0.5, 1, 1.5, 2, 3, 4, 5, 6, 8):
        k = min(round(t * 60), 479) if t == 8 else round(t * 60)
        standing = kf is None or k <= kf
        f = near(F, k)
        out[f'v{t}'] = f['vW'] if f and standing else None
        b = near(B, k)
        p = near(PT, k)
        out[f'aoc{t}'] = b['aoc'] if (b and standing and b.get('fv')) else None
        if script == 'hisway':
            out[f'nose{t}'] = nose_unsigned(b) if (b and standing) else None
        else:
            out[f'nose{t}'] = p['nose'] if (p and standing) else None
        out[f'on{t}'] = bool(out['placed'] and standing and out[f'nose{t}'] is not None and out[f'nose{t}'] >= 25
                             and out[f'aoc{t}'] is not None and 2 <= out[f'aoc{t}'] <= 6)
    # the time on the band and the speed gained there
    kb = sorted(k for k in B if (kf is None or k <= kf) and B[k].get('fv') and 2 <= B[k]['aoc'] <= 6)
    out['band_t'] = len(kb) * STEP
    sb = set(kb)
    out['band_dv'] = sum(F[k]['vW'] - F[k - 1]['vW'] for k in kb if k - 1 in sb and k in F and k - 1 in F)
    # the hold's (and the band's) tracking of the aim
    if script in ARMS:
        errs = [abs(((p['nose'] - p['A']) + 180) % 360 - 180) for k, p in PT.items() if k >= 15 and (kf is None or k <= kf)
                and p.get('A') is not None and p.get('nose') is not None]
        out['err'] = errs
        out['sat'] = [p.get('sat', 0) for k, p in PT.items() if k >= 15 and (kf is None or k <= kf) and p.get('A') is not None]
        out['tau'] = [abs(p.get('tau') or 0) for k, p in PT.items() if k >= 15 and (kf is None or k <= kf) and p.get('A') is not None]
    # the fall's turn phase
    if tf is not None and PT and script in ARMS:
        dr = pp.get('dir') or 1
        kp = [k for k in sorted(PT) if k <= kf and k > kf - 30]
        key = 'st' if script == 'hisway:band' else 'wc'
        xs = [(PT[k].get(key) or 0) * dr for k in kp]
        m = sum(xs) / len(xs) if xs else None
        thr = 0.035 if script == 'hisway:band' else 0.05
        out['phase'] = None if m is None else ('along' if m > thr else 'down' if m < -thr else 'held')
        out['phaseMean'] = m
        lastp = PT[max(k for k in PT if k <= kf)] if any(k <= kf for k in PT) else None
        out['shiftAtFall'] = lastp.get('shift') if lastp else None
        sgn = next(((PT[k].get(key) or 0) for k in reversed(kp) if abs(PT[k].get(key) or 0) > 1e-3), None)
        ko = [k for k in sorted(O) if k <= kf] if O else []
        if ko and sgn is not None:
            bk = (O[ko[-1]].get('bank') or 0) * (1 if sgn > 0 else -1)
            out['side'] = 'inside' if bk > 10 else ('outside' if bk < -10 else 'upright')
    return out


X = {k: ride(rd, k[1]) for k, rd in R.items()}
X = {k: x for k, x in X.items() if x is not None}
BY = {s: {(k[0], k[2]): x for k, x in X.items() if k[1] == s} for s in SCRIPTS}

print(f"# 3.9q phase 9's lines on `{os.environ.get('RUN', 'p9')}` (amendment Q; `tools/p9read.py`)\n")
print(f'Seeds {",".join(map(str, SEEDS))}, Big, A0, 8 s. The start is not natural (Q.6): the board is turned onto the line in one step and '
      'the rider re-mounted plumb; in `hisway:hold` a hand that is not the rider\'s holds the board\'s yaw.\n')

print('## The placement and the hand (Q.1)\n')
for s in ARMS:
    xs = list(BY[s].values())
    pps = [x['pp'] for x in xs if x['pp']]
    print(f"- `{s}`: rides {len(xs)}; placed {sum(1 for x in xs if x['placed'])}; not placed for broken water "
          f"{sum(1 for p in pps if p.get('unbroken') == 0)} (brk {[p.get('brk') for p in pps if p.get('unbroken') == 0]}, vfr {[p.get('vfr') for p in pps if p.get('unbroken') == 0]}); "
          f"k at the stand {dist([p.get('k') for p in pps if p.get('placed')], 1)} deg; aoc before {dist([(p.get('before') or {}).get('aoc') for p in pps if p.get('placed')], 1)} m")
    errs = [e for x in xs if x['placed'] for e in x.get('err', [])]
    sats = [e for x in xs if x['placed'] for e in x.get('sat', [])]
    taus = [e for x in xs if x['placed'] for e in x.get('tau', [])]
    print(f"  - |nose - A| over the standing `pt` rows from tS 0.25: p50 {fmt(q(errs))}, p90 {fmt(q(errs, .9))} deg ({len(errs)} rows)"
          + (f"; the hand at its rate limit on {fmt(100 * sum(sats) / len(sats), 1)} % of them; its torque on the board alone p50 {fmt(q(taus), 1)}, p90 {fmt(q(taus, .9), 1)} N m; "
             f"VALID: {'yes' if q(errs, .9) is not None and q(errs, .9) <= 5 else 'NO'} (Q.1: p90 5 deg or less)" if s == 'hisway:hold' and sats else ''))
print()

print('## The dose (Q.3)\n')
print('| arm | placed | on the line at tS 1 | tS 2 | tS 4 | tS 6 | of those standing at tS 1 / 2 / 4 / 6 | dose (half at tS 2) |')
print('|---|---|---|---|---|---|---|---|')
DOSED = {}
for s in ARMS:
    P = [x for x in BY[s].values() if x['placed']]
    cells, st = [], []
    for t in (1, 2, 4, 6):
        n_on = sum(1 for x in P if x[f'on{t}'])
        n_st = sum(1 for x in P if x[f'nose{t}'] is not None)
        cells.append(f'{n_on} ({fmt(n_on / len(P) if P else None)})')
        st.append(f'{n_on}/{n_st}')
    met = bool(P) and sum(1 for x in P if x['on2']) >= len(P) / 2
    DOSED[s] = met
    print(f"| `{s}` | {len(P)} | " + ' | '.join(cells) + f" | {' / '.join(st)} | {'MET' if met else 'not met'} |")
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
    early = sum(1 for x in xs if x['fell'] is not None and x['fell'] <= 2)
    print(f"| {name} | {len(xs)} | {len(bal)} | {o1} | {o2} | {len(oth)} | {early} | {len(dropped)} / {fell_first} / {held} / {never} | {dist([x['t6'] for x in dropped])} | "
          f"{dist([x['v3'] for x in xs])} ({sum(1 for x in xs if x['v3'] is not None)}) | {dist([x['v5'] for x in xs])} ({sum(1 for x in xs if x['v5'] is not None)}) | "
          f"{dist([x['v8'] for x in xs])} ({sum(1 for x in xs if x['v8'] is not None)}) | {dist([x['band_t'] for x in xs])} | {dist([x['band_dv'] for x in xs])} |")


print('## The lines (Q.4)\n')
print('| script | rides | balance falls by 8 s | O1 at 6 m/s or more | O2 stalls | other causes | falls within 2 s | first drop under 6: dropped / fell first / stood 8 s / never at 6 | O3, s | vW at tS 3 (n) | at tS 5 | at tS 8 | time on the band, s | speed gained there, m/s |')
print('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')
H = BY['hisway']
lines('`hisway`', list(H.values()))
for s in ARMS:
    P = [x for x in BY[s].values() if x['placed']]
    lines(f'`{s}` (placed)', P)
    dz = [x for x in P if x['on2']]
    lines(f'`{s}`, on the line at tS 2', dz)
    lines(f'`hisway`, the same waves as those', [H[w] for w, x in BY[s].items() if x['placed'] and x['on2'] and w in H])
print()
for s in ARMS:
    pairs = []
    for w, x in BY[s].items():
        h = H.get(w)
        if x['placed'] and h and x['t6'] is not None and h['t6'] is not None:
            pairs.append((x['t6'] - h['t6'], x['on2']))
    print(f"- `{s}`: O3 paired (arm - his way, both drop): all placed {dist([d for d, _ in pairs])} s (n {len(pairs)}); "
          f"on the line at tS 2: {dist([d for d, o in pairs if o])} s (n {sum(1 for _, o in pairs if o)})")
print()

print('## Q1, the call (Q.4), per dosed arm\n')
for s in ARMS:
    P = [x for x in BY[s].values() if x['placed']]
    dz = [x for x in P if x['on2']]
    if not DOSED[s]:
        print(f"- `{s}`: the dose is not met ({len(dz)} of {len(P)} on the line at tS 2); no call.")
        continue
    v5 = q([x['v5'] for x in dz])
    six = sum(1 for x in dz if x['v5'] is not None and x['v5'] >= 6)
    v3 = q([x['v3'] for x in dz])
    pr = [x['t6'] - H[w]['t6'] for w, x in BY[s].items() if x['placed'] and x['on2'] and w in H and x['t6'] is not None and H[w]['t6'] is not None]
    o3 = q(pr)
    holds = v5 is not None and v5 >= 8 and six >= len(dz) / 2 and o3 is not None and o3 >= 1
    nothold = (v3 is not None and v3 < 7) or (o3 is not None and o3 <= 0.5)
    call = 'HOLDS (yes)' if holds else 'DOES NOT HOLD (no)' if nothold else 'MIXED'
    print(f"- `{s}`: dosed set {len(dz)}; p50 vW at tS 3 {fmt(v3)}, at tS 5 {fmt(v5)} (standing {sum(1 for x in dz if x['v5'] is not None)}); "
          f"at 6 m/s or more at tS 5: {six} of {len(dz)}; paired O3 {fmt(o3)} s (n {len(pr)}); the call: {call}")
print()

print('## The fast falls by turn phase, and the falls in the first 2 s (Q.4)\n')
for s in ARMS:
    P = [x for x in BY[s].values() if x['placed']]
    fast = [x for x in P if x['fell'] is not None and x['cause'] in ('balance', 'lost board') and x['vfall'] is not None and x['vfall'] >= 6]
    early = [x for x in P if x['fell'] is not None and x['fell'] <= 2]
    ph = lambda xs, p: sum(1 for x in xs if x.get('phase') == p)
    sd = lambda xs, p: sum(1 for x in xs if x.get('side') == p)
    print(f"- `{s}`: fast falls {len(fast)}: along {ph(fast, 'along')}, down {ph(fast, 'down')}, held {ph(fast, 'held')}; inside {sd(fast, 'inside')}, outside {sd(fast, 'outside')}, upright {sd(fast, 'upright')}; "
          f"at tS {dist([x['fell'] for x in fast])} s, {dist([x['vfall'] for x in fast])} m/s; the shift at the fall: "
          f"{sorted((v, sum(1 for x in fast if x.get('shiftAtFall') == v)) for v in set(x.get('shiftAtFall') for x in fast) if v is not None)}")
    print(f"  - in the first 2 s: {len(early)} ({sorted(set(x['cause'] for x in early))}); along {ph(early, 'along')}, down {ph(early, 'down')}, held {ph(early, 'held')}; "
          f"at {dist([x['fell'] for x in early])} s, {dist([x['vfall'] for x in early])} m/s")
hf = [x for x in H.values() if x['fell'] is not None and x['cause'] in ('balance', 'lost board') and x['vfall'] is not None and x['vfall'] >= 6]
print(f"- `hisway`: fast falls {len(hf)} (no steer); in the first 2 s {sum(1 for x in H.values() if x['fell'] is not None and x['fell'] <= 2)}")
print()

print('## Agility: the nose from the wave\'s travel (p50 of those standing; placed arms toward dir, `hisway` unsigned)\n')
print('| script | tS 0.5 | 1 | 1.5 | 2 | 3 | 25 deg or more at tS 1.5 |')
print('|---|---|---|---|---|---|---|')
for s in SCRIPTS:
    xs = [x for x in BY[s].values() if s == 'hisway' or x['placed']]
    cells = [f"{fmt(q([x[f'nose{t}'] for x in xs]), 1)} ({sum(1 for x in xs if x[f'nose{t}'] is not None)})" for t in (0.5, 1, 1.5, 2, 3)]
    n15 = [x['nose1.5'] for x in xs if x['nose1.5'] is not None]
    print(f"| `{s}` | " + ' | '.join(cells) + f" | {sum(1 for v in n15 if v >= 25)} of {len(n15)} |")
print()

print('## Over time (p50 of those standing): vW, m/s; m ahead of the crest\n')
print('| script | tS 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 |')
print('|---|---|---|---|---|---|---|---|---|---|')
for s in SCRIPTS:
    xs = [x for x in BY[s].values() if s == 'hisway' or x['placed']]
    cells = [f"{fmt(q([x[f'v{t}'] for x in xs]))}; {fmt(q([x[f'aoc{t}'] for x in xs]), 1)} ({sum(1 for x in xs if x[f'v{t}'] is not None)})" for t in (0.5, 1, 1.5, 2, 3, 4, 5, 6, 8)]
    print(f"| `{s}` | " + ' | '.join(cells) + ' |')
print()
