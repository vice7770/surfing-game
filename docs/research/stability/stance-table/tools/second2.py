"""R3 for cp2.py's numbers (REGISTRATION.md §8): its own loader, its own falls, its own readings; nothing shared with load.py or
cp2.py (nor with second.py). usage: python3 -I second2.py <runs root> <main-<tag>.json>"""
import json
import os
import sys
from statistics import median

root, ref = sys.argv[1:3]
NONE = float('inf')
FIVE = ('normal', 'medium', 'tuck', 'compress', 'snap')
KINDS = ('take-off', 'stall', 'balance', 'other', 'lasting')
B = {}   # (group, drive, stance) -> {(seed, wave): ride}; a ride: {'n': {frame: values}, 'fall', 'kind'}
for group, seeds in (('S', 10), ('T1', 5), ('T2', 5), ('C', 5), ('I', 3), ('H', 3), ('P', 3)):
    for seed in range(1, seeds + 1):
        path = f'{root}/{group}/big_s{seed}.jsonl'
        if not os.path.exists(path) or os.path.getsize(path) == 0:
            continue
        here = {}
        with open(path) as fh:
            for line in fh:
                if '"script":"way:' not in line[:120]:
                    continue
                kind = line.split('"', 4)[3]
                if kind not in ('f', 'o', 'w', 'b', 's', 'c', 'x', 'summary'):
                    continue
                x = json.loads(line)
                _, who, drive = x['script'].split(':')
                r = here.setdefault((who, drive, x['wave']), {'n': {}, 'v': []})
                if kind == 'summary':
                    r['sum'] = x
                    continue
                n = round(60 * x['tS'])
                q = r['n'].setdefault(n, {})
                if kind == 'f':
                    if x['at'] == 1:
                        r['v'].append((x['tS'], x['vW']))
                        if x['ph'] == 'standing':
                            q.update(on=1, st=x['st'], sc=x['sc'], vW=x['vW'], vG=x['vG'], res=x['res'], lim=x['lim'])
                elif kind == 'o':
                    q['bank'] = abs(x['bank'])
                elif kind == 'w':
                    q.update(le=x['le'], hd=x['hd'], lr=x['lr'], lv=x['lv'], lf=x['lf'])
                elif kind == 'b':
                    q.update(hand=sum(c * c for c in x['Fhd']) > 1, w=x['mr'] * 9.81)
                elif kind == 's':
                    q.update(line=x['ph'], pH=x['pH'])
                elif kind == 'c':
                    q['climb'] = x['m']
                else:
                    q.update(hk=x['hk'], hs=x['hs'], pp=x['pp'], fp=x['fp'])
        for (who, drive, wave), r in here.items():
            s = r.get('sum')
            if s is None or s['stand'] is None:
                continue
            r['n'] = dict(sorted((n, q) for n, q in r['n'].items() if 'on' in q and 'bank' in q and 'le' in q))
            t = r['fall'] = s['fellAfterStand']
            near = [v for a, v in r['v'] if t is not None and t - 0.6005 < a < t - 0.2995]
            r['kind'] = 'lasting' if t is None else 'take-off' if t < 2 else 'stall' if near and median(near) < 6 and t <= 8 else 'balance' if s['cause'] == 'balance' else 'other'
            B.setdefault((group, drive, who), {})[(seed, wave)] = r
got = {}


def mid(v):
    v = list(v)
    return median(v) if v else None


def gap(a, b):
    """The paired differences of two {wave: value} tables."""
    return [0 if a[k] == b[k] else a[k] - b[k] for k in a if a[k] is not None and b.get(k) is not None]


def pairs(key, a, b):
    d = gap(a, b)
    got[key], got[key + '|n'] = mid(d), len(d)


def every(cell, fn):
    return {k: fn(r) for k, r in B.get(cell, {}).items()}


def speed(sec, what='vW'):
    def g(r):
        if sec < 8:
            return r['n'].get(round(60 * sec), {}).get(what)
        last = max(r['n'], default=0)
        return r['n'][last][what] if last >= 477 else None
    return g


for group, drive in (('C', 'climb'), ('C', 'climb1'), ('S', 'straight'), ('I', 'inout'), ('H', 'hand'), ('P', 'pump')):
    for who in FIVE:
        if (group, drive, who) in B:
            for c in KINDS:
                got[f'falls|{group} {drive}|{who}|{c}'] = sum(r['kind'] == c for r in B[group, drive, who].values())


