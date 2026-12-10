"""3.9q E1 (REGISTRATION.md amendment E): the first up turns of 1a taken apart, and what gives first.

usage: python3 -I upturn.py <runs dir> [--traces <file>] [--seeds 1,2,3] [--from 0] [--contrasts] [--mechanism]
       files <runs dir>/sl/<A0|A1>/big_s<seed>.jsonl. Amendment E as registered: the defaults. Amendment F: --from 0.2
       (the rule's samples from t >= 0.20 s, its trailing window inside the turn), --contrasts (F.2: C1-C5, W in
       substance, A1 against A0 on the first up turns), --mechanism (F.4).
Every first up turn (the first step with phase 1) of `hisway:sline` and `hisway:sline1`, A0 and A1. Samples every 0.05 s
(3 frames) from the turn's first step to its last standing step or its end. The rider's sign: + toward the turn (the
stick's side at the first step). Per sample: the lean, the rail, the lag; the lean's rate against LEAN_IN_RATE (80.2
deg/s) and the ask's rate; the yaw rate (heading, trailing 0.1 s) against the demand g tan(lean)/v_W; G (the board's
horizontal acceleration over the ground perpendicular to its horizontal velocity, toward the turn's centre, trailing
0.1 s, / g) against tan(lean); each water force on the board toward the centre; the slip through the water (+ sliding to
the turn's outside); the centre fin's attack (an estimate: the slip plus the yaw rate x 0.743 m / v_W, + the fin carried
outward); the roll ledger about the board's long axis (+ rolling it deeper onto the turn's rail; the sign set from the
data, printed); the ankle's torque, its bound, the grip; the ringing's period (w.om maxima, a peak = the largest within
+-3 frames).
The rule, the first to fire from the turn's first step: R-lean (the lean's rate toward the turn > 80.2 deg/s); a short
pull (the trailing 0.2 s mean yaw rate < 0.8 x the trailing 0.2 s mean demand): W if the lag <= 8 deg, else R-rail (by
what: the ankle at its bound, the rider's roll moment against the water's righting, the grip). Ties at one sample are
named together.
"""
import json
import math
import os
import sys

G = 9.81
DEG = 180 / math.pi
PACE = 1.4 * DEG
LEVER = 0.743
FIN_STALL = 18.0
QWATER = ('qB', 'qP', 'qAm', 'qRad', 'qFr', 'qRail', 'qFin', 'qFro', 'qSuc', 'qBed')
FORCES = ('Ffin', 'Frl', 'Fp', 'Fb', 'Fam', 'Frad', 'Ffr', 'Ffro', 'Fsuc', 'Fbed')


def q(v, p):
    v = sorted(x for x in v if x is not None)
    if not v:
        return None
    a = p * (len(v) - 1)
    lo = int(a)
    hi = min(lo + 1, len(v) - 1)
    return v[lo] + (v[hi] - v[lo]) * (a - lo)


def wrap(a):
    return (a + 180) % 360 - 180


def fmt(x, n=1):
    return '-' if x is None else f'{x:.{n}f}'


def rides_of(path, script):
    rides = {}
    for line in open(path):
        r = json.loads(line)
        if r.get('script') != script:
            continue
        if r['kind'] == 'summary':
            rides.setdefault(r['wave'], {})['sum'] = r
            continue
        if 'tS' not in r or r['kind'] not in ('s', 'o', 'f', 'w', 'b'):
            continue
        rides.setdefault(r['wave'], {}).setdefault(r['kind'], {})[round(r['tS'] * 60)] = r
    return rides


