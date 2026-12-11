"""3.9h phase 1: the drop from the stand to the foot, by the seconds since standing (read only).

usage: python3 -I fromstand.py <runs dir>/p1 [ARMS=A0] [SEEDS=1,2,3,4,5] [SCRIPTS=hisway,hisway:sline,hisway:sline1]

For each ride that stood, at tS 0, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5 and 2.0 (medians of the rides standing then): the
S-line's share of the face (the `s` row's `sh`; S-line rides only), the wave frame's share (`b.ff`), the metres ahead
of the crest (`b.aoc`, valid frames), the speeds through the water and over the ground, the board's shoreward speed
less the crest's (`b.vSh - b.cs`: how fast the board leaves the crest), and the heading from the wave's travel toward
the open side on the S-lines. It says how long the board stays on the face after standing, before any turn.
Added after the reader's check on seed 1 (about 19:38 UTC), before seeds 2-5 were read; a plain reading of rows the
registration's place-over-time measure already names, from the stand instead of from the label.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from climbread import fmt, load, med, table, theta_of  # noqa: E402

TS = (0, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 2.0)


def main():
    root = sys.argv[1]
    arms = (sys.argv[2] if len(sys.argv) > 2 else 'A0').split(',')
    seeds = [int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '1,2,3,4,5').split(',')]
    scripts = tuple((sys.argv[4] if len(sys.argv) > 4 else 'hisway,hisway:sline,hisway:sline1').split(','))
    print('## The drop from the stand (medians of the rides standing then)\n')
    for arm in arms:
        rides = []
        for seed in seeds:
            path = f'{root}/{arm}/big_s{seed}.jsonl'
            if not os.path.exists(path):
                continue
            for (script, wave), rd in load(path, scripts).items():
                if rd.get('f'):
                    rides.append((script, rd))
        for script in scripts:
            mine = [rd for s, rd in rides if s == script]
            if not mine:
                continue
            rows = []
            for ts in TS:
                k = round(ts * 60)
                st = [rd for rd in mine if k in rd['f']]
                dirs = []
                for rd in st:
                    s = rd.get('s', {}).get(k)
                    dirs.append((rd, s['dir'] if s else None))
                rows.append([ts, len(st),
                             fmt(med([rd.get('s', {}).get(k, {}).get('sh') for rd in st]), 3),
                             fmt(med([rd['b'][k].get('ff') for rd in st if k in rd.get('b', {}) and rd['b'][k].get('fv')]), 3),
                             fmt(med([rd['b'][k].get('aoc') for rd in st if k in rd.get('b', {}) and rd['b'][k].get('fv')]), 1),
                             fmt(med([rd['f'][k]['vW'] for rd in st])), fmt(med([rd['f'][k]['vG'] for rd in st])),
                             fmt(med([rd['b'][k]['vSh'] - rd['b'][k]['cs'] for rd in st if k in rd.get('b', {}) and rd['b'][k].get('fv')])),
                             fmt(med([theta_of(rd, k, d) for rd, d in dirs if d]), 1)])
            print(f'**{arm}, `{script}`** ({len(mine)} rides that stood)\n')
            print(table(['tS s', 'standing', 'share (the S-line\'s)', 'share (the wave frame\'s)', 'm ahead of the crest', 'vW', 'vG', 'shoreward speed less the crest\'s m/s', 'θ °'], rows))
            print()


if __name__ == '__main__':
    main()
