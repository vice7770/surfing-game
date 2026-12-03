"""3.8s: when D1 (3.8d's let-go, `o.dC` its clock) and V2 (`o.rv`) act on the reversal rides of V2d+D1 (REGISTRATION.md §1).

usage: python3 -I d1fires.py <variant dir> <TURN_FOR> [<variant dir> <TURN_FOR> ...]

Per stance: rides stood with a reversal; rides where D1's clock starts (dC = 0 after -1) before t_rev (the first stick's
onset) and from t_rev on (a second onset at the reversal); rides where V2's sink ran (`rv.sh` > 0) and the pace doubled
(`rv.pc`); and the frames, from t_rev, where both D1's let-go (0 <= dC < 0.25) and V2's sink (rv.sh > 0) are on.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import reverse as R  # noqa: E402

args = sys.argv[1:]
for d, tf in zip(args[::2], args[1::2]):
    tf = float(tf)
    rides = {k: r for k, r in R.load(d, 'big', (1, 2, 3), lambda s: R.first_side(s) is not None).items() if r.label and r.label.get('stood')}
    print(f'== {d.split("/runs/")[-1]} (TURN_FOR {tf})')
    for st_key, st_name in R.STANCES[:3]:
        n = pre = post = sink = pace = both = 0
        lag = []
        for k, r in rides.items():
            if R.stance_of(r.script) != st_key:
                continue
            fr = R.ordered(r)
            t_rev = R.reversal_at(fr, R.first_side(r.script))
            if t_rev is None:
                continue
            n += 1
            prev = -1
            ons = []
            s_on = p_on = False
            bf = 0
            for f in fr:
                dc = f.get('dC')
                if dc is not None:
                    if dc >= 0 and (prev < 0 or dc < prev):
                        ons.append(f['tS'])
                    prev = dc
                rv = f.get('o.rv') or {}
                if f['tS'] >= t_rev - 1e-9:
                    if rv.get('sh', 0) > 0:
                        s_on = True
                    if rv.get('pc', 0):
                        p_on = True
                    if dc is not None and 0 <= dc < 0.25 and rv.get('sh', 0) > 0:
                        bf += 1
            pre += any(t < t_rev - 1e-9 for t in ons)
            post_on = [t for t in ons if t >= t_rev - 1e-9]
            post += bool(post_on)
            if post_on:
                lag.append(round(post_on[0] - t_rev, 4))
            sink += s_on
            pace += p_on
            both += bf > 0
        print(f'  {st_name:9s} rides {n:3d} | D1 onset before t_rev {pre:3d}, from t_rev {post:3d} (at +{sorted(set(lag))[:4]} s) | '
              f'V2 sink {sink:3d}, pace {pace:3d} | both on together {both:3d}')
