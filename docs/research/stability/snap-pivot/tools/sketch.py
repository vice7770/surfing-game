#!/usr/bin/env python3
"""3.9s phase 1: a balance-of-forces sketch of a turn on flat water. A SKETCH, NOT THE GAME. No game run.

  python3 -I sketch.py validate   > ../out/p1-sketch-validate.md   (needs ../out/p1-today.json from `p1rows.py today`)
  python3 -I sketch.py map        > ../out/p1-sketch-map.md
  python3 -I sketch.py tip        > ../out/p1-sketch-tip.md        (and ../out/p1-sketch-tip.json; run before `pivot` and `first`)
  python3 -I sketch.py pivot      > ../out/p1-sketch-pivot.md      (and ../out/p1-sketch-pivot.json)
  python3 -I sketch.py first      > ../out/p1-sketch-first.md      (and ../out/p1-sketch-first.json)

What it is. The rider is a point mass on a leg of fixed length over a board with no mass. The body's lean, the board's
slip (its heading less its path) and the weight's station along the board are GIVEN as schedules: the sketch does not
balance the body and does not turn the board. At each step it asks what the water gives for that slip, whether a body
at that lean is in balance on it, and where the path and the speed then go:

1. Across the board, a body in balance needs the water's side force S = W tan(lean) - M/h, where M is the moment the
   feet press the rail with and h the height of the centre of mass. M is the water's righting moment at that rail,
   measured from 3.9h's rows (about 50 N m at 12 deg of rail, 70 at 20 deg, 76 from 30 deg on: `p1-drop.md`,
   `p1-overshoot.md`). `validate` checks this line against 3.9r's rows.
2. The fins give their side force by the game's own fin law (`finlaw.py`) at the slip given. The hull gives W tan(rail)
   across the board. The rail is what makes 1 and 2 agree, if the ankle can hold it: the ankle's spring (800 N m/rad)
   and the range of its rest (0.25 rad either way) bound the rail against the body's lean. Where the bound bites, the
   sketch keeps the bound and reports the side force the body is short of (he would tip in) or has too much of (he would
   be thrown out).
3. The path turns and the speed falls by the summed force on the body (a straight board's own drag is 1.7 m/s2, 3.9q
   phase 7; the hull's extra drag in a slide and Snap's own nose-up brake are not modelled, so speeds kept are upper
   bounds).
4. The water's yaw moment about the weight's station is reported, not used: the hull's side force at 0.62 m from the
   tail (`p1-sideforce.md`) and the fins' behind it. Holding the slip given needs the opposite from the rider.

What it leaves out: the wave, the body's own balance and its falls, the leg's length and the load's changes, the
pitch, the hull's and rails' side force from slip itself, the hull's weaker side force at low speed (under about
6 m/s the buoyancy carries part of the weight), and the upper body's wind (the couple's reaction).
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import finlaw  # noqa: E402

G = 9.81
MASS = 75.54
W = MASS * G
LEG = 0.575                # the centre of mass above the deck in Compress, m (3.9h's rows, `lLen`)
ANKLE = 800.0              # HUMAN_ANKLE_STIFFNESS, N m/rad
REST = 0.25                # ANKLE_REST_RANGE, rad
X_HULL = 0.64              # where the hull's side force acts, m from the tail (`p1-sideforce.md` §3)
X_FIN = 0.30               # where the fins' side force acts, m from the tail (`p1-sideforce.md` §3: 0.32 in a flat slide)
I_YAW = 0.67 + 1.24        # the board and the legs, kg m2
DRAG = 1.7                 # a straight board's own loss, m/s2 (3.9q phase 7)
DRAG_LEVER = 0.8           # the share of the centre of mass's offset across the board at which the drag acts outside it
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out')
DT = 0.002
STOPPED = 1.5              # under this speed the run ends: the board has all but stopped, m/s
RAIL_PACE = math.radians(45)   # how fast the rail has been seen to come in under the feet, rad/s (`p1-overshoot.md`: 24° to 51° in 0.6 s)
NOSE_PACE = math.radians(60)   # how fast the legs' twist is let turn the nose against the path, rad/s
RAIL_TOP = math.radians(45)    # the rail kept under its bite (RAIL_BITE 48°)
START_PRESS = 60.0             # the feet's press on the outside rail that starts a lean, N m (their edge is 93)
START_TIME = 0.10              # and how long it lasts, s


# 3.9s phase 2 (REGISTRATION.md, Amendment B): `FIT=2` in the environment switches the balance line to the corrected
# one. Without it every function is phase 1's and the phase-1 outputs are reproduced as they were.
#  - the hull's share is the refit against the VERTICAL support (`p1share.py`, `out/p2-share.md`): phase 1's was against
#    the leg's load along the deck, which counts the bank twice (the advisor's second read, answer 2);
#  - the feet's moment is paid over h cos(lean), not h (torques about the feet: W h sin(lean) = S h cos(lean) + M);
#  - the water's righting moment goes with the speed (`out/p2-share.md`, the second part): 64 N m x (V / 9.4)^1.5 at
#    its plateau on flat water at a load of 1, not 76 at every speed;
#  - the fins' force is counted level (x cos(rail)), and the high-side fin is wet by the rows' share (full to 25 deg of
#    rail, none at 50 deg at 8.5 m/s or more, half that loss at 7 m/s, none under 5.5 m/s).
FIT = int(os.environ.get('FIT', '1'))


def righting(rail, v=9.4):
    """The water's righting moment on the rail, N m (3.9h's rows at 8-10.6 m/s, load about 1)."""
    if FIT == 1:
        return 76.0 * math.tanh(rail / math.radians(14))
    return 64.0 * (max(v, 1.0) / 9.4) ** 1.5 * math.tanh(rail / math.radians(14))


def feet(moment, lean):
    """The side force the feet's roll moment pays for, N."""
    return moment / LEG if FIT == 1 else moment / (LEG * math.cos(lean))


