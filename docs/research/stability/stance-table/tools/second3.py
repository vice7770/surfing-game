"""R3 for rows.py's numbers (REGISTRATION.md §8 and amendment 6): its own loader, falls, readings and resampling; nothing shared with
load.py, across.py or rows.py. The intervals are drawn again with numpy-free code and another seed, so they may differ a little.
usage: python3 -I second3.py <runs root> <rows.json>"""
import json
import os
import random
import sys
from statistics import mean, median, stdev

root, ref = sys.argv[1:3]
NONE = float('inf')
FIVE = ('normal', 'medium', 'compress', 'tuck', 'snap')
B = {}  # (group, stance, drive) -> {(seed, wave): ride}
for group, seeds in (('T1', '12345'), ('T2', '12345'), ('C', '12345'), ('S', '123456'), ('I', '123'), ('H', '123'), ('P', '123'), ('R', '123'), ('L', '45678')):
    for seed in seeds:
        here = {}
        for line in open(f'{root}/{group}/big_s{seed}.jsonl'):
            kind = line.split('"', 4)[3]
            if kind not in ('f', 'o', 'b', 'w', 'x', 'summary'):
                continue
            x = json.loads(line)
            r = here.setdefault((x['script'], x['wave']), {'n': {}, 'v': []})
            if kind == 'summary':
                r['sum'] = x
                continue
            q = r['n'].setdefault(round(60 * x['tS']), {})
            if kind == 'f' and x['at'] == 1:
                r['v'].append((x['tS'], x['vW']))
                if x['ph'] == 'standing':
                    q.update(st=x['st'], vW=x['vW'], res=x['res'], yaw=x['yaw'])
            elif kind == 'o':
                q['hdg'] = x['hdg']
            elif kind == 'w':
                q['w'] = 1
            elif kind == 'b':
                q.update(fv=x['fv'], ff=x['ff'], fh=x['fh'], aoc=x['aoc'], wet=sum(c * c for c in x['Fhd']) > 1)
            elif kind == 'x':
                q.update(hk=x['hk'], hs=x['hs'], pp=x['pp'])
        for (script, wave), r in here.items():
            s = r.get('sum')
            if s is None or s['stand'] is None:
                continue
            r['n'] = {n: q for n, q in sorted(r['n'].items()) if 'st' in q and 'hdg' in q and 'w' in q}
            t = r['fall'] = s['fellAfterStand']
            near = [v for a, v in r['v'] if t is not None and t - 0.6005 < a < t - 0.2995]
            r['kind'] = 'lasting' if t is None else 'take-off' if t < 2 else 'stall' if near and median(near) < 6 and t <= 8 else 'balance' if s['cause'] == 'balance' else 'other'
            r['p'] = next((n for n, q in r['n'].items() if q['st'] != 0), None)
            r['side'] = None if r['p'] is None else (1 if r['n'][r['p']]['st'] > 0 else -1)
            w = script.split(':')
            who, drive = ('let go', (w + ['straight'])[1]) if w[0] == 'release0' else w[1:] if len(w) == 3 else (None, None)
            if who is None:
                continue
            B.setdefault((group, who, drive), {})[int(seed), wave] = r

# which way of heading counts as "toward the stick": the sign in which normal's board has gone after 1.5 s of held stick
trial = []
for d in ('left', 'right'):
    for r in B['T2', 'normal', d].values():
        if r['p'] is not None and r['p'] + 90 in r['n']:
            trial.append(r['side'] * ((r['n'][r['p'] + 90]['hdg'] - r['n'][r['p']]['hdg'] + 540) % 360 - 180))
SGN = 1 if median(trial) > 0 else -1


def toward(r, a, b):
    n = r['n']
    return None if a not in n or b not in n else SGN * r['side'] * ((n[b]['hdg'] - n[a]['hdg'] + 540) % 360 - 180)


def head(sec):
    return lambda r: None if r['p'] is None else toward(r, r['p'], r['p'] + round(60 * sec))


