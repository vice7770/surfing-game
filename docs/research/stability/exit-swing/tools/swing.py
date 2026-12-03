"""3.8w: the swing back after the release, by source (REGISTRATION.md §2-§6). Written after the registration was pushed.

usage: python3 -I swing.py <set> [<set> ...]    (sets: U-m8 V-m8 U-b1 V-b1 H-b1)

Signs: toward the steer (+ = the inside of the turn just made), sd = +1 left, -1 right.
  yaw ledgers x sd; board-alone roll ledgers (q*) x -sd; deck roll acceleration (r.dk) x sd (frames solved whole only, apt == 0);
  o.roll, o.rail, o.bank, o.ask, o.rBank, o.pM, f.yaw x sd; the hips' active twist (w.twAct) and its whole torque (w.twT) x sd
  (+ = toward the steer on the board, `finish`: tb.torque = I_u (before - upper) / h, the spring with tb.active in it).
"""
import math
import os
import statistics
import sys
sys.path.insert(0, os.path.dirname(__file__))
from rows import balance_fall, fall
from sets import get

REL = 120
K = 800.0
DEG = 180 / math.pi
WATER_DK = ('weight', 'buoyancy', 'pressure', 'suction', 'friction', 'fins', 'rails', 'froth', 'addedMass', 'gyro', 'riderWater')
PASSIVE_DK = ('gravity', 'carry', 'leg', 'yawCouple')
COMMAND_DK = ('swing', 'twist', 'hand', 'pitch', 'drive', 'limbs')
YAW = {'HULL': ('yP', 'yB', 'ySuc', 'yFr'), 'FOILS': ('yRail', 'yFin'), 'OTHER': ('yAm', 'yRad', 'yBed', 'yFro', 'yGy'), 'RIDER': ('yRid',)}
ROLL = {'HULL': ('qP', 'qB', 'qSuc', 'qFr'), 'FOILS': ('qRail', 'qFin'), 'OTHER': ('qAm', 'qRad', 'qBed', 'qFro', 'qGy'), 'RIDER': ('qRid',)}


def frames(rd, a, b):
    return [n for n in range(a, b) if n in rd.fr and all(k in rd.fr[n] for k in 'fow')]


def ankle_cmd(rd, ns):
    """The ankle's commanded deck share per frame (rad/s^2, raw sign): dk.ankle x (-K aRest) / aT; |aT| < 1 uses the median ratio."""
    ratios = []
    for n in ns:
        r, w = rd.fr[n].get('r'), rd.fr[n]['w']
        if r and r['apt'] == 0 and abs(w['aT']) >= 1:
            ratios.append(r['dk'].get('ankle', 0.0) / w['aT'])
    g = statistics.median(ratios) if ratios else 0.0
    out = {}
    for n in ns:
        r, w = rd.fr[n].get('r'), rd.fr[n]['w']
        if not r or r['apt'] != 0:
            continue
        tc = -K * w['aRest']
        out[n] = r['dk'].get('ankle', 0.0) * tc / w['aT'] if abs(w['aT']) >= 1 else g * tc
    return out


