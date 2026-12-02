"""3.8j: the arms on one bench against braced (REGISTRATION.md §3, M1-M5 and rule 9's lines 1-3 on the bench).

usage: REL=3.0 H_AT=3.0 python3 -I arms.py <bench dir>        (the bench dir holds braced/, on/, dry/, each one run)
       ARMS=braced,on,dry GROUP=big|med  LIST=1 prints the slow-end rides one by one

Frames: standing frames with a `b` row (rows.standing). The track: the level direction of the board's velocity through the
water, e = level(vb - w), as 3.8h's budget; a force "along the track" is F . e (N, negative a drag). Phases:
  turn  tS 1.0 -> REL (the stick held)
  w05   REL -> REL + 0.5, without the last 0.25 s before a fall (the coordinator's check of 3.8h)
  slow  vS < 4 m/s (the o row's), after the stand, without the last 0.25 s before a fall
  plane vS >= 4 m/s, every standing frame
The legs: Fleg (the step's mean on the two legs), Fbod (the seven parts), Frw (3.8h's: the whole body, the last substep);
the legs' wet share, both legs' mean, as applyWater gives it (L5[1], L6[1]) and as the surface line says (L5[0], L6[0]);
"dry" a frame with both legs under 0.05. The deck: 1 - dW/dA over frames with dA > 1e-3 m2. The tail: tO, tF, tD.
"""
import math
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import budget  # noqa: E402
import split  # noqa: E402
from rows import load_run, side_of, stance_of, standing  # noqa: E402

REL = float(os.environ.get('REL', 3.0))
H_AT = float(os.environ.get('H_AT', 3.0))
ARMS = os.environ.get('ARMS', 'braced,on,dry').split(',')
GROUP = os.environ.get('GROUP', 'big')
STANCES = ('none', 'compress', 'crouch')


def med(xs):
    xs = [x for x in xs if x is not None and not (isinstance(x, float) and math.isnan(x))]
    return st.median(xs) if xs else float('nan')


def mean(xs):
    xs = [x for x in xs if x is not None]
    return st.mean(xs) if xs else float('nan')


def along(F, e):
    return F[0] * e[0] + F[2] * e[2]


def track(fr):
    u = [fr['vb'][0] - fr['w'][0], fr['vb'][2] - fr['w'][2]]
    n = math.hypot(*u)
    return [u[0] / n, 0.0, u[1] / n] if n > 1e-6 else None


def phase_frames(frames, lab, phase):
    s = [fr for fr in standing(frames) if 'vb' in fr and 'Fleg' in fr]
    cut = lab['fellAt'] - 0.25 if lab and lab.get('fell') else float('inf')
    if phase == 'turn':
        return [fr for fr in s if 1.0 < fr['tS'] <= REL + 1e-9]
    if phase == 'w05':
        return [fr for fr in s if REL < fr['tS'] <= REL + 0.5 + 1e-9 and fr['tS'] <= cut]
    if phase == 'slow':
        return [fr for fr in s if fr['vS'] < 4 and fr['tS'] <= cut]
    if phase == 'plane':
        return [fr for fr in s if fr['vS'] >= 4]
    if phase == 'all':
        return s
    raise ValueError(phase)


def frame_stats(frs):
    out = {'n': len(frs)}
    legs, body, rw, wet, wet0, dry, dry0, deck = [], [], [], [], [], [], [], []
    for fr in frs:
        e = track(fr)
        if e is None:
            continue
        legs.append(along(fr['Fleg'], e))
        body.append(along(fr['Fbod'], e))
        rw.append(along(fr['Frw'], e))
        w = (fr['L5'][1] + fr['L6'][1]) / 2
        w0 = (fr['L5'][0] + fr['L6'][0]) / 2
        wet.append(w)
        wet0.append(w0)
        dry.append(1 if max(fr['L5'][1], fr['L6'][1]) < 0.05 else 0)
        dry0.append(1 if max(fr['L5'][0], fr['L6'][0]) < 0.05 else 0)
        if fr['dA'] is not None and fr['dA'] > 1e-3:
            deck.append(1 - fr['dW'] / fr['dA'])
    out.update(legs=mean(legs), body=mean(body), rw=mean(rw), wet=mean(wet), wet0=mean(wet0), dry=mean(dry), dry0=mean(dry0),
               deck=mean(deck), deckN=len(deck))
    return out


