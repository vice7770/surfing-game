"""R3 for the let-go test: a second reader of LET-GO.md §5 A, B and C. No code shared with load.py or letgo.py; the intervals are drawn with
its own resampling, so they are compared to 1 deg and the verdicts exactly.
usage: python3 -I letgo2.py <runs root> <seeds, comma-separated> <main.json>"""
import json
import random
import sys
from statistics import median

root, seeds, ref = sys.argv[1], sys.argv[2].split(','), sys.argv[3]
ride = {}
for seed in seeds:
    for line in open(f'{root}/L/big_s{seed}.jsonl'):
        kind = line[9:line.index('"', 9)]
        if kind not in ('f', 'o', 'summary'):
            continue
        row = json.loads(line)
        _, arm, drive = row['script'].split(':')
        r = ride.setdefault((arm, drive, int(seed), row['wave']), {'h': {}, 'st': {}, 'v': []})
        if kind == 'summary':
            r['end'], r['why'], r['stood'] = row['fellAfterStand'], row['cause'], row['stand']
            continue
        n = round(row['tS'] * 60)
        if kind == 'f':
            if row['at']:
                r['v'].append((row['tS'], row['vW']))
            if row['at'] and row['ph'] == 'standing':
                r['st'][n] = row['st']
        else:
            r['h'][n] = row['hdg']
ride = {k: r for k, r in ride.items() if r.get('stood') is not None}
for r in ride.values():
    r['p'] = min((n for n, s in r['st'].items() if s), default=None)
    r['sg'] = 0 if r['p'] is None else (1 if r['st'][r['p']] > 0 else -1)
    e = r['end']
    if e is None:
        r['cls'] = 'lasting'
    elif e < 2:
        r['cls'] = 'take-off'
    else:
        late = [v for t, v in r['v'] if e - 0.6001 < t < e - 0.2999]
        r['cls'] = 'stall' if late and median(late) < 6 and e <= 8 else 'balance' if r['why'] == 'balance' else 'other'


def head(r, n, base):
    if r['p'] is None or r['p'] + n not in r['st'] or r['p'] + base not in r['st']:
        return None
    d = (r['h'][r['p'] + n] - r['h'][r['p'] + base]) % 360
    return r['sg'] * (d - 360 if d > 180 else d)


def twins(arm, base, drives):
    for k in ride:
        if k[0] == arm and k[1] in drives and (base, *k[1:]) in ride:
            yield k, ride[k], ride[(base, *k[1:])]


got = {}


def falls(tag, arm, base, drives, up, sec):
    t = {'only': [], 'ref': [], 'both': [], 'neither': []}
    for k, a, b in twins(arm, base, drives):
        if None in (a['p'], b['p']) or a['p'] + up not in a['st'] or b['p'] + up not in b['st']:
            continue
        fa, fb = (x['end'] is not None and x['end'] * 60 <= x['p'] + sec * 60 + 0.01 for x in (a, b))
        t['both' if fa and fb else 'only' if fa else 'ref' if fb else 'neither'].append(k[2:])
    key = f'{tag}|{arm}|{base}|{"+".join(drives)}|'
    for x, v in t.items():
        got[key + x] = len(v)
    got[key + 'pairs'] = sum(map(len, t.values()))
    got[key + 'waves'] = len(set(t['only']))
    a, b = len(t['only']), len(t['ref'])
    return 'costs falls' if a - b >= 5 and a >= 3 * b and len(set(t['only'])) >= 4 else 'no cost shown' if a - b <= 2 else 'not settled'


def spread(rows):
    by = {}
    for wv, d in rows:
        by.setdefault(wv, []).append(d)
    if len(by) < 3:
        return None, None
    g, rng, v = list(by.values()), random.Random(7), []
    for _ in range(8000):
        v.append(median([x for _ in g for x in g[int(rng.random() * len(g))]]))
    v.sort()
    return v[200], v[7799]


def compare(key, rows):
    d = [(wv, a - b) for wv, a, b in rows]
    got[key + '|n'] = len(d)
    got[key + '|x'], got[key + '|ref'] = (median([r[i] for r in rows]) if rows else None for i in (1, 2))
    got[key + '|diff'] = median([x for _, x in d]) if d else None
    got[key + '|more'] = sum(x > 0 for _, x in d)
    got[key + '|lo'], got[key + '|hi'] = spread(d)


SIDE = {'left': ('left',), 'right': ('right',), 'both': ('left', 'right')}
for arm, base in (('tall', 'r2'), ('crouch', 'r2'), ('crouch', 'l2'), ('tall', 'crouch'), ('l2', 'r2')):
    for ds in SIDE.values():
        v = falls('A', arm, base, ds, 0, 2)
    got[f'A|{arm}|{base}|verdict'] = v
for arm, base in (('tall', 'r2'), ('crouch', 'r2'), ('tall', 'l2'), ('crouch', 'l2'), ('l2', 'r2')):
    for x in (1.0, 1.5):
        for side, ds in SIDE.items():
            q = [(k[2:], head(a, round(x * 60), 0), head(b, round(x * 60), 0)) for k, a, b in twins(arm, base, ds)]
            compare(f'B|{arm}|{base}|{side}|{x}', [z for z in q if None not in z])
for arm in ('xm1', 'x0', 'x1', 'x2'):
    for x in (0.5, 1.0):
        for side, ds in (('rev', ('rev',)), ('revR', ('revR',)), ('both', ('rev', 'revR'))):
            q = [(k[2:], head(a, 60 + round(x * 60), 60), head(b, 60 + round(x * 60), 60)) for k, a, b in twins(arm, 'both', ds) if (head(b, 60, 0) or 0) >= 5 and head(a, 60, 0) is not None]
            compare(f'C|{arm}|{side}|{x}', [z for z in q if None not in z])
    lo, hi = got[f'C|{arm}|both|1.0|lo'], got[f'C|{arm}|both|1.0|hi']
    got[f'C|{arm}|verdict'] = 'no pairs' if lo is None else 'as quick' if hi <= 5 else 'the slow way' if lo >= 5 else 'not settled'
    got[f'Cf|{arm}|verdict'] = falls('Cf', arm, 'both', ('rev', 'revR'), 54, 3)
for (arm, drive, *_), r in ride.items():
    if f'cls|{arm}|{drive}|lasting' not in got:
        for c in ('take-off', 'stall', 'balance', 'other', 'lasting'):
            got[f'cls|{arm}|{drive}|{c}'] = sum(q['cls'] == c for k, q in ride.items() if k[:2] == (arm, drive))
main = json.load(open(ref))
bad = []
for k, v in main.items():
    g = got.get(k, 'missing')
    tol = 1.0 if k.endswith(('|lo', '|hi')) else 0.0006
    if not (g == v or (isinstance(g, (int, float)) and isinstance(v, (int, float)) and abs(g - v) <= tol)):
        bad.append((k, v, g))
print(f'R3 (let-go): {len(ride)} rides; {len(main)} numbers, {len(main) - len(bad)} the same (the intervals to 1 deg), {len(bad)} not')
for b in bad[:30]:
    print('  ', b)