def high_fin(rail, v):
    """The high-side fin's immersed share (FIT 2)."""
    w = max(0.0, min(1.0, (v - 5.5) / 3.0))
    return 1.0 - w * max(0.0, min(1.0, (abs(rail) - math.radians(25)) / math.radians(25)))


def fin_set(v, slip_deg, yaw, xc, rail=0.0):
    """The fins' force toward the board's left and along its nose, their yaw moment and attacks, as the balance line
    counts them: phase 1's on a flat board; FIT 2's level part on a board banked `rail`, the high-side fin partly dry."""
    if FIT == 1:
        return finlaw.board_force(v, slip_deg, yaw, xc)
    fl, fa, mf, attacks = finlaw.board_force(v, slip_deg, yaw, xc, {('right' if rail >= 0 else 'left'): high_fin(rail, v)})
    return fl * math.cos(rail), fa, mf * math.cos(rail), attacks


def hull_share(rail, v):
    """The hull's side force as a share of W tan(rail): the game's hull gives less than a bottom that carries the whole
    load on its bank (`p1-sideforce.md` §2: the medians by rail, over 6.5 m/s and under it)."""
    pts = ((7.5, 0.86, 0.80), (15.0, 0.86, 0.76), (25.0, 0.85, 0.69), (35.0, 0.70, 0.66), (50.0, 0.64, 0.58))
    if FIT != 1:
        # Against the vertical support (`out/p2-share.md`): 6.5 m/s and over, and under it. Past 40 deg the rows are boards
        # on their way to a fall (the water carries 0.55 to 0.63 of the weight there); their share is kept as it reads.
        pts = ((7.5, 0.88, 0.81), (15.0, 0.88, 0.80), (25.0, 0.90, 0.77), (35.0, 0.86, 0.75), (42.5, 0.76, 0.74), (52.0, 0.73, 0.73))
    a = abs(math.degrees(rail))
    w = max(0.0, min(1.0, (v - 5.5) / 2.0))
    val = lambda q: q[2] + w * (q[1] - q[2])
    if a <= pts[0][0]:
        return val(pts[0])
    for q0, q1 in zip(pts, pts[1:]):
        if a <= q1[0]:
            return val(q0) + (a - q0[0]) / (q1[0] - q0[0]) * (val(q1) - val(q0))
    return val(pts[-1])


def hull_force(rail, v):
    return W * hull_share(rail, v) * math.tan(rail)


def rail_for(side_needed, v, lean=0.0):
    """The rail at which the hull's side force and the feet's M/h together make the side force the hull must give."""
    lo, hi = math.radians(-70), math.radians(80)
    for _ in range(50):
        mid = 0.5 * (lo + hi)
        if hull_force(mid, v) + feet(righting(mid, v), lean) < side_needed:
            lo = mid
        else:
            hi = mid
    return 0.5 * (lo + hi)


def rail_bounds(lean, v=9.4):
    """The rails the ankle can hold under this lean: its rest at either end of its range."""
    def solve(rest):
        lo, hi = math.radians(-80), math.radians(89)
        for _ in range(50):
            mid = 0.5 * (lo + hi)
            if lean - mid - righting(mid, v) / ANKLE > rest:
                lo = mid
            else:
                hi = mid
        return 0.5 * (lo + hi)
    return solve(REST), solve(-REST)


def smooth(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3 - 2 * u)


def run(v0, lean_of, slip_of, station_of, t_end=3.0, speed_of=None):
    """Integrates the sketch. Returns rows of dicts by step."""
    v, course = v0, 0.0
    rows = []
    t = 0.0
    last = slip_of(0.0)
    turn = 0.0
    rail = 0.0
    while t <= t_end + 1e-9 and v > STOPPED:
        lean, slip, xc = lean_of(t), slip_of(t), station_of(t)
        if speed_of:
            v = speed_of(t)
        yaw = turn + (slip - last) / DT
        last = slip
        fl, fa, mf, attacks = fin_set(max(v, 0.5), math.degrees(slip), yaw, xc, rail)
        lo, hi = rail_bounds(lean, v)
        rail = min(hi, max(lo, rail_for(W * math.tan(lean) - fl, v, lean)))
        if FIT != 1:
            fl, fa, mf, attacks = fin_set(max(v, 0.5), math.degrees(slip), yaw, xc, rail)
        hull = hull_force(rail, v)
        side = hull + fl
        need = W * math.tan(lean) - feet(righting(rail, v), lean)
        along = -DRAG * MASS + fa
        rows.append({'t': t, 'v': v, 'course': math.degrees(course), 'heading': math.degrees(course + slip), 'slip': math.degrees(slip),
                     'lean': math.degrees(lean), 'rail': math.degrees(rail), 'fins': fl / W, 'hull': hull / W, 'side': side / W,
                     'need': need / W, 'short': (need - side) / W, 'attack': max(abs(a) for a in attacks), 'xc': xc,
                     'moment': hull * (X_HULL - xc) + mf, 'rest': lean - rail - righting(rail, v) / ANKLE})
        turn = (side * math.cos(slip) + along * math.sin(slip)) / (MASS * max(v, 0.5))
        course += DT * turn
        if not speed_of:
            v += DT * (-side * math.sin(slip) + along * math.cos(slip)) / MASS
        t += DT
    return rows


