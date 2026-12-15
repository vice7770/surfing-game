"""The felt-lean round, R3: the pass lines read a second time, from the words of REGISTRATION.md sections 6 and 7 alone.
It imports nothing of this folder, keeps its own loader and its own code, and is compared value by value with `lines.py`.

usage: FL1=<session scratch>/fl1 python3 tools/second.py <seeds: 1 | 1-5> --against <the json of lines.py>
"""
import bisect, collections, json, os, statistics, sys

where = os.environ['FL1'] + '/runs/' + os.environ.get('SET', 'A')
a, _, b = sys.argv[1].partition('-')
seeds = range(int(a), int(b or a) + 1)
other = json.load(open(sys.argv[sys.argv.index('--against') + 1]))


def read(arm, group):
    """{(seed, drive, wave): {'sum': row, 't': [tS], 'f': {i: row}, 'o': {i: row}, 'c': {i: row}}}, i = the step's number."""
    rides = {}
    for seed in seeds:
        for line in open(f'{where}/{arm}/{group}/big_s{seed}.jsonl'):
            if not line.startswith(('{"kind":"f"', '{"kind":"o"', '{"kind":"c"', '{"kind":"summary"')):
                continue
            row = json.loads(line)
            drive = row['script'].replace('hisway:', '')
            ride = rides.setdefault((seed, drive, row['wave']), {'f': {}, 'o': {}, 'c': {}})
            if row['kind'] == 'summary':
                ride['sum'] = row
            elif 'tS' in row:
                ride[row['kind']][int(row['tS'] * 60 + 0.5)] = row
    stood = {key: ride for key, ride in rides.items() if ride['sum']['stand'] is not None and ride['o'] and key[1] != 'hisway'}
    for ride in stood.values():
        # the heading as one line, without the jump at 180 degrees
        line, turns, before = {}, 0, None
        for i in sorted(ride['o']):
            h = ride['o'][i]['hdg']
            if before is not None:
                turns += (h - before < -180) - (h - before > 180)
            line[i], before = h + 360 * turns, h
        ride['line'] = line
        ride['stop'] = ride['sum']['fellAfterStand'] if ride['sum']['fellAfterStand'] is not None else 8.0
    return stood


def kind_of_end(ride):
    t = ride['sum']['fellAfterStand']
    if t is None or t >= 8:
        return 'lasting'
    if t < 2:
        return 'take-off'
    speeds = [row['vW'] for row in ride['f'].values() if t - 0.6 - 1e-4 <= row['tS'] <= t - 0.3 + 1e-4]
    if speeds and statistics.median(speeds) < 6:
        return 'stall'
    return 'balance' if ride['sum']['cause'] == 'balance' else 'other'


def is_run_away(ride):
    if kind_of_end(ride) != 'balance':
        return False
    steps = sorted(ride['o'])
    end = steps[-1]
    lean = ride['o'][end]['bank']
    s = (lean > 0) - (lean < 0)
    if end - 30 not in ride['o'] or s * ride['o'][end - 30]['bank'] < 35:
        return False
    crossing = None
    for x, y in zip(steps, steps[1:]):
        if s * ride['o'][x]['roll'] < 30 <= s * ride['o'][y]['roll']:
            crossing = y
    return crossing is not None and ride['f'][crossing]['vW'] >= 8


def leans(ride):
    """Round B's deep leans by its words: [(start, side, z, return or None)]."""
    o, stop = ride['o'], round(ride['stop'] * 60)
    steps = sorted(o)
    deep = [i for i in steps if abs(o[i]['bank']) >= 45 and stop - i > 24]
    low = [i for i in steps if abs(o[i]['bank']) < 30]
    found = []
    for n, i in enumerate(deep):
        if n and i - deep[n - 1] <= 30:
            continue
        if found and bisect.bisect_left(low, i) == bisect.bisect_left(low, found[-1][0]):
            continue                                                     # the lean has not been under 30 since the last one began
        s = 1 if o[i]['bank'] > 0 else -1
        later = [j for j in low if j > i and stop - j > 12]
        before = [j for j in steps if j < i and s * o[j]['roll'] < 30]
        z = None
        if before:
            z = next((j for j in steps if j > before[-1] and s * o[j]['roll'] >= 30), None)
        found.append((i, s, z, later[0] if later else None))
    return found


