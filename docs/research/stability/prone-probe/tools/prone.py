"""3.9i's reader (REGISTRATION.md §4): the prone rows, T against K.

usage: python3 -I prone.py <runs dir> waves|timeline|budget|all|closure|scripts [bench ...]
  waves     each wave's take-off times, T and K, and the matched waves (T stands, K does not)
  timeline  read 1: on the matched waves, aligned on T's window opening, T and K at fixed offsets; and over T's window to its stand
  budget    read 2: the pitch moments by source on the matched waves (window and pop-up), T, K and K - T
  all       read 1's span medians on every window, not only the matched waves
  closure   C4: rCl against max(1 N.m, 1 % of |mRid|) on every q row
  scripts   on m8, hisway's q rows against none:straight's (the scripts act only after the stand)
Benches default b1 m8. Rows <runs>/<bench>/<T|K>/<big|med>_s<1-3>.jsonl; the script read is none:straight.
"""
import json
import math
import os
import statistics as st
import sys

RUNS = sys.argv[1]
CMD = sys.argv[2]
BENCHES = sys.argv[3:] or ['b1', 'm8']
SCRIPT = 'none:straight'
OFFSETS = [-1.0, -0.5, 0.0, 0.5, 1.0, 1.5]
TERMS = ['mP', 'mB', 'mAm', 'mRad', 'mFr', 'mFin', 'mRl', 'mFro', 'mBed', 'mSuc', 'rG', 'rWb', 'rWh', 'rX', 'rIn', 'mRid', 'mTot', 'rCl']
PLACE = ['L', 'Lz', 'B', 'Bz', 'xr', 'xk', 'atk', 'A', 'wA', 'wF']


def med(xs):
    xs = [x for x in xs if x is not None and not (isinstance(x, float) and math.isnan(x))]
    return st.median(xs) if xs else None


def f(x, n=1):
    return '—' if x is None else f'{x:.{n}f}'


def load(bench, arm, seed, script=SCRIPT):
    grp = 'big' if bench.startswith('b') else 'med'
    path = f'{RUNS}/{bench}/{arm}/{grp}_s{seed}.jsonl'
    if not os.path.exists(path):
        return None
    q, sx, placed = {}, {}, {}
    for line in open(path):
        if '"kind":"q"' not in line and '"kind":"sx"' not in line and '"kind":"summary"' not in line:
            continue
        d = json.loads(line)
        if d.get('script') != script:
            continue
        if d['kind'] == 'q':
            q.setdefault(d['wave'], []).append(d)
        elif d['kind'] == 'sx':
            sx[d['wave']] = d
        else:
            placed[d['wave']] = d['placed']
    return {'q': q, 'sx': sx, 'placed': placed}


def derived(r):
    """The angle to the face (pitch + the slope under the middle: 0 lying along it, + nose up from it) and the push along the wave's travel."""
    a = r['pit'] + r['sM'] if r.get('sM') is not None else None
    fp = r['Fp'][0] * r['dX'] + r['Fp'][2] * r['dZ'] if r.get('dX') is not None else None
    return a, fp


def near(rows, t, tol=0.06):
    best = None
    for r in rows:
        d = abs(r['t'] - t)
        if d <= tol and (best is None or d < abs(best['t'] - t)):
            best = r
    return best


def matched():
    out = []
    for bench in BENCHES:
        for seed in (1, 2, 3):
            T = load(bench, 'T', seed)
            K = load(bench, 'K', seed)
            if not T or not K:
                continue
            for w in sorted(T['sx']):
                ts, ks = T['sx'][w], K['sx'].get(w, {})
                out.append((bench, seed, w, T, K, ts, ks))
    return out