def at(rows, t, key):
    """The value at t, or None when the run had ended (the board stopped) before it."""
    k = round(t / DT)
    return rows[k][key] if k < len(rows) else None


def first_time(rows, key, level):
    return next((r['t'] for r in rows if r[key] >= level), None)


def f(x, n=1):
    return '—' if x is None else f'{x:.{n}f}'


def interp(ts, ys):
    def fn(t):
        if t <= ts[0]:
            return ys[0]
        for i in range(1, len(ts)):
            if t <= ts[i]:
                u = (t - ts[i - 1]) / (ts[i] - ts[i - 1])
                return ys[i - 1] + u * (ys[i] - ys[i - 1])
        return ys[-1]
    return fn


def validate():
    today = json.load(open(os.path.join(OUT, 'p1-today.json')))
    print('# The sketch\'s balance line against today\'s Snap (3.9s phase 1; a sketch, not the game)\n')
    print('Line 1 of the sketch says a body in balance needs the side force W tan(lean) − M/h. Here it is worked from today\'s '
          'measured lean and rail (3.9r\'s D1 rows, the mean of the two sides) and set beside the water\'s side force the rows '
          'recorded. Nothing is fitted. Where the recorded force is the larger, the body is being pushed back up (its lean '
          'stops growing); where it is the smaller, the body is tipping in.\n')
    print('| speed at the press | s after the press | body\'s bank ° | rail ° | speed then m/s | side force a body in balance needs (weights) | '
          'side force recorded (weights) | the hull at that rail in the sketch (weights) |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- |')
    rides = load_today()
    for v0 in ('7.0', '9.4', '11.4'):
        s = today[v0]
        ts = s['t']
        for t in (0.5, 0.6, 0.7, 0.8, 0.9, 1.0):
            bank, rail = math.radians(interp(ts, s['bank'])(t)), math.radians(interp(ts, s['rail'])(t))
            need = math.tan(bank) - feet(righting(rail, interp(ts, s["vW"])(t)), bank) / W
            print(f'| {v0} m/s | {t:g} | {f(math.degrees(bank))} | {f(math.degrees(rail))} | {f(interp(ts, s["vW"])(t))} | {f(need, 2)} | '
                  f'{f(rides[v0].get(t), 2)} | {f(hull_force(rail, interp(ts, s["vW"])(t)) / W, 2)} |')


def load_today():
    """The recorded side force by time, read back from `p1-today.md` (the table `p1rows.py today` printed)."""
    out, v0 = {}, None
    for line in open(os.path.join(OUT, 'p1-today.md')):
        if line.startswith('**'):
            v0 = line.split('**')[1].split(' ')[0]
            out[v0] = {}
        elif line.startswith('| ') and v0 and line[2].isdigit():
            cells = [c.strip() for c in line.strip().strip('|').split('|')]
            out[v0][float(cells[0])] = float(cells[-1]) if cells[-1] != '—' else None
    return out


def fins_stood_on(lean, v):
    """The most side force from the fins a body at this lean is in balance on: the rail as far behind the body as the
    ankle lets it be (its rest at the end of its range), never rolled the other way."""
    rail = max(0.0, rail_bounds(lean, v)[0])
    return W * math.tan(lean) - hull_force(rail, v) - feet(righting(rail, v), lean), rail


def slip_stood_on(v, lean, xc=0.42):
    """The largest slip, opened from nothing, at which the fins never give more than that."""
    most, rail = fins_stood_on(lean, v)
    slip = 0.0
    while slip < 90 and fin_set(v, slip + 0.5, 0.0, xc, rail)[0] <= most:
        slip += 0.5
    return slip


def slide_cost(v, slip_deg, lean, xc=0.42):
    """In that slide, the body in balance: the path's turn (deg/s) and the speed lost per 10 deg of path (m/s)."""
    slip = math.radians(slip_deg)
    fl, fa, _, _ = fin_set(v, slip_deg, 0.0, xc)
    lo, hi = rail_bounds(lean, v)
    rail = min(hi, max(max(0.0, lo), rail_for(W * math.tan(lean) - fl, v, lean)))
    if FIT != 1:
        fl, fa, _, _ = fin_set(v, slip_deg, 0.0, xc, rail)
        rail = min(hi, max(max(0.0, lo), rail_for(W * math.tan(lean) - fl, v, lean)))
    side = hull_force(rail, v) + fl
    along = -DRAG * MASS + fa
    turn = (side * math.cos(slip) + along * math.sin(slip)) / (MASS * v)
    loss = -(-side * math.sin(slip) + along * math.cos(slip)) / MASS
    return math.degrees(turn), loss / max(1e-6, math.degrees(turn)) * 10