def reach(deg):
    def g(r):
        p = r['p']
        if p is None:
            return None
        for n in r['n']:
            if p <= n <= p + 180 and toward(r, p, n) >= deg:
                return (n - p) / 60
        return NONE
    return g


def fastest(r):
    p = r['p']
    if p is None or p + 90 not in r['n']:
        return None
    return max(YAW * r['side'] * q['yaw'] for n, q in r['n'].items() if p <= n <= p + 90)


YAW = 1
z = [x for d in ('left', 'right') for x in map(fastest, B['T2', 'normal', d].values()) if x is not None]
YAW = -1
if median(z) > median([x for d in ('left', 'right') for x in map(fastest, B['T2', 'normal', d].values()) if x is not None]):
    YAW = 1


def thrown(r):
    p = r['p']
    if p is None or p + 60 not in r['n'] or p + 120 not in r['n'] or toward(r, p, p + 60) < 5:
        return None
    return toward(r, p + 60, p + 120)


def bar(a, b):
    return lambda r: None if 60 * b not in r['n'] else min(q['res'] for n, q in r['n'].items() if 60 * a <= n <= 60 * b)


def tbar(r):
    p = r['p']
    return None if p is None or p + 90 not in r['n'] else min(q['res'] for n, q in r['n'].items() if p <= n <= p + 90)


def speed(sec):
    return lambda r: r['n'].get(60 * sec, {}).get('vW')


def later(r):
    return None if r['p'] is None else r['n'].get(r['p'] + 180, {}).get('vW')


def lost(r):
    return int(r['kind'] == 'balance')


def face(sec, high):
    def g(r):
        q = r['n'].get(60 * sec)
        return None if q is None or q.get('fv') != 1 else q['ff'] * (q['fh'] if high else 1)
    return g


got = {}


def compare(key, mine, his, fn, avg=False):
    """mine, his: lists of (group, stance, drive), matched in order."""
    m = mean if avg else median
    by = {}
    xs, cs = [], []
    for a, b in zip(mine, his):
        for k, r in B[a].items():
            if k in B[b]:
                x, c = fn(r), fn(B[b][k])
                if x is None or c is None or x == NONE or c == NONE:
                    continue
                xs.append(x); cs.append(c); by.setdefault(k, []).append(x - c)
    got[key + '|n'] = len(xs)
    if not xs:
        return
    every = [d for v in by.values() for d in v]
    seeds = [m([d for k, v in by.items() if k[0] == s for d in v]) for s in sorted({k[0] for k in by})]
    sd = stdev(seeds) if len(seeds) > 1 else None
    lo = hi = None
    if len(by) >= 3:
        v, rng = list(by.values()), random.Random(7)
        draws = sorted(m([d for _ in v for d in v[int(rng.random() * len(v))]]) for _ in range(10000))
        lo, hi = draws[249], draws[9749]
    got.update({key + '|x': m(xs), key + '|ref': m(cs), key + '|diff': m(every), key + '|sd': sd, key + '|lo': lo, key + '|hi': hi})


LR = ('left', 'right')
ACROSS = ('rev', 'revR')
CL = ('climb', 'climb1')
ST = ('straight',)
TABLE = [('balance falls a ride, stick 1 s', lost, 'T1', LR), ('balance falls a ride, stick 2 s', lost, 'T2', LR), ('balance falls a ride, stick thrown across', lost, 'T1', ACROSS), ('balance falls a ride, climbs', lost, 'C', CL),
         ('time to 5 deg (s)', reach(5), 'T2', LR), ('time to 30 deg (s)', reach(30), 'T2', LR), ('heading +1.0 s', head(1), 'T2', LR), ('heading +1.5 s', head(1.5), 'T2', LR), ('peak turn rate', fastest, 'T2', LR),
         ('1.0 s after the throw', thrown, 'T1', ACROSS), ('speed 2 s after the 1 s turn', later, 'T1', LR), ('speed, straight, at 4 s', speed(4), 'S', ST), ('speed, straight, at 6 s', speed(6), 'S', ST),
         ('lowest bar in the 1 s turn', tbar, 'T1', LR), ('lowest bar in the 2 s turn', tbar, 'T2', LR), ('lowest bar, straight, 1 to 3 s', bar(1, 3), 'S', ST)]