def come_round(r):
    p = next((n for n, q in r['n'].items() if q['st'] != 0), None)
    if p is None:
        return None
    return next(((n - p) / 60 for n, q in r['n'].items() if n >= p and (q.get('pH') or 0) >= 40), NONE)


def deep(r):
    end = None if r['fall'] is None else 60 * r['fall']
    out, state, last = [], 'up', -999
    n45 = [n for n, q in r['n'].items() if q['bank'] >= 45]
    n30 = [n for n, q in r['n'].items() if q['bank'] < 30 and (end is None or n <= end - 11.99)]
    i = 0
    while i < len(n45):
        n = n45[i]
        if n - last <= 30 or (end is not None and n > end - 23.99):
            last = n
            i += 1
            continue
        back = next((m for m in n30 if m > n), None)
        if back is None:
            out.append('over' if end is None else 'fell')
            break
        out.append('back')
        while i < len(n45) and n45[i] < back:
            last = n45[i]
            i += 1
    return out


for who in FIVE:
    for drive in ('climb', 'climb1'):
        rs = B.get(('C', drive, who), {})
        t = every(('C', drive, who), come_round)
        got[f'climb|{who}|{drive}|first'] = mid(x for x in t.values() if x is not None)
        if who != 'normal':
            pairs(f'climb|{who}|{drive}|first diff', t, every(('C', drive, 'normal'), come_round))
        place = {'first': 0, 'up': 0, 'else': 0}
        for r in rs.values():
            if r['kind'] == 'balance':
                q = r['n'][max(r['n'])]
                up = q.get('climb', 0) == 1 or (q.get('climb', 0) == 0 and q.get('line') == 1)
                first = q.get('climb', 0) == 0 and q.get('line') == -1 and come_round(r) in (None, NONE)
                place['up' if up else 'first' if first else 'else'] += 1
        for k, v in place.items():
            got[f'climb|{who}|{drive}|fall {k}'] = v
        e = [x for r in rs.values() for x in deep(r)]
        got[f'deep|{drive}|{who}|leans'] = len(e)
        for k in ('back', 'fell', 'over'):
            got[f'deep|{drive}|{who}|{k}'] = e.count(k)
    for what in ('vW', 'vG'):
        for t in (2, 4, 6, 8):
            mine = every(('S', 'straight', who), speed(t, what))
            v = [x for x in mine.values() if x is not None]
            got[f'straight|{who}|{what}|{t}'], got[f'straight|{who}|{what}|{t}|n'] = mid(v), len(v)
            if who != 'normal':
                pairs(f'straight|{who}|{what}|{t}|diff', mine, every(('S', 'straight', 'normal'), speed(t, what)))
    for lab, group, drives in (('straight', 'S', ['straight']), ('T1 left, right', 'T1', ['left', 'right']), ('T1 rev, revR', 'T1', ['rev', 'revR']), ('T2 left, right', 'T2', ['left', 'right']), ('climbs', 'C', ['climb', 'climb1'])):
        rs = [r for d in drives for r in B.get((group, d, who), {}).values()]
        z = [min(q['res'] for n, q in r['n'].items() if n <= 300) for r in rs if 300 in r['n']]
        red = [q['res'] < 0.3 for r in rs for n, q in r['n'].items() if 60 <= n <= 300]
        got[f'bar5|{lab}|{who}'], got[f'bar5|{lab}|{who}|n'], got[f'red|{lab}|{who}'] = mid(z), len(z), sum(red) / len(red) if red else None
    v = [[q['res'] for n, q in r['n'].items() if 60 <= n <= 180] for r in B.get(('S', 'straight', who), {}).values() if 180 in r['n']]
    got[f'bar13|Lowest bar, median over rides|{who}'], got[f'bar13|Median bar|{who}'] = mid(map(min, v)), mid(map(median, v))

