"""3.9q phase 2, a reader on A0's 1a rows (the next test's question): does the balance's own forward run under-read the lean
more where the board's rail is past the schedule's 12-degree cap (SCHEDULE_RAIL_CAP), at the same speed? Read only.

usage: python3 -I aheadrail.py <runs dir> <arm dir, e.g. sl/A0> <seeds csv>

Every first up turn of `hisway:sline` and `hisway:sline1` (upturn.py's `turn_of`), every control tick from the press to 0.25 s
before its last standing step, the rider's sign (+ toward the turn): the forward run's expected rise of the bank over
0.25 s (`kB[3]` - `kP[1]`, the b row's tick read) against the rise reached (`o.bank` 15 ticks on - now); the miss =
reached - expected (+: the lean came in further than the balance expected). Binned by the speed it designs at (`kSp`)
and by the rail now (`o.rail`), and by the lean now; per bin the samples, the turns, and the p50 (p25..p75) miss.
Samples within a turn are not independent: the turn count is the sample to read.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import upturn as U  # noqa: E402

root, arm, seeds = sys.argv[1], sys.argv[2], [int(s) for s in sys.argv[3].split(',')]
S = []
for seed in seeds:
    path = os.path.join(root, *arm.split('/'), f'big_s{seed}.jsonl')
    for script in ('hisway:sline', 'hisway:sline1'):
        B = {}
        for line in open(path):
            if line.startswith('{"kind":"b"') and f'"script":"{script}"' in line and '"kSp"' in line:
                d = json.loads(line)
                B[(d['wave'], round(d['tS'] * 60))] = d
        for wave, rd in sorted(U.rides_of(path, script).items()):
            t = U.turn_of(rd, -1, 0.2)
            if t is None:
                continue
            O, k0, sg = rd.get('o', {}), t['k0'], t['sg']
            last = max(k for k in O if k >= k0) if any(k >= k0 for k in O) else k0
            for k in range(k0, last - 14):
                o, o2, b = O.get(k), O.get(k + 15), B.get((wave, k))
                if o is None or o2 is None or b is None:
                    continue
                exp = sg * b['kB'][3] - sg * b['kP'][1]
                got = sg * o2['bank'] - sg * o['bank']
                S.append({'v': b['kSp'], 'rail': sg * o['rail'], 'lean': sg * o['bank'], 'miss': got - exp,
                          'turn': (script, seed, wave), 'falls': t['falls']})


def show(title, key, edges, sel=lambda s: True):
    print(f'\n#### {title}\n')
    print('| bin | samples | turns | miss p50 (p25..p75), deg | of which in falling turns: samples, miss p50 |')
    print('| --- | --- | --- | --- | --- |')
    for lo, hi in zip(edges, edges[1:]):
        b = [s for s in S if sel(s) and lo <= key(s) < hi]
        if not b:
            continue
        m = [s['miss'] for s in b]
        f = [s['miss'] for s in b if s['falls']]
        fs = f'{len(f)}, {U.q(f, .5):+.1f}' if f else '0'
        print(f'| {lo}-{hi} | {len(b)} | {len({s["turn"] for s in b})} | {U.q(m, .5):+.1f} ({U.q(m, .25):+.1f}..{U.q(m, .75):+.1f}) | {fs} |')


print(f'{arm}, seeds {seeds}: {len(S)} samples in {len({s["turn"] for s in S})} first up turns')
show('by the speed it designs at (kSp, m/s), all rails', lambda s: s['v'], [8, 9, 10, 10.5, 11, 11.5, 12, 13])
for lo, hi in ((9, 10.5), (10.5, 11.5), (11.5, 13)):
    show(f'at kSp {lo}-{hi} m/s, by the rail now (deg; the schedule trusts it to 12)', lambda s: s['rail'], [-10, 6, 12, 18, 24, 30, 90],
         lambda s, lo=lo, hi=hi: lo <= s['v'] < hi)
    show(f'at kSp {lo}-{hi} m/s, by the lean now (deg)', lambda s: s['lean'], [-10, 15, 25, 35, 45, 90],
         lambda s, lo=lo, hi=hi: lo <= s['v'] < hi)
