"""3.8i part 1: one line per arm on the registered measures (arms.py's, compact), against the reference.

usage: [REL=3.0] python3 -I table.py <reference run dir> <arm run dir>=<label> ...

Columns, by stance (C Compress, X Crouch, T tall): the registered slow-end count (C-slow, X-slow; the reference's S rides
still falling by balance after REL + new slow-end falls); balance falls after REL (deep = C + X; tall); the lean at the
4 m/s entry (median |bank| over the turns that enter, deg); paired with the reference on the turns up at REL in both: vS at
REL + 0.5 (median arm less reference, m/s), the run-on H(REL + 0.5) - H(REL) (median arm less reference, deg), H by REL
(max |arm less reference|, deg); the water on the body along the track REL to REL + 0.5 (pooled mean, N).
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import arms  # noqa: E402


def stats(ref, arm, stc):
    A = {k: r for k, r in arm.items() if r['stance'] == stc}
    R = {k: r for k, r in ref.items() if r['stance'] == stc}
    S_ref = {k for k, r in R.items() if r.get('slowFall')}
    still = sum(1 for k in S_ref if k in A and A[k].get('balAfter'))
    new = sum(1 for k, r in A.items() if r['up'] and r.get('slowFall') and k not in S_ref)
    bal = sum(r['balAfter'] for r in A.values())
    up = [r for r in A.values() if r['up']]
    ent = arms.med([r['entryBank'] for r in up if r.get('entry') is not None])
    both = [k for k, r in A.items() if r['up'] and k in R and R[k]['up']]
    dv = arms.med([A[k]['vS05'] - R[k]['vS05'] for k in both if A[k]['vS05'] is not None and R[k]['vS05'] is not None])
    ro = lambda r: r['H05'] - r['H0'] if r['H05'] is not None and r['H0'] is not None else None
    drun = arms.med([ro(A[k]) - ro(R[k]) for k in both if ro(A[k]) is not None and ro(R[k]) is not None])
    dh0 = max([abs(A[k]['H0'] - R[k]['H0']) for k in both if A[k]['H0'] is not None and R[k]['H0'] is not None], default=float('nan'))
    fa = [x for r in up for x in r['frwAlong']]
    frw = sum(fa) / len(fa) if fa else float('nan')
    return {'slow': still + new, 'still': still, 'new': new, 'bal': bal, 'ent': ent, 'dv': dv, 'drun': drun, 'dh0': dh0, 'frw': frw}


if __name__ == '__main__':
    ref = arms.per_ride(sys.argv[1])
    rows = [('ref (bl)', ref)] + [(a.partition('=')[2] or os.path.basename(a.partition('=')[0]), arms.per_ride(a.partition('=')[0])) for a in sys.argv[2:]]
    print('| arm | C-slow (still + new) | X-slow | deep falls after REL | tall | entry |bank| C / X / deep | vS REL+0.5 C / X | run-on C / X | H by REL max |d| | body water C / X |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    for name, arm in rows:
        c, x, t = (stats(ref, arm, s) for s in ('compress', 'crouch', 'none'))
        deep = arms.med([r['entryBank'] for r in arm.values() if r['stance'] != 'none' and r['up'] and r.get('entry') is not None])
        print(f'| {name} | {c["slow"]} ({c["still"]} + {c["new"]}) | {x["slow"]} ({x["still"]} + {x["new"]}) | {c["bal"] + x["bal"]} (C {c["bal"]}, X {x["bal"]}) | {t["bal"]} |'
              f' {c["ent"]:.1f}° / {x["ent"]:.1f}° / {deep:.1f}° | {c["dv"]:+.2f} / {x["dv"]:+.2f} m/s | {c["drun"]:+.1f}° / {x["drun"]:+.1f}° | {max(c["dh0"], x["dh0"], t["dh0"]):.2f}° |'
              f' {c["frw"]:+.0f} / {x["frw"]:+.0f} N |')