def unit_h(v):
    n = math.hypot(v[0], v[2])
    return (v[0] / n, 0.0, v[2] / n) if n > 1e-6 else None


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def roll_sign(rides):
    """The roll ledger's sign against the board's roll: corr(qTot, d p/dt) and corr(p, d roll/dt) over every standing frame."""
    xs, ys, ps, rs = [], [], [], []
    for rd in rides:
        W, O = rd.get('w', {}), rd.get('o', {})
        for k in W:
            if k + 1 in W and k - 1 in W:
                xs.append(W[k]['qTot'])
                ys.append((W[k + 1]['p'] - W[k - 1]['p']) * 30)
            if k + 1 in O and k - 1 in O and k in W:
                ps.append(W[k]['p'])
                rs.append(wrap(O[k + 1]['roll'] - O[k - 1]['roll']) * 30)
    def corr(a, b):
        n = len(a)
        ma, mb = sum(a) / n, sum(b) / n
        sa = math.sqrt(sum((x - ma) ** 2 for x in a))
        sb = math.sqrt(sum((x - mb) ** 2 for x in b))
        return sum((x - ma) * (y - mb) for x, y in zip(a, b)) / (sa * sb)
    return corr(xs, ys), corr(ps, rs)


def turn_of(rd, s_q, t_from=0.0):
    S, O, F, W, B = (rd.get(k, {}) for k in ('s', 'o', 'f', 'w', 'b'))
    ks = sorted(S)
    k0 = next((k for k in ks if S[k]['ph'] == 1), None)
    if k0 is None:
        return None
    sg = 1 if S[k0]['st'] > 0 else -1
    k_end = next((k for k in ks if k > k0 and S[k]['ph'] != 1), None)
    standing = [k for k in sorted(F) if F[k]['ph'] == 'standing']
    last = max(standing) if standing else k0
    stop = min(last, k_end - 1) if k_end is not None else last
    fell_at = rd.get('sum', {}).get('fellAfterStand')
    end_t = (k_end if k_end is not None else last) / 60
    falls = fell_at is not None and fell_at <= end_t + 0.5 + 1e-9

    def heading(k):
        return O[k]['hdg'] if k in O else None

    def yaw_rate(k, span):
        a, b = heading(k - span), heading(k)
        return None if a is None or b is None else sg * wrap(b - a) * 60 / span

    def demand(k):
        if k not in O or k not in F:
            return None
        lean = max(-85.0, min(85.0, sg * O[k]['bank']))
        return G * math.tan(lean / DEG) / max(F[k]['vW'], 0.5) * DEG

    samples = []
    fired = None
    for k in range(k0, stop + 1, 3):
        if k not in O or k not in F or k not in W or k not in B:
            continue
        o, f, w, b = O[k], F[k], W[k], B[k]
        lean, rail = sg * o['bank'], sg * o['rail']
        lag = lean - rail
        lean_rate = sg * o['bankRate']
        ask_rate = sg * (o['ask'] - O[k - 3]['ask']) * 20 if k - 3 in O else None
        yr = yaw_rate(k, 6)
        dem = demand(k)
        # The trailing 0.2 s means (12 frames).
        yr20 = yaw_rate(k, 12)
        dems = [demand(j) for j in range(k - 12, k + 1)]
        dem20 = sum(d for d in dems if d is not None) / max(1, sum(1 for d in dems if d is not None))
        # The turn's centre: the horizontal unit perpendicular to the board's horizontal velocity, toward the turn.
        vh = unit_h(b['vb'])
        c = None
        if vh:
            left = cross((0, 1, 0), vh)
            c = (sg * left[0], 0.0, sg * left[2])
        gee = None
        if c and k - 6 in B:
            dv = [(b['vb'][i] - B[k - 6]['vb'][i]) / 0.1 for i in range(3)]
            gee = dot(dv, c) / G
        forces = {n: (dot(b[n], c) if c and n in b else None) for n in FORCES}
        rel = [b['vb'][i] - b['w'][i] for i in range(3)]
        bf, bu = b['bf'], b['bu']
        bl = cross(bu, bf)
        v_al, v_left = dot(rel, bf), dot(rel, bl)
        slip = -sg * math.atan2(v_left, max(v_al, 1e-6)) * DEG
        fin = None
        if yr is not None:
            v_fin_left = v_left - LEVER * (sg * yr / DEG)
            fin = -sg * math.atan2(v_fin_left, max(v_al, 1e-6)) * DEG
        water = sum(w[n] for n in QWATER) * s_q * sg
        rider = w['qRid'] * s_q * sg
        sample = {
            't': (k - k0) / 60, 'lean': lean, 'rail': rail, 'lag': lag, 'leanRate': lean_rate, 'askRate': ask_rate,
            'ask': sg * o['ask'], 'yaw': yr, 'demand': dem, 'yaw20': yr20, 'demand20': dem20, 'G': gee,
            'Gdemand': math.tan(max(-85.0, min(85.0, lean)) / DEG), 'slip': slip, 'fin': fin, 'vW': f['vW'],
            'qWater': water, 'qRider': rider, 'qGyro': w['qGy'] * s_q * sg, 'qTot': w['qTot'] * s_q * sg,
            'aT': w['aT'], 'aSat': o['aSat'], 'grip': w['grip'], 'forces': forces, 'res': f.get('res'),
        }
        samples.append(sample)
        if fired is None and sample['t'] >= t_from - 1e-9:
            labels = []
            if lean_rate > PACE:
                labels.append('R-lean')
            if yr20 is not None and dem20 > 0 and yr20 < 0.8 * dem20:
                labels.append('W' if lag <= 8 else 'R-rail')
            if labels:
                fired = ('+'.join(labels), sample)
    # The ringing: w.om (world yaw rate, every frame) maxima of the turn's sign, a peak the largest within +-3 frames.
    om = {k: sg * W[k]['om'] * DEG for k in W if k0 <= k <= stop}
    peaks = [k for k in sorted(om) if all(om[k] >= om.get(j, -1e9) for j in range(k - 3, k + 4) if j != k and j in om)
             and all(j in om for j in range(k - 3, k + 4))]
    periods = [(b - a) / 60 for a, b in zip(peaks, peaks[1:])]
    # F.4, the mechanism (description): the start, the counter-steer dip, the face's slope, the speed fed to the balance,
    # the balance's forward run against the lean reached.
    mech = {'v0': F[k0]['vW'] if k0 in F else None, 'vG0': F[k0].get('vG') if k0 in F else None,
            'kSp0': B[k0].get('kSp') if k0 in B else None}
    kspan = [B[k].get('kSp') for k in range(k0, stop + 1) if k in B and B[k].get('kSp') is not None]
    mech['kSpMax'] = max(kspan) if kspan else None
    mech['clampShare'] = (sum(1 for x in kspan if x > 12) / len(kspan)) if kspan else None
    mech['leanRate'] = q([x['leanRate'] for x in samples if 0.1 - 1e-9 <= x['t'] <= 0.5 + 1e-9], .5)
    dip = None
    for k in range(k0, min(stop, k0 + 18) + 1):
        yr = yaw_rate(k, 6)
        if yr is not None and (dip is None or yr < dip[0]):
            v = F[k]['vW'] if k in F else None
            dip = (yr, (k - k0) / 60, None if v is None else v * yr / DEG / G)
    lost = [sg * wrap(heading(k) - heading(k0)) for k in range(k0, min(stop, k0 + 18) + 1) if heading(k) is not None]
    mech['dip'] = dip
    mech['lost'] = min(lost) if lost else None
    if k0 in B and B[k0].get('sl') and B[k0].get('bf'):
        sx, sz = B[k0]['sl']
        fh = unit_h(B[k0]['bf'])
        mech['slope'] = math.atan(math.hypot(sx, sz)) * DEG
        if fh:
            left = (fh[2], 0.0, -fh[0])
            mech['slopeAcross'] = math.atan(sg * (sx * left[0] + sz * left[2])) * DEG
            mech['slopeAlong'] = math.atan(sx * fh[0] + sz * fh[2]) * DEG
    fwd = {6: [], 9: [], 12: [], 15: []}
    for k in range(k0, min(stop, k0 + 30) + 1, 3):
        kb = B.get(k, {}).get('kB')
        if not kb or B[k].get('kAt') != 1:
            continue
        for i, ticks in enumerate((6, 9, 12, 15)):
            if k + ticks in O and k + ticks <= stop and kb[i] is not None:
                fwd[ticks].append(sg * kb[i] - sg * O[k + ticks]['bank'])
    mech['fwd'] = fwd
    last_s = samples[-1] if samples else None
    return {'sg': sg, 'falls': falls, 'samples': samples, 'fired': fired, 'periods': periods, 'k0': k0, 'mech': mech,
            'peakLean': max((x['lean'] for x in samples), default=None), 'last': last_s,
            'length': (stop - k0) / 60, 'end': 'fall' if falls else 'held'}


