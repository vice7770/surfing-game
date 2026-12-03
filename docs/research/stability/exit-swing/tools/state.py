"""3.8w question 2 (REGISTRATION.md §7): does the state at the release predict a fall after it?

3.8d's rule (its review's p18d.py): at tS 2.0, M = -sd * w.qRid >= 70 N.m and sd * o.roll >= 25 deg predicts a balance fall in
(2.0, 3.5). Rides up at tS 2.0; ids with ':s1:w9:' left out (3.8d). Outcome A: a balance fall in (2.0, 3.5); outcome B: a
balance fall at any time after 2.0 up to the hold.
A better single rule: one variable at tS 2.0, one threshold and side, chosen on the braced rows (U-b1, U-m8; both arms) by the
largest hit rate - false-alarm rate on outcome A; tested unchanged on the dry rows (V-b1, V-m8) and the held-out (H-b1).
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
from rows import fall
from sets import get

N = 120
CANDS = ('roll', 'rail', 'M', 'pM', 'bank', 'yaw', 'vS')


def rows_of(name):
    bn, base, an, armr, legs = get(name)
    out = []
    for lab, R in ((bn, base), (an, armr)):
        for rid, rd in R.items():
            L = rd.label
            if not L or not L.get('stood') or ':s1:w9:' in rid:
                continue
            fa = fall(rd)
            if fa is not None and fa <= 2.0:
                continue
            fr = rd.fr.get(N)
            if not fr or 'o' not in fr or 'w' not in fr or 'f' not in fr:
                continue
            sd = rd.sd
            x = {'roll': sd * fr['o']['roll'], 'rail': sd * fr['o']['rail'], 'M': -sd * fr['w']['qRid'], 'pM': sd * fr['o']['pM'],
                 'bank': sd * fr['o']['bank'], 'yaw': sd * fr['f']['yaw'], 'vS': fr['o']['vS']}
            bal = L.get('fell') and L.get('cause') == 'balance'
            x['A'] = bool(bal and 2.0 < fa < 3.5)
            x['B'] = bool(bal and fa > 2.0)
            x['id'] = f'{name}:{lab}:{rid}'
            out.append(x)
    return out


def table(rows, pred, outcome):
    h = sum(1 for r in rows if pred(r) and r[outcome])
    m = sum(1 for r in rows if not pred(r) and r[outcome])
    fa = sum(1 for r in rows if pred(r) and not r[outcome])
    cr = sum(1 for r in rows if not pred(r) and not r[outcome])
    return h, m, fa, cr


def show(tag, rows, pred, outcome='A'):
    h, m, fa, cr = table(rows, pred, outcome)
    tpr = h / (h + m) if h + m else float('nan')
    fpr = fa / (fa + cr) if fa + cr else float('nan')
    print(f'   {tag:34s} outcome {outcome}: hits {h:2d}  misses {m:2d}  false alarms {fa:2d}  correct rejections {cr:3d}  (hit rate {tpr:.2f}, false-alarm rate {fpr:.2f}; hits - false alarms {h - fa:+d})')
    return h, m, fa, cr


def rule38d(r):
    return r['M'] >= 70 and r['roll'] >= 25


def fit(rows):
    best = None
    for k in CANDS:
        vals = sorted({r[k] for r in rows})
        for i in range(len(vals) - 1):
            t = (vals[i] + vals[i + 1]) / 2
            for side in (1, -1):
                pred = (lambda k, t, side: lambda r: side * (r[k] - t) >= 0)(k, t, side)
                h, m, fa, cr = table(rows, pred, 'A')
                j = (h / (h + m) if h + m else 0) - (fa / (fa + cr) if fa + cr else 0)
                if best is None or j > best[0]:
                    best = (j, k, t, side, pred)
    return best


if __name__ == '__main__':
    sets = {n: rows_of(n) for n in ('U-b1', 'U-m8', 'V-b1', 'V-m8', 'H-b1')}
    print("== 3.8d's rule: M >= 70 N.m and roll >= 25 deg at tS 2.0")
    for n, rows in sets.items():
        print(f' {n} ({len(rows)} rides up at tS 2.0)')
        show("3.8d's rule", rows, rule38d, 'A')
        show("3.8d's rule", rows, rule38d, 'B')
    fitrows = sets['U-b1'] + sets['U-m8']
    j, k, t, side, pred = fit(fitrows)
    print(f'\n== the best single rule on the braced rows (U-b1 + U-m8, {len(fitrows)} rides): {k} {">=" if side > 0 else "<="} {t:.2f} (hit rate - false-alarm rate {j:.2f})')
    for n in ('U-b1', 'U-m8', 'V-b1', 'V-m8', 'H-b1'):
        print(f' {n}')
        show(f'{k} {">=" if side > 0 else "<="} {t:.1f}', sets[n], pred, 'A')
        show("3.8d's rule", sets[n], rule38d, 'A')
    test = sets['V-b1'] + sets['V-m8'] + sets['H-b1']
    print(' test rows pooled (V-b1 + V-m8 + H-b1):')
    a = show(f'{k} {">=" if side > 0 else "<="} {t:.1f}', test, pred, 'A')
    b = show("3.8d's rule", test, rule38d, 'A')
    print(f'   better on the test rows (hits - false alarms): {"yes" if a[0] - a[2] > b[0] - b[2] else "no"}')
    print('\n== each candidate alone, its best threshold on the braced rows, and its test score (outcome A)')
    for k2 in CANDS:
        best = None
        vals = sorted({r[k2] for r in fitrows})
        for i in range(len(vals) - 1):
            t2 = (vals[i] + vals[i + 1]) / 2
            for s2 in (1, -1):
                p2 = (lambda k, t, s: lambda r: s * (r[k] - t) >= 0)(k2, t2, s2)
                h, m, fa, cr = table(fitrows, p2, 'A')
                jj = (h / (h + m) if h + m else 0) - (fa / (fa + cr) if fa + cr else 0)
                if best is None or jj > best[0]:
                    best = (jj, t2, s2, p2)
        h, m, fa, cr = table(test, best[3], 'A')
        print(f'   {k2:5s} {">=" if best[2] > 0 else "<="} {best[1]:8.2f}: fit J {best[0]:.2f}; test hits {h} misses {m} false alarms {fa} correct rejections {cr} (J {(h / (h + m) if h + m else 0) - (fa / (fa + cr) if fa + cr else 0):.2f})')
    # the rule's misses and false alarms, listed
    print("\n== 3.8d's rule, every miss and false alarm (outcome A)")
    for n, rows in sets.items():
        for r in rows:
            p = rule38d(r)
            if p != r['A']:
                print(f'   {"MISS" if r["A"] else "FALSE ALARM":11s} {r["id"]}: M {r["M"]:+.0f} roll {r["roll"]:+.1f} rail {r["rail"]:+.1f} bank {r["bank"]:+.1f} yaw {r["yaw"]:+.0f} vS {r["vS"]:.2f} (falls by the hold: {r["B"]})')
