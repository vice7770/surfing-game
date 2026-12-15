"""Checkpoint 2's table: one row a stance and a moment (REGISTRATION.md §3 to §7 and amendment 6).
usage: python3 -I rows.py <runs root> <cache> <out main.json> > <tables>"""
import json
import math
import os
import sys
from collections import Counter, defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from across import across  # noqa: E402
from load import CLASSES, INF, STANCES, at, boot, five, load, med, peak, steps, turned  # noqa: E402

root, cache, out = sys.argv[1:4]
A = {}
for g, seeds in (('T1', range(1, 6)), ('T2', range(1, 6)), ('C', range(1, 6)), ('S', range(1, 7)), ('I', range(1, 4)), ('H', range(1, 4)), ('P', range(1, 4)), ('R', range(1, 4)), ('L', range(4, 9))):
    A.update(load(root, [g], seeds, cache))
M, w = {}, print
LR = ('left', 'right')
NAME = {'normal': 'Normal', 'medium': 'Crouch', 'compress': 'Compress', 'tuck': 'The tuck, for a tube', 'snap': 'Snap'}


def pairs(a, b, da, db, fn):
    """[((seed, wave), value, reference)]: rides of (group, stance) a on drives da against b on db, drive by drive."""
    o = []
    for x, y in zip(da, db):
        for k in sorted(A):
            if k[:3] == (*a, x) and (*b, y, *k[3:]) in A:
                u, v = fn(A[k]), fn(A[(*b, y, *k[3:])])
                if u is not None and v is not None:
                    o.append((k[3:], u, v))
    return o


def read(key, p, mean=False):
    """The paired difference, its interval and the spread of the seeds' own; writes M[key|...] and returns a cell."""
    p = [(k, x, c) for k, x, c in p if math.isfinite(x) and math.isfinite(c)]
    if not p:
        M[key + '|n'] = 0
        return '–'
    d = [x - c for _, x, c in p]
    by = defaultdict(list)
    for (s, _), x, c in p:
        by[s].append(x - c)
    mid = (lambda v: sum(v) / len(v)) if mean else med
    sd_ = [mid(v) for v in by.values()]
    m = sum(sd_) / len(sd_)
    sd = math.sqrt(sum((x - m) ** 2 for x in sd_) / (len(sd_) - 1)) if len(sd_) > 1 else None
    if mean:
        import random
        g = defaultdict(list)
        for k, x, c in p:
            g[k].append(x - c)
        ks, R, v = sorted(g), random.Random(20261215), []
        for _ in range(10000):
            z = [q for k in R.choices(ks, k=len(ks)) for q in g[k]]
            v.append(sum(z) / len(z))
        v.sort()
        lo, hi = (v[249], v[9749]) if len(ks) >= 3 else (None, None)
    else:
        lo, hi = boot(p)
    diff = mid(d)
    no = lo is None or lo <= 0 <= hi or (sd is not None and abs(diff) < sd)
    M.update({key + '|n': len(p), key + '|x': mid([x for _, x, _ in p]), key + '|ref': mid([c for _, _, c in p]), key + '|diff': diff, key + '|lo': lo, key + '|hi': hi, key + '|sd': sd,
              key + '|shown': 'no' if no else 'yes'})
    iv = '–' if lo is None else f'{lo:+.2f} to {hi:+.2f}'
    return f"{M[key + '|x']:.2f} / {M[key + '|ref']:.2f} | {diff:+.2f} | {iv} | {'–' if sd is None else f'{sd:.2f}'} | {len(p)} | {'**no difference shown**' if no else 'shown'}"


def reach(deg):
    def g(r):
        if r['P'] is None:
            return None
        return next((t - r['P'] for t, x in steps(r, r['P'], r['P'] + 3) if turned(r, t - r['P']) is not None and turned(r, t - r['P']) >= deg), INF)
    return g


def low(a, b):
    return lambda r: None if at(r, b) is None else min(x['res'] for _, x in steps(r, a, b))


def turnbar(r):
    return None if r['P'] is None or at(r, r['P'] + 1.5) is None else min(x['res'] for _, x in steps(r, r['P'], r['P'] + 1.5))


def speed(t):
    return lambda r: None if at(r, t) is None else at(r, t)['vW']


def after(x):
    return lambda r: None if r['P'] is None or at(r, r['P'] + x) is None else at(r, r['P'] + x)['vW']


def one(r):
    z = across(r)
    return None if z is None else z['one']


