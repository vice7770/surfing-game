#!/usr/bin/env python3
"""3.9t phase 1: the design's arithmetic, from saved rows and the game's constants only.

Run:  python3 -I tools/line_numbers.py > out/line-numbers.md

No game runs. Every input below is a number already printed in a committed README, with its source
beside it. Three parts:
  1. the equilibrium on the band (the bank that holds the height, the moment, the lever, the lean);
  2. a reduced one-line model of the height on the face, fitted to phase 16's 18 medians;
  3. the same model with the bank following the height (the stick's height steer), as a check.
Part 2 and 3 are a reduced model: one coordinate (metres ahead of the crest), no speed along the wave,
no rider. They are marked "computed (reduced model)" in the README, and gate A of phase 2 measures them.
"""
import math

G = 9.81
# predictiveBalance.ts:504-505 (RIDER_MASS, BOARD_MASS), at 7ab2d09a.
M_RIDER, M_BOARD = 73.0, 2.54
W_RIDER = M_RIDER * G
M_PAIR = M_RIDER + M_BOARD
# AttachedRider.ts:538-540 note and riderPosture: the feet's half-width across the deck, m.
FEET_HALF = 0.13
# 3.9s README 4.1: the centre of mass's height in Compress, m; predictiveBalance.ts:604 for tall.
H_COMPRESS, H_TALL = 0.575, 0.84
# AttachedRider.ts:658-659 and humanBalance.ts stanceRoom with stanceReach=keep (hip range 1.2 rad).
SWING_INERTIA, SWING_TORQUE, HIP_RANGE = 10.0, 200.0, 1.2
# Ankle spring, N m/rad (AttachedRider HUMAN_ANKLE_STIFFNESS), and its rest range, rad (:532).
ANKLE_K, REST_RANGE, HIP_SHARE = 800.0, 0.25, 0.8

# --- measured rows ---------------------------------------------------------------------------------
# held-line README (claude/held-line 31718979), phase 16, "The tilt, the moments and the water":
# beta (deg toward the top of the face) -> the water's roll on the board, mean N m (+ into the face).
RIGHTING = [(2.1, +4.3), (2.6, -13.9), (11.0, -38.1), (14.9, -64.6), (20.0, -70.7), (25.0, -75.0), (34.5, -71.4)]
# The same table: the hand's roll p50 and the rider's coupling p50, N m.
HAND = {15: (42.0, 25.0), 20: (40.0, 30.9), 25: (37.0, 36.3)}
# Phase 16, "On the face": M a.s p50, N, by window.
MAS = {"0.25-1 s": {15: -130.0, 20: -89.0, 25: -34.0}, "1-3 s": {15: -18.0, 20: 35.0, 25: 54.0}}
MAS_ALL = {15: -53.9, 20: 4.4, 25: 25.2}  # V.7 (a), tS 0.25-3 s
# Phase 16, "The ride": time s -> (standing, on the face, ahead of the crest p50 m, ground speed p50 m/s).
RIDE = {
    15: {1: (14, 14, 3.7, 9.4), 2: (14, 12, 5.8, 10.5), 3: (14, 5, 7.5, 10.0), 4: (14, 5, 7.4, 8.9), 6: (14, 14, 4.5, 8.1), 8: (11, 11, 3.2, 8.5)},
    20: {1: (15, 15, 3.5, 9.1), 2: (15, 15, 4.7, 9.9), 3: (15, 14, 5.9, 9.7), 4: (14, 13, 5.9, 9.5), 6: (12, 12, 3.4, 9.4), 8: (5, 5, 1.8, 9.4)},
    25: {1: (14, 14, 3.4, 8.7), 2: (10, 10, 3.9, 9.3), 3: (10, 10, 3.7, 9.5), 4: (9, 9, 3.7, 9.6), 6: (5, 5, 3.2, 10.1), 8: (2, 2, 1.7, 8.6)},
}
# Phase 8, the face by distance ahead of the crest: band (m) -> slope deg, rise m/s.
BAND = [((0, 2), 7.0, 0.9), ((2, 4), 19.0, 2.23), ((4, 6), 18.2, 2.19), ((6, 9), 9.5, 1.08), ((9, 12), 2.0, 0.18)]
CREST_SPEED = 6.7  # phase 14, "The crest": p50 m/s
# Phase 16 bank20: roll and nose-up against the face, deg; the rail's share 0.77.
B20_ROLL, B20_NOSE = 21.1, 6.1


