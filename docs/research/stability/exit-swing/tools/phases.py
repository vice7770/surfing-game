"""3.8w, not registered (README §4): the release read by phase instead of by fixed window.

Phase 1, the swing: REL to the board's least toward-steer rail within 1.0 s of REL (t_out).
Phase 2, the return: t_out to F - 0.25 (the arm's fall; the base read over the same frames, or to its own fall if sooner).
Per pair: the state at REL, at t_out and at F - 0.25; the side the pair goes over (the sign of the bank at the last
standing frame); the body against the force line over the last 1.0 s; and the deck's roll-rate change by source over each
phase (rad/s: the sum of dk x 1/60 over the frames solved whole), with the ankle split (commanded = -K aRest share).
usage: python3 -I phases.py <set> [...]
"""
import math
import os
import statistics
import sys
sys.path.insert(0, os.path.dirname(__file__))
from rows import fall
from sets import get
from swing import REL, ankle_cmd, select, WATER_DK, PASSIVE_DK, COMMAND_DK

G = 9.81


def val(rd, n, k, src='o'):
    x = rd.fr.get(n, {}).get(src)
    return None if x is None or x.get(k) is None else rd.sd * x[k]


def last(rd):
    ns = [n for n in rd.fr if 'o' in rd.fr[n] and 'f' in rd.fr[n]]
    return max(ns) if ns else None


def t_out(rd, end):
    best, bn = None, None
    for n in range(REL, min(REL + 60, end)):
        r = val(rd, n, 'rail')
        if r is not None and (best is None or r < best):
            best, bn = r, n
    return bn, best


def yaw_min(rd, end):
    best, bn = None, None
    for n in range(REL, min(REL + 60, end)):
        r = val(rd, n, 'yaw', 'f')
        if r is not None and (best is None or r < best):
            best, bn = r, n
    return bn, best


def budget(rd, a, b):
    """Roll-rate change by group over frames [a, b) solved whole (rad/s), the yaw impulse by group (N.m.s)."""
    ns = [n for n in range(a, b) if n in rd.fr and all(k in rd.fr[n] for k in 'fow')]
    whole = [n for n in ns if 'r' in rd.fr[n] and rd.fr[n]['r']['apt'] == 0]
    sd = rd.sd
    out = {'n': len(ns), 'whole': len(whole)}
    if whole:
        ac = ankle_cmd(rd, whole)
        dk = lambda n, k: rd.fr[n]['r']['dk'].get(k, 0.0)
        out['WATER'] = sum(sd * sum(dk(n, k) for k in WATER_DK) for n in whole) / 60
        out['ANKcmd'] = sum(sd * ac[n] for n in whole) / 60
        out['ANKpas'] = sum(sd * (dk(n, 'ankle') - ac[n]) for n in whole) / 60
        out['PASS'] = out['ANKpas'] + sum(sd * sum(dk(n, k) for k in PASSIVE_DK) for n in whole) / 60
        out['CMD'] = out['ANKcmd'] + sum(sd * sum(dk(n, k) for k in COMMAND_DK) for n in whole) / 60
        out['T'] = sum(sd * rd.fr[n]['r']['dkT'] for n in whole) / 60
    if ns:
        w = lambda k: sum(sd * rd.fr[n]['w'][k] for n in ns) / 60
        out['yWATER'] = sum(sd * sum(rd.fr[n]['w'][k] for k in ('yP', 'yB', 'ySuc', 'yFr', 'yRail', 'yFin', 'yAm', 'yRad', 'yBed', 'yFro', 'yGy')) for n in ns) / 60
        out['yFOILS'] = w('yRail') + w('yFin')
        out['yHULL'] = w('yP') + w('yB') + w('ySuc') + w('yFr')
        out['twAct'] = w('twAct')
        out['twT'] = w('twT')
        out['yRid'] = w('yRid')
    return out


