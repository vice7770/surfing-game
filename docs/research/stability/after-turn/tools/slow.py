"""3.8h B: what tips the rider over below 4 m/s, and the rides that stay up there.

usage: REL=3.0 python3 -I slow.py <run dir> [LIST=1]

The rides: every standing ride with a turn or straight script (tall, Compress, Crouch). "Below 4": the first standing frame
after REL with vS < 4 m/s (the o row's forward speed through the water, the lean cap's speed). The falls: balance falls
(the report's cause) after that frame. Signs: toward the side the rider falls, s_f = the sign of the body's bank on the
last standing frame (the o row's frame: + toward the board's +x, where roll + is the +x rail down). The roll ledger's
moments (o: rBuoy, rPress, rRails, rFins, rRider, rTot; + lifts the +x rail) are turned toward the fall by -s_f. The roll
rate is -p (the w row's p, about the board's +z, + lifting +x), deg/s.
Per fall, from the first frame below 4 to the fall: the time below 4; at the fall less 0.5, 0.25 and 0.1 s and at the
first frame below 4: roll, bank, roll - bank, their rates, the speeds vS and vW, the planing latch and the lean cap; over
the frames: the share with the ankle's command at its bound (aSat), the twist's raw command past its limit (|kRaw[1]| >
kLimT), the hip's swing at its range (|sw| >= hip - 0.01 rad), the latch off (pl 0), the cap 0; the roll moments' means
toward the fall in the last 0.5 s; the yaw rate and the heading change below 4.
The counterexamples: rides standing below 4 m/s for 1 s or more without a fall in that second.
"""
import math
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rows import load_run, side_of, stance_of, standing  # noqa: E402

REL = float(os.environ.get('REL', 3.0))
DEG = 180 / math.pi


def near(s, t, tol=0.02):
    c = [fr for fr in s if abs(fr['tS'] - t) <= tol]
    return min(c, key=lambda fr: abs(fr['tS'] - t)) if c else None


PARTS = ['Fb', 'Fp', 'Fam', 'Frad', 'Ffr', 'Fbed', 'Ffin', 'Frl', 'Ffro', 'Fsuc', 'Frw']


def side_force(fr, sf):
    """The water's level force across, toward the fall's side (the board's +x axis bu x bf, level, times sf), N, by part,
    and what the body's lean needs to be held there (M g tan(bank toward the fall)), N. None without a b row."""
    if 'bf' not in fr:
        return None
    f, u = fr['bf'], fr['bu']
    x = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]]
    n = math.hypot(x[0], x[2])
    if n < 1e-6:
        return None
    nx, nz = sf * x[0] / n, sf * x[2] / n
    out = {p: fr[p][0] * nx + fr[p][2] * nz for p in PARTS}
    out['sum'] = sum(out[p] for p in PARTS)
    M = fr['mb'] + fr['mr']
    b = math.radians(max(-80.0, min(80.0, sf * fr['bank'])))
    out['need'] = M * 9.81 * math.tan(b)
    return out


def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else float('nan')


def share(xs):
    xs = [x for x in xs if x is not None]
    return sum(xs) / len(xs) if xs else float('nan')


