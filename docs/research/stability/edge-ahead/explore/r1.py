"""3.8g read-out stage (before any arm's row): the key ahead on switch-off runs (KNOBS=edgeReadout=1).

usage: EXTRA=<run's address> python3 -I r1.py <run dir> [<run dir> ...]

For each deep turn (Compress and Crouch, left and right; g = +1 left, -1 right; everything toward the steer):
- the rows: the board's roll (o row `roll`), the rider's moment M = -g qRid (w row), the balance's prediction now (`pRoll`,
  `pM`, printed after the frame's tick, so the edge reads row i-1's at row i);
- the read-out at row i, horizon h (`aR<h>`, `aM<h>`): computed on row i's tick from row i-1's prediction, so it is the
  model's state at row i-1+60h.

(1) Accuracy: aR_h(i) - roll(i-1+60h) and aM_h(i) - M(i-1+60h) over rows i with tS in [1.0, 2.0] (and [1.5, 2.0]),
    median, q10, q90, n; at h = 0 3.8e's key, pRoll(i-1) - roll(i-1) and pM(i-1) - M(i-1).
(2) Selectivity: rides standing at tS 2.0, s1 w9 apart (3.8d's review rule); `after` = a balance fall in (2.0, 3.5).
    The key flags a ride at the first row in tS [1.0, 2.0] with roll key >= R and moment key >= Ml: falls caught of all,
    lasting rides flagged, the first time (median). Keys: now (3.8e: pRoll, pM of row i-1), ahead at each h, and 3.8e
    §0.1's rate look-ahead (pRoll + h x its rate over one row, gated on pM) at the same h.
(3) The edge cell at the release (roll >= 25 deg and M >= 70 N m at tS 2.0): how many of its rides each key flags by tS 1.75
    (time enough for the cut to reach about 12 deg at the lean's pace and the board to answer 0.25 s later).
"""
import collections
import json
import os
import statistics as st
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
import compare  # noqa: E402

H = (10, 15, 20, 25, 30, 40)


def q(v, f):
    v = sorted(v)
    return v[min(len(v) - 1, int(f * len(v)))]


def load(d):
    T = collections.defaultdict(dict)
    for s in (1, 2, 3):
        p = f'{d}/big_s{s}.jsonl'
        if not os.path.exists(p):
            continue
        for l in open(p):
            if not (l.startswith('{"kind":"o"') or l.startswith('{"kind":"w"')):
                continue
            x = json.loads(l)
            if 'script' not in x or x['tS'] < 0.8 or x['tS'] > 3.0:
                continue
            sc = x['script'].split(':')
            if len(sc) != 2 or sc[0] not in ('compress', 'crouch') or sc[1] not in ('left', 'right'):
                continue
            g = 1 if sc[1] == 'left' else -1
            row = T[f'big:s{s}:w{x["wave"]}:{x["script"]}'].setdefault(round(x['tS'] * 60), {})
            if x['kind'] == 'o':
                row.update(roll=g * x['roll'], pRoll=g * (x['pRoll'] or 0), pM=g * (x.get('pM') or 0), aOn=x.get('aOn', 0))
                if x.get('aOn'):
                    for h in H:
                        row[f'aR{h}'] = g * x[f'aR{h}']
                        row[f'aM{h}'] = g * x[f'aM{h}']
            else:
                row['M'] = -g * x['qRid']
    return T


def accuracy(T, lo, hi):
    out = []
    e0r = [T[k][i - 1]['pRoll'] - T[k][i - 1]['roll'] for k in T for i in T[k] if lo <= i <= hi and i - 1 in T[k] and 'pRoll' in T[k][i - 1]]
    e0m = [T[k][i - 1]['pM'] - T[k][i - 1]['M'] for k in T for i in T[k] if lo <= i <= hi and i - 1 in T[k] and 'pM' in T[k][i - 1] and 'M' in T[k][i - 1]]
    out.append(('now (3.8e)', e0r, e0m))
    for h in H:
        er, em = [], []
        for k, s in T.items():
            for i, r in s.items():
                if not (lo <= i <= hi) or not r.get('aOn'):
                    continue
                j = i - 1 + round(h * 0.6)
                if j in s and 'roll' in s[j]:
                    er.append(r[f'aR{h}'] - s[j]['roll'])
                if j in s and 'M' in s[j]:
                    em.append(r[f'aM{h}'] - s[j]['M'])
        out.append((f'ahead {h / 100:.2f} s', er, em))
    for name, er, em in out:
        if er and em:
            print(f'  {name:>14}: roll {st.median(er):+5.1f} deg (q10 {q(er, .1):+5.1f}, q90 {q(er, .9):+5.1f}; n {len(er)})'
                  f' | M {st.median(em):+6.1f} N m (q10 {q(em, .1):+6.1f}, q90 {q(em, .9):+6.1f}; n {len(em)})')