def slide_map():
    print('# The slide a leaning body can stand on, by lean and speed (3.9s phase 1; a sketch, not the game)\n')
    print('A body in balance takes from the water the side force its lean needs and no more. The hull gives its measured share '
          'of W tan(rail) (`p1-sideforce.md` §2), and the ankle keeps the rail within about 18° of the body\'s lean (its spring, '
          '800 N m/rad, and its rest\'s range, 0.25 rad). So the fins can give at most what is left with the rail as far behind '
          'as it goes: the second column, at 5.0 and at 9.4 m/s. '
          'Asked for more, the body is thrown to the outside. The other columns turn that into the largest slip the tail can '
          'be stepped out to, opening it from nothing, by the game\'s own fin law; in brackets the path\'s turn there (°/s) and '
          'the speed lost for each 10° of path (m/s).\n')
    speeds = (5.0, 6.0, 7.0, 8.0, 9.4, 10.3)
    print('| lean ° | the fins\' most a body stands on (weights), at 5.0 / 9.4 m/s | ' + ' | '.join(f'{v:g} m/s' for v in speeds) + ' |')
    print('| --- | --- | ' + ' | '.join('---' for _ in speeds) + ' |')
    for lean in (20, 30, 40, 45, 50, 60):
        most = ' / '.join(f'{fins_stood_on(math.radians(lean), v)[0] / W:.2f}' for v in (5.0, 9.4))
        cells = []
        for v in speeds:
            slip = slip_stood_on(v, math.radians(lean))
            turn, per = slide_cost(v, slip, math.radians(lean))
            cells.append('any' if slip >= 90 else f'{slip:.0f}° ({turn:.0f}; {per:.1f})' if turn > 5 else f'{slip:.0f}° (the path all but stops turning)')
        print(f'| {lean} | {most} | ' + ' | '.join(cells) + ' |')
    print('\n**The fins\' side force by slip** (weights; `p1-finlaw.md`), for reading the table: the stall is at 18°.\n')
    slips = (5, 10, 16, 20, 25, 30, 45, 60)
    print('| speed m/s | ' + ' | '.join(f'{b}°' for b in slips) + ' |')
    print('| --- | ' + ' | '.join('---' for _ in slips) + ' |')
    for v in speeds:
        print(f'| {v:g} | ' + ' | '.join(f'{finlaw.board_force(v, b, 0.0, 0.42)[0] / W:.2f}' for b in slips) + ' |')
    print('\n**The carve beside it** (no slip, the rail where the body\'s balance puts it): the path\'s turn (°/s) and the speed lost for '
          'each 10° of path (m/s), by the lean.\n')
    print('| speed m/s | lean 30° | lean 40° | lean 45° | lean 50° |')
    print('| --- | --- | --- | --- | --- |')
    for v in (5.0, 7.0, 9.4, 10.3):
        print(f'| {v:g} | ' + ' | '.join('{:.0f}; {:.1f}'.format(*slide_cost(v, 0.0, math.radians(lean))) for lean in (30, 40, 45, 50)) + ' |')
    print('\n**A slide at a slip given** (the body leaning the stick\'s full 50°, in balance or not): the path\'s turn (°/s) and the speed '
          'lost for each 10° of path (m/s).\n')
    print('| speed m/s | ' + ' | '.join(f'{b}°' for b in (16, 30, 45, 60, 75)) + ' |')
    print('| --- | ' + ' | '.join('---' for _ in range(5)) + ' |')
    for v in (5.0, 7.0, 9.4):
        print(f'| {v:g} | ' + ' | '.join('{:.0f}; {:.1f}'.format(*slide_cost(v, b, math.radians(50))) for b in (16, 30, 45, 60, 75)) + ' |')


# ---- The lean's own pace -------------------------------------------------------------------------------------------
# A body on a loaded leg cannot lean without its feet moving out from under it, and the fins resist the feet's
# sideways drift. With the board's own mass left out, the side force the leg hands the board, W tan(lean) - M/h, is met
# at once by the water: the hull's share at the rail it has, and the fins' at whatever attack is left. That attack is
# the nose's angle to the path plus the feet's drift, h cos(lean) lean' / V. So the lean's rate is what the fins' law
# returns for the force the hull does not take: a first-order law, with no inertia of its own.

_tables = {}


def fin_attack(v, xc, force, rail=0.0):
    """The attack, opened from nothing, at which the fins first give this side force, rad (odd in the force)."""
    if FIT != 1:
        key = (round(v, 2), round(xc, 2), 2)
        if key not in _tables:
            _tables[key] = ([finlaw.board_force(v, i / 10, 0.0, xc, {'right': 0.0})[0] for i in range(891)],
                            [finlaw.board_force(v, i / 10, 0.0, xc, {'left': 0.0, 'centre': 0.0})[0] for i in range(891)])
        rest, high = _tables[key]
        wet, c, want = high_fin(rail, v), math.cos(rail), abs(force)
        for i in range(891):
            if c * (rest[i] + wet * high[i]) >= want:
                return math.copysign(math.radians(i / 10), force)
        return math.copysign(math.radians(89.0), force)
    key = (round(v, 2), round(xc, 2))
    if key not in _tables:
        best, table = 0.0, []
        for i in range(891):
            best = max(best, finlaw.board_force(v, i / 10, 0.0, xc)[0])
            table.append(best)
        _tables[key] = table
    table = _tables[key]
    lo, hi = 0, 890
    while lo < hi:
        mid = (lo + hi) // 2
        if table[mid] < abs(force):
            lo = mid + 1
        else:
            hi = mid
    return math.copysign(math.radians(lo / 10), force)