for who in FIVE[1:]:
    t, o = [], {k: [] for k in ('half', 'tall', 'top', 'topH', 'set', 'aim up', 'lv', 'load max', 'load min')}
    for r in B.get(('I', 'inout', who), {}).values():
        ns = r['n']
        i = next((n for n, q in ns.items() if q['sc'] > 0), None)
        if i is not None and i + 30 in ns:
            t.append(next(((n - i) / 60 for n, q in ns.items() if i <= n <= i + 120 and -q['le'] >= 0.9 * ns[i + 30]['hd']), NONE))
        g = None if i is None else next((n for n, q in ns.items() if n > i and q['sc'] == 0), None)
        if g is None:
            continue
        low = {n - g: -q['le'] for n, q in ns.items() if n >= g}
        for k, share in (('half', 0.5), ('tall', 0.1)):
            o[k].append(next((n / 60 for n, d in low.items() if n <= 180 and d <= share * low[0]), NONE))
        o['aim up'].append(next(((n - g) / 60 for n, q in ns.items() if g <= n <= g + 180 and q['lr'] >= 0), NONE))
        if 90 in low:
            m = min(d for n, d in low.items() if n <= 90)
            o['top'].append(next(n for n, d in low.items() if d == m) / 60)
            o['topH'].append(-m)
        if 120 in low and o['tall'][-1] < NONE:
            m = median(d for n, d in low.items() if 90 <= n <= 120)
            o['set'].append(next((n / 60 for n in range(round(60 * o['tall'][-1]), 181) if all(abs(low.get(n + j, 9) - m) <= 0.02 for j in range(19))), NONE))
        if 60 in low:
            w = [(q['lv'], q['lf'] / q['w']) for n, q in ns.items() if g <= n <= g + 60]
            o['lv'].append(max(a for a, _ in w)); o['load max'].append(max(b for _, b in w)); o['load min'].append(min(b for _, b in w))
    got[f'in|{who}'], got[f'in|{who}|n'] = mid(t), len(t)
    for k, v in o.items():
        got[f'out|{who}|{k}'], got[f'out|{who}|{k}|n'] = mid(v), len(v)
    for sec in (3, 4, 5, 6):
        pairs(f'inout vW|{who}|{sec}', every(('I', 'inout', who), speed(sec)), every(('S', 'straight', 'normal'), speed(sec)))

for who in ('normal', 'medium', 'compress'):
    H, P, S = (B.get(c, {}) for c in (('H', 'hand', who), ('P', 'pump', who), ('S', 'straight', who)))
    h = [q for r in H.values() for q in r['n'].values() if q.get('hk') == 1]
    n = [q for k, r in S.items() if k in H for m, q in r['n'].items() if m >= 60]
    share = lambda v: sum(v) / max(1, len(v))
    got[f'hand|{who}|wet'], got[f'hand|{who}|side'], got[f'hand|{who}|without'] = share([q['hand'] for q in h]), share([q['hs'] != 0 for q in h]), share([q['hand'] for q in n])
    for sec in (1, 2, 3):
        pairs(f'hand|{who}|vW {sec}', {k: speed(1 + sec)(r) for k, r in H.items()}, {k: speed(1 + sec)(r) for k, r in S.items()})
    for sec in (2, 4, 6):
        pairs(f'pump|{who}|net {sec}', {k: speed(sec)(r) for k, r in P.items()}, {k: speed(sec)(r) for k, r in S.items()})
    each = []
    for k, r in P.items():
        for m, q in r['n'].items():
            if q.get('pp') == 1 and k in S and all(z in a for z in (m, m + 60) for a in (r['n'], S[k]['n'])):
                a, b = r['n'], S[k]['n']
                each.append(a[m + 60]['vW'] - b[m + 60]['vW'] - a[m]['vW'] + b[m]['vW'])
    got[f'pump|{who}|a press'], got[f'pump|{who}|a press|n'] = mid(each), len(each)

theirs = json.load(open(ref))
bad = []
for k, v in theirs.items():
    g = got.get(k, 'missing')
    g = None if isinstance(g, float) and g != g else 'inf' if g == NONE else g
    v = None if isinstance(v, float) and v != v else v
    if not (g == v or (isinstance(g, (int, float)) and isinstance(v, (int, float)) and abs(g - v) <= 0.0006)):
        bad.append((k, v, g))
print(f"R3: {sum(map(len, B.values()))} rides; {len(theirs)} numbers in {os.path.basename(ref)}, {len(theirs) - len(bad)} the same, {len(bad)} not")
for x in bad[:40]:
    print('  ', x)
