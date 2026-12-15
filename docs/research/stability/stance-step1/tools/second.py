"""Stance step 1, R4: a second reader, written apart from load.py and read.py (no shared code, its own fall list, steps as
whole numbers of 1/60 s). It recounts every number the pass lines use and compares with lines-<tag>.json.
usage: python3 -I second.py <runs root> <lines json>"""
import json
import statistics
import sys

root, ref = sys.argv[1], json.load(open(sys.argv[2]))
BENCH = {'T1': ('T/{}/T1', ('left', 'right', 'rev', 'revR')), 'T2': ('T/{}/T2', ('left', 'right')), 'C': ('C/{}', ('climb', 'climb1'))}


def ang(d):
    while d > 180:
        d -= 360
    while d <= -180:
        d += 360
    return d


def gather(arm):
    """{(bench, drive, seed, wave): ride}; ride = fall step, cause, and per step index a dict of the needed fields."""
    out = {}
    for bench, (folder, _) in BENCH.items():
        for seed in ref['seeds']:
            for raw in open(f'{root}/{folder.format(arm)}/big_s{seed}.jsonl'):
                kind = raw[9:raw.index('"', 9)]
                if kind not in ('f', 'o', 'summary'):
                    continue
                row = json.loads(raw)
                ride = out.setdefault((bench, row['script'][7:], seed, row['wave']), {'f': {}, 'o': {}})
                if kind == 'summary':
                    ride['end'] = (row['stand'], row['fellAfterStand'], row['cause'])
                else:
                    ride[kind][round(row['tS'] * 60)] = row
    return {k: v for k, v in out.items() if v['end'][0] is not None}


def label(ride):
    _, fell, cause = ride['end']
    if fell is None:
        return 'lasting'
    if fell < 2:
        return 'take-off'
    n = round(fell * 60)
    slow = [ride['f'][i]['vW'] for i in range(n - 36, n - 17) if i in ride['f'] and ride['f'][i]['at'] == 1]
    if slow and statistics.median(slow) < 6:
        return 'stall'
    return 'balance' if cause == 'balance' else 'other'


def upright(ride, i):
    return i in ride['f'] and ride['f'][i]['ph'] == 'standing' and ride['f'][i]['at'] == 1 and i in ride['o']


def press(ride):
    on = [i for i, r in ride['f'].items() if r['ph'] == 'standing' and r['at'] == 1 and r['st']]
    return min(on) if on else None


R = {arm: gather(arm) for arm in ['on'] + list(ref['arms'])}
for rides in R.values():
    for q in rides.values():
        q['p'] = press(q)
        q['s'] = 0 if q['p'] is None else (1 if q['f'][q['p']]['st'] > 0 else -1)


def table(rides):
    t = {}
    for (bench, drive, _, _), q in rides.items():
        c = t.setdefault(f'{bench} {drive}', {})
        c[label(q)] = c.get(label(q), 0) + 1
    return t


def early(rides):
    """Falls at or after the press and before tS 2.0: T once per wave and side, C per drive."""
    seen = set()
    for (bench, drive, seed, wave), q in rides.items():
        fell = q['end'][1]
        if q['p'] is not None and fell is not None and fell < 2 and round(fell * 60) >= q['p']:
            side = drive if bench == 'C' else {'rev': 'left', 'revR': 'right'}.get(drive, drive)
            seen.add((bench[0], side, seed, wave))
    return len(seen)


def head(q, n):
    return q['s'] * ang(q['o'][q['p'] + n]['hdg'] - q['o'][q['p']]['hdg']) if upright(q, q['p'] + n) else None


def quantity(name, q):
    p = q['p']
    if name.startswith('heading'):
        return head(q, 90)
    if name.startswith('peak'):
        return max(q['s'] * q['f'][i]['yaw'] for i in range(p, p + 91) if upright(q, i)) if upright(q, p + 90) else None
    if name.startswith("body's lean"):
        return q['s'] * q['o'][p + 60]['bank'] if upright(q, p + 60) else None
    return q['f'][p + 90]['vW'] if upright(q, p + 90) else None


bad = n = 0


