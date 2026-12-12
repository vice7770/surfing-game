#!/usr/bin/env python3
"""3.9s phase 1: the game's fin law, ported line for line from `src/physics/finForces.ts` (no game run).

It prints, as markdown:
  1. the three fins' force across the board by slip and speed, as a share of the rider-and-board's weight, with the
     force along the board (the brake) and the lift over drag about the path;
  2. the fins' yaw moment about the weight's station (N m, + opens the slide) and its slope at small slip;
  3. the same with the board turning (the yaw rate's own share of each fin's attack).

The board is flat and the water is still: every fin is fully immersed and meets the board's own velocity. The hull, the
rails, roll, pitch and the rider are not here: `p1rows.py` reads those from 3.9r's recorded rows.

  python3 -I finlaw.py > ../out/p1-finlaw.md
"""
import math

RHO = 1025.0           # SEAWATER_DENSITY, src/physics/PhysicalSurfWater.ts:11
G = 9.81
MASS = 73.0 + 2.54     # the rider and the board, kg
WEIGHT = MASS * G
FIN_STALL = math.radians(18)
STALL_WIDTH = math.radians(2)
PROFILE_DRAG = 0.012
SPAN_EFFICIENCY = 0.8
POST_STALL_LIFT = 0.35
POST_STALL_DRAG = 1.3
# THRUSTER: side (+1 the board's left), metres from the tail, in from the rail, depth, area, toe.
FINS = [
    ('left', 1, 0.28, 0.115, 0.0095, math.radians(3)),
    ('right', -1, 0.28, 0.115, 0.0095, math.radians(3)),
    ('centre', 0, 0.09, 0.115, 0.0095, 0.0),
]
# The side fins stand 0.1321 m either side of the stringer (3.9r's `snapMeta`).
FIN_X = {'left': 0.1321, 'right': -0.1321, 'centre': 0.0}


def lift_slope(ar):
    return (2 * math.pi * ar) / (2 + math.sqrt(ar * ar + 4))


def coefficients(attack, slope, ar, forward):
    attached = 1 / (1 + math.exp((abs(attack) - FIN_STALL) / STALL_WIDTH)) if forward else 0.0
    lift_attached = slope * attack
    lift = attached * lift_attached + (1 - attached) * POST_STALL_LIFT * math.sin(2 * attack)
    drag = (PROFILE_DRAG + attached * ((lift_attached * lift_attached) / (math.pi * ar * SPAN_EFFICIENCY))
            + (1 - attached) * POST_STALL_DRAG * math.sin(attack) ** 2)
    return lift, drag


def plane_force(side, depth, area, toe_in, ux, uz):
    """`planeForce`: the fin's force in the board's frame (x the board's left, z its nose), from its velocity (ux, uz)."""
    toe = -side * toe_in
    cx, cz = math.sin(toe), math.cos(toe)
    nx, nz = cz, -cx
    along = ux * cx + uz * cz
    across = ux * nx + uz * nz
    speed = math.hypot(along, across)
    if speed <= 0:
        return 0.0, 0.0, 0.0
    forward = along >= 0
    attack = math.atan2(across, along) if forward else math.atan2(across, -along)
    ar = depth * depth / area
    lift, drag = coefficients(attack, lift_slope(ar), ar, forward)
    load = 0.5 * RHO * area * speed * speed
    dx, dz = ux / speed, uz / speed
    px = (along * nx - across * cx) / speed
    pz = (along * nz - across * cz) / speed
    sign = 1 if forward else -1
    return -load * (drag * dx + sign * lift * px), -load * (drag * dz + sign * lift * pz), attack


def board_force(speed, slip_deg, yaw_rate=0.0, station=0.615, wet=None):
    """The three fins on a flat board whose nose is `slip_deg` to the left of its path, turning left at `yaw_rate` rad/s
    about the vertical through `station` (m from the tail). Returns the force toward the board's left (N), along its nose
    (N), the yaw moment about the station (N m, + turns the nose further left), and each fin's attack (deg). `wet`
    (3.9s phase 2): a fin's immersed share by name, 1 where not given."""
    b = math.radians(slip_deg)
    # The board's velocity in its own frame: the nose is left of the path, so the board moves toward its own right.
    vx, vz = -speed * math.sin(b), speed * math.cos(b)
    fx = fz = mz = 0.0
    attacks = []
    for name, side, from_tail, depth, area, toe in FINS:
        z = from_tail - station           # ahead of the station +
        x = FIN_X[name]                   # the board's left +
        # Turning left at r about the vertical: a point at (x, z) moves at r × (x, z) = (r z, −r x) in (left, nose).
        ux = vx + yaw_rate * z
        uz = vz - yaw_rate * x
        px, pz, attack = plane_force(side, depth, area, toe, ux, uz)
        if wet and name in wet:
            px, pz = px * wet[name], pz * wet[name]
        fx += px
        fz += pz
        # The moment turning the nose left: a force to the left ahead of the station, or along the nose on the right.
        mz += z * px - x * pz
        attacks.append(math.degrees(attack))
    return fx, fz, mz, attacks