def rides(T, L):
    out = []
    for k, s in T.items():
        r = L.get(k)
        if not r or not r['stood'] or (r['fell'] and r['fellAt'] <= 2.0) or 120 not in s or ':s1:w9:' in k:
            continue
        after = bool(r['fell'] and r['cause'] == 'balance' and r['fellAt'] < 3.5)
        cell = s[120].get('roll', 0) >= 25 and s[120].get('M', 0) >= 70
        out.append((k, s, after, cell))
    return out


def first(s, key):
    for i in range(60, 121):
        if i in s and i - 1 in s:
            v = key(s, i)
            if v is not None and v:
                return i / 60
    return None


def keys(R, Ml):
    ks = {'now': lambda s, i: 'pRoll' in s[i - 1] and s[i - 1]['pRoll'] >= R and s[i - 1]['pM'] >= Ml}
    for h in H:
        ks[f'ahead {h / 100:.2f}'] = (lambda h: lambda s, i: s[i].get('aOn') and s[i][f'aR{h}'] >= R and s[i][f'aM{h}'] >= Ml)(h)
    for h in (20, 25):
        ks[f'rate {h / 100:.2f}'] = (lambda h: lambda s, i: 'pRoll' in s[i - 1] and i - 2 in s and 'pRoll' in s[i - 2]
                                     and s[i - 1]['pRoll'] + h * 0.6 * (s[i - 1]['pRoll'] - s[i - 2]['pRoll']) >= R and s[i - 1]['pM'] >= Ml)(h)
    return ks


def main():
    for d in sys.argv[1:]:
        d = os.path.abspath(d)
        T = load(d)
        print(f'== {d.rsplit("/", 1)[-1]} ({len(T)} deep turns)')
        print(' (1) accuracy, the key less the rows at its own time, tS 1.0-2.0:')
        accuracy(T, 60, 120)
        print('     tS 1.5-2.0:')
        accuracy(T, 90, 120)
        if os.environ.get('NOLABEL'):
            continue
        L = compare.labels(d)
        R_ = rides(T, L)
        nf = sum(a for _, _, a, _ in R_)
        nl = len(R_) - nf
        nc = sum(c for *_, c in R_)
        ncf = sum(c and a for _, _, a, c in R_)
        print(f' (2) selectivity: {len(R_)} rides up at tS 2.0 (s1 w9 apart), {nf} fall after the release, {nl} last; edge cell {nc} ({ncf} fall)')
        grid = [tuple(map(int, g.split(":"))) for g in os.environ["GRID"].split(",")] if os.environ.get("GRID") else ((22, 65), (25, 70), (28, 80), (30, 90), (33, 100), (35, 110))
        for R, Ml in grid:
            print(f'   R {R} deg, M {Ml} N m:')
            for name, key in keys(R, Ml).items():
                fc = lc = cc = cc175 = 0
                ts = []
                for k, s, after, cell in R_:
                    t = first(s, key)
                    if t is None:
                        continue
                    ts.append(t)
                    fc += after
                    lc += not after
                    cc += cell
                    cc175 += cell and t <= 1.75
                print(f'     {name:>11}: falls {fc}/{nf}, lasting {lc}/{nl}, first tS {st.median(ts) if ts else 0:.2f}'
                      f' (q10 {q(ts, .1) if ts else 0:.2f}); edge cell flagged {cc}/{nc}, by tS 1.75 {cc175}/{nc}')


main()