def window(rd, a, b):
    """Window means, toward the steer. Returns None with no frames."""
    ns = frames(rd, a, b)
    if not ns:
        return None
    sd = rd.sd
    m = {}
    def mean(vals):
        vals = [v for v in vals if v is not None]
        return sum(vals) / len(vals) if vals else None
    for g, keys in YAW.items():
        m['y' + g] = mean([sd * sum(rd.fr[n]['w'].get(k, 0.0) for k in keys) for n in ns])
    m['yWATER'] = m['yHULL'] + m['yFOILS'] + m['yOTHER']
    m['yTot'] = mean([sd * rd.fr[n]['w']['yTot'] for n in ns])
    for k in ('yP', 'yRail', 'yFin', 'yAm', 'yFr', 'yB'):
        m[k] = mean([sd * rd.fr[n]['w'][k] for n in ns])
    m['twAct'] = mean([sd * rd.fr[n]['w']['twAct'] for n in ns])
    m['twT'] = mean([sd * rd.fr[n]['w']['twT'] for n in ns])
    m['twCmd'] = mean([sd * rd.fr[n]['o']['tw'] for n in ns])
    for g, keys in ROLL.items():
        m['q' + g] = mean([-sd * sum(rd.fr[n]['w'].get(k, 0.0) for k in keys) for n in ns])
    m['qWATER'] = m['qHULL'] + m['qFOILS'] + m['qOTHER']
    for k in ('qP', 'qRail', 'qFin', 'qB'):
        m[k] = mean([-sd * rd.fr[n]['w'][k] for n in ns])
    # the deck's roll acceleration by source, frames solved whole
    whole = [n for n in ns if 'r' in rd.fr[n] and rd.fr[n]['r']['apt'] == 0]
    m['apart'] = 1 - len(whole) / len(ns)
    m['nWhole'] = len(whole)
    if whole:
        ac = ankle_cmd(rd, whole)
        dk = lambda n, k: rd.fr[n]['r']['dk'].get(k, 0.0)
        m['dWATER'] = mean([sd * sum(dk(n, k) for k in WATER_DK) for n in whole])
        m['dPASS'] = mean([sd * (sum(dk(n, k) for k in PASSIVE_DK) + dk(n, 'ankle') - ac[n]) for n in whole])
        m['dCMD'] = mean([sd * (sum(dk(n, k) for k in COMMAND_DK) + ac[n]) for n in whole])
        m['dAnkCmd'] = mean([sd * ac[n] for n in whole])
        m['dAnkPas'] = mean([sd * (dk(n, 'ankle') - ac[n]) for n in whole])
        m['dSwing'] = mean([sd * dk(n, 'swing') for n in whole])
        m['dYawC'] = mean([sd * dk(n, 'yawCouple') for n in whole])
        m['dCarry'] = mean([sd * dk(n, 'carry') for n in whole])
        m['dGrav'] = mean([sd * dk(n, 'gravity') for n in whole])
        m['dLeg'] = mean([sd * dk(n, 'leg') for n in whole])
        m['dPress'] = mean([sd * dk(n, 'pressure') for n in whole])
        m['dRails'] = mean([sd * dk(n, 'rails') for n in whole])
        m['dBuoy'] = mean([sd * dk(n, 'buoyancy') for n in whole])
        m['dT'] = mean([sd * rd.fr[n]['r']['dkT'] for n in whole])
    # commands and state
    o = lambda k: mean([sd * rd.fr[n]['o'][k] for n in ns if rd.fr[n]['o'].get(k) is not None])
    for k in ('ask', 'rBank', 'bank', 'roll', 'rail', 'pM', 'cap'):
        m[k] = o(k)
    m['aRestDeg'] = mean([sd * rd.fr[n]['w']['aRest'] * DEG for n in ns])
    m['aT'] = mean([sd * rd.fr[n]['w']['aT'] for n in ns])
    m['uA'] = mean([sd * rd.fr[n]['o']['uA'] for n in ns if rd.fr[n]['o'].get('uA') is not None])
    m['swT'] = mean([sd * rd.fr[n]['w']['swT'] for n in ns])
    m['yaw'] = mean([sd * rd.fr[n]['f']['yaw'] for n in ns])
    m['vS'] = mean([rd.fr[n]['o']['vS'] for n in ns if rd.fr[n]['o'].get('vS') is not None])
    m['M'] = mean([-sd * rd.fr[n]['w']['qRid'] for n in ns])
    m['n'] = len(ns)
    return m


def at(rd, n, k, src='o'):
    x = rd.fr.get(n, {}).get(src)
    if x is None or x.get(k) is None:
        return None
    return rd.sd * x[k]


def cls(d):
    """REGISTRATION §6 on one pair's differences d (arm - base, window means)."""
    if d.get('dT') is None or d.get('dCMD') is None:
        roll_logic = roll_phys = None
    else:
        T, C, W = d['dT'], d['dCMD'], d['dWATER']
        roll_logic = C * T > 0 and abs(C) >= 0.5 * abs(T)
        roll_phys = (C * T <= 0 or abs(C) < 0.25 * abs(T)) and W * T > 0 and abs(W) >= 0.5 * abs(T)
    Y, A = d['yWATER'], d['twAct']
    # the swing back is away from the steer (-); logic if the active twist's difference is away and >= half the water's
    yaw_logic = A < 0 and abs(A) >= 0.5 * abs(Y)
    yaw_phys = A >= 0 or abs(A) < 0.25 * abs(Y)
    if roll_logic or yaw_logic:
        return 'LOGIC', roll_logic, yaw_logic
    if roll_phys and yaw_phys:
        return 'PHYSICS', roll_logic, yaw_logic
    return 'MIXED', roll_logic, yaw_logic


