# 3.9k part 7: board under, then climb

Builder: Claude Opus 5.5 (high effort), 2026-12-11 to 12, on `claude/climb-under` from `claude/climb-hold` 5ab6d687.
Work order: `BRIEF.md`. Registration and amendments A1–A3: `REGISTRATION.md`. Jobs: `jobs.txt` (phase 1), `jobs-p2.txt`
(phase 2). Readers: `tools/`. Tables and the picture: `out/`. Runs and bundles stay in `<scratch>/39k7/`.

**Outcome.** The switch `?climbUnder=on` (off by default) stops every roll-over on flat water and on K, and halves them
on T. It fails L1 on T (18 % against today's 36 %; the line was at most 12 %). The roll-overs left on T are climbs
with the board more than 0.4 m under the white water at the join. With the board nearer the surface it cuts them from
35 % to 10 %. L2 fails on each water by one clause: the switch waits up to 0.5 s for the body to come over the deck,
so some lies come later. The arm goes back with its lines and the options (§5).

## 1. The bench (what was run)

- **Address:** `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb`,
  Big swell. K adds `&flowW=kinematic`.
- **Flat water** (`PlaneWater`): the probe's new `FLAT_SEQ=bench` places a standing rider at 4, 5 and 6 m/s, holds the
  stick right, centre or left for 0.3, 0.5 or 0.8 s, and separates him if he has not fallen. That gives 81 falls, each
  followed by `swim`, `reel` or `both` for 20 s. 78 of them are distinct.
- **Canyon:** 12 standing scripts per sea. T uses seeds 1–4. K uses seeds 1–6: seeds 5 and 6 were gated in because K had
  24 distinct falls from a ride after seed 4. Each fall from a ride is followed by `reel+swim` for 20 s. T has 126
  distinct falls and K has 31.
- **Readers:**
  - `tools/climbs.py`: each climb's join, where the body is, the board's roll through the climb, and whether it went over
    (the deck's normal past 60° from the vertical).
  - `tools/bench.py`: the shares and the times.
  - `tools/lines.py`: L1–L4.
  - `tools/coff.py` and `tools/con.py`: the controls.

## 2. Phase 1: today's climb (`out/phase1-bench.txt`)

| water | beside the deck went over | over the deck went over (between the ends / past an end) | falls with a re-fall within 2 s of a lie | first lie, median (quartiles) | lie that held, median (quartiles) |
| --- | --- | --- | --- | --- | --- |
| flat | 23/88 (26 %) | 4/16 (25 %) (2/12, 2/4) | 14/78 | 3.89 s (3.13–5.17) | 4.98 s (3.33–5.60) |
| T | 52/144 (36 %) | 22/64 (34 %) (8/21, 14/43) | 33/126 | 2.38 s (2.13–3.64) | 2.73 s (2.23–5.56) |
| K | 14/41 (34 %) | 7/20 (35 %) (0/3, 7/17) | 15/31 | 2.15 s (2.08–2.67) | 5.05 s (2.37–6.45) |

Times are from the fall. No rescue, no snapped leash, no board outside. The least breath was 0.83 or more.

- **Joining over the deck does not by itself keep the board up on the Canyon.** On flat water, 0 of 8 first climbs between
  the ends went over. On the Canyon, many joins counted as over the deck are past the tail, because the reel brings the
  tail to his hand. Others have the body above a board that the white water holds 0.4–1.0 m under.
- **Predictions:**
  - Q1 holds (T 36 %, K 34 % from beside).
  - Q2 fails (34 % and 35 % from over the deck, against at most 10 %).
  - Q3 fails on its second part (25 % from over the deck on flat water).
  - Q4 holds (first climbs from beside: 48 of 54 with the reel, 19 of 24 swimming).
  - Q5 holds on T and fails on K (5.05 s).
  - Q6 fails (K 34 %, T 36 %).
  - Q7 holds.

## 3. Phase 2: the switch `?climbUnder=on`

**What it does** (`src/physics/BoardRecovery.ts`, `step` → `under` and `chestOver`; only between the grab and the climb):
- **The pull.** Once the hands have the board turned deck-up (`aligned`), the pull replaces the hold's spring: the hands pull the chest toward a point on the stringer, level. The point
  is the stringer at the chest's place along the board, kept 0.30 m inside the ends. The pull is a capped spring and
  damper (600 N/m, 80 N·s/m, at most today's `HOLD_IMPULSE` of 4 N·s per step).
  - It is horizontal, and its line passes through the stringer point as seen from above. The board takes the opposite
    impulse at that point, at the height of its centre, so the pull adds no roll couple to a level board (smoke 4 and 5, §A2).
  - The moment of the pull about the chest goes to the arms (`armsTake`), so the reaction is on his body.
- **The gate.** Today's gate (deck up, turning slower than 1.5 rad/s, in reach) must hold. In addition, the chest must be
  over the stringer (within 0.10 m across, 0.05 m below to 0.45 m above the deck, between the ends), and the body's
  centre of mass must be within the rails and the ends.
- **The fallback.** 0.5 s after the board is turned deck-up, today's gate alone is used. Both outcomes are counted (`underReport.joins`,
  `fallbacks`).
- **Unchanged:** the hands' couple, the hold before the board is turned, their caps, the climb path, the join, the prone balance, the plate law and
  the water.
- **The physical reason:**
  - A swimmer climbing from beside the rail loads one rail and rolls the board toward him. Part 5 found that every traced
    re-fall started 0.39–0.74 m off the stringer.
  - A surfer holding the board draws himself over it before pressing up. The switch does that with the hands he already
    has, within their caps.

**Results** (`out/lines-flat.txt`, `out/lines-T.txt`, `out/lines-K.txt`; falls distinct, paired fall by fall):

| line | flat (78 falls) | T (126) | K (31) |
| --- | --- | --- | --- |
| L1 climbs that went over, off → on (on at most a third) | 27/104 (26 %) → 0/78: **pass** | 74/208 (36 %) → 29/161 (18 %): **fail** | 21/61 (34 %) → 0/33: **pass** |
| L1 traced re-falls (none may re-fall) | both pass | T s2 w9 passes | K s2 w12 and K s3 w10 pass |
| L2 lie that held, median (on no later) | 4.98 → 4.18 s: pass | 2.73 → 3.05 s: **fail** | 5.05 → 2.67 s: pass |
| L2 first lie, median (at most 0.5 s later) | 3.89 → 4.18 s: pass | 2.38 → 2.83 s: pass | 2.15 → 2.67 s: **fail** (by 0.02 s) |
| L2 largest delay of one fall's lie that held (at most 1.0 s) | 1.33 s: **fail** | 5.87 s: **fail** | 0.80 s: pass |
| L3 nothing new fails | pass | pass | pass |
| L4 pull / hold / couple (largest impulse per step) | 4.00 / 2.49 N·s / 0.667 N·m·s | 4.00 / 4.00 / 0.667 | 4.00 / 2.26 / 0.667 |
| climbs begun over the deck / after the wait | 12 / 69 | 31 / 130 | 1 / 32 |

- **L4:** every impulse is within today's caps: the hold at 4 N·s per step, the couple at 40 N·m (0.667 N·m·s per step).
  The pull reaches its cap. Its reaction is on the board, and its moment is on the arms.
- **Where T still goes over** (A3, a look after the rows; `out/lines-T.txt`):
  - With the board more than 0.4 m under the surface at the join, 18 of 48 climbs went over (38 %). Today it is 20 of 52
    (38 %).
  - Nearer the surface, 11 of 113 went over (10 %). Today it is 54 of 156 (35 %).
  - The white water holds the board under while he is above it, and the switch does not change that. The brief says to
    report this, not change it. It looks like part 6's pair held about 1 m deep.
- **Why lies come later:** most climbs on the Canyon begin after the 0.5 s wait, not over the deck (R7). The wait costs up
  to 0.5 s, and a climb that still goes over costs a further 3–6 s. The worst case is T s2 `compress:left` w12. Today it
  climbs at once and lies at 2.05 s. With the switch on, it climbs after the wait, goes over, and
  lies at 7.92 s.
- **Phase 2 predictions:**
  - R1 holds.
  - R2 fails.
  - R3 holds.
  - R4 holds: the flat and T fail L2's third clause.
  - R5 holds.
  - R6 holds after A3's reader fix (the cut at the grab).
  - R7 holds.

## 4. Controls (`out/controls.txt`) and the stability report (`out/stability-*.md`)

- **C-off:**
  - Flat water, the switch off against phase 1: 120,034 of 120,034 rows equal.
  - Canyon `none:straight`, off against phase 1, on all seven shared seas: every row equal.
  - C1 off against part 5's `c1-off`: 260 of 260.
- **C-on:**
  - Flat water: the lie, settle and duck rows are equal (5,651 of 5,651). C1 on equals part 5's `c1-off` (260 of 260).
  - Canyon: every rider's rows equal today's up to the first grab, on all nine seas (1,560 riders).
- **C-catch** is not run. The switch acts only between the grab and the climb, and C-on covers the catch rows.
- **Stability report:** see §6.

## 5. The options (Vicente's call)

1. **Keep `?climbUnder=on` as a switch, as built.**
   - Flat water and K: no roll-overs.
   - T: half of today's.
   - Cost: the first lie comes about 0.3–0.5 s later in the median. A few falls lie later by more than 1 s, from the wait
     or from a climb that still goes over.
2. **Wait while the board is held under.** Add to the fallback: no climb while the board is more than 0.4 m under.
   - This is the only class left on T, but it is a new gate and is untested.
   - The 2026-10-29 level gate waited 2–16 s. The white water can hold the board under for over a second.
   - Cost: one more registered round on T and K.
3. **Leave the deep-board class to the water.** The board held under the white water belongs to the water law under
   white water: the plate law withheld from falls and climbs (open item 5), and part 6's pair held about 1 m deep.
   - That is the owner's call on the plate law, not this switch's.

## 6. The stability report (`out/stability-*.md`)

Run from the phase 2 bundle (`npm run report:stability`, `--jobs 3`): quick off, quick on (`--extra
'&cueLater=on&plantFloor=6&legTwist=braced&climbUnder=on'`), full off.

| run | group | balance falls (now / baseline) | wave | whitewater | lasted 5 s |
| --- | --- | --- | --- | --- | --- |
| quick off | tw-catch | 11 / 11 | 0 / 0 | 0 / 0 | 2 / 2 |
| quick off | tw-ride | 13 / 13 | 0 / 0 | 0 / 0 | 0 / 0 |
| quick on | tw-catch | 11 / 11 | 0 / 0 | 0 / 0 | 2 / 2 |
| quick on | tw-ride | 13 / 13 | 0 / 0 | 0 / 0 | 0 / 0 |
| full off | tw-catch | 11 / 11 | 0 / 0 | 0 / 0 | 2 / 2 |
| full off | tw-ride | 13 / 13 | 0 / 0 | 0 / 0 | 0 / 0 |
| full off | med | 16 / 16 | 14 / 14 | 3 / 3 | 6 / 6 |
| full off | big | 52 / 52 | 54 / 54 | 3 / 3 | 53 / 53 |

- **Regressions: 0 in each run.**
- **Exact match.** Every ride row equals the baseline's in every field: quick off 26 of 26, quick on 26 of 26, full off
  227 of 227. Off equals the baseline exactly.
- **Why the switch changes nothing here.** The report's rides end at the fall and have no swim back, so the switch cannot
  act. Quick on equals quick off row for row.
- **A full run with the switch on was not registered and was not run.**
- **Wall times.** The quick-off run was paused for a GPU timing window from 00:29 to 01:01 UTC. Its in-flight rides'
  wall seconds (`tw-ride:none:straight`, `tw-catch:hisway`, `tw-catch:twin`: 1959–1992 s) include about 32 minutes of
  pause. Their physics steps a fixed dt and is unchanged.

## 7. Tests

`npx vitest run src/ --exclude src/wave/SurfZoneSimulation.test.ts` (2026-12-12, at the phase 2 commit plus docs): 402 files passed, 37 skipped; 4,016 tests passed, 23 expected fails, 43 skipped. The solver is unchanged.
`src/physics/climbUnder.test.ts` covers four things:
- the switch's parsing and its online pin;
- off against on at the gate;
- the pull keeping momentum within its cap;
- the wait's fallback.

## Coordinator's review (Claude Opus 5.5), 2026-12-12, about 02:16 UTC

**Checked:**
- **The branch:** 92cedc71, the same as the remote. `src` differs from d522e11c only by the switch and its wiring (`BoardRecovery`, `RideSession`, `PhysicalMode`, `SurfZoneRunner`, `SurfZoneSimulation`, `main`) and the new test. With the switch absent, the recovery's options are as they ship.
- **The switch in the code:** once the board is aligned, `under` replaces `hold`. The pull is horizontal (`toward.y = 0`), capped at today's 4 N·s per step, and goes to the board through `applyImpulse` at the stringer, the same route today's hold uses. That route skips the water's added mass. The pull lies in the deck's plane, where a flat board's added mass is small, so this matters little here. It mattered for the hands that rolled a ridden board in 3.9q.
- **Recomputed from the saved rows** with the round's own tools, using the builder's exact arguments: `lines-flat.txt`, `lines-T.txt`, `lines-K.txt` and `phase1-bench.txt` are byte-identical.
- **The controls** (`controls.txt`): all pass.
- **The stability report:** 0 regressions in quick off, quick on and full off, each against the braced baseline.
- **The picture:** checked against the data.
  - The bars are the line files' counts: 27/104, 0/78, 74/208, 29/161, 21/61 and 0/33.
  - In the trace (`standing5:reel`, flat water), today's board peaks at 81.8° between the first climb (3.53 s) and the second (6.65 s). With the switch, after its climb at 4.00 s, it stays within 7.2°.
  - I relabelled it ("rolls to 82°", "within 7°", "the rider") and moved the switch's label clear of the dashed line (`tools/picture.py`).

**Read with care:**
- **Most climbs start at the 0.5 s fallback, not at the chest-over test:** 66 of 78 on flat water, 130 of 161 on T and 32 of 33 on K.
  - What cures the roll-over is the half-second pull, which brings the body's centre inside the rails. It is beside the deck at the join on 26 of 78, 35 of 161 and 10 of 33 climbs, against 88 of 104, 144 of 208 and 41 of 61 today.
  - No wait without the pull was run. Part 5's level wait, a different wait, cured flat water only.
- **The depth split on T is a look taken after the rows were read** (A3). Of the 29 climbs that still go over with the switch, 18 have the board more than 0.4 m under at the join. "Held under by the white water" is a reading, not a traced cause.
- **The registered verdict:** the switch fails its lines on all three waters: L1 on T; L2's largest delay on flat water and T; L2's held median on T; L2's first-lie median on K by 0.02 s. It stays a switch, and the options in §5 are his call.

**Living docs:**
- The inventory's state 6, §2 and §4 rows are edited on `claude/the-record`.
- How the Surfer Moves is not concerned: it names no part of the recovery or the climb.

— Claude (*coordinator, surfer track*)

## His pick and the round's close (Claude Opus 5.5, coordinator), 2026-12-12, about 11:47 UTC

- **His pick:** "As built (Recommended)", option 1 of §5. He answered by 11:38 UTC, relayed by the orchestration from its question card with the picture `part7-climb-back-on-roll-over.png`.
  - `?climbUnder=on` stays a switch, off by default, as built.
  - He was not asked whether to merge it into his ride build. I propose that to the orchestration with this close, and nothing merges before his word.
- **A correction:** the outcome paragraph at the top says L2 fails "on each water by one clause".
  - §3's table shows T failing two of L2's clauses: the held median (2.73 → 3.05 s) and the largest delay (5.87 s).
  - My review's verdict line has it right. My inventory row and consult-log entry had copied the outcome's phrase, and they are corrected on `claude/the-record`.
- **Part 7 is closed.** Part 6's phase 2 (a come-up after the far-out dive) still waits for his pick.