def main():
    slips = [5, 10, 16, 20, 25, 30, 45, 60, 90]
    speeds = [9.4, 7.0, 5.0]
    ar = 0.115 ** 2 / 0.0095
    print('# The game\'s fin law on a flat board (3.9s phase 1; ported from `src/physics/finForces.ts`, no game run)\n')
    print(f'Aspect ratio {ar:.3f}, lift slope {lift_slope(ar):.3f} per radian, stall blend at 18° over 2°, weight {WEIGHT:.0f} N '
          f'({MASS:.2f} kg). The board is flat, the water still, every fin fully in the water, the yaw rate zero.\n')
    print('## 1. The force across the board, three fins, as a share of the weight\n')
    print('| Slip | ' + ' | '.join(f'{s}°' for s in slips) + ' |')
    print('| --- |' + ' --- |' * len(slips))
    for v in speeds:
        print(f'| {v} m/s | ' + ' | '.join(f'{board_force(v, s)[0] / WEIGHT:.2f}' for s in slips) + ' |')
    print('\nThe advisor\'s read (§2.1) gives 0.30, 0.59, 0.75, 0.69, 0.65, 0.76, 1.25, 1.75, 2.28 at 9.4 m/s; 0.17, 0.33, '
          '0.42, 0.38, 0.36, 0.42, 0.69, 0.97, 1.27 at 7.0 m/s; 0.09, 0.17, 0.21, 0.19, 0.18, 0.21, 0.35, 0.50, 0.65 at 5.0 m/s.\n')
    print('## 2. The brake and the turn the slide buys (about the path)\n')
    print('The force resolved about the path: across it (turns the course) and against it (the brake), shares of the weight, '
          'and their ratio.\n')
    print('| Slip | ' + ' | '.join(f'{s}°' for s in slips) + ' |')
    print('| --- |' + ' --- |' * len(slips))
    for v in speeds:
        cells = []
        for s in slips:
            fx, fz, _, _ = board_force(v, s)
            b = math.radians(s)
            # The path's direction in the board's frame is (−sin b, cos b) in (left, nose); its left is (cos b, sin b).
            turn = fx * math.cos(b) + fz * math.sin(b)
            brake = -(fx * -math.sin(b) + fz * math.cos(b))
            cells.append(f'{turn / WEIGHT:.2f} / {brake / WEIGHT:.2f} ({turn / brake:.2f})')
        print(f'| {v} m/s | ' + ' | '.join(cells) + ' |')
    print('\nEach cell: across the path / against the path (their ratio).\n')
    print('## 3. The fins\' yaw moment about the weight\'s station (N m, + opens the slide)\n')
    stations = [0.615, 0.55, 0.45, 0.35, 0.25, 0.217, 0.15, 0.05]
    for v in (9.4, 7.0, 5.0):
        print(f'**{v} m/s**\n')
        print('| Weight\'s station, m from the tail | ' + ' | '.join(f'{s}°' for s in slips) + ' | slope at small slip, N m/rad |')
        print('| --- |' + ' --- |' * (len(slips) + 1))
        for st in stations:
            row = [f'{board_force(v, s, 0.0, st)[2]:.0f}' for s in slips]
            slope = (board_force(v, 1.0, 0.0, st)[2] - board_force(v, -1.0, 0.0, st)[2]) / math.radians(2)
            print(f'| {st} | ' + ' | '.join(row) + f' | {slope:.0f} |')
        print()
    print('The advisor\'s read (§1.4) gives, at 9.4 m/s and 0.615 m: −89, −175, −229, −228, −373, −678 at 5, 10, 16, 30, 45, 90°, '
          'and a slope of −1,021 N m/rad; at 0.25 m −87; at 0.15 m +169; at 0.05 m +425.\n')
    print('## 4. The yaw rate\'s own share (the fins\' damping), weight at 0.615 m\n')
    print('The yaw moment about the station with the board turning its nose into the slide at the rate given, slip 0.\n')
    rates = [30, 60, 90, 180, 360]
    print('| Speed | ' + ' | '.join(f'{r}°/s' for r in rates) + ' | slope, N m per rad/s |')
    print('| --- |' + ' --- |' * (len(rates) + 1))
    for v in speeds:
        row = [f'{board_force(v, 0.0, math.radians(r), 0.615)[2]:.0f}' for r in rates]
        slope = (board_force(v, 0.0, 0.01, 0.615)[2] - board_force(v, 0.0, -0.01, 0.615)[2]) / 0.02
        print(f'| {v} m/s | ' + ' | '.join(row) + f' | {slope:.0f} |')
    print('\n## 5. What the legs\' 100 N m holds against the fins\n')
    print('The largest slip a steady 100 N m on the board holds (the fins\' moment about the station equal and opposite), '
          'and the moment at the fins\' attached peak. Past the peak the fins cannot hold the couple and the tail goes.\n')
    print('| Speed | Station | Peak moment before 30°, N m (at slip) | Slip held by 100 N m | by 55 N m |')
    print('| --- | --- | --- | --- | --- |')
    for v in (11.4, 9.4, 7.0, 6.0, 5.0, 4.0):
        for st in (0.615, 0.55, 0.45):
            best, at = 0.0, 0.0
            held100 = held55 = None
            s = 0.0
            while s <= 30.0:
                m = -board_force(v, s, 0.0, st)[2]
                if m > best:
                    best, at = m, s
                if held100 is None and m >= 100:
                    held100 = s
                if held55 is None and m >= 55:
                    held55 = s
                s += 0.1
            f100 = f'{held100:.1f}°' if held100 is not None else 'lets go'
            f55 = f'{held55:.1f}°' if held55 is not None else 'lets go'
            print(f'| {v} m/s | {st} m | {best:.0f} ({at:.0f}°) | {f100} | {f55} |')


if __name__ == '__main__':
    main()
