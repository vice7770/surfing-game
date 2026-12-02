"""3.8h explore (existing rows, read only): the speed lost after the release against the heading change reached half a
second after it (H at REL+0.5, toward the steer, since tS 1.0), on the 2 s turn (braced-long38d, REL 3.0) and the 1 s turn
(braced38a, REL 2.0). Turns up at the release with vS > 5 m/s there; tall and deep pooled, then split."""
import os
import statistics as st
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
import first  # noqa: E402

S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
for run, rel in (('braced-long38d', 3.0), ('braced38a', 2.0)):
    first.REL = rel
    rows = first.per_ride(f'{S}/38h/runs/{run}')
    print('==', run, 'REL', rel)
    for grp, f in (('all', lambda r: True), ('deep', lambda r: r['stance'] != 'none'), ('tall', lambda r: r['stance'] == 'none')):
        for lo, hi in ((-90, 20), (20, 40), (40, 60), (60, 80), (80, 200)):
            xs = [r for r in rows if f(r) and r['H05'] is not None and lo <= r['H05'] < hi and r['vS0'] is not None and r['vS0'] > 5]
            if not xs:
                continue
            dv = [r['vS0.5'] - r['vS0'] for r in xs if r['vS0.5'] is not None]
            dv1 = [r['vS1.0'] - r['vS0'] for r in xs if r['vS1.0'] is not None]
            nb = sum(1 for r in xs if r['fate'] in ('fall<1.5', 'fall later'))
            n4 = sum(1 for r in xs if r['t4'] is not None and (r['fellAt'] is None or r['t4'] < r['fellAt']))
            m = lambda v: st.median(v) if v else float('nan')
            print(f'  {grp:4s} H(REL+0.5) [{lo:4d},{hi:4d}): n {len(xs):2d} | balance falls after REL {nb:2d} | vS<4 before the end {n4:2d} | '
                  f'dvS 0->0.5 {m(dv):6.2f} (n {len(dv):2d}) 0->1.0 {m(dv1):6.2f} (n {len(dv1):2d}) | vS at REL {m([r["vS0"] for r in xs]):5.2f} | yaw 0-0.5 {m([r["yaw05"] for r in xs]):6.1f}')
