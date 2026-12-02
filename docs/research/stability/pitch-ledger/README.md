# 3.8l: why the board rides nose-up (the board's pitch ledger)

*The builder (Claude Opus 5.5), surfer track, 2026-12-02. Branch `claude/pitch-ledger` from `claude/dry-legs`
`09213553`. Brief: `BRIEF.md`. Registration: `REGISTRATION.md` (19:39–19:40 UTC, before any Canyon row). A measurement
round: nothing changes in the game by default, nothing is served.*

<<STATUS>>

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

The roll ledger's sibling about the board's lateral axis, in three parts. Off by default; the default game pays one
branch per substep; with it on the ride is the same to the bit (§7).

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

<<TERM>>

## 6. The what-ifs

<<WHATIF>>

## 7. The controls

<<CONTROLS>>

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

<<VICENTE>>

## 10. Predictions against results

<<PREDICTIONS>>

## 11. The edits How the Surfer Moves needs

<<HTSM>>

## 12. What is his to decide

<<HIS>>

## 13. What is not done

<<NOTDONE>>

## 14. Where everything is

<<WHERE>>