def load(bench, arm):
    rides, labels, controls = load_run(os.path.join(bench, arm), group=GROUP)
    return rides, labels


def fmt(x, f='%6.1f'):
    return (f % x) if x is not None and not (isinstance(x, float) and math.isnan(x)) else '   -  '


def main(bench):
    data = {a: load(bench, a) for a in ARMS}
    per = {a: {r['key']: r for r in budget.per_ride(os.path.join(bench, a), REL)} if GROUP == 'big' else {} for a in ARMS}
    print(f'== {bench} REL {REL} H_AT {H_AT}; arms {", ".join(ARMS)}; rides: ' + ', '.join(f'{a} {len(data[a][0])}' for a in ARMS))
    turns = lambda key: side_of(key) != 0  # noqa: E731
    S = sorted(k for k, r in per.get('braced', {}).items() if split.group(r) == 'S' and r['side'] != 0)
    print(f"braced's slow-end falls (S): {len(S)} ({sum(stance_of(k) != 'none' for k in S)} deep)")

    # M1 and M2: the legs, the body, the deck, by stance and phase.
    print('\nM1/M2. The water along the track (N, pooled frames, mean) and the legs\' wet share; the deck\'s dry share in the hollow')
    print('  arm    set      stance    phase  frames | legs   body   Frw   | legs wet (line) | both dry (line) | deck dry (frames)')
    for set_name, keysel in (('turns', lambda k: turns(k)), ('S', lambda k: k in S), ('straight', lambda k: side_of(k) == 0 and GROUP == 'big'), ('hisway', lambda k: k.endswith(':hisway'))):
        for stc in STANCES + ('all',):
            for ph in ('turn', 'w05', 'slow', 'plane'):
                if set_name in ('straight', 'hisway') and ph in ('turn', 'w05'):
                    continue
                lines = []
                for a in ARMS:
                    rides, labels = data[a]
                    frs = []
                    for key, frames in rides.items():
                        if not keysel(key) or (stc != 'all' and stance_of(key) != stc) or key.endswith(':twin'):
                            continue
                        lab = labels.get(key)
                        if not lab or not lab.get('stood'):
                            continue
                        frs += phase_frames(frames, lab, ph)
                    if not frs:
                        continue
                    m = frame_stats(frs)
                    lines.append(f'  {a:6s} {set_name:8s} {stc:9s} {ph:5s} {m["n"]:6d} | {fmt(m["legs"])} {fmt(m["body"])} {fmt(m["rw"])} | '
                                 f'{fmt(m["wet"], "%.3f")} ({fmt(m["wet0"], "%.3f")}) | {fmt(m["dry"], "%.2f")} ({fmt(m["dry0"], "%.2f")}) | {fmt(m["deck"], "%.2f")} ({m["deckN"]})')
                if lines:
                    print('\n'.join(lines))

    # M2: the tail's path by speed band (dry, and what the bar would say on the other arms).
    print('\nM2. The tail: V/sqrt(g d_T) and the path open, by vS band (standing frames, every script)')
    bands = ((6, 99), (5, 6), (4, 5), (3.5, 4), (0, 3.5))
    for a in ARMS:
        rides, labels = data[a]
        for lo, hi in bands:
            frs = [fr for key, frames in rides.items() if not key.endswith(':twin') for fr in standing(frames) if 'tO' in fr and lo <= fr['vS'] < hi]
            if not frs:
                continue
            tf = [fr['tF'] for fr in frs if fr['tF'] is not None]
            td = [fr['tD'] for fr in frs if fr['tD'] is not None]
            print(f'  {a:6s} vS {lo:>4}-{hi:<3}: frames {len(frs):6d}, path open {mean([fr["tO"] for fr in frs]):.2f}, bar met {mean([1 if x >= 2.5 else 0 for x in tf]):.2f}, '
                  f'tF median {med(tf):.2f}, d_T median {med(td):.3f} m (q90 {sorted(td)[int(0.9 * len(td))] if td else float("nan"):.3f}), hollow open {mean([fr["hO"] for fr in frs]):.2f}')

    # M1 by speed: the legs' water and wet share on every standing frame (not the last 0.25 s before a fall), by vS band.
    print('\nM1 by speed: the legs along the track (N), their wet share and both-dry share, by vS band (every stance\'s frames, not the last 0.25 s before a fall)')
    for stc in (('compress',), ('crouch',), ('none',), ('hisway',)):
        for a in ARMS:
            rides, labels = data[a]
            cells = []
            for lo, hi in bands:
                frs = []
                for key, frames in rides.items():
                    if key.endswith(':twin') or stance_of(key) not in stc:
                        continue
                    lab = labels.get(key)
                    if not lab or not lab.get('stood'):
                        continue
                    frs += [fr for fr in phase_frames(frames, lab, 'all') if lo <= fr['vS'] < hi and fr['tS'] <= (lab['fellAt'] - 0.25 if lab.get('fell') else 1e9)]
                if frs:
                    m = frame_stats(frs)
                    cells.append(f'{lo}-{hi}: {fmt(m["legs"], "%5.0f")} N {fmt(m["wet"], "%.3f")} {fmt(m["dry"], "%.2f")} ({m["n"]})')
            if cells:
                print(f'  {stc[0]:8s} {a:6s} ' + ' | '.join(cells))

    if GROUP != 'big':
        return falls_med(data)

    # M3: the speed kept.
    print('\nM3. vS at REL + 0.5 and REL + 1.5, paired with braced (rides up then in both): arm - braced, median (pairs; up/down)')
    for a in ARMS:
        if a == 'braced':
            continue
        for set_name, keys in (('S', S), ('turns', [k for k in per['braced'] if per['braced'][k]['side'] != 0])):
            for dt in (0.5, 1.5):
                for stc in ('deep', 'none', 'all'):
                    pairs = []
                    for k in keys:
                        if stc == 'deep' and stance_of(k) == 'none' or stc == 'none' and stance_of(k) != 'none':
                            continue
                        vb = v_at(data['braced'][0].get(k), REL + dt)
                        va = v_at(data[a][0].get(k), REL + dt)
                        if vb is not None and va is not None:
                            pairs.append((vb, va))
                    if pairs:
                        d = [y - x for x, y in pairs]
                        print(f'  {a:4s} {set_name:5s} REL+{dt}: {stc:4s} braced {med([x for x, _ in pairs]):5.2f}, {a} {med([y for _, y in pairs]):5.2f}, '
                              f'difference {med(d):+.2f} m/s (mean {mean(d):+.2f}; {len(pairs)} pairs; up {sum(1 for x in d if x > 0)}, down {sum(1 for x in d if x < 0)})')

    # M4: the turn.
    print(f'\nM4. H by tS {H_AT} (since tS 1.0, toward the steer, deg) and the run-on H(REL+0.5) - H(REL), paired with braced')
    for a in ARMS:
        if a == 'braced':
            continue
        for stc in ('compress', 'crouch', 'deep', 'none'):
            keys = [k for k in data['braced'][0] if turns(k) and (stance_of(k) == stc or stc == 'deep' and stance_of(k) in ('compress', 'crouch'))]
            hp = [(H_at(data['braced'][0][k], k, H_AT), H_at(data[a][0].get(k), k, H_AT)) for k in keys]
            hp = [(x, y) for x, y in hp if x is not None and y is not None]
            rp = [(per['braced'].get(k, {}).get('H05'), per['braced'].get(k, {}).get('H0'), per[a].get(k, {}).get('H05'), per[a].get(k, {}).get('H0')) for k in keys]
            rp = [(b5 - b0, a5 - a0) for b5, b0, a5, a0 in rp if None not in (b5, b0, a5, a0)]
            d = [y - x for x, y in hp]
            dr = [y - x for x, y in rp]
            print(f'  {a:4s} {stc:8s}: H braced {med([x for x, _ in hp]):5.1f}, {a} {med([y for _, y in hp]):5.1f}, difference {med(d):+.2f} (mean {mean(d):+.2f}; {len(hp)} pairs; '
                  f'up {sum(1 for x in d if x > 0)}, down {sum(1 for x in d if x < 0)}) | run-on braced {med([x for x, _ in rp]):5.1f}, {a} {med([y for _, y in rp]):5.1f}, difference {med(dr):+.2f} ({len(rp)})')

    # M5: the falls.
    print('\nM5. Falls by stance (turns; the report\'s causes): balance inside the steer (fellAt <= REL) / after; other causes; lasting; the slow-end falls')
    for stc in STANCES:
        for a in ARMS:
            rides, labels = data[a]
            ks = [k for k, r in labels.items() if r['stood'] and turns(k) and stance_of(k) == stc]
            inside = sum(1 for k in ks if labels[k]['fell'] and labels[k]['cause'] == 'balance' and labels[k]['fellAt'] <= REL)
            after = sum(1 for k in ks if labels[k]['fell'] and labels[k]['cause'] == 'balance' and labels[k]['fellAt'] > REL)
            other = sum(1 for k in ks if labels[k]['fell'] and labels[k]['cause'] != 'balance')
            lasts = sum(1 for k in ks if not labels[k]['fell'] and not labels[k].get('cut'))
            s_own = sum(1 for k, r in per[a].items() if split.group(r) == 'S' and r['side'] != 0 and r['stance'] == stc)
            print(f'  {stc:8s} {a:6s}: {len(ks):3d} turns, balance {inside:2d} / {after:2d}, other {other:2d}, lasting {lasts:2d}; slow-end falls {s_own:2d}')
    for a in ARMS:
        if a == 'braced':
            continue
        rides, labels = data[a]
        still = [k for k in S if labels.get(k, {}).get('fell') and labels[k]['cause'] == 'balance']
        print(f"  braced's {len(S)} slow-end falls with {a}: {len(still)} still fall by balance (" + ', '.join(
            f'{k.replace("big:", "")} {fate(labels.get(k))}' for k in S) + ')')
    # Line 3 on the bench: rides that last with braced and fall with the arm (every script).
    print('\nLine 3 on the bench (every ride): lasting with braced, falling with the arm')
    bl = data['braced'][1]
    for a in ARMS:
        if a == 'braced':
            continue
        lab = data[a][1]
        lost = [k for k, r in bl.items() if r['stood'] and not r['fell'] and not r.get('cut') and lab.get(k, {}).get('fell')]
        won = [k for k, r in bl.items() if r['stood'] and r['fell'] and k in lab and lab[k]['stood'] and not lab[k]['fell'] and not lab[k].get('cut')]
        print(f'  {a}: lost {len(lost)} ' + ', '.join(f'{k.replace("big:", "")} ({fate(lab[k])})' for k in sorted(lost)) + f' | won {len(won)} ' + ', '.join(k.replace('big:', '') for k in sorted(won)))
    if os.environ.get('LIST'):
        print('\nThe slow-end rides (braced S): vS at REL, +0.5, +1.5; fate; the legs along the track REL..+0.5 (N)')
        for k in S:
            line = f'  {k.replace("big:", ""):24s}'
            for a in ARMS:
                rides, labels = data[a]
                fr = rides.get(k)
                lab = labels.get(k)
                m = frame_stats(phase_frames(fr, lab, 'w05')) if fr and lab else None
                line += f' | {a} {fmt(v_at(fr, REL), "%4.1f")} {fmt(v_at(fr, REL + 0.5), "%4.1f")} {fmt(v_at(fr, REL + 1.5), "%4.1f")} {fate(lab):14s} legs {fmt(m["legs"] if m else None, "%5.0f")}'
            print(line)