def diff(a, b):
    return {k: (a[k] - b[k]) if (a.get(k) is not None and b.get(k) is not None and not isinstance(a[k], str)) else None for k in a}


def fmt(x, nd=1):
    return '-' if x is None else f'{x:+.{nd}f}'


def select(base, armr):
    prim, comp = [], []
    for rid in sorted(base):
        b, a = base[rid], armr.get(rid)
        if a is None or not (a.label and b.label and a.label.get('stood') and b.label.get('stood')):
            continue
        fa, fb = fall(a), fall(b)
        up = (fa is None or fa > 2.0) and (fb is None or fb > 2.0)
        if not up:
            continue
        sooner = balance_fall(a) and fa > 2.0 and (fb is None or fa <= fb - 0.25)
        (prim if sooner else comp).append(rid)
    return prim, comp


def report(name):
    bn, base, an, armr, legs = get(name)
    prim, comp = select(base, armr)
    print(f'\n=== {name} ({legs}): {an} against {bn}. primary (the arm falls 0.25 s or more sooner, after REL): {len(prim)}; comparison: {len(comp)}')
    rows = []
    for rid in prim + comp:
        b, a = base[rid], armr[rid]
        fa, fb = fall(a), fall(b)
        end = round(((fa if rid in prim else min(x for x in (fa, fb, 9.0) if x is not None)) - 0.25) * 60)
        W = {'W0': (90, 120), 'W1': (REL, min(150, end)), 'W2': (REL, min(180, end)), 'WF': (REL, end)}
        out = {'rid': rid, 'prim': rid in prim, 'fa': fa, 'fb': fb, 'cause_b': b.label.get('cause') if fb else 'lasts'}
        for wn, (x, y) in W.items():
            wa, wb = window(a, x, y), window(b, x, y)
            out[wn] = (wa, wb, diff(wa, wb) if wa and wb else None)
        # the swing back: the yaw rate and the rail from REL
        sw = {}
        for t in (2.0, 2.25, 2.5, 3.0):
            n = round(t * 60)
            sw[t] = tuple((at(r, n, 'yaw', 'f'), at(r, n, 'rail'), at(r, n, 'roll'), at(r, n, 'bank'), at(r, n, 'ask'), at(r, n, 'tw')) for r in (b, a))
        out['sw'] = sw
        rows.append(out)
    # per-ride print, primary first
    for out in rows:
        tag = 'PRIMARY' if out['prim'] else 'comp'
        d1 = out['W1'][2]
        c = cls(d1) if d1 else ('-', None, None)
        out['class'] = c
        print(f'\n{out["rid"]} [{tag}] {bn} {out["cause_b"]} {fmt(out["fb"],2) if out["fb"] else "lasts"} -> {an} {fmt(out["fa"],2) if out["fa"] else "lasts"}; W1 class {c[0]} (roll logic {c[1]}, yaw logic {c[2]})')
        for t, (sb, sa) in out['sw'].items():
            print(f'   tS {t}: yaw {fmt(sb[0],0)}->{fmt(sa[0],0)} deg/s  rail {fmt(sb[1])}->{fmt(sa[1])}  roll {fmt(sb[2])}->{fmt(sa[2])}  bank {fmt(sb[3])}->{fmt(sa[3])}  ask {fmt(sb[4])}->{fmt(sa[4])}  hips cmd {fmt(sb[5],0)}->{fmt(sa[5],0)}')
        for wn in ('W0', 'W1', 'W2', 'WF'):
            wa, wb, d = out[wn]
            if not d:
                print(f'   {wn}: -')
                continue
            print(f'   {wn} ({wb["n"]}/{wa["n"]} fr; apart {wb["apart"]:.2f}/{wa["apart"]:.2f}) yaw N.m base/arm/diff: WATER {fmt(wb["yWATER"])}/{fmt(wa["yWATER"])}/{fmt(d["yWATER"])} '
                  f'[HULL {fmt(d["yHULL"])} FOILS {fmt(d["yFOILS"])} OTHER {fmt(d["yOTHER"])}] RIDER {fmt(d["yRIDER"])} twAct {fmt(wb["twAct"])}/{fmt(wa["twAct"])}/{fmt(d["twAct"])} twT {fmt(d["twT"])} yTot {fmt(d["yTot"],2)}')
            print(f'      deck roll rad/s2 diff: T {fmt(d.get("dT"))} WATER {fmt(d.get("dWATER"))} [press {fmt(d.get("dPress"))} rails {fmt(d.get("dRails"))} buoy {fmt(d.get("dBuoy"))}] PASS {fmt(d.get("dPASS"))} [ankle pas {fmt(d.get("dAnkPas"))} carry {fmt(d.get("dCarry"))} grav {fmt(d.get("dGrav"))} leg {fmt(d.get("dLeg"))} yawC {fmt(d.get("dYawC"))}] CMD {fmt(d.get("dCMD"))} [ankle cmd {fmt(d.get("dAnkCmd"))} swing {fmt(d.get("dSwing"))}]')
            print(f'      board roll N.m diff: WATER {fmt(d["qWATER"])} [press {fmt(d["qP"])} rails {fmt(d["qRail"])} fins {fmt(d["qFin"])} buoy {fmt(d["qB"])}] RIDER(M) {fmt(d["qRIDER"])} | state base/arm: bank {fmt(wb["bank"])}/{fmt(wa["bank"])} roll {fmt(wb["roll"])}/{fmt(wa["roll"])} rail {fmt(wb["rail"])}/{fmt(wa["rail"])} yaw {fmt(wb["yaw"],0)}/{fmt(wa["yaw"],0)} vS {fmt(wb["vS"],2)}/{fmt(wa["vS"],2)}')
            print(f'      commands base/arm: ask {fmt(wb["ask"])}/{fmt(wa["ask"])} rBank {fmt(wb["rBank"])}/{fmt(wa["rBank"])} aRest {fmt(wb["aRestDeg"],2)}/{fmt(wa["aRestDeg"],2)} deg  aT {fmt(wb["aT"])}/{fmt(wa["aT"])}  hips cmd {fmt(wb["twCmd"])}/{fmt(wa["twCmd"])}  swT {fmt(wb["swT"])}/{fmt(wa["swT"])}  M {fmt(wb["M"])}/{fmt(wa["M"])}')
    # summary
    for grp, sel in (('primary', [o for o in rows if o['prim']]), ('comparison', [o for o in rows if not o['prim']])):
        print(f'\n--- {name} {grp} ({len(sel)} pairs): W1 classes ' + str({k: sum(1 for o in sel if o['class'][0] == k) for k in ('LOGIC', 'PHYSICS', 'MIXED', '-')}))
        for wn in ('W0', 'W1', 'W2', 'WF'):
            ds = [o[wn][2] for o in sel if o[wn][2]]
            if not ds:
                continue
            def med(k):
                v = [d[k] for d in ds if d.get(k) is not None]
                return statistics.median(v) if v else None
            def up(k):
                v = [d[k] for d in ds if d.get(k) is not None]
                return f'{sum(1 for x in v if x > 0)}/{len(v)}'
            print(f'   {wn} median diff: yaw WATER {fmt(med("yWATER"))} ({up("yWATER")} +) HULL {fmt(med("yHULL"))} FOILS {fmt(med("yFOILS"))} OTHER {fmt(med("yOTHER"))} RIDER {fmt(med("yRIDER"))} twAct {fmt(med("twAct"))} ({up("twAct")} +) hips cmd {fmt(med("twCmd"))}'
                  f' | deck T {fmt(med("dT"))} ({up("dT")} +) WATER {fmt(med("dWATER"))} PASS {fmt(med("dPASS"))} CMD {fmt(med("dCMD"))} ({up("dCMD")} +) ankle cmd {fmt(med("dAnkCmd"))} swing {fmt(med("dSwing"))}'
                  f' | ask {fmt(med("ask"))} bank {fmt(med("bank"))} roll {fmt(med("roll"))} rail {fmt(med("rail"))} yaw {fmt(med("yaw"),0)} aRest {fmt(med("aRestDeg"),2)} M {fmt(med("M"))}')
    return rows


if __name__ == '__main__':
    for nm in sys.argv[1:]:
        report(nm)
