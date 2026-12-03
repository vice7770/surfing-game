"""3.8o: the README's tables (§3.1, §3.2): per bench, arm and stance (both sides pooled, and each side), the rides that
stood through t_rev, the falls, and the medians of the main events (reached/n), H and the old-way excursions.

usage: python3 -I table.py <runs root> <bench> <arm> [...]       e.g. table.py runs b2 braced dry
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import reverse as R  # noqa: E402

root, bench, arms = sys.argv[1], sys.argv[2], sys.argv[3:]
turn_for = 2.0 if bench.endswith('b2') else 1.0
EV = ('ask 0', 'twist cmd 0', 'bank rate +', 'yaw rate 0', 'yaw rate 20', 'bank 0', 'rail 0')
print(f'| arm | stance | side | stood / up at t_rev | balance falls before / during / after; lasting | '
      + ' | '.join(EV) + ' | H +0.5 | H +1.0 | H old-way extra | rail old-way extra |')
print('|' + ' --- |' * (5 + len(EV) + 4))
for arm in arms:
    rides = R.rides_of(f'{root}/{bench}/{arm}', 'big', (1, 2, 3))
    reads = [R.per_ride(r, turn_for) for r in rides.values() if r.label and r.label.get('stood')]
    for st_key, st_name in R.STANCES:
        for side, side_name in ((0, 'both'), (1, 'L-first'), (-1, 'R-first')):
            xs = [x for x in reads if x['stance'] == st_key and (side == 0 or x['s1'] == side)]
            if not xs:
                continue
            up = [x for x in xs if x['t_rev'] is not None]
            b = lambda ph: sum(1 for x in xs if x['label'].get('cause') == 'balance' and x['phase'] == ph)  # noqa: E731
            cells = []
            for nm in EV:
                ts = [x[nm] for x in up if x.get(nm) is not None]
                cells.append(f'{R.med(ts):.2f} ({len(ts)}/{len(up)})' if ts else f'— (0/{len(up)})')
            hv = lambda nm: [x[nm] for x in up if x.get(nm) is not None]  # noqa: E731
            hs = [f'{R.med(hv(nm)):+.1f} ({len(hv(nm))})' for nm in ('H0.5', 'H1.0', 'H old extra', 'rail old extra')]
            print(f'| {arm} | {st_name} | {side_name} | {len(xs)} / {len(up)} | {b("before")} / {b("during")} / {b("after")}; '
                  f'{sum(1 for x in xs if x["phase"] == "lasts")} | ' + ' | '.join(cells) + ' | ' + ' | '.join(hs) + ' |')
