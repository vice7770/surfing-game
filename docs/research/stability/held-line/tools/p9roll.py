"""3.9q phase 9, added after seeds 1-4 were read (not registered): where the placed rides' early falls come from.

usage: python3 -I p9roll.py <runs dir> <p9 seeds, e.g. 1,2,3,4>      reads <runs>/p8/A0 (seeds 1-8) and <runs>/p9/A0

Phase 8 put the placed falls on the controller's full-lock turns. Phase 9's gentle stick (at most 0.35) and the probe's
hold (stick 0) fall as early. This reads, on the standing `o` rows (the rider's own side axis) from tS 0.1 s to the fall
or tS 2:
- the water's cross-slope under the board, roll - rail (the surface's own roll about the rider's side axis), the board's
  roll in the world and its rail against the water, as |p50| per ride and their range (max - min) per ride;
- the falls by 2 s by the keep-pace heading k at the placement (the larger k, the more the line crosses the face) and by
  the cross-slope at tS 0.25;
- the bank's direction at the fall against the cross-slope: toward the low side (the beach side of the face) or the
  high side;
- the ankle's rest command at its bound (`aSat`, 3.6j's read) and the board's roll moments from the water's pressure and
  from the rider (`rPress`, `rRider`, N m), on the same rows;
- the fall times by k, to tell the placement's own jolt (early) from the line (later).
"""
import json
import math
import os
import sys

root = sys.argv[1]
P9 = [int(x) for x in sys.argv[2].split(',')]


def q(xs, p=0.5):
    xs = sorted(x for x in xs if x is not None)
    if not xs:
        return None
    k = (len(xs) - 1) * p
    lo, hi = int(math.floor(k)), int(math.ceil(k))
    return xs[lo] + (xs[hi] - xs[lo]) * (k - lo)


def fmt(x, n=1):
    return '-' if x is None else f'{x:.{n}f}'


def load(run, seed, scripts):
    rides = {}
    for line in open(os.path.join(root, run, 'A0', f'big_s{seed}.jsonl')):
        if not (line.startswith('{"kind":"o"') or line.startswith('{"kind":"pp"') or line.startswith('{"kind":"summary"')
                or line.startswith('{"kind":"f"')):
            continue
        r = json.loads(line)
        if r.get('script') not in scripts:
            continue
        rd = rides.setdefault((run, r['script'], seed, r['wave']), {'o': {}, 'f': {}})
        if r['kind'] in ('o', 'f') and 'tS' in r:
            rd[r['kind']][round(r['tS'] * 60)] = r
        elif r['kind'] == 'pp':
            rd['pp'] = r
        else:
            rd['sum'] = r
    return rides


R = {}
for s in range(1, 9):
    R.update(load('p8', s, ('hisway', 'hisway:place')))
for s in P9:
    R.update(load('p9', s, ('hisway:band', 'hisway:hold')))

rows = []
for key, rd in R.items():
    sm = rd.get('sum') or {}
    if sm.get('stand') is None:
        continue
    placed = bool((rd.get('pp') or {}).get('placed'))
    if key[1] != 'hisway' and not placed:
        continue
    tf = sm.get('fellAfterStand')
    kend = min(120, round(tf * 60)) if tf is not None else 120
    O = rd['o']
    ks = [k for k in sorted(O) if 6 <= k <= kend]
    if not ks:
        continue
    slope = [O[k]['roll'] - O[k]['rail'] for k in ks]
    roll = [O[k]['roll'] for k in ks]
    rail = [O[k]['rail'] for k in ks]
    k15 = min(ks, key=lambda k: abs(k - 15))
    sl15 = O[k15]['roll'] - O[k15]['rail']
    lastk = ks[-1]
    bank = O[lastk].get('bank') or 0
    # the surface's up tilted toward +side means the face falls away toward +side (the low side); the body's bank and the
    # board's roll share the sign convention (a body leaning toward +side tilts its up toward +side), so a bank of the
    # same sign as the cross-slope leans toward the low side
    low = None
    if tf is not None and tf <= 2 and abs(sl15) > 3 and abs(bank) > 10:
        low = bank * sl15 > 0
    sat = [1 if O[k].get('aSat') else 0 for k in ks]
    rows.append({
        'sat': sum(sat) / len(sat), 'press': q([abs(O[k].get('rPress') or 0) for k in ks]), 'rider': q([abs(O[k].get('rRider') or 0) for k in ks]),
        'tf': tf,
        'arm': f'{key[0]} {key[1]}', 'k': (rd.get('pp') or {}).get('k'), 'fell2': tf is not None and tf <= 2,
        'cause': sm.get('cause'), 'slope': abs(q(slope)), 'sl15': abs(sl15), 'roll': abs(q(roll)), 'rail': abs(q(rail)),
        'railR': max(rail) - min(rail), 'rollR': max(roll) - min(roll), 'low': low, 'bank': bank, 'slsign': sl15,
    })

