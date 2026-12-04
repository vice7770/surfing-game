"""3.9c Q2, the roll after the release (REGISTRATION.md §4), from the `o` rows and the report's labels.

usage: REL=2.0 [SEEDS=1,2,3] python3 -I roll.py <bench read dir> <arm> [<arm> ...]   (the first arm is the base)

Per steered ride (`:left`, `:right`), the board's greatest rail toward the steer (side x o.rail, deg) over REL..REL+1.0 s;
"over at the release" = a balance fall from REL+0.3 to REL+1.0 s with that greatest rail >= 45 deg. Counted per arm and
stance; the greatest rail paired against the base (median, n, up); and 3.8j's named rides on the bench listed per arm.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bench as B  # noqa: E402

REL = B.REL
NAMED = ['s3:w13:crouch:left', 's3:w13:crouch:right', 's3:w13:compress:right', 's2:w10:compress:left', 's2:w10:crouch:left']


def greatest(o, k):
    rows = o.get(k, {})
    xs = [B.side(k) * rows[n]['rail'] for n in range(round(REL * 60), round((REL + 1.0) * 60) + 1) if n in rows and rows[n].get('rail') is not None]
    return max(xs) if xs else None


def over(lab, o, k):
    r = lab.get(k)
    if not r or not r.get('stood') or not r['fell'] or r['cause'] != 'balance':
        return False
    g = greatest(o, k)
    return REL + 0.3 - 1e-9 <= r['fellAt'] <= REL + 1.0 + 1e-9 and g is not None and g >= 45


def main(d, arms):
    data = {a: B.load(f'{d}/{a}') for a in arms}
    base = arms[0]
    print(f'== {d} REL {REL}, seeds {B.SEEDS}; base {base}')
    print('\nOver at the release (balance fall REL+0.3..+1.0 s, greatest rail >= 45 deg), per stance; and the greatest rail\'s median over steered rides up at REL:')
    for a in arms:
        lab, o, _ = data[a]
        parts = []
        for s in B.STANCES:
            ks = [k for k in lab if B.stance_of(k) == s and B.side(k) and lab[k].get('stood')]
            n = [k for k in ks if over(lab, o, k)]
            g = [greatest(o, k) for k in ks]
            g = [x for x in g if x is not None]
            parts.append(f'{s} {len(n)} (rail {B.med(g):.1f}, n {len(g)})')
        print(f'  {a:4s}: ' + ' | '.join(parts))
    for a in arms[1:]:
        lab, o, _ = data[a]
        bl, bo, _ = data[base]
        for s in B.STANCES:
            ks = [k for k in bl if B.stance_of(k) == s and B.side(k)]
            dd = [greatest(o, k) - greatest(bo, k) for k in ks if greatest(o, k) is not None and greatest(bo, k) is not None]
            newly = sorted(k for k in ks if over(lab, o, k) and not over(bl, bo, k))
            print(f'  {a} - {base}, {s}: greatest rail paired {B.med(dd):+.2f} deg (n {len(dd)}, up {sum(x > 1e-9 for x in dd)}); newly over: {len(newly)} ' + ', '.join(newly))
    print('\n3.8j\'s named rides (7 went over with dry on the full report; those on this bench):')
    grp = B.GROUP
    for name in NAMED:
        k = f'{grp}:{name}'
        cells = []
        for a in arms:
            lab, o, _ = data[a]
            g = greatest(o, k)
            cells.append(f'{a} {B.fate(lab.get(k))}, rail {g:.1f}' if g is not None else f'{a} {B.fate(lab.get(k))}, rail -')
        print(f'  {k}: ' + '; '.join(cells))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
