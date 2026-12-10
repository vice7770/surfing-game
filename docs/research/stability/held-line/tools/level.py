"""3.9q phase 2, the rows behind the next test (the coordinator's 14:06 note; amendment I): where the ankle command's level
at the first up turn's press comes from, and what the balance expected the lean to do. Reads only; A0's 1a rows.

usage: python3 -I level.py <runs dir> <arm dir, e.g. sl/A0> <seeds csv>

Every first up turn of `hisway:sline` and `hisway:sline1` (upturn.py's `turn_of`, the registered window), the rider's sign
(+ toward the turn). At the press (the turn's first step) and +0.1 / +0.2 / +0.3 s:
- **the chain** (`AttachedRider.predictiveBank`): the predictor's raw command `o.aRaw` (its ankle rest, before the plumb
  term and the clamps); the plumb term (ANKLE_PLUMB is 0 in today's game, so `wanted` = the raw command); the clamp's
  bounds `o.aBite` (the rail's bite on the side that rolls the deck deeper) and `o.aRoom` (the range), and `o.aSat` (1 when
  the command is at a bound); the command after the motor's lag `o.aRest`. Degrees.
- **what the balance was told** (the b row's tick read, `kLean`, `kRail`, `kSp`): the lean asked, the schedule's rail
  (capped at SCHEDULE_RAIL_CAP, 12 deg) against the rail the board is on (`o.rail`), the speed it designs at (`kSp`; the
  schedule ends at 12 m/s).
- **its estimate and its expectation**: its predicted bank now (`kP[1]`) against the bank (`o.bank`); its own loop run
  forward with this tick's asks held (`kB`, the bank 0.10 and 0.25 s ahead; the rows carry nothing further ahead) against
  the bank the body reached then.
Per turn, then p50 (p25-p75) over the falls and the holds, by 1 m/s bin of the speed through the water at the press.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import upturn as U  # noqa: E402

DEG = 180 / math.pi
root, arm, seeds = sys.argv[1], sys.argv[2], [int(s) for s in sys.argv[3].split(',')]
OFFS = (0, 6, 12, 18)


def b_rows(path, script):
    out = {}
    for line in open(path):
        if not line.startswith('{"kind":"b"') or f'"script":"{script}"' not in line or '"kSp"' not in line:
            continue
        d = json.loads(line)
        out[(d['wave'], round(d['tS'] * 60))] = d
    return out


turns = []
for seed in seeds:
    path = os.path.join(root, *arm.split('/'), f'big_s{seed}.jsonl')
    for script in ('hisway:sline', 'hisway:sline1'):
        B = b_rows(path, script)
        for wave, rd in sorted(U.rides_of(path, script).items()):
            t = U.turn_of(rd, -1, 0.2)
            if t is None:
                continue
            O, F = rd.get('o', {}), rd.get('f', {})
            k0, sg = t['k0'], t['sg']
            row = {'falls': t['falls'], 'v0': t['mech']['v0'], 'key': (script, seed, wave)}
            for off in OFFS:
                k = k0 + off
                o, b = O.get(k), B.get((wave, k))
                if o is None or b is None:
                    continue
                bank = sg * o['bank']
                d = {
                    'raw': sg * o['aRaw'] * DEG, 'rest': sg * o['aRest'] * DEG, 'sat': o['aSat'],
                    'bite': o['aBite'] * DEG, 'room': o['aRoom'] * DEG,
                    'ask': sg * b['kLean'], 'kRail': b['kRail'], 'rail': sg * o['rail'], 'kSp': b['kSp'],
                    'pBank': sg * b['kP'][1], 'bank': bank, 'err': sg * b['kLean'] - sg * b['kP'][1],
                }
                for ahead, idx in ((6, 0), (15, 3)):
                    o2 = O.get(k + ahead)
                    if o2 is not None:
                        exp = sg * b['kB'][idx] - sg * b['kP'][1]
                        got = sg * o2['bank'] - bank
                        d[f'exp{ahead}'], d[f'got{ahead}'] = exp, got
                row[off] = d
            turns.append(row)


def cell(ts, off, m, n=1):
    v = [t[off][m] for t in ts if off in t and t[off].get(m) is not None]
    if not v:
        return '-'
    return f'{U.q(v, .5):.{n}f} ({U.q(v, .25):.{n}f}..{U.q(v, .75):.{n}f})'


falls = [t for t in turns if t['falls']]
holds = [t for t in turns if not t['falls']]
print(f'{arm}, seeds {seeds}: {len(turns)} first up turns, {len(falls)} fall (the registered window)\n')
for off in OFFS:
    print(f'#### at the press + {off / 60:.1f} s: falls / holds, p50 (p25..p75), deg unless named\n')
    print('| | falls | holds |')
    print('| --- | --- | --- |')
    for m, name, n in (('raw', 'the raw command (= wanted; plumb 0)', 1), ('rest', 'the command after the lag (aRest)', 1),
                       ('bite', 'the clamp: the bite', 1), ('room', 'the clamp: the range', 1),
                       ('ask', 'the lean asked (kLean)', 1), ('pBank', 'its predicted bank now', 1), ('bank', 'the bank', 1),
                       ('err', 'ask - predicted bank', 1), ('kRail', "the schedule's rail", 1), ('rail', 'the rail', 1),
                       ('kSp', 'the speed it designs at, m/s', 2),
                       ('exp6', 'its expected rise of the bank in 0.10 s', 2), ('got6', 'the rise reached in 0.10 s', 2),
                       ('exp15', 'its expected rise in 0.25 s', 2), ('got15', 'the rise reached in 0.25 s', 2)):
        print(f'| {name} | {cell(falls, off, m, n)} | {cell(holds, off, m, n)} |')
    sat_f = sum(1 for t in falls if off in t and t[off]['sat'])
    sat_h = sum(1 for t in holds if off in t and t[off]['sat'])
    print(f'| at a bound (aSat) | {sat_f} of {sum(1 for t in falls if off in t)} | {sat_h} of {sum(1 for t in holds if off in t)} |\n')

print('#### by 1 m/s bin of the speed through the water at the press: n, falls; raw at the press and +0.2 s; expected / reached rise in 0.25 s from the press and from +0.2 s (p50)\n')
bins = {}
for t in turns:
    if t['v0'] is not None:
        bins.setdefault(int(t['v0']), []).append(t)
for bn in sorted(bins):
    for e, sel in (('falls', [t for t in bins[bn] if t['falls']]), ('holds', [t for t in bins[bn] if not t['falls']])):
        if not sel:
            continue
        m = lambda off, k: (lambda v: '-' if not v else f'{U.q(v, .5):.1f}')([t[off][k] for t in sel if off in t and t[off].get(k) is not None])
        print(f"- {bn}-{bn + 1} m/s, {e} {len(sel)}: raw {m(0, 'raw')} / {m(12, 'raw')}; ask - predicted bank {m(0, 'err')} / {m(12, 'err')}; "
              f"0.25 s from the press: expected {m(0, 'exp15')}, reached {m(0, 'got15')}; from +0.2 s: expected {m(12, 'exp15')}, reached {m(12, 'got15')}")