def by_what(s):
    out = []
    if s['aSat']:
        out.append('ankle at its bound')
    out.append('rider ' + fmt(s['qRider'], 0) + ' vs water ' + fmt(s['qWater'], 0) + ' N·m')
    out.append('grip ' + fmt(s['grip'], 0))
    return '; '.join(out)


def main():
    root = sys.argv[1]
    traces = sys.argv[sys.argv.index('--traces') + 1] if '--traces' in sys.argv else None
    seeds = [int(x) for x in sys.argv[sys.argv.index('--seeds') + 1].split(',')] if '--seeds' in sys.argv else [1, 2, 3]
    t_from = float(sys.argv[sys.argv.index('--from') + 1]) if '--from' in sys.argv else 0.0
    print(f'seeds {seeds}; the rule from t >= {t_from:.2f} s')
    all_rides = []
    groups = {}
    for arm in ('A0', 'A1'):
        for script in ('hisway:sline', 'hisway:sline1'):
            for seed in seeds:
                path = os.path.join(root, 'sl', arm, f'big_s{seed}.jsonl')
                rides = rides_of(path, script)
                for wave, rd in sorted(rides.items()):
                    all_rides.append(((arm, script, seed, wave), rd))
    c1, c2 = roll_sign([rd for _, rd in all_rides])
    s_q = 1 if c1 * c2 >= 0 else -1
    # The roll ledger is about the board's long axis; its sign against the o row's roll: qTot ~ d p/dt (c1), p ~ d roll/dt (c2).
    print(f'roll ledger sign: corr(qTot, dp/dt) {c1:+.2f}, corr(p, d roll/dt) {c2:+.2f}; the ledger times {s_q:+d} is + with the roll')
    tr = open(traces, 'w') if traces else None
    turns = {}
    for key, rd in all_rides:
        t = turn_of(rd, s_q, t_from)
        if t is None:
            continue
        turns[key] = t
        groups.setdefault((key[0], key[1], t['end']), []).append((key, t))
        if tr:
            for s in t['samples']:
                tr.write(json.dumps({'arm': key[0], 'script': key[1], 'seed': key[2], 'wave': key[3], 'end': t['end'],
                                     **{k: (round(v, 3) if isinstance(v, float) else v) for k, v in s.items() if k != 'forces'},
                                     'forces': {n: (None if v is None else round(v, 1)) for n, v in s['forces'].items()}}) + '\n')
    if tr:
        tr.close()
    for (arm, script, end), items in sorted(groups.items()):
        labels = {}
        for _, t in items:
            lab = t['fired'][0] if t['fired'] else 'none'
            labels[lab] = labels.get(lab, 0) + 1
        print(f'\n#### {arm}, `{script}`, first up turns that {"fall in it (or within 0.5 s of its end)" if end == "fall" else "held"}: {len(items)}')
        print('- what gives first: ' + ', '.join(f'{k} {v}' for k, v in sorted(labels.items(), key=lambda x: -x[1])))
        fired = [t['fired'][1] for _, t in items if t['fired']]
        if fired:
            print(f"- at the firing (p50): t {fmt(q([s['t'] for s in fired], .5), 2)} s, lean {fmt(q([s['lean'] for s in fired], .5))}, rail {fmt(q([s['rail'] for s in fired], .5))}, lag {fmt(q([s['lag'] for s in fired], .5))}, lean rate {fmt(q([s['leanRate'] for s in fired], .5), 0)} deg/s, yaw 0.2 s {fmt(q([s['yaw20'] for s in fired], .5), 0)} against demand {fmt(q([s['demand20'] for s in fired], .5), 0)} deg/s, vW {fmt(q([s['vW'] for s in fired], .5), 2)}")
            rr = [(key, t) for key, t in items if t['fired'] and 'R-rail' in t['fired'][0]]
            if rr:
                sat = sum(1 for _, t in rr if t['fired'][1]['aSat'])
                net_out = sum(1 for _, t in rr if t['fired'][1]['qRider'] + t['fired'][1]['qWater'] < 0)
                print(f"- R-rail, by what (at the firing): the ankle at its bound on {sat} of {len(rr)}; the rider's roll moment {fmt(q([t['fired'][1]['qRider'] for _, t in rr], .5), 0)} N·m against the water's righting {fmt(q([t['fired'][1]['qWater'] for _, t in rr], .5), 0)} (net out of the rail on {net_out}); grip {fmt(q([t['fired'][1]['grip'] for _, t in rr], .5), 0)} N")
        per = [p for _, t in items for p in t['periods']]
        if per:
            print(f'- the ringing (w.om maxima): period p50 {fmt(q(per, .5), 3)} s (p10 {fmt(q(per, .1), 3)}, p90 {fmt(q(per, .9), 3)}; {len(per)} intervals)')
        # The trace: p50 at each 0.05 s from the turn's first step.
        print('\n| t s | n | lean | rail | lag | lean rate (pace 80) | ask rate | yaw (0.1 s) | demand | G | tan(lean) | slip | fin (est.) | vW | roll: water / rider / total N·m | ankle at bound | F fins / rails / pressure / added mass toward the centre N |')
        print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
        tmax = max(len(t['samples']) for _, t in items)
        for i in range(min(tmax, 25)):
            ss = [t['samples'][i] for _, t in items if len(t['samples']) > i]
            if len(ss) < 3:
                break
            m = lambda k, n=1: fmt(q([s[k] for s in ss], .5), n)
            fm = lambda n: fmt(q([s['forces'][n] for s in ss], .5), 0)
            print(f"| {ss[0]['t']:.2f} | {len(ss)} | {m('lean')} | {m('rail')} | {m('lag')} | {m('leanRate', 0)} | {m('askRate', 0)} | {m('yaw', 0)} | {m('demand', 0)} | {m('G', 2)} | {m('Gdemand', 2)} | {m('slip')} | {m('fin')} | {m('vW', 2)} | {m('qWater', 0)} / {m('qRider', 0)} / {m('qTot', 0)} | {sum(1 for s in ss if s['aSat'])} | {fm('Ffin')} / {fm('Frl')} / {fm('Fp')} / {fm('Fam')} |")

    if '--contrasts' in sys.argv:
        contrasts(turns)
    if '--mechanism' in sys.argv:
        mechanism(turns)


