"""3.8o amendment A1: a what-if arm against braced, ride by ride (REGISTRATION.md §8).

usage: python3 -I whatif.py <braced variant folder> <what-if variant folder> [TURN_FOR]
For each stance (both sides pooled): the falls (balance before / during / after the reversal, lasting) in each arm; each
event time and H at +0.25/+0.5/+1.0, the old-way excursions, paired what-if − braced over the rides both have (median,
quartiles, n, down = sooner or less).
"""
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import reverse as R  # noqa: E402

base_dir, arm_dir = sys.argv[1], sys.argv[2]
turn_for = float(sys.argv[3]) if len(sys.argv) > 3 else 2.0
seeds = tuple(int(s) for s in os.environ.get('SEEDS', '1,2,3').split(','))
keep = lambda s: R.first_side(s) is not None and not s.startswith('hisway')  # noqa: E731
base = {k: R.per_ride(r, turn_for) for k, r in R.load(base_dir, 'big', seeds, keep).items() if r.label and r.label.get('stood')}
arm = {k: R.per_ride(r, turn_for) for k, r in R.load(arm_dir, 'big', seeds, keep).items() if r.label and r.label.get('stood')}
print(f'== {arm_dir} against {base_dir} (TURN_FOR {turn_for}): rides {len(arm)} / {len(base)}')
names = [e[0] for e in R.EVENTS] + ['twist at new limit', 'H0.25', 'H0.5', 'H1.0', 'rail old extra', 'bank old extra', 'H old extra']
for st_key, st_name in R.STANCES[:3]:
    ks = sorted(k for k in base if base[k]['stance'] == st_key and k in arm)
    if not ks:
        continue
    def falls(d):
        b = lambda ph: sum(1 for k in ks if d[k]['label'].get('cause') == 'balance' and d[k]['phase'] == ph)  # noqa: E731
        return f'balance {b("before")} / {b("during")} / {b("after")}, other {sum(1 for k in ks if d[k]["label"].get("fell") and d[k]["label"].get("cause") != "balance")}, lasting {sum(1 for k in ks if d[k]["phase"] == "lasts")} of {len(ks)}'
    print(f'\n  {st_name}: braced {falls(base)} | what-if {falls(arm)}')
    changed = [k for k in ks if base[k]['phase'] != arm[k]['phase']]
    print(f'    fates that differ ({len(changed)}): ' + ', '.join(f'{k.split(":", 2)[2]} {base[k]["phase"]}->{arm[k]["phase"]}' for k in changed))
    for nm in names:
        d = [arm[k][nm] - base[k][nm] for k in ks if arm[k].get(nm) is not None and base[k].get(nm) is not None]
        a = [arm[k][nm] for k in ks if arm[k].get(nm) is not None]
        b = [base[k][nm] for k in ks if base[k].get(nm) is not None]
        if not d and not a:
            continue
        print(f'    {nm:20s} braced {R.med(b):+7.3f} (n {len(b)}) what-if {R.med(a):+7.3f} (n {len(a)})  paired {R.med(d):+7.3f}{R.q(d)} (n {len(d)}, down {sum(1 for x in d if x < -1e-9)}, up {sum(1 for x in d if x > 1e-9)})')
