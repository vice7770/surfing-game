# 3.8l: why the board rides nose-up (the board's pitch ledger)

*The builder (Claude Opus 5.5), surfer track, 2026-12-02. Branch `claude/pitch-ledger` from `claude/dry-legs`
`09213553`. Brief: `BRIEF.md`. Registration: `REGISTRATION.md` (19:39–19:40 UTC, before any Canyon row). A measurement
round: nothing changes in the game by default, nothing is served.*

> **Status (21:10 UTC):** done; measured only. The game's board is not nose-higher than a real one upright at 6–13 m/s:
> its feet load the stance middle and the hull's law at that load puts the trim inside the physical band. It runs 1–2°
> above the band when rolled hard and loaded after a turn (the game's geometric wetting of a rolled bottom) and 1–2.5°
> above below about 5 m/s (the buoyancy's slab cap under the deck). Nothing changes in the game by default.
> **Reviewed** by the coordinator (§15): reproduced with its own readers; the answer accepted.

## 1. The question

What sets the board's pitch while it planes, and which term makes it run nose-higher than a Savitsky plate or a CFD
surfboard at the same load and speed? Is that term physical?

**The premise changed before any row.** The brief's "1.3–1.8× nose-higher than Savitsky" and "the load 0.2–0.37 m from
the tail" came from the water-physics advisor's 3.8h answer. At about 19:40 UTC the advisor withdrew both
(`38l/advisor/answer.md` §0): it had compared the game's attack from the board's axis with a flat plate as wide as the
board's widest point (0.464 m). The tail rocker (the rear 0.6 m of the bottom runs 3–4° flatter than the axis: +1.2–1.9°
of trim) and the narrow wetted tail (about 0.36 m: +1.4–2.3°) put the game's law at the top of the physical band. The
round's first question therefore became: **is the game's trim above the real band at all, and where?** (My own Savitsky
check at 0.35 m before its answer gave the same: 4.7° against 3.3° at 10 m/s; `REGISTRATION.md` §0.)

## 2. The instrument

The roll ledger's sibling about the board's lateral axis, in three parts. Off by default; the default game pays a flag
check at each booking site (one per hull patch in the patch loop); with it on the ride is the same to the bit (§7).

- **The board-alone moments** (`BoardBody.pitch`, commit `6ce4b66b`): N·m, the step's mean, about the board's own lateral
  axis through its centre of mass (the world vector −board x), **positive lifting the nose**. The water's entries are
  booked at the roll ledger's own sites and with its split (explicit totals at assembly, the implicit pressure, radiation
  and added mass in the settle loop, the foils' implicit halves, ruling 3's wall push, the bed outside the solve):
  buoyancy, pressure, suction, friction, fins, rails, froth, added mass, radiation, bed, gyro; `total` is the board's own
  I·Δω/dt. `rider` is the residual. **`feet` is measured**: `−arm × J` of the rider's contact impulse after the solve
  (`AttachedRider.finish`), the push along the line of force through the body's centre of mass, which meets the deck at
  the feet's centre of pressure. `hip` is the pitch hip's couple; `couples = rider − feet − hip` is the rest (swing,
  twist, hand and yaw coupling about this axis, and the solved-apart substeps).
- **The centres** (`BoardBody.pitchCentres`), m from the tail (the board is 1.778 m; the feet at 0.30 and 0.93 m, the
  stance middle 0.615 m), load-weighted over the step: the hull pressure's normal load and centre (explicit + implicit),
  the buoyancy's, the feet's normal load and centre of pressure (`Nz`) and shear, the body's centre of mass along the
  deck's normal (`Cz`) and its weight line along the effective gravity (`Gz`: g less the body's acceleration, the
  advisor's datum, `−(J/h + water)/m` from the centre of mass to the deck), the stance point (`Sz`), the wetted area,
  the strip wetted length and span, the pressure-weighted local attack of the wetted bottom (`at`).
- **The pair view** (`bankLedger.pitch`): the same partition of the solve's right-hand side `b` that the bank ledger
  makes, read about the board's lateral axis: each source's moment on the pair's rows (N·m) and the board's pitch
  acceleration per source through `A⁻¹` (rad/s²), exact. Rows 3–5 are the pair's angular momentum, so the rider's weight
  enters as its own moment about the board's centre of mass (`gravity`, the body's weight line), its motion over the carry
  as `carry`, the pitch ankle and hip as `pitch`; the feet's push is internal and has no entry.
- **Datums** (registered): the attack is the advisor's (the velocity through the water against the board's axis plane,
  + with the bottom meeting the flow; the chord 2.9° steeper); the pitch is the board's axis to the local surface.
- **The probe:** `pitch-probe.ts`, 3.8j's `dry-probe.ts` with a read-only `p` row after each `b` row. **The glide
  bench:** `glide.ts` (§4.1). **The game law:** the advisor's 2D steady copy of the hull law,
  `38l/advisor/game_hull_2d.py`, solved at the measured load point, load and speed.

## 3. The closure

*Measured.*
- **The pair view's attribution closes** at machine precision: the per-source pitch accelerations sum to the solve's own
  answer within 7.8 × 10⁻¹⁵ (b1), 1.3 × 10⁻¹⁴ (b2), 1.7 × 10⁻¹⁴ (m8) and 4.9 × 10⁻¹⁷ rad/s (the glide), the max over
  every substep of every frame; the partition of the right-hand side within 3.6 × 10⁻¹⁵ N·m·s. The unit test asserts
  both under 10⁻⁹ (`pitchLedger.test.ts`).
- **The board-alone view closes** through the measured feet: `couples = rider − feet − hip` has a median |·| of
  0.00–0.02 N·m against the feet's 142–145 N·m (b1, b2, m8 braced), a 99th percentile of 4.7–9.1 N·m and a maximum of 33–54 N·m. Split: on frames whose solve stayed
  coupled the 99th percentile is 1.3–6.0 N·m and the maximum 5–32 N·m (the swing's, the twist's and the hand's moments
  about this axis in the turns); the largest values are on frames with solved-apart substeps (1,275 of 35,367 frames on
  b1, 1,928 of 34,613 on b2, 225 of 3,073 on m8; max 33–54 N·m), where the board took the contact apart. On the glide the couples read 0.0. The board's own `total` (I·Δω/dt) is
  within ±0.3 N·m of zero on every steady glide row: the moments listed balance.

