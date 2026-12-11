"""3.9h phase 1 (REGISTRATION.md §4): every up turn and climb from his catch, read from the probe's rows. Read only.

usage: python3 -I climbread.py <runs dir> <out dir> [ARMS=A0,P2] [SEEDS=1,2,3,4,5]
  files <runs dir>/<arm>/big_s<seed>.jsonl (climb-probe.ts); writes <out dir>/turns.jsonl (one line an up turn) and
  prints the tables (markdown) of §4.

Frames and signs (as §4): tS seconds from the first standing step; tU seconds from an up turn's label. vW through the
water at the board, vG over the ground, horizontal, m/s. theta the heading from the wave's travel (the wave frame's
direction in the `b` row), + toward the open side (`s.dir`). The height on the face: the S-line's share (`s.sh`, the
solver's surface +-8 m along the fall line) and, in metres, the share times the face's height (`s.H`); beside it the
metres ahead of the crest (`b.aoc`) and the wave frame's own height (`b.ff`).

A ride's rows are keyed by the frame k = round(60 tS). The `s`, `c` and `b` rows of frame k carry what was read before
that step (`s.shB`, the `c` row, `b.aoc`) and the board after it (`f`, `o`, `s.sh`).

An up turn:
- on an S-line ride: from the first `s` row of a phase-1 run (the label below 0.2 of the face) to the row before the
  next phase 2 (the stick turns back: 1.2 s later, or above 0.6 of the face);
- on a climb ride: the first is the same label; it runs on through the climb (the `c` row's mode 1) to the turn down
  (the first `c` row with T 1, 2 or 3). Later climbs start at a `c` row with ag 1.

Per up turn (the record's keys):
- place: at tU 0, 0.5, 1.0, 1.2, 2.0, 3.0: sh (share), hm (m), aoc, ff; theta, cW and cG (the courses from the travel);
  vW, vG; rail, roll, ask, bank (the body's bank from the vertical, `o.bank`, toward the open side), lean (the leg
  line's tilt from the vertical, the `bd` row's `db`, the same side), off (the leg line's tilt less the tilt of the
  mean contact force over the last 0.2 s: the lean from the force line), n (the legs' load over the rider's weight,
  along the board's up), res.
- dh: the heading's change toward the open side by 0.5, 1.0, 1.2 and 2.0 s (the last standing frame if sooner: `dh_last`).
- events (tU, s; None if never, standing): tk (the first frame the shoreward speed over the ground is at or under the
  crest's: the course is at or past keep-pace); far (the most metres ahead, and when); tband (the first frame back
  within 6 m ahead of the crest after `far`); reached (the first frame at or above 0.3 of the face, having been under
  0.2, with vW >= 6, within 4 s of the label); down (which of T1-T3, when; `back`: the time from it until the yaw rate
  turns the new way for 0.1 s).
- end: fell before tk | fell between tk and the band | fell on the band | fell in the turn down (in it or within
  0.5 s) | fell on the line | stalled (a balance fall under 6 m/s; it overrides the five above) | timed out and rode on
  (T3, stood 8 s) | stood 8 s. On the S-lines, which have no band or turn down of the drive's: fell in the up turn |
  fell within 0.5 s of its end | fell later | stood 8 s. `side`: the body's lean from the force line on the last
  standing row, toward the turn's inside or outside; `face`: toward the face (uphill) or the beach.
- the time ledger (§5.1), as 3.9q phase 8's `turnsplit.py` with tk in place of its t15: t0 the first standing frame
  whose stick's lean (`o.want`) is at full lock toward the open side (49 deg or more; it comes before the label on
  these drives); part 1, t0 to the lean asked (`o.ask`) at half its full 50 deg; part 2, from there to the body's bank
  (`o.bank`) at half of its value at tk; part 3, from there to tk. The parts add to tk - t0 (a mark past tk is set
  at tk). `ledger`: [t0 - label, part 1, part 2, part 3].
- the budget (m/s^2 along the path, 3.9q `stallread.py`'s terms) and the yaw ledger's sources (the `o` row's, means),
  over [label, tk], [tk, tband] and [label, +1.2 s].
"""
import json
import math
import os
import statistics as stt
import sys

G = 9.81
PARTS = ('Fp', 'Fb', 'Ffr', 'Ffin', 'Frl', 'Fam', 'Frad', 'Ffro', 'Fsuc', 'Fbed')
TERMS = ('grav',) + PARTS + ('body',)
AT = (0.0, 0.5, 1.0, 1.2, 2.0, 3.0)
SCRIPTS = ('hisway:sline', 'hisway:sline1', 'hisway:climb', 'hisway:climb1', 'hisway:sline0', 'hisway:climb0')
YAW = ('yRails', 'yFins', 'yPress', 'yRider', 'yAm', 'yFr', 'yTot')