def interp(points, x):
    pts = sorted(points)
    if x <= pts[0][0]:
        return pts[0][1]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        if x <= x1:
            return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    return pts[-1][1]


def slope_at(x):
    """The face's slope, deg, at x m ahead of the crest: phase 8's bands joined at their middles."""
    mids = [(0.0, 7.0)] + [((lo + hi) / 2, s) for (lo, hi), s, _ in BAND] + [(14.0, 0.0)]
    return interp(mids, x)


def zero_crossing(table):
    (b0, f0), (b1, f1) = [(b, f) for b, f in sorted(table.items())][:2]
    if f0 * f1 > 0:
        (b0, f0), (b1, f1) = sorted(table.items())[1:3]
    return b0 + (0 - f0) * (b1 - b0) / (f1 - f0)


def part1():
    print("## 1. The equilibrium on the band\n")
    print("| quantity | value | how |")
    print("|---|---|---|")
    for name, tab in (("tS 0.25-3 s (V.7)", MAS_ALL), ("tS 1-3 s", MAS["1-3 s"])):
        print(f"| the bank at which M a.s is zero, {name} | {zero_crossing(tab):.1f} deg toward the top of the face | computed: straight line between phase 16's p50s |")
    slope = [(b, (MAS["1-3 s"][b + 5] - MAS["1-3 s"][b]) / 5) for b in (15, 20)]
    for b, s in slope:
        print(f"| the push up the face per degree of bank, {b}-{b + 5} deg | {s:.1f} N per deg ({s / M_PAIR:.3f} m/s2 per deg) | computed from the same p50s |")
    theory = M_PAIR * G * math.cos(math.radians(18.6)) * math.pi / 180
    print(f"| the same if the hull's push is its lift tilted | {theory:.1f} N per deg ({theory / M_PAIR:.3f} m/s2 per deg) | computed: (M g cos 18.6 deg) per radian |")
    for chi in (40.0, 45.0, 52.0):
        c, s = math.cos(math.radians(chi)), math.sin(math.radians(chi))
        up = B20_ROLL * s + B20_NOSE * c
        fwd = B20_ROLL * c - B20_NOSE * s
        print(f"| bank20's roll {B20_ROLL} and nose-up {B20_NOSE} deg, board {chi:.0f} deg off straight down | {up:.1f} deg toward the top of the face, {fwd:.1f} deg forward along the wave | computed: small-angle sum on the board's axes |")
    for v in (8.0, 9.0, 9.5, 10.0, 11.0):
        print(f"| the course that keeps pace with the crest at {v:.1f} m/s | {math.degrees(math.acos(CREST_SPEED / v)):.0f} deg from the wave's travel | computed: acos({CREST_SPEED}/v) |")
    print()
    print("| bank, deg | the water's roll, N m | the weight's lever, m | share of the feet's 0.13 m | lean off the force line, Compress | tall | the ankle spring's stretch |")
    print("|---|---|---|---|---|---|---|")
    for b, m in RIGHTING:
        if m >= 0:
            continue
        lever = -m / W_RIDER
        lc = math.degrees(math.asin(min(1.0, -m / (W_RIDER * H_COMPRESS))))
        lt = math.degrees(math.asin(min(1.0, -m / (W_RIDER * H_TALL))))
        print(f"| {b} | {m} | {lever:.3f} | {lever / FEET_HALF * 100:.0f} % | {lc:.1f} deg | {lt:.1f} deg | {math.degrees(-m / ANKLE_K):.1f} deg |")
    sole = W_RIDER * FEET_HALF
    print(f"\nThe feet can pass {sole:.0f} N m (the rider's {W_RIDER:.0f} N at {FEET_HALF} m). The rest's range is {math.degrees(REST_RANGE):.1f} deg, and the hip takes what is asked past {math.degrees(HIP_SHARE * REST_RANGE):.1f} deg.\n")
    print("| stance | the hip's credit across, m | the bar with the weight 0.098 m toward the wave, at rest | with 0.05 m/s toward the wave |")
    print("|---|---|---|---|")
    for name, h in (("Compress", H_COMPRESS), ("tall", H_TALL)):
        omega = math.sqrt(G / h)
        reach = math.sqrt(2 * SWING_INERTIA * SWING_TORQUE * HIP_RANGE) / (M_RIDER * h * omega)
        rest = 1 - 0.098 / (FEET_HALF + reach)
        moving = 1 - (0.098 + 0.05 / omega) / (FEET_HALF + reach)
        print(f"| {name} | {reach:.2f} | {rest:.2f} | {moving:.2f} |")
    print()


