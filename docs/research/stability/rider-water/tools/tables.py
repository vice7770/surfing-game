"""3.9z phase 1: the tables of REGISTRATION.md §2-§7 from the raw bench rows (read only).

Usage: python3 -I tables.py <scratch> <stand-falls json> <out dir>
  <scratch>          the folder holding 39w/, 39x/, 39v/ (the rows, as REGISTRATION.md §1 names them)
  <stand-falls json> 3.9x's own stand.py output on the 3.9x rows (the W/B/D/X class at 3.6 m/s)
Writes <out dir>/steps.jsonl (one compact record per standing step), rides.jsonl (one per ride: fall class, phase, the
drain window, the turn window) and prints the tables (Markdown) to stdout.
"""
import json
import math
import os
import statistics as st
import sys

G = 9.81
KMH = 3.6
R_LEG = 0.1235
WET = 0.01
HULL = ['Fp', 'Ffr', 'Fam', 'Frad', 'Fb']
OTHER = ['Fbed', 'Ffro', 'Fsuc']
GROUPS = {
    'lean/body': ['swing', 'pitch', 'limbs'],
    'board roll+yaw': ['carry', 'yawCouple', 'gyro', 'weight', 'buoyancy', 'pressure', 'suction', 'friction', 'fins', 'rails', 'froth', 'addedMass'],
    'ankle+twist': ['ankle', 'twist'],
    'knees (leg)': ['leg'],
    'water': ['riderWater', 'hand'],
    'gravity': ['gravity'],
    'other': ['assist', 'drive'],
}
KINDS = ('f', 'o', 'b', 'w', 'r', 's', 'c')
WKEEP = ('cA', 'cOA', 'cH', 'cFA', 'cSA', 'cW', 'cR', 'cM', 'cT', 'cAl', 'cHalf')
OKEEP = ('hdg', 'roll', 'rail', 'bank', 'ask', 'yRails', 'yFins', 'yPress', 'yRider', 'yAm', 'yFr', 'yTot')
FKEEP = ('ph', 'at', 'vW', 'vG', 'yaw', 'st', 'sc', 'res', 'mg', 'gr', 'kn', 'lim', 'ps', 'fl')


def load(path, scripts):
    rides, summ = {}, {}
    heads = {f'{{"kind":"{k}",': k for k in KINDS}
    with open(path) as fh:
        for line in fh:
            if not line.startswith('{"kind":"'):
                continue
            head = line[:line.find(',') + 1]
            if head == '{"kind":"summary",':
                r = json.loads(line)
                if r.get('script') in scripts:
                    summ[(r['script'], r['wave'])] = r
                continue
            k = heads.get(head)
            if k is None:
                continue
            r = json.loads(line)
            if r.get('script') not in scripts or r.get('tS') is None:
                continue
            key, t = (r['script'], r['wave']), round(r['tS'], 4)
            if k == 'w':
                r = {x: r.get(x) for x in WKEEP}
            elif k == 'o':
                r = {x: r.get(x) for x in OKEEP}
            elif k == 'f':
                r = {x: r.get(x) for x in FKEEP}
            elif k == 'r':
                r = {'own': r.get('own') or {}, 'dk': r.get('dk') or {}}
            rides.setdefault(key, {}).setdefault(t, {})[k] = r
    return rides, summ


def wrap(a):
    return (a + 180) % 360 - 180


def unit(x, z):
    n = math.hypot(x, z)
    return (x / n, z / n) if n > 1e-9 else None


def mag(v):
    return math.sqrt(sum(x * x for x in v)) if v else 0.0


def depth_from_share(s, r=R_LEG):
    """w, the sphere's height under the water, from its submerged share s (cap volume), by bisection."""
    if s <= 0:
        return 0.0
    if s >= 1:
        return 2 * r
    lo, hi = 0.0, 2 * r
    for _ in range(50):
        w = (lo + hi) / 2
        if w * w * (3 * r - w) / (4 * r ** 3) < s:
            lo = w
        else:
            hi = w
    return (lo + hi) / 2


