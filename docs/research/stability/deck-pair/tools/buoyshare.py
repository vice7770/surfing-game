"""3.9c (descriptive, written after forces.py was read): how much of the slab's support the hull normal takes with DH.
Per group, tS 2.0-5.0: the buoyancy's load B (N) and its share of the load, the measured buoyancy drag along the track Db
(N), and B x tan(atk), the drag it would make if all of it pointed along the bottom's normal (the advisor's missing term);
Db / (B tan atk) is the share realised. Also the pressure's along-track drag Dp against L x tan(atk).

usage: [RUNS=<root>] python3 -I buoyshare.py
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import budget  # noqa: E402
import rows as R  # noqa: E402
from rows import med  # noqa: E402

R.S = os.environ.get('RUNS', '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/39c/reads')
GROUPS = [('b1', 'Compress turns', ('compress:left', 'compress:right')), ('b1', 'straight', ('compress:straight', 'hisway')),
          ('m8', 'his-way turns', ('hisway:left', 'hisway:right')), ('m8', 'straight', ('hisway', 'compress:straight'))]
for bench, name, scripts in GROUPS:
    print(f'\n{bench} {name}, tS 2.0-5.0 (per ride means, medians over rides):')
    for arm in ('A0', 'D', 'DH'):
        info = R.load(bench, arm)
        per = []
        for k, rows in info['rides'].items():
            if k[2] not in scripts:
                continue
            s = info['sum'].get(k)
            fell = s['fellAfterStand'] if s else None
            end = min(5.0, fell - 0.25) if fell is not None else 5.0
            w = budget.window(budget.steps(rows), 2.0, end)
            w = [x for x in w if x['fr'].get('atk') is not None and x['fr'].get('B') is not None]
            if not w:
                continue
            m = lambda f: sum(f(x) for x in w) / len(w)  # noqa: E731
            per.append((m(lambda x: x['fr']['B']), m(lambda x: x['fr']['B'] / (x['fr']['L'] + x['fr']['B']) if x['fr']['L'] + x['fr']['B'] > 0 else 0),
                        m(lambda x: -x['N']['Fb']), m(lambda x: x['fr']['B'] * math.tan(math.radians(x['fr']['atk']))),
                        m(lambda x: -x['N']['Fp']), m(lambda x: x['fr']['L'] * math.tan(math.radians(x['fr']['atk'])))))
        if not per:
            continue
        c = lambda i: [p[i] for p in per]  # noqa: E731
        share = [p[2] / p[3] for p in per if p[3] > 1]
        print(f'  {arm:3s} rides {len(per)}: B {med(c(0)):.0f} N ({med(c(1)):.2f} of the load); Db {med(c(2)):+.1f} N against B tan atk {med(c(3)):.1f} N (realised {med(share):.2f}); Dp {med(c(4)):.1f} N against L tan atk {med(c(5)):.1f} N')
