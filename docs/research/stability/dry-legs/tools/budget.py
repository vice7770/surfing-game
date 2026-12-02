"""3.8h A: where the speed goes after the release (the `b` rows of turn-probe.ts).

usage: REL=3.0 python3 -I budget.py <run dir> [LIST=1] [CLOSE=1]

The speed through the water u = |v_board - w| (3D; w the sample's flow at the board's centre, its y the water's own
reconstruction). Between consecutive standing frames (dt 1/60 s), along u's direction at the step's middle (u-hat), per
unit of the pair's mass M = m_board + m_rider, in m/s over the step:
  g     gravity along the track, -9.81 u-hat_y dt (+ going down through the water, - climbing);
  <part> each water part on the board, F . u-hat / M dt (buoyancy Fb, pressure Fp, added mass Fam, radiation Frad,
        friction Ffr, bed Fbed, fins Ffin, rails Frl, froth Ffro, suction Fsuc), and the water on the rider (Frw);
  rel   the rider's motion on the board, -(m_r/M) u-hat . delta(v_r - v_b);
  wch   the water's own change along the board's path, -u-hat . delta(w);
  res   the residual: delta|u| less the rest.
The closure (CLOSE=1): the pair's momentum change M dV/dt against the booked forces and M g, per frame (vector), N.
Windows: 'w4' REL to the first standing frame with vS < 4 m/s (the o row's speed; "slowing" rides), 'w' REL to the last
standing frame before the fall or REL + 1.5 s, and 'turn' tS 1.0 to REL (the stick held; added beside the registered two). Beside them: the heading (the board's forward axis, level) and the track
(u, level) against the fall line (the local slope's downhill direction; 0 straight down, 180 straight up; the slope must be
over 0.02), the slope along the track, the wave frame (ff the height on the face, aoc metres ahead of the crest, vSh the
board's shoreward speed over ground against cs the crest's).
"""
import math
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rows import load_run, side_of, stance_of, standing  # noqa: E402

REL = float(os.environ.get('REL', 3.0))
G = 9.81
PARTS = ['Fb', 'Fp', 'Fam', 'Frad', 'Ffr', 'Fbed', 'Ffin', 'Frl', 'Ffro', 'Fsuc', 'Frw']
TERMS = ['g'] + PARTS + ['rel', 'wch', 'res']
HTERMS = ['slope'] + PARTS + ['rel', 'wch', 'res']


def sub(a, b):
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def norm(a):
    return math.sqrt(dot(a, a))


def unit(a):
    n = norm(a)
    return [a[0] / n, a[1] / n, a[2] / n] if n > 1e-9 else [0.0, 0.0, 0.0]


def ang_level(a, b):
    """The angle between two directions' level parts, deg (0-180)."""
    na = math.hypot(a[0], a[2])
    nb = math.hypot(b[0], b[2])
    if na < 1e-9 or nb < 1e-9:
        return None
    c = (a[0] * b[0] + a[2] * b[2]) / (na * nb)
    return math.degrees(math.acos(max(-1.0, min(1.0, c))))


def fall_line(fr):
    sx, sz = fr['sl']
    s = math.hypot(sx, sz)
    if s < 0.02:
        return None, s
    return [-sx / s, 0.0, -sz / s], s


