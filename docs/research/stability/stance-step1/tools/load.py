"""Stance step 1: the bench rows as compact rides (REGISTRATION.md §1, §2). Read only; a pickle per file goes in <root>/../cache.
<root> holds T/<arm>/T1, T/<arm>/T2 and C/<arm>, each with big_s<seed>.jsonl."""
import json
import os
import pickle
import statistics as st

DRIVES = ['T1 left', 'T1 right', 'T1 rev', 'T1 revR', 'T2 left', 'T2 right', 'C climb', 'C climb1']
F = ('st', 'vW', 'vG', 'yaw', 'crs', 'res')
O = ('hdg', 'roll', 'rail', 'bank', 'ask', 'cap', 'vS', 'mK', 'mX', 'mS')
CLASSES = ['take-off', 'stall', 'balance', 'other', 'lasting']
HEADS = tuple(f'{{"kind":"{k}",' for k in ('f', 'o', 'w', 's', 'c', 'b', 'summary'))


def wrap(a):
    return (a + 180) % 360 - 180


def read(path, bench, seed):
    rides = {}
    for line in open(path):
        if not line.startswith(HEADS):
            continue
        r = json.loads(line)
        k = (f"{bench} {r['script'].split(':')[1]}", seed, r['wave'])
        d = rides.setdefault(k, {'key': k, 'sum': None, 'st': {}, 'att': []})
        kind = r['kind']
        if kind == 'summary':
            d['sum'] = r
            continue
        t = round(r['tS'], 4)
        if kind == 'f':
            if r['at'] == 1:
                d['att'].append((t, r['vW']))
            if r['ph'] == 'standing' and r['at'] == 1:
                d['st'].setdefault(t, {}).update({x: r[x] for x in F})
        elif kind == 'o':
            d['st'].setdefault(t, {}).update({x: r[x] for x in O})
        elif kind == 'w':
            d['st'].setdefault(t, {})['qRid'] = r['qRid']
        elif kind == 's':
            d['st'].setdefault(t, {}).update(sph=r['ph'], pH=r['pH'])
        elif kind == 'c':
            d['st'].setdefault(t, {}).update(cm=r['m'], T=r['T'], th=r['th'], aim=r['aim'])
        elif kind == 'b':
            d['st'].setdefault(t, {}).update(fv=r['fv'], aoc=r['aoc'])
    out = {}
    for k, d in rides.items():
        if d['sum'] is None or d['sum']['stand'] is None:
            continue
        s = {t: x for t, x in sorted(d['st'].items()) if 'st' in x and 'hdg' in x}
        fa, cause = d['sum']['fellAfterStand'], d['sum']['cause']
        if fa is None:
            cls = 'lasting'
        elif fa < 2.0:
            cls = 'take-off'
        else:
            v = [x for t, x in d['att'] if fa - 0.6 - 1e-6 <= t <= fa - 0.3 + 1e-6]
            cls = 'stall' if fa <= 8.0 and v and st.median(v) < 6 else 'balance' if cause == 'balance' else 'other'
        P = next((t for t in s if s[t]['st'] != 0), None)
        kap = 0 if P is None else (1 if s[P]['st'] > 0 else -1)
        L = {'T1 left': 1, 'T1 right': 1, 'T1 rev': 2, 'T1 revR': 2, 'T2 left': 2, 'T2 right': 2}.get(k[0])
        out[k] = {'key': k, 'fa': fa, 'cause': cause, 'cls': cls, 'P': P, 'k': kap, 'R': None if P is None or L is None else P + L,
                  'st': s, 'ts': list(s), 'stand': d['sum']['stand']}
    return out


def load(root, arm, seeds):
    A = {}
    cache = os.path.join(root, '..', 'cache')
    os.makedirs(cache, exist_ok=True)
    for bench, sub in (('T1', f'T/{arm}/T1'), ('T2', f'T/{arm}/T2'), ('C', f'C/{arm}')):
        for s in seeds:
            p = f'{root}/{sub}/big_s{s}.jsonl'
            c = f"{cache}/{sub.replace('/', '-')}_s{s}.pkl"
            if not (os.path.exists(c) and os.path.getmtime(c) > max(os.path.getmtime(p), os.path.getmtime(__file__))):
                pickle.dump(read(p, bench, s), open(c, 'wb'))
            A.update(pickle.load(open(c, 'rb')))
    return A


def at(r, t):
    """The standing step nearest t, within 0.009 s, or None."""
    if t is None:
        return None
    for x in (round(t, 4), round(t - 0.0001, 4), round(t + 0.0001, 4)):
        if x in r['st']:
            return r['st'][x]
    b = min(r['ts'], key=lambda x: abs(x - t), default=None)
    return r['st'][b] if b is not None and abs(b - t) <= 0.009 else None


def turned(r, x, field='hdg', t0=None, k=None):
    """Heading (or course) turned toward the steer, x s after the press (or after t0), deg."""
    t0 = r['P'] if t0 is None else t0
    k = r['k'] if k is None else k
    a, b = at(r, t0), at(r, t0 + x)
    return None if a is None or b is None else k * wrap(b[field] - a[field])


def sent(x):
    return x['mS'] if x['mK'] != 1 or x['mS'] != 0 else x['ask']


def steps(r, a, b):
    return [(t, x) for t, x in r['st'].items() if a - 1e-6 <= t <= b + 1e-6]


def phases(r):
    """rider-water/tools/tables.py phases_climb's rule, with 'top' folded into the commanded phase."""
    out, done, down = {}, False, None
    for t, d in r['st'].items():
        ph, cm = d.get('sph'), d.get('cm', 0)
        if ph == -2:
            out[t] = 'stand'
            continue
        if cm == 2 and d.get('T'):
            down = t
        c = None
        if cm == 0 and ph == -1:
            if not done:
                if d.get('pH') is not None and d['pH'] >= 40:
                    done = True
                else:
                    c = 'first'
        elif (cm == 0 and ph == 1) or cm == 1:
            c = 'up'
        elif cm == 0 and ph == 2:
            c = 'down'
        elif cm == 2 and down is not None:
            if (d.get('th') is not None and d.get('aim') is not None and abs(d['th'] - d['aim']) <= 10) or t - down >= 1.2 - 1e-9:
                down = None
            else:
                c = 'down'
        out[t] = c or ('run-out' if t >= 1.0 and (d.get('fv') == 0 or (d.get('aoc') is not None and d['aoc'] >= 9)) else 'line')
    return out


def runs(ph, names, gap=0.05):
    """Runs of consecutive steps with one phase in `names`, gaps of at most 0.05 s: [(phase, [t...])]."""
    out, last = [], None
    for t, p in ph.items():
        if p in names:
            if last == p and t - out[-1][1][-1] <= gap + 1e-9:
                out[-1][1].append(t)
            else:
                out.append((p, [t]))
        last = p
    return out
