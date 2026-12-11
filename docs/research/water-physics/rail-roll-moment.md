# The rail press: does the water roll a railed board in, or right it?

**Consult, 2026-12-11 (05:32 UTC brief), surfer track, round 3.9q phase 15.** A placed board on the face takes a
constant 10–40 N·m about its long axis, pressing its uphill rail into the face. The roll ledger's added-mass entry then
rolls it further in, by +100 to +172 N·m over the first 0.5 s, and every rider falls within 0.13–0.4 s. Conditions:
7.4–8.6 m/s through the water, beam 0.464 m (C_V 3.5–4), wetted 0.9–1.0 m from the tail, trim 3–12°, roll 10–30° into a
16–20° face, rider 73 kg, board 2.54 kg with I_roll 0.0262 kg·m². Code read on `claude/held-line` `e77b6e72`.

Tags: **[M]** measured by the cited source, **[S]** stated by a source, **[R]** read in our code, **[T]** measured here
in a scratch test on the game's own `BoardBody` (not committed), **[I]** my inference or arithmetic.

## Verdict

- **A real board pressed onto its rail is righted by the water, not rolled further in.**
  - On a heeled planing plate the lift moves to the buried side, so its roll moment about the centreline opposes the
    heel [M, S].
  - The one measured destabilising case needs deadrise and a high centre of gravity. The flat plate does not have it [S].
- **No water term in the game rolls the board in either.** The +100 to +172 N·m is the **probe's push**, not the water.
  - The probe applies the push as impulses on the bare board before each substep's solve.
  - The water's added mass sits only inside that solve, so it never resists the kick. It is booked instead as taking the
    kick back.
  - The board and water then feel the push about **13–17 times** its nominal size [R, T, I].
- **Phase 15's "the water amplifies the rail press" is therefore not a finding about water.** The rail question
  (consult 2026-12-11 03:00: a real board carries the line by banking) is open again, pending a correct push.

## The mechanism, with the evidence

**The code.**
- The push is two impulses ±τh/(2·0.5 m) put on the board by `applyImpulse` inside a `substep` wrapper, before each
  substep's water solve (`held-line/sline-probe.ts:666–690`).
- `applyImpulse` changes the board's velocity directly (`BoardBody.ts:906–909`).
- The added mass enters only the 6×6 implicit system, `inertia = h·radiation + addedMass + entrained` along [ν, r×ν]
  (`BoardBody.ts:1696–1706`, solved at `:1884–1899`). The ledger books it as −m_a·Δu (`:1938`).
- The rider's feet, by contrast, go into the solve's right-hand side (`rider.pushBoard(rhs)`, `:1884`). The game's own
  feet are treated correctly. Only the probe's push bypasses the solve.

**The algebra [I].**
- Each substep the kick raises the board's roll rate by P/I_b, where P = τh.
- At a near-steady roll the solve must remove that: (I_b + I_a)·Δω = −I_b·(P/I_b) gives the other torques −P(1 + I_a/I_b).
- The added-mass entry books +P·I_a/I_b, in the push's own direction. That is the "amplifier".
- A torque inside the solve would instead give α = τ/(I_b + I_a). The added mass would then resist it with
  −τ·I_a/(I_a + I_b), rolling the board out.

**The numbers.**

| check | value | tag |
|---|---|---|
| (Am − Am at `slip0`) / push, rail10 / rail20 / rail40 | 105.4/8.0 = 13.2, 137.2/9.3 = 14.8, 176.7/10.7 = 16.5 | [M rows, I] |
| I_a / I_b: bare board, calm water, 8 m/s, trim 6°, heel 23–29°, wetted 0.18 m² | 0.41–0.45 / 0.0262 = 16–17 | [T] |
| added-mass force along the face normal, rail10 / rail20, p50 | −406 / −587 N (into the water) | [M rows] |
| its lever about the board's axis, p50 | 0.22–0.23 m, at the buried rail (half beam 0.232 m) | [M rows] |
| the board's own acceleration along the normal, p50 | −1.4 / −2.5 m/s², into the water: it cannot be the reaction | [M rows] |
| bare board, probe-style 10 N·m, extra heel in 0.05 s | +19.7°, against 1.6° for 10 N·m on I_b + I_a and 27.5° on I_b alone | [T] |

The rows give n 316 and 194 standing steps, tS 2/60–0.5 s, Big seeds 1–4. In a captive test in calm water at heel 0–30°
the added-mass entry is about 0 when steady. It stays within 3.3 N·m, righting, under ±2° of roll or ±5 mm of heave at
2–16 Hz [T].

## The game's water terms, one by one

| term (code) | what it computes | sign on a heeled plate | physical? |
|---|---|---|---|
| Planing pressure (`hullForces.ts`, implicit `BoardBody.ts:1635–1647`) | normal pressure, centre on the buried side | **righting**: −34 to −58 N·m at 15–30° heel, 0.18–0.31 m² [T]; −40 to −63 in the rows | yes; see below |
| Added mass (`:169`, `:1670–1706`, `:1938`) | ρπb/8 per wetted area, along the surface normal ν, implicit | passive: it resists the board's own acceleration, so under a press it rolls **out** | sign yes. Size is high on a partly wet heeled section (b·c, not c²) and falls as cos³φ (consult 2026-11-16) |
| Water entry (`:1680`, `:1938`) | added mass gained meets the patch inelastically, −Δm⁺·u_rel | pushes a wetting patch out: **righting** at the buried rail. The exit term is dropped | yes, von Kármán in form |
| Radiation (`:220`, `:1674`) | damping −R·u_rel along ν | **righting** (−6 to −19 N·m) | form yes. See the side finding |
| Submerged plate (`:178`, `:2478–2516`, `:2619`) | the other side's added mass, along the board normal at each station's centre | **no roll lever** (centre on the centreline); off until 15 cm under | yes |
| Ruling 3, `WATER_INERTIA` (`:187–211`, `:1708–1736`) | m_a·(Du/Dt·ν) from the water's own acceleration | **off on the Canyon**: it needs wall water (`PhysicalSurfWater.ts:565`) or the pool's library zone (`SurfZoneSimulation.ts:2281`) | yes, as the relative-motion term. Near a convex crest (Du/Dt·ν < 0) it could pull the buried rail in, order m_a·0.3g·0.1 m ≈ 10 N·m, less as the board follows the surface [I] |
| Munk-type couple | not modelled | needs crossflow across the beam. At the held line (slide 0) it is about 0 | not a candidate [I] |

