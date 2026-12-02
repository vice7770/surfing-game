# 3.8m: the tilted board's grip (the rolled bottom's spray root)

*The builder (Claude Opus 5.5), surfer track, 2026-12-02. Branch `claude/rail-wet` from `claude/pitch-ledger` `426bdc0e`.
Brief: `BRIEF.md`. Registration: `REGISTRATION.md` (21:53–21:54 UTC, pushed 21:53:55 as `984be0dc`, before any Canyon
row). A test switch: nothing changes in the game by default, nothing is served.*

> **Status (23:35 UTC):** done; measured. **No arm passes rule 9.** The spray-root wetting alone (A1) turns further
> (+6.3° by tS 2.5 on the 1 s Compress turn, +14.5° by the end of the 2 s turn) for 11 Compress falls in 36 against 9. With
> the balance's plant re-measured on the new hull (A2), the body follows the 50° lean ask faster than the rail can hold and
> goes over to the inside about 1.3 s into the stick: +17° of turn, 15 falls in 36, and 94 regression lines on its full
> report (big 75 balance falls against 52). The dry legs on top (A3) change the speed, not the falls. The switches off: the
> quick report 26/26 and the full report 227/227 identical to the braced baseline; the byte check at the reference.
> **Reviewed** by the coordinator (§15): reproduced with its own readers; the verdict accepted, with three readings added.

## 1. The switch (`?railWet=on`) and the plant (`?railPlant=wet`)

*Code: `src/physics/hullForces.ts` (`RAIL_WET`, `railWetShare`), `src/physics/BoardBody.ts` (`railWet`, `liftWetting`,
`lifting`, the probes-only `railWetRiderless`), `src/physics/predictiveBalance.ts` (`PLANT_SPEEDS_WET`, `RAIL_PLANT_WET`,
`DesignWeights.railPlant`, the `table` arguments of `labAt`, `railCorrection`, `railPull`), `src/physics/AttachedRider.ts`
(`railPlant`, the rail ask's pull), the plumbing (`RideSession`, `SurfZoneSimulation`, `SurfZoneRunner`, `PhysicalMode`'s
`railWetSwitches`, `main.ts`'s online pin, `scripts/stability-ride.ts`'s keys). Test: `src/physics/railWet.test.ts`.*