def lean_rate(v, lean, rail, nose, press, xc):
    """The lean's rate, rad/s: `nose` is the board's heading less its path (+ into the turn), `press` the moment the
    feet press the inside rail with, N m."""
    push = W * math.tan(lean) - feet(press, lean) - hull_force(rail, v)
    return v * math.sin(fin_attack(v, xc, push, rail) - nose) / (LEG * math.cos(lean))


def top_balance(v, top):
    """At the lean's top: the rail (kept under its bite) and the fins' side force that hold it, and where along the
    board the weight must then sit for the two to make no yaw."""
    left = lambda rail: W * math.tan(top) - feet(righting(rail, v), top) - hull_force(rail, v)
    rail = RAIL_TOP
    if left(RAIL_TOP) < 0:
        lo, hi = 0.0, RAIL_TOP
        for _ in range(50):
            rail = 0.5 * (lo + hi)
            lo, hi = (rail, hi) if left(rail) > 0 else (lo, rail)
    fins, hull = max(0.0, left(rail)), hull_force(rail, v)
    return rail, fins, (X_HULL * hull + X_FIN * fins) / (hull + fins)


CATCH_TIME = 0.12              # the catch slows the lean toward its top over about this long, s


def legs_hold(v, xc):
    """The nose's angle to the path that the legs' 100 N m holds against the fins, rad (the weight at `xc`)."""
    per_deg = abs(finlaw.board_force(v, 2.0, 0.0, xc)[2]) / 2.0
    return math.radians(min(16.0, 100.0 / max(per_deg, 1e-6)))


def tip_run(v, top_deg, pace_deg, nose_out=False, fins_catch=True, trim=False, xc=0.55, t_end=2.5):
    """A lean made at a pace and stopped at its top. The lean's rate wanted is the pace, eased to nothing at the top over
    CATCH_TIME. At each step the rail goes (at RAIL_PACE at most, within the ankle's range, never past RAIL_TOP) to where
    the hull leaves the fins just the drift of that rate. What the rail cannot give yet the nose may: turned out of the
    turn to speed the lean (`nose_out`), into it to slow and hold it (`fins_catch`), at NOSE_PACE, within what the legs'
    100 N m holds; with `trim` the weight is eased back to where the hull and the fins make no yaw, so the nose into
    the turn is bounded by the fins' stall and not by the legs."""
    top, pace = math.radians(top_deg), math.radians(pace_deg)
    hold = legs_hold(v, xc)
    hold_in = math.radians(16.0) if trim else hold
    lean = rail = nose = t = 0.0
    rows = []
    while t <= t_end + 1e-9:
        press = None
        if t < START_TIME:
            rail_to, nose_to, press = 0.0, 0.0, -START_PRESS
        else:
            want = min(pace, (top - lean) / CATCH_TIME)
            drift = math.asin(max(-0.5, min(0.5, want * LEG * math.cos(lean) / v)))
            fins_for = math.copysign(fin_set(v, abs(math.degrees(drift)), 0.0, xc, rail)[0], drift)
            lo, hi = rail_bounds(lean, v)
            rail_to = min(RAIL_TOP, hi, max(0.0, lo, rail_for(W * math.tan(lean) - fins_for, v, lean)))
            left = W * math.tan(lean) - feet(righting(rail, v), lean) - hull_force(rail, v)
            nose_to = fin_attack(v, xc, left, rail) - drift
            nose_to = max(-hold if nose_out else 0.0, min(hold_in if fins_catch else 0.0, nose_to))
        rail += max(-RAIL_PACE * DT, min(RAIL_PACE * DT, rail_to - rail))
        nose += max(-NOSE_PACE * DT, min(NOSE_PACE * DT, nose_to - nose))
        rate = lean_rate(v, lean, rail, nose, righting(rail, v) if press is None else press, xc)
        rows.append({'t': t, 'lean': math.degrees(lean), 'rail': math.degrees(rail), 'nose': math.degrees(nose), 'rate': math.degrees(rate)})
        lean += DT * rate
        if not -0.3 < lean < math.radians(80):
            break
        t += DT
    return rows


def stopped(rows, top_deg):
    return rows[-1]['t'] > 2.49 and max(r['lean'] for r in rows) <= top_deg + 2 and abs(rows[-1]['lean'] - top_deg) <= 2


LAWS = [
    # key, what, nose out while tipping, the fins in the catch, the weight eased back
    ('feet', 'the feet alone: the rail held back, then brought in under the body', False, False, False),
    ('fins', 'the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it)', False, True, False),
    ('twist', 'the same, and the nose turned out of the turn while the body tips', True, True, False),
    ('trim', 'the same, and the weight eased back so the fins carry the top without the legs', True, True, True),
]


