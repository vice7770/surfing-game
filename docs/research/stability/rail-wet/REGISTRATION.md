# 3.8m registration: the tilted board's grip

*The builder (Claude Opus 5.5), round 3.8m, 2026-12-02, written 21:53–21:58 UTC, before any Canyon row. Branch
`claude/rail-wet`; the switch and the re-measured tables are `a21f973a`. Brief: `BRIEF.md`.*

## 0. What I had seen before writing this (disclosed)

- **The advisor's answer** (`<scratch>/38m/advisor/answer.md`) and 3.8l's README (§6 W1s and W2, §15).
- **This round's lab, run 21:48–21:50 UTC** (`lab/`, rows in `<scratch>/38m/lab/`), so the lab numbers below are
  measured, not predicted:
  - the steady turn at a held rail (`lab/rollwet.probe.ts`), 6–9 m/s × 20, 30, 40 and 45°, off and on. My switch off
    reproduces the advisor's shipped rows to the printed digit (7 m/s 20°: 35.71 N·m, G 0.845), and on, its r(φ) rows
    within 0.2 N·m (7/20 27.26 against 27.2; 8/30 52.27 against 52.2). The righting moment about the deck falls 16–39%
    at 20–30° and 6–44% at 40°, and rises 8% at 9 m/s 45°; G changes −0.001 to +0.066 and the turn per degree −0.2 to
    +8.5%; 7 m/s goes from steady to ringing at 30° and 40° (yaw rate 0.68 and 2.66 rad/s peak to peak against 0.07 and
    0.08 off); 6 m/s loses the turn at 40° and 45° in both arms (`<scratch>/38m/lab/rollwet-table.out`).
  - the plant tables: the switch off reproduces `PLANT_SPEEDS` within 1% on 11–12 of 12 cells at every speed (the misses
    are the roll-rate cells, 0.1–0.2 absolute); `RAIL_PLANT` within 1% on most cells, but not on the cells the shipped
    table already marks as moving (7|10) and on the 30° and 40° rows at 7 and 9 m/s (up to 37% and 118% on single
    cells). So the wet tables are **the shipped cell plus this lab's on-minus-off** (§2).
  - the designs on the wet tables (`lab/designs.probe.ts`): all 408 knots of his schedule are nominally stable
    (spectral radius ≤ 0.990, today's ≤ 0.990).
- **The unit test's cells** (`src/physics/railWet.test.ts`): the switch changes a standing ride on flat water and never a
  paddling one; a riderless board's lift fades to under 0.2 mm at rest.
- No Canyon row of this round, and no ride of the switch on a wave.

## 1. The switch as built (`?railWet=on`)

- **The form:** W2's code path. Per station whose low edge is under, each patch's bottom-wetting depth is raised by
  share × (the station's deepest depth − its own), in the wetted length, the pressure placement and `patchForce`'s bottom
  wetting. The slab's volume and the low rail are untouched.
- **The size:** share = r(φ) × the planing share.
  - r(φ) = 1 − 1/(1 + η_max(φ)). η_max is linear in the deadrise between Wagner's π/2 − 1 at 0°, Zhao & Faltinsen's
    0.562, 0.5556, 0.5087, 0.4243 and 0.2866 at 7.5, 10, 20, 30 and 40° (Iafrati 2013 Table 1), and 0 at 60°
    (provisional). So r is 0.363 at 0°, 0.357 at 10°, 0.337 at 20°, 0.298 at 30°, 0.223 at 40°, 0.125 at 50° and 0 from 60°.
  - φ is the station's deadrise against the **local** surface: the board's lateral axis against the surface normal at
    the station's deepest patch (a board lying flat on a face has φ ≈ 0).
  - The planing share is F_d²/(1 + F_d²) on the station's keel depth (its deepest patch's depth) and that patch's speed
    through the water. It is 0 at rest and about 0.98 at 7 m/s.
- **The gate:** only while the rider stands (`attached && upright`, as 3.8l's W1s). Never on a free board, never while
  he lies or paddles.
- **`?railPlant=wet`:** the design reads `PLANT_SPEEDS_WET` and `RAIL_PLANT_WET`, and the rail ask's pull (`railPull`)
  reads the latter. The held tables (`FROZEN_PLANT`) are not re-measured; his address does not read them.

## 2. The re-measured plant

- `PLANT_SPEEDS`' method: the roll-plant lab's part `captive` (`lab/captive.probe.ts`), [N, Y, K about the deck] at 1° of
  roll, 1° of slip, −0.1 rad/s of yaw rate, and the mean of 0.2 and 0.5 rad/s of roll rate about the deck. My reducer
  (`tools/plant_tables.py --check32`) reproduces the shipped table from 3.2's saved rows at all 14 speeds those rows hold.
- `RAIL_PLANT`'s method: `rail-dig/settled.probe.ts` PART=free (`lab/settled.probe.ts`).
- The lab's ledger books the lift the board applied (`lab/plant.ts`), as the advisor's `plant38m.ts` did.
- **Wet cell = shipped cell + (on − off), both measured today.** `drag` is unchanged (a straight run has no roll, so no
  lift). Cells whose difference did not settle in one arm or both carry a comment in the table.

## 3. The arms and the benches

His address with the braced legs, `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`:

| arm | the variant's extra |
| --- | --- |
| A0 braced | none |
| A1 | `&railWet=on` |
| A2 | `&railWet=on&railPlant=wet` |
| A3 | `&railWet=on&railPlant=wet&deckHollow=dry` |

- **b1:** Canyon Big (Hs 2.4 m, Tp 14 s), organic seeds 1–3, `PERIODS=12`, ten scripts (tall, Compress, Crouch × left,
  right, straight; the twin); the stick ±1 from tS 1 for 1 s, REL 2.0, hold 5. **b2:** the same with 2 s, REL 3.0, hold 6.
  One process per seed and turn, the four arms as variants (`wet-probe.ts`, 3.8l's probe plus the two keys).
- **m8:** Canyon Medium (Hs 1.4 m, Tp 11 s), seeds 1–3, his way held to 8 s and the twin, the four arms.
- **Labels:** the report's own cause rule (`stability-report.mjs --reuse` on each arm's folder).
- **The full report** (`--mode full --jobs 2`) for A2 in any case, and for every other arm that meets lines 1 and 2 on b1.

## 4. The measures (my readers, `tools/arms.py`)

Paired with A0 by (seed, script, wave) where both stood; medians with the pair count and how many went up/down.
- **Falls:** balance falls within the hold by stance; on b2 also those after REL.
- **The turn:** H, the heading change toward the steer from tS 1.0, by tS 2.5 (b1) and 3.0 (b2); **the run-on**, the
  heading change from REL to REL + 0.5 and to REL + 1.0.
- **The lean:** the body's bank (`bank`) and the rail (`rail`, the board's roll against the water's up), both signed toward
  the steer, medians over standing frames of the steered rides in the steer (tS 1.0 → REL) and REL → REL + 0.5, without
  the last 0.25 s before a fall. **The lean the turn holds:** atan(vS · ψ̇ / g), ψ̇ the heading's rate over ±0.05 s, in the
  same frames, against the body's bank.
- **Speed:** vS at REL + 0.5 and REL + 1.5.

**Rule 9 against A0:** (1) at most 9 balance falls on the 36 Big Compress turns of b1 (A0 has 9 in 3.8j's labels of the
same rows); (2) the paired H by tS 2.5 on those turns, median ≥ 0; (3) no ride that lasts in A0 and falls in the arm, on
b1, b2 and m8, and on the full report; (4) no group of the full report with more balance falls than the braced baseline.

## 5. Predictions

- **A1 (the switch, today's plant):**
  - the rail from REL to REL + 0.5 on b2 deeper by 4–8°, in the steer by 0–3°;
  - H by 3.0 on b2: Compress +8 to +17°, Crouch +6 to +14°, tall +3 to +9°; H by 2.5 on b1 +3 to +7° in every stance;
  - the lean the turn holds +2 to +5°; the body's bank +1 to +4°;
  - falls up as W2's: Compress on b1 11–15 of 36 (**line 1 fails**); line 2 met; line 3 fails;
  - vS at REL + 0.5 on b2 −0.3 to −1.0 m/s (more turn).
- **A2 (with the re-measured plant):** the turn within ±3° of A1's; falls between A0's and A1's, Compress on b1 8–13
  (line 1 a toss); line 2 met; line 3 fails on at least one ride; line 4 uncertain.
- **A3 (A2 with the dry legs):** the turn within ±2° of A2's; vS at REL + 1.5 on b2 +0.3 to +0.8 m/s over A2; falls
  within ±3 of A2's.
- **m8:** every wet arm turns further by tS 2.0 (+2 to +6°), with falls within ±3 of A0's 1 s turns.
- **The lab table:** measured before this registration (§0), not predicted.
- **The controls:** with the switches off, the quick report 26 of 26 and the full report 227 of 227 equal to the braced
  baseline; the byte check at the reference; A0's f, o, w and b rows equal 3.8l's.
