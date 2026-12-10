"""3.9q phase 8 (c), the coordinator's phase 8 order after Q1 was withdrawn: the first second's delay at full lock, split. Read only: no run,
no game process.

usage: python3 -I turnsplit.py <runs dir>      files <runs dir>/p5/{sl,hw}/A0/big_s<seed>.jsonl

The rides: A0's full-lock steers from his catch, Compress throughout (depth 0.30):
- `hisway:sline` (the held line's controller from tS 0.5 s: full lock toward the open side on every ride, then the up
  turn's stick, the same side) and `hisway:sline1` (from tS 1.0 s), 1a, Big seeds 1-5;
- his way's steers, hw, seeds 1-3: `hisway:left|right` and `hisway:rev|revR` (the stick +-1 from tS 1.0 to 2.0 s).

Per ride, from the `o` rows (every standing frame, the rider's signs) and the `b` rows (the face share `ff`):
- t0: the first standing frame whose stick's lean (`want`) is at full lock (|want| >= 49 deg); sigma its sign;
- the heading toward the side: the board's own heading (`hdg`, world) from its value at t0, signed so that the S-lines'
  heading toward their open side (the `s` row's `pH`) grows with it (kappa, read from the rows: printed);
- t15: the first frame from t0 with that heading 15 deg or more, while the stick stays at full lock (else "not under the
  stick": the heading at the release or the fall is given);
- B15, R15: the body's bank and the board's rail on the water toward the side at t15 (sigma x `bank`, sigma x `rail`);
- the three parts, by each signal's half-rise (the stages overlap in time, so each part is the lag of one signal's
  half-way mark behind the one before it); they add to t15 - t0 exactly:
  1. the stick to the ask: t0 to the lean asked (sigma x `ask`) at half its full 50 deg (the ask's ramp, the game's
     LEAN_IN_RATE, 1.4 rad/s; 0 for an instant ask);
  2. the ask to the body's bank: from there to the bank at half of B15 (the balance's lean);
  3. the bank to the heading: from there to t15 (the rail and the water's turn, with the rest of the lean). Within it,
     3a from the bank's half-way mark to the rail's (the rail at half of R15) and 3b from there to t15, when ordered.
  The first decomposition tried (each part to the level B15 itself) gave part 3 as 0 on every ride, since the bank is
  still rising at t15; it is not used.
- the heading's wrong-way swing: its least value from t0 to t15, and the last time it is at or below 0 before t15;
- at each mark, the speed through the water (`vS`) and the share of the face (`ff`, the `b` row);
- over 3b, the board's yaw rate toward the side per degree of rail (deg/s per deg), against 3.6k's 1.30-1.39 at
  7 m/s with the rail held.
"""
import json
import math
import os
import sys

root = sys.argv[1]
BENCH = {'1a': ('sl', (1, 2, 3, 4, 5), ('hisway:sline', 'hisway:sline1')),
         'hw': ('hw', (1, 2, 3), ('hisway:left', 'hisway:right', 'hisway:rev', 'hisway:revR'))}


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


def load(path, scripts):
    rides = {}
    for line in open(path):
        if not (line.startswith('{"kind":"o"') or line.startswith('{"kind":"b"') or line.startswith('{"kind":"s"')
                or line.startswith('{"kind":"summary"')):
            continue
        r = json.loads(line)
        s = r.get('script')
        if s not in scripts:
            continue
        key = (s, r['wave'])
        if r['kind'] == 'summary':
            rides.setdefault(key, {})['sum'] = r
        else:
            rides.setdefault(key, {}).setdefault(r['kind'], {})[round(r['tS'] * 60)] = r
    return rides


R = {}
for bench, (folder, seeds, scripts) in BENCH.items():
    for seed in seeds:
        for key, rd in load(os.path.join(root, 'p5', folder, 'A0', f'big_s{seed}.jsonl'), scripts).items():
            if rd.get('o'):
                R[(bench, seed) + key] = rd

# kappa: the world heading's sign against the S-lines' own heading toward the side (pH), over tS 0.5-2.5
agree = disagree = 0
for k, rd in R.items():
    if k[0] != '1a':
        continue
    O, S = rd['o'], rd.get('s', {})
    for kk in range(45, 150, 15):
        if kk in O and kk + 15 in O and kk in S and kk + 15 in S and S[kk]['pH'] is not None and S[kk + 15]['pH'] is not None:
            dh = wrap(O[kk + 15]['hdg'] - O[kk]['hdg'])
            dp = S[kk + 15]['pH'] - S[kk]['pH']
            want = O[kk]['want']
            if abs(dp) > 2 and abs(want) > 1:
                s = math.copysign(1, want) * dh * dp
                agree += s > 0
                disagree += s < 0