bal = lambda r: 1.0 if r['cls'] == 'balance' else 0.0  # noqa: E731
hd = lambda x: (lambda r: turned(r, x))  # noqa: E731
HEAD = '| Reading | This / the other | Paired difference | 95 % | Spread of the seeds | Pairs | |\n| --- | --- | --- | --- | --- | --- | --- |'

w('# Checkpoint 2: one row a stance and a moment, from saved rides\n')
w('Each reading is on the same waves and sides. A time counts the pairs where both rides get there. Balance falls are falls a ride (a mean).\n')
w('## 1. The stances, against normal\n')
for s in STANCES:
    w(f'### {NAME[s]}\n')
    own = {'balance 1 s': ('T1', LR), 'balance 2 s': ('T2', LR), 'balance across': ('T1', ('rev', 'revR')), 'balance climbs': ('C', ('climb', 'climb1')), 'balance straight': ('S', ('straight',))}
    o = []
    for lab, (g, ds) in own.items():
        v = [r for k, r in A.items() if k[0] == g and k[1] == s and k[2] in ds]
        M[f'own|{s}|{lab}'], M[f'own|{s}|{lab}|of'] = sum(r['cls'] == 'balance' for r in v), len(v)
        o.append(f"{lab[8:]} {M[f'own|{s}|{lab}']} of {len(v)}")
    w('Balance falls: ' + '; '.join(o) + '.')
    o = []
    for lab, fn, g, ds in (('to 5 deg', reach(5), 'T2', LR), ('to 30 deg', reach(30), 'T2', LR), ('heading +1.0', hd(1.0), 'T2', LR), ('heading +1.5', hd(1.5), 'T2', LR), ('peak', peak, 'T2', LR),
                           ('speed 2 s after', after(3.0), 'T1', LR), ('speed at 4 s', speed(4.0), 'S', ('straight',)), ('turn bar', turnbar, 'T1', LR), ('straight bar', low(1, 3), 'S', ('straight',))):
        v = [x for x in (fn(r) for k, r in A.items() if k[0] == g and k[1] == s and k[2] in ds) if x is not None]
        M[f'own|{s}|{lab}'], M[f'own|{s}|{lab}|n'], M[f'own|{s}|{lab}|reach'] = med(v), len(v), sum(x < INF for x in v)
        o.append(f"{lab} {'not reached' if med(v) == INF else f'{med(v):.2f}'} ({sum(x < INF for x in v)} of {len(v)})")
    w('Its own medians: ' + '; '.join(o) + '.\n')
    if s == 'normal':
        continue
    w(HEAD)
    for lab, fn, g, ds, mean in (('balance falls a ride, stick 1 s', bal, 'T1', LR, True), ('balance falls a ride, stick 2 s', bal, 'T2', LR, True), ('balance falls a ride, stick thrown across', bal, 'T1', ('rev', 'revR'), True),
                                 ('balance falls a ride, climbs', bal, 'C', ('climb', 'climb1'), True), ('time to 5 deg (s)', reach(5), 'T2', LR, False), ('time to 30 deg (s)', reach(30), 'T2', LR, False),
                                 ('heading +1.0 s', hd(1.0), 'T2', LR, False), ('heading +1.5 s', hd(1.5), 'T2', LR, False), ('peak turn rate', peak, 'T2', LR, False), ('1.0 s after the throw', one, 'T1', ('rev', 'revR'), False),
                                 ('speed 2 s after the 1 s turn', after(3.0), 'T1', LR, False), ('speed, straight, at 4 s', speed(4.0), 'S', ('straight',), False), ('speed, straight, at 6 s', speed(6.0), 'S', ('straight',), False),
                                 ('lowest bar in the 1 s turn', turnbar, 'T1', LR, False), ('lowest bar in the 2 s turn', turnbar, 'T2', LR, False), ('lowest bar, straight, 1 to 3 s', low(1, 3), 'S', ('straight',), False)):
        w(f"| {lab} | {read(f'{s}|{lab}', pairs((g, s), (g, 'normal'), ds, ds, fn), mean)} |")
    w('')

