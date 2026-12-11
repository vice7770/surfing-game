"""3.9k part 4's flat-water reader (REGISTRATION.md §4): D1 flat, D2 flat, D3, D4 flat from H1's rows, and today's paddling
from C1's rows (3.9i's lie, cruise and sprint).

  python3 -I flat.py <h1.jsonl> <c1.jsonl>
"""
import json
import math
import statistics as st
import sys


def rows(path):
    return [json.loads(l) for l in open(path) if l.strip()]


def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else None


def f(x, n=2):
    return '-' if x is None else f'{x:.{n}f}'


def decay(ts, xs):
    """Period from successive same-sign peaks; damping ratio from the mean log-decrement of successive same-sign peaks above 5 % of the first."""
    peaks = [(ts[i], xs[i]) for i in range(1, len(xs) - 1) if abs(xs[i]) >= abs(xs[i - 1]) and abs(xs[i]) > abs(xs[i + 1]) and xs[i - 1] * xs[i] > 0 and xs[i + 1] * xs[i] > 0]
    peaks = [p for p in peaks if abs(p[1]) > 1e-6]
    if not peaks:
        return None, None, 0
    first = abs(xs[0])
    keep = [p for p in peaks if abs(p[1]) >= 0.05 * first]
    pos = [p for p in keep if p[1] > 0]
    neg = [p for p in keep if p[1] < 0]
    periods, decs = [], []
    for side in (pos, neg):
        for a, b in zip(side, side[1:]):
            periods.append(b[0] - a[0])
            if abs(b[1]) > 0:
                decs.append(math.log(abs(a[1]) / abs(b[1])))
    T = st.mean(periods) if periods else None
    d = st.mean(decs) if decs else None
    zeta = d / math.sqrt(4 * math.pi ** 2 + d ** 2) if d is not None else None
    return T, zeta, len(keep)


def bare(R):
    b = [r for r in R if r['kind'] == 'bare']
    settle = [r for r in b if r['seg'] == 'settle']
    tail = [r for r in settle if r['t'] > 13]
    s = {k: st.mean(r[k] for r in tail) for k in ('pit', 'rol', 'cN', 'cM', 'cT', 'y')}
    print('## D4 flat: the board alone (H1 bare)')
    print(f"- settled (13-15 s): pitch {s['pit']:+.2f} deg, roll {s['rol']:+.2f} deg, bottom over the surface: nose {100*s['cN']:+.1f} cm, middle {100*s['cM']:+.1f} cm, tail {100*s['cT']:+.1f} cm")
    for seg, key in (('roll15', 'rol'), ('pitch10', 'pit'), ('heave5', 'y')):
        rr = [r for r in b if r['seg'] == seg and r['t'] > 0]
        ts = [r['t'] for r in rr]
        xs = [r[key] - s[key] for r in rr]
        T, z, n = decay(ts, xs)
        x0 = xs[0]
        e = next((t for t, x in zip(ts, xs) if abs(x) <= abs(x0) / math.e), None)
        signed = [x * (1 if x0 > 0 else -1) for x in xs]
        over = min(signed)
        tp = ts[signed.index(over)]
        # Amendment B1: with too few peaks, the damping ratio from the first overshoot, ln(OS) = -pi z / sqrt(1 - z^2), and the
        # damped period as twice the time to it (the release at t = 0).
        if over < 0:
            lo = math.log(-over / abs(x0))
            zo = -lo / math.sqrt(math.pi ** 2 + lo ** 2)
            print(f'  ({seg}: from the first overshoot, damping ratio {zo:.2f}, damped period {2 * tp:.2f} s, natural period {2 * tp * math.sqrt(1 - zo ** 2):.2f} s)')
        print(f'- {seg}: released {x0:+.3f} from settled; to 1/e in {f(e)} s; largest overshoot {-over / abs(x0) * 100 if over < 0 else 0:.1f} % of the release; period {f(T)} s, damping ratio {f(z, 3)} ({n} peaks over 5 % of the release); left at 2 s {xs[min(len(xs)-1, 119)]:+.4f}')