for key, a, b in [(s, s, 'normal') for s in FIVE[1:]] + [('compress-crouch', 'compress', 'medium')]:
    for lab, fn, g, ds in TABLE:
        compare(f'{key}|{lab}', [(g, a, d) for d in ds], [(g, b, d) for d in ds], fn, fn is lost)
for s in FIVE:
    for lab, g, ds in (('balance 1 s', 'T1', LR), ('balance 2 s', 'T2', LR), ('balance across', 'T1', ACROSS), ('balance climbs', 'C', CL), ('balance straight', 'S', ST)):
        v = [lost(r) for d in ds for r in B[g, s, d].values()]
        got[f'own|{s}|{lab}'], got[f'own|{s}|{lab}|of'] = sum(v), len(v)
    for lab, fn, g, ds in (('to 5 deg', reach(5), 'T2', LR), ('to 30 deg', reach(30), 'T2', LR), ('heading +1.0', head(1), 'T2', LR), ('heading +1.5', head(1.5), 'T2', LR), ('peak', fastest, 'T2', LR), ('speed 2 s after', later, 'T1', LR),
                           ('speed at 4 s', speed(4), 'S', ST), ('turn bar', tbar, 'T1', LR), ('straight bar', bar(1, 3), 'S', ST)):
        v = [x for d in ds for x in map(fn, B[g, s, d].values()) if x is not None]
        got[f'own|{s}|{lab}'], got[f'own|{s}|{lab}|n'], got[f'own|{s}|{lab}|reach'] = median(v), len(v), sum(x != NONE for x in v)
    for g, d in (('C', 'climb'), ('C', 'climb1'), ('S', 'straight')):
        v = B[g, s, d].values()
        for k in ('take-off', 'stall', 'balance', 'other', 'lasting'):
            got[f'end|{d}|{s}|{k}'] = sum(r['kind'] == k for r in v)
        c = 0
        for r in v:
            if r['kind'] == 'stall':
                n = min(r['n'], key=lambda m: abs(m - 60 * (r['fall'] - 0.5)))
                c += r['n'][n].get('fv') != 1 or r['n'][n]['aoc'] < 0
        got[f'end|{d}|{s}|gone'] = c


def falls(key, mine, his, start, stop):
    c = [0, 0, 0, 0]
    for a, b in zip(mine, his):
        for k, r in B[a].items():
            z = B[b].get(k)
            if z is None or start(r) not in r['n'] or start(z) not in z['n']:
                continue
            i, j = (w['fall'] is not None and 60 * w['fall'] < stop(w) + 0.01 for w in (r, z))
            c[0 if i and not j else 1 if j and not i else 2 if i else 3] += 1
    for n, x in zip(('only', 'other', 'both', 'neither'), c):
        got[f'{key}|{n}'] = x


