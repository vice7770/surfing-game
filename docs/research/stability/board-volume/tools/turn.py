"""3.9m: the standing cost's turn check (BRIEF §5 step 7), the arm against the base on one bench, seeds 1-3.

usage: [MATCH=wave] python3 -I turn.py <base dir> <arm dir>   (each with big_s1..3.jsonl and the report's labels, rides.jsonl)

MATCH=wave pairs rides by seed, wave and script where both stood, whatever their standSea: for an arm that changes the catch
itself (a different board), so no ride stands at the same sea time. The stands' time difference is printed.

3.9l's g0chk.py (the coordinator's reader), widened from seed 1's Compress to every stance and seeds 1-3, on rides that
stood at the same standSea in both (3.9j's matching, §7):
- **H(+0.3), H(+0.5), H(+0.75):** the board's heading change (o.hdg) from the stick (tS 1.0, tick 60) toward the first steer
  (+1 for ':left' and ':rev', -1 for ':right' and ':revR'), arm - base, counted only when f.ph is 'standing' on every frame
  from the stick to the sample in BOTH (g0chk's rule). Median (arm > base / n), and each side's own median.
- **Wrong-way minimum** through +0.5 s: min over the frames of that heading change, arm - base.
- **Speed over the ground** (f.vG) at +1 s and +2 s (tS 2.0, 3.0), paired where both stand on that frame.
- **Falls**, from the labels: balance falls in each (all rides), and CLAUDE.md's rules on the matched rides: a ride that
  lasted its hold now falls; a balance fall 0.25 s or more sooner; the lowest reserve down by more than 0.10.
"""
import collections
import json
import os
import statistics as st
import sys

BY_WAVE = os.environ.get('MATCH') == 'wave'

base_dir, arm_dir = sys.argv[1], sys.argv[2]


def side(script):
    if script.endswith(':left') or script.endswith(':rev'):
        return 1
    if script.endswith(':right') or script.endswith(':revR'):
        return -1
    return 0


def load(d):
    O = collections.defaultdict(dict)
    F = collections.defaultdict(dict)
    sea = {}
    for s in (1, 2, 3):
        p = f'{d}/big_s{s}.jsonl'
        if not os.path.exists(p):
            continue
        for line in open(p):
            if '"kind":"o"' not in line and '"kind":"f"' not in line and '"kind":"summary"' not in line:
                continue
            r = json.loads(line)
            if r['kind'] == 'summary':
                sea[(s, r['wave'], r['script'])] = r.get('standSea')
                continue
            if 'tS' not in r or 'wave' not in r:
                continue
            k = (s, r['wave'], r['script'])
            (O if r['kind'] == 'o' else F)[k][round(r['tS'] * 60)] = r
    rides = {}
    for line in open(f'{d}/rides.jsonl'):
        r = json.loads(line)
        if r.get('group') == 'big':
            rides[(r['seed'], r['wave'], r['script'])] = r
    return O, F, sea, rides


def wrap(a):
    while a > 180:
        a -= 360
    while a < -180:
        a += 360
    return a


def turn(arm, k, last):
    O, F = arm[0], arm[1]
    if any((F[k].get(i) or {}).get('ph') != 'standing' for i in range(60, last + 1)):
        return None
    h0 = (O[k].get(60) or {}).get('hdg')
    if h0 is None:
        return None
    out = [side(k[2]) * wrap(O[k][i]['hdg'] - h0) if O[k].get(i) else None for i in range(60, last + 1)]
    return None if None in out else out


B, A = load(base_dir), load(arm_dir)
matched = [k for k in B[2] if B[2][k] is not None and (A[2].get(k) is not None if BY_WAVE else A[2].get(k) == B[2][k])]
if BY_WAVE:
    dd = sorted(A[2][k] - B[2][k] for k in matched)
    print(f'MATCH=wave: the arm stands later than the base by median {st.median(dd):+.2f} s (q25 {dd[len(dd) // 4]:+.2f}, q75 {dd[3 * len(dd) // 4]:+.2f}, n {len(dd)})' if dd else 'MATCH=wave: none')
print(f'{arm_dir.split("/runs/")[-1]} against {base_dir.split("/runs/")[-1]}: stood base {sum(v is not None for v in B[2].values())}, '
      f'arm {sum(v is not None for v in A[2].values())}, matched ({"same seed, wave and script, both stood" if BY_WAVE else "same standSea"}) {len(matched)}')