# ---------------------------------------------------------------------------------------------------------------- phases
def phases_climb(script, by_t):
    """REGISTRATION.md §2, the climb drives: phase per standing tS."""
    out = {}
    ft_done = False
    down_from = None
    for t in sorted(by_t):
        d = by_t[t]
        f = d.get('f')
        if not f or f.get('ph') != 'standing' or f.get('at') != 1:
            continue
        s, c, b = d.get('s'), d.get('c'), d.get('b')
        sph = s['ph'] if s else None
        cm = c['m'] if c else 0
        if sph == -2:
            out[t] = 'stand'
            continue
        if cm == 2 and c.get('T'):
            down_from = t
        cmd = None
        if cm == 0 and sph == -1:
            if not ft_done:
                if s.get('pH') is not None and s['pH'] >= 40:
                    ft_done = True
                else:
                    cmd = 'first turn'
        elif (cm == 0 and sph == 1) or cm == 1:
            cmd = 'up turn'
        elif cm == 0 and sph == 2:
            cmd = 'turn down'
        elif cm == 2 and down_from is not None:
            th, aim = c.get('th'), c.get('aim')
            if (th is not None and aim is not None and abs(th - aim) <= 10) or t - down_from >= 1.2 - 1e-9:
                down_from = None
            else:
                cmd = 'turn down'
        if cmd is not None:
            if b and b.get('fv') == 1 and b.get('aoc') is not None and 0 <= b['aoc'] < 2:
                cmd = 'top'
            out[t] = cmd
        elif t >= 1.0 and b and (b.get('fv') == 0 or (b.get('aoc') is not None and b['aoc'] >= 9)):
            out[t] = 'run-out'
        else:
            out[t] = 'line'
    return out


def phases_straight(by_t):
    out = {}
    for t, d in by_t.items():
        f = d.get('f')
        if not f or f.get('ph') != 'standing' or f.get('at') != 1:
            continue
        b = d.get('b')
        if t < 1.0:
            out[t] = 'stand'
        elif b and (b.get('fv') == 0 or (b.get('aoc') is not None and b['aoc'] >= 9)):
            out[t] = 'run-out'
        else:
            out[t] = 'line'
    return out


def lock_time(by_t):
    for t in sorted(by_t):
        f = by_t[t].get('f')
        if f and f.get('ph') == 'standing' and f.get('at') == 1 and t >= 1.0 - 1e-9 and abs(f.get('st') or 0) >= 0.999:
            return t
    return None


def phases_T(by_t, lock):
    out = {}
    for t, d in by_t.items():
        f = d.get('f')
        if not f or f.get('ph') != 'standing' or f.get('at') != 1:
            continue
        out[t] = 'before' if lock is None or t < lock - 1e-9 else ('lock' if t <= lock + 1.5 + 1e-9 else 'after')
    return out


def first_turn_lock(by_t):
    for t in sorted(by_t):
        s = by_t[t].get('s')
        f = by_t[t].get('f')
        if s and f and f.get('ph') == 'standing' and s['ph'] == -1 and abs(s.get('st') or 0) >= 0.999:
            return t
    return None