def check(what, mine, theirs, tol=1e-6):
    global bad, n
    n += 1
    ok = mine == theirs if mine is None or theirs is None or isinstance(mine, (bool, int, dict)) else abs(mine - theirs) <= tol
    if not ok:
        bad += 1
        print('MISMATCH', what, mine, theirs)


def match(arm, where, fn, keep=lambda c, x: True):
    d = []
    for k, c in R['on'].items():
        if (k[0], k[1]) in where and c['p'] is not None:
            x = R[arm][k]
            if x['p'] is not None and keep(c, x):
                u, v = fn(c), fn(x)
                if u is not None and v is not None:
                    d.append(v - u)
    return d


strip = lambda t: {d: {c: v for c, v in q.items() if v} for d, q in t.items()}
check('control classes', strip(table(R['on'])), strip(ref['control']['classes']))
check('control press falls', early(R['on']), ref['control']['press'])
for arm, j in ref['arms'].items():
    t = table(R[arm])
    check(f'{arm} classes', strip(t), strip(j['classes']))
    check(f'{arm} press falls', early(R[arm]), j['press'])
    for key, v in j['L2'].items():
        name, drive = key.split('|')
        d = match(arm, {tuple(drive.split(' '))}, lambda q: quantity(name, q))
        check(f'{arm} {key} n', len(d), v['n'])
        check(f'{arm} {key}', statistics.median(d) if d else None, v['diff'])
    both = lambda T: {(T, 'left'), (T, 'right')}
    stay = {T: (lambda c, x, e=(180 if T == 'T1' else 240): upright(c, c['p'] + e) and upright(x, x['p'] + e)) for T in ('T1', 'T2')}
    mine = {}
    mine['a held, T2|+1.0'] = match(arm, both('T2'), lambda q: head(q, 60))
    for T in ('T1', 'T2'):
        mine[f'b same waves, {T}|+1.5'] = match(arm, both(T), lambda q: head(q, 90))
        mine[f'c lasting, {T}|+1.5'] = match(arm, both(T), lambda q: head(q, 90), stay[T])
    mine['b same waves, T1+T2|+1.5'] = mine['b same waves, T1|+1.5'] + mine['b same waves, T2|+1.5']
    mine['c lasting, T1+T2|+1.5'] = mine['c lasting, T1|+1.5'] + mine['c lasting, T2|+1.5']
    for key, d in mine.items():
        v = j['L3all'][key]
        check(f'{arm} {key} n', len(d), v['n'])
        check(f'{arm} {key} further', sum(q > 0 for q in d), v['more'])
        check(f'{arm} {key} median', statistics.median(d) if d else None, v['diff'])
    # the verdicts again, from this reader's own numbers
    co, names = table(R['on']), ('take-off', 'stall', 'balance', 'other')
    g = lambda q, d, c: q[d].get(c, 0)
    l1 = all(all(g(t, d, c) <= g(co, d, c) + 1 for c in names) and g(t, d, 'lasting') >= g(co, d, 'lasting') - 1 for d in co)
    l1b = sum(g(t, d, 'balance') for d in co) + early(R[arm]) <= sum(g(co, d, 'balance') for d in co) + early(R['on'])
    l2 = all(statistics.median(match(arm, {tuple(k.split('|')[1].split(' '))}, lambda q: quantity(k.split('|')[0], q))) >= 0 for k in j['L2'])
    cells = [mine['a held, T2|+1.0']]
    for r in ('b same waves', 'c lasting'):
        x, y = mine[f'{r}, T1|+1.5'], mine[f'{r}, T2|+1.5']
        cells += [x + y] if min(len(x), len(y)) < 10 else [x, y]
    l3 = all(d and statistics.median(d) > 0 and sum(q > 0 for q in d) / len(d) >= 2 / 3 for d in cells)
    for nm, mineV in (('L1', l1), ('L1b', l1b), ('L2', l2), ('L3', l3)):
        check(f'{arm} {nm}', mineV, j['verdict'][nm])
    print(arm, {'L1': l1, 'L1b': l1b, 'L2': l2, 'L3': l3})
print(f'R4: {n} numbers recounted, {bad} differ')
