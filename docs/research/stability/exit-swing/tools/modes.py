"""3.8w, not registered (README §4): each primary fall (the arm's), by how it goes over.
  A  over the inside (last bank toward the steer) with the board never off its rail after REL (least rail > 0 before the fall);
  B  over the inside after the board came off its rail (least rail <= 0): the swing, then the return;
  C  over the outside (last bank away from the steer).
Printed per fall: s from REL, the side, the least rail and yaw rate between REL and the fall, the speed 0.25 s before, and the
yaw impulse on the board from REL to the least rail (water, foils, the hips' whole twist torque, the rider's total).
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from rows import fall
from sets import get
from swing import REL, select
from phases import val, last, budget

tot = {}
for name in sys.argv[1:]:
    bn, base, an, armr, legs = get(name)
    prim, comp = select(base, armr)
    print(f'\n=== {name} ({legs}) {an} vs {bn}')
    for rid in prim:
        a = armr[rid]
        fa = fall(a)
        F = round((fa - 0.25) * 60)
        lf = last(a)
        side = val(a, lf, 'bank')
        rails = [(val(a, n, 'rail'), n) for n in range(REL, lf + 1) if val(a, n, 'rail') is not None]
        yaws = [val(a, n, 'yaw', 'f') for n in range(REL, lf + 1) if val(a, n, 'yaw', 'f') is not None]
        rmin, nmin = min(rails) if rails else (None, None)
        mode = 'C' if side is not None and side < 0 else ('A' if rmin is not None and rmin > 0 else 'B')
        tot.setdefault(name, {}).setdefault(mode, 0)
        tot[name][mode] += 1
        p1 = budget(a, REL, (nmin or REL) + 1) if nmin and nmin > REL else {}
        vs = a.fr.get(F, {}).get('o', {}).get('vS')
        print(f'  {mode} {rid:28s} +{fa - 2.0:.2f} s, last bank {side:+.0f}, least rail {rmin:+.1f} (+{((nmin or REL) - REL) / 60:.2f} s), least yaw {min(yaws):+.0f}, vS {vs if vs is None else round(vs, 2)}'
              + (f' | REL->least rail yaw impulse: water {p1["yWATER"]:+.1f} (foils {p1["yFOILS"]:+.1f}) twist whole {p1["twT"]:+.1f} (active {p1["twAct"]:+.1f}) rider {p1["yRid"]:+.1f} N.m.s' if p1.get('n') else ''))
print('\nmodes:', tot)