for g, d, lab in (('H', 'hand', 'The hand'), ('P', 'pump', 'The front pump')):
    for s in FIVE[:3]:
        a, b, key = [(g, s, d)], [('S', s, 'straight')], f'{lab}|{s}'
        falls(key, a, b, lambda r: 60, lambda r: 480)
        for t in (2, 4, 6):
            compare(f'{key}|speed at {t} s', a, b, speed(t))
        compare(f'{key}|lowest bar, 1 to 5 s', a, b, bar(1, 5))
        if g == 'H':
            v = [(r, B[b[0]][k]) for k, r in B[a[0]].items() if 60 in r['n']]
            got[f'hand|{s}|rides'] = len(v)
            got[f'hand|{s}|side'] = sum(any(q.get('hs') for q in r['n'].values()) for r, _ in v)
            got[f'hand|{s}|wet'] = sum(any(q.get('hk') == 1 and q['wet'] for q in r['n'].values()) for r, _ in v)
            got[f'hand|{s}|same'] = sum([(n, q['vW']) for n, q in r['n'].items()] == [(n, q['vW']) for n, q in z['n'].items()] for r, z in v)
        else:
            for t in (2, 3, 4, 5, 6):
                compare(f'pump|{s}|speed|{t}', a, b, speed(t))
                compare(f'pump|{s}|share of the face|{t}', a, b, face(t, False))
                compare(f'pump|{s}|height on the face (m)|{t}', a, b, face(t, True))
            by = {}
            for k, r in B[a[0]].items():
                o = B[b[0]][k]['n']
                for i, n in enumerate([n for n, q in r['n'].items() if q.get('pp') == 1], 1):
                    if n + 60 in r['n'] and n in o and n + 60 in o:
                        by.setdefault(i, []).append(r['n'][n + 60]['vW'] - o[n + 60]['vW'] - (r['n'][n]['vW'] - o[n]['vW']))
            for i in range(1, 7):
                got[f'press|{s}|{i}'], got[f'press|{s}|{i}|n'] = median(by[i]) if i in by else None, len(by.get(i, []))
for s in FIVE[1:]:
    a, b, key = [('I', s, 'inout')], [('S', s, 'straight')], f'Let go, straight|{s}'
    falls(key, a, b, lambda r: 240, lambda r: 360)
    v = [r['fall'] - 4 for r in B[a[0]].values() if r['fall'] is not None and r['fall'] <= 6 and any(n >= 240 for n in r['n'])]
    got[key + '|fall after'] = median(v) if v else None
    for t in (5, 6):
        compare(f'{key}|speed at {t} s', a, b, speed(t))
    compare(f'{key}|lowest bar, 4 to 6 s', a, b, bar(4, 6))
T = [(x, y) for x, y in (('balance falls a ride', lost), ('time to 5 deg (s)', reach(5)), ('time to 30 deg (s)', reach(30)), ('heading +1.0 s', head(1)), ('heading +1.5 s', head(1.5)), ('peak turn rate', fastest), ('speed 2 s after the stick', later), ('lowest bar in the turn', tbar))]
theirs = json.load(open(ref))
for key, x, y in (('Compress let go to standing, into a turn, seeds 1 to 3', None, ('T1', 'compress')), ('Compress let go to standing, into a turn, seeds 4 to 8', 'tall', ('L', 'r2')), ('Compress let go to Crouch, into a turn, seeds 4 to 8', 'crouch', ('L', 'r2'))):
    a = [('R', 'let go', d) if x is None else ('L', x, d) for d in LR]
    b = [(*y, d) for d in LR]
    falls(key, a, b, lambda r: r['p'], lambda r: r['p'] + 120)
    for lab, fn in T:
        compare(f'{key}|{lab}', a, b, fn, fn is lost)

same, bad, near = 0, [], 0
for k, v in theirs.items():
    if k.endswith('|shown'):
        base = k[:-6]
        lo, hi, sd, d = (got.get(f'{base}|{z}') for z in ('lo', 'hi', 'sd', 'diff'))
        g = 'no' if lo is None or lo <= 0 <= hi or (sd is not None and abs(d) < sd) else 'yes'
        ok = g == v
    else:
        g = got.get(k, 'missing')
        g = 'inf' if g == NONE else g
        ok = g == v or (isinstance(g, (int, float)) and isinstance(v, (int, float)) and abs(g - v) <= 0.0006)
        if not ok and k[-3:] in ('|lo', '|hi') and isinstance(g, (int, float)):
            w = theirs[k[:-3] + '|hi'] - theirs[k[:-3] + '|lo']
            if abs(g - v) <= 0.15 * w + 0.005:
                near += 1
                continue
    same += ok
    if not ok:
        bad.append((k, v, g))
print(f'R3: {len(theirs)} numbers, {same} the same, {near} interval ends within 15 % of the interval (another random draw), {len(bad)} not')
for x in bad[:60]:
    print('  ', x)
