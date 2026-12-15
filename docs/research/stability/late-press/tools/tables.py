"""The late press: the lines L1 and L2 and the readings beside them (REGISTRATION.md §2, §3). Read only.
usage: python3 -I tables.py <runs> <seed> [<seed> ...]"""
import json
import math
import random
import statistics as st
import sys
from collections import Counter, defaultdict

root = sys.argv[1]
seeds = [int(x) for x in sys.argv[2:]]
LATES = ['p05', 'p10', 'p20']
NAME = {'m05': '-0.05', 'p05': '+0.05', 'p10': '+0.10', 'p20': '+0.20'}
HELD = {'l2': 'L2 held', 'r2': 'R2 alone'}


def wrap(a):
    return (a + 180) % 360 - 180


def load():
    R = {}
    for arm in ('off', 'on'):
        for s in seeds:
            for line in open(f'{root}/{arm}/big_s{s}.jsonl'):
                if not line.startswith(('{"kind":"f"', '{"kind":"o"', '{"kind":"w"', '{"kind":"b"', '{"kind":"summary"')) or '"script":"late:' not in line:
                    continue
                r = json.loads(line)
                _, held, at, dr = r['script'].split(':')
                d = R.setdefault((arm, held, at, dr, s, r['wave']), {'s': {}, 'v': []})
                if r['kind'] == 'summary':
                    d['sum'] = r
                    continue
                x = d['s'].setdefault(round(r['tS'] * 60), {})
                if r['kind'] == 'f':
                    if r['at'] == 1:
                        d['v'].append((r['tS'], r['vW']))
                    if r['ph'] == 'standing' and r['at'] == 1:
                        x.update(st=r['st'], vW=r['vW'], res=r['res'], lim=r['lim'], yaw=r['yaw'])
                elif r['kind'] == 'o':
                    x.update(hdg=r['hdg'], bank=r['bank'], low=r['rv']['low'])
                elif r['kind'] == 'w':
                    x.update(le=r['le'], lf=r['lf'], hd=r['hd'])
                else:
                    x.update(bw=r['mr'] * 9.81)
    out = {}
    for k, d in R.items():
        if d['sum']['stand'] is None:
            continue
        s = {i: x for i, x in sorted(d['s'].items()) if 'st' in x and 'hdg' in x and 'lf' in x and 'bw' in x}
        P = next((i for i in s if s[i]['st']), None)
        side = 0 if P is None else math.copysign(1, s[P]['st'])
        X = next((i for i in s if s[i]['st'] * side < 0), None)
        fa, cause = d['sum']['fellAfterStand'], d['sum']['cause']
        if fa is None:
            cls = 'lasting'
        elif X is None or fa * 60 < X - 0.5:
            cls = 'before'
        else:
            v = [x for t, x in d['v'] if fa - 0.6 - 1e-6 <= t <= fa - 0.3 + 1e-6]
            cls = 'stall' if v and st.median(v) < 6 else 'balance' if cause == 'balance' else 'other'
        out[k] = {'s': s, 'X': X, 'k': side, 'fa': fa, 'cls': cls, 'last': max(s, default=None)}
    return out


A = load()


def head(r, n=60):
    """The heading's change toward the new side from the crossing to n steps after it; None if not up there."""
    if r['X'] is None or r['X'] + n not in r['s']:
        return None
    return -r['k'] * wrap(r['s'][r['X'] + n]['hdg'] - r['s'][r['X']]['hdg'])


def window(r, n=60):
    return [x for i, x in r['s'].items() if r['X'] <= i <= r['X'] + n]


def cell(arm, held, at):
    return {k[3:]: r for k, r in A.items() if k[:3] == (arm, held, at)}


def boot(p):
    g = defaultdict(list)
    for (dr, s, w), d in p:
        g[(s, w)].append(d)
    ks = sorted(g)
    if len(ks) < 3:
        return None, None
    rnd = random.Random(20261215)
    v = sorted(st.median([d for k in rnd.choices(ks, k=len(ks)) for d in g[k]]) for _ in range(10000))
    return v[249], v[9749]


def med(v):
    return st.median(v) if v else float('nan')