def contrasts(turns):
    """F.2: A1 against A0 on the first up turns; W in substance; C1-C5 (A0, both scripts pooled, falls against holds)."""
    same = diff = 0
    for (arm, script, seed, wave), t in turns.items():
        if arm != 'A0':
            continue
        u = turns.get(('A1', script, seed, wave))
        if u is None:
            continue
        if json.dumps(t['samples'], sort_keys=True) == json.dumps(u['samples'], sort_keys=True) and t['end'] == u['end']:
            same += 1
        else:
            diff += 1
    only = sum(1 for k in turns if k[0] == 'A0' and ('A1',) + k[1:] not in turns)
    print(f'\n#### F.2: A1 against A0 on the first up turns: {same} equal, {diff} differ ({only} in A0 only)')
    a0 = [t for k, t in turns.items() if k[0] == 'A0']
    by = {'fall': [t for t in a0 if t['falls']], 'held': [t for t in a0 if not t['falls']]}
    for script in ('hisway:sline', 'hisway:sline1', None):
        sel = {e: [t for k, t in turns.items() if k[0] == 'A0' and (script is None or k[1] == script) and t['end'] == e] for e in ('fall', 'held')}
        name = script or 'both scripts pooled'
        nf, nh = len(sel['fall']), len(sel['held'])
        def m(e, f):
            return q([x for t in sel[e] for x in f(t)], .5)
        gr = {e: m(e, lambda t: [x['G'] / math.tan(x['rail'] / DEG) for x in t['samples'] if 0.3 - 1e-9 <= x['t'] <= 0.5 + 1e-9 and x['rail'] > 10 and x['G'] is not None]) for e in sel}
        c1 = {e: m(e, lambda t: [x['leanRate'] for x in t['samples'] if 0.1 - 1e-9 <= x['t'] <= 0.5 + 1e-9]) for e in sel}
        c2 = {e: m(e, lambda t: [x['lag'] for x in t['samples'] if 30 <= x['lean'] <= 45]) for e in sel}
        c3 = {e: q([t['mech']['v0'] for t in sel[e]], .5) for e in sel}
        c4 = {e: q([t['peakLean'] for t in sel[e]], .5) for e in sel}
        c5 = sum(1 for t in sel['fall'] if t['last'] and t['last']['lean'] >= 45 and t['last']['lag'] >= 12)
        small = nf < 3 or nh < 3
        ok = lambda cond: 'cannot be judged' if None in cond[1] else ('holds' if cond[0] else 'does not hold')
        r1 = ok((None not in (c1['fall'], c1['held']) and c1['fall'] >= 1.5 * c1['held'], (c1['fall'], c1['held'])))
        r2 = ok((None not in (c2['fall'], c2['held']) and c2['fall'] - c2['held'] >= 2.5, (c2['fall'], c2['held'])))
        r3 = ok((None not in (c3['fall'], c3['held']) and c3['fall'] - c3['held'] >= 0.5, (c3['fall'], c3['held'])))
        r4 = ok((None not in (c4['fall'], c4['held']) and c4['fall'] > 50 and c4['held'] < 50, (c4['fall'], c4['held'])))
        wsub = None if None in (gr['fall'], gr['held']) else (gr['fall'] < 0.8 and gr['held'] - gr['fall'] >= 0.15)
        print(f"\n**{name}** (A0): falls {nf}, holds {nh}{' (a group under 3: description only)' if small else ''}")
        print(f"- W in substance, G/tan(rail) at 0.3-0.5 s: falls {fmt(gr['fall'], 2)}, holds {fmt(gr['held'], 2)} -> {'named' if wsub else ('not named' if wsub is not None else 'cannot be judged')}")
        print(f"- C1 the lean's rate 0.1-0.5 s p50: falls {fmt(c1['fall'], 0)}, holds {fmt(c1['held'], 0)} deg/s (falls >= 1.5 x holds) -> {r1}")
        print(f"- C2 the lag at a lean of 30-45 deg p50: falls {fmt(c2['fall'])}, holds {fmt(c2['held'])} deg (falls - holds >= +2.5) -> {r2}")
        print(f"- C3 the speed through the water at the first step p50: falls {fmt(c3['fall'], 2)}, holds {fmt(c3['held'], 2)} m/s (>= +0.5) -> {r3}")
        print(f"- C4 the peak lean p50: falls {fmt(c4['fall'])}, holds {fmt(c4['held'])} deg (falls over 50, holds under) -> {r4}")
        print(f"- C5 the falls' ends, lean >= 45 and the rail >= 12 behind at the last standing sample: {c5} of {nf} -> {'holds' if nf and c5 >= 0.6 * nf else ('does not hold' if nf else 'cannot be judged')}")
        if script is None:
            verdict = all(r == 'holds' for r in (r1, r2, r3))
            print(f"- **the contrast holds out of sample (C1, C2 and C3 each hold): {'yes' if verdict else 'no'}**{' (a group under 3 rides: description only)' if small else ''}")


