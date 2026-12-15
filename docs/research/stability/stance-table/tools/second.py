"""R3: the second reader (REGISTRATION.md §8). It shares no code with load.py or cp1.py: its own loader (frames numbered
from the stand, 60 a second), its own fall list, its own readings. It recounts every number cp1.py wrote and compares.
usage: python3 -I second.py <runs root> <seeds, 1-5> <main-<tag>.json>"""
import glob
import json
import sys
from statistics import median

root, span, ref = sys.argv[1:4]
lo, hi = (int(x) for x in span.split('-'))
BIG = float('inf')
WANT = {'f': 'sc st vW yaw crs res lim'.split(), 'o': 'hdg roll rail bank'.split(), 'w': 'hd le lr lv lf cH'.split()}


class Ride:
    def __init__(self):
        self.fr = {}
        self.through = {}
        self.fall = self.why = self.stood = None

    def get(self, n, what):
        x = self.fr.get(n)
        return None if x is None else x.get(what)

    def series(self, what, a, b):
        return [(n, self.fr[n][what]) for n in sorted(self.fr) if a <= n <= b]


rides = {}
for group in ('R', 'T1', 'T2', 'S'):
    for seed in range(lo, hi + 1):
        for path in glob.glob(f'{root}/{group}/big_s{seed}.jsonl'):
            for line in open(path):
                row = json.loads(line)
                name = row.get('script')
                if name is None or name == 'none:straight':
                    continue
                parts = name.split(':')
                who, drive = (parts[1], parts[2]) if parts[0] == 'way' else ('let go', (parts + ['straight'])[1])
                ride = rides.setdefault((group, who, drive, seed, row['wave']), Ride())
                if row['kind'] == 'summary':
                    ride.stood, ride.fall, ride.why = row['stand'], row['fellAfterStand'], row['cause']
                    continue
                if 'tS' not in row:
                    continue
                n = round(row['tS'] * 60)
                if row['kind'] == 'f' and row['at'] == 1:
                    ride.through[row['tS']] = row['vW']
                if row['kind'] == 'f' and (row['at'] != 1 or row['ph'] != 'standing'):
                    continue
                if row['kind'] in WANT:
                    ride.fr.setdefault(n, {}).update({x: row[x] for x in WANT[row['kind']]})
                elif row['kind'] == 'b':
                    ride.fr.setdefault(n, {})['weight'] = row['mr'] * 9.81
rides = {k: r for k, r in rides.items() if r.stood is not None}
for r in rides.values():
    r.fr = {n: x for n, x in r.fr.items() if 'vW' in x and 'hdg' in x and 'le' in x}
    if r.fall is None:
        r.kind = 'lasting'
    elif r.fall < 2:
        r.kind = 'take-off'
    else:
        late = [v for t, v in r.through.items() if r.fall - 0.6005 < t < r.fall - 0.2995]
        r.kind = 'stall' if late and median(late) < 6 and r.fall <= 8 else ('balance' if r.why == 'balance' else 'other')
    r.press = min((n for n, x in r.fr.items() if x['st'] != 0), default=None)
    r.sign = 0 if r.press is None else (1 if r.fr[r.press]['st'] > 0 else -1)
    r.held = min((n for n, x in r.fr.items() if x['sc'] > 0), default=None)
    r.gone = None if r.held is None else min((n for n, x in r.fr.items() if n > r.held and x['sc'] == 0), default=None)

got = {}
FIVE = ('normal', 'medium', 'tuck', 'compress', 'snap')


def mid(v):
    v = list(v)
    return median(v) if v else None


def dif(a, b):
    return [0 if x == y else x - y for x, y in zip(a, b)]


def some(group, who, drives):
    return {k[2:]: r for k, r in rides.items() if k[0] == group and k[1] == who and k[2] in drives}