def wrap(d):
    return (d + 180.0) % 360.0 - 180.0


def med(xs):
    xs = [x for x in xs if x is not None]
    return stt.median(xs) if xs else None


def q(xs, p):
    xs = sorted(x for x in xs if x is not None)
    if not xs:
        return None
    i = p * (len(xs) - 1)
    lo = int(math.floor(i))
    hi = min(len(xs) - 1, lo + 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def fmt(x, n=2):
    return '—' if x is None else f'{x:.{n}f}'


def load(path, scripts=SCRIPTS + ('hisway',)):
    rides = {}
    for line in open(path):
        r = json.loads(line)
        s = r.get('script')
        if s not in scripts:
            continue
        kind = r['kind']
        rd = rides.setdefault((s, r['wave']), {})
        if kind in ('summary', 'stand', 'sd'):
            rd[kind] = r
        elif kind in ('f', 'o', 'b', 's', 'c', 'lc', 'bd') and 'tS' in r:
            if kind == 'f' and (r.get('ph') != 'standing' or r.get('at') != 1):
                continue
            rd.setdefault(kind, {})[round(r['tS'] * 60)] = r
    return rides


def budget(b, b0, b1):
    """3.9q `stallread.py`'s along-path terms of one frame (m/s^2) and the measured d|vb|/dt."""
    v = b['vb']
    sp = math.sqrt(v[0] ** 2 + v[1] ** 2 + v[2] ** 2)
    if sp < 0.3:
        return None
    u = (v[0] / sp, v[1] / sp, v[2] / sp)
    m = b['mb'] + b['mr']
    out = {'grav': -G * u[1]}
    for k in PARTS:
        F = b.get(k)
        out[k] = (F[0] * u[0] + F[1] * u[1] + F[2] * u[2]) / m if F and None not in F else 0.0
    body = [0.0, 0.0, 0.0]
    for k in ('Fbod', 'Fhd'):
        F = b.get(k)
        if F and None not in F:
            body = [body[i] + F[i] for i in range(3)]
    out['body'] = (body[0] * u[0] + body[1] * u[1] + body[2] * u[2]) / m
    out['sum'] = sum(out[k] for k in TERMS)
    if b0 is not None and b1 is not None and 'vb' in b0 and 'vb' in b1:
        out['meas'] = (math.sqrt(sum(x * x for x in b1['vb'])) - math.sqrt(sum(x * x for x in b0['vb']))) * 30.0
    else:
        out['meas'] = None
    return out


def window(rd, k0, k1, dirn=1):
    """Means over the frames k0..k1: the budget's terms, the speed's change, the yaw ledger's sources (signed toward
    the open side)."""
    B, F, O = rd.get('b', {}), rd.get('f', {}), rd.get('o', {})
    acc = {}
    for k in range(k0, k1 + 1):
        b = B.get(k)
        if b is not None and 'vb' in b:
            g = budget(b, B.get(k - 1), B.get(k + 1))
            if g is not None:
                f0, f1 = F.get(k - 1), F.get(k + 1)
                g['dvW'] = (f1['vW'] - f0['vW']) * 30.0 if f0 and f1 else None
                for key, x in g.items():
                    if x is not None:
                        acc.setdefault(key, []).append(x)
        o = O.get(k)
        if o is not None:
            for key in YAW:
                if o.get(key) is not None:
                    acc.setdefault(key, []).append(o[key] * dirn)
    out = {key: sum(xs) / len(xs) for key, xs in acc.items()}
    out['frames'] = len(acc.get('grav', []))
    return out


def lean_of(rd, k, sigma):
    """The body's lean (deg) at frame k, toward the turn's inside (sigma, the stick's sign): from the vertical, from the
    force line (the mean contact force over the last 0.2 s), in the plane across the heading; and the same 2-vector
    difference's direction (world x, z) for the fall's side."""
    bd, o = rd.get('bd', {}).get(k), rd.get('o', {}).get(k)
    if bd is None or o is None or bd.get('db') is None or None in bd['db']:
        return None
    h = math.radians(o['hdg'])
    left = (math.cos(h), -math.sin(h))
    db = bd['db']
    if not db[1] > 0.05:
        return None
    body = math.degrees(math.atan2(db[0] * left[0] + db[2] * left[1], db[1])) * sigma
    cf = [0.0, 0.0, 0.0]
    n = 0
    for j in range(k - 11, k + 1):
        lc = rd.get('lc', {}).get(j)
        if lc is not None and None not in lc['cf']:
            cf = [cf[i] + lc['cf'][i] for i in range(3)]
            n += 1
    if n == 0 or not cf[1] > 1.0:
        return {'bank': body, 'off': None, 'e': None}
    force = math.degrees(math.atan2(cf[0] * left[0] + cf[2] * left[1], cf[1])) * sigma
    e = (db[0] / db[1] - cf[0] / cf[1], db[2] / db[1] - cf[2] / cf[1])
    return {'bank': body, 'off': body - force, 'e': e}


def load_factor(rd, k):
    lc, b = rd.get('lc', {}).get(k), rd.get('b', {}).get(k)
    if lc is None or b is None or None in lc['cf'] or 'bu' not in b:
        return None
    return sum(lc['cf'][i] * b['bu'][i] for i in range(3)) / (b['mr'] * G)


def theta_of(rd, k, dirn):
    o, b = rd.get('o', {}).get(k), rd.get('b', {}).get(k)
    if o is None or b is None or b.get('dX') is None:
        return None
    return dirn * wrap(o['hdg'] - math.degrees(math.atan2(b['dX'], b['dZ'])))


def course_of(rd, k, dirn):
    b = rd.get('b', {}).get(k)
    if b is None or 'vb' not in b or b.get('dX') is None:
        return None
    return dirn * wrap(math.degrees(math.atan2(b['vb'][0], b['vb'][2])) - math.degrees(math.atan2(b['dX'], b['dZ'])))


def up_turns(rd, climb):
    """[(k_label, k_end, ordinal)]: k_end the last frame of the up turn's own stick (None: it runs to the ride's end)."""
    S = rd.get('s', {})
    ks = sorted(S)
    out = []
    if climb:
        C = rd.get('c', {})
        kc = sorted(C)
        lab = next((k for k in ks if S[k]['ph'] == 1), None)
        if lab is None:
            return out
        starts = [lab] + [k for k in kc if C[k]['ag'] == 1]
        for i, k0 in enumerate(starts):
            down = next((k for k in kc if k > k0 and C[k]['T']), None)
            out.append((k0, None if down is None else down - 1, i + 1))
        return out
    i = 0
    n = 0
    while i < len(ks):
        if S[ks[i]]['ph'] == 1 and (i == 0 or S[ks[i - 1]]['ph'] != 1):
            j = i
            while j + 1 < len(ks) and S[ks[j + 1]]['ph'] == 1:
                j += 1
            n += 1
            ended = j + 1 < len(ks)
            out.append((ks[i], ks[j] if ended else None, n))
            i = j + 1
        else:
            i += 1
    return out


def read_turn(rd, script, k0, k_end, ordinal):
    climb = 'climb' in script
    F, O, B, S, C = rd.get('f', {}), rd.get('o', {}), rd.get('b', {}), rd.get('s', {}), rd.get('c', {})
    sm = rd.get('summary', {})
    dirn = S[k0]['dir']
    tf = sm.get('fellAfterStand')
    kf = round(tf * 60) if tf is not None else None
    last = max(F) if F else k0
    if kf is not None:
        last = min(last, kf)
    stand = [k for k in sorted(F) if k0 <= k <= last]
    rec = {'script': script, 'wave': S[k0]['wave'], 'ord': ordinal, 'dir': dirn, 'tS0': k0 / 60, 'fell': tf, 'cause': sm.get('cause'),
           'vW0': F[k0]['vW'] if k0 in F else None, 'sh0': S[k0].get('shB'), 'H0': S[k0].get('H'),
           'aoc0': B[k0]['aoc'] if k0 in B and B[k0].get('fv') else None, 'cs0': B[k0]['cs'] if k0 in B and B[k0].get('fv') else None,
           'th0': theta_of(rd, k0, dirn), 'cG0': course_of(rd, k0, dirn), 'fd0': C[k0]['fd'] if k0 in C else None}
    if not stand or k0 not in F or k0 not in O:
        rec['end'] = 'no standing frame at the label'
        return rec
    # the place and the turn at fixed tU
    at = {}
    for tu in AT:
        k = k0 + round(tu * 60)
        if k not in F or k > last or k not in O:
            at[f'{tu:g}'] = None
            continue
        ln = lean_of(rd, k, dirn)
        s, b = S.get(k), B.get(k)
        at[f'{tu:g}'] = {
            'sh': s['sh'] if s else None, 'hm': s['sh'] * s['H'] if s and s.get('sh') is not None and s.get('H') is not None else None,
            'aoc': b['aoc'] if b and b.get('fv') else None, 'ff': b['ff'] if b and b.get('fv') else None,
            'th': theta_of(rd, k, dirn), 'cG': course_of(rd, k, dirn), 'cW': s['pW'] if s else None, 'pH': s['pH'] if s else None,
            'vW': F[k]['vW'], 'vG': F[k]['vG'], 'rail': O[k]['rail'] * dirn, 'roll': O[k]['roll'] * dirn, 'ask': O[k]['ask'] * dirn,
            'bank': O[k]['bank'] * dirn, 'lean': ln['bank'] if ln else None, 'off': ln['off'] if ln else None, 'n': load_factor(rd, k), 'res': F[k]['res'], 'lim': F[k].get('lim'),
            'st': F[k].get('st'), 'uRaw': O[k].get('uRaw'), 'uA': O[k].get('uA'), 'aSat': O[k].get('aSat'),
        }
    rec['at'] = at
    dh = {}
    for tu in (0.5, 1.0, 1.2, 2.0):
        k = k0 + round(tu * 60)
        dh[f'{tu:g}'] = dirn * wrap(O[k]['hdg'] - O[k0]['hdg']) if k in O and k <= last else None
    rec['dh'] = dh
    k12 = min(last, k0 + 72)
    rec['dh_last12'] = dirn * wrap(O[k12]['hdg'] - O[k0]['hdg']) if k12 in O else None
    rec['stood12'] = last >= k0 + 72
    # the lean asked and the stick at the label (the stick is at full lock from before it)
    rec['ask0'] = O[k0]['ask'] * dirn
    rec['bank0'] = O[k0]['bank'] * dirn
    rec['stick0'] = F[k0].get('st', 0) * dirn
    # the events
    valid = [k for k in stand if B.get(k) and B[k].get('fv')]
    tk = next((k for k in valid if B[k]['vSh'] <= B[k]['cs']), None)
    far = max(valid, key=lambda k: B[k]['aoc']) if valid else None
    if climb:
        down = next((k for k in sorted(C) if k > k0 and C[k]['T']), None)
        if down is not None and down > last:
            down = None
        nxt = next((k for k in sorted(C) if k > k0 and C[k]['ag'] == 1), None)
        seg_end = last if nxt is None else min(last, nxt - 1)
    else:
        down = k_end + 1 if k_end is not None and k_end + 1 <= last else None
        seg_end = last
    seg_valid = [k for k in valid if k <= seg_end]
    far = max(seg_valid, key=lambda k: B[k]['aoc']) if seg_valid else None
    tband = next((k for k in seg_valid if far is not None and k > far and B[k]['aoc'] <= 6), None)
    if far is not None and B[far]['aoc'] <= 6:
        tband = far
    was_low = False
    reached = None
    for k in stand:
        if k > k0 + 240 or k > seg_end:
            break
        s = S.get(k)
        if s is None or s.get('sh') is None:
            continue
        if s['sh'] < 0.2:
            was_low = True
        if was_low and s['sh'] >= 0.3 and F[k]['vW'] >= 6:
            reached = k
            break
    rec['tk'] = (tk - k0) / 60 if tk is not None and tk <= seg_end else None
    # the time ledger (3.9q phase 8's split, to tk)
    allst = [k for k in sorted(F) if k <= last and k in O]
    t0 = next((k for k in allst if O[k].get('want') is not None and O[k]['want'] * dirn >= 49), None)
    rec['t0'] = (t0 - k0) / 60 if t0 is not None else None
    rec['ledger'] = None
    if t0 is not None and tk is not None and tk <= seg_end and tk > t0 and tk in O:
        Bk = O[tk]['bank'] * dirn
        k1 = next((k for k in allst if k >= t0 and O[k]['ask'] * dirn >= 25), tk)
        k1 = min(k1, tk)
        k2 = next((k for k in allst if k >= k1 and O[k]['bank'] * dirn >= Bk / 2), tk) if Bk > 0 else tk
        k2 = min(k2, tk)
        rec['ledger'] = [(t0 - k0) / 60, (k1 - t0) / 60, (k2 - k1) / 60, (tk - k2) / 60]
        rec['bank_tk'] = Bk
        rec['rail_tk'] = O[tk]['rail'] * dirn
    rec['far'] = {'t': (far - k0) / 60, 'aoc': B[far]['aoc'], 'vW': F[far]['vW'], 'sh': S[far]['sh'] if far in S else None} if far is not None else None
    rec['tband'] = (tband - k0) / 60 if tband is not None else None
    rec['band'] = {'vW': F[tband]['vW'], 'vG': F[tband]['vG'], 'sh': S[tband]['sh'] if tband in S else None, 'th': theta_of(rd, tband, dirn), 'aoc': B[tband]['aoc']} if tband is not None else None
    rec['reached'] = (reached - k0) / 60 if reached is not None else None
    back = None
    if down is not None:
        for k in range(down, last + 1):
            if all((k + j) in F and F[k + j]['yaw'] * (-dirn) > 0 for j in range(6)):
                back = (k - down) / 60
                break
    rec['down'] = {'t': (down - k0) / 60, 'T': C[down]['T'] if climb else 0, 'back': back, 'vW': F[down]['vW'] if down in F else None,
                   'th': theta_of(rd, down, dirn), 'aoc': B[down]['aoc'] if down in B and B[down].get('fv') else None,
                   'sh': S[down]['sh'] if down in S else None, 'bank': O[down]['bank'] * dirn if down in O else None} if down is not None else None
    # the end
    fell = tf is not None and kf is not None
    v_last = F[last]['vW']
    stall = fell and sm.get('cause') == 'balance' and v_last < 6
    kk = rec['tk'] is not None and tk
    if climb:
        if not fell:
            end = 'timed out and rode on' if (down is not None and C[down]['T'] == 3) else 'stood 8 s'
        elif nxt is not None and kf >= nxt:
            end = 'fell in a later climb'
        elif down is not None and kf >= down:
            end = 'fell in the turn down' if kf <= down + 30 or back is None or kf <= down + round(back * 60) + 30 else 'fell on the line'
        elif tk is None or kf < tk:
            end = 'fell before tk'
        elif tband is None or kf < tband:
            end = 'fell between tk and the band'
        else:
            end = 'fell on the band'
    else:
        if not fell:
            end = 'stood 8 s'
        elif k_end is None or kf <= k_end:
            end = 'fell in the up turn'
        elif kf <= k_end + 30:
            end = 'fell within 0.5 s of its end'
        else:
            end = 'fell later'
    rec['end'] = end
    rec['stall'] = bool(stall)
    rec['t_fall'] = (kf - k0) / 60 if fell else None
    rec['v_last'] = v_last
    if fell:
        kl = max((k for k in rd.get('bd', {}) if k <= last), default=None)
        ln = lean_of(rd, kl, 1) if kl is not None else None
        o, s = O.get(kl), S.get(kl)
        if ln and ln.get('e') and o and s and s.get('fh') is not None:
            h = math.radians(o['hdg'])
            left = (math.cos(h), -math.sin(h))
            # the stick's side on the last standing frame (the turn's inside)
            st = F[kl].get('st', 0) if kl in F else 0
            sig = 1 if st > 0 else -1 if st < 0 else 0
            across = ln['e'][0] * left[0] + ln['e'][1] * left[1]
            rec['side'] = 'none' if sig == 0 else 'inside' if across * sig > 0 else 'outside'
            fh = math.radians(s['fh'])
            up = (-math.sin(fh), -math.cos(fh))
            rec['face'] = 'face' if ln['e'][0] * up[0] + ln['e'][1] * up[1] > 0 else 'beach'
            rec['off_last'] = math.degrees(math.atan(math.hypot(*ln['e'])))
    # the ledgers' windows
    wins = {}
    if tk is not None and tk <= seg_end and tk > k0:
        wins['to_tk'] = window(rd, k0, tk, dirn)
        if tband is not None and tband > tk:
            wins['tk_band'] = window(rd, tk, tband, dirn)
    wins['first12'] = window(rd, k0, min(last, k0 + 72), dirn)
    if climb and down is not None:
        wins['down1'] = window(rd, down, min(last, down + 60), dirn)
    rec['win'] = wins
    # the distance ledger
    if tk is not None and tk <= seg_end and k0 in B and B[k0].get('fv'):
        rec['run_ahead'] = B[tk]['aoc'] - B[k0]['aoc']
        rec['dv_tk'] = F[tk]['vW'] - F[k0]['vW']
        if tband is not None and tband > tk:
            rec['won_back'] = B[tk]['aoc'] - B[tband]['aoc']
            rec['dv_band'] = F[tband]['vW'] - F[tk]['vW']
    # the per-frame series the radius table and the replay use (every 2nd frame): tU, hdg change, vW, rail, aoc
    ser = []
    for k in stand:
        if k > seg_end or k > k0 + 300:
            break
        if (k - k0) % 2:
            continue
        b = B.get(k)
        ser.append([round((k - k0) / 60, 4), round(dirn * wrap(O[k]['hdg'] - O[k0]['hdg']), 2) if k in O else None, F[k]['vW'],
                    round(O[k]['rail'] * dirn, 2) if k in O else None, b['aoc'] if b and b.get('fv') else None,
                    round(F[k]['yaw'] * dirn, 4), b['cs'] if b and b.get('fv') else None, round(course_of(rd, k, dirn), 2) if course_of(rd, k, dirn) is not None else None,
                    b['vSh'] if b and b.get('fv') else None, C[k]['m'] if k in C else None])
    rec['ser'] = ser
    return rec


def read_all(root, arms, seeds):
    recs = []
    for arm in arms:
        for seed in seeds:
            path = f'{root}/{arm}/big_s{seed}.jsonl'
            if not os.path.exists(path):
                print(f'(missing {path})', file=sys.stderr)
                continue
            rides = load(path)
            for (script, wave), rd in sorted(rides.items()):
                if script == 'hisway' or rd.get('summary', {}).get('stand') is None or 's' not in rd:
                    continue
                for k0, k_end, n in up_turns(rd, 'climb' in script):
                    rec = read_turn(rd, script, k0, k_end, n)
                    rec.update({'arm': arm, 'seed': seed})
                    recs.append(rec)
    return recs


def vbin(v):
    return None if v is None else '<7' if v < 7 else '7–9' if v < 9 else '9–11' if v < 11 else '11–13' if v < 13 else '13+'


def sbin(s):
    return None if s is None else '<0.1' if s < 0.1 else '0.1–0.2' if s < 0.2 else '0.2+'


def table(head, rows):
    out = ['| ' + ' | '.join(head) + ' |', '|' + '|'.join(' --- ' for _ in head) + '|']
    for r in rows:
        out.append('| ' + ' | '.join(str(x) for x in r) + ' |')
    return '\n'.join(out)


def count(recs, key):
    out = {}
    for r in recs:
        out[r.get(key)] = out.get(r.get(key), 0) + 1
    return out


def main():
    root, out_dir = sys.argv[1], sys.argv[2]
    arms = (sys.argv[3] if len(sys.argv) > 3 else 'A0,P2').split(',')
    seeds = [int(x) for x in (sys.argv[4] if len(sys.argv) > 4 else '1,2,3,4,5').split(',')]
    recs = read_all(root, arms, seeds)
    os.makedirs(out_dir, exist_ok=True)
    with open(f'{out_dir}/turns.jsonl', 'w') as f:
        for r in recs:
            f.write(json.dumps(r) + '\n')
    first = [r for r in recs if r['ord'] == 1 and 'at' in r]
    kinds = (('the S-lines', lambda r: 'sline' in r['script']), ('the climb drives', lambda r: 'climb' in r['script']))
    print(f'# Up turns and climbs from his catch ({root}; seeds {seeds})\n')
    print('Rides that stood, with a first up turn labelled, per arm and drive:\n')
    print(table(['arm', 'drive', 'first up turns', 'later up turns', 'vW at the label p50 (p10–p90)', 'share at the label p50', 'm ahead of the crest at the label p50'],
                [[arm, name, len([r for r in first if r['arm'] == arm and sel(r)]), len([r for r in recs if r['arm'] == arm and sel(r) and r['ord'] > 1]),
                  f"{fmt(med([r['vW0'] for r in first if r['arm'] == arm and sel(r)]))} ({fmt(q([r['vW0'] for r in first if r['arm'] == arm and sel(r)], 0.1))}–{fmt(q([r['vW0'] for r in first if r['arm'] == arm and sel(r)], 0.9))})",
                  fmt(med([r['sh0'] for r in first if r['arm'] == arm and sel(r)]), 3), fmt(med([r['aoc0'] for r in first if r['arm'] == arm and sel(r)]), 1)]
                 for arm in arms for name, sel in kinds]))
    # the ends
    print('\n## How the first up turn ends\n')
    for name, sel in kinds:
        ends = sorted({r['end'] for r in first if sel(r)})
        print(f'**{name}**\n')
        print(table(['arm', 'first up turns'] + ends + ['of the falls: stalls (under 6 m/s)', 'inside / outside', 'toward the face / the beach'],
                    [[arm, len([r for r in first if r['arm'] == arm and sel(r)])] + [count([r for r in first if r['arm'] == arm and sel(r)], 'end').get(e, 0) for e in ends]
                     + [sum(1 for r in first if r['arm'] == arm and sel(r) and r.get('stall')),
                        f"{sum(1 for r in first if r['arm'] == arm and sel(r) and r.get('side') == 'inside')} / {sum(1 for r in first if r['arm'] == arm and sel(r) and r.get('side') == 'outside')}",
                        f"{sum(1 for r in first if r['arm'] == arm and sel(r) and r.get('face') == 'face')} / {sum(1 for r in first if r['arm'] == arm and sel(r) and r.get('face') == 'beach')}"]
                     for arm in arms]))
        print()
    # the place and the turn over time
    print('## The place and the turn over time (first up turns; medians of the rides standing then)\n')
    cols = (('standing', None), ('share', 'sh'), ('height m', 'hm'), ('m ahead of the crest', 'aoc'), ('θ °', 'th'), ('course over the ground °', 'cG'), ('vW', 'vW'), ('vG', 'vG'),
            ('rail °', 'rail'), ('lean asked °', 'ask'), ('body\'s bank °', 'bank'), ('leg line from vertical °', 'lean'), ('leg line from the force line °', 'off'), ('legs\' load / weight', 'n'), ('reserve', 'res'))
    for arm in arms:
        for name, sel in kinds:
            mine = [r for r in first if r['arm'] == arm and sel(r)]
            rows = []
            for tu in AT:
                key = f'{tu:g}'
                got = [r['at'][key] for r in mine if r['at'].get(key)]
                rows.append([f'{tu:g}'] + [len(got) if c is None else fmt(med([g.get(c) for g in got]), 3 if c in ('sh', 'res') else 2 if c in ('hm', 'n') else 1) for _, c in cols])
            print(f'**{arm}, {name}** ({len(mine)} first up turns)\n')
            print(table(['tU s'] + [c for c, _ in cols], rows))
            print()
    # the heading's change
    print('## The heading\'s change toward the open side (first up turns, deg; standing then)\n')
    print(table(['arm', 'drive', 'by 0.5 s', 'by 1.0 s', 'by 1.2 s', 'by 2.0 s', 'by 1.2 s or the last standing frame (L6\'s measure)'],
                [[arm, name] + [f"{fmt(med([r['dh'][k] for r in first if r['arm'] == arm and sel(r)]), 1)} (n {sum(1 for r in first if r['arm'] == arm and sel(r) and r['dh'][k] is not None)})" for k in ('0.5', '1', '1.2', '2')]
                 + [fmt(med([r['dh_last12'] for r in first if r['arm'] == arm and sel(r)]), 1)] for arm in arms for name, sel in kinds]))
    # the events of a climb
    print('\n## The events of a climb (the climb drives\' first climbs)\n')
    rows = []
    for arm in arms:
        mine = [r for r in first if r['arm'] == arm and 'climb' in r['script']]
        s12 = [r for r in mine if r['stood12']]
        rows.append([arm, len(mine), len(s12), sum(1 for r in s12 if r['tk'] is not None and r['tk'] <= 4), f"{fmt(med([r['tk'] for r in mine]))} ({fmt(q([r['tk'] for r in mine], 0.1))}–{fmt(q([r['tk'] for r in mine], 0.9))}; n {sum(1 for r in mine if r['tk'] is not None)})",
                     f"{fmt(med([r['far']['aoc'] for r in mine if r['far']]), 1)} at {fmt(med([r['far']['t'] for r in mine if r['far']]))} s",
                     f"{sum(1 for r in mine if r['tband'] is not None)}; {fmt(med([r['tband'] for r in mine]))} s; vW {fmt(med([r['band']['vW'] for r in mine if r['band']]))}",
                     sum(1 for r in mine if r['reached'] is not None),
                     ' / '.join(str(sum(1 for r in mine if r['down'] and r['down']['T'] == T)) for T in (1, 2, 3)),
                     f"{fmt(med([r['down']['back'] for r in mine if r['down']]))} (n {sum(1 for r in mine if r['down'] and r['down']['back'] is not None)} of {sum(1 for r in mine if r['down'])})"])
    print(table(['arm', 'first climbs', 'standing 1.2 s after the label', 'of those, tk within 4 s', 'tk s p50 (p10–p90)', 'the farthest point: m ahead p50, when', 'back to the band: n; when p50; vW there p50',
                 'climbs reached', 'the turn down by T1 / T2 / T3', 'the board turns the new way after s p50'], rows))
    # by bin
    print('\n## By the speed and the height at the label (first up turns, A0 and P2 apart)\n')
    for name, sel in kinds:
        rows = []
        for arm in arms:
            for vb in ('<7', '7–9', '9–11', '11–13', '13+'):
                for sb in ('<0.1', '0.1–0.2'):
                    mine = [r for r in first if r['arm'] == arm and sel(r) and vbin(r['vW0']) == vb and sbin(r['sh0']) == sb]
                    if not mine:
                        continue
                    fellturn = sum(1 for r in mine if r['end'] in ('fell in the up turn', 'fell within 0.5 s of its end', 'fell before tk', 'fell between tk and the band'))
                    rows.append([arm, vb, sb, len(mine), fellturn, fmt(med([r['dh']['1.2'] for r in mine]), 1), fmt(med([r['tk'] for r in mine])), sum(1 for r in mine if r['tband'] is not None),
                                 sum(1 for r in mine if r['reached'] is not None), sum(1 for r in mine if r['end'] in ('stood 8 s', 'timed out and rode on'))])
        print(f'**{name}**\n')
        print(table(['arm', 'vW at the label', 'share at the label', 'first up turns', 'fell in the turn (S-line: in it or within 0.5 s; climb: before the band)', 'heading by 1.2 s ° p50', 'tk s p50', 'back to the band', 'climbs reached', 'stood 8 s'], rows))
        print()
    # the radius by the rail
    print('## The radius by the rail (first up turns, every 2nd standing frame of the up turn with the stick still the up turn\'s; vW over the yaw rate)\n')
    rows = []
    for arm in arms:
        for lo, hi in ((0, 10), (10, 20), (20, 25), (25, 30), (30, 35), (35, 40), (40, 90)):
            R, W, V, LV, RL = [], [], [], [], []
            for r in first:
                if r['arm'] != arm:
                    continue
                for tu, dh, vw, rail, aoc, yaw, cs, cg, vsh, m in r['ser']:
                    if rail is None or not lo <= rail < hi or ('climb' in r['script'] and m == 2) or ('sline' in r['script'] and tu > 1.2):
                        continue
                    W.append(yaw)
                    V.append(vw)
                    RL.append(rail)
                    LV.append(math.degrees(G * math.tan(math.radians(max(0.0, min(80.0, rail)))) / max(vw, 1.0)))
                    if yaw > 1:
                        R.append(vw / math.radians(yaw))
            if W:
                rows.append([arm, f'{lo}–{hi}', len(W), fmt(med(V)), fmt(med(W), 1), fmt(med(R), 1), fmt(q(R, 0.25), 1), fmt(q(R, 0.75), 1), fmt(med(RL), 1), fmt(med(LV), 1)])
    print(table(['arm', 'rail °', 'frames', 'vW p50', 'yaw rate °/s p50', 'radius m p50', 'p25', 'p75', 'rail ° p50', 'a level banked turn at each frame\'s own rail and speed (g tan(rail) / vW) °/s p50'], rows))
    # the ledgers
    print('\n## The time ledger (first up turns that reach tk; s; 3.9q phase 8\'s split with tk in place of t15)\n')
    rows = []
    for arm in arms:
        for name, sel in kinds:
            mine = [r for r in first if r['arm'] == arm and sel(r) and r.get('ledger')]
            if not mine:
                continue
            L = [r['ledger'] for r in mine]
            rows.append([arm, name, len(mine), fmt(med([-x[0] for x in L])), fmt(med([x[1] + x[2] + x[3] for x in L])), fmt(med([x[1] for x in L])), fmt(med([x[2] for x in L])), fmt(med([x[3] for x in L])),
                         fmt(med([(x[1] + x[2]) / (x[1] + x[2] + x[3]) for x in L if x[1] + x[2] + x[3] > 0])), fmt(med([r['bank_tk'] for r in mine]), 1), fmt(med([r['rail_tk'] for r in mine]), 1)])
    print(table(['arm', 'drive', 'rides', 'the stick\'s full lock before the label', 'full lock to tk', '1 the stick to the lean asked (half of 50°)', '2 the ask to the body\'s bank (half of its value at tk)', '3 the bank to tk',
                 'the rider\'s share (1 + 2)', 'the body\'s bank at tk °', 'the rail at tk °'], rows))
    print('\nOn the S-lines the stick turns back 1.2 s after the label, so their tk is reached under the up turn\'s stick only when it comes before that.\n')
    print('\n## The distance and speed ledgers (the climb drives\' first climbs that reach tk; medians)\n')
    rows = []
    for arm in arms:
        mine = [r for r in first if r['arm'] == arm and 'climb' in r['script'] and r.get('run_ahead') is not None]
        rows.append([arm, len(mine), fmt(med([r['run_ahead'] for r in mine]), 1), fmt(med([r['dv_tk'] for r in mine])), sum(1 for r in mine if r.get('won_back') is not None),
                     fmt(med([r.get('won_back') for r in mine]), 1), fmt(med([r.get('dv_band') for r in mine]))])
    print(table(['arm', 'reach tk', 'm run ahead of the crest, label to tk', 'vW change over it', 'reach the band', 'm won back, tk to the band', 'vW change over it'], rows))
    HEAD = ['grav', 'Fp', 'Fb', 'Ffr', 'Ffin', 'Frl', 'Fam+Frad', 'body', 'sum', 'meas', 'dvW']
    print('\n## The budget along the path (m/s², means over the window, then the median over rides) and the yaw ledger\'s sources\n')
    rows = []
    yrows = []
    for arm in arms:
        for name, sel in kinds:
            for wname in ('first12', 'to_tk', 'tk_band', 'down1'):
                got = [r['win'][wname] for r in first if r['arm'] == arm and sel(r) and wname in r.get('win', {}) and r['win'][wname].get('frames', 0) >= 6]
                if not got:
                    continue
                def m(key):
                    if key == 'Fam+Frad':
                        return med([g.get('Fam', 0) + g.get('Frad', 0) for g in got])
                    return med([g.get(key) for g in got])
                rows.append([arm, name, wname, len(got)] + [fmt(m(k)) for k in HEAD])
                yrows.append([arm, name, wname, len(got)] + [fmt(med([g.get(k) for g in got]), 1) for k in YAW])
    print(table(['arm', 'drive', 'window', 'rides'] + HEAD, rows))
    print('\nWindows: `first12` the label to +1.2 s; `to_tk` the label to tk; `tk_band` tk to the band; `down1` the turn down\'s first second.\n')
    print(table(['arm', 'drive', 'window', 'rides'] + list(YAW), yrows))
    print('\nThe yaw ledger\'s entries are the `o` row\'s, about the vertical, + toward the open side (the up turn\'s way). The yaw rate (`f.yaw`) is in deg/s.')


if __name__ == '__main__':
    main()
