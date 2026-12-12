# 3.9k part 7: board under, then climb — registration

*Surfer-track builder, Claude Opus 5.5, high effort, 2026-12-11. Branch `claude/climb-under`, from `claude/climb-hold`
`5ab6d687` (part 5's head). Written about 22:35 UTC and committed before any registered run. The work order is `BRIEF.md`
in this folder. The run made before this registration is in §7.*

**The owner's question.** After a fall the rider grabs the board and climbs on from where his body is. From beside the
board the climb rolls the board over in a fair share of climbs and he comes off again (part 5). His choice (about 17:35
UTC): **"Board under, then climb"**: the hands bring the board under his chest first, judged on 30 or more climbs per water.

## 1. The address, the waters and the harness

His address with the ride build's physics switches, as parts 4 and 5:
`?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb`.
K adds `&flowW=kinematic`. The ride build (`claude/ride-look-legs` bd2af277) adds only drawn switches, absent here.

**Three waters:**
- **Flat** (`PlaneWater`, 20 m deep), on T's address. Part 5 found T and K give the same flat rows, so K is not run on
  the flat.
- **Canyon T**, Big swell, `barBreak=vb`, seeds 1–4.
- **Canyon K**, the same with `&flowW=kinematic`, seeds 1–4.

**The probe** is part 5's (`../speed-read/speed-probe.ts`, `CLIMB_DIAG=on` for the climb rows `cj`, `cs`, `cd`) with one
addition, read and drive only: **`FLAT_SEQ=…,bench`**, falls from a ride on still water.
- His rider is placed standing at 4, 5 or 6 m/s, the stick held at −1, 0 or +1 (`R`, `C`, `L`) for 0.3, 0.5 or 0.8 s,
  then let go (`separate('balance')`) if still on. A ride that falls by itself first is kept and marked (`fellOwn`).
- Each fall is followed for 20 s by `swim`, `reel` or `both` (part 4's swim-back scripts, `oceanInput`).
- 27 falls × 3 scripts = 81 followed falls. The segment is named `s<speed><R|C|L><hold>:<script>`.
- `FLAT_SEQ` without `bench` writes exactly part 5's rows; the C-off control checks this on rows.

**The Canyon falls** are part 4's H2 and part 5's (`TAIL=reel+swim:20`, `PRONE=on`), with every standing script on the
sea instead of `none:straight` alone, so each sea gives many more falls from a ride:
`none`, `compress`, `crouch` and `snap`, each `:left`, `:right`, `:straight` (12 riders per wave, no twin), stick 1 s,
hold 5 s. The riders read the water and never push it (`addReaction` is a no-op), so each rider's rows are independent of
the others on the sea (part 5's C-off found this on rows).

## 2. Phase 1, the climb bench: what is read

Every climb is read by part 5's `climbs.py` (unchanged): the body's centre and chest at the join in the board's frame
(across `x`, the stringer 0, the rail at 0.23 m; along `z`), the deck's roll toward him at the join (`tw`), the largest
roll to 2 s after the lie (`rMax`), whether the deck's normal passed 60° from the vertical (**went over**, `capsize`), the
first lie, the lie that held, and any release within 2 s of lying (**re-fall**).

**Beside or over the deck:** the body's centre at the join more than 0.23 m from the stringer (past the rail) is
**beside**; within it is **over** (part 5's split, §3.5).

**What phase 1 gives, per water:**
- the share of climbs that go over, from beside the deck and from over it, all climbs and first climbs apart;
- the falls with a re-fall within 2 s of a lie;
- the median and the range of the time from the fall to the first lie and to the lie that holds (from the fall's
  separation);
- the falls that never lie within the 20 s, and any rescue, snapped leash or lost board;
- by script on the flat (`swim`, `reel`, `both`) and by the stick on the Canyon.

**A fall from a ride** is a tail whose rider stood (`stood` 1) on the Canyon, and every bench fall on the flat.

## 3. Predictions (written before any registered row exists)

- **Q1 (p 0.7).** On each Canyon water, 15–45 % of the climbs that start beside the deck go over.
- **Q2 (p 0.7).** On each Canyon water, at most 10 % of the climbs that start over the deck go over.
- **Q3 (p 0.6).** On the flat bench, 20–60 % of the climbs from beside the deck go over, and at most 10 % from over it.
- **Q4 (p 0.75).** With the reel in (`reel`, `both`), more first climbs start beside the deck than with `swim` alone.
- **Q5 (p 0.6).** On each Canyon water the median time from the fall to the lie that holds is 2.5–5 s.
- **Q6 (p 0.55).** K's share of roll-overs from beside the deck is higher than T's.
- **Q7 (p 0.95).** C-off passes on every shared fall.

## 4. Phase 2, the switch (designed after phase 1; registered in a dated amendment before its rows)

**The switch:** an off-by-default option on the rider-switch pattern (`surfZoneConfigFor`, `RIDER_KEYS`), named in the
amendment (the brief suggests `?climbUnder=on`). With the board in hand and turned deck-up (`BoardRecovery.aligned`), the
hands bring the board under the chest before today's climb begins.
- **Only through the existing hands:** the servo couple (`turn`, capped at 40 N·m) and the hold (`hold`, each impulse
  capped at 4 N·s), with every force's reaction on the body. No new force without a reaction, no teleport, no rule that
  holds him on.
- **The amendment registers:** what counts as "under", the hold's target, the wait, and what happens when the hands
  cannot bring the board under within a registered time (a fallback to today's climb, counted in every line).
- **Stop and hand back the options with their costs** if the fix needs the plate law, a new climb path, a two-body climb,
  a change to the prone balance's design or a force beyond the hands' caps.

## 5. The lines for phase 2 (pass or fail; the amendment may tighten them, never loosen them)

All compare the switch on against the switch off on the same falls (phase 1's rows are the switch off).
- **L1, roll-overs.** Per water, the share of climbs that go over is at most a third of the switch-off's; none of part
  5's five traced re-fall cases (flat `standing5:reel` and `:both`; T seed 2 wave 9, K seed 2 wave 12, K seed 3 wave 10,
  all `none:straight`) comes off within 2 s of lying.
- **L2, time.** Per water the median time from the fall to the lie that holds is no later than the switch-off's; the
  median first lie no more than 0.5 s later; no fall's lie that holds more than 1.0 s later.
- **L3, nothing new fails.** Every fall that lies on with the switch off also lies on with it on, within 20 s; no rescue,
  no snapped leash, no lost board, no breath run out.
- **L4, the hands stay physical.** The couple and the hold within today's caps; every force on the board with its
  reaction on the body. The largest of each is reported.

## 6. The controls (pass or fail)

- **C-off, phase 1.** The flat run's `bare`, `duck` and `fall` rows equal part 5's `off-T` byte for byte, the wall-clock
  rows (`control`, `done`) left out. On each Canyon sea part 5 ran (T and K seeds 1–3), every row of the `none:straight`
  rider (rows with `script` `none:straight`) equals part 5's `off` file's rows, in order.
- **C-off, phase 2.** With the `src` change built and the switch off, the flat run equals phase 1's flat run byte for
  byte; on the Canyon the amendment names the rows checked.
- **C-on.** With the switch on, the lie, cruise, sprint and duck dive rows (`bare`, `duck`; part 4's C1) equal the switch
  off's. On the Canyon every rider's rows equal the switch off's up to its first grab. The duck dive's hand-back
  (`RideSession.backOver`) is not touched.
- **C-catch.** Run only if the change touches the prone body or its contact (part 4's C3/C3b).
- **The stability report** (`npm run report:stability`): quick after the `src` change and full before the hand-back, with
  the switch off (must equal the baseline exactly); with it on, every regression reported and explained.
- **The tests:** `npx vitest run src/` without `src/wave/SurfZoneSimulation.test.ts`.

## 7. Seen before this registration (disclosed)

- Part 5's rows and write-up (all of its `out/`).
- **One smoke run** (22:31:43 UTC, about 26 s): the flat `bench` from an uncommitted bundle, to check that the new
  sequence runs. Only the count of rows was read (81 `fwx`, 107 `cj`); no climb, lie or roll was read, and the file was
  deleted.

## 8. Jobs, processes, timetable

`jobs.txt`, run by `tools/queue.py` from `<scratch>/39k7`; the bundle built by `tools/build.sh` from the committed state.
At most 3 game processes of mine (`<scratch>/39k7/caps`); nothing starts while `<scratch>/39k7/HOLD` exists.

| Batch | Jobs | Time |
| --- | --- | --- |
| P1-flat | `FLAT_SEQ=bare,duck,fall,bench` on T | about 1 min |
| P1-canyon | T s2, K s2, K s3, T s1, T s3, K s1, T s4, K s4; 12 riders each | 8 × about 20–30 min, 3 at a time |

## 9. Amendments

- **A1, 2026-12-11 about 23:00 UTC, after the flat run and Canyon K seeds 2 and 3 and T seed 2 were read; before T seeds 1
  and 3, K seed 1 and seed 4 have finished.** Two readings, both of how falls are counted; no run changes.
  - **Distinct falls.** On the Canyon the riders of one stance that fall before the stick turns (at 1 s) fall alike
    under `:left`, `:right` and `:straight`, climb for climb. A fall equal to an earlier one in the same file (every
    climb's join time, the body's place and the deck's tilt) is counted once (`tools/bench.py`, `distinct`). Raw counts
    are printed beside. On the flat the bench's left and right falls are near-mirrors but not equal, and are kept.
  - **Over the deck, split.** Many Canyon joins inside the rails are past the tail (the reel brings the tail to his hand):
    the body's centre 1.1–1.5 m from the middle, the tail at 0.89 m. "Over the deck" (registered, §2) is kept as it is
    and also split into **between the ends** and **past an end** (`END` = 0.889 m). Phase 2's gate (A2) asks for the
    chest between the ends.
  - **C-off so far** (`tools/coff.py`): flat 14,502 of 14,502 rows; `none:straight` rows of K seed 2 10,547 of 10,547,
    K seed 3 7,614 of 7,614, T seed 2 19,566 of 19,566.
- **A2, 2026-12-11 about 23:30 UTC: phase 2's switch, `?climbUnder=on`. Written after phase 1's flat run and six of its
  eight Canyon seas were read (T seeds 1–3, K seeds 1–3), and after smoke runs of the switch on the flat (below);
  committed before any registered phase 2 row and before seed 4's rows were read.**
  - **What phase 1 showed before this** (full counts in the README): on the Canyon a join with the body's centre inside the
    rails rolls over about as often as one from beside the deck (T: 21 of 61 against 51 of 135; K: 7 of 16 against 10 of
    34), unlike part 5's 2 of 26. Those joins are often past the tail, or with the body above a board 0.4–1.0 m under.
  - **The switch** (`BoardRecovery`, `climbUnder`; `RideSessionOptions.climbUnder`, `SurfZoneConfig.climbUnder`,
    `climbUnderSwitch` in `PhysicalMode.ts`, the runner, `main.ts`'s online pin, `RIDER_KEYS` in
    `scripts/stability-ride.ts` and the probe). Off (anything but `on`, and online), today's recovery: the `src` diff
    leaves every default path's arithmetic as it is (two read-only maxima are recorded in `underReport`).
  - **What it does.** Once the hands have the board deck-up and turned (`aligned`), today's hold (the chest kept 0.35 m
    from the board's nearest point) is replaced by **the pull under**: a spring and damper in the horizontal plane between
    the chest and its place over the stringer at the chest's own station along the board (kept 0.3 m inside the nose and
    tail), 600 N/m and 80 N·s/m, **each impulse within the hold's cap (4 N·s)**. The chest takes the pull; the board takes
    the opposite at its stringer, at that station, at its centre's height. Seen from above the two act on one line; the
    couple from their different heights goes through the arms (`armsTake`, as the old mount's pull). The hands' couple
    (`align`, 40 N·m) runs as today. No other force, no teleport, nothing that holds him on.
  - **The gate ("under").** The climb begins at the first step that today's climb gate passes (deck up within about 32°,
    the board turning under 1.5 rad/s, the chest in reach) **and** either the chest is over the deck (within 0.10 m of the
    stringer, from 0.05 m under the deck's top to 0.45 m over it, between the ends) with the body's centre of mass within
    the rails and between the ends, **or** 0.5 s have passed since the hands had the board turned (**the fallback**:
    today's climb from where the body is, after the pull). Both are counted per climb in the `cj` row (`ur`, and
    `tools/climbs.py`'s `how`: `over` or `wait`) and reported in every line.
  - **L4's numbers:** the pull's largest impulse (cap 4 N·s), the hold's (cap 4 N·s), the couple's largest angular impulse
    (cap 40 N·m × 1/60 s = 0.667 N·m·s), from `underReport`.
  - **Smoke runs before this amendment (disclosed; flat bench and part 4's `fall` segments only; uncommitted bundles,
    23:16–23:23 UTC; no Canyon run with the switch).** Against phase 1's flat rows:
    1. Pull toward a place over the deck, pressing down too (target 0.02 m over the deck plus the chest's radius), hold
       gains (150, 40), gate on the chest within the rails, wait 1 s: 50 of 132 climbs went over (off: 27 of 107).
    2. As 1, gate on the chest within 0.10 m and the body's centre within the rails: 42 of 123 went over; when the gate was
       met, 3 of 39; after the wait, 39 of 84.
    3. As 2 with 600 / 80: 36 of 116; the board pressed 0.3–0.6 m under and rolled over with him above it.
    4. As 3, the pull's vertical part removed (pull and reaction not on one line from above): 1 of 81; one fall never
       climbed (the arms' couple turned the swimmer about the vertical and the held board spun with him).
    5. The pull as registered here (level, one line from above), wait 1 s: 0 of 81; first lie median +0.63 s.
    6. As 5, wait 0.5 s: 0 of 81; the lie that held, median 4.20 s against 4.98 s; first lie median 4.20 s against
       3.92 s; the largest delay of one fall's lie that held 1.33 s (L2's third clause fails on 4 falls); L3 passes.
    7. As 5, wait 0.3 s: the same counts, largest delay 1.33 s. The 0.5 s of arm 6 is registered.
  - **Predictions, phase 2:**
    - **R1 (p 0.85):** the flat passes L1 (seen in smoke 6).
    - **R2 (p 0.5):** Canyon T passes L1 (at most a third of today's share of climbs that go over).
    - **R3 (p 0.45):** Canyon K passes L1.
    - **R4 (p 0.6):** L2's third clause (no lie that held more than 1.0 s later) fails on at least one water.
    - **R5 (p 0.6):** L3 passes on every water.
    - **R6 (p 0.95):** C-off and C-on pass.
    - **R7 (p 0.7):** on the Canyon most climbs begin after the wait (`wait`), as on the flat (69 of 81 in smoke 6).
  - **The runs** (`jobs-p2.txt`, one bundle built from this commit):
    - Flat: the switch off (C-off: every row equals phase 1's `p1-T`) and on; C1 off and on (C-on; C-off against part 5's
      `c1-off`).
    - Canyon: the seven seas with falls from a ride (K seed 1 had none), the switch on with all 12 scripts, and off with
      `none:straight` alone (C-off: its rows equal phase 1's `none:straight` rows).
    - **K seeds 5 and 6** run (both arms, all scripts; their off rows join phase 1's bench) only if K has fewer than 30
      distinct falls from a ride after seed 4. The gate file `<scratch>/39k7/gate-K56` is written from seed 4's count
      before any phase 2 Canyon row is read.
    - The stability report, one at a time: quick off, quick on, full off.
  - **C-catch** is not run: the switch acts only between a grab and the climb (`BoardRecovery`), not on the prone body or
    its contact. The catch rows of the seven seas (C-on: each rider's rows equal off's up to its first grab) cover it.
  - **The arm named for Vicente:** this one switch. If it fails a line on a water, the lines and the options go back.

- **A3, 2026-12-12 about 00:25 UTC, after every phase 2 Canyon sea was read; before the stability report's rows.** Readings
  only; no run changes. These are looks taken after the rows were seen, and are reported as such, not as registered lines.
  - **The gate file** was written at 23:29:12 UTC on 2026-12-11 from seed 4's count (K: 24 distinct falls from a ride, seed 4
    adding none), before any phase 2 Canyon row was read: `run`. After seed 5 K has 31; seed 6 adds none.
  - **C-on's cut at the grab** (`tools/con.py`): `swx`'s `grab` is rounded to the millisecond, so the row at the grab's
    step (t 0.3167 for a grab of 0.317) was compared as a row before the grab, and 13 riders of 540 differed there. The cut
    is now half a step before the grab. No other change; every rider then passes.
  - **The board's depth at the join** (`tools/lines.py`): the climbs are also split by the board's depth under the surface
    at the join (`depth`, more than 0.4 m or not), to read the T climbs that still went over with the switch on.
  - **Distinct falls in `lines.py`** use bench.py's `distinct` on today's falls (A1's rule) on every water, the flat
    included.
