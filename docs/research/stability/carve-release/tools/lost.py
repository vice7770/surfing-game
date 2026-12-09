"""3.8u: the rides an arm changes, read (REGISTRATION.md §4): per ride, the fate in the base and the arm, and at tS 1.5, 2.0,
2.25, 2.5 and 3.0 the heading toward the steer H (from tS 1.0), the body's bank, the rail and the rider's moment `pM`
(toward the steer), the legs' depth `yd`, the speed `vS`, and the lowest reserve (`f.res`) with its time.

usage: [SEEDS=1,2,3] [GROUP=big] python3 -I lost.py <bench dir> <base> <arm> [id ...]   (no ids: the lasting rides lost and gained)
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bench import H, at, fate, lasts, load, toward  # noqa: E402

bench, base, arm = sys.argv[1:4]
ids = sys.argv[4:]
bl, bo, bf = load(f'{bench}/{base}')
al, ao, af = load(f'{bench}/{arm}')
if not ids:
    ids = sorted(k for k in bl if lasts(bl[k]) and not lasts(al.get(k))) + sorted(k for k in bl if bl[k].get('stood') and not lasts(bl[k]) and lasts(al.get(k)))


def low(f, k):
    rows = f.get(k, {})
    xs = [(r['res'], n / 60) for n, r in rows.items() if r.get('res') is not None and n >= 60]
    return min(xs) if xs else (None, None)


for k in ids:
    print(f'{k}: {base} {fate(bl.get(k))} / {arm} {fate(al.get(k))}; lowest reserve {low(bf, k)} -> {low(af, k)}')
    for t in (1.5, 2.0, 2.25, 2.5, 3.0):
        def pair(fn):
            x, y = fn(bo), fn(ao)
            fx = '-' if x is None else f'{x:.1f}'
            fy = '-' if y is None else f'{y:.1f}'
            return f'{fx}->{fy}'
        print(f'   tS {t:.2f}: H {pair(lambda o: H(o, k, t))}  bank {pair(lambda o: toward(o, k, t, "bank"))}  rail {pair(lambda o: toward(o, k, t, "rail"))}'
              f'  pM {pair(lambda o: toward(o, k, t, "pM"))}  yd {pair(lambda o: None if at(o, k, t, "yd") is None else 100 * at(o, k, t, "yd"))} cm  vS {pair(lambda o: at(o, k, t, "vS"))}')