def lean_path(v, top_deg, pace_deg, law):
    """The lean by time for a candidate: the law's own run where it holds the top; where it does not (the fins stall
    under the feet at 5 m/s), the paced ask itself, eased at its top, marked as given."""
    _, _, nose_out, fins_catch, trim = next(x for x in LAWS if x[0] == law)
    rows = tip_run(v, top_deg, pace_deg, nose_out, fins_catch, trim)
    if stopped(rows, top_deg):
        return interp([r['t'] for r in rows], [math.radians(r['lean']) for r in rows]), True
    ts, ys, lean, t = [], [], 0.0, 0.0
    while t <= 2.5:
        ts.append(t)
        ys.append(lean)
        if t >= START_TIME:
            lean += DT * min(math.radians(pace_deg), (math.radians(top_deg) - lean) / CATCH_TIME)
        t += DT
    return interp(ts, ys), False


def tip():
    print('# The lean\'s own pace (3.9s phase 1; a sketch, not the game)\n')
    print('A body on a loaded leg leans only as fast as its feet move out from under it, and the fins resist that drift. The '
          'sketch leaves the board\'s own mass out, so the lean\'s rate is the rate at which the fins give what the hull does not: '
          'the side force W tan(lean) − M/h, less the hull\'s share at the rail it has. Flat water, the load at 1, the speed held, '
          'the weight 0.55 m from the tail. Each lean starts with a press on the outside rail (60 N m for 0.10 s; the feet\'s '
          'edge is 93 N m).\n')
    print('## 1. What the law is, and what it is not checked against\n')
    print('The law is three things together: the balance line (W tan(lean) − M/h is the side force the water must give, checked '
          'against 3.9r\'s rows in `p1-sketch-validate.md`), the game\'s fin law (`finlaw.py`), and the feet\'s sideways speed '
          'against the body\'s, h cos(lean) × the lean\'s rate. It cannot be checked by running it on measured rails and slips: '
          'one degree of fin attack is 10–16°/s of lean, the rows\' slip is the board\'s centre\'s and not the fins\', and the '
          'law is unstable by nature (a lean that leads grows), so a run started from a measured lean leaves the rows within '
          '0.2 s. Its times are a sketch\'s. The probe measures them.\n')
    print('## 2. Why the lean waits, and why it then runs past the ask\n')
    print('The lean\'s rate (°/s) by the lean, with the rail kept a fixed 4° behind the body (the first climbs\' drop holds it 3–5.6° '
          'behind, `p1-drop.md`) and the nose on the path. A positive rate tips the body in; a negative one stands it back up. '
          'Where the rate changes from + to − going up, the lean waits; where it changes from − to +, it runs away.\n')
    leans = (5, 10, 14, 17, 20, 25, 30, 35, 40, 45)
    print('| speed m/s | ' + ' | '.join(f'{a}°' for a in leans) + ' |')
    print('| --- | ' + ' | '.join('---' for _ in leans) + ' |')
    for v in (7.0, 9.4, 10.3):
        cells = []
        for a in leans:
            rail = math.radians(a - 4)
            cells.append(f'{math.degrees(lean_rate(v, math.radians(a), rail, 0.0, righting(rail, v), 0.55)):+.0f}')
        print(f'| {v:g} | ' + ' | '.join(cells) + ' |')
    print('\nThe same with the rail as far behind as the ankle\'s rest goes (0.25 rad and the spring\'s give):\n')
    print('| speed m/s | ' + ' | '.join(f'{a}°' for a in leans) + ' |')
    print('| --- | ' + ' | '.join('---' for _ in leans) + ' |')
    for v in (7.0, 9.4, 10.3):
        cells = []
        for a in leans:
            rail = max(0.0, rail_bounds(math.radians(a), v)[0])
            cells.append(f'{math.degrees(lean_rate(v, math.radians(a), rail, 0.0, righting(rail, v), 0.55)):+.0f}')
        print(f'| {v:g} | ' + ' | '.join(cells) + ' |')
    print('\n## 3. What holds the lean at its top\n')
    print('The rail kept at 45° or under (its bite is 48°). What the hull cannot give there the fins must, and the weight must sit '
          'where the two make no yaw (the hull\'s force acts 0.64 m from the tail, the fins\' 0.30 m).\n')
    print('| top of the lean ° | speed m/s | rail ° | the hull gives (weights) | the fins must give (weights) | the nose into the turn for that ° | the weight\'s station m |')
    print('| --- | --- | --- | --- | --- | --- | --- |')
    for top in (35, 40, 45, 50):
        for v in (5.0, 7.0, 9.4, 10.3):
            rail, fins, station = top_balance(v, math.radians(top))
            nose = math.degrees(fin_attack(v, 0.55, fins, rail))
            cell = f(nose) if nose < 18 else 'past the stall: ' + f(nose, 0)
            print(f'| {top} | {v:g} | {f(math.degrees(rail))} | {f(hull_force(rail, v) / W, 2)} | {f(fins / W, 2)} | {cell} | {f(station, 2)} |')
    print('\n## 4. A lean made at a pace and stopped\n')
    print('The lean is asked for at a pace, eased to nothing at its top over 0.12 s. The rail goes where the hull leaves the fins '
          'just the drift of that pace: held back while the body tips, brought in to stop it (at 45°/s at most, the pace the '
          'rows show; within the ankle\'s range; never past 45°). What the rail cannot give yet, the nose may (at 60°/s, within '
          'what the legs\' 100 N m holds against the fins). 80°/s is the pace today\'s ask is eased in at (`LEAN_IN_RATE`). '
          '"Not held": the lean passes its top by more than 2° or does not stay within 2° of it.\n')
    print('| the way | top ° | pace asked °/s | speed m/s | half the top by s | within 2° of the top by s | fastest lean °/s | the nose, most out / most in ° | held |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    out = {}
    for key, what, nose_out, fins_catch, trim in LAWS:
        for top in (40, 45, 50):
            for pace in (60, 80):
                for v in (5.0, 7.0, 9.4, 10.3):
                    rows = tip_run(v, top, pace, nose_out, fins_catch, trim)
                    ok = stopped(rows, top)
                    if ok:
                        out[f'{key}:{top}:{pace}:{v}'] = {'t': [round(r['t'], 3) for r in rows[::5]], 'lean': [round(r['lean'], 2) for r in rows[::5]]}
                    print(f'| {what} | {top} | {pace} | {v:g} | {f(first_time(rows, "lean", top / 2), 2)} | {f(first_time(rows, "lean", top - 2), 2)} | '
                          f'{f(max(r["rate"] for r in rows), 0) if max(r["rate"] for r in rows) < 300 else "runs away"} | '
                          f'{f(max(0.0, -min(r["nose"] for r in rows)))} / {f(max(r["nose"] for r in rows))} | '
                          f'{"yes" if ok else "not held"} |')
    json.dump(out, open(os.path.join(OUT, 'p1-sketch-tip.json'), 'w'))



CANDIDATES = [
    # name, what, the lean's top °, its pace °/s, its law, slip °, the lean at which the tail steps out °, held (s) or None for "to the release", the weight's station m
    ('carve45', 'The lean made on time and stopped at 45°, no slide (the rail and the fins catch it)', 45, 60, 'fins', 0, None, None, 0.57),
    ('carve50', 'The same to the stick\'s full 50°, the weight eased back so the fins carry the top', 50, 80, 'trim', 0, None, None, 0.52),
    ('drift16', 'A bounded drift: from that lean, the tail stepped out 16° as the body passes 40°, and let back', 50, 80, 'trim', 16, 40, 0.15, 0.45),
    ('drift30', 'A bounded drift: the tail stepped out 30° as the body passes 40°, and let back', 50, 80, 'trim', 30, 40, 0.15, 0.42),
    ('drift45', 'A bounded drift: the tail stepped out 45° as the body passes 40°, and let back', 50, 80, 'trim', 45, 40, 0.15, 0.42),
    ('skid', 'The quarter turn as a skid: the board swung 70° across its path from the press, and held to the release', 50, 80, 'trim', 70, 0, None, 0.42),
]
SLIP_IN, SLIP_BACK, HOLD, EASE = 0.20, 0.30, 1.0, 1.0


def candidate(v0, top, pace, law, slip_max, slip_lean, slip_held, back):
    """The schedules of one candidate at one speed: the lean, the slip and the weight's station by time."""
    path, by_law = lean_path(v0, top, pace, law)
    ts = [k * DT for k in range(int(2.5 / DT))]
    at_hold = path(HOLD)
    lean_of = lambda t: path(t) if t <= HOLD else at_hold * (1 - smooth((t - HOLD) / EASE))
    slip_at = None if not slip_max else 0.15 if slip_lean == 0 else next((t for t in ts if path(t) >= math.radians(slip_lean)), None)

    def slip_of(t):
        if not slip_max or slip_at is None:
            return 0.0
        up = math.radians(slip_max) * smooth((t - slip_at) / SLIP_IN)
        if slip_held is None:
            return up if t <= HOLD else math.radians(slip_max) * smooth((HOLD - slip_at) / SLIP_IN) * (1 - smooth((t - HOLD) / 0.8))
        return up * (1 - smooth((t - slip_at - SLIP_IN - slip_held) / SLIP_BACK))

    station_of = lambda t: back + (0.70 - back) * math.exp(-t / 0.12) if t <= HOLD else 0.62 + (back - 0.62) * math.exp(-(t - HOLD) / 0.12)
    return lean_of, slip_of, station_of, by_law, slip_at


def pivot():
    out = {}
    print('# The candidates on flat water, in the sketch (3.9s phase 1; a sketch, not the game)\n')
    print('Full stick, Snap held 1.0 s. The lean is the law\'s own (`p1-sketch-tip.md` §4) where it holds its top; at 5.0 m/s it '
          'does not (the fins stall under the feet), and the lean there is the paced ask itself, marked "given". The tail steps '
          'out over 0.20 s once the body leans 40° (a slide before the lean throws him out), stays 0.15 s and is let back over '
          '0.30 s. At the release the lean eases off over 1.0 s. The slip is given, not balanced: "thrown out by" is how much '
          'more the water pushes than that lean can take, as a share of his weight, at its worst while the slip is in. Speeds '
          'kept are upper bounds. The heading is the path plus the slip. A dash is a time the run did not reach: it ends when the '
          'board is under 1.5 m/s.\n')
    for name, what, top, pace, law, slip_max, slip_lean, slip_held, back in CANDIDATES:
        print(f'**{what}** (`{name}`)\n')
        print('| speed at the press | the lean | the tail steps out at s | heading at +0.5 s ° | press to 90° s | heading at +1.0 s ° | '
              'path at +0.5 / +1.0 / +1.5 s ° | heading at +1.5 s ° | speed at +1.0 / +2.0 s m/s | the board all but stopped by s | '
              'thrown out by (weights) |')
        print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
        for v0 in (5.0, 7.0, 9.4):
            lean_of, slip_of, station_of, by_law, slip_at = candidate(v0, top, pace, law, slip_max, slip_lean, slip_held, back)
            rows = run(v0, lean_of, slip_of, station_of, t_end=4.0)
            sliding = [r for r in rows if abs(r['slip']) > 2.0]
            worst = max(0.0, max((-r['short'] for r in sliding), default=0.0))
            stopped_at = rows[-1]['t'] if rows[-1]['t'] < 3.99 else None
            out[f'{name}:{v0}'] = {key: [round(r[key], 3) for r in rows[::10]] for key in ('t', 'heading', 'course', 'v', 'slip', 'lean', 'short')}
            out[f'{name}:{v0}']['thrown'] = round(worst, 3)
            out[f'{name}:{v0}']['stopped'] = stopped_at
            print(f'| {v0} m/s | {"by the law" if by_law else "given"} | {f(slip_at, 2) if slip_max else "—"} | {f(at(rows, 0.5, "heading"))} | '
                  f'{f(first_time(rows, "heading", 90), 2)} | {f(at(rows, 1.0, "heading"))} | '
                  f'{f(at(rows, 0.5, "course"), 0)} / {f(at(rows, 1.0, "course"), 0)} / {f(at(rows, 1.5, "course"), 0)} | {f(at(rows, 1.5, "heading"))} | '
                  f'{f(at(rows, 1.0, "v"))} / {f(at(rows, 2.0, "v"))} | {f(stopped_at, 2) if stopped_at else "no"} | {f(worst, 2)} |')
        print()
    json.dump(out, open(os.path.join(OUT, 'p1-sketch-pivot.json'), 'w'))


def first():
    print('# The first turn\'s time in the sketch (3.9s phase 1; a sketch on flat water, not the wave)\n')
    print('A board at 10.3 m/s on flat water (the first climbs\' speed at the label is 9.7–11.4 m/s), no slide. The lean is the '
          'law\'s own (`p1-sketch-tip.md` §4) and is held at its top. "On course" is the path 50° round: 3.9h\'s t_k comes at about '
          '50°. The wave\'s own share (the drop, the face\'s slope, the foot\'s load) is not here, and the clock starts at the '
          'stick. Today\'s row is the measured one (3.9h §3.3), for the scale.\n')
    print('| the lean | its top ° | pace asked °/s | half its top by s | within 2° of its top by s | path 50° round by s | speed then m/s |')
    print('| --- | --- | --- | --- | --- | --- | --- |')
    print('| today, measured on the wave (23 first climbs, from the stick\'s full lock) | 43.7 at t_k | 80 | 0.87 | 2.2 | 2.20 | 7.4–9.4 after |')
    out = {}
    cases = [('the fins catch it, to 40°', 'fins40', 40, 60, 'fins'),
             ('the fins catch it, to 45°', 'fins45', 45, 80, 'fins'),
             ('the same, the nose turned out while the body tips', 'twist45', 45, 80, 'twist'),
             ('the same to 50°, the weight eased back', 'trim50', 50, 80, 'trim')]
    for name, key, top, pace, law in cases:
        path, by_law = lean_path(10.3, top, pace, law)
        rows = run(10.3, path, lambda t: 0.0, lambda t: 0.57, t_end=4.0)
        tk, half, there = first_time(rows, 'course', 50), first_time(rows, 'lean', top / 2), first_time(rows, 'lean', top - 2)
        out[key] = {'half': half, 'there': there, 'tk': tk, 'name': name, 'by_law': by_law}
        print(f'| {name}{"" if by_law else " (not held by the law: the paced ask, given)"} | {top} | {pace} | {f(half, 2)} | {f(there, 2)} | {f(tk, 2)} | '
              f'{f(at(rows, tk, "v")) if tk else "—"} |')
    rows = run(10.3, lambda t: math.radians(50), lambda t: 0.0, lambda t: 0.57, t_end=4.0)
    tk = first_time(rows, 'course', 50)
    out['bound'] = {'half': 0.0, 'there': 0.0, 'tk': tk, 'name': 'the full lean at once', 'by_law': False}
    print(f'| the stick\'s full 50° at once (no body can; the bound) | 50 | — | 0 | 0 | {f(tk, 2)} | {f(at(rows, tk, "v"))} |')
    json.dump(out, open(os.path.join(OUT, 'p1-sketch-first.json'), 'w'))


if __name__ == '__main__':
    {'validate': validate, 'map': slide_map, 'tip': tip, 'pivot': pivot, 'first': first}[sys.argv[1]]()
