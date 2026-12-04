"""3.9c (3.9a's, the root moved to <scratch>/39f/read, or $RUNS): the shared loader for the `s`, `sx`, `f` and `summary` rows (REGISTRATION.md §2).

load(bench, variant, seeds=(1, 2, 3)) -> {
  'rides': {(seed, wave, script): [s rows sorted by t]},
  'sx': {(seed, wave, script): sx row}, 'sum': {(seed, wave, script): summary row}, 'f': {(seed, wave, script): [f rows]} (only with F=True)
}
A ride's s rows run from the cue to the first frame off. `standing(rows)` keeps the attached standing frames after the stand.
"""
import json
import math
import os
import statistics as st

S = os.environ.get('RUNS', '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/39f/read')
GROUP = {'b1': 'big', 'b2': 'big', 'm8': 'med'}
KMH = 3.6
G = 9.81


def path(bench, variant, seed):
    return f'{S}/{bench}/{variant}/{GROUP[bench]}_s{seed}.jsonl'


def load(bench, variant, seeds=(1, 2, 3), f=False):
    rides, sx, summ, frows = {}, {}, {}, {}
    for seed in seeds:
        p = path(bench, variant, seed)
        if not os.path.exists(p):
            continue
        for line in open(p):
            if line.startswith('{"kind":"s"'):
                d = json.loads(line)
                rides.setdefault((seed, d['wave'], d['script']), []).append(d)
            elif line.startswith('{"kind":"sx"'):
                d = json.loads(line)
                sx[(seed, d['wave'], d['script'])] = d
            elif line.startswith('{"kind":"summary"'):
                d = json.loads(line)
                summ[(seed, d['wave'], d['script'])] = d
            elif f and line.startswith('{"kind":"f"'):
                d = json.loads(line)
                frows.setdefault((seed, d['wave'], d['script']), []).append(d)
    for k in rides:
        rides[k].sort(key=lambda d: d['t'])
    return {'rides': rides, 'sx': sx, 'sum': summ, 'f': frows}


def standing(rows):
    return [d for d in rows if d['tS'] is not None and d['at'] == 1 and d['ph'] == 'standing']


def at(rows, t, tol=0.009):
    """The standing frame nearest tS t (within tol), else None."""
    best = None
    for d in rows:
        if d['tS'] is None:
            continue
        if best is None or abs(d['tS'] - t) < abs(best['tS'] - t):
            best = d
    return best if best is not None and abs(best['tS'] - t) <= tol and best['at'] == 1 and best['ph'] == 'standing' else None


def window(rows, a, b):
    return [d for d in standing(rows) if a - 1e-9 <= d['tS'] <= b + 1e-9]


def fell_at(info, key):
    s = info['sum'].get(key)
    return s['fellAfterStand'] if s else None


def cause(info, key):
    s = info['sum'].get(key)
    return s['cause'] if s else None


def med(xs):
    xs = [x for x in xs if x is not None and not (isinstance(x, float) and math.isnan(x))]
    return st.median(xs) if xs else float('nan')


def q(xs, p):
    xs = sorted(x for x in xs if x is not None and not (isinstance(x, float) and math.isnan(x)))
    if not xs:
        return float('nan')
    i = (len(xs) - 1) * p
    lo = math.floor(i)
    hi = math.ceil(i)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def mean(xs):
    xs = [x for x in xs if x is not None and not (isinstance(x, float) and math.isnan(x))]
    return sum(xs) / len(xs) if xs else float('nan')


def fmt(x, n=2, sign=False):
    if x is None or (isinstance(x, float) and math.isnan(x)):
        return '  -  '
    return (f'{x:+.{n}f}' if sign else f'{x:.{n}f}')