def arc(r, n0, n1, what='hdg'):
    a, b = r.get(n0, what), r.get(n1, what)
    if a is None or b is None:
        return None
    d = b - a
    while d > 180:
        d -= 360
    while d < -180:
        d += 360
    return r.sign * d


def after(sec, what='hdg'):
    return lambda r: None if r.press is None else arc(r, r.press, r.press + round(60 * sec), what)


def level(sec, what, signed=True, length=None):
    def g(r):
        if r.press is None:
            return None
        v = r.get(r.press + round(60 * (sec + (length or 0))), what)
        return None if v is None else v * (r.sign if signed else 1)
    return g


def first5(r):
    if r.press is None:
        return None
    for n in range(r.press, r.press + 181):
        a = arc(r, r.press, n)
        if a is not None and a >= 5:
            return (n - r.press) / 60
    return BIG


def top_rate(r):
    if r.press is None or r.press + 90 not in r.fr:
        return None
    return max(r.sign * v for _, v in r.series('yaw', r.press, r.press + 90))


def low(r, part=False):
    if r.press is None or r.press + 90 not in r.fr:
        return None
    z = min((r.fr[n]['res'], r.fr[n]['lim']) for n in r.fr if r.press <= n <= r.press + 90)
    return z[1] if part else z[0]


def table(key, group, fn, sides):
    for who in FIVE:
        for side, drives in sides.items():
            mine = {k: fn(r) for k, r in some(group, who, drives).items()}
            mine = {k: v for k, v in mine.items() if v is not None}
            got[f'{key}|{who}|{side}|own'], got[f'{key}|{who}|{side}|n'] = mid(mine.values()), len(mine)
            if who != 'normal':
                base = {k: fn(r) for k, r in some(group, 'normal', drives).items()}
                both = [k for k in mine if base.get(k) is not None]
                got[f'{key}|{who}|{side}|pairs'] = len(both)
                got[f'{key}|{who}|{side}|diff'] = mid(dif([mine[k] for k in both], [base[k] for k in both]))


SIDES = {'left': ['left'], 'right': ['right'], 'both': ['left', 'right']}
BOTH = {'both': ['left', 'right']}
for sec in (0.4, 0.6, 1.0, 1.5):
    table(f'hdg T2 +{sec}', 'T2', after(sec), SIDES)
table('hdg T1 +1.5', 'T1', after(1.5), SIDES)
table('crs T2 +1.0', 'T2', after(1.0, 'crs'), SIDES)
table('five T2', 'T2', first5, SIDES)
for group in ('T1', 'T2'):
    table(f'peak {group}', group, top_rate, SIDES)
    table(f'vW {group} P', group, level(0, 'vW', False), BOTH)
    table(f'vW {group} +1.5', group, level(1.5, 'vW', False), BOTH)
    table(f'vW {group} R+2', group, level(2, 'vW', False, 1 if group == 'T1' else 2), BOTH)
    table(f'bar {group}', group, low, BOTH)
    for who in FIVE:
        for r in some(group, who, ['left', 'right']).values():
            if low(r) is not None:
                got[f'lim {group}|{who}|{low(r, True)}'] = got.get(f'lim {group}|{who}|{low(r, True)}', 0) + 1
for what in ('bank', 'roll', 'rail'):
    table(f'{what} T2 +1.0', 'T2', level(1.0, what), SIDES)

# the stick thrown across


def turns(r):
    if r.press is None or r.press + 60 not in r.fr:
        return None
    x = r.press + 60
    for n in range(x, x + 179):
        v = [r.get(n + j, 'yaw') for j in (0, 1, 2)]
        if None not in v and max(r.sign * u for u in v) <= 0:
            return (n - x) / 60
    return BIG


def home(r):
    t = turns(r)
    if t in (None, BIG):
        return t
    x = r.press + 60
    return next(((n - x) / 60 for n in range(x + round(60 * t) + 1, x + 181) if n in r.fr and arc(r, x, n) <= 0), BIG)