def steps(frames):
    """Per step between consecutive standing frames with b rows: (frame, terms dict, closure residual vector N)."""
    out = []
    prev = None
    for fr in frames:
        if 'vb' not in fr or fr.get('at') != 1 or fr.get('ph') != 'standing':
            prev = None
            continue
        if prev is not None and 0 < fr['tS'] - prev['tS'] < 0.02:
            dt = fr['tS'] - prev['tS']
            mb, mr = fr['mb'], fr['mr']
            M = mb + mr
            u0 = sub(prev['vb'], prev['w'])
            u1 = sub(fr['vb'], fr['w'])
            uh = unit([u0[i] + u1[i] for i in range(3)])
            t = {'g': -G * uh[1] * dt}
            for p in PARTS:
                t[p] = dot(fr[p], uh) / M * dt
            r0 = sub(prev['vr'], prev['vb'])
            r1 = sub(fr['vr'], fr['vb'])
            t['rel'] = -(mr / M) * dot(uh, sub(r1, r0))
            t['wch'] = -dot(uh, sub(fr['w'], prev['w']))
            du = norm(u1) - norm(u0)
            t['res'] = du - sum(t[k] for k in TERMS if k != 'res')
            t['du'] = du
            V0 = [(mb * prev['vb'][i] + mr * prev['vr'][i]) / M for i in range(3)]
            V1 = [(mb * fr['vb'][i] + mr * fr['vr'][i]) / M for i in range(3)]
            F = [sum(fr[p][i] for p in PARTS) for i in range(3)]
            F[1] -= M * G
            R = [M * (V1[i] - V0[i]) / dt - F[i] for i in range(3)]
            # The level budget (added beside the registered one: no use of the flow's reconstructed y). vW's own speed, the
            # level |v_board - w| the latch reads, along its level direction e; sigma the surface's slope along e (+ uphill).
            # Each water force splits exactly as F.e = -sigma F_y (its support, pushed along by the face's slope) +
            # F.(e + sigma y) (its push along the surface's track: thrust or drag).
            e = unit([u0[0] + u1[0], 0.0, u0[2] + u1[2]])
            sig = fr['sl'][0] * e[0] + fr['sl'][1] * e[2]
            h = {'slope': -sig * sum(fr[p][1] for p in PARTS) / M * dt}
            for p in PARTS:
                h[p] = (fr[p][0] * e[0] + fr[p][2] * e[2] + sig * fr[p][1]) / M * dt
            h['rel'] = -(mr / M) * (e[0] * (r1[0] - r0[0]) + e[2] * (r1[2] - r0[2]))
            h['wch'] = -(e[0] * (fr['w'][0] - prev['w'][0]) + e[2] * (fr['w'][2] - prev['w'][2]))
            h['du'] = math.hypot(u1[0], u1[2]) - math.hypot(u0[0], u0[2])
            h['res'] = h['du'] - sum(h[k] for k in HTERMS if k != 'res')
            t['h'] = h
            out.append((fr, t, R, uh, norm(u1)))
        prev = fr
    return out