def ahead(rd, a, b):
    """Mean of (bank - force line) over frames [a, b), deg; the force line atan(vS * yaw / g) toward the steer."""
    v = []
    for n in range(a, b):
        bank, yaw, vs = val(rd, n, 'bank'), val(rd, n, 'yaw', 'f'), rd.fr.get(n, {}).get('o', {}).get('vS')
        if None in (bank, yaw, vs):
            continue
        v.append(bank - math.degrees(math.atan(vs * math.radians(yaw) / G)))
    return sum(v) / len(v) if v else None


def f(x, nd=1):
    return '-' if x is None else f'{x:+.{nd}f}'


def run(name, which='prim'):
    bn, base, an, armr, legs = get(name)
    prim, comp = select(base, armr)
    rids = prim if which == 'prim' else comp
    print(f'\n=== {name} ({legs}) {an} vs {bn}: {"primary" if which == "prim" else "comparison"} {len(rids)}')
    rows = []
    for rid in rids:
        b, a = base[rid], armr[rid]
        fa, fb = fall(a), fall(b)
        Fa = round((fa - 0.25) * 60) if fa else last(a)
        print(f'\n{rid}: {bn} {"falls %.2f" % fb if fb else "lasts"}, {an} {"falls %.2f" % fa if fa else "lasts"}')
        rec = {'rid': rid}
        for lab, rd, F in ((bn, b, min(Fa, round((fb - 0.25) * 60)) if fb else Fa), (an, a, Fa)):
            to, rmin = t_out(rd, F)
            ty, ymin = yaw_min(rd, F)
            if to is None:
                print(f'   {lab}: no frame after REL')
                continue
            p1, p2 = budget(rd, REL, to + 1), budget(rd, to + 1, F)
            lf = last(rd)
            side = val(rd, lf, 'bank')
            st = lambda n: f'yaw {f(val(rd, n, "yaw", "f"), 0)} roll {f(val(rd, n, "roll"))} rail {f(val(rd, n, "rail"))} bank {f(val(rd, n, "bank"))} ask {f(val(rd, n, "ask"))} aRest {f((val(rd, n, "aRest", "w") or 0) * 57.2958, 2)} hips {f(val(rd, n, "tw"), 0)} M {f(-(val(rd, n, "qRid", "w") or 0))} vS {f(rd.fr.get(n, {}).get("o", {}).get("vS"), 2)}'
            print(f'   {lab}: REL  {st(REL)}')
            print(f'   {lab}: swing: least rail {f(rmin)} at +{(to - REL) / 60:.2f} s; least yaw {f(ymin, 0)} deg/s at +{(ty - REL) / 60:.2f} s')
            print(f'   {lab}: F-.25 ({F / 60:.2f}) {st(F)}; last frame bank {f(side)} (+ = over to the inside of the turn); body - force line over the last 1 s {f(ahead(rd, F - 60, F))}')
            for pn, p in (('phase 1', p1), ('phase 2', p2)):
                if 'T' in p:
                    print(f'      {pn} ({p["n"]} fr, {p["whole"]} whole): deck roll-rate change rad/s: T {f(p["T"], 2)} = WATER {f(p["WATER"], 2)} + PASS {f(p["PASS"], 2)} (ankle passive {f(p["ANKpas"], 2)}) + CMD {f(p["CMD"], 2)} (ankle cmd {f(p["ANKcmd"], 2)}); '
                          f'yaw impulse N.m.s: WATER {f(p["yWATER"], 2)} (FOILS {f(p["yFOILS"], 2)} HULL {f(p["yHULL"], 2)}) twist active {f(p["twAct"], 2)} twist whole {f(p["twT"], 2)} rider {f(p["yRid"], 2)}')
                elif p.get('n'):
                    print(f'      {pn} ({p["n"]} fr, 0 whole): yaw impulse WATER {f(p["yWATER"], 2)} twist active {f(p["twAct"], 2)}')
            rec[lab] = {'to': to, 'rmin': rmin, 'ymin': ymin, 'ty': ty, 'side': side, 'p1': p1, 'p2': p2, 'ahead': ahead(rd, F - 60, F), 'F': F}
        rows.append(rec)
    return bn, an, rows


if __name__ == '__main__':
    which = os.environ.get('WHICH', 'prim')
    for nm in sys.argv[1:]:
        run(nm, which)