KAPPA = 1 if agree >= disagree else -1


def read(rd):
    O, B = rd['o'], rd.get('b', {})
    ks = sorted(O)
    k0 = next((k for k in ks if abs(O[k].get('want') or 0) >= 49), None)
    if k0 is None:
        return None
    sg = math.copysign(1, O[k0]['want'])
    h0 = O[k0]['hdg']

    def head(k):
        return KAPPA * sg * wrap(O[k]['hdg'] - h0)

    def ff(k):
        for d in (0, 1, -1, 2, -2):
            b = B.get(k + d)
            if b and b.get('fv'):
                return b['ff']
        return None

    out = {'k0': k0, 'v0': O[k0]['vS'], 'ff0': ff(k0), 'sg': sg}
    k15 = None
    kend = k0
    for k in ks:
        if k < k0:
            continue
        if abs(O[k].get('want') or 0) < 49 or math.copysign(1, O[k]['want']) != sg:
            break
        kend = k
        if head(k) >= 15:
            k15 = k
            break
    out['k15'] = k15
    out['hend'] = head(kend)
    out['tend'] = (kend - k0) / 60
    out['bank_end'] = sg * O[kend]['bank']
    out['rail_end'] = sg * O[kend]['rail']
    out['ask_end'] = sg * O[kend]['ask']
    for t in (0.25, 0.5, 0.75, 1.0):
        kt = k0 + round(t * 60)
        if kt in O and kt <= kend:
            out[f'b{t}'] = sg * O[kt]['bank']
            out[f'r{t}'] = sg * O[kt]['rail']
            out[f'h{t}'] = head(kt)
            out[f'a{t}'] = sg * O[kt]['ask']
    if k15 is None:
        return out
    B15, R15 = sg * O[k15]['bank'], sg * O[k15]['rail']
    span = [k for k in ks if k0 <= k <= k15]
    ka = next((k for k in span if sg * O[k]['ask'] >= 25), None)
    kb = next((k for k in span if sg * O[k]['bank'] >= B15 / 2), None)
    kr = next((k for k in span if sg * O[k]['rail'] >= R15 / 2), None)
    if ka is None or kb is None or B15 <= 0:
        return out
    if kb < ka:
        out['bankFirst'] = True
    hmin = min(head(k) for k in span)
    kz = max((k for k in span if head(k) <= 0), default=k0)
    out.update({'B15': B15, 'R15': R15, 'ka': ka, 'kb': kb, 'kr': kr, 'hmin': hmin, 'tz': (kz - k0) / 60,
                'p1': (ka - k0) / 60, 'p2': (kb - ka) / 60, 'p3': (k15 - kb) / 60, 'tot': (k15 - k0) / 60,
                'va': O[ka]['vS'], 'vb': O[kb]['vS'], 'v15': O[k15]['vS'], 'ffa': ff(ka), 'ffb': ff(kb), 'ff15': ff(k15)})
    if kr is not None and kb <= kr <= k15:
        out['p3a'] = (kr - kb) / 60
        out['p3b'] = (k15 - kr) / 60
    # the turn per degree of rail over 3b (from the rail's half-way mark to t15)
    rates, rails = [], []
    for k in range(kr if kr is not None else kb, k15):
        if k in O and k + 1 in O:
            rates.append(KAPPA * sg * wrap(O[k + 1]['hdg'] - O[k]['hdg']) * 60)
            rails.append(sg * O[k]['rail'])
    if rates:
        mr = sum(rails) / len(rails)
        out['yaw3'] = sum(rates) / len(rates)
        out['rail3'] = mr
        out['perRail'] = out['yaw3'] / mr if mr > 1 else None
    return out


X = {k: read(rd) for k, rd in R.items()}
X = {k: x for k, x in X.items() if x is not None}

print('# 3.9q phase 8 (c): the first second at full lock, split (read only; `tools/turnsplit.py`)\n')
print(f'kappa (the world heading against the S-lines\' pH): {KAPPA:+d} ({agree} frames agree, {disagree} disagree)\n')