- **The form** is 3.8l's W2 code path. On each station whose low edge is under, every patch's bottom-wetting depth is
  raised by share × (the station's deepest depth − its own). The lift enters the wetted length, the pressure's
  placement (`placePressure`) and `patchForce`'s bottom wetting. The slab's volume and the low rail are untouched.
- **The size**, share = r(φ) × the planing share:
  - r(φ) = 1 − 1/(1 + η_max(φ)) (the advisor's algebra). η_max is linear in the deadrise between Wagner's π/2 − 1 at 0°,
    Zhao & Faltinsen's 0.562, 0.5556, 0.5087, 0.4243 and 0.2866 at 7.5, 10, 20, 30 and 40° (Iafrati 2013 Table 1) and 0
    at 60° (the advisor's provisional end). **Interpolation:** linear in η_max, then r. So r = 0.363 at 0°, 0.357 at 10°,
    0.337 at 20°, 0.298 at 30°, 0.223 at 40°, 0.125 at 50° and 0 from 60°.
  - φ is the station's deadrise against the **local** surface: the board's lateral axis against the surface's normal
    at the station's deepest patch.
  - The planing share is F_d²/(1 + F_d²) on the station's keel depth (its deepest patch's) and that patch's speed through
    the water: 0 at rest, about 0.98 at 7 m/s.
- **The gate:** only while the rider stands (`attached && upright`, 3.8l's W1s gate). Never on a free board, never prone.
- **`?railPlant=wet`:** the design reads the two re-measured free tables, and the rail ask's pull is read from the wet
  rail table. The held tables (`FROZEN_PLANT`) stay the shipped ones; his address does not read them.
- **Off by default**, read only as `on` / `wet`, pinned off online (`main.ts`), carried by `stability-ride.ts`.

## 2. The re-measured plant

*Measured, 21:48–21:50 UTC. Lab `lab/` (copies of the roll-plant lab and `rail-dig/settled.probe.ts`; `lab/plant.ts` books
the lift the board applied, as the advisor's `plant38m.ts` did), rows `<scratch>/38m/lab/captive-{off,on}.jsonl` and
`settled-{off,on}.jsonl`, reducer `tools/plant_tables.py` (`<scratch>/38m/lab/plant-tables.out`).*

- **The method reproduces the shipped tables** where they were settled:
  - my reducer gives the shipped `PLANT_SPEEDS` from 3.2's saved rows, 12 of 12 cells within 1% at all 14 speeds those rows
    hold (`--check32`);
  - today's lab with the switch off gives `PLANT_SPEEDS` within 1% (or 0.15 absolute) on 11–12 of 12 cells at every
    speed; every miss is a roll-rate cell, 0.1–0.2 absolute;
  - `RAIL_PLANT` reproduces within 1% on 12 of 12 at 5|0, 5|10, 5|20, 7|0, 7|15, 9|15, 9|20, and 9 of 12 at 5|15 and 9|0.
    It does not at 7|10 (3 of 12; the shipped table marks it "still moving") and the 30° and 40° rows at 7 and 9 m/s (3–9
    of 12; 7|30's K per roll 54.4 against 39.6, 7|40's Y per yaw rate +0.6 against −3.4). Those are the shipped table's
    own least settled cells; today's off rows are unsettled there too (7|40 in all four, 7|30 and 9|40 in some).
- **So each wet cell is the shipped cell plus today's on − off**, both arms measured the same minute with the same code.
  `drag` is unchanged (straight running has no roll and no lift). Cells whose difference did not settle in one arm or
  both carry a comment in the table.
- **What the switch changes in the tables** [measured]:
  - Straight (`PLANT_SPEEDS`, the 1° roll cells): K per roll about the deck less righting by 19–110 N·m/rad (−296.8 →
    −234.9 at 6 m/s, −285.3 → −229.2 at 7, −326.6 → −244.1 at 9); 7.5 and 8.5 m/s, the shipped table's noisy rows, move
    the other way (−20.1, −8.0). Slip, yaw-rate and roll-rate cells unchanged (no roll, no lift).
  - At the rail (`RAIL_PLANT`): the pull (G) up 0.03–0.04 at 7 and 9 m/s and 10–30° (7|20 0.845 → 0.880; 9|20 0.805 →
    0.842), +0.15 at 7|40 (0.824 → 0.971, where the board rings at 4.3 rad/s peak to peak with the switch on); the trim's
    yaw rate a little faster (7|20 −0.431 → −0.449 rad/s).
- **The designs** (`lab/designs.probe.ts`, `<scratch>/38m/lab/designs.jsonl`): at all 408 knots of his schedule (17
  speeds × 4 depths × 6 rails, the two-body rider, the 6 m/s floor) the nominal closed loop is stable on both tables:
  spectral radius 0.959–0.990 today, 0.960–0.990 wet; wet minus today −0.008 to +0.012.

## 3. The lab: the steady turn at a held rail

*Measured, 21:48–21:49 UTC. `lab/rollwet.probe.ts` (the advisor's `rollwet-lab.ts` read through `lab/plant.ts`, its
`WOBBLE.rollWet` replaced by the switch): the real `BoardBody`, a 73 kg point rider, flat water, the speed held, the rail
reached at 80°/s and held with the yaw and the slip free for 8 s, the last 2 s read. Rows `<scratch>/38m/lab/rollwet-{off,on}.jsonl`,
table `rollwet-table.out`. "Steady" = the yaw rate's peak to peak under 0.1 rad/s over those 2 s; "lost" = the run went
past 30° of slip or non-finite.*

| v, rail | righting about the deck, N·m (off → on) | G | turn, deg/s per deg | yaw rate p-p, rad/s | lean the turn holds |
| --- | --- | --- | --- | --- | --- |
| 6 m/s, 20° | 26.2 → 21.9 (-16%) | 0.861 → 0.877 | 1.469 → 1.496 | 0.36 → 0.10 (ringing → ringing) | 17.4 → 17.7° |
| 6 m/s, 30° | 35.0 → 21.5 (-39%) | 0.866 → 0.865 | 1.562 → 1.559 | 0.92 → 2.00 (ringing → ringing) | 26.6 → 26.5° |
| 6 m/s, 40° | lost in both | — | — | — | — |
| 6 m/s, 45° | lost in both | — | — | — | — |
| 7 m/s, 20° | 35.7 → 27.3 (-24%) | 0.845 → 0.877 | 1.234 → 1.282 | 0.00 → 0.07 (steady → steady) | 17.1 → 17.7° |
| 7 m/s, 30° | 48.3 → 39.1 (-19%) | 0.839 → 0.858 | 1.297 → 1.325 | 0.07 → 0.68 (steady → ringing) | 25.9 → 26.3° |
| 7 m/s, 40° | 62.0 → 34.5 (-44%) | 0.824 → 0.835 | 1.389 → 1.407 | 0.08 → 2.66 (steady → ringing) | 34.7 → 35.0° |
| 7 m/s, 45° | 58.9 → 47.0 (-20%) | 0.846 → 0.848 | 1.509 → 1.514 | 0.77 → 1.89 (ringing → ringing) | 40.2 → 40.3° |
| 8 m/s, 20° | 48.2 → 33.7 (-30%) | 0.824 → 0.870 | 1.054 → 1.112 | 0.00 → 0.00 (steady → steady) | 16.7 → 17.6° |
| 8 m/s, 30° | 63.3 → 52.3 (-17%) | 0.802 → 0.825 | 1.085 → 1.115 | 0.52 → 0.52 (ringing → ringing) | 24.9 → 25.5° |
| 8 m/s, 40° | 79.2 → 68.1 (-14%) | 0.774 → 0.840 | 1.141 → 1.238 | 1.10 → 0.93 (ringing → ringing) | 33.0 → 35.2° |
| 8 m/s, 45° | 82.7 → 76.1 (-8%) | 0.772 → 0.803 | 1.206 → 1.254 | 1.39 → 1.38 (ringing → ringing) | 37.7 → 38.8° |
| 9 m/s, 20° | 59.0 → 45.2 (-23%) | 0.805 → 0.842 | 0.915 → 0.957 | 0.00 → 0.00 (steady → steady) | 16.3 → 17.0° |
| 9 m/s, 30° | 79.0 → 65.0 (-18%) | 0.789 → 0.821 | 0.948 → 0.986 | 0.40 → 0.14 (ringing → ringing) | 24.5 → 25.4° |
| 9 m/s, 40° | 92.2 → 86.3 (-6%) | 0.756 → 0.778 | 0.991 → 1.019 | 0.92 → 0.72 (ringing → ringing) | 32.4 → 33.1° |
| 9 m/s, 45° | 88.0 → 94.7 (+8%) | 0.756 → 0.773 | 1.049 → 1.073 | 3.25 → 1.01 (ringing → ringing) | 37.1 → 37.7° |

- My switch off reproduces the advisor's shipped rows (7 m/s 20°: 35.71 N·m, G 0.845, 1.234 deg/s per deg) and on, its
  r(φ) rows within 0.2 N·m (7/20 27.3, 7/30 39.1, 8/20 33.7, 8/30 52.3).
- **The righting falls 16–39% at 20–30°** and 6–44% at 40°; at 9 m/s 45° it rises 8% [measured].
- **The grip per degree barely moves:** G −0.001 to +0.066, the turn per degree −0.2 to +8.5%, the lean the turn holds
  +0.0 to +2.2° [measured].
- **The deep-rail mode:** at 7 m/s the switch turns a steady turn into a ringing one at 30° (0.07 → 0.68 rad/s) and 40°
  (0.08 → 2.66 rad/s); at 6 m/s 30° the ring doubles (0.92 → 2.00). At 8–9 m/s it rings less or the same. 6 m/s loses the
  turn at 40° and 45° in both arms [measured]. The advisor's risk is confirmed at 6–7 m/s.

## 4. The Canyon arms

*Measured. `wet-probe.ts` bundled from `a21f973a` (21:52 UTC), run 21:54–22:37 UTC, one process per sea, seed and turn
with the four arms as variants (`jobs-main.txt`, `tools/queue.py`); labels by the report's own cause rule
(`stability-report.mjs --mode full --only big|med --reuse`); reader `tools/arms.py` (`out/arms-{b1,b2,m8}.out`) and
`tools/trace.py` (`out/trace-{b1,b2}-compress.out`). Paired with A0 by (seed, script, wave): median (pairs; up/down).
162 rides stood in every arm on b1 and b2 (the gate keeps every take-off identical), 13 on m8.*

### 4.1 b1, the 1 s turn (REL 2.0, hold 5)

| | A0 braced | A1 `railWet` | A2 + wet plant | A3 + dry legs |
| --- | --- | --- | --- | --- |
| balance falls, tall / Compress / Crouch (54 each) | 14 / 10 / 7 | 14 / 12 / 14 | 23 / 16 / 16 | 22 / 16 / 16 |
| **line 1:** balance falls on the 36 Compress turns | 9 | **11** | **15** | **15** |
| median fall time on the 108 turns (s after the stand) | 2.63 (28 falls) | 2.72 (37) | 2.36 (52) | 2.38 (52) |
| **line 2:** H by tS 2.5, Compress | — | **+6.33°** (22; 20/2) | **+16.95°** (20; 20/0) | **+17.33°** (19; 19/0) |
| H by 2.5, Crouch / tall | — | +11.47° (20) / +7.12° (21) | +15.83° (16) / +34.97° (13) | +14.67° (15) / +30.99° (16) |
| the run-on REL → +0.5, all stances | — | +5.56° (63) | +14.73° (49) | +16.90° (50) |
| the run-on REL → +1.0, all stances | — | +5.91° (51) | +19.12° (34) | +8.69° (33) |
| vS at REL + 0.5, all | — | −0.07 m/s (63) | −0.30 (49) | +0.08 (50) |
| vS at REL + 1.5, all | — | −0.20 m/s (47) | −0.65 (24) | +0.07 (22) |
| **line 3:** lasts in A0, falls in the arm (of 74) | — | 11 balance, 13 any | 25 balance, 26 any | 25 |

**The lean, Compress** (deg toward the steer, pooled frames of rides stood in both arms: the body's bank | the rail | the
lean the turn holds, atan(vS·ψ̇/g)):

| phase | A0 | A1 | A2 | A3 |
| --- | --- | --- | --- | --- |
| the steer, tS 1.0 → 2.0 | 9.6 \| 6.6 \| 5.8 | 9.8 \| 7.2 \| 6.8 | 11.7 \| 8.3 \| 6.9 | 10.8 \| 7.8 \| 5.8 |
| REL → +0.5 | 21.8 \| 18.8 \| 24.5 | 28.2 \| 25.3 \| 30.6 | 37.1 \| 33.1 \| 40.2 | 35.1 \| 31.6 \| 40.9 |

(Crouch REL → +0.5: 19.3 | 14.3 | 17.2 → A1 26.6 | 21.9 | 24.3 → A2 35.4 | 27.4 | 26.8; tall 29.5 | 28.3 | 29.6 → A1
34.7 | 31.6 | 35.2 → A2 55.0 | 52.1 | 57.4.)

### 4.2 b2, the 2 s turn (REL 3.0, hold 6)

| | A0 | A1 | A2 | A3 |
| --- | --- | --- | --- | --- |
| balance falls, tall / Compress / Crouch (54 each) | 22 / 22 / 20 | 23 / 23 / 20 | 24 / 22 / 22 | 23 / 21 / 21 |
| of the turns' balance falls, in the steer (≤ REL) / after | 26 / 32 | 32 / 28 | **61 / 1** | 61 / 1 |
| median fall time on the turns | 3.18 s | 2.88 | **2.36** | 2.38 |
| H by tS 3.0, Compress / Crouch / tall | — | **+14.50°** (14; 13/1) / +15.44° (12) / +11.13° (12) | +17.28° (6) / +4.95° (4) / — | +9.30° (5) / +4.50° (6) / −20.3° (1) |
| the run-on REL → +0.5, all | — | +6.94° (18) | −4.78° (6) | +8.09° (7) |
| vS at REL + 0.5 / + 1.5, all | — | −0.67 (18) / −0.71 (10) m/s | −0.42 (6) / −0.55 (4) | +0.25 (7) / +4.11 (4) |
| line 3 (of 36) | — | 4 | 7 (six of them one wave, s2:w15) | 7 |

**The lean, Compress, the steer tS 1.0 → 3.0:** A0 16.8 | 12.5 | 11.1; **A1 19.3 | 15.6 | 15.0**; A2 16.0 | 13.6 | 9.7
and A3 15.5 | 12.2 | 9.1 (A2 and A3 only over the frames before their falls, which come at tS ≈ 2.4). REL → +0.5 has
too few frames standing in A2 and A3 to read (136–150 against A0's 395).

### 4.3 m8, his way held to 8 s (Medium)

His way sends **no steer** (`parseScript('hisway')`: Compress, the trim, steer 0), so m8 is a straight bench: my
registered m8 prediction ("turns further by tS 2.0") cannot be read. 13 rides stood in every arm.
- Balance falls by 5 s / 8 s: A0 2 / 6, A1 2 / 6, A2 1 / 6, A3 1 / 7. None lasted 8 s in any arm (7 or 6 other causes).
- vS at tS 3.0 / 5.0: A1 +0.00 (9) / +0.07 (5); A2 +0.02 / +0.13; A3 **+0.56 (9; 9/0) / +1.27 (6; 6/0)** (the dry legs).
- **The switch does nothing measurable on a straight ride** (the board is nearly level; the straight Big rides' vS at
  tS 3.0 is +0.00 in A1, −0.01 in A2).

## 5. Why A2 falls: the re-measured plant leans him further than the rail holds

*Measured (`out/trace-{b1,b2}-compress.out`: medians over the steered Compress rides still standing; toward the steer),
the reading inferred.*

- The reference is nearly the same in every arm: the lean asked rises to 50° by tS 1.75; the reference roll is 37–40° in
  A0/A1 and 36–37° in A2 (the wet pull is higher, so a little less rail is asked).
- **What changes is how fast the body follows it.** The body's bank at tS 2.0: A0 24°, A1 30°, **A2 35°**; at 2.25 on
  b2: 26°, 32°, **45°**, with the rail at 22°, 31° and 38°.
- On b1, after the release (the ask back to 29° at tS 2.25), A2's body is still going over: **43°** at 2.25 against
  A0's 23° and A1's 29°.
- **The reading [inferred]:** the wet tables tell the balance the board rights less (K per roll 20–30% softer), so the
  same weights command a faster, deeper lean. The board's rail follows (that is the extra turn), but the turn holds only
  G·tan(rail): with 38° of rail and G ≈ 0.85 that is about 33°, while the body is at 45°. He goes over to the inside about
  1.3 s into the stick, whatever the stick's length (median fall 2.36–2.38 s after the stand on both benches).
- **A1** (today's plant on the softer hull) sits between: its body follows a little faster than A0's and its rail goes
  deeper, mostly after the release (the run-on), which is where its extra falls are (b1: the 11 balance falls among its 13 lost rides
  come at 2.37–4.82 s, all after the release at 2.0 s).

## 6. Rule 9 against braced

| line | A1 | A2 | A3 |
| --- | --- | --- | --- |
| 1. ≤ 9 balance falls on the 36 b1 Compress turns | ✗ 11 | ✗ 15 | ✗ 15 |
| 2. paired H by 2.5 on them, median ≥ 0 | ✓ +6.33° | ✓ +16.95° | ✓ +17.33° |
| 3. no ride that lasts in A0 falls (b1, b2, m8; the full report) | ✗ 13 + 4 + 0 | ✗ 26 + 7 + 0 + the full report 26 (25 balance) | ✗ 25 + 7 + 0 |
| 4. no report group worse | not run (fails line 1) | ✗ big 75 / 52 (med 15 / 16, tw-catch 11 / 11, tw-ride 10 / 13) | not run (fails line 1) |

**No arm passes rule 9.** Both goals: A1 turns further (+6° on the 1 s turn, +14.5° by the end of the 2 s turn in
Compress) for two more Compress falls and seven more Crouch falls on b1, and 0.7 m/s after the 2 s turn. A2 and A3 turn
much further (+17° on the 1 s turn) and fall much more (15 of 36; on the 2 s turn nearly every turn's fall comes during
the stick).

## 7. The full stability report for A2

*`stability-report.mjs --mode full --jobs 2 --extra '&cueLater=on&plantFloor=6&legTwist=braced&railWet=on&railPlant=wet'`,
this branch's bundles (`a21f973a`), from the worktree against the braced baseline (`d5331fba`); 22:30–23:33 UTC; the
report's "Exit 1" (regressions). `out/report-full-A2.md`; `tools/lines.py` (`out/lines-full-A2.out`), `tools/regs.py`
(`out/regs-full-A2.out`). Measured. A1 and A3 fail line 1 on b1, so they have no full report (the brief's rule).*

| group | balance falls, A2 / braced | wave | whitewater | lasted 5 s |
| --- | --- | --- | --- | --- |
| tw-catch | 11 / 11 | 0 / 0 | 0 / 0 | 2 / 2 |
| tw-ride | 10 / 13 | 0 / 0 | 0 / 0 | 3 / 0 |
| med | 15 / 16 | 14 / 14 | 3 / 3 | 7 / 6 |
| big | **75 / 52** | 54 / 54 | 5 / 3 | **28 / 53** |

- **Line 4 fails** (big 75 against 52). **Line 3 fails:** 26 rides that last with braced fall (25 balance, 1 whitewater),
  all on the Big turns; 5 the other way (3 of them tw-ride, the test wave's straight-ish rides).
- **The 94 regression lines (80 rides), explained:**
  - **93 of 94 are on steered rides** (tall, Compress, Crouch and Snap, left and right): 26 lasted-then-falls, 48 balance
    falls 0.25 s or more sooner, 19 lowest reserves 0.10 lower.
  - **Of the 74 fall lines, 73 are balance falls and 57 come in the first second after the release** (the report's stick
    is 1 s from tS 1.0, so the release is at 2.0 s; 16 come later, 1 in the stick). This is §5's mechanism: the balance on
    the wet plant leans the body past what the rail holds, and the body keeps going over after the release (b1's trace:
    43° of body at tS 2.25 against A0's 23°).
  - By group: big 76, med 11 (all tall turns, `none:left|right`), tw-catch 5, tw-ride 2. By stance: tall 39, Compress 21,
    Crouch 17, Snap 17.
  - **The one straight line** is `tw-ride:snap:straight`: its lowest reserve 0.000 against 0.111, both rides balance falls
    (1.40 s against 1.30 s). Snap's own rolling on the test wave rolls the board a few degrees, where the switch already
    acts (r ≈ 0.36 at small roll) and the wet straight table is 20–30% softer in roll [inferred].
  - The 19 reserve lines on steered rides: 14 are rides that also fall sooner or newly; `big:s1:w9:compress:left` falls
    at the same time as braced (2.23 s, balance) with its reserve at 0 against 0.104; 2 Compress rides still last
    (`big:s3:w6:compress:right` 0.287 against 0.395, `big:s3:w7:compress:left` 0.236 against 0.362); 2 Crouch rides end in
    the wave as braced's do (`s2:w12`, `s2:w16`). All are the deeper lean after the release on a turned ride.
- **Every regression is the arm's own mechanism; none is a fault of the build** [measured counts, inferred cause].

## 8. The controls

| control | result |
| --- | --- |
| C1. The switches off, the quick report (`--jobs 2`, the default build, this branch's bundles from `a21f973a`) | Exit 0, 0 regressions, 0 improvements; **26 of 26 rides identical on all 28 baseline fields** to `baseline-quick.json` (braced, `d5331fba`) (21:52–22:13 UTC; `out/report-quick-off.md`, `tools/basecmp.py`, `out/basecmp-quick-off.out`) |
| C2. The switches off, the full report | `--mode full --jobs 2`, 22:26–23:28 UTC, 61.8 min: Exit 0, 0 regressions, 0 improvements; **227 of 227 rides identical on all 30 baseline fields** to `baseline-full.json` (`out/report-full-off.md`, `out/basecmp-full-off.out`) |
| C3. The Canyon byte check (`scripts/m1-cpu-bench.ts`, prelude `?canyonWaves=true`, `--spot canyon --steps 3600`, a fresh state, from `a21f973a`) | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: **at the reference** (21:52–21:57 UTC; `out/byte-check.out`) |
| C4. A0's rows against 3.8l's braced rows (f, o, w, b, row for row) | b1 141,556 of 141,556; b2 138,578 of 138,578; m8 12,305 of 12,305: **all equal** (`out/samerows-*.out`) |
| C5. The gates | the unit test: a paddling ride with the switch is the same to the bit; a standing one differs; a riderless (game) board is the same to the bit; the probes' riderless board lifts > 1 cm at 6 m/s and < 0.2 mm settled at rest. On the Canyon every arm stood on the same 162 rides with the same stand times (the take-offs are untouched) |
| C6. The plant's method against the shipped tables | §2: `PLANT_SPEEDS` 11–12 of 12 within 1% at every speed; `RAIL_PLANT` reproduced where it was settled, not on its own moving cells (hence on − off) |
| C7. `tsc -b`; the touched suites by path | clean; 13 suites 175 / 175 (`railWet`, the gain lock `stabilityGains`, `BoardBody`, `RideSession`, `hullForces`, `deckHollow`, `predictiveBalance`, `plantSpeed`, `ankleLever`, `measuredPicture`, `pitchLedger`, `bankLedger`, `rollLedger`; `out/vitest-1.out`) |

## 9. Predictions against results

| registered | result |
| --- | --- |
| A1: rail REL → +0.5 on b2 +4 to +8°, in the steer +0 to +3° | steer +3.1° (12.5 → 15.6) **held**; REL → +0.5 +14.7° on 219 frames (A0 395), and +6.5° on b1: **beyond** on b2 |
| A1: H by 3.0 on b2 Compress +8 to +17°, Crouch +6 to +14°, tall +3 to +9°; by 2.5 on b1 +3 to +7° | +14.50° **held**; +15.44° and +11.13° **beyond**; b1 +6.33° Compress and +7.12° tall **held**, Crouch +11.47° beyond |
| A1: lean held +2 to +5°, body +1 to +4° | b2 steer: held +3.9°, body +2.5° **held**; b1 steer +1.0° / +0.2° (below), REL → +0.5 +6.1° / +6.4° (above) |
| A1: Compress falls on b1 11–15, line 1 fails, line 2 met, line 3 fails | 11; fails; met; fails: **held** |
| A1: vS at REL + 0.5 on b2 −0.3 to −1.0 m/s | −0.67 **held** |
| A2: turn within ±3° of A1; Compress falls 8–13; line 3 fails | +16.95° against +6.33°: **missed** (far more); 15: **missed**; fails: held |
| A3: turn within ±2° of A2; vS at REL + 1.5 on b2 +0.3 to +0.8 over A2; falls within ±3 of A2 | +17.33° against +16.95° **held**; b2 has 4 pairs (+4.11 against −0.55, not readable); on b1 +0.07 against −0.65 (+0.7); falls equal **held** |
| m8: every wet arm turns further by tS 2.0 | **not readable**: his way sends no steer (§4.3) |
| The controls: quick 26/26, full 227/227, byte check, A0 = 3.8l | §8 |

## 10. For Vicente

- I tried a board that grips better when it is tilted, as a test only. Real water climbs up the tilted bottom of a board;
  the game's water did not. With the test switch on, the water fights the tilt less, so the board rolls onto its rail
  more easily.
- On its own, it turns more. A 1-second turn in Compress turns about 6° further, and a 2-second turn about 15° further.
  The body leans in further too, mostly right after you let go.
- But he falls a little more: 11 falls on 36 Compress turns, against 9 today. So it does not pass your rule.
- I also gave his balance a new picture of this softer board. Then he leans in much harder and faster, and the board
  turns about 17° further. But the turn cannot hold that lean, and he falls over to the inside about 1.3 seconds into the
  turn. That is worse: 15 falls on 36.
- With the dry legs on top, it is the same, plus the dry legs' extra speed.
- Nothing has changed in the game. Nothing asks for a ride yet.

## 11. The edits How the Surfer Moves needs

*For the coordinator on `claude/ride-everything`; the builder does not edit that branch. A switch, not the main
description.*
- **Add a switch line** (where 3.8l's "it is 1–2° higher right after a hard turn, still tilted, because the game wets
  less of a tilted bottom" is): "A test switch, `?railWet=on` (3.8m), lets the water climb the tilted bottom as a real
  wedge's spray does. The board rights itself 16–39% less at 20–30° of rail and turns further: +6° on a 1 s Compress turn,
  +15° on a 2 s one, with 11 Compress falls in 36 against 9. Not served."
- **On the balance's picture** (the plant tables): "`?railPlant=wet` re-measures the balance's water tables on that board.
  With it the body follows the 50° lean ask faster than the rail can hold (45° of body on 38° of rail), and he goes over
  to the inside about 1.3 s into the stick: +17° of turn, 15 falls in 36."
- **The plan card** (agility: "back straight instead of leaning inside"): measured here: the lean the turn holds is the
  rail's (tan θ = G·tan rail, G 0.82–0.88 in the lab); a softer righting gives more rail, and a balance that leans faster
  than the rail goes over. The next step is the balance's lean pace against the rail, not the water's grip.
- **Numbers it may quote** (the lab, 7 m/s, 20°/30° of rail): righting about the deck 35.7 → 27.3 and 48.3 → 39.1 N·m;
  G 0.845 → 0.877.

## 12. What is his to decide

- Whether the rolled bottom's spray root is wanted at all (the advisor's physics, sourced to 40°): it is a correction of
  the water, and on its own (A1) it trades two Compress falls in 36 for 6° of turn on the 1 s turn and 15° on the 2 s.
- Whether A1 is worth a feel ride. I do not ask for one: it misses line 1 by two falls and line 3 by thirteen rides.
- Whether 3.6k's deep-rail mode is re-opened alongside: the switch makes 7 m/s ring at 30° and 40° in the lab.

## 13. What is not done

- **Line 4 for A1 and A3:** no full report (each fails line 1, as the brief allows).
- **The cause of A2's over-lean is inferred** from the time course (§5), not isolated: no arm splits the wet straight
  table, the wet rail table and the wet pull. A cheap next arm would be the wet tables with the shipped pull, or the wet
  plant with a lean-pace cap.
- **The wet rail table's 30° and 40° cells** are differences of unsettled holds (the shipped table's own moving cells;
  7|40 rings at 4.3 rad/s with the switch). They are kept by the round's rule, with a comment.
- **m8 reads no turn** (his way sends no steer). The registered m8 prediction cannot be read.
- **No source past 40°**, and none at C_V 3–4.5 (the advisor's caveats); the 60° end of the ramp is provisional.
- The yaw transient during the roll-in is not read in the lab (steady turns only).

## 14. Where everything is

- **Branch** `claude/rail-wet`; `BRIEF.md`, `REGISTRATION.md`, this README; `jobs-main.txt`.
- **Code:** §1. **Test:** `src/physics/railWet.test.ts`.
- **Probes:** `wet-probe.ts` (3.8l's probe plus the two keys); `lab/plant.ts`, `lab/captive.probe.ts`,
  `lab/settled.probe.ts`, `lab/rollwet.probe.ts`, `lab/designs.probe.ts`, `lab/vitest.probe.config.ts`.
- **Tools:** `tools/queue.py`, `tools/read-all.sh`, `tools/arms.py`, `tools/trace.py`, `tools/plant_tables.py`,
  `tools/basecmp.py`, `tools/samerows.py`, `tools/lines.py`, `tools/whatif.py` (3.8l's, used for the early look only).
- **Outputs** (`out/`): `arms-*.out`, `trace-*.out`, `samerows-*.out`, `plant-tables.out`, `rollwet-table.out`,
  `rollwet-{off,on}.jsonl`, `designs.jsonl`, `byte-check.out`, `report-quick-off.md`, `basecmp-*.out`, `vitest-1.out`,
  the full reports' outputs.
- **Raw rows** (scratch, `…/scratchpad/38m/`): `runs/{b1,b2,m8}/{A0,A1,A2,A3}/` (with `rides.jsonl`), `lab/`, `bin/`,
  `rep/`, `byte/`, `quick-off/`, `full-off/`, `full-A2/`, `logs/`, the queue's log. The advisor's `38m/advisor/` is its own.
- **Processes:** at most 6 of mine (the queue's cap) and none started while 7 or more ran machine-wide.

## 15. The coordinator's review

*Claude Opus 5.5, the surfer track's coordinator, 2026-12-02, written from 23:38 UTC. My own readers on the raw rows
(`<scratch>/38m/`), saved with their outputs in `review/` (`r38m.py` is my 3.8k reader with this round's arms). I started no
game process.*

### 15.1 Reproduced

- **The 1 s turn (b1), balance falls tall / Compress / Crouch:** A0 13 / 9 / 6, A1 13 / 11 / 13, A2 22 / 15 / 15, A3 22 / 15 / 15.
- **H by tS 2.5, paired with A0:**
  - Compress: A1 +6.33° (22 pairs; 20 up, 2 down), A2 +16.95° (20; 20 up), A3 +17.33° (19; 19 up).
  - Crouch: A1 +11.47°, A2 +15.83°, A3 +12.65°.
  - Line 2 is met by every arm.
- **Line 3 on b1** (A0's lasting rides lost): A1 13, A2 26, A3 25. The rides are §6's.
- **The 2 s turn (b2):**
  - A1: the deep stances' H by 3.0 +14.77° (26 pairs); vS at REL + 0.5 −0.66 m/s (17 pairs).
  - A2 and A3: one deep balance fall after the release, because nearly every steered ride falls before it, as §4.2 says.
- **m8:** balance falls 6 / 6 / 6 / 7, no lasting ride lost.
- **The full reports** (`review/basecmp.out`, `review/rule9_m.out`):
  - the switch off: 227 of 227 and 26 of 26 equal to the braced baseline on every stored field;
  - A2: test-wave catch 11, test-wave ride 10, Medium 15, Big 75 against braced's 11, 13, 16, 52; line 4 missed; 26 lasting
    rides lost; 94 regression lines.
- **The lean in Compress on b1 (medians):**

  | arm | after the release (tS 2.0–2.5): body / rail | during the stick (tS 1.0–2.0): body / board roll |
  | --- | --- | --- |
  | A0 | 21.9 / 18.9° | 10.2 / 7.4° |
  | A1 | 28.3 / 25.2° | 9.9 / 7.5° |
  | A2 | 37.0 / 33.0° | 12.4 / 8.8° |
  | A3 | 35.1 / 31.5° | 11.0 / 8.6° |

### 15.2 Not re-run by me

- `tsc` and vitest, the byte check, the re-measured plant tables, the lab grid, A0's row identity with 3.8l's, and the traces
  behind §5.

### 15.3 Readings of my own

1. **Tall and Crouch fall more too, not only Compress.** With the switch alone (A1), Crouch's 1 s turns fall 13 times against
   6. With the re-measured plant (A2), tall falls 22 times against 13. §10 "For Vicente" names only Compress's 11 against 9.
2. **During the steer nothing changes in the lean.** In every arm, the body leans 10–12° and the board rolls 7–9° while the
   stick is held. All the extra lean, and most of the extra turn, comes after the release. There the body goes past the lean
   asked (A2: 37° of body; the `ask` row reads about 26°), and that is where the falls come. So the switch alone does not give
   the lean inside during the turn that he asked for.
3. **The run-on's size depends on its definition.** My paired H by 2.5 less H by 2.0 reads A1 +4.5°, A2 +13.3° and A3 +12.8°,
   against the table's +5.6°, +14.7° and +16.9°. The sign and the order agree.

### 15.4 Verdict

- **I accept the builder's verdict:** no arm passes rule 9. A1 misses lines 1 and 3; A2 and A3 miss lines 1, 3 and 4. The
  switches stay unmerged on this branch, off by default and pinned off online.
- **What it settles:**
  - The hull's roll stiffness is the largest lever on the turn any round has measured: +6 to +17° by tS 2.5 on the 1 s
    Compress turn.
  - Its gain comes after the release, as a deeper rail that the balance cannot hold the body within. The re-measured
    plant makes that worse.
  - What it leaves open: the lean during the steer (3.8n's dip acts there), and a balance that keeps the body within what
    the rail holds once the board rolls freely.
- **His to decide:** whether to ride A1 for feel, labelled as not passing. It is offered to him.