def row(*c):
    print('| ' + ' | '.join(str(x) for x in c) + ' |')


verdict = {}
print('## L1, the falls (left and right together)\n')
row('cell', 'rides', 'before the crossing', 'balance off', 'on', 'stall off', 'on', 'other off', 'on', 'last 8 s off', 'on', 'lost', 'saved', 'fall 0.25 s+ sooner', 'later', 'line')
row(*['---'] * 16)
tot = Counter()
for held in HELD:
    for at in LATES:
        off, on = cell('off', held, at), cell('on', held, at)
        assert off.keys() == on.keys()
        a, b = Counter(r['cls'] for r in off.values()), Counter(r['cls'] for r in on.values())
        lost = sum(off[k]['cls'] == 'lasting' != on[k]['cls'] for k in off)
        saved = sum(on[k]['cls'] == 'lasting' != off[k]['cls'] for k in off)
        both = [(off[k]['fa'], on[k]['fa']) for k in off if off[k]['fa'] is not None and on[k]['fa'] is not None]
        ok = b['balance'] <= a['balance'] + 1 and b['lasting'] >= a['lasting'] - 1
        verdict[f'L1 {held} {at}'] = ok
        for c, n in (('off', a), ('on', b)):
            tot[c] += n['balance']
            tot['last ' + c] += n['lasting']
        row(f'{HELD[held]}, {NAME[at]}', len(off), a['before'], a['balance'], b['balance'], a['stall'], b['stall'], a['other'], b['other'], a['lasting'], b['lasting'], lost, saved,
            sum(y <= x - 0.25 + 1e-6 for x, y in both), sum(y >= x + 0.25 - 1e-6 for x, y in both), 'pass' if ok else 'MISS')
verdict['L1 sum'] = tot['on'] <= tot['off']
print(f"\nSummed: balance falls {tot['off']} off, {tot['on']} on -> {'pass' if verdict['L1 sum'] else 'MISS'}; rides that last 8 s {tot['last off']} off, {tot['last on']} on.\n")

print('## Every fall after the crossing, stalls included (off / on)\n')
row('cell', 'within 1.0 s of it', 'within 2.0 s', 'by 8 s')
row(*['---'] * 4)
for held in HELD:
    for at in ['m05'] + LATES:
        c = [[r['fa'] - r['X'] / 60 for r in cell(a, held, at).values() if r['cls'] not in ('lasting', 'before')] for a in ('off', 'on')]
        row(f'{HELD[held]}, {NAME[at]}', *[' / '.join(str(sum(x <= lim + 1e-3 for x in v)) for v in c) for lim in (1, 2, 9)])
print()
print('## L2, the turn: the heading toward the new side, 1.0 s after the crossing, degrees from the crossing\n')
row('cell', 'pairs', 'off, median', 'on, median', 'paired on - off, median', '95 %', 'higher', 'share', 'R2 at -0.05 (off)', 'lost by the late press', 'won back', 'share won back', 'rides in all three', 'line')
row(*['---'] * 14)
for held in HELD:
    early = cell('off', held, 'm05')
    for at in LATES:
        off, on = cell('off', held, at), cell('on', held, at)
        p = [(k, head(off[k]), head(on[k])) for k in off if head(off[k]) is not None and head(on[k]) is not None]
        d = [(k, y - x) for k, x, y in p]
        m = med([x for _, x in d])
        up = sum(x > 0 for _, x in d)
        lo, hi = boot(d)
        t = [(head(early[k]), x, y) for k, x, y in p if k in early and head(early[k]) is not None]
        loss, win = med([e - x for e, x, _ in t]), med([y - x for _, x, y in t])
        a, b = m > 0 and up * 3 >= len(d) * 2, win >= 0.5 * loss
        verdict[f'L2 {held} {at}'] = a and b
        row(f'{HELD[held]}, {NAME[at]}', len(p), f'{med([x for _, x, _ in p]):.1f}', f'{med([y for _, _, y in p]):.1f}', f'{m:+.1f}', '-' if lo is None else f'{lo:+.1f} to {hi:+.1f}', up, f'{up / max(1, len(d)):.2f}',
            f'{med([e for e, _, _ in t]):.1f}', f'{loss:.1f}', f'{win:.1f}', f'{win / loss:.2f}' if loss > 0 else 'no loss', len(t), ('pass' if a and b else 'MISS') + f" ({'further' if a else 'NOT further'}; {'half' if b else 'NOT half'})")