def simulate(bank_of, t0=1.0, x0=3.5, v0=1.3, eps=-2.0, k=0.15, drag=0.0, t_end=8.0, dt=1 / 60, lag=0.0, delay=0.0):
    """x = metres ahead of the crest (+ toward the beach). a = -k (bank - (slope(x) + eps)) - drag v."""
    n_delay = int(round(delay / dt))
    hist = [(x0, v0)] * (n_delay + 1)
    x, v, t = x0, v0, t0
    bank = None
    track, most, least = {}, -1e9, 1e9
    while t <= t_end + 1e-9:
        xs, vs = hist[0]
        want = bank_of(t, xs, vs)
        bank = want if bank is None or lag <= 0 else bank + (want - bank) * (1 - math.exp(-dt / lag))
        most, least = max(most, bank), min(least, bank)
        a = -k * (bank - (slope_at(max(0.0, x)) + eps)) - drag * v
        v += a * dt
        x += v * dt
        hist.append((x, v))
        hist.pop(0)
        t += dt
        for mark in (2, 3, 4, 5, 6, 7, 8):
            if mark not in track and t >= mark:
                track[mark] = x
        if x <= 0.5:
            track["crest"] = t
            break
    return track, most, least


def fit():
    best = None
    for eps10 in range(-50, 11, 5):
        for k100 in range(6, 25, 1):
            for v10 in range(8, 23, 2):
                eps, k, v0 = eps10 / 10, k100 / 100, v10 / 10
                err = 0.0
                for b in (15, 20, 25):
                    tr, _, _ = simulate(lambda t, x, v, b=b: float(b), x0=RIDE[b][1][2], v0=v0, eps=eps, k=k)
                    for mark in (2, 3, 4, 6, 8):
                        got = tr.get(mark, 0.5)
                        err += (got - RIDE[b][mark][2]) ** 2
                if best is None or err < best[0]:
                    best = (err, eps, k, v0)
    return best


def part2(best):
    err, eps, k, v0 = best
    print("## 2. The height on the face, a reduced model fitted to phase 16's medians\n")
    print("One coordinate: metres ahead of the crest. The board is pushed toward the crest by k x (bank - (slope + e)) and has no other force.")
    print(f"Fitted on 15 medians (bank15, bank20 and bank25 at 2, 3, 4, 6 and 8 s): e = {eps:+.1f} deg, k = {k:.2f} m/s2 per deg, speed away from the crest at 1 s = {v0:.1f} m/s; root-mean-square error {math.sqrt(err / 15):.2f} m.\n")
    print("| arm | | 2 s | 3 s | 4 s | 6 s | 8 s |")
    print("|---|---|---|---|---|---|---|")
    for b in (15, 20, 25):
        tr, _, _ = simulate(lambda t, x, v, b=b: float(b), x0=RIDE[b][1][2], v0=v0, eps=eps, k=k)
        meas = " | ".join(f"{RIDE[b][m][2]:.1f}" for m in (2, 3, 4, 6, 8))
        mod = " | ".join((f"{tr[m]:.1f}" if m in tr else "crest") for m in (2, 3, 4, 6, 8))
        print(f"| bank{b} | measured p50 | {meas} |")
        print(f"| | model | {mod} |")
    print("\nThe medians are of the riders still standing, so late values lean on few rides (bank25: 5 and 2 riders at 6 and 8 s).\n")
    print("| metres ahead of the crest | the face's slope, deg | the bank that holds the height there, deg |")
    print("|---|---|---|")
    for x in (1, 2, 3, 4, 5, 6, 7, 8, 9):
        print(f"| {x} | {slope_at(x):.1f} | {slope_at(x) + eps:.1f} |")
    print()