def mechanism(turns):
    """F.4 (description): per ride, A0, both scripts."""
    a0 = sorted(((k, t) for k, t in turns.items() if k[0] == 'A0'), key=lambda x: x[1]['mech']['v0'] or 0)
    print('\n#### F.4 the mechanism, every first up turn (A0, both scripts), by the speed through the water at the first step')
    print('\n| ride | end | vW / vG at the press | kSp at the press, max in the turn, share over 12 | lean rate 0.1-0.5 s p50 | the dip: yaw rate most away (deg/s), at t, v*w (g) | heading lost away 0-0.3 s | slope at the press: angle / up toward the turn / along | forward run minus reached at 0.10 / 0.25 s (p50) |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    for (arm, script, seed, wave), t in a0:
        mc = t['mech']
        d = mc['dip'] or (None, None, None)
        print(f"| {script.split(':')[1]} s{seed} w{wave} | {t['end']} | {fmt(mc['v0'], 2)} / {fmt(mc['vG0'], 2)} | {fmt(mc['kSp0'], 2)}, {fmt(mc['kSpMax'], 2)}, {fmt(mc['clampShare'], 2)} | {fmt(mc['leanRate'], 0)} | {fmt(d[0], 0)} at {fmt(d[1], 2)}, {fmt(d[2], 2)} | {fmt(mc['lost'])} | {fmt(mc.get('slope'))} / {fmt(mc.get('slopeAcross'))} / {fmt(mc.get('slopeAlong'))} | {fmt(q(mc['fwd'][6], .5))} / {fmt(q(mc['fwd'][15], .5))} |")
    print('\nBins of 1 m/s through the water at the press (A0, both scripts): n, falls, lean rate p50, the dip p50 (deg/s), v*w at the dip p50 (g), forward run minus reached at 0.25 s p50')
    bins = {}
    for k, t in a0:
        v = t['mech']['v0']
        if v is None:
            continue
        bins.setdefault(int(v), []).append(t)
    for b in sorted(bins):
        ts = bins[b]
        print(f"- {b}-{b + 1} m/s: n {len(ts)}, falls {sum(1 for t in ts if t['falls'])}, lean rate {fmt(q([t['mech']['leanRate'] for t in ts], .5), 0)}, dip {fmt(q([t['mech']['dip'][0] for t in ts if t['mech']['dip']], .5), 0)}, v*w {fmt(q([t['mech']['dip'][2] for t in ts if t['mech']['dip']], .5), 2)}, forward run minus reached at 0.25 s {fmt(q([x for t in ts for x in t['mech']['fwd'][15]], .5))}")
    for e in ('fall', 'held'):
        ts = [t for k, t in a0 if t['end'] == e]
        print(f"- {e}: the forward run minus the lean reached, p50 (p10-p90) at 0.10 s {fmt(q([x for t in ts for x in t['mech']['fwd'][6]], .5))} ({fmt(q([x for t in ts for x in t['mech']['fwd'][6]], .1))} to {fmt(q([x for t in ts for x in t['mech']['fwd'][6]], .9))}), at 0.25 s {fmt(q([x for t in ts for x in t['mech']['fwd'][15]], .5))} ({fmt(q([x for t in ts for x in t['mech']['fwd'][15]], .1))} to {fmt(q([x for t in ts for x in t['mech']['fwd'][15]], .9))}); kSp over 12 on {sum(1 for t in ts if (t['mech']['kSpMax'] or 0) > 12)} of {len(ts)} turns")


if __name__ == '__main__':
    main()