def run_on(r):
    t = turns(r)
    if t is None:
        return None
    x = r.press + 60
    return max(arc(r, x, n) for n in r.fr if x <= n <= x + min(180, 60 * t) + 1e-6)


ACROSS = {'rev': ['rev'], 'revR': ['revR'], 'both': ['rev', 'revR']}
table('old way', 'T1', turns, ACROSS)
table('back', 'T1', home, ACROSS)
table('past X', 'T1', run_on, ACROSS)
for who in FIVE:
    v = some('T1', who, ['rev', 'revR']).values()
    got[f'thrown|{who}|up'] = sum(turns(r) is not None for r in v)
    got[f'thrown|{who}|turns'] = sum(turns(r) not in (None, BIG) for r in v)
    got[f'thrown|{who}|gets back'] = sum(home(r) not in (None, BIG) for r in v)


# the falls and the deep leans


def leans(r):
    """Runs of the lean past 45, cut where it comes back under 30."""
    end = r.fall * 60 if r.fall is not None else None
    ns = sorted(r.fr)
    out, i, last = [], 0, -999
    while i < len(ns):
        n = ns[i]
        if abs(r.fr[n]['bank']) < 45:
            i += 1
            continue
        if n - last <= 30 or (end is not None and n > end - 24 + 0.01):
            last = n
            i += 1
            continue
        j = i
        while j < len(ns) and abs(r.fr[ns[j]]['bank']) >= 30:
            if abs(r.fr[ns[j]]['bank']) >= 45:
                last = ns[j]
            j += 1
        if j == len(ns) or (end is not None and ns[j] > end - 12 + 0.01):
            out.append('over' if end is None else 'fell')
            break
        out.append('back')
        i = j
    return out


for lab, group, drives, length in (('T1 left, right', 'T1', ['left', 'right'], 60), ('T2 left, right', 'T2', ['left', 'right'], 120), ('T1 rev, revR', 'T1', ['rev', 'revR'], 120)):
    for who in FIVE:
        v = [r for r in some(group, who, drives).values()]
        e = [leans(r) for r in v]
        flat = [x for y in e for x in y]
        got.update({f'deep|{lab}|{who}|leans': len(flat), f'deep|{lab}|{who}|rides': sum(bool(y) for y in e), f'deep|{lab}|{who}|back': flat.count('back'),
                    f'deep|{lab}|{who}|fell': flat.count('fell'), f'deep|{lab}|{who}|over': flat.count('over')})
        z = [(r.fall * 60, r.press, r.kind) for r in v if r.fall is not None and r.press is not None]
        got[f'where|{lab}|{who}|early'] = sum(p - .01 <= t < 120 - .01 for t, p, _ in z)
        bal = [(t, p + length) for t, p, c in z if c == 'balance']
        got[f'where|{lab}|{who}|in'] = sum(t <= q + .01 for t, q in bal)
        got[f'where|{lab}|{who}|after'] = sum(q + .01 < t <= q + 120.01 for t, q in bal)
        got[f'where|{lab}|{who}|late'] = sum(t > q + 120.01 for t, q in bal)
KINDS = ('take-off', 'stall', 'balance', 'other', 'lasting')
for group, drive in (('T1', 'left'), ('T1', 'right'), ('T1', 'rev'), ('T1', 'revR'), ('T2', 'left'), ('T2', 'right'), ('S', 'straight')):
    for who in FIVE:
        v = [r.kind for r in some(group, who, [drive]).values()]
        for c in KINDS:
            got[f'falls|{group} {drive}|{who}|{c}'] = v.count(c)
for who in FIVE:
    a = [r for r in some('T2', who, ['left', 'right']).values() if r.press is not None]
    b = [r for r in some('T1', who, ['left', 'right']).values() if r.press is not None]
    for nme, v, n in (('press', a, 0), ('t2_04', a, 24), ('t2_06', a, 36), ('t2_10', a, 60), ('t2_15', a, 90), ('t1_15', b, 90), ('t1_r2', b, 180), ('t2_r2', a, 240)):
        got[f'up|{who}|{nme}'] = sum(r.press + n in r.fr for r in v)