# --------------------------------------------------------------------------------------------------------------- budget
def budget(b1, b2, f1, f2, dt):
    """W5 A2's step split (a2_budget.py, copied): HUD (G) and through the water (W), km/h each second, and the detail."""
    mb, mr = b2['mb'], b2['mr']
    M = mb + mr
    fr = [b2['Fbod'][i] + b2['Fhd'][i] for i in range(3)]
    parts = {'hull': [sum(b2[p][i] for p in HULL) for i in range(3)], 'rail': b2['Frl'], 'fins': b2['Ffin'], 'water': fr,
             'other': [sum(b2[p][i] for p in OTHER) for i in range(3)]}
    rel_d = [(b2['vr'][i] - b2['vb'][i]) - (b1['vr'][i] - b1['vb'][i]) for i in range(3)]
    eg = unit(b1['vb'][0] + b2['vb'][0], b1['vb'][2] + b2['vb'][2])
    u1 = [b1['vb'][0] - b1['w'][0], b1['vb'][2] - b1['w'][2]]
    u2 = [b2['vb'][0] - b2['w'][0], b2['vb'][2] - b2['w'][2]]
    ew = unit(u1[0] + u2[0], u1[1] + u2[1])
    if eg is None or ew is None:
        return None
    out = {}
    sl = b2['sl']

    def terms(e, P):
        sig = sl[0] * e[0] + sl[1] * e[1]
        fy = sum(p[1] for p in P.values())
        o = {'drive': -sig * fy / M}
        for n, p in P.items():
            o[n] = (p[0] * e[0] + p[2] * e[1] + sig * p[1]) / M
        return o
    for tag, e in (('G', eg), ('W', ew)):
        tm = terms(e, parts)
        tm['rider'] = -(mr / M) * (e[0] * rel_d[0] + e[1] * rel_d[2]) / dt
        if tag == 'W':
            tm['flow'] = -(e[0] * (b2['w'][0] - b1['w'][0]) + e[1] * (b2['w'][2] - b1['w'][2])) / dt
            meas = (math.hypot(*u2) - math.hypot(*u1)) / dt
        else:
            meas = (math.hypot(b2['vb'][0], b2['vb'][2]) - math.hypot(b1['vb'][0], b1['vb'][2])) / dt
        tm['res'] = meas - sum(tm.values())
        tm['meas'] = meas
        out[tag] = {k: v * KMH for k, v in tm.items()}
    sub = {k: b2[k] for k in HULL}
    sub['body'] = [b2['Fbod'][i] - b2['Fleg'][i] for i in range(3)]
    sub['legs'] = b2['Fleg']
    sub['hands'] = b2['Fhd']
    det = terms(eg, sub)
    out['Gd'] = {k: v * KMH for k, v in det.items() if k != 'drive'}
    return out


# ---------------------------------------------------------------------------------------------------------- fall class
def fall_class(sm, by_t):
    fa, cause = sm.get('fellAfterStand'), sm.get('cause')
    if sm.get('stand') is None:
        return None
    if fa is None:
        return 'lasting'
    if fa < 2.0:
        return '(i) take-off'
    win = [by_t[t]['f']['vW'] for t in by_t if 'f' in by_t[t] and by_t[t]['f'].get('at') == 1 and fa - 0.6 - 1e-6 <= t <= fa - 0.3 + 1e-6]
    if fa <= 8.0 and win and st.median(win) < 6:
        return '(ii) stall'
    if cause == 'balance':
        return '(iii) balance'
    return f'(iv) {cause}'