print('\n## Beside the lines (pairs; medians off / on; the least or deepest of X to X + 1.0 s on rides up there in both arms)\n')
row('cell', 'lowest bar', 'lower by > 0.10', 'deepest leg, m', 'deepest asked, m', 'lightest feet, of body weight', 'feet under 0.2', 'speed at X + 2 s, m/s', 'paired', 'old-way swing, deg', 'heading at X + 0.5 s')
row(*['---'] * 11)
for held in HELD:
    for at in ['m05'] + LATES:
        off, on = cell('off', held, at), cell('on', held, at)
        ks = [k for k in off if head(off[k]) is not None and head(on[k]) is not None]

        def two(f, n=3):
            x, y = [f(off[k]) for k in ks], [f(on[k]) for k in ks]
            return f'{med(x):.{n}f} / {med(y):.{n}f}', x, y
        bar, x, y = two(lambda r: min(z['res'] for z in window(r)))
        light, p, q = two(lambda r: min(z['lf'] / z['bw'] for z in window(r)), 2)
        v = [(off[k]['s'][off[k]['X'] + 120]['vW'], on[k]['s'][on[k]['X'] + 120]['vW']) for k in off if off[k]['X'] is not None and off[k]['X'] + 120 in off[k]['s'] and on[k]['X'] + 120 in on[k]['s']]
        row(f'{HELD[held]}, {NAME[at]}', bar, f'{sum(b < a - 0.10 for a, b in zip(x, y))} of {len(x)}', two(lambda r: max(-z['le'] for z in window(r)))[0], two(lambda r: max(z['hd'] for z in window(r)))[0], light,
            f'{sum(a < 0.2 for a in p)} / {sum(b < 0.2 for b in q)}', f'{med([a for a, _ in v]):.2f} / {med([b for _, b in v]):.2f}', f'{med([b - a for a, b in v]):+.2f} ({len(v)})',
            two(lambda r: max(r['k'] * wrap(z['hdg'] - r['s'][r['X']]['hdg']) for z in window(r)), 1)[0], two(lambda r: head(r, 30), 1)[0])

print('\n## By side and by seed: paired heading on - off at X + 1.0 s, median (pairs); balance falls off / on; last 8 s off / on\n')
row('cell', *['left first', 'right first'], *[f'seed {s}' for s in seeds])
row(*['---'] * (3 + len(seeds)))
for held in HELD:
    for at in LATES:
        off, on = cell('off', held, at), cell('on', held, at)

        def part(f):
            ks = [k for k in off if f(k)]
            d = [head(on[k]) - head(off[k]) for k in ks if head(off[k]) is not None and head(on[k]) is not None]
            n = lambda c, x: sum(c[k]['cls'] == x for k in ks)
            return f'{med(d):+.1f} ({len(d)}); {n(off, "balance")} / {n(on, "balance")}; {n(off, "lasting")} / {n(on, "lasting")}'
        row(f'{HELD[held]}, {NAME[at]}', part(lambda k: k[0] == 'rev'), part(lambda k: k[0] == 'revR'), *[part(lambda k, s=s: k[1] == s) for s in seeds])
print('\n## The rides whose end changed (held, late, drive, seed, wave: off -> on)\n')
for k in sorted(k[1:] for k in A if k[0] == 'off' and k[2] != 'm05'):
    a, b = A[('off', *k)], A[('on', *k)]
    if a['cls'] != b['cls'] or a['fa'] is not None and b['fa'] is not None and abs(a['fa'] - b['fa']) >= 0.25:
        f = lambda r: r['cls'] if r['fa'] is None else f"{r['cls']} {r['fa']:.2f} s"
        print(f"- {HELD[k[0]]}, {NAME[k[1]]}, {k[2]}, s{k[3]} w{k[4]}: {f(a)} -> {f(b)}")
print('\n' + '; '.join(f"{k}: {'pass' if v else 'MISS'}" for k, v in verdict.items()))
