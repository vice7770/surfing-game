"""3.8h C: the bench's route. The 2 s turn (REL 3.0) against the 1 s turn (REL 2.0) on the same seed, wave and script, and
within each bench by the heading reached half a second after the release.

usage: python3 -I route.py <2 s run dir> <1 s run dir> [LIST=1]

Per ride (turns: tall, Compress, Crouch, left and right, up at the release): H at REL and REL + 0.5 (toward the steer since
tS 1.0, world), the fate after the release (a balance fall, another cause, lasts), slowing (vS < 4 after REL before the
fall), the gravity term and the summed water terms from REL to REL + 1.0 (or the last standing frame before it; budget.py's
terms, m/s), the share of frames with the track uphill (budget.py), the height on the face at REL and REL + 1.0.
"""
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import budget  # noqa: E402

WATER = ['Fb', 'Fp', 'Fam', 'Frad', 'Ffr', 'Fbed', 'Ffin', 'Frl', 'Ffro', 'Fsuc', 'Frw']


def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else float('nan')


def rows_of(run, rel):
    out = {}
    for r in budget.per_ride(run, rel):
        if r['side'] == 0 or r['stance'] not in ('none', 'compress', 'crouch'):
            continue
        out[r['key']] = r
    return out


def gw(r):
    """Gravity and the summed water terms over the window to REL + 1.5 (budget.py's 'w')."""
    return r['w.g'], sum(r[f'w.{k}'] for k in WATER)


def show(label, xs):
    if not xs:
        return
    print(f'    {label:34s} n {len(xs):2d} | balance falls {sum(r["fate"] == "fall" for r in xs):2d} | slowing {sum(r["slowing"] for r in xs):2d} | '
          f'H REL {med([r["H0"] for r in xs]):6.1f} +0.5 {med([r["H05"] for r in xs]):6.1f} | du {med([r["w.du"] for r in xs]):+6.2f} '
          f'gravity {med([gw(r)[0] for r in xs]):+6.2f} water {med([gw(r)[1] for r in xs]):+6.2f} rel {med([r["w.rel"] for r in xs]):+5.2f} wch {med([r["w.wch"] for r in xs]):+5.2f} | '
          f'uphill {med([r["uphill"] for r in xs]):4.2f} | ff REL {med([r["d0"]["ff"] if r["d0"] else None for r in xs]):4.2f} +1.0 {med([r["d1.0"]["ff"] if r["d1.0"] else None for r in xs]):4.2f}')


if __name__ == '__main__':
    two, one = rows_of(sys.argv[1], 3.0), rows_of(sys.argv[2], 2.0)
    for name, rows in (('2 s turn', two), ('1 s turn', one)):
        print(f'== {name}: {len(rows)} turns up at the release')
        for grp, f in (('all', lambda r: True), ('deep', lambda r: r['stance'] != 'none'), ('tall', lambda r: r['stance'] == 'none')):
            for lo, hi in ((-90, 20), (20, 40), (40, 60), (60, 80), (80, 400)):
                show(f'{grp} H(REL+0.5) [{lo},{hi})', [r for r in rows.values() if f(r) and r['H05'] is not None and lo <= r['H05'] < hi])
    both = sorted(set(two) & set(one))
    print(f'== the same seed, wave and script up at both releases: {len(both)}')
    for grp, f in (('deep', lambda k: ':none:' not in k), ('tall', lambda k: ':none:' in k)):
        ks = [k for k in both if f(k)]
        if not ks:
            continue
        cross = {}
        for k in ks:
            c = (two[k]['slowing'], one[k]['slowing'])
            cross[c] = cross.get(c, 0) + 1
        print(f'  {grp}: {len(ks)} pairs; slowing on the 2 s / 1 s turn: both {cross.get((True, True), 0)}, 2 s only {cross.get((True, False), 0)}, '
              f'1 s only {cross.get((False, True), 0)}, neither {cross.get((False, False), 0)}')
        print(f'    balance falls after the release: 2 s {sum(two[k]["fate"] == "fall" for k in ks)}, 1 s {sum(one[k]["fate"] == "fall" for k in ks)}')
        print(f'    H at REL + 0.5: 2 s {med([two[k]["H05"] for k in ks]):.1f}, 1 s {med([one[k]["H05"] for k in ks]):.1f}; gravity to REL + 1.5: 2 s {med([gw(two[k])[0] for k in ks]):+.2f}, '
              f'1 s {med([gw(one[k])[0] for k in ks]):+.2f}; water: 2 s {med([gw(two[k])[1] for k in ks]):+.2f}, 1 s {med([gw(one[k])[1] for k in ks]):+.2f}')
    if os.environ.get('LIST'):
        for k in both:
            a, b = two[k], one[k]
            print(f'   {k:28s} 2 s: {a["fate"]:5s} slow {int(a["slowing"])} H05 {a["H05"] if a["H05"] is not None else float("nan"):6.1f} g {gw(a)[0]:+6.2f} water {gw(a)[1]:+6.2f}'
                  f' | 1 s: {b["fate"]:5s} slow {int(b["slowing"])} H05 {b["H05"] if b["H05"] is not None else float("nan"):6.1f} g {gw(b)[0]:+6.2f} water {gw(b)[1]:+6.2f}')