## 4. The benches

### 4.1 The glide

*Measured. `glide.ts` version 2 (`38l/bin/glide2.mjs`, built from `87950578` + the loop's retune, run 19:44–19:45 UTC);
reader `tools/glide_read.py`, output `out/glide-v2.out`. His address with the braced legs, and the same with
`&deckHollow=dry`. Each ride: placed standing at the target speed + 1 m/s on flat still water, the stance held from
0.2 s, no stick, no trim; the water a planar face that tilts in over 1.5 s and whose angle is then a slow loop on the
speed (v̄ over 1 s, K_P 2.5°/(m/s), K_I 0.5°/(m/s·s), at most 1°/s), re-pivoted under the board. Read: every frame of
5–10 s within 0.3 m/s of the target (n of 300 in the table). The face's angle (10–13°) puts the hull's normal load at
720–770 N, W cos θ. Attack: the advisor's datum (axis); the chord is 2.9° steeper. The game law: the advisor's
`game_hull_2d.py` at the measured load point (the feet's centre `Nz`), load (L + B) and speed, upright, flat water.*

**Version 1 is not used.** Its loop (v̄ over 0.25 s, 4°/(m/s), 1°/(m/s·s), 2°/s) chattered in a 1.5 Hz limit cycle with
the board's own pitch (the attack swinging 6.2–8.9° at 8 m/s, the face bang-bang at its rate limit); its rows held
where the loop sat still agree with version 2's (`out/glide-v1.out`). A still face cannot hold 4–8 m/s at all: there the
hull's drag falls as the speed rises, and the speed ran away from the target within 3 s in the development runs
(`REGISTRATION.md` §0).

**Braced, Compress** (tall and crouch are within 0.05° of it wherever they held; `dry` within 0.6°):

| target | n | v (m/s) | hull load L + B (N) | axis attack (sd) | local attack `at` | feet `Nz` | weight line `Gz` / `Cz` | hull centre `Lz` | wetted (m) / mean beam | tail draft | game law at `Nz` | gap |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 10 | 300 | 9.99 | 737 | 5.63° (0.02) | 4.77° | 0.616 | 0.605 / 0.559 | 0.657 | 0.89 / 0.318 | 4.3 cm | 5.8° | −0.2° |
| 9 | 300 | 9.10 | 739 | 6.31° (0.01) | 5.45° | 0.615 | 0.606 / 0.568 | 0.657 | 0.89 / 0.326 | 5.4 cm | 6.5° | −0.2° |
| 8 | 300 | 7.96 | 739 | 7.51° (0.05) | 6.67° | 0.615 | 0.607 / 0.578 | 0.659 | 0.89 / 0.338 | 7.3 cm | 7.7° | −0.2° |
| 7 | 300 | 6.94 | 740 | 9.20° (0.18) | 8.35° | 0.615 | 0.608 / 0.590 | 0.658 | 0.89 / 0.349 | 9.9 cm | 9.5° | −0.3° |
| 6.5 | 300 | 6.41 | 739 | 10.42° (0.24) | 9.57° | 0.614 | 0.608 / 0.596 | 0.656 | 0.89 / 0.354 | 11.8 cm | 10.7° | −0.3° |
| 6 | 136 | 5.86 | 771 | 11.68° (1.22) | 11.14° | 0.608 | 0.603 / 0.596 | 0.657 | 0.91 / 0.362 | 15.9 cm | 13.3° | −1.6° |
| 5.5 | 152 | 5.46 | 740 | 13.26° (1.55) | 12.53° | 0.616 | 0.610 / 0.611 | 0.659 | 0.91 / 0.359 | 17.3 cm | 14.1° | −0.8° |
| 5 | 136 | 4.99 | 734 | 15.17° (0.78) | 14.35° | 0.618 | 0.614 / 0.624 | 0.655 | 0.92 / 0.360 | 21.9 cm | 16.5° | −1.3° |
| 4.5 | 58 | 4.53 | 723 | 17.90° (0.96) | 17.17° | 0.615 | 0.621 / 0.633 | 0.652 | 0.97 / 0.344 | 26.4 cm | 19.9° | −2.0° |

Readings (each is a measurement on this bench; the inferences are marked):
- **The load point is the stance middle.** The feet's centre sits at 0.608–0.618 m in every stance and arm down to
  5 m/s (tall drifts to 0.62–0.65 m at 4–4.5 m/s). The weight line along the effective gravity (`Gz`) is 0.005–0.01 m
  behind it (the body's water); along the deck's normal (`Cz`) the centre of mass sits 0.04–0.08 m behind at speed (the
  board is nose-down to the horizontal on the face) and reaches the feet at 5.5 m/s.
- **The hull's centre** sits 0.04 m ahead of the feet (0.655–0.66 m), 0.74 of the 0.89 m wetted length; the wetted
  length is two stations' quantum from 0.89 to 1.04 m (the advisor's §3).
- **The moments that set the level** (board-alone, N·m, nose up; `out/glide-v2.out`): the feet's push **+152 to +160**,
  the pressure **−103 to −120**, the buoyancy **−30 to −43** (its share grows as the speed falls and the tail sinks); the
  friction −1 to −3, the fins −0.3 to −1.6, the added mass and radiation under 7, the gyro 0, the hip 0, the couples 0.
  In the pair view the rider's weight (`gravity`, +151 to +178) stands against the pressure and the buoyancy. **The level
  is the feet's push at the stance middle against the hull's lift and buoyancy; nothing else is above 3 N·m.**
- **Against the game law:** the bench sits within 0.3° of the advisor's game law at the measured load point from 6.5 to
  10 m/s, and 0.8–2.0° *under* it at 4.5–6 m/s (where the board pitches ±0.8–1.6° and the law's steady copy has no added
  mass). The reading rule's "more than 1.5° above" is met nowhere. **So the game's hull law, at the stance middle, is what
  sets the trim; the bench adds nothing on top of it.**
- **Against the band** (the advisor's, registered): at 9 m/s 6.3° against 5–7.5°, **inside**; at 6 m/s 11.7° (dry 12.0°)
  against 9–12°, **at its top**. Below 6 m/s the advisor gave no band; Savitsky at the wetted beam (0.36 m) plus the
  rocker's 1.2–1.9° gives about 11–12.5° at 5 m/s and 12–13° at 4.5 m/s, against the game's 15.2° and 17.9°: **2–5°
  above** [I: Savitsky is a plate valid to 15° and C_V ≥ 0.6, the rocker offset and the narrow-beam substitution are the
  advisor's]. There the tail drafts 17–26 cm under a slab 3–5 cm thick: the buoyancy cap's regime (the advisor's §3:
  12.0° → 9.1° at 6 m/s with the full column).
- **Stance and arm:** tall, Compress and crouch read the same within 0.05° at 8–10 m/s, because the feet's centre is the
  same; `dry` is within 0.6° of braced at every speed both held.
- **What the bench could not hold:** crouch below 8 m/s braced and below 9 m/s with `dry` except 6–6.5 m/s (falls in the
  first seconds as the face tilts in, a bench start, not read further); every stance at 4 m/s except tall `dry`.

### 4.2 Canyon Big, the 1 s and 2 s turns

*Measured. `pitch-probe.ts` bundled from `87950578` (19:40 UTC), run 19:41–20:08 UTC, one process per seed with four
variants: `b2/braced` and `b2/dry` (the stick ±1 from tS 1.0 for 2 s, hold 6, REL = 3.0), `b1/braced` and `b1/dry` (1 s,
hold 5, REL = 2.0). His address with the braced legs, `dry` adds `&deckHollow=dry`. Canyon Big (Hs 2.4 m, Tp 14 s),
organic seeds 1–3, `PERIODS=12`, ten scripts (none, Compress, crouch × left, right, straight; the twin). Reader
`tools/phases.py` (`out/phases-big.out`) and `tools/byroll.py` (`out/byroll-base.out`). Medians over standing frames,
frames within 0.25 s of a fall left out; vS the `o` row's speed through the water along the heading; the attack the
advisor's (axis); the game law upright at the phase's medians of speed, the feet's centre and the hull's normal load.*

**By phase, braced** (b1 / b2; the straight phase is the same rides in both):

| phase | n | vS | roll | attack | N/W | feet `Nz` | `Gz` / `Cz` | hull `Lz` | wetted | game law at `Nz` | gap |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| straight, tS 0.5–1.0 | 4,809 | 6.36 | 1.4° | 9.13° | 0.69 | 0.590 | 0.581 / 0.558 | 0.657 | 0.89 | 8.1° | +1.0° |
| turn, 1 s | 5,395 | 8.96 | 7.5° | 5.50° | 0.94 | 0.651 | 0.642 / 0.602 | 0.700 | 1.08 | 5.8° | −0.3° |
| turn, 2 s | 8,811 | 9.01 | 11.8° | 6.31° | 1.02 | 0.667 | 0.658 / 0.618 | 0.703 | 1.19 | 5.7° | +0.6° |
| REL → +0.5, 1 s | 2,069 | 9.51 | 19.0° | 6.85° | 1.21 | 0.687 | 0.679 / 0.633 | 0.713 | 1.19 | 5.9° | +1.0° |
| REL → +0.5, 2 s | 1,021 | 7.75 | 26.9° | 10.11° | 1.25 | 0.657 | 0.656 / 0.620 | 0.691 | 1.19 | 8.7° | **+1.4°** |
| REL + 0.5 → + 1.5, 1 s | 3,517 | 8.37 | 3.9° | 6.22° | 0.99 | 0.666 | 0.657 / 0.616 | 0.711 | 1.04 | 6.1° | +0.1° |
| REL + 0.5 → + 1.5, 2 s | 1,355 | 6.29 | 8.1° | 9.03° | 0.98 | 0.652 | 0.651 / 0.616 | 0.691 | 1.04 | 9.7° | −0.7° |
| below 4 m/s, 1 s | 2,467 | 2.36 | 11.0° | 21.6° | 0.86 | 0.589 | 0.623 / 0.620 | 0.628 | 1.19 | — | — |
| below 4 m/s, 2 s | 2,920 | 2.45 | 10.4° | 24.2° | 0.83 | 0.577 | 0.616 / 0.631 | 0.621 | 1.04 | — | — |

**By speed** (steered rides, t ≥ 1 s; b1 / b2 braced): the attack 4.9 / 5.2° at 9–13 m/s, 5.8 / 6.4° at 8–9, 7.2 / 8.0°
at 7–8, 9.0 / 9.3° at 6–7, 12.7 / 12.8° at 5–6, 16.2 / 16.0° at 4–5; the feet's centre 0.61–0.69 m throughout, never
behind the stance middle by more than 0.01 m while planing. The gap to the upright law −1.1 to +0.5° at every speed but
b2's 5–6 m/s (+1.95°, roll 8°, the feet at 0.68 m) and the slow end 4–5 m/s (−1.9 to −2.9°: the game under its own steady
law, as on the glide).

**By roll** (steered, 6–10 m/s): the gap to the upright law grows with the roll, −1.0° at 0–5°, 0.0° at 5–15°,
+0.8–0.9° at 15–25°, +0.5–1.3° at 25–35°, **+1.1–1.7° at 35–60° (dry +2.4°)**, while the wetted area falls from 0.30–0.32
to 0.24 m² even as the strip wetted length grows from 0.89 to 1.33 m. This is the advisor's rolled under-wetting: the
game wets a rolled bottom only where it lies under the undisturbed surface, with no spray root climbing the high side.

**`dry` against braced:** within 0.35° in every planing phase of both turns (REL → +0.5 on the 2 s turn: 10.10° against
10.11° at 0.5 m/s more speed), except REL + 0.5 → + 1.5 on the 2 s turn (8.1° against 9.0°, at 0.6 m/s more speed: the
speed's own trim) and the most rolled bin (+0.7° more gap at 35–60°); below 4 m/s ±1.7°; the feet's centre within
0.02 m. The dry legs change the speed, not the pitch balance.

**The moments** (board-alone, N·m, both arms): the feet's push +119 to +160, the pressure −73 to −125, the buoyancy −20
to −36; the
added mass −53 in the straight phase (the board still settling after the stand: the gap's +1.0° there is that transient)
and −22 to +10 elsewhere; the fins −0.8 to −1.5, the friction −0.9 to −2.9, the couples and the hip 0 to −0.2. In the
pair view the rider's weight (+94 to +241) and the explicit pressure stand against each other; the closure is at most
1.3 × 10⁻¹⁴ rad/s. **Solved apart:** 16,750 substeps on b1 braced and 23,578 on b2 braced (over about 35,000 standing frames
each); there the pair attribution does not describe the solve, the board-alone view does.

**Controls on these rows:** the f, o, w and b rows equal 3.8j's row for row in all four variants (141,556, 143,664,
138,578 and 142,766 rows) and 3.8h's `b1` and `bl` (141,556 and 138,578; `out/samerows-big.out`).

### 4.3 Canyon Medium, his way held to 8 s

*Measured. The same probe and bundle, run 19:41–19:57 UTC; `m8/braced` and `m8/dry` (his way: Compress from the stand,
the trim at +1 from the stand released once the speed allows, the steer ±1 from tS 1.0 for 1 s, held to 8 s; REL =
2.0), Canyon B Medium (Hs 1.4 m, Tp 11 s), seeds 1–3. `out/phases-m8.out`.*

| phase (braced) | n | vS | attack | N/W | feet `Nz` | `Cz` | hull `Lz` | game law at `Nz` | gap |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| straight | 328 | 6.04 | 9.88° | 0.74 | 0.618 | 0.584 | 0.702 | 8.5° | +1.4° |
| turn | 600 | 6.67 | 8.93° | 1.01 | 0.680 | 0.635 | 0.713 | 8.7° | +0.2° |
| REL → +0.5 | 276 | 6.76 | 8.56° | 1.07 | 0.663 | 0.630 | 0.707 | 9.4° | −0.8° |
| REL + 0.5 → + 1.5 | 520 | 6.21 | 10.02° | 0.98 | 0.624 | 0.615 | 0.668 | 10.8° | −0.8° |
| below 4 m/s | 637 | 2.50 | 26.6° | 0.79 | 0.562 | 0.666 | 0.613 | — | — |

- His way the feet's centre sits forward through the turn (0.68 m: the trim input) and comes back to the middle as the
  board slows (0.61–0.62 m at 4–6 m/s). The trim is the game law's at that load within 1° after the stand's transient.
- By speed: 6.0° at 8–9 m/s, 7.0° at 7–8, 9.1° at 6–7, 12.6° at 5–6, 17.1° at 4–5, 22.8° at 3–4; the gap −0.4 to
  −2.5° (under the law).
- `dry`: the same within 0.6° by phase; 0.5 m/s faster after the release.
- **Controls:** the f, o, w and b rows equal 3.8j's `m8` row for row, braced 12,305 of 12,305 and `dry` 12,801 of 12,801
  (`out/samerows-m8.out`).

## 5. Which term sets the level, and is it physical

**Measured:**
- **The board's pitch is set by two moments:** the feet's push (+119 to +160 N·m about the board's centre of mass)
  against the hull's lift, the pressure (−73 to −125) and the buoyancy (−20 to −43). Every other term is under 3 N·m on
  the straight (fins, friction, gyro, the hip, the couples) and the added mass only while the board settles or pitches.
- **The load point is the stance middle or ahead of it,** never the rear foot: 0.608–0.618 m on every glide, 0.59 m just
  after the stand, 0.61–0.69 m through and after the turns, 0.68 m his way with the trim. The rider's pitch reference
  follows his own felt push, so the line of force runs through the stance point by construction.
- **At that load the trim is the game's hull law's:** within 0.3° on the glide at 6.5–10 m/s, within about ±1° on the
  Canyon upright, and under it (0.8–2.9°) at 4.5–6 m/s.

**Against the band** (the advisor's, from Savitsky at the wetted beam with the rocker counted, and D'Ambrosio 2020's
CFD; [Mo, S, I]):
- **Upright, 6–13 m/s: inside it.** 6.3° at 9 m/s against 5–7.5°; 11.7–12.0° at 6 m/s against 9–12° (its top). The
  brief's "1.3–1.8× nose-higher than Savitsky at every speed" does not hold: it was the comparison with a 0.464 m flat
  plate (withdrawn, §1).
- **Above it in two places:**
  1. **Rolled and loaded** (b2's release, roll 27°, N/W 1.25): the gap to the upright law grows with the roll, to
     +1.1–1.7° at 35–60° (dry +2.4°), with the wetted area falling as the roll rises. **The term is the rolled bottom's
     wetting**: the game wets only what lies under the undisturbed surface; a real rolled plate's spray root climbs the
     high side (TN 4187's rolled plate = a wedge [L, via `sources.md`]; the advisor's §3). That is a model limit, not
     physics [I].
  2. **Below about 5.5 m/s:** 15.2° at 5 m/s and 17.9° at 4.5 m/s on the glide, about 2–5° over Savitsky at the wetted
     beam plus the rocker [I], with the tail 17–26 cm under a slab 3–5 cm thick. **The term is the buoyancy cap**: the
     slab under a dry deck has no water column (the advisor's §3). Whether a real deck stays dry there is the open part
     [I]; with the deck wet over the tail the cap is right.

**The what-ifs** (§6): with the column under a ventilated deck (W1s) the slow-end trim drops by 1–2.5° below 5 m/s and
the 2 s turn keeps 0.25 m/s more after the release, but turns 1.3–2.6° less in the deep stances and falls more in tall and
crouch. The rolled spray root (W2) moves the rolled gap by 0–0.7° only, and changes the turn by +5 to +20°: not shown to be
the trim's term, but a large lever on the turn.

**Is the term physical?** The hull law, the load point and the moments that set the level upright are physical and inside
the band [measured against the advisor's band; the band itself is Savitsky + rocker + D'Ambrosio's CFD, Mo/S/I]. The two
places above the band are model limits, not physics: the geometric wetting of a rolled bottom [I, TN 4187 via the
advisor] and the slab's cap under a deck that may be dry [I: whether the deck is dry there is the open part; 3.8j's tail
air path says dry above Fr_T 2.5, i.e. the tail draft under about 0.16 V²/g].

## 6. The what-ifs

*Registered before their rows (`REGISTRATION.md` §5, 20:12 UTC; amendment W1s 20:40 UTC). Bundles from `5647819c`
(W1, W2) and `a1d3a9a8` (W1s); run 20:14–21:02 UTC; his address with the braced legs, Canyon Big seeds 1–3, b1 and b2
as variants of one process per knob and seed; the glide with each knob. Readers `tools/whatif.py` (paired by seed,
script and wave against this round's braced rows; vS from the `o` rows; H the heading change toward the steer from tS 1.0;
balance falls within the hold, every script), `tools/phases.py`, `tools/byroll.py`, `tools/glide_read.py`. Outputs
`out/whatif-*.out`, `out/whatif-glide.out`. Measure only: no rule 9 verdict, no full report.*

**A caution that applies to W1 and W2 as registered:** each knob acted in every phase, the paddling and the take-off
included, so the arm's rides do not start as the base's do. W1 stood on 243 rides against the base's 162 (153 of them
the same waves), W2 on 153 (all base waves, 9 fewer). Their Canyon speed, turn and fall comparisons pair rides whose
take-offs differed and are read as indications only. The glide is clean (the rider stands from the first frame). W1s
(the column only while he stands) is the clean Canyon arm for the buoyancy.

**W1 / W1s, the column under a ventilated deck (`buoyColumn` 0.55).**
- *Glide (W1 = W1s there), Compress, against braced at matched speed:* 9–10 m/s within 0.05°; 8 m/s −0.1°; 7 m/s −0.7°;
  6.1 m/s 10.0° against about 11.2° (−1.2°); 5.3 m/s 12.0° against about 13.9° (−1.9°); 4.85 m/s 13.4° against about
  16.0° (−2.6°); 4.3 m/s 15.5°. The feet's centre unchanged (0.614–0.615 m); the hull's centre moves forward
  (0.66 → 0.68–0.73 m) and the wetted length to 1.04 m; the slow end's pitch swing (sd 0.8–1.5°) is gone (0.04–0.15°), and
  the bench held every speed down to 4.3 m/s.
- *Canyon, W1 (confounded):* by speed the trim is lower by 1.5–2.0° at 5–6 m/s and 1.4–2.4° at 4–5 m/s, 0.2–0.65° at
  6–7 m/s, unchanged above 9 m/s; the load point 0.59–0.63 m.
- *Canyon, W1s (clean: the same 162 rides stood on both turns, on the same waves at the same stand times):*
  - **The trim, by speed** (b2 / b1, against braced): 5–6 m/s 12.1 / 12.0° against 12.8 / 12.7° (−0.7°); 4–5 m/s 14.9 /
    15.0° against 16.0 / 16.2° (−1.1 / −1.2°); below 4 m/s (the phase) 20.3 / 19.9° against 24.2 / 21.6° (−3.9 / −1.7°);
    6–7 m/s −0.2 / −0.3°; above 7 m/s within 0.3°. REL → +0.5 on the 2 s turn 9.6° against 10.1° (roll 27°). The feet's
    centre unchanged (within 0.02 m by phase); the buoyancy's moment below 4 m/s rises from −36 to −90..−96 N·m and the
    pressure's falls from −92..−96 to −53..−56.
  - **The speed kept** (paired medians): the 2 s turn **+0.25 m/s at REL + 0.5** (33 pairs, 29 higher) and **+0.26 m/s at
    REL + 1.5** (18 pairs, 16 higher); the 1 s turn +0.02 and +0.04 m/s (61 of 67 and 44 of 54 higher); the straight rides
    +0.01 m/s (31 of 38 higher).
  - **The turn:** H by 3.0 on the 2 s turn −1.3° Compress (15 pairs, 2 higher), −2.6° crouch (1 higher), −0.7° tall;
    by 2.5 on the 1 s turn −0.2°, −0.6°, −0.2°.
  - **The falls** (balance, within the hold, every script; arm / base): 2 s turn tall 39 / 34, Compress 37 / 41, crouch
    40 / 33; 1 s turn 29 / 24, 27 / 28, 24 / 19.
- **Reading (the registered rule):** on the glide the trim below 5.5 m/s drops by 1.9–2.6° with the load
  point unchanged: **met**. On the Canyon (W1s) it drops by 1.1–1.2° at 4–5 m/s (short of 1.5°), 0.7° at 5–6 m/s, and
  1.7–3.9° below 4 m/s (met there). **So the buoyancy cap is a term of the nose-up running at the slow end, about 1–2.5° of
  it below 5 m/s and under 1° above.** Against my predictions: the speed kept beat them on the 2 s turn (+0.25 m/s at
  REL + 0.5 against +0.05–0.15), met them at REL + 1.5; but the turn (−1.3 and −2.6° in the deep stances against ±0.5°)
  and the falls (+5 tall, +7 crouch, −4 Compress on the 2 s turn against ±2) missed: with more support at the tail the
  slow board turns less and the tall and crouch rides fall more. **A trade, not a free gain** (his objective: stability and
  agility).

**W2, the rolled bottom's spray root (`rollWet` 1 − 2/π).**
- *Glide:* identical to braced to 0.01° (upright the lift is zero, as registered).
- *Canyon (take-offs differ):* the gap to the upright law at 35–60° of roll +1.40° on b2 (braced +1.72°) and +0.45° on b1
  (braced +1.11°); at 25–35° +1.32° and +1.07° (braced +1.34° and +0.46°). The wetted area at 35–60° 0.246–0.274 m²
  (braced 0.243). **The turn changes far more than the trim:** H by 3.0 +20.2° (Compress, 16 pairs, 13 higher), +14.9°
  (crouch), +8.7° (tall) on the 2 s turn; +5 to +8° by 2.5 on the 1 s turn. The speed kept: 2 s turn vS at REL + 0.5
  −1.0 m/s (13 pairs, none higher; it turned further), REL + 1.5 −1.0 (4 pairs); 1 s turn −0.03 and −0.18 m/s (64 and 42
  pairs). Straight rides +0.12 m/s. Balance falls: b2 tall 34 / 34, Compress 44 / 41, crouch 40 / 33; b1 26 / 24, 34 / 28,
  30 / 19 (arm / base; 153 against 162 rides).
- **Reading (the registered rule):** the gap fell by 0.0–0.7°, between the rule's "not" (< 0.3°) and "the term"
  (≥ 1°) and inside the rides' noise for a knob whose take-offs differ. **Not shown to be the term.** What W2 does show
  is that the rolled wetting is a strong lever on the turn (a real spray root wets more of the high side and the rail
  carries more), which is a question about the turn, not the trim [I].

## 7. The controls

| control | result |
| --- | --- |
| C1. The ledger on and off: the ride the same to the bit (unit test, braced and `dry`) | `pitchLedger.test.ts`: digests equal, both arms (`out/vitest-1.out`, `-2`, `-3`) |
| C2. The Canyon byte check (`scripts/m1-cpu-bench.ts`, prelude `?canyonWaves=true`, `--spot canyon --steps 3600`, a fresh state, this branch's bundle from `87950578`) | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: **at the reference** (19:53–19:58 UTC, `out/byte-check.out`) |
| C3. The closure (the pair attribution against the solve) | max 1.7 × 10⁻¹⁴ rad/s over every substep of every bench (§3); the unit test asserts < 10⁻⁹ |
| C4. The probe's rows against the earlier rounds', f, o, w, b, row for row on their fields | b1 braced = 3.8h `b1` and 3.8j: 141,556 of 141,556; b2 braced = 3.8h `bl` and 3.8j: 138,578 of 138,578; b1 `dry` 143,664, b2 `dry` 142,766 of 3.8j's; m8 braced 12,305 and `dry` 12,801 of 3.8j's: **all equal** (`out/samerows-big.out`, `out/samerows-m8.out`) |
| C5. `tsc -b`; the gain lock and the touched suites by path | clean; 9 suites 103 / 103 (`pitchLedger`, `bankLedger`, `rollLedger`, `yawLedgerClosed`, the gain lock `stabilityGains`, `BoardBody`, `hullForces`, `deckHollow`, `RideSession`; `out/vitest-2.out`), and 6 suites 69 / 69 after amendment W1s (`out/vitest-3.out`) |
| C6. The switch-off quick report against the braced baseline (the knobs are in `src`) | on `5647819c`: Exit 0, 0 regressions, 0 improvements, **26 of 26 ride lines identical in every field to `baseline-quick.json`** (20:13–20:37 UTC, `out/quick-off-lines.out`, `out/report-quick-off.md`); on `a1d3a9a8` (after W1s): Exit 0, 0 regressions, 0 improvements, **26 of 26 identical in every field** (20:49–21:10 UTC, `out/quick-off2-lines.out`, `out/report-quick-off2.md`). The later commits change only comments and docs in `src` |

## 8. Prior attempts and what is new

- **The 2026-11-10 drag study** (the old rider, flat water): trim 8° → 15° through a Compress turn, the body 0.19 m behind
  mid-length, the pressure centre 0.14–0.17 m behind; the trim input held full halved the hull's pressure drag. Then the
  body was the old rider's, carried plumb. *New here:* the two-body rider's feet sit at the stance middle on their own (his
  pitch reference follows his felt push, so the line of force runs through the stance point); the level is the hull's law
  at that load; his trim input moves the load forward (his way: 0.68 m through the turn, §4.3), and the advisor's game law gives about −3.4° per 0.1 m forward at 6 m/s and −1.7° at 9 m/s [its model].
- **The board in the water** (ruling 27, 2026-11-12): the hull's drag equalled Savitsky's at 12 m/s, about 1.5× at 7 m/s.
  *New here:* with the wetted beam and the rocker counted that 1.5× is the planform, not a fault (the advisor's §0).
- **3.8h's advisor answer** (`claude/after-turn`, `advisor-drag.md` §2): "1.3–1.8× nose-higher than Savitsky; the load
  0.2–0.37 m from the tail". **Withdrawn by the advisor at 19:40 UTC** (§1): it compared the axis attack with a
  0.464 m flat plate. This round measured the load at 0.59–0.69 m.
- **3.8i's E-trim / "his weight 4 cm ahead of the feet's middle"** (`claude/long-exit` §4.2, the contact's centre of
  pressure `cpZ`): re-read in both datums on this round's b2 braced rows at REL → +0.5: the feet's centre and the weight
  line along the effective gravity at 0.657 and 0.656 m (4 cm ahead of the middle, as 3.8i read), the centre of mass along
  the deck's normal at 0.620 m (at the middle). In neither datum is his weight behind the middle. How the Surfer Moves'
  "the hull's own balance, not his weight" is half right (§11).
- **3.8j's dry legs:** the speed, not the pitch balance (§4.2).
- *What is new:* the board's pitch booked by source with the feet measured, the exact pair attribution, the centres,
  a held-speed glide, and the trim set against the game's own law at the measured load.

## 9. For Vicente

- I measured what tips the board's nose up while it planes, and where his weight presses on it.
- His feet press at the middle of the stance, or a little ahead of it. Never on the back foot.
- At that load the board rides as nose-up as a real board would, at normal riding speeds. The earlier "nose too high"
  came from comparing it with a flat plate wider than the board's tail. The water-physics advisor withdrew it.
- It rides 1–2° too nose-high in two places:
  - right after a hard turn, while the board is still on its rail: the game wets less of a tilted bottom than real
    water would;
  - below about 5 m/s: the game gives the sunk tail less floating support than it might have under a dry deck.
- I tried each fix as a test only, never in the game:
  - More support under the tail: the board runs 1–2.5° flatter below 5 m/s and keeps 0.25 m/s more after a long turn.
    But it turns 1–3° less, and tall and Crouch fall a little more. So it is a trade.
  - More wetting on a tilted bottom: the trim barely moves, but the turns get much sharper (5–20° more). That is a
    question about the turn, not the nose.
- Nothing has changed in the game.

## 10. Predictions against results

| registered | result |
| --- | --- |
| P1. The feet's centre at 0.615 m ± 0.02 on every steady glide, every stance | **Held**: 0.608–0.618 m down to 5 m/s; tall 0.62–0.65 at 4–4.5 m/s |
| P2. `Cz` 0.03–0.08 m behind the feet; `Gz` within 0.01 m of `Nz` | **Held** at speed (`Cz` 0.04–0.08 behind; `Gz` 0.005–0.01 behind); `Cz` reaches the feet at 5.5 m/s and passes them below |
| P3. The hull's centre 0.02–0.06 m ahead of the feet, 0.68–0.76 of the wetted length | **Held**: 0.04 m ahead, 0.74 |
| P4 (the advisor's). Game law at 0.615 m: 12.0° at 6 m/s, 6.6° at 9 m/s; band 9–12° and 5–7.5° | The bench 11.7–12.0° at 5.9–6.1 m/s, 6.3° at 9.1 m/s: **inside the band**, within 0.3° of the law at 6.5–10 m/s |
| P4 (mine). Within 1.0° of the law at 8–10 m/s, 1.5° at 6; tall = Compress ±1°; `dry` = braced ±0.5° | **Held** (0.2°; −1.6° at 5.9 m/s, under the law; tall = Compress within 0.05°; `dry` within 0.6° at 4.5–5 m/s, 0.1° above) — `dry` missed by 0.1° at the slow end |
| P5. Canyon: the feet within ±0.05 m of 0.615; the turn's trim 1–3° over the upright law at 30–45° of roll; the slow end's feet up to 0.10 m aft, the trim 1–3° over the band | Feet 0.59–0.69 m: **missed in direction** (forward through the turns, up to +0.08; never aft); rolled gap +1.1–1.7° at 35–60° (**held**, low end); the slow end over the band by 1–2.5° (held), with the feet at the middle, not aft (missed) |
| P6. The level set by the feet against lift and buoyancy, every other term under 10 N·m; the pair's two largest opposite | **Held** (others under 3 N·m straight; the couples to 32 N·m in turns, §3) |
| P7. A small prize | Held: W1s +0.25 m/s at REL + 0.5 on the 2 s turn, at a cost in the turn and the falls |
| W1 / W1s, W2 predictions | §6 (W1s: speed met or beat, turn and falls missed; W2: the trim's change below the rule's line, the turn far beyond ±1°) |

## 11. The edits How the Surfer Moves needs

*For the coordinator to apply on `claude/ride-everything` (the builder does not edit that branch).*
- **Replace** "His weight: after a long turn it already sits about 4 cm ahead of the middle of his feet. Centring it
  changes nothing. So the board's nose-up running is the hull's own balance, not his weight." **with:** "His weight: his
  feet press at the middle of the stance or up to 8 cm ahead of it, never on the back foot (3.8l). The board's trim is
  the hull's balance against that load, and at normal speeds it is as nose-up as a real board's would be. It runs 1–2°
  higher than real only right after a hard turn, still on the rail (the game wets less of a tilted bottom), and below
  about 5 m/s (the sunk tail's floating support is capped)."
- **The plan card's "Next: why the board rides nose-up, for more speed everywhere"** → done (3.8l): not nose-higher
  than real at speed; the two places above the band and the trade W1s measured.
- **Numbers it may quote:** the trim on a held glide, Compress, braced: 5.6° at 10 m/s, 7.5° at 8, 10.4° at 6.4, 15.2°
  at 5 (axis; the chord 2.9° steeper).
- **A switch it describes:** none ships; the two knobs are probe-only.

## 12. What is his to decide

- Whether a dry, ventilated deck should carry the sunk tail's water column while he stands (W1s's trade: +0.25 m/s
  after a long turn against 1–3° less turn in the deep stances and a few more tall and Crouch falls). It changes the
  default physics; it would be his ride and his call (rule 9), and the advisor's on the physics first.
- Whether the rolled bottom's wetting (W2) is worth a round of its own, as a turn question.
- Nothing here asks for a ride now.

## 13. What is not done

- **The glide below 4.5 m/s** in Compress and every stance at 4 m/s, and crouch below 8 m/s (the bench's start fell); the
  slow end is read on the Canyon instead.
- **W1 and W2 as first registered acted in the paddling too**, so their Canyon comparisons pair rides whose take-offs
  differed; W1s fixes it for W1. W2 was not re-run gated to the standing rider (at most two what-ifs; its trim result is
  small either way, its turn result is the open part).
- **No rule 9 verdict, no full report** (as the brief says); W1s's falls are counted per stance over every script, not
  by the report's cause rule.
- The game law is the advisor's 2D upright steady copy: it counts no roll, no added mass, no wave. The rolled phases'
  gaps are read against it, not against a rolled law.
- The band below 6 m/s is mine from Savitsky at the wetted beam plus the rocker [I]; the advisor gave none there.
- The pitch hip read 0 on every straight frame; its share in the turns was not broken out.

## 14. Where everything is

- **Branch** `claude/pitch-ledger`; this README; `REGISTRATION.md`; `BRIEF.md`.
- **Code:** `src/physics/BoardBody.ts` (`pitch`, `pitchCentres`, `pitchOf`, `alongOf`, `heightOf`, `bookPitchRider`,
  `closePitch`, `liftWetting`), `src/physics/AttachedRider.ts` (the feet's booking in `finish`), `src/physics/bankLedger.ts`
  (the pitch view), `src/physics/hullForces.ts` and `src/physics/wobbleKnobs.ts` (the knobs), `src/physics/pitchLedger.test.ts`.
- **Probes:** `pitch-probe.ts`, `glide.ts`, `explore/` (the development runs), `vitest.probe.config.ts`.
- **Tools:** `tools/queue.py`, `glide_read.py`, `phases.py`, `byroll.py`, `whatif.py`, `samerows.py`, `lines.py`,
  `byte-check.sh`, `report-when-free.sh`; job files `jobs-main.txt`, `jobs-whatif.txt`, `jobs-w1s.txt`.
- **Outputs** (`out/`): `glide-v1.out`, `glide-v2.out`, `glide-rides-*.jsonl`, `phases-big.out`, `phases-m8.out`,
  `byroll-base.out`, `whatif-glide.out`, `whatif-w1.out`, `whatif-w1s.out`, `whatif-w2.out`, `samerows-*.out`,
  `byte-check.out`, `quick-off-lines.out`, `report-quick-off*.md`, `vitest-*.out`, the queue logs.
- **Raw rows** (scratch, `…/scratchpad/38l/`): `runs/{b1,b2,m8}/{braced,dry}/`, `runs/{w1,w2,w1s}/{b1,b2}/`, `glide/`,
  `bin/` (bundles and their `built*.txt`), `rep/`, `rep2/`, `quick-off/`, `quick-off2/`, `byte/`, `logs/`. The advisor's
  folder `38l/advisor/` is its own (`answer.md`, `game_hull_2d.py`).
- **Processes:** at most 8 machine-wide until 20:50 UTC, then at most 7 (the coordinator's cap while he plays): every job
  of mine had started by 20:41, and the second quick report (2 at a time) started at 20:49 with 6 running.

## 15. The coordinator's review

*Claude Opus 5.5, the surfer track's coordinator, 2026-12-02, written from 21:18 UTC. My own readers on the raw rows
(`<scratch>/38l/`), saved with their outputs in `review/`. The advisor's 2D copy of the game's hull law
(`game_hull_2d.py`) and its Savitsky reference are used as they are; I checked that the copy applies the measured load (the
rider's mass is read at each call). I started no game process.*

### 15.1 Reproduced

- **The closure** (`review/r38l.py`, `r38l.out`): the pair attribution against the solve is at most 1.3 × 10⁻¹⁴ rad/s on
  b2 and 7.8 × 10⁻¹⁵ on b1 (the partition 3.6 × 10⁻¹⁵), 2.2–2.9 × 10⁻¹⁵ on the glide, and 0.7–1.4 × 10⁻¹⁴ on the what-ifs.
- **Canyon Big, braced, by phase** (§4.2): the straight 9.13° against the law's 8.10° (+1.03°); b2's REL → +0.5 10.11° at
  roll 26.9° and N/W 1.25 against 8.70° (+1.41°), then −0.67°; b1's +0.95°, then +0.12°. The counts, speeds, rolls and
  centres are §4.2's.
- **The gap by roll** (6–10 m/s, steered): at 0–5° −0.97° (b2) and −1.03° (b1); at 35–60° +1.72° and +1.11°.
- **3.8i's "4 cm ahead"** (b2, REL → +0.5): the feet 0.657 m, the weight line along the effective gravity 0.656 m, the centre
  of mass along the deck's normal 0.620 m.
- **The glide, Compress, braced and `dry`** (§4.1): every attack, load point and law value to the printed digit. The
  moments: the feet +153 to +165 N·m (the 6 m/s row, the bench's least steady, reads +165, outside §4.1's "+152 to +160"),
  the pressure −107 to −120, the buoyancy −31 to −43; everything else under 3 N·m where the speed held steady (the added
  mass and radiation reach −7 at 4.5–6 m/s).
- **The what-ifs, paired with braced** (§6; the heading wrapped to ±180°, which changed no pair):
  - W1s, the 2 s turn: +0.25 m/s at REL + 0.5 (33 pairs; 29 up) and +0.26 at REL + 1.5 (18; 16 up); H by 3.0 −1.31°
    Compress (15; 2 up), −2.55° Crouch (1 up), −0.67° tall; balance falls 39 / 37 / 40 against 34 / 41 / 33. The 1 s turn:
    +0.02 and +0.04 m/s; H by 2.5 −0.25 / −0.59 / −0.16°; falls 29 / 27 / 24 against 24 / 28 / 19.
  - W2, the 2 s turn: H by 3.0 +20.25° Compress (16 pairs; 13 up), +14.94° Crouch, +8.72° tall; vS at REL + 0.5 −1.01 m/s
    (13; none up); falls 34 / 44 / 40 against 34 / 41 / 33. The 1 s turn: H by 2.5 +7.03 / +8.03 / +5.28°; falls 26 / 34 /
    30 against 24 / 28 / 19. 153 rides stood against 162.
- **The controls:** both switch-off quick reports (`5647819c` and `a1d3a9a8`) equal `baseline-quick.json` on all 28 of its
  fields, 26 of 26 (`review/basecmp.out`). The probe's b2 rows equal 3.8j's, f, o, w and b on their common fields: braced
  138,578 and `dry` 142,766 of as many (`review/samerows_spot.out`).

### 15.2 Not re-run by me

- `tsc` and vitest (C5), the byte check (C2), the unit test's on/off digests (C1), b1's and m8's row identity, and the
  ungated W1 arm.

### 15.3 Readings of my own

1. **Under W1s the trim below 4 m/s depends on the rides pooled.** On the steered rides alone it drops 0.9° (b2) and 2.4°
   (b1); §6's phase pools every script and gives 3.9° and 1.7°. The clean measures are the glide (−1.9 to −2.6° below
   5.5 m/s) and the 4–5 m/s bins (−1.1 and −1.2°).
2. **The band below 5 m/s is the builder's inference, and it reproduces.** Savitsky at the wetted beam (0.34–0.36 m) gives
   10.3–11.0° at 4.5–5 m/s with the hull's pressure centre as the load point, and 11.1–11.9° with the load's centre; adding
   the rocker's 1.2–1.9° gives 11.5–13.8°. The game's 15.2° and 17.9° sit 2–6° above that. The game's own steady law there
   is higher still (16.5° and 19.9°), so the slow end's nose-up is in the hull law, in the slab cap's regime, as §5 says.
3. **W2's extra turn comes with falls and lost speed.** On the 1 s turn Compress falls 34 times against 28 and Crouch 30
   against 19. After the 2 s turn the board has turned about 20° further and is 1 m/s slower half a second after the
   release. §9 names only the turn. The take-offs differ, so these are indications.
4. **W2 must be squared with 3.6k and 3.2q.** 3.2q's consult found that the heeled bottom's pressure is the carve.
   3.6k's advisor found the shipped board turning at about 0.82 of a coordinated turn for its rail (1.39 deg/s per degree at
   40° and 7 m/s), "right for its rail". W2 changes how much of that heeled bottom is wet, so it acts on the carve itself.
   Whether its extra turn is grip the game lacks, or more than a real board has, is for the advisor before any build.

### 15.4 Verdict

- **I accept the round's answer.** Upright at 6–13 m/s, the board's trim is the game's hull law at the stance middle, and
  it is inside the physical band. It runs above the band when rolled hard and loaded (+1.1–1.7°, from the rolled bottom's
  geometric wetting) and below about 5 m/s (1–2.5° of it from the slab cap). Nothing in the game changes.
- **The brief's premise** (1.3–1.8× nose-higher; the load 0.2–0.37 m from the tail) was withdrawn before any row.
  `BRIEF.md` now carries a note.
- **Next:** Vicente rode the dry legs at about 21:10 UTC: "The dry legs looks good. but the agility turn still an issue",
  and "the surfer still keeps his back straight instead of leaning inside to cut the wave". W2 is the largest lever on the
  turn any round has measured, and a board that grips harder when tilted is what would let him lean inside. So it is the
  next work: the advisor first, then a build behind a switch, gated to the standing rider, judged by rule 9 and by how far he
  leans in.