# into each stance
for who in FIVE:
    v = [r for r in some('S', who, ['straight']).values() if 180 in r.fr]
    got[f'into|{who}|rides'] = len(v)
    got[f'into|{who}|target'] = mid(r.fr[42]['hd'] for r in v if 42 in r.fr)
    got[f'into|{who}|depth'] = mid(median(-x for _, x in r.series('le', 60, 180)) for r in v)
    got[f'into|{who}|height'] = mid(median(x for _, x in r.series('cH', 60, 180)) for r in v)
    t = []
    for r in v:
        if r.held is not None:
            aim = 0.9 * r.fr[r.held + 30]['hd']
            t.append(next(((n - r.held) / 60 for n, x in r.series('le', r.held, r.held + 180) if -x >= aim), BIG))
    got[f'into|{who}|t90'] = mid(t)

# the rise
PARTS = ('half', 'tall', 'top', 'topH', 'set', 'aim up', 'aim settled', 'lv', 'load max', 'load min')
for drive in ('straight', 'left', 'right'):
    acc = {p: [] for p in PARTS}
    for r in some('R', 'let go', [drive]).values():
        g = r.gone
        if g is None:
            continue
        depth = {n - g: -x for n, x in r.series('le', g, g + 200)}
        aim = {n - g: x for n, x in r.series('lr', g, g + 180)}
        z = depth[0]
        half = next((n for n in sorted(depth) if n <= 180 and depth[n] <= z / 2), None)
        tall = next((n for n in sorted(depth) if n <= 180 and depth[n] <= z / 10), None)
        acc['half'].append(BIG if half is None else half / 60)
        acc['tall'].append(BIG if tall is None else tall / 60)
        if 90 in depth:
            least = min(depth[n] for n in depth if n <= 90)
            acc['top'].append(min(n for n in depth if n <= 90 and depth[n] == least) / 60)
            acc['topH'].append(-least)
        if 120 in depth and tall is not None:
            m = median(depth[n] for n in depth if 90 <= n <= 120)
            acc['set'].append(next((n / 60 for n in range(tall, 181) if all(n + j in depth and abs(depth[n + j] - m) <= 0.02 for j in range(19))), BIG))
        up = next((n for n in sorted(aim) if aim[n] >= 0), None)
        acc['aim up'].append(BIG if up is None else up / 60)
        if up is not None and 120 in depth:
            acc['aim settled'].append(next((n / 60 for n in sorted(aim) if n > up and aim[n] <= 0.004), BIG))
        if 60 in depth:
            acc['lv'].append(max(x for _, x in r.series('lv', g, g + 60)))
            force = [r.fr[n]['lf'] / r.fr[n]['weight'] for n in r.fr if g <= n <= g + 60]
            acc['load max'].append(max(force))
            acc['load min'].append(min(force))
    for p in PARTS:
        got[f'rise|{drive}|{p}'], got[f'rise|{drive}|{p}|n'] = mid(acc[p]), len(acc[p])
    mine = some('R', 'let go', [drive])
    group = 'S' if drive == 'straight' else 'T1'
    for lab, who, base in (('let go', 'let go', mine), ('compress', 'compress', some(group, 'compress', [drive])), ('normal', 'normal', some(group, 'normal', [drive]))):
        v = [base[k] for k in mine if k in base]
        for c in KINDS:
            got[f'rise falls|{drive}|{lab}|{c}'] = sum(r.kind == c for r in v)
        got[f'rise falls|{drive}|{lab}|2 s'] = sum(r.fall is not None and 1 <= r.fall <= 3 for r in v)
        if lab == 'let go':
            continue
        for sec in (0.25, 0.5, 1.0, 1.5, 2.0, 3.0):
            n = 60 + round(60 * sec)
            d = [r.fr[n]['vW'] - base[k].fr[n]['vW'] for k, r in mine.items() if k in base and n in r.fr and n in base[k].fr]
            got[f'rise vW|{drive}|{lab}|+{sec}'], got[f'rise vW|{drive}|{lab}|+{sec}|n'] = mid(d), len(d)