def analyse(run, rel=None):
    rel = REL if rel is None else rel
    rides, labels, _ = load_run(run)
    falls, counter, slow_any = [], [], []
    for key, frames in rides.items():
        stc = stance_of(key)
        if stc not in ('none', 'compress', 'crouch'):
            continue
        lab = labels.get(key)
        if not lab or not lab['stood']:
            continue
        s = standing(frames)
        if not s:
            continue
        side = side_of(key)
        below = [fr for fr in s if fr['tS'] > rel and fr['vS'] < 4]
        if not below:
            continue
        t4 = below[0]['tS']
        if lab['fell'] and lab['fellAt'] <= t4:
            continue
        slow_any.append(key)
        # The longest run of consecutive standing frames below 4 m/s, and whether a fall follows within it.
        run_len, best, start = 0.0, 0.0, None
        for fr in s:
            if fr['tS'] <= rel:
                continue
            if fr['vS'] < 4:
                if start is None:
                    start = fr['tS']
                run_len = fr['tS'] - start
                best = max(best, run_len)
            else:
                start = None
        bal = lab['fell'] and lab['cause'] == 'balance'
        if best >= 1.0:
            counter.append({'key': key, 'best': best, 'fate': 'fall' if bal else lab.get('cause') if lab['fell'] else 'lasts', 'fellAt': lab['fellAt'] if lab['fell'] else None,
                            'roll4': below[0]['roll'], 'bank4': below[0]['bank'], 'vS4': below[0]['vS'], 'stance': stc, 'side': side,
                            'maxroll': max(abs(fr['roll']) for fr in s if fr['tS'] >= t4), 'maxbank': max(abs(fr['bank']) for fr in s if fr['tS'] >= t4)})
        if not bal:
            continue
        last = s[-1]
        sf = 1 if last['bank'] >= 0 else -1
        win = [fr for fr in s if fr['tS'] >= t4]
        f = {'key': key, 'stance': stc, 'side': side, 'fellAt': lab['fellAt'], 't4': t4, 'below': lab['fellAt'] - t4, 'sf': sf,
             'inside': (sf == side) if side else None}
        for name, t in (('rel', rel), ('a4', t4), ('m50', lab['fellAt'] - 0.5), ('m25', lab['fellAt'] - 0.25), ('m10', lab['fellAt'] - 0.1)):
            fr = near(s, t) if (t >= t4 - 0.02 or name == 'rel') else None
            if fr is None:
                f[name] = None
                continue
            f[name] = {'roll': sf * fr['roll'], 'bank': sf * fr['bank'], 'tR': sf * (fr['roll'] - fr['bank']), 'rollRate': sf * -fr['p'] * DEG if 'p' in fr else None,
                       'bankRate': sf * fr['bankRate'], 'vS': fr['vS'], 'vW': fr['vW'], 'pl': fr['pl'], 'cap': fr['cap'], 'ask': sf * fr['ask'],
                       'cA': sf * fr['cA'] if 'cA' in fr else None, 'cSA': sf * fr['cSA'] if 'cSA' in fr else None,
                       # The lean the board's turn holds now (a coordinated turn: tan = v r / g, vW and the f row's yaw rate) and
                       # the body's bank past it, toward the fall.
                       'coord': sf * math.degrees(math.atan(fr['vW'] * math.radians(fr['yaw']) / 9.81)),
                       'excess': sf * fr['bank'] - sf * math.degrees(math.atan(fr['vW'] * math.radians(fr['yaw']) / 9.81)), 'yaw': sf * fr['yaw'],
                       'side': side_force(fr, sf)}
        f['aSat'] = share([fr.get('aSat') for fr in win])
        f['twLim'] = share([(abs(fr['kRaw'][1]) > fr['kLimT'] + 1e-6) if 'kRaw' in fr and 'kLimT' in fr else None for fr in win])
        f['hipLim'] = share([(abs(fr['w.sw'] if 'w.sw' in fr else fr['sw']) >= fr['hip'] - 0.01) if 'hip' in fr else None for fr in win])
        f['plOff'] = share([fr['pl'] == 0 for fr in win])
        f['cap0'] = share([abs(fr['cap']) < 1e-6 for fr in win])
        last5 = [fr for fr in win if fr['tS'] >= lab['fellAt'] - 0.5]
        for m in ('rBuoy', 'rPress', 'rRails', 'rFins', 'rRider', 'rTot'):
            f[m] = st.mean([-sf * fr[m] for fr in last5]) if last5 else None
        f['yaw'] = st.mean([fr['yaw'] for fr in win]) if win else None
        f['dhdg'] = (((win[-1]['hdg'] - win[0]['hdg'] + 180) % 360) - 180) * (side or 1) if len(win) > 1 else None
        f['twAct'] = st.mean([abs(fr['w.twAct']) for fr in last5 if 'w.twAct' in fr]) if last5 else None
        f['limT'] = st.mean([fr['kLimT'] for fr in last5 if 'kLimT' in fr]) if any('kLimT' in fr for fr in last5) else None
        falls.append(f)
    return falls, counter, slow_any


