"""begun.py <runs> <A> <B>: where the rides of B part from A's, against the rule that the law does nothing from the stand until the stick was out or the speed felt was 6 m/s. The speed is felt about 0.1 s late, so the row's own
speed through the water comes first: a ride that parts before a row with the stick out or 6 m/s breaks the rule. A ride parts where any number of a row but `sq` (what the law adds) differs."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import read as q
R, a, b = sys.argv[1:4]
A, B = q.rows(f'{R}/{a}'), q.rows(f'{R}/{b}')
early, same, parted, never = [], [], [], []
for k in sorted(set(A) & set(B)):
    x, y = ([r for r in F if 'b' in r] for F in (A[k], B[k]))
    d = next((i for i, (r, s) in enumerate(zip(x, y)) if any(r.get(f) != s.get(f) for f in set(r) | set(s) if f != 'sq')), None)
    if d is None and len(x) != len(y): d = min(len(x), len(y)) - 1
    go = next((i for i, r in enumerate(x) if abs(r['st'] or 0) >= .3 or r['vW'] >= 6), None)
    if d is None: (same if go is not None else never).append(k); continue
    (early if go is None or d <= go else parted).append((k, y[d]['tS'], None if go is None else x[go]['tS'], x[0]['vW']))
n = len(early) + len(same) + len(parted) + len(never)
print(f'{a} -> {b}: {n} rides; {len(early)} part before the stick or 6 m/s; {len(parted)} part after; {len(same)} are the same in every row; {len(never)} never had the stick or 6 m/s and are the same')
for k, t, g, v in early[:40]: print(f'  parts early: {k} at {t:.2f} s, the stick or 6 m/s at {"never" if g is None else f"{g:.2f} s"}, {v:.1f} m/s at the stand')