w('### Compress against Crouch\n')
w(HEAD)
for lab, fn, g, ds, mean in (('balance falls a ride, stick 1 s', bal, 'T1', LR, True), ('balance falls a ride, stick 2 s', bal, 'T2', LR, True), ('balance falls a ride, stick thrown across', bal, 'T1', ('rev', 'revR'), True),
                             ('balance falls a ride, climbs', bal, 'C', ('climb', 'climb1'), True), ('time to 5 deg (s)', reach(5), 'T2', LR, False), ('time to 30 deg (s)', reach(30), 'T2', LR, False),
                             ('heading +1.0 s', hd(1.0), 'T2', LR, False), ('heading +1.5 s', hd(1.5), 'T2', LR, False), ('peak turn rate', peak, 'T2', LR, False), ('1.0 s after the throw', one, 'T1', ('rev', 'revR'), False),
                             ('speed 2 s after the 1 s turn', after(3.0), 'T1', LR, False), ('speed, straight, at 4 s', speed(4.0), 'S', ('straight',), False), ('speed, straight, at 6 s', speed(6.0), 'S', ('straight',), False),
                             ('lowest bar in the 1 s turn', turnbar, 'T1', LR, False), ('lowest bar in the 2 s turn', turnbar, 'T2', LR, False), ('lowest bar, straight, 1 to 3 s', low(1, 3), 'S', ('straight',), False)):
    w(f"| {lab} | {read(f'compress-crouch|{lab}', pairs((g, 'compress'), (g, 'medium'), ds, ds, fn), mean)} |")
w('')


def extra(key, a, b, da, db, up, end):
    """Pairs up at `up`; falls by `end`, whatever the class: only this, only the other, both, neither."""
    c = Counter()
    for x, y in zip(da, db):
        for k, r in A.items():
            q = (*b, y, *k[3:])
            if k[:3] == (*a, x) and q in A:
                z = A[q]
                if at(r, up(r)) is None or at(z, up(z)) is None:
                    continue
                c[tuple(i['fa'] is not None and i['fa'] <= end(i) + 1e-6 for i in (r, z))] += 1
    v = [c[(True, False)], c[(False, True)], c[(True, True)], c[(False, False)]]
    for n, x in zip(('only', 'other', 'both', 'neither'), v):
        M[f'{key}|{n}'] = x
    return f'falls: only this {v[0]}, only the other {v[1]}, both {v[2]}, neither {v[3]}'


w('## 2. The moments, each against the same stance held\n')
for s in ('normal', 'medium', 'compress'):
    h = [(r, A[('S', s, 'straight', *k[3:])]) for k, r in sorted(A.items()) if k[:2] == ('H', s) and at(r, 1.0) is not None]
    M[f'hand|{s}|rides'], M[f'hand|{s}|side'], M[f'hand|{s}|wet'] = len(h), sum(any(x.get('hs') for x in r['st'].values()) for r, _ in h), sum(any(x.get('hk') == 1 and x['fhd'] > 1 for x in r['st'].values()) for r, _ in h)
    M[f'hand|{s}|same'] = sum(r['ts'] == b['ts'] and all(x['vW'] == b['st'][t]['vW'] for t, x in r['st'].items()) for r, b in h)
    w(f"The hand, {NAME[s]}: {len(h)} rides held the key; a side of the wave was found on {M[f'hand|{s}|side']}, the hand was in the water on {M[f'hand|{s}|wet']}; {M[f'hand|{s}|same']} rides have the same speed as the ride without it, step for step.")
w('')
ST = ('straight',)
for g, d, lab in (('H', 'hand', 'The hand'), ('P', 'pump', 'The front pump')):
    for s in ('normal', 'medium', 'compress'):
        key = f'{lab}|{s}'
        w(f"### {lab}, {NAME[s]} (straight, from 1.0 s)\n\nUp at 1.0 s to 8 s, {extra(key, (g, s), ('S', s), (d,), ST, lambda r: 1.0, lambda r: 8.0)}.\n\n{HEAD}")
        for nm, fn in (('speed at 2 s', speed(2.0)), ('speed at 4 s', speed(4.0)), ('speed at 6 s', speed(6.0)), ('lowest bar, 1 to 5 s', low(1, 5))):
            w(f"| {nm} | {read(f'{key}|{nm}', pairs((g, s), ('S', s), (d,), ST, fn))} |")
        w('')
for s in STANCES[1:]:
    key = f'Let go, straight|{s}'
    z = sorted(r['fa'] - 4.0 for k, r in A.items() if k[:2] == ('I', s) and r['L'] is not None and r['fa'] is not None and r['fa'] <= 6.0)
    M[key + '|fall after'] = med(z)
    w(f"### {NAME[s]} let go on the straight ride (held 2.0 to 4.0 s)\n\nFalls by 6.0 s come {'–' if med(z) is None else f'{med(z):.2f}'} s after it (median of {len(z)}). Up at 4.0 s to 6.0 s, {extra(key, ('I', s), ('S', s), ('inout',), ST, lambda r: 4.0, lambda r: 6.0)}.\n\n{HEAD}")
    for nm, fn in (('speed at 5 s', speed(5.0)), ('speed at 6 s', speed(6.0)), ('lowest bar, 4 to 6 s', low(4, 6))):
        w(f"| {nm} | {read(f'{key}|{nm}', pairs(('I', s), ('S', s), ('inout',), ST, fn))} |")
    w('')