if __name__ == '__main__':
    for run in sys.argv[1:]:
        falls, counter, slow_any = analyse(run)
        turns = [f for f in falls if f['side'] != 0]
        print(f'== {os.path.basename(run)} REL {REL}: {len(slow_any)} rides below 4 m/s after REL while standing; balance falls after that: {len(falls)} ({len(turns)} turns)')
        for grp, sel in (('turns', turns), ('deep turns', [f for f in turns if f['stance'] != 'none']), ('tall turns', [f for f in turns if f['stance'] == 'none']),
                         ('straight', [f for f in falls if f['side'] == 0])):
            if not sel:
                continue
            print(f'  {grp}: n {len(sel)}; time below 4 before the fall {med([f["below"] for f in sel]):.2f} s (q10 {sorted(f["below"] for f in sel)[len(sel) // 10]:.2f}); '
                  f'toward the turn\'s inside {sum(1 for f in sel if f["inside"])} of {sum(1 for f in sel if f["inside"] is not None)}')
            for name in ('rel', 'a4', 'm50', 'm25', 'm10'):
                xs = [f[name] for f in sel if f[name]]
                if not xs:
                    continue
                print(f'    {name:3s} (n {len(xs):2d}): roll {med([x["roll"] for x in xs]):+6.1f} bank {med([x["bank"] for x in xs]):+6.1f} roll-bank {med([x["tR"] for x in xs]):+6.1f}'
                      f' (|.|<10: {sum(1 for x in xs if abs(x["tR"]) < 10)}/{len(xs)}) rollRate {med([x["rollRate"] for x in xs]):+7.1f} bankRate {med([x["bankRate"] for x in xs]):+7.1f}'
                      f' | vS {med([x["vS"] for x in xs]):5.2f} vW {med([x["vW"] for x in xs]):5.2f} | planing {sum(x["pl"] for x in xs)}/{len(xs)} cap {med([x["cap"] for x in xs]):5.1f} ask {med([x["ask"] for x in xs]):+5.1f}'
                      f' | capture across {med([x["cA"] for x in xs]):+5.3f} m, its speed {med([x["cSA"] for x in xs]):+5.2f} m/s'
                      f' | yaw {med([x["yaw"] for x in xs]):+6.1f} deg/s, coordinated lean {med([x["coord"] for x in xs]):+5.1f}, bank past it {med([x["excess"] for x in xs]):+5.1f}')
            for name in ('rel', 'a4', 'm50', 'm25'):
                xs = [f[name]['side'] for f in sel if f[name] and f[name]['side']]
                if xs:
                    print(f'    {name:3s} the water\'s side force toward the fall (N): sum {med([x["sum"] for x in xs]):+7.1f} against the lean\'s need {med([x["need"] for x in xs]):+7.1f}'
                          f' (sum/need {med([x["sum"] / x["need"] for x in xs if abs(x["need"]) > 1]):+5.2f}) | ' + ' '.join(f'{p} {med([x[p] for x in xs]):+6.1f}' for p in ('Fb', 'Fp', 'Ffr', 'Ffin', 'Frl', 'Fam', 'Frad')))
            print(f'    shares of the frames below 4: ankle at its bound {med([f["aSat"] for f in sel]):.2f}; twist raw past its limit {med([f["twLim"] for f in sel]):.2f}; '
                  f'hip at its range {med([f["hipLim"] for f in sel]):.2f}; latch off {med([f["plOff"] for f in sel]):.2f}; cap 0 {med([f["cap0"] for f in sel]):.2f}')
            print('    roll moments toward the fall, mean of the last 0.5 s (N m): ' + ' '.join(f'{m} {med([f[m] for f in sel]):+7.1f}' for m in ('rBuoy', 'rPress', 'rRails', 'rFins', 'rRider', 'rTot'))
                  + f' | |twist delivered| {med([f["twAct"] for f in sel]):5.1f} N m (its limit {med([f.get("limT") for f in sel]):5.1f})')
        print(f'  counterexamples (standing below 4 m/s for 1 s or more): {len(counter)}')
        for c in sorted(counter, key=lambda c: c['key']):
            print(f"    {c['key']:28s} {c['best']:.2f} s below 4; fate {c['fate']} {('%.2f' % c['fellAt']) if c['fellAt'] else ''}; at entry roll {c['roll4']:+6.1f} bank {c['bank4']:+6.1f} vS {c['vS4']:.2f}; after: max |roll| {c['maxroll']:.1f} max |bank| {c['maxbank']:.1f}")
        if os.environ.get('LIST'):
            for f in sorted(falls, key=lambda f: f['key']):
                a, m = f['a4'], f['m25']
                print(f"   {f['key']:28s} t4 {f['t4']:.2f} fell {f['fellAt']:.2f} ({f['below']:.2f} s) inside {f['inside']} | at t4 roll {a['roll'] if a else float('nan'):+6.1f} bank {a['bank'] if a else float('nan'):+6.1f}"
                      f" | -0.25 roll {m['roll'] if m else float('nan'):+6.1f} bank {m['bank'] if m else float('nan'):+6.1f} | aSat {f['aSat']:.2f} twLim {f['twLim']:.2f} hipLim {f['hipLim']:.2f} | dhdg {f['dhdg'] if f['dhdg'] is not None else float('nan'):+6.1f}")
