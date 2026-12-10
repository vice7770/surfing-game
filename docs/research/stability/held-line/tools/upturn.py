"""3.9q E1 (REGISTRATION.md amendment E): the first up turns of 1a taken apart, and what gives first.

usage: python3 -I upturn.py <runs dir> [--traces <file>]     files <runs dir>/sl/<A0|A1>/big_s<seed>.jsonl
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


def turn_of(rd, s_q):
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
        if fired is None:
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
    return {'sg': sg, 'falls': falls, 'samples': samples, 'fired': fired, 'periods': periods, 'k0': k0,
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
    all_rides = []
    groups = {}
    for arm in ('A0', 'A1'):
        for script in ('hisway:sline', 'hisway:sline1'):
            for seed in (1, 2, 3):
                path = os.path.join(root, 'sl', arm, f'big_s{seed}.jsonl')
                rides = rides_of(path, script)
                for wave, rd in sorted(rides.items()):
                    all_rides.append(((arm, script, seed, wave), rd))
    c1, c2 = roll_sign([rd for _, rd in all_rides])
    s_q = 1 if c1 * c2 >= 0 else -1
    # The roll ledger is about the board's long axis; its sign against the o row's roll: qTot ~ d p/dt (c1), p ~ d roll/dt (c2).
    print(f'roll ledger sign: corr(qTot, dp/dt) {c1:+.2f}, corr(p, d roll/dt) {c2:+.2f}; the ledger times {s_q:+d} is + with the roll')
    tr = open(traces, 'w') if traces else None
    for key, rd in all_rides:
        t = turn_of(rd, s_q)
        if t is None:
            continue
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


if __name__ == '__main__':
    main()