def duck(R):
    print('\n## D2 flat: the duck dive (H1 duck), his rider')
    print('| case | speed before, m/s | pitch before -> at 0.3 s | deck deepest | nose | tail | roll most | flips/s (large) | end, s after letting go | lying again, s after | join speed, m/s | kept | breath low |')
    print('|---|---|---|---|---|---|---|---|---|---|---|---|---|')
    for r in [r for r in R if r['kind'] == 'dkx']:
        print(f"| {r['seg']} | {f(r['speed0'])} | {f(r['pitch0'],1)} -> {f(r['pitch03'],1)} | {f(r['deck'])} | {f(r['nose'])} | {f(r['tail'])} | {f(r['rollMax'],0)} | {f(r['flips'],0)} ({f(r['flipsBig'],0)}) | {r['end']} {f(r['endAfterLetGo'])} | {f(r['lieAfterLetGo'])} | {f(r['joinV'])} | {r['kept']} | {f(r['brMin'])} |")
    print('\n## D3 flat: coming back up after letting go (H1 dk rows)')
    print('| case | deck depth at let-go +0 / +0.5 / +1 / +2 s, m | pitch, deg | net vertical water force, N (median let-go to hand-back) | its range |')
    print('|---|---|---|---|---|')
    for x in [r for r in R if r['kind'] == 'dkx']:
        rr = [r for r in R if r['kind'] == 'dk' and r['seg'] == x['seg']]
        hold, end = x['hold'], x['endAfterLetGo']
        def at(dt, k):
            c = min(rr, key=lambda r: abs(r['t'] - (hold + dt)))
            return c[k]
        up = [r['Fy'] for r in rr if hold <= r['t'] <= hold + (end or 0)]
        print(f"| {x['seg']} | {' / '.join(f(at(d, 'dM')) for d in (0, 0.5, 1, 2))} | {' / '.join(f(at(d, 'pit'), 1) for d in (0, 0.5, 1, 2))} | {f(med(up), 0)} | {f(min(up), 0) if up else '-'} to {f(max(up), 0) if up else '-'} |")


def falls(R):
    print('\n## D1 flat: the swim back (H1 fall), s from the separation')
    print('| fall | script | chest-board at separation, m | grab | on (kind) | lying | re-falls | leash peak, N | breath low | swim speed through water (2-20 s, median), m/s |')
    print('|---|---|---|---|---|---|---|---|---|---|')
    for x in [r for r in R if r['kind'] == 'fwx']:
        rr = [r for r in R if r['kind'] == 'fw' and r['seg'] == x['seg'] and r.get('sv') is not None and x['tSep'] is not None and r['t'] - x['tSep'] >= 2]
        print(f"| {x['fall']} | {x['script']} | {f(x['dSep'])} | {f(x['grab'])} | {f(x['on'])} ({x['onKind'] or '-'}) | {f(x['lie'])} | {x['reFalls']} | {f(x['ltMax'],0)} | {f(x['brMin'])} | {f(med([r['sv'] for r in rr]))} |")


def paddle(C):
    q = [r for r in C if r['kind'] == 'q']
    print("\n## Today's paddling on still water (C1's rows = 3.9i's), the segment's second half")
    print('| segment | ground speed, m/s (km/h) | pitch, deg | nose bottom over the surface, cm | tail, cm |')
    print('|---|---|---|---|---|')
    for seg, a, b in (('lie', 4, 8), ('cruise', 14, 20), ('sprint', 23, 26)):
        rr = [r for r in q if r['seg'] == seg and a < r['t'] <= b]
        v = med([r['vG'] for r in rr])
        print(f"| {seg} ({a}-{b} s) | {f(v)} ({f(v*3.6,1)}) | {f(med([r['pit'] for r in rr]),1)} (range {f(min(r['pit'] for r in rr),1)} to {f(max(r['pit'] for r in rr),1)}) | {f(100*med([r['cN'] for r in rr]),1)} (range {f(100*min(r['cN'] for r in rr),1)} to {f(100*max(r['cN'] for r in rr),1)}) | {f(100*med([r['cT'] for r in rr]),1)} |")


if __name__ == '__main__':
    R = rows(sys.argv[1])
    bare(R)
    duck(R)
    falls(R)
    if len(sys.argv) > 2:
        paddle(rows(sys.argv[2]))