def per_ride(run, rel=None):
    rel = REL if rel is None else rel
    rides, labels, _ = load_run(run)
    res = []
    for key, frames in rides.items():
        lab = labels.get(key)
        if not lab or not lab['stood'] or (lab['fell'] and lab['fellAt'] <= rel):
            continue
        stc = stance_of(key)
        side = side_of(key)
        s = standing(frames)
        if not any(abs(fr['tS'] - rel) < 0.009 for fr in s):
            continue
        st_ = steps(s)
        win = [x for x in st_ if x[0]['tS'] > rel + 1e-9 and x[0]['tS'] <= rel + 1.5 + 1e-9]
        if not win:
            continue
        bal = lab['fell'] and lab['cause'] == 'balance'
        fate = 'fall' if bal else 'other' if lab['fell'] else 'lasts'
        t4 = next((fr['tS'] for fr in s if fr['tS'] > rel and fr['vS'] < 4), None)
        keeping = all(fr['vS'] >= 6 for fr in s if rel <= fr['tS'] <= rel + 1.5)
        a = min(s, key=lambda fr: abs(fr['tS'] - rel))
        r = {'key': key, 'stance': stc, 'side': side, 'fate': fate, 'fellAt': lab['fellAt'] if lab['fell'] else None, 'cause': lab.get('cause'),
             't4': t4, 'slowing': t4 is not None, 'keeping': keeping, 'vS0': a['vS'], 'u0': norm(sub(a['vb'], a['w'])) if 'vb' in a else None}
        # Integrals over the window (to REL+1.5 or the last standing frame) and to the first frame below 4 m/s.
        turn = [x for x in st_ if 1.0 + 1e-9 < x[0]['tS'] <= rel + 1e-9]
        w05 = [x for x in win if x[0]['tS'] <= rel + 0.5 + 1e-9]
        for name, sel in (('w', win), ('w4', [x for x in win if t4 is not None and x[0]['tS'] <= t4 + 1e-9]), ('turn', turn), ('w05', w05)):
            for k in TERMS + ['du']:
                r[f'{name}.{k}'] = sum(x[1][k] for x in sel) if sel else None
            for k in HTERMS + ['du']:
                r[f'{name}.h.{k}'] = sum(x[1]['h'][k] for x in sel) if sel else None
            r[f'{name}.n'] = len(sel)
            r[f'{name}.Rt'] = sum(dot(x[2], x[3]) / (x[0]['mb'] + x[0]['mr']) * (1 / 60) for x in sel) if sel else None
        # The heading and the track against the fall line, the slope along the track, the wave frame.
        def desc(t):
            fr = min(s, key=lambda z: abs(z['tS'] - t))
            if abs(fr['tS'] - t) > 0.02 or 'vb' not in fr:
                return None
            d, slope = fall_line(fr)
            u = sub(fr['vb'], fr['w'])
            uh = unit([u[0], 0, u[2]])
            return {'hf': ang_level(fr['bf'], d) if d else None, 'tf': ang_level(u, d) if d else None, 'slope': math.degrees(math.atan(slope)),
                    'sig': fr['sl'][0] * uh[0] + fr['sl'][1] * uh[2], 'ff': fr.get('ff'), 'aoc': fr.get('aoc'), 'vSh': fr.get('vSh'), 'cs': fr.get('cs'),
                    'roll': side * fr['roll'] if side else fr['roll'], 'dep': fr.get('dep'), 'vS': fr['vS'], 'u': norm(u)}
        for dt_ in (0, 0.25, 0.5, 1.0, 1.5):
            r[f'd{dt_}'] = desc(rel + dt_)
        r['d4'] = desc(t4) if t4 is not None else None
        # H: the heading change toward the steer since tS 1.0 (the o row's hdg, world), at REL and REL + 0.5.
        h1 = min(s, key=lambda z: abs(z['tS'] - 1.0))
        for nm, t in (('H0', rel), ('H05', rel + 0.5), ('H10', rel + 1.0)):
            fr = min(s, key=lambda z: abs(z['tS'] - t))
            r[nm] = (side or 1) * ((((fr['hdg'] - h1['hdg']) + 180) % 360) - 180) if abs(fr['tS'] - t) < 0.02 and abs(h1['tS'] - 1.0) < 0.02 else None
        up = [x for x in win if x[0]['tS'] >= rel + 0.25 and (t4 is None or x[0]['tS'] <= t4)]
        ups = []
        for x in up:
            d, _ = fall_line(x[0])
            if d:
                tf = ang_level(sub(x[0]['vb'], x[0]['w']), d)
                if tf is not None:
                    ups.append(tf > 90)
        r['uphill'] = sum(ups) / len(ups) if ups else None
        r['closeN'] = [norm(x[2]) for x in st_ if rel <= x[0]['tS'] <= rel + 1.5]
        r['MG'] = (win[0][0]['mb'] + win[0][0]['mr']) * G
        res.append(r)
    return res


def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else float('nan')


def summary(rows, label, names=('w4', 'w')):
    print(f'  {label}: n {len(rows)}')
    for name in names:
        sel = [r for r in rows if r.get(f'{name}.du') is not None and r.get(f'{name}.n', 0) > 0]
        if not sel:
            continue
        # Means sum (medians do not): the mean of each term, then the median beside it for the main ones.
        mean = lambda k: st.mean([r[k] for r in sel])
        parts = ' '.join(f'{k} {mean(f"{name}.{k}"):+6.2f}' for k in ['du'] + TERMS if k not in ('Fbed', 'Fsuc', 'Frw', 'Ffro'))
        print(f'    {name:4s} 3D, mean (n {len(sel):2d}): {parts} | Rt {mean(f"{name}.Rt"):+6.2f}')
        parts = ' '.join(f'{k} {mean(f"{name}.h.{k}"):+6.2f}' for k in ['du'] + HTERMS if k not in ('Fbed', 'Fsuc', 'Frw', 'Ffro'))
        print(f'    {name:4s} level, mean      : {parts}')
        parts = ' '.join(f'{k} {med([r[f"{name}.h.{k}"] for r in sel]):+6.2f}' for k in ['du', 'slope', 'Fp', 'Ffr', 'Ffin', 'Frl', 'rel', 'wch', 'res'])
        print(f'    {name:4s} level, median    : {parts} | duration {med([r[f"{name}.n"] for r in sel]) / 60:.2f} s')