pot = []
for (group, who, drive, *wave), r in rides.items():
    if group != 'R' or r.gone is None:
        continue
    g = r.gone
    ns = [n for n in sorted(r.fr) if g <= n <= g + 60]
    aim = [r.fr[n]['lr'] for n in ns]
    quick = max([60 * (y - x) / (m - n) for n, m, x, y in zip(ns, ns[1:], aim, aim[1:])] or [0])
    held = rides.get(('S' if drive == 'straight' else 'T1', 'compress', drive, *wave))
    pot.append((drive, 'lost' if quick > 0.65 else 'held', next(((n - g) / 60 for n, x in zip(ns, aim) if x >= aim[0] / 10), BIG),
                next(((n - g) / 60 for n in ns if r.fr[n]['le'] >= r.fr[g]['le'] / 10), BIG), min(r.fr[n]['lf'] / r.fr[n]['weight'] for n in ns),
                r.fall is not None and 60 * r.fall <= g + 120.01, held is not None and held.fall is not None and held.fall <= 3))
for drive in ('straight', 'left', 'right', 'all'):
    for lab in ('held', 'lost'):
        v = [x for x in pot if x[1] == lab and drive in (x[0], 'all')]
        got[f'limit|{drive}|{lab}|n'] = len(v)
        for i, nme in ((2, 'aim 90'), (3, 'leg 90'), (4, 'force')):
            got[f'limit|{drive}|{lab}|{nme}'] = mid(x[i] for x in v)
        got[f'limit|{drive}|{lab}|falls'], got[f'limit|{drive}|{lab}|held falls'] = sum(x[5] for x in v), sum(x[6] for x in v)
READ = {**{f'hdg +{s}': after(s) for s in (0.4, 0.6, 1.0, 1.5)}, 'crs +1.0': after(1.0, 'crs'), 'five': first5, 'peak': top_rate, 'bank +1.0': level(1.0, 'bank'), 'roll +1.0': level(1.0, 'roll')}
for key, fn in READ.items():
    for side, drives in SIDES.items():
        mine = {k: fn(r) for k, r in some('R', 'let go', drives).items()}
        mine = {k: v for k, v in mine.items() if v is not None}
        got[f'rise turn|{key}|{side}|own'], got[f'rise turn|{key}|{side}|n'] = mid(mine.values()), len(mine)
        for who in ('compress', 'normal'):
            base = {k: fn(r) for k, r in some('T1', who, drives).items()}
            both = [k for k in mine if base.get(k) is not None]
            got[f'rise turn|{key}|{side}|{who}'], got[f'rise turn|{key}|{side}|{who}|n'] = mid(dif([mine[k] for k in both], [base[k] for k in both])), len(both)

theirs = json.load(open(ref))
bad = []
for k, v in theirs.items():
    g = got.get(k, 'missing')
    g = None if g is not None and g != g else 'inf' if g == BIG else g
    if not (g == v or (isinstance(g, (int, float)) and isinstance(v, (int, float)) and abs(g - v) <= 0.0006)):
        bad.append((k, v, g))
extra = [k for k, v in got.items() if k not in theirs and v not in (None, 0)]
print(f'R3: {len(rides)} rides; {len(theirs)} numbers in {ref.split("/")[-1]}, {len(theirs) - len(bad)} the same, {len(bad)} not; {len(extra)} only here')
for x in bad[:40]:
    print('  ', x)
print('   only here:', extra[:10])