# ----------------------------------------------------------------------------------------------------------- the drain
def drain(by_t, ph, t_end):
    """REGISTRATION.md §4 over the standing steps with tS in [t_end - 1.0, t_end)."""
    ts = [t for t in sorted(ph) if t_end - 1.0 - 1e-9 <= t < t_end - 1e-9]
    ts = [t for t in ts if 'f' in by_t[t] and by_t[t]['f'].get('res') is not None]
    if len(ts) < 2:
        return None
    F = [by_t[t]['f'] for t in ts]
    lims = {}
    for f in F:
        lims[f['lim']] = lims.get(f['lim'], 0) + 1
    res = [f['res'] for f in F]
    allts = [t for t in sorted(ph) if t < t_end - 1e-9 and by_t[t].get('f', {}).get('res') is not None]
    red = None
    above = False
    prev = None
    for t in allts:
        rr = by_t[t]['f']['res']
        if rr >= 0.3:
            above = True
        if prev is not None and prev >= 0.3 and rr < 0.3:
            red = t
        prev = rr
    last03 = [t for t in ts if t >= ts[-1] - 0.3 - 1e-9]
    out = {
        'n': len(ts), 'limLast': F[-1]['lim'], 'lims': lims, 'res0': res[0], 'res1': res[-1],
        'rate': (res[0] - res[-1]) / (ts[-1] - ts[0]) if ts[-1] > ts[0] else None,
        'rate03': (by_t[last03[0]]['f']['res'] - res[-1]) / (ts[-1] - last03[0]) if ts[-1] > last03[0] else None,
        'red': (t_end - red) if red is not None else ('never above' if not above else 'above at end'),
        'mg': [F[0]['mg'], F[-1]['mg']], 'gr': [F[0]['gr'], F[-1]['gr']], 'kn': [F[0]['kn'], F[-1]['kn']],
    }
    W = [by_t[t].get('w') for t in ts]
    if W[0] and W[-1] and W[-1].get('cA') is not None:
        w0, w1 = W[0], W[-1]
        sg = 1 if w1['cA'] >= 0 else -1
        A = lambda w: w['cOA'] - w['cH'] * w['cFA'] + w['cSA'] / w['cW']
        out['toward'] = w1['cT']
        out['kin'] = {'lean': sg * (w1['cOA'] - w0['cOA']), 'demand': -sg * (w1['cH'] * w1['cFA'] - w0['cH'] * w0['cFA']),
                      'speed': sg * (w1['cSA'] / w1['cW'] - w0['cSA'] / w0['cW']), 'reach': w1['cR'] - w0['cR'],
                      'total': sg * (w1['cA'] - w0['cA']), 'resid': sg * ((w1['cA'] - A(w1)) - (w0['cA'] - A(w0))),
                      'along': (w1['cAl'] - w0['cAl']) * (1 if w1['cAl'] >= 0 else -1), 'cM': [w0['cM'], w1['cM']]}
        # The force split: sigma * own[src] * dt, by group.
        I = {}
        Id = {}
        for t0, t1 in zip(ts, ts[1:] + [ts[-1] + 1 / 60]):
            r = by_t[t0].get('r')
            if not r:
                continue
            dt = min(t1 - t0, 0.02)
            for src, v in r['own'].items():
                I[src] = I.get(src, 0) + sg * v * dt
            for src, v in r['dk'].items():
                Id[src] = Id.get(src, 0) + sg * v * dt
        grp = {g: sum(I.get(s, 0) for s in srcs) for g, srcs in GROUPS.items()}
        pos = sum(v for v in grp.values() if v > 0)
        out['own'] = grp
        out['ownSrc'] = I
        out['waterShare'] = (grp['water'] / pos) if pos > 0 and grp['water'] > 0 else 0.0
        net = sum(grp.values())
        out['waterNet'] = grp['water'] / net if abs(net) > 1e-9 else None
        gd = {g: sum(Id.get(s, 0) for s in srcs) for g, srcs in GROUPS.items()}
        out['dk'] = gd
    return out


