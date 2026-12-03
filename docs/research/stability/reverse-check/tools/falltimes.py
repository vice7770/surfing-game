"""3.8p: when the balance falls from t_rev on come, per stance and arm (s after t_rev; median [quartiles], n), and how many
come within the window's cap (0.3 s) and within 0.5 s. usage: python3 -I falltimes.py <TURN_FOR> <dir> [<dir> ...]"""
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import reverse as R  # noqa: E402

tf = float(sys.argv[1])
keep = lambda s: R.first_side(s) is not None and not s.startswith('hisway')  # noqa: E731
for d in sys.argv[2:]:
    rides = {k: r for k, r in R.load(d, 'big', tuple(int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')), keep).items() if r.label and r.label.get('stood')}
    reads = {k: R.per_ride(r, tf) for k, r in rides.items()}
    for st_key, st_name in R.STANCES[:3]:
        ts = sorted(x['label']['fellAt'] - x['t_rev'] for x in reads.values() if x['stance'] == st_key and x['t_rev'] is not None
                    and x['label'].get('cause') == 'balance' and x['label'].get('fell') and x['label']['fellAt'] >= x['t_rev'] - 1e-9)
        if not ts:
            print(f'{d.split("/runs/")[-1]:14s} {st_name:9s} none')
            continue
        qq = f'[{ts[len(ts) // 4]:.2f}, {ts[(3 * len(ts)) // 4]:.2f}]' if len(ts) >= 4 else ''
        print(f'{d.split("/runs/")[-1]:14s} {st_name:9s} n {len(ts):2d}  median {st.median(ts):.2f} {qq}  within 0.3 s {sum(t <= 0.3 for t in ts)}, within 0.5 s {sum(t <= 0.5 for t in ts)}')