if __name__ == '__main__':
    for run in sys.argv[1:]:
        rows = per_ride(run)
        print(f'== {os.path.basename(run)} REL {REL}: {len(rows)} rides up at the release with b rows')
        if os.environ.get('CLOSE'):
            allR = [x / r['MG'] for r in rows for x in r['closeN']]
            allR.sort()
            if allR:
                print(f'  closure |R|/(M g), REL..REL+1.5, {len(allR)} steps: median {allR[len(allR) // 2]:.4f}, q90 {allR[int(0.9 * len(allR))]:.4f}, max {allR[-1]:.4f}')
        turns = [r for r in rows if r['side'] != 0 and r['stance'] in ('none', 'compress', 'crouch')]
        for lab, f in (('turns, slowing', lambda r: r['slowing']), ('turns, keeping', lambda r: r['keeping']),
                       ('turns, neither', lambda r: not r['slowing'] and not r['keeping'])):
            summary([r for r in turns if f(r)], lab, names=('turn', 'w4', 'w'))
        for lab, f in (('deep slowing', lambda r: r['slowing'] and r['stance'] != 'none'), ('tall slowing', lambda r: r['slowing'] and r['stance'] == 'none'),
                       ('deep keeping', lambda r: r['keeping'] and r['stance'] != 'none'), ('tall keeping', lambda r: r['keeping'] and r['stance'] == 'none'),
                       ('falls (balance, after REL)', lambda r: r['fate'] == 'fall'), ('lasts', lambda r: r['fate'] == 'lasts'),
                       ('left', lambda r: r['side'] == 1), ('right', lambda r: r['side'] == -1)):
            summary([r for r in turns if f(r)], lab, names=('w4', 'w'))
        straight = [r for r in rows if r['side'] == 0 and r['stance'] in ('none', 'compress', 'crouch')]
        summary(straight, 'straight rides (no steer)', names=('w',))
        if os.environ.get('LIST'):
            def v(r, k):
                x = r.get(k)
                return f'{x:+6.2f}' if x is not None else '   -  '
            def dd(d, k, fmt):
                return (fmt % d[k]) if d and d.get(k) is not None else '  -  '
            for r in sorted(turns, key=lambda r: (not r['slowing'], r['stance'], r['key'])):
                d0, d5, d4 = r['d0'], r['d0.5'], r['d4']
                print(f"   {r['key']:28s} {r['fate']:5s} {('%.2f' % r['fellAt']) if r['fellAt'] else '  -  '} t4 {('%.2f' % r['t4']) if r['t4'] else '  -  '} H0 {r['H0'] if r['H0'] is not None else float('nan'):5.1f} H05 {r['H05'] if r['H05'] is not None else float('nan'):5.1f}"
                      f" | turn: du {v(r, 'turn.h.du')} slope {v(r, 'turn.h.slope')} Fp {v(r, 'turn.h.Fp')} Ffr {v(r, 'turn.h.Ffr')} Frl {v(r, 'turn.h.Frl')} Ffin {v(r, 'turn.h.Ffin')} wch {v(r, 'turn.h.wch')}"
                      f" | w4: du {v(r, 'w4.h.du')} slope {v(r, 'w4.h.slope')} Fp {v(r, 'w4.h.Fp')} Ffr {v(r, 'w4.h.Ffr')} Frl {v(r, 'w4.h.Frl')} Ffin {v(r, 'w4.h.Ffin')} Fam {v(r, 'w4.h.Fam')} wch {v(r, 'w4.h.wch')} res {v(r, 'w4.h.res')}"
                      f" | w: du {v(r, 'w.h.du')} slope {v(r, 'w.h.slope')} | g3D w4 {v(r, 'w4.g')} w {v(r, 'w.g')}"
                      f" | tf0 {dd(d0, 'tf', '%4.0f')} tf.5 {dd(d5, 'tf', '%4.0f')} tf4 {dd(d4, 'tf', '%4.0f')} | ff0 {dd(d0, 'ff', '%4.2f')} ff.5 {dd(d5, 'ff', '%4.2f')} ff4 {dd(d4, 'ff', '%4.2f')}"
                      f" aoc0 {dd(d0, 'aoc', '%5.1f')} aoc4 {dd(d4, 'aoc', '%5.1f')} | uphill {('%.2f' % r['uphill']) if r['uphill'] is not None else ' - '}")