def fate(lab):
    if not lab or not lab.get('stood'):
        return 'no stand'
    if lab['fell']:
        return f'{lab["cause"]} {lab["fellAt"]:.2f}'
    return 'cut' if lab.get('cut') else 'lasts'


def v_at(frames, t):
    if not frames:
        return None
    fr = [x for x in standing(frames) if abs(x['tS'] - t) < 0.009]
    return fr[0]['vS'] if fr else None


def H_at(frames, key, t):
    if not frames:
        return None
    s = standing(frames)
    a = [x for x in s if abs(x['tS'] - 1.0) < 0.009]
    b = [x for x in s if abs(x['tS'] - t) < 0.009]
    if not a or not b:
        return None
    return side_of(key) * ((((b[0]['hdg'] - a[0]['hdg']) + 180) % 360) - 180)


def falls_med(data):
    print('\nM5 (Medium, his way): balance falls by 5 s and by 8 s; other causes; lasting 8 s')
    for a in ARMS:
        rides, labels = data[a]
        ks = [k for k, r in labels.items() if r['stood'] and k.endswith(':hisway')]
        b5 = sum(1 for k in ks if labels[k]['fell'] and labels[k]['cause'] == 'balance' and labels[k]['fellAt'] <= 5)
        b8 = sum(1 for k in ks if labels[k]['fell'] and labels[k]['cause'] == 'balance')
        other = sum(1 for k in ks if labels[k]['fell'] and labels[k]['cause'] != 'balance')
        lasts = sum(1 for k in ks if not labels[k]['fell'] and not labels[k].get('cut'))
        times = sorted(labels[k]['fellAt'] for k in ks if labels[k]['fell'] and labels[k]['cause'] == 'balance')
        print(f'  {a:6s}: {len(ks)} rides, balance by 5 s {b5}, by 8 s {b8} (at ' + ', '.join(f'{t:.2f}' for t in times) + f'), other {other}, lasting 8 s {lasts}')
    bl = data['braced'][1]
    for a in ARMS:
        if a == 'braced':
            continue
        lab = data[a][1]
        diff = [k for k in bl if bl[k]['stood'] and (bl[k]['fell'], bl[k].get('cause'), round(bl[k]['fellAt'] or 0, 2)) != (lab.get(k, {}).get('fell'), lab.get(k, {}).get('cause'), round(lab.get(k, {}).get('fellAt') or 0, 2))]
        print(f'  {a} against braced, rides whose fate or fall time differs: ' + ', '.join(f'{k} braced {fate(bl[k])} / {a} {fate(lab.get(k))}' for k in sorted(diff)))
        # The final speed of the his-way rides (vS at 5.0 and at 6.0 s), paired.
        for t in (4.0, 5.0, 6.0):
            pairs = [(v_at(data['braced'][0].get(k), t), v_at(data[a][0].get(k), t)) for k in bl if k.endswith(':hisway')]
            pairs = [(x, y) for x, y in pairs if x is not None and y is not None]
            d = [y - x for x, y in pairs]
            print(f'    vS at tS {t}: braced {med([x for x, _ in pairs]):.2f}, {a} {med([y for _, y in pairs]):.2f}, difference {med(d):+.2f} ({len(pairs)} pairs)')


if __name__ == '__main__':
    main(sys.argv[1])