def waves():
    for bench, seed, w, T, K, ts, ks in matched():
        tag = 'MATCH' if ts['stand'] is not None and ks.get('stand') is None else ''
        if T['placed'].get(w) != K['placed'].get(w):
            tag += ' PLACED-DIFFERS'
        print(f"{bench} s{seed} w{w:>2}: T today {f(ts['today'], 2)} cue {f(ts['cue'], 2)} pop {f(ts['pop'], 2)} stand {f(ts['stand'], 2)} | "
              f"K today {f(ks.get('today'), 2)} cue {f(ks.get('cue'), 2)} stand {f(ks.get('stand'), 2)} {tag}")
    rows = matched()
    for bench in BENCHES:
        sub = [m for m in rows if m[0] == bench]
        n = len(sub)
        tw = sum(1 for m in sub if m[5]['today'] is not None)
        kw = sum(1 for m in sub if m[6].get('today') is not None)
        tsd = sum(1 for m in sub if m[5]['stand'] is not None)
        ksd = sum(1 for m in sub if m[6].get('stand') is not None)
        mt = [m for m in sub if m[5]['stand'] is not None and m[6].get('stand') is None]
        lag = [m[6]['today'] - m[5]['today'] for m in mt if m[6].get('today') is not None]
        print(f'{bench}: {n} waves; window T {tw} K {kw}; stand T {tsd} K {ksd}; matched {len(mt)}; '
              f'K window opens later by {f(med(lag), 2)} s (median; q25-q75 {f(q(lag, 0.25), 2)} to {f(q(lag, 0.75), 2)}; {len(lag)} of {len(mt)} open on K)')


def q(xs, p):
    xs = sorted(x for x in xs if x is not None)
    if not xs:
        return None
    k = (len(xs) - 1) * p
    lo = math.floor(k)
    hi = math.ceil(k)
    return xs[lo] + (xs[hi] - xs[lo]) * (k - lo)


FIELDS = [('pit', 1), ('sN', 1), ('sM', 1), ('sT', 1), ('a', 1), ('pF', 0), ('fp', 0), ('vW', 2), ('aoc', 2), ('ff', 2), ('cN', 3), ('atk', 1)]


def value(r, k):
    if r is None:
        return None
    if k == 'hull':
        return sum(r.get(x) or 0 for x in ('mP', 'mB', 'mAm', 'mRad', 'mFr', 'mFin', 'mRl', 'mFro', 'mBed', 'mSuc', 'mGy'))
    if k == 'body':
        return (r.get('rG') or 0) + (r.get('rWb') or 0)
    if k in ('a', 'fp'):
        a, fp = derived(r)
        return a if k == 'a' else fp
    return r.get(k)


def timeline():
    mt = [m for m in matched() if m[5]['stand'] is not None and m[6].get('stand') is None]
    for bench in BENCHES:
        sub = [m for m in mt if m[0] == bench]
        print(f'\n## {bench}: {len(sub)} matched waves, aligned on T\'s window opening (medians over waves; T / K)\n')
        print('| t − T window (s) | ' + ' | '.join(k for k, _ in FIELDS) + ' |')
        print('| --- |' + ' --- |' * len(FIELDS))
        for off in OFFSETS:
            cells = []
            for k, n in FIELDS:
                tv = med([value(near(m[3]['q'].get(m[2], []), m[5]['today'] + off), k) for m in sub])
                kv = med([value(near(m[4]['q'].get(m[2], []), m[5]['today'] + off), k) for m in sub])
                cells.append(f'{f(tv, n)} / {f(kv, n)}')
            print(f'| {off:+.1f} | ' + ' | '.join(cells) + ' |')
        for name, lo, hi in (('window (T window → T pop)', 'today', 'pop'), ('pop-up (T pop → T stand)', 'pop', 'stand')):
            cells = []
            for k, n in FIELDS:
                tv = med([med([value(r, k) for r in m[3]['q'].get(m[2], []) if m[5][lo] <= r['t'] < m[5][hi]]) for m in sub])
                kv = med([med([value(r, k) for r in m[4]['q'].get(m[2], []) if m[5][lo] <= r['t'] < m[5][hi]]) for m in sub])
                cells.append(f'{f(tv, n)} / {f(kv, n)}')
            print(f'| {name} | ' + ' | '.join(cells) + ' |')