# ----------------------------------------------------------------------------------------------------------- the turn
def turn(by_t, lock, mark45=None):
    ts = [t for t in sorted(by_t) if lock - 1e-9 <= t <= lock + 1.5 + 1e-9 and by_t[t].get('f', {}).get('ph') == 'standing' and by_t[t]['f'].get('at') == 1]
    if not ts:
        return None
    f0 = by_t[lock]['f']
    k = 1 if (f0.get('st') or 0) > 0 else -1
    O = {t: by_t[t].get('o') for t in ts}
    if not O[ts[0]]:
        return None
    h0 = O[ts[0]]['hdg']
    yaws = [k * by_t[t]['f']['yaw'] for t in ts]
    asks = [k * O[t]['ask'] for t in ts if O[t]]
    amax = max(asks) if asks else None
    t_ramp = t_lean = t_board = None
    for t in ts:
        o = O[t]
        if not o:
            continue
        if t_ramp is None and amax is not None and amax > 0 and k * o['ask'] >= 0.95 * amax:
            t_ramp = t
        if t_ramp is not None and t_lean is None and k * o['bank'] >= 0.9 * k * o['ask'] and k * o['ask'] > 0:
            t_lean = t
        dh = k * wrap(o['hdg'] - h0)
        if t_board is None and ((mark45 is None and dh >= 45) or (mark45 is not None and by_t[t].get('s') and by_t[t]['s'].get('pH') is not None and by_t[t]['s']['pH'] >= 40)):
            t_board = t
    tl = ts[-1]
    full = tl >= lock + 1.5 - 1 / 120

    def at(dtv):
        tt = min(ts, key=lambda x: abs(x - (lock + dtv)))
        if abs(tt - (lock + dtv)) > 0.02 or not O[tt]:
            return None
        return {'rail': k * O[tt]['rail'], 'ask': k * O[tt]['ask'], 'bank': k * O[tt]['bank'], 'dh': k * wrap(O[tt]['hdg'] - h0)}
    ys = {}
    for key in ('yRails', 'yFins', 'yPress', 'yRider', 'yAm', 'yFr', 'yTot'):
        v = [k * O[t][key] for t in ts if O[t] and O[t].get(key) is not None]
        ys[key] = sum(v) / len(v) if v else None
    if ys['yTot'] is not None:
        ys['rest'] = ys['yTot'] - sum(ys[x] for x in ('yRails', 'yFins', 'yPress', 'yRider', 'yAm', 'yFr'))
    ys45 = None
    if t_board is not None:
        t45 = [t for t in ts if t <= t_board]
        ys45 = {}
        for key in ('yRails', 'yFins', 'yPress', 'yRider', 'yAm', 'yFr', 'yTot'):
            v = [k * O[t][key] for t in t45 if O[t] and O[t].get(key) is not None]
            ys45[key] = sum(v) / len(v) if v else None
    return {
        'k': k, 'n': len(ts), 'full': full, 'yawMed': st.median(yaws), 'yawPeak': max(yaws),
        'yawMean': (k * wrap(O[tl]['hdg'] - h0)) / (tl - lock) if tl > lock and O[tl] else None,
        'dh15': k * wrap(O[tl]['hdg'] - h0) if O[tl] else None,
        'stick': st.median(abs(by_t[t]['f']['st']) for t in ts),
        'at': {str(x): at(x) for x in (0.5, 1.0, 1.5)},
        'railMed': st.median(k * O[t]['rail'] for t in ts if O[t]), 'askMed': st.median(k * O[t]['ask'] for t in ts if O[t]),
        'bankMed': st.median(k * O[t]['bank'] for t in ts if O[t]),
        'v0': [f0['vW'], f0['vG']], 'v1': [by_t[tl]['f']['vW'], by_t[tl]['f']['vG']],
        'ramp': (t_ramp - lock) if t_ramp is not None else None,
        'lean': (t_lean - t_ramp) if (t_lean is not None and t_ramp is not None) else None,
        'board': (t_board - t_lean) if (t_board is not None and t_lean is not None) else None,
        't45': (t_board - lock) if t_board is not None else None,
        'y': ys, 'y45': ys45,
    }


def roll_share(by_t, ts):
    """REGISTRATION.md §7 (2): the water's share of the deck's roll acceleration over steps ts."""
    S = {}
    for t in ts:
        r = by_t[t].get('r')
        if not r:
            continue
        for src, v in r['dk'].items():
            S[src] = S.get(src, 0) + v / 60
    tot = sum(abs(v) for v in S.values())
    w = S.get('riderWater', 0) + S.get('hand', 0)
    return (abs(w) / tot if tot > 0 else None), w


# ------------------------------------------------------------------------------------------------------------- driver
SETS = {
    'C': ('39w/runs/on/big_s{}.jsonl', range(1, 6), ('hisway', 'hisway:climb', 'hisway:climb1')),
    'S': ('39x/runs/on/big_s{}.jsonl', range(1, 21), ('hisway', 'compress:straight', 'none:straight')),
    'T1': ('39v/runs/p2/on/T1/big_s{}.jsonl', range(1, 6), ('hisway:left', 'hisway:right', 'hisway:rev', 'hisway:revR')),
    'T2': ('39v/runs/p2/on/T2/big_s{}.jsonl', range(1, 6), ('hisway:left', 'hisway:right', 'hisway:rev', 'hisway:revR')),
}


