"""3.9h amendment D: the lean and the balance's own aim by the seconds since standing (read only; added after
amendment D's first three seeds were read, about 21:12 UTC on 2026-12-11; not one of amendment D's registered
measures).

usage: python3 -I dropread.py <runs dir> [ARMS=A0] [SEEDS=1,2,3,4,5] [SCRIPTS=hisway:sline0,hisway:sline]

With the stick from the stand the lean stops growing while the board is still dropping down the face. This sets, per
script and time since standing (medians over the rides still in the up turn's stick), toward the open side:
- the lean asked (`o.ask`), the body's bank (`o.bank`), the rail on the water (`o.rail`);
- the balance's own reference for the body's bank and for the board's roll (`o.rBank`, `o.rRoll`: the reference state
  of `PredictiveController.tick`, `src/physics/predictiveBalance.ts:2187`), and its own estimate of the bank (`o.pBank`);
- the rail its schedule plans (`o.sRail`, capped by `SCHEDULE_RAIL_CAP`, `src/physics/AttachedRider.ts:824`);
- the ankle's command (`o.aRaw`, rad; its range is 0.25) and whether it is at its range (`o.aSat`);
- the speed through the water and the S-line's share of the face.
A second table (added about 21:50 UTC, before amendment D's seeds 4-5 were read) gives the board's yaw ledger by
half-second windows since standing: `climbread.window`'s means of the `o` row's sources (N m about the vertical,
+ toward the open side) and the yaw rate, medians over the rides still in the up turn's stick at the window's end.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from climbread import YAW, fmt, load, med, table, window  # noqa: E402


def main():
    root = sys.argv[1]
    arms = (sys.argv[2] if len(sys.argv) > 2 else 'A0').split(',')
    seeds = [int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '1,2,3,4,5').split(',')]
    scripts = (sys.argv[4] if len(sys.argv) > 4 else 'hisway:sline0,hisway:sline').split(',')
    print(f'## The lean and the balance\'s own aim by the seconds since standing (seeds {seeds})\n')
    for arm in arms:
        for script in scripts:
            rides = []
            for seed in seeds:
                path = f'{root}/{arm}/big_s{seed}.jsonl'
                if os.path.exists(path):
                    rides += [rd for (sc, _), rd in load(path, (script,)).items() if sc == script]
            rows = []
            for tS in (0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.25, 2.5):
                k = round(tS * 60)
                got = []
                for rd in rides:
                    if k not in rd.get('o', {}) or not rd.get('s') or k not in rd.get('f', {}):
                        continue
                    d = next((rd['s'][j]['dir'] for j in sorted(rd['s']) if rd['s'][j].get('dir')), None)
                    s = rd['s'].get(k)
                    if d is None or s is None or s['ph'] not in (-1, 1):
                        continue
                    o = rd['o'][k]
                    got.append((d * o['ask'], d * o['bank'], d * o['rail'], d * o['rBank'], d * o['rRoll'], d * o['pBank'], o['sRail'],
                                d * o['aRaw'], o['aSat'], rd['f'][k]['vW'], s.get('sh')))
                if len(got) < 3:
                    continue
                m = lambda i: med([g[i] for g in got if g[i] is not None])
                rows.append([f'{tS:g}', len(got), fmt(m(0), 1), fmt(m(1), 1), fmt(m(2), 1), fmt(m(3), 1), fmt(m(4), 1), fmt(m(5), 1), fmt(m(6), 1),
                             fmt(m(7), 3), sum(1 for g in got if g[8]), fmt(m(9)), fmt(m(10), 2)])
            yrows = []
            for a, b in ((0.0, 0.5), (0.5, 1.0), (1.0, 1.5), (1.5, 2.0), (2.0, 2.5)):
                k0, k1 = round(a * 60), round(b * 60)
                got, yaws, shs = [], [], []
                for rd in rides:
                    if k1 not in rd.get('o', {}) or not rd.get('s'):
                        continue
                    d = next((rd['s'][j]['dir'] for j in sorted(rd['s']) if rd['s'][j].get('dir')), None)
                    s1 = rd['s'].get(k1)
                    if d is None or s1 is None or s1['ph'] not in (-1, 1):
                        continue
                    got.append(window(rd, k0, k1, d))
                    ys = [d * rd['f'][k]['yaw'] for k in range(k0, k1 + 1) if k in rd.get('f', {}) and rd['f'][k].get('yaw') is not None]
                    yaws.append(sum(ys) / len(ys) if ys else None)
                    shs.append(s1.get('sh'))
                if len(got) >= 3:
                    yrows.append([f'{a:g}–{b:g}', len(got)] + [fmt(med([g.get(k) for g in got]), 1) for k in YAW] + [fmt(med(yaws), 1), fmt(med(shs), 2)])
            if rows:
                print(f'**{arm}, `{script}`**\n')
                print(table(['tS s', 'rides still in the up turn\'s stick', 'lean asked °', 'body\'s bank °', 'rail °', 'the balance\'s reference: bank °',
                             '… roll °', 'its estimate of the bank °', 'the rail its schedule plans °', 'ankle command rad', 'ankle at its range (rides)',
                             'vW', 'share of the face'], rows))
                print()
                if yrows:
                    print(table(['tS window s', 'rides', *YAW, 'yaw rate °/s (+ toward the open side)', 'share of the face at the window\'s end'], yrows))
                    print()


if __name__ == '__main__':
    main()