**Real-board sources.**
- Brown & Klosinski measured heeled prismatic models (1.27 × 0.229 m, 5.2 kg, VCG 0.105 m; 20–30° deadrise, C_V 3–4,
  trim 3–6°, roll 10°). The rolling moment opposed the roll, −0.98 to −1.55 N·m, and 2D+t asymmetric wedge entry
  reproduces it within 7–16 % [M via Sadati et al. 2022, Tables 2–6].
- Scaled by load × beam to a 741 N, 0.464 m board, that is about 29–46 N·m at 10° of heel [I], the same order as our pressure entry;
  and our 2026-11-17 page gives K ≈ 100 N·m/rad at 5–7 m/s.
- Katayama et al. (2006, eq. 4) write the running roll moment from each side's normal force with lever (cp − KG·sinβ).
  Stability is lost at very high speed through that KG·sinβ term [S]. For β ≈ 0 the term vanishes [I].
- The one real rail-in grip is the rolled-down thick rail. In NACA TN 4187, past a critical roll the crossflow clings to
  a finite-thickness chine and makes "large negative pressures" and a large side force [M]. That is grip at the rail,
  which the game has only behind `?hull=rail` (`RAIL_SUCTION`), not a roll-in of the plate.

## What to change

1. **Probe fix (tests only, no owner decision).** Add the push to the solve's right-hand side, as `pushBoard` adds the
   feet: τ·h on the angular rows before `solve6`. Then rerun phase 15.
   - Pass line: on a bare board in calm water, 10 N·m makes the added-mass entry ≤ 0, rolling out, and heel changes
     ≤ 2° in 0.05 s.
   - Prediction [I]: the feet carry about the push (10–20 N·m, not 41–79), and the falls move well past 0.4 s. Whether
     the rail then holds the line at speed is the open question.
2. **The same bypass in phase 14's bank hand.** It too applies impulses on the bare board (`sline-probe.ts:694–713`),
   so its 2000 N·m/rad hold acted up to about 17 times stiffer on board and water. Its falls should not be read as the
   tilt's [I].
   - U.7's yaw hold sets the rate with the board's own yaw inertia (`:1574–1577`, `:1630–1633`). It is affected only
     through the roll part of world-up on a heeled board [I].
3. **In the game (owner's call; nothing is changed here).** `DetachedSurfer`, `Leash`, `BoardRecovery` and
   `duckingBody` also use `applyImpulse`. A leash yank or a strike therefore spins a wet board as if the water held
   none of its added mass [I]. Measure before changing.

**Side finding [M rows, I cause].**
- The board's normal velocity through the sampled water reads −0.67 to −0.84 m/s (p50), into the water, on a board
  that rides the surface.
- Radiation therefore lifts steadily by 117–321 N, 16–43 % of the 741 N load.
- The likely cause is `flowY = ∂η/∂t` (`PhysicalSurfWater.ts:731`, unless `?flowW=kinematic`). On a face that slopes
  at θ it overstates the water's normal speed by about |u|·sinθ, about 0.6 m/s at 2 m/s and 18°.
- Check whether his address sets `flowW=kinematic` before reading radiation entries. In roll it rights, so the verdict
  stands.

**What the player would see:** nothing yet; every change above is to tests. If the corrected press holds the board,
the rail becomes a way to stay high on the face without braking, as on a real board [I].

## Sources

- Savitsky, Prowse & Lueders 1958, *High-speed hydrodynamic characteristics of a flat plate and 20° dead-rise surface
  in unsymmetrical planing conditions*, NACA TN 4187 (chine-edge effects, pp. 23–25; lateral centre of pressure,
  pp. 17–18): https://ntrs.nasa.gov/citations/19930085133
- Sadati, Zeraatgar & Babuei 2022, *Roll restoring coefficients of planing boats' maneuver using 2D+t approach*,
  Scientia Iranica B 29(3) 1197–1209 (Brown & Klosinski's measurements, Tables 1–6):
  https://scientiairanica.sharif.edu/article_22483_516c8532f28560257da3d029018e4241.pdf
- Katayama, Fujimoto & Ikeda 2006, *A study on transverse stability loss of planing craft due to lift force caused by
  super high forward speed*, J. JASNAOE 3, 215–223 (eq. 4, conclusions):
  https://www.jstage.jst.go.jp/article/jjasnaoe/3/0/3_0_215/_article/-char/en
- Our pages: `board-roll-stiffness.md` (2026-11-17), the added roll inertia consult (consult log, 2026-11-16) and
  `side-grip-small-slide.md` (2026-12-11, on `claude/side-grip-read` 015ff42f).