def stick(ride):
    """(the press, the side pressed, the first step back in the middle, the first step thrown across)."""
    f = ride['f']
    steps = sorted(f)
    press = next((i for i in steps if f[i]['st']), None)
    if press is None:
        return None, 0, None, None
    s = 1 if f[press]['st'] > 0 else -1
    after = [i for i in steps if i > press]
    return press, s, next((i for i in after if f[i]['st'] == 0), None), next((i for i in after if f[i]['st'] * s < 0), None)


def marks(ride):
    press, s, middle, _ = stick(ride)
    got = {}
    if press is None:
        return got
    line = ride['line']
    for name, i in (('h1.0', press + 60), ('h1.5', press + 90), ('hrel', None if middle is None else middle + 60)):
        if i in line:
            got[name] = s * (line[i] - line[press])
    if press + 90 in line:
        got['v1.5'] = ride['f'][press + 90]['vW']
    if 'hrel' in got:
        got['peak'] = max(s * ride['f'][i]['yaw'] for i in range(press, middle + 61))
    return got


def up_turn(ride):
    c = {i: row for i, row in ride['c'].items() if row['lb'] is not None}
    if not c:
        return None
    first = min(c)
    for i in sorted(c):
        if c[i]['th'] >= c[first]['th'] + 30:
            return i / 60
    return None


def couple(rides, seed, wave, plus, minus, zero):
    """A wave's pair as a function of the step since `zero` (0: the press, 3: the throw across); None where one does not stand."""
    p, m = rides.get((seed, plus, wave)), rides.get((seed, minus, wave))
    if not p or not m:
        return lambda i: None
    ip, im = stick(p)[zero], stick(m)[zero]
    if ip is None or im is None:
        return lambda i: None

    def value(i):
        if ip + i not in p['line'] or im + i not in m['line']:
            return None
        return 0.5 * ((p['line'][ip + i] - p['line'][ip]) - (m['line'][im + i] - m['line'][im]))
    return value


def to_five(value):
    last = 0.0
    for i in range(1, 121):
        now = value(i)
        if now is None:
            return None
        if now >= 5:
            return (i - 1 + (5 - last) / (now - last)) / 60
        last = now
    return None