def part3(best):
    _, eps, k, v0 = best
    print("## 3. The bank following the height (the stick's height steer), same model\n")
    print("The bank asked = the holding bank (the face's slope under the board + e) + kp x (metres below the height asked) + kd x (speed away from the crest).")
    print("It is kept within 8 deg under and 10 deg over the holding bank, and never under 0 or over 25 deg.")
    print("The rider senses the height 0.1 s late and his bank follows the ask with a 0.35 s lag (phase 8: the body's lean follows about 0.35 s behind).\n")
    print("| case | kp, deg/m | kd, deg per m/s | 2 s | 3 s | 4 s | 5 s | 6 s | 7 s | 8 s | lowest / highest bank, deg | reaches the crest |")
    print("|---|---|---|---|---|---|---|---|---|---|---|---|")

    def loop(kp, kd, target, eps_err=0.0):
        def f(t, x, v):
            aim = target(t) if callable(target) else target
            hold = slope_at(max(0.0, x)) + eps + eps_err
            return max(max(0.0, hold - 8.0), min(min(25.0, hold + 10.0), hold + kp * (x - aim) + kd * v))
        return f

    def row(name, kp, kd, target, eps_err=0.0, kk=None, x0=3.5, vv=None, t0=1.0):
        tr, most, least = simulate(loop(kp, kd, target, eps_err), t0=t0, x0=x0, v0=v0 if vv is None else vv, eps=eps, k=k if kk is None else kk, lag=0.35, delay=0.1)
        cells = " | ".join((f"{tr[m]:.1f}" if m in tr else "-") for m in (2, 3, 4, 5, 6, 7, 8))
        print(f"| {name} | {kp} | {kd} | {cells} | {least:.0f} / {most:.0f} | {'at %.1f s' % tr['crest'] if 'crest' in tr else 'no'} |")

    row("height asked 4 m, gentle", 2, 6, 4.0)
    row("height asked 4 m, firm", 4, 9, 4.0)
    row("firm, the rider's level off by +2 deg", 4, 9, 4.0, eps_err=2.0)
    row("firm, the rider's level off by -2 deg", 4, 9, 4.0, eps_err=-2.0)
    row("firm, the push 30 % weaker than fitted", 4, 9, 4.0, kk=k * 0.7)
    row("firm, the push 30 % stronger", 4, 9, 4.0, kk=k * 1.3)
    row("firm, the stick asks 3 m from 3 s and 5 m from 5.5 s", 4, 9, lambda t: 4.0 if t < 3 else (3.0 if t < 5.5 else 5.0))
    row("firm, joined low: 8 m ahead at 2.2 s, still dropping at 2 m/s", 4, 9, 4.0, x0=8.0, vv=2.0, t0=2.2)
    row("no height steer, bank = the holding bank only", 0, 0, 4.0)
    print("\nRead: in this model the bank that follows the height keeps the board on the band in every case tried, where the fixed 20 deg of part 2 runs to the crest. The holding bank alone, with no steer, drifts: the height is neutral. It is a model of one coordinate fitted on medians, so gate A of phase 2 measures it with the test hands before anything is built.")


if __name__ == "__main__":
    print("# 3.9t phase 1: the design's arithmetic (`tools/line_numbers.py`)\n")
    print("Inputs: saved rows printed in `claude/held-line` 31718979 `docs/research/stability/held-line/README.md` (phases 8, 14 and 16) and the game's constants at 7ab2d09a. No game was run.\n")
    part1()
    best = fit()
    part2(best)
    part3(best)