for a, b, lab in ((('R', 'let go'), ('T1', 'compress'), 'Compress let go to standing, into a turn, seeds 1 to 3'), (('L', 'tall'), ('L', 'r2'), 'Compress let go to standing, into a turn, seeds 4 to 8'),
                  (('L', 'crouch'), ('L', 'r2'), 'Compress let go to Crouch, into a turn, seeds 4 to 8')):
    w(f"### {lab}\n\nUp at the press to 2 s after it, {extra(lab, a, b, LR, LR, lambda r: r['P'], lambda r: r['P'] + 2)}.\n\n{HEAD}")
    for nm, fn, mean in (('balance falls a ride', bal, True), ('time to 5 deg (s)', reach(5), False), ('time to 30 deg (s)', reach(30), False), ('heading +1.0 s', hd(1.0), False), ('heading +1.5 s', hd(1.5), False), ('peak turn rate', peak, False),
                         ('speed 2 s after the stick', after(3.0), False), ('lowest bar in the turn', turnbar, False)):
        w(f'| {nm} | {read(f"{lab}|{nm}", pairs(a, b, LR, LR, fn), mean)} |')
    w('')

w('## 3. How a ride ends, to 8 s\n\n| Drive | Stance | Stands | Before 2 s | Balance | Stall | of the stalls, behind the crest or off the wave 0.5 s before | Lost board or hit | Still up |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |')


def gone(r):
    q = at(r, r['fa'] - 0.5) or r['st'][r['ts'][-1]]
    return q.get('fv') != 1 or q['aoc'] < 0


for g, ds, lab in (('C', ('climb',), 'climb, stick from 0.5 s'), ('C', ('climb1',), 'climb, stick from 1.0 s'), ('S', ST, 'straight')):
    for s in STANCES:
        v = [r for k, r in A.items() if k[0] == g and k[1] == s and k[2] in ds]
        c = Counter(r['cls'] for r in v)
        b = sum(gone(r) for r in v if r['cls'] == 'stall')
        for x in CLASSES:
            M[f'end|{ds[0]}|{s}|{x}'] = c[x]
        M[f'end|{ds[0]}|{s}|gone'] = b
        w(f"| {lab} | {NAME[s]} | {len(v)} | {c['take-off']} | {c['balance']} | {c['stall']} | {b} | {c['other']} | {c['lasting']} |")

w('\n## 4. The front pump, a press each second from 1.0 s, against the same stance held straight\n')


def ff(t, high):
    def g(r):
        x = at(r, t)
        return None if x is None or x.get('fv') != 1 or x.get('ff') is None else x['ff'] * (x['fh'] if high else 1)
    return g


for s in ('normal', 'medium', 'compress'):
    w(f'### {NAME[s]}\n\n{HEAD}')
    for t in (2, 3, 4, 5, 6):
        for nm, fn in (('speed', speed(t)), ('share of the face', ff(t, False)), ('height on the face (m)', ff(t, True))):
            w(f"| {nm} at {t} s | {read(f'pump|{s}|{nm}|{t}', pairs(('P', s), ('S', s), ('pump',), ST, fn))} |")
    o = []
    for n in range(1, 7):
        v = []
        for k, r in sorted(A.items()):
            q = ('S', s, 'straight', *k[3:])
            if k[:2] != ('P', s) or q not in A:
                continue
            ps = [t for t, x in r['st'].items() if x.get('pp') == 1]
            if len(ps) < n:
                continue
            z = [at(r, ps[n - 1]), at(r, ps[n - 1] + 1.0), at(A[q], ps[n - 1]), at(A[q], ps[n - 1] + 1.0)]
            if None not in z:
                v.append(z[1]['vW'] - z[0]['vW'] - z[3]['vW'] + z[2]['vW'])
        M[f'press|{s}|{n}'], M[f'press|{s}|{n}|n'] = med(v), len(v)
        o.append(f'{n}: {med(v):+.2f} ({sum(x > 0 for x in v)} of {len(v)} up)' if v else f'{n}: –')
    w('\nNet speed 1 s after each press, by its number: ' + '; '.join(o) + '.\n')
json.dump({k: 'inf' if v == INF else round(v, 4) if isinstance(v, float) else v for k, v in M.items()}, open(out, 'w'), indent=0)