def main():
    root, sfjson, outdir = sys.argv[1], sys.argv[2], sys.argv[3]
    os.makedirs(outdir, exist_ok=True)
    wbd = {}
    for rec in json.load(open(sfjson))['stands']:
        wbd[(rec['seed'], rec['wave'], rec['script'])] = rec['cls'].get('3.6')
    stepf = open(os.path.join(outdir, 'steps.jsonl'), 'w')
    ridef = open(os.path.join(outdir, 'rides.jsonl'), 'w')
    for setname, (pat, seeds, scripts) in SETS.items():
        for seed in seeds:
            rides, summ = load(os.path.join(root, pat.format(seed)), scripts)
            for (script, wave), sm in sorted(summ.items()):
                by_t = rides.get((script, wave), {})
                cls = fall_class(sm, by_t)
                if cls is None:
                    continue
                climb = setname == 'C' and script != 'hisway'
                lock = None
                if setname in ('T1', 'T2'):
                    lock = lock_time(by_t)
                    ph = phases_T(by_t, lock)
                elif climb:
                    ph = phases_climb(script, by_t)
                    lock = first_turn_lock(by_t)
                else:
                    ph = phases_straight(by_t)
                fa = sm.get('fellAfterStand')
                last = max(ph) if ph else None
                ride = {'set': setname, 'seed': seed, 'script': script, 'wave': wave, 'stand': sm.get('stand'), 'fa': fa, 'cause': sm.get('cause'),
                        'cls': cls, 'phase': ph.get(last) if (last is not None and fa is not None) else None, 'last': last, 'lock': lock,
                        'wbd': wbd.get((seed, wave, script)) if setname == 'S' and cls == '(i) take-off' else None}
                if cls == '(iii) balance' and fa is not None:
                    ride['drain'] = drain(by_t, ph, fa)
                if cls == 'lasting':
                    ride['lastingWin'] = {str(x): drain(by_t, ph, x) for x in (2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8)}
                if lock is not None:
                    ride['turn'] = turn(by_t, lock, mark45=True if climb else None)
                    lw = [t for t in ph if lock - 1e-9 <= t <= lock + 1.5 + 1e-9]
                    ride['rollWater'] = roll_share(by_t, lw)
                ridef.write(json.dumps(ride) + '\n')
                # Per standing step.
                ts = sorted(ph)
                for t1, t2 in zip(ts, ts[1:] + [None]):
                    d = by_t[t1]
                    b, f = d.get('b'), d['f']
                    if not b:
                        continue
                    L5, L6 = b['L5'], b['L6']
                    rec = {'set': setname, 'seed': seed, 'script': script, 'wave': wave, 'tS': t1, 'ph': ph[t1], 'cls': cls,
                           'l5': L5[1], 'l6': L6[1], 'l50': L5[0], 'l60': L6[0], 'Fleg': mag(b['Fleg']),
                           'Fbody': mag([b['Fbod'][i] - b['Fleg'][i] for i in range(3)]), 'Fhd': mag(b['Fhd']),
                           'hO': b.get('hO'), 'vW': f['vW'], 'vG': f['vG'], 'fv': b.get('fv'), 'aoc': b.get('aoc'),
                           'rail': (d.get('o') or {}).get('rail'), 'sc': f.get('sc')}
                    if t2 is not None and 0 < t2 - t1 <= 0.02 and 'b' in by_t[t2] and 'f' in by_t[t2] and b.get('fv') == 1:
                        bd = budget(b, by_t[t2]['b'], f, by_t[t2]['f'], t2 - t1)
                        if bd:
                            rec['G'] = {k: round(v, 4) for k, v in bd['G'].items()}
                            rec['W'] = {k: round(v, 4) for k, v in bd['W'].items()}
                            rec['Gd'] = {k: round(v, 4) for k, v in bd['Gd'].items()}
                    stepf.write(json.dumps(rec) + '\n')
            print(f'# {setname} seed {seed}: {len(summ)} rides', file=sys.stderr)
    stepf.close()
    ridef.close()


if __name__ == '__main__':
    main()
