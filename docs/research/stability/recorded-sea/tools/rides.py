"""Reads the bench's rides, the full rows or the slim ones (`SLIM=on`), and compares arms ride by ride. Read only.

usage: rides.py <root> <control> <arm,arm,...> <seeds>      a line per arm, against the control on the same rides
       rides.py same <full root>/<arm> <slim root>/<arm> <seeds>   the slim rows against the full rows' own columns
<root>/<arm>/<T1|T2|C|S>/big_s<seed>.jsonl. The classes and the run-away are the felt-lean round's (its REGISTRATION.md section 7):
take-off: a fall before 2 s; stall: the median speed through the water under 6 m/s over the steps 36 to 18 before the fall;
balance: the game's own cause; run-away: a balance fall on T2 or a climb with the lean at 35 deg or more thirty steps before
the last standing step, toward the side it has on that step.
"""
import collections, json, os, statistics as st, sys

HZ = 60
CL = ['take-off', 'stall', 'balance', 'other', 'lasting']
REL = {'T1': 60, 'T2': 120}
med = st.median


def wrap(a):
    return (a + 180) % 360 - 180


class Ride:
    """One ride: the stick, speed, heading, roll, lean and reserve on every standing step since the stand."""
    __slots__ = ('st', 'v', 'h', 'r', 'b', 'q', 'cm', 'ch', 'fall', 'cause', 'grp', 'sc', 'P', 'k', 'cl')


def load(root, arm, seeds, groups=('T1', 'T2', 'C', 'S')):
    out = {}
    for grp in groups:
        for s in seeds:
            p = f'{root}/{arm}/{grp}/big_s{s}.jsonl'
            if not os.path.exists(p):
                continue
            D, full = {}, {}
            for l in open(p):
                k = l[9:l.find('"', 9)]
                if k not in ('ride', 'summary', 'f', 'o', 'c'):
                    continue
                r = json.loads(l)
                key = (r['script'], r['wave'])
                if k == 'ride':
                    D.setdefault(key, {})['ride'] = r
                elif k == 'summary':
                    D.setdefault(key, {})['sum'] = r
                elif r.get('tS') is not None and r['tS'] >= 0:
                    full.setdefault(key, {}).setdefault(round(r['tS'] * HZ), {})[k] = r
            for key, steps in full.items():
                n = 0
                while n in steps and 'o' in steps[n] and 'f' in steps[n]:
                    n += 1
                g = [steps[i] for i in range(n)]
                R = {'st': [x['f']['st'] for x in g], 'v': [x['f']['vW'] for x in g], 'h': [x['o']['hdg'] for x in g], 'r': [x['o']['roll'] for x in g],
                     'b': [x['o']['bank'] for x in g], 'q': [x['f'].get('res') for x in g]}
                if any('c' in x for x in g):
                    R['cm'] = [x['c']['m'] + 10 * x['c']['n'] if 'c' in x else -1 for x in g]
                    R['ch'] = [x['c']['th'] if 'c' in x else 0 for x in g]
                D.setdefault(key, {})['ride'] = R
            for (script, w), d in D.items():
                if 'sum' not in d or d['sum']['stand'] is None or 'ride' not in d:
                    continue
                x, r = Ride(), d['ride']
                for a in ('st', 'v', 'h', 'r', 'b', 'q'):
                    setattr(x, a, r[a])
                x.cm, x.ch = r.get('cm'), r.get('ch')
                x.fall, x.cause, x.grp, x.sc = d['sum']['fellAfterStand'], d['sum']['cause'], grp, script.split(':')[-1]
                x.P = next((i for i, a in enumerate(x.st) if a), None)
                x.k = 0 if x.P is None else 1 if x.st[x.P] > 0 else -1
                if x.fall is None or x.fall >= 8:
                    x.cl = 'lasting'
                elif x.fall < 2:
                    x.cl = 'take-off'
                else:
                    e = round(x.fall * HZ)
                    v = x.v[max(0, e - 36):e - 17]
                    x.cl = 'stall' if v and med(v) < 6 else 'balance' if x.cause == 'balance' else 'other'
                out[(grp, x.sc, s, w)] = x
    return out


def turned(x, i):
    """The heading change toward the stick `i` steps after it, deg; None once the rider is off."""
    if x.P is None or x.P + i >= len(x.h):
        return None
    return x.k * wrap(x.h[x.P + i] - x.h[x.P])


def runaway(x):
    if x.cl != 'balance' or x.grp not in ('T2', 'C') or len(x.b) < 31:
        return False
    side = 1 if x.b[-1] > 0 else -1
    return side * x.b[-31] >= 35


