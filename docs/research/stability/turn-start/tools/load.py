"""Round T: the bench rows around the stick, as compact rides. Read only.
A ride is one script on one wave of one seed. Its steps are kept from 0.25 s before the stick to 2.3 s after it, with the
fields the budget reads, each under its row kind's letter (`f.yaw`, `o.hdg`, `w.yFin`, `b.kLean`, `p.N`, and a probe
hand's `ts.qH`). A pickle per file goes in <cache>.

Signs, as the probe writes them (carve-probe.ts `frameRow`, `onsetRow`, `wobbleRow`):
- the stick `st` +1 is left; the heading `hdg` grows turning left, and `yaw` is its rate (deg/s);
- `roll`, `rail`, `bank`, `ask` are + toward the board's left;
- the yaw ledger (`y*`, N m, about the world's up) is + turning the nose left;
- the roll ledger (`q*`, N m, about the board's long axis) is + lifting the left rail, so a moment toward a left turn
  is negative: the reader flips it.
"""
import json
import os
import pickle

F = ('st', 'vW', 'vG', 'yaw', 'crs', 'res', 'at', 'ph', 'sc')
O = ('hdg', 'roll', 'rail', 'bank', 'bankRate', 'ask', 'cap', 'uA', 'uT', 'aRest', 'aRaw', 'aRoom', 'sw', 'swT', 'twA',
     'twAct', 'rRoll', 'rBank', 'rYaw', 'pRoll', 'pBank', 'pYaw', 'sRail', 'pM', 'dep', 'aSat', 'tR')
W = ('yB', 'yP', 'yAm', 'yRad', 'yFr', 'yFin', 'yRail', 'yGy', 'yRid', 'yTot', 'yFro', 'ySuc', 'yBed',
     'qB', 'qP', 'qAm', 'qRad', 'qFin', 'qRail', 'qRid', 'qTot', 'qGy', 'qFr',
     'twT', 'twR', 'twI', 'low', 'jTw', 'sH', 'aT', 'lL', 'lf', 'le', 'lv', 'lh', 'cA', 'cSA', 'cH', 'cM', 'cR',
     'vx', 'vz', 'copX', 'lLen', 'p', 'om', 'uy', 'grip', 'kn')
B = ('kLean', 'kRail', 'kSent', 'kRaw', 'kP', 'sl', 'Ffin', 'Fp', 'Fam', 'Frad', 'bf', 'bu', 'vb', 'vr', 'w', 'aoc', 'ff', 'fv',
     'wet', 'kLimA', 'kLimT')
P = ('N', 'Nz', 'L', 'Lz', 'Cz', 'Gz', 'Sz', 'A', 'Lw', 'pit', 'hC')
T = ('n', 'd', 'k', 'tau', 'g', 'qH', 'yH', 'fH', 'lp', 'lt')
KINDS = {'f': F, 'o': O, 'w': W, 'b': B, 'p': P, 'ts': T}
HEADS = tuple(f'{{"kind":"{k}",' for k in ('f', 'o', 'w', 'b', 'p', 'ts', 'summary', 'control'))
BEFORE, AFTER = 0.25, 2.3


def read(path):
    """{(script, wave): ride}; a ride has `sum`, `P` (the stick's first step, tS), `k` (+1 left), `ts` and `st` {t: {field}}."""
    raw, control = {}, None
    for line in open(path):
        if not line.startswith(HEADS):
            continue
        r = json.loads(line)
        kind = r['kind']
        if kind == 'control':
            control = r
            continue
        d = raw.setdefault((r['script'], r['wave']), {'sum': None, 'rows': {}})
        if kind == 'summary':
            d['sum'] = r
            continue
        t = round(r['tS'], 4)
        x = d['rows'].setdefault(t, {})
        for name in KINDS[kind]:
            if name in r:
                x[f'{kind}.{name}'] = r[name]
        if kind == 'o' and 'rv' in r:
            x['o.rvsh'] = r['rv'].get('sh')
            x['o.rvpc'] = r['rv'].get('pc')
    out = {}
    for key, d in raw.items():
        if d['sum'] is None or d['sum'].get('stand') is None:
            continue
        rows = {t: x for t, x in sorted(d['rows'].items()) if x.get('f.ph') == 'standing' and x.get('f.at') == 1 and 'o.hdg' in x}
        Pt = next((t for t, x in rows.items() if x['f.st'] != 0), None)
        if Pt is None:
            continue
        k = 1 if rows[Pt]['f.st'] > 0 else -1
        # The stick's second throw (a reversal): the first step whose stick has the other sign.
        Rt = next((t for t, x in rows.items() if t > Pt and x['f.st'] * k < 0), None)
        # The release: the first step after the stick with the stick at 0.
        Zt = next((t for t, x in rows.items() if t > Pt and x['f.st'] == 0), None)
        keep = {t: x for t, x in rows.items() if Pt - BEFORE - 1e-6 <= t <= (Rt if Rt is not None else Pt) + AFTER + 1e-6}
        out[key] = {'key': key, 'P': Pt, 'k': k, 'R': Rt, 'Z': Zt, 'fa': d['sum'].get('fellAfterStand'), 'cause': d['sum'].get('cause'),
                    'st': keep, 'ts': list(keep), 'control': {'turnFor': (control or {}).get('turnFor'), 'variant': (control or {}).get('variant')}}
    return out


def load(path, cache):
    os.makedirs(cache, exist_ok=True)
    c = os.path.join(cache, path.strip('/').replace('/', '_')[-150:] + '.pkl')
    if not (os.path.exists(c) and os.path.getmtime(c) > max(os.path.getmtime(path), os.path.getmtime(__file__))):
        pickle.dump(read(path), open(c, 'wb'))
    return pickle.load(open(c, 'rb'))


def at(r, t):
    """The standing, attached step nearest t, within 0.009 s, or None."""
    x = r['st'].get(round(t, 4))
    if x is not None:
        return x
    b = min(r['ts'], key=lambda u: abs(u - t), default=None)
    return r['st'][b] if b is not None and abs(b - t) <= 0.009 else None


def wrap(a):
    return (a + 180) % 360 - 180