def budget():
    mt = [m for m in matched() if m[5]['stand'] is not None and m[6].get('stand') is None]
    for bench in BENCHES:
        sub = [m for m in mt if m[0] == bench]
        for name, lo, hi in (('before (T window − 1 s → T window)', None, 'today'), ('window (T window → T pop)', 'today', 'pop'), ('pop-up (T pop → T stand)', 'pop', 'stand')):
            print(f'\n## {bench}, {name}: {len(sub)} matched waves (per-wave medians, then the median over waves)\n')
            print('| term | T | K | K − T |')
            print('| --- | --- | --- | --- |')
            for k in TERMS + ['hull', 'body'] + PLACE + ['a', 'pit', 'sM', 'sT', 'vW', 'aoc']:
                def span(m, rows):
                    a = m[5]['today'] - 1.0 if lo is None else m[5][lo]
                    b = m[5][hi]
                    # Only rows the rider lies on (prone, and the pop-up's push): the ledger books nothing for an upright body.
                    return med([value(r, k) for r in rows if a <= r['t'] < b and r['ph'] in ('prone', 'push')])
                tv = med([span(m, m[3]['q'].get(m[2], [])) for m in sub])
                kv = med([span(m, m[4]['q'].get(m[2], [])) for m in sub])
                n = 3 if k in ('Lz', 'Bz', 'xr', 'xk', 'A', 'wA', 'wF') else 1
                print(f'| {k} | {f(tv, n)} | {f(kv, n)} | {f(None if tv is None or kv is None else kv - tv, n)} |')


def every():
    """Every window, T and K apart: from each arm's own window opening to its pop (or + 2 s without a pop)."""
    for bench in BENCHES:
        for arm in ('T', 'K'):
            vals = {k: [] for k, _ in FIELDS}
            terms = {k: [] for k in TERMS + PLACE}
            n = 0
            for seed in (1, 2, 3):
                d = load(bench, arm, seed)
                if not d:
                    continue
                for w, s in d['sx'].items():
                    if s['today'] is None:
                        continue
                    n += 1
                    end = s['pop'] if s['pop'] is not None else s['today'] + 2.0
                    rows = [r for r in d['q'].get(w, []) if s['today'] <= r['t'] < end]
                    for k, _ in FIELDS:
                        vals[k].append(med([value(r, k) for r in rows]))
                    for k in terms:
                        terms[k].append(med([r.get(k) for r in rows]))
            print(f'{bench} {arm}: {n} windows; ' + ', '.join(f'{k} {f(med(v), m)}' for (k, m), v in zip(FIELDS, vals.values())))
            print('   ' + ', '.join(f'{k} {f(med(v), 3 if k in ("Lz", "Bz", "xr", "xk") else 1)}' for k, v in terms.items()))


def closure():
    for bench in BENCHES:
        for arm in ('T', 'K'):
            n = ok = apart = 0
            worst = 0.0
            for seed in (1, 2, 3):
                d = load(bench, arm, seed)
                if not d:
                    continue
                for rows in d['q'].values():
                    for r in rows:
                        # Booked only while the body lies (not upright: 'prone' and the pop-up's 'push'); rows with a substep
                        # solved apart (the contact infeasible, `pushBoard`) are counted apart.
                        if r.get('rCl') is None or r['ph'] not in ('prone', 'push'):
                            continue
                        if r['ap'] > 0:
                            apart += 1
                            continue
                        n += 1
                        lim = max(1.0, 0.01 * abs(r['mRid']))
                        ok += abs(r['rCl']) <= lim
                        worst = max(worst, abs(r['rCl']))
            print(f'{bench} {arm}: rCl within max(1 N.m, 1 % |mRid|) on {ok} of {n} lying rows with no substep apart; worst |rCl| {worst:.2f} N.m; {apart} rows with a substep apart left out')


def scripts():
    for seed in (1, 2, 3):
        for arm in ('T', 'K'):
            a = load('m8', arm, seed)
            b = load('m8', arm, seed, 'hisway')
            if not a or not b:
                continue
            ra = [{k: v for k, v in r.items() if k != 'script'} for w in sorted(a['q']) for r in a['q'][w] if r['ph'] != 'standing']
            rb = [{k: v for k, v in r.items() if k != 'script'} for w in sorted(b['q']) for r in b['q'][w] if r['ph'] != 'standing']
            same = sum(1 for x, y in zip(ra, rb) if x == y)
            print(f'm8 {arm} s{seed}: hisway\'s prone q rows equal none:straight\'s on {same} of {len(ra)} ({len(rb)} hisway)')


{'waves': waves, 'timeline': timeline, 'budget': budget, 'all': every, 'closure': closure, 'scripts': scripts}[CMD]()
