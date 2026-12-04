"""3.9c Q2, the speed (REGISTRATION.md §4): over the ground (vG, the HUD's) and through the water (vW), from the `s` rows.

usage: [RUNS=<root>] python3 -I speeds.py [bench ...]   (default b1 m8; root <scratch>/39c/reads, <bench>/<arm>)

Per group, at tS 1, 2, 3, 4, 5: the median over the rides standing at that time (km/h), and the paired arm - A0 median (m/s)
with n and how many up. The loss after a turn: vW(2.0) - vW(3.0) and vW(2.0) - vW(4.0) per ride up at both, its median, and
paired against A0. km/h = m/s x 3.6.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rows as R  # noqa: E402
from rows import KMH, med  # noqa: E402

R.S = os.environ.get('RUNS', '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/39c/reads')
ARMS = ('A0', 'D', 'DH')
TIMES = (1.0, 2.0, 3.0, 4.0, 5.0)
GROUPS = {
    'b1': [('Compress turns', ('compress:left', 'compress:right')), ('straight (compress:straight, hisway, none:straight)', ('compress:straight', 'hisway', 'none:straight'))],
    'm8': [('his-way turns', ('hisway:left', 'hisway:right')), ('straight (hisway, compress:straight, none:straight)', ('hisway', 'compress:straight', 'none:straight'))],
}


def table(bench, scripts):
    data = {a: R.load(bench, a)['rides'] for a in ARMS}
    keys = sorted({k for a in ARMS for k in data[a] if k[2] in scripts})
    def v(a, k, t, f):
        rows = data[a].get(k)
        if not rows:
            return None
        d = R.at(rows, t)
        return None if d is None else d[f]
    for f, name in (('vG', 'over the ground (HUD)'), ('vW', 'through the water')):
        print(f'\n{name}, km/h (median over rides up; n) and paired arm - A0 (m/s: median, n, up):')
        print('| arm | ' + ' | '.join(f'tS {t:.0f}' for t in TIMES) + ' |')
        print('| --- | ' + ' | '.join('---' for _ in TIMES) + ' |')
        for a in ARMS:
            cells = []
            for t in TIMES:
                xs = [v(a, k, t, f) for k in keys]
                xs = [x for x in xs if x is not None]
                cell = f'{med(xs) * KMH:.1f} ({len(xs)})' if xs else '-'
                if a != 'A0':
                    d = [v(a, k, t, f) - v('A0', k, t, f) for k in keys if v(a, k, t, f) is not None and v('A0', k, t, f) is not None]
                    if d:
                        cell += f'; {med(d):+.2f} ({len(d)}, {sum(x > 1e-9 for x in d)} up)'
                cells.append(cell)
            print(f'| {a} | ' + ' | '.join(cells) + ' |')
    print('\nThe loss after a turn through the water, m/s (median over rides up at both; paired arm - A0: median, n, how many lose less):')
    for t1 in (3.0, 4.0):
        parts = []
        for a in ARMS:
            loss = {k: v(a, k, 2.0, 'vW') - v(a, k, t1, 'vW') for k in keys if v(a, k, 2.0, 'vW') is not None and v(a, k, t1, 'vW') is not None}
            s = f'{a} {med(list(loss.values())):.2f} ({len(loss)})' if loss else f'{a} -'
            if a != 'A0':
                base = {k: v('A0', k, 2.0, 'vW') - v('A0', k, t1, 'vW') for k in keys if v('A0', k, 2.0, 'vW') is not None and v('A0', k, t1, 'vW') is not None}
                d = [loss[k] - base[k] for k in loss if k in base]
                if d:
                    s += f' [paired {med(d):+.2f}, n {len(d)}, {sum(x < -1e-9 for x in d)} lose less]'
            parts.append(s)
        print(f'- tS 2.0 -> {t1:.0f}: ' + '; '.join(parts))


if __name__ == '__main__':
    for bench in sys.argv[1:] or ['b1', 'm8']:
        for name, scripts in GROUPS[bench]:
            print(f'\n### {bench}, {name}')
            table(bench, scripts)