stances = ['none', 'compress', 'crouch', 'snap', 'all']
for stance in stances:
    keys = [k for k in matched if side(k[2]) != 0 and (stance == 'all' or k[2].split(':')[0] == stance)]
    cells = []
    for name, dt in (('H+0.3', 18), ('H+0.5', 30), ('H+0.75', 45)):
        d, a_, b_ = [], [], []
        for k in keys:
            a, b = turn(A, k, 60 + dt), turn(B, k, 60 + dt)
            if a and b:
                d.append(a[-1] - b[-1]); a_.append(a[-1]); b_.append(b[-1])
        cells.append(f'{name} {st.median(d):+.1f} ({sum(x > 0 for x in d)}/{len(d)}; base {st.median(b_):.1f}, arm {st.median(a_):.1f})' if d else f'{name} -')
    d = []
    for k in keys:
        a, b = turn(A, k, 90), turn(B, k, 90)
        if a and b:
            d.append(min(a) - min(b))
    cells.append(f'wrong-way min {st.median(d):+.2f} (n {len(d)})' if d else 'wrong-way min -')
    for name, i in (('vG+1', 120), ('vG+2', 180)):
        d = []
        for k in keys:
            fa, fb = A[1][k].get(i), B[1][k].get(i)
            if fa and fb and fa.get('ph') == 'standing' and fb.get('ph') == 'standing':
                d.append(fa['vG'] - fb['vG'])
        cells.append(f'{name} {st.median(d):+.2f} m/s (n {len(d)})' if d else f'{name} -')
    print(f'  {stance}: ' + '; '.join(cells))
# Falls and CLAUDE.md's rules.
br, ar = B[3], A[3]
print(f'  balance falls: base {sum(r.get("cause") == "balance" for r in br.values())} of {sum(bool(r.get("stood")) for r in br.values())} stood, '
      f'arm {sum(r.get("cause") == "balance" for r in ar.values())} of {sum(bool(r.get("stood")) for r in ar.values())} stood')
reg = []
for k in matched:
    b, a = br.get(k), ar.get(k)
    if not b or not a:
        continue
    tag = f's{k[0]} w{k[1]} {k[2]}'
    if not b.get('fell') and a.get('fell'):
        reg.append(f'{tag}: lasted, now falls ({a.get("cause")} at {a.get("fellAt")})')
    if b.get('cause') == 'balance' and a.get('cause') == 'balance' and a['fellAt'] <= b['fellAt'] - 0.25:
        reg.append(f'{tag}: balance fall {b["fellAt"] - a["fellAt"]:.2f} s sooner ({b["fellAt"]} -> {a["fellAt"]})')
    if b.get('lowest') is not None and a.get('lowest') is not None and a['lowest'] < b['lowest'] - 0.10:
        reg.append(f'{tag}: lowest reserve {b["lowest"]:.3f} -> {a["lowest"]:.3f}')
gain = [f's{k[0]} w{k[1]} {k[2]}' for k in matched if br.get(k) and ar.get(k) and br[k].get('fell') and not ar[k].get('fell')]
print(f'  CLAUDE.md regressions on matched rides: {len(reg)}')
for x in reg:
    print('    ' + x)
print(f'  lasting rides gained: {len(gain)}' + (': ' + ', '.join(gain) if gain else ''))
if BY_WAVE:
    only_b = sorted(k for k in B[2] if B[2][k] is not None and A[2].get(k) is None)
    only_a = sorted(k for k in A[2] if A[2][k] is not None and B[2].get(k) is None)
    print(f'  rides only the arm stood: {len(only_a)}' + (': ' + ', '.join(f's{k[0]} w{k[1]} {k[2]}' for k in only_a[:30]) if only_a else ''))
else:
    only_b = sorted(k for k in B[2] if B[2][k] is not None and A[2].get(k) != B[2][k])
print(f'  rides the base stood that the arm did not stand' + (' at all' if BY_WAVE else ' at the same sea time') + f': {len(only_b)}' + (': ' + ', '.join(f's{k[0]} w{k[1]} {k[2]}' for k in only_b[:20]) if only_b else ''))