print('## The rides\n')
for bench in BENCH:
    for sc in BENCH[bench][2]:
        xs = [x for k, x in X.items() if k[0] == bench and k[2] == sc]
        reach = [x for x in xs if x.get('p1') is not None]
        print(f"- {bench} {sc}: {len(xs)} rides at full lock; the heading reaches 15 deg under the stick on {len(reach)}; "
              f"t0 at tS {dist([x['k0'] / 60 for x in xs])}; the rest: the heading at the release or the fall {dist([x['hend'] for x in xs if x.get('p1') is None], 1)} deg, "
              f"after {dist([x['tend'] for x in xs if x.get('p1') is None])} s")
print()

print('## The chain at fixed times after full lock (every ride still at full lock then; deg toward the side, p50)\n')
print('| bench, script | +s | rides | ask | body bank | rail | heading |')
print('| --- | --- | --- | --- | --- | --- | --- |')
for bench in BENCH:
    for sc in BENCH[bench][2]:
        xs = [x for k, x in X.items() if k[0] == bench and k[2] == sc]
        for t in (0.25, 0.5, 0.75, 1.0):
            ys = [x for x in xs if f'b{t}' in x]
            if ys:
                print(f"| {bench} {sc} | {t} | {len(ys)} | {fmt(q([y[f'a{t}'] for y in ys]), 1)} | {fmt(q([y[f'b{t}'] for y in ys]), 1)} | "
                      f"{fmt(q([y[f'r{t}'] for y in ys]), 1)} | {fmt(q([y[f'h{t}'] for y in ys]), 1)} |")
print()

print('## The split to a heading of 15 deg, by half-rise (rides that reach it under the stick; s, p50 (p25-p75))\n')
print('| group | rides | t0 to 15 deg, s | 1 stick to ask | 2 ask to bank | 3 bank to heading | shares 1 / 2 / 3 (of the summed time) | B15 bank, deg | R15 rail, deg | 3a the bank half-way to the rail half-way / 3b the rail half-way to 15 deg (n) | the wrong-way swing: least heading, deg; back to 0 at +s | speed at t0 / ask / bank / 15 deg, m/s | face share at t0 / ask / bank / 15 deg | yaw rate in 3b, deg/s; per degree of rail |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')


def row(name, xs):
    xs = [x for x in xs if x.get('p1') is not None]
    if not xs:
        print(f'| {name} | 0 | - | - | - | - | - | - | - | - | - | - | - | - |')
        return
    s1, s2, s3 = (sum(x[p] for x in xs) for p in ('p1', 'p2', 'p3'))
    tot = s1 + s2 + s3
    split = [x for x in xs if 'p3a' in x]
    print(f"| {name} | {len(xs)} | {dist([x['tot'] for x in xs])} | {dist([x['p1'] for x in xs])} | {dist([x['p2'] for x in xs])} | {dist([x['p3'] for x in xs])} | "
          f"{s1 / tot:.2f} / {s2 / tot:.2f} / {s3 / tot:.2f} | {dist([x['B15'] for x in xs], 1)} | {dist([x['R15'] for x in xs], 1)} | "
          f"{fmt(q([x['p3a'] for x in split]))} / {fmt(q([x['p3b'] for x in split]))} ({len(split)}) | {fmt(q([x['hmin'] for x in xs]), 1)}; {fmt(q([x['tz'] for x in xs]))} | "
          f"{fmt(q([x['v0'] for x in xs]))} / {fmt(q([x['va'] for x in xs]))} / {fmt(q([x['vb'] for x in xs]))} / {fmt(q([x['v15'] for x in xs]))} | "
          f"{fmt(q([x['ff0'] for x in xs]))} / {fmt(q([x['ffa'] for x in xs]))} / {fmt(q([x['ffb'] for x in xs]))} / {fmt(q([x['ff15'] for x in xs]))} | "
          f"{fmt(q([x.get('yaw3') for x in xs]), 1)}; {fmt(q([x.get('perRail') for x in xs]))} |")


for bench in BENCH:
    for sc in BENCH[bench][2]:
        xs = [x for k, x in X.items() if k[0] == bench and k[2] == sc]
        row(f'{bench} {sc}, all seeds', xs)
        for seed in BENCH[bench][1]:
            row(f'{bench} {sc}, seed {seed}', [x for k, x in X.items() if k[0] == bench and k[2] == sc and k[1] == seed])
row('every ride', list(X.values()))
print()
bf = sum(1 for x in X.values() if x.get('bankFirst'))
print(f'- rides whose bank reached half of B15 before the ask reached 25 deg (part 2 negative): {bf}')