def mark(a, b, deg=5):
    """When the mean of a wave's left and right turns passes `deg`, s after the stick."""
    last = None
    for i in range(181):
        p, q = turned(a, i), turned(b, i)
        if p is None or q is None:
            return None
        m = (p + q) / 2
        if m >= deg:
            return i / HZ if not last or m == last else (i - (m - deg) / (m - last)) / HZ
        last = m
    return None


def climbed(x, deg=30):
    """When a climb's first rise has turned the board 30 deg up from where it began, s after the stand."""
    if not x.cm:
        return None
    base = None
    for i, (m, h) in enumerate(zip(x.cm, x.ch)):
        if m < 0 or m // 10 != 1:
            continue
        if base is None:
            base = h
        if h - base >= deg:
            return i / HZ
    return None


def line(name, A, C=None):
    """The arm's numbers; with a control, beside it on the rides both have."""
    keys = [k for k in A if C is None or k in C]
    A = {k: A[k] for k in keys}
    n = collections.Counter(x.cl for x in A.values())
    turns = {k: x for k, x in A.items() if k[0] != 'S'}
    out = {'rides': len(A), 'runaway': sum(runaway(x) for x in A.values()), 'balance': n['balance'], 'stall': n['stall'], 'take-off': n['take-off'], 'other': n['other'], 'lasting': n['lasting'],
           'balance by drive': {f'{g} {s}': sum(x.cl == 'balance' for k, x in A.items() if k[:2] == (g, s)) for g, s in sorted({k[:2] for k in A})}}
    if C is not None:
        for g in ('T1', 'T2'):
            for nm, i in (('+1.0', 60), ('+1.5', 90), ('rel+1', REL[g] + 60)):
                P = [(turned(A[k], i), turned(C[k], i)) for k in turns if k[0] == g and k[1] in ('left', 'right')]
                P = [a - b for a, b in P if a is not None and b is not None]
                out[f'{g} {nm}'] = (round(med(P), 2), len(P), sum(v > 0 for v in P)) if P else None
            P = [A[k].v[A[k].P + 90] - C[k].v[C[k].P + 90] for k in turns if k[0] == g and k[1] in ('left', 'right') and turned(A[k], 90) is not None and turned(C[k], 90) is not None]
            out[f'{g} speed'] = round(med(P), 3) if P else None
            M = []
            for k in turns:
                if k[0] == g and k[1] == 'left' and (g, 'right') + k[2:] in A:
                    e = (g, 'right') + k[2:]
                    a, b = mark(A[k], A[e]), mark(C[k], C[e])
                    if a is not None and b is not None:
                        M.append(a - b)
            out[f'{g} 5 deg'] = (round(med(M), 3), len(M)) if M else None
        P = [(climbed(A[k]), climbed(C[k])) for k in turns if k[0] == 'C']
        P = [a - b for a, b in P if a is not None and b is not None]
        out['climb 30 deg'] = (round(med(P), 3), len(P)) if P else None
        out['moves'] = dict(collections.Counter(f'{C[k].cl}>{A[k].cl}' for k in A if C[k].cl != A[k].cl))
        out['sooner'] = sum(1 for k in A if A[k].fall is not None and A[k].fall <= (C[k].fall if C[k].fall is not None else 99) - 0.25)
        out['later'] = sum(1 for k in A if C[k].fall is not None and C[k].fall <= (A[k].fall if A[k].fall is not None else 99) - 0.25)
    return out


def main():
    if sys.argv[1] == 'same':
        seeds = [int(v) for v in sys.argv[4].split(',')]
        (ra, aa), (rb, ab) = (p.rsplit('/', 1) for p in sys.argv[2:4])
        A, B = load(ra, aa, seeds), load(rb, ab, seeds)
        both = [k for k in A if k in B]
        far, bad = collections.Counter(), 0
        for k in both:
            a, b = A[k], B[k]
            if a.fall != b.fall or a.cl != b.cl or len(a.h) != len(b.h):
                bad += 1
                continue
            for c in ('st', 'v', 'h', 'r', 'b', 'q'):
                far[c] = max(far[c], max((abs(p - q) for p, q in zip(getattr(a, c), getattr(b, c)) if p is not None and q is not None), default=0))
        print(f'rides in both {len(both)} (only in one {len(A) + len(B) - 2 * len(both)}); another fall, class or length {bad}; largest difference {dict(far)}')
        sys.exit(1 if bad else 0)
    root, control, arms, seeds = sys.argv[1], sys.argv[2], sys.argv[3].split(','), [int(v) for v in sys.argv[4].split(',')]
    C = load(root, control, seeds)
    print(control, json.dumps(line(control, C)))
    for a in arms:
        print(a, json.dumps(line(a, load(root, a, seeds), C)))


if __name__ == '__main__':
    main()
