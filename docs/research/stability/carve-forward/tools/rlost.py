"""3.8r: the rides one arm changes against braced (label, fall time, cause), for one stance. Read-only.
usage: python3 -I lost.py <braced dir> <arm dir> <TURN_FOR> <stance: none|compress|crouch>"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import reverse as R  # noqa: E402

base_dir, arm_dir, tf, stance = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
SEEDS = tuple(int(s) for s in os.environ.get('SEEDS', '1,2,3').split(','))
keep = lambda s: s.startswith(stance + ':rev')  # noqa: E731
b = {k: r for k, r in R.load(base_dir, 'big', SEEDS, keep).items() if r.label and r.label.get('stood')}
a = {k: r for k, r in R.load(arm_dir, 'big', SEEDS, keep).items() if r.label and r.label.get('stood')}
for k in sorted(set(b) & set(a)):
    pb, pa = R.per_ride(b[k], tf), R.per_ride(a[k], tf)
    lb, la = pb['label'], pa['label']
    if pb['phase'] == pa['phase'] and lb.get('cause') == la.get('cause') and abs((lb.get('fellAt') or 0) - (la.get('fellAt') or 0)) < 0.25:
        continue
    def d(p, l):
        tr = p.get('t_rev')
        return f"{p['phase']:7s} {str(l.get('cause')):10s} fell {l.get('fellAt')} (t_rev {tr}; +{(l['fellAt'] - tr) if l.get('fellAt') and tr else float('nan'):.2f} s) vS@rev {p.get('vS@rev')}"
    print(f'{k}\n   braced {d(pb, lb)}\n   arm    {d(pa, la)}')
