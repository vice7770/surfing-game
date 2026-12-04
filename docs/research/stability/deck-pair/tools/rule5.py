"""3.9c Q2, rule 5 under ruling 4 (REGISTRATION.md §4): 3.8u's `hisway.py` with the boundary's two speeds, on any bench.

usage: GROUP=med|big [SEEDS=1,2,3] python3 -I rule5.py <bench read dir> <stance> <base> <arm> [<arm> ...]
  stance: hisway (m8's steered his-way rides) or compress (the Compress turns)

Per arm against the base on the same sea, seed, wave and script (steered rides of that stance, stood in both): every balance
fall 0.25 s or more sooner than the base's (inclusive), or on a ride that lasts with the base (or falls by another cause no
sooner), with the board's speed through the water `o.vS` at the last o row at or before 0.25 s before the fall. Rule 5 is
broken by those at >= 3.5 m/s; also counted at >= 4 m/s and below 3.5 ("physics"). Later balance falls and lasting rides
lost and gained beside.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bench as B  # noqa: E402


def vs(o, k, t):
    rows = o.get(k, {})
    n = max([x for x in rows if x <= round(t * 60)], default=None)
    return None if n is None else rows[n].get('vS')


def main(d, stance, base, arms):
    data = {a: B.load(f'{d}/{a}') for a in [base] + arms}
    bl, bo, _ = data[base]
    steered = sorted(k for k in bl if B.stance_of(k) == stance and B.side(k))
    for a in [base] + arms:
        lab = data[a][0]
        ks = [k for k in steered if lab.get(k, {}).get('stood')]
        by = {}
        for k in ks:
            c = lab[k]['cause'] if lab[k]['fell'] else ('cut' if lab[k].get('cut') else 'lasts')
            by[c] = by.get(c, 0) + 1
        print(f'{a:4s} {stance} steered: {len(ks)} stood; ' + ', '.join(f'{c} {n}' for c, n in sorted(by.items())))
    for a in arms:
        lab, o, _ = data[a]
        lost = [k for k in steered if B.lasts(bl.get(k)) and not B.lasts(lab.get(k))]
        won = [k for k in steered if bl.get(k, {}).get('stood') and not B.lasts(bl.get(k)) and B.lasts(lab.get(k))]
        sooner, later = [], 0
        for k in steered:
            r, b = lab.get(k), bl.get(k)
            if not (r and b and r.get('stood') and b.get('stood')):
                continue
            tb = b['fellAt'] if b['fell'] else 99.0
            if r['fell'] and r['cause'] == 'balance' and r['fellAt'] <= tb - 0.25 + 1e-9:
                v = vs(o, k, r['fellAt'] - 0.25)
                sooner.append((v, f'{k}: {b["cause"] + " " + format(tb, ".2f") if b["fell"] else "lasts"} -> balance {r["fellAt"]:.2f} (vS 0.25 s before {v}; base {vs(bo, k, tb - 0.25) if b["fell"] else "-"})'))
            elif b['fell'] and b['cause'] == 'balance' and (not r['fell'] or r['fellAt'] >= tb + 0.25 - 1e-9):
                later += 1
        hi = [x for x in sooner if x[0] is not None and x[0] >= 3.5]
        hi4 = [x for x in sooner if x[0] is not None and x[0] >= 4.0]
        lo = [x for x in sooner if x[0] is None or x[0] < 3.5]
        print(f'-- {a} against {base}: lasting lost {len(lost)} {lost}, gained {len(won)}; sooner balance falls at >= 3.5 m/s: {len(hi)} (rule 5 '
              + ('met' if not hi else 'MISSED') + f'); at >= 4 m/s: {len(hi4)}; below 3.5 (physics): {len(lo)}; later: {later}')
        for v, line in sorted(sooner, key=lambda x: -(x[0] or 0)):
            print('    ' + ('' if v is not None and v >= 3.5 else '(physics) ') + line)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:])