mid = lambda v: statistics.median(v) if v else None
control = {g: read('on', g) for g in ('T1', 'T2', 'C')}
mine = {}
runs = [(g, k) for g in ('T2', 'C') for k, r in control[g].items() if is_run_away(r)]
for arm in other['arms']:
    R = {g: read(arm, g) for g in ('T1', 'T2', 'C')}
    out = mine[arm] = {}
    own = [(g, k) for g in ('T2', 'C') for k, r in R[g].items() if is_run_away(r)]
    out['1'] = {'n': len(own), 'control': len(runs), 'T2': sum(g == 'T2' for g, _ in own), 'C': sum(g == 'C' for g, _ in own), 'ok': 2 * len(own) <= len(runs)}

    fine, balance, put_off = True, [0, 0], 0
    table = {}
    for g, drive in (('T1', 'left'), ('T1', 'right'), ('T1', 'rev'), ('T1', 'revR'), ('T2', 'left'), ('T2', 'right'), ('C', 'climb'), ('C', 'climb1')):
        counts = {x: [0, 0] for x in ('lasting', 'take-off', 'stall', 'balance', 'other')}
        held = 0
        for key, ride in control[g].items():
            if key[1] != drive:
                continue
            was, now = kind_of_end(ride), kind_of_end(R[g][key])
            counts[was][0] += 1; counts[now][1] += 1
            held += now == 'stall' and was in ('take-off', 'balance', 'other') and ride['stop'] < R[g][key]['stop']
        put_off += held
        table[f'{g} {drive}'] = [[counts[x][0] for x in counts], [counts[x][1] for x in counts], held]
        balance[0] += counts['balance'][0]; balance[1] += counts['balance'][1]
        fine &= counts['lasting'][1] >= counts['lasting'][0] - 1
        fine &= all(counts[x][1] - (held if x == 'stall' else 0) <= counts[x][0] + 1 for x in counts if x != 'lasting')
    out['2'] = {'table': table, 'ok': fine and balance[1] <= balance[0]}

    three, fine = {}, True
    for g in ('T1', 'T2'):
        diffs = collections.defaultdict(list)
        for key, ride in control[g].items():
            if key[1] in ('left', 'right'):
                x, y = marks(R[g][key]), marks(ride)
                for name in x.keys() & y.keys():
                    diffs[name].append(x[name] - y[name])
        three[g] = {name: [len(diffs[name]), mid(diffs[name])] for name in ('h1.0', 'h1.5', 'hrel', 'v1.5', 'peak')}
        for name, least in (('h1.0', -1), ('h1.5', -1), ('hrel', -1), ('v1.5', -0.10), ('peak', -3)):
            fine &= not diffs[name] or mid(diffs[name]) >= least
    ups = [x - y for key, ride in control['C'].items() for x, y in [(up_turn(R['C'][key]), up_turn(ride))] if x is not None and y is not None]
    three['C'] = [len(ups), mid(ups)]
    three['ok'] = fine and (not ups or mid(ups) <= 0.05)
    out['3'] = three

    good = fell = 0
    heading = []
    for g in ('T2', 'C'):
        for key, ride in control[g].items():
            for start, s, z, back in leans(ride):
                if back is None:
                    continue
                good += 1
                arm_ride = R[g][key]
                over = arm_ride['stop'] * 60 <= back + 12 + 1e-6
                deep_too = any(s2 == s and z - 30 <= start2 <= back and back2 is None for start2, s2, z2, back2 in leans(arm_ride))
                fell += over or deep_too
                if z + 60 in ride['line'] and z + 60 in arm_ride['line']:
                    d = arm_ride['o'][z + 60]['hdg'] - ride['o'][z + 60]['hdg']
                    heading.append(s * ((d + 540) % 360 - 180))
    out['4'] = {'n': good, 'fell': fell, 'heading': [len(heading), mid(heading)], 'ok': fell <= 1 and (not heading or mid(heading) >= -1)}

    waves = sorted({(s, w) for s, _, w in control['T1']})
    deeper, later, gains, more = [], [], [], []
    for s, w in waves:
        c, x = (couple(X['T1'], s, w, 'left', 'right', 0) for X in (control, R))
        if all(v is not None for f in (c, x) for v in (f(i) for i in range(37))):
            deeper.append(-min(x(i) for i in range(37)) - -min(c(i) for i in range(37)))
        tc, tx = to_five(c), to_five(x)
        if tc is not None and tx is not None:
            gains.append(tc - tx)
        if all(v is not None for f in (c, x) for v in (f(i) for i in range(91))):
            more.append(x(90) - c(90))
        c, x = (couple(X['T1'], s, w, 'revR', 'rev', 3) for X in (control, R))
        if all(v is not None for f in (c, x) for v in (f(i) for i in range(61))):
            at = []
            for f in (x, c):
                v = [f(i) for i in range(61)]
                at.append(v.index(min(v)) / 60)
            later.append(at[0] - at[1])
    out['5'] = {'n': len(deeper), 'deeper': mid(deeper), 'ok': not deeper or mid(deeper) <= 0.5}
    out['6'] = {'n': len(later), 'later': mid(later), 'ok': not later or mid(later) <= 0.03}
    soon = sum(g >= 0.07 - 1e-9 for g in gains)
    out['quick'] = {'T1': {'n': len(gains), 'sooner': soon, 'median': mid(gains), 'more': [len(more), mid(more)]},
                    'ok': (bool(gains) and 3 * soon >= 2 * len(gains)) or (bool(more) and mid(more) >= 3)}


def compare(x, y, at):
    """Every value this reader has against the other's."""
    if isinstance(x, dict):
        return [z for k in x for z in compare(x[k], (y or {}).get(k), f'{at}.{k}')]
    if isinstance(x, list):
        # the other reader's lists may carry one more read-out at the end
        return [z for i, v in enumerate(x) for z in compare(v, y[i] if y and i < len(y) else None, f'{at}[{i}]')]
    same = x == y or (isinstance(x, (int, float)) and isinstance(y, (int, float)) and abs(x - y) < 1e-6) or (x is None and (y is None or y != y))
    return [(at, x, y, same)]


got = [z for arm in mine for z in compare(mine[arm], other['arms'][arm], arm)]
bad = [z for z in got if not z[3]]
print(f'R3, seeds {sys.argv[1]}: {len(got)} values read twice, {len(bad)} differ')
for at, x, y, _ in bad:
    print(f'  {at}: second {x}, first {y}')