print('# 3.9q phase 9: the placed rides\' early falls against the water\'s cross-slope (`tools/p9roll.py`, not registered)\n')
print(f'p8 seeds 1-8 (`hisway`, `hisway:place`), p9 seeds {",".join(map(str, P9))} (`hisway:band`, `hisway:hold`); standing `o` rows from tS 0.1 s '
      'to the fall or tS 2; degrees, about the rider\'s own side axis. The start is not natural (Q.6).\n')
print('| arm | rides | falls by 2 s | cross-slope roll - rail, p50 per ride | board roll in the world | rail against the water | rail range per ride | roll range per ride | the ankle at its bound, share of rows per ride | the pressure\'s roll moment, N m | the rider\'s |')
print('|---|---|---|---|---|---|---|---|---|---|---|')
for arm in ('p8 hisway', 'p8 hisway:place', 'p9 hisway:band', 'p9 hisway:hold'):
    xs = [x for x in rows if x['arm'] == arm]
    d = lambda f: f"{fmt(q([x[f] for x in xs]))} ({fmt(q([x[f] for x in xs], .25))}-{fmt(q([x[f] for x in xs], .75))})"
    print(f"| `{arm}` | {len(xs)} | {sum(1 for x in xs if x['fell2'])} | {d('slope')} | {d('roll')} | {d('rail')} | {d('railR')} | {d('rollR')} | {d('sat')} | {d('press')} | {d('rider')} |")
print()
print('## The placed rides (all three placed arms together): falls by 2 s by k at the placement and by the cross-slope at tS 0.25\n')
PL = [x for x in rows if x['arm'] != 'p8 hisway']
print('| k at the placement, deg | rides | falls by 2 s | share | their fall times, s (p25, p50, p75) |')
print('|---|---|---|---|---|')
for lo, hi in ((0, 15), (15, 25), (25, 35), (35, 45), (45, 90)):
    xs = [x for x in PL if x['k'] is not None and lo <= x['k'] < hi]
    n = sum(1 for x in xs if x['fell2'])
    ft = [x['tf'] for x in xs if x['fell2']]
    print(f"| {lo}-{hi} | {len(xs)} | {n} | {fmt(n / len(xs), 2) if xs else '-'} | {fmt(q(ft, .25), 2)}, {fmt(q(ft), 2)}, {fmt(q(ft, .75), 2)} |")
print()
print('| cross-slope at tS 0.25, deg | rides | falls by 2 s | share |')
print('|---|---|---|---|')
for lo, hi in ((0, 5), (5, 10), (10, 15), (15, 90)):
    xs = [x for x in PL if lo <= x['sl15'] < hi]
    n = sum(1 for x in xs if x['fell2'])
    print(f"| {lo}-{hi} | {len(xs)} | {n} | {fmt(n / len(xs), 2) if xs else '-'} |")
print()
for arm in ('p8 hisway:place', 'p9 hisway:band', 'p9 hisway:hold'):
    xs = [x for x in rows if x['arm'] == arm and x['low'] is not None]
    print(f"- `{arm}`: falls by 2 s with the bank over 10 deg and the cross-slope over 3 deg: {len(xs)}; banked toward the low side "
          f"{sum(1 for x in xs if x['low'])}, toward the high side {sum(1 for x in xs if not x['low'])}")
