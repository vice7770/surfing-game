# 3.9k part 5: the re-fall after climbing back on — registration

*Surfer-track builder, Claude Fable 5.2, xhigh effort, 2026-12-11. Branch `claude/climb-hold`, from `claude/ocean-states`
`d1a8471f` (part 4, the ocean states). Written about 14:58 UTC and committed before any registered run. The runs made
before it are in §7.*

**The owner's question** (Vicente's pick of about 14:18 UTC, "Re-fall after climbing"): after a fall the swimmer grabs the
board, climbs back on and lies down. In some cases he comes off again 0.1–1.0 s after lying down, and lies on for good only
at 5–7 s. Find why. Then fix it physically, behind a switch that is off by default, so he can ride it.

**The five re-falls part 4 traced** (seconds from the fall: lies down / off again / back on to stay):

| Case | Lies | Off | Stays |
| --- | --- | --- | --- |
| Canyon Big `vb`, T, seed 2, wave 9 | 3.2 | 3.8 | 6.4 |
| Canyon Big `vb`, K, seed 2, wave 12 | 2.2 | 3.2 | 6.7 |
| Canyon Big `vb`, K, seed 3, wave 10 (off again at 16.4 and 17.6 s too) | 2.4 | 2.5 | 5.2 |
| Flat, `standing5:reel` | 4.28 | 4.58 | 7.38 |
| Flat, `standing5:both` | 3.18 | 3.88 | 6.48 |

T is today's water; K is `&flowW=kinematic`. Flat is `PlaneWater`. Every Canyon fall used the `both` script (reel and swim).

## 1. The address and the harness

His address with the ride build's switches, as part 4:
`?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry`
(Canyon Big adds `&barBreak=vb`; K adds `&flowW=kinematic`).

The probe is part 4's (`../speed-read/speed-probe.ts`) with two additions, both off unless asked:
- **`CLIMB_DIAG=on`: read-only climb rows** on H1's falls and H2's tails.
  - `cj`, each climb on: the swimmer's place against the board just before the join, the board's state, the pair's
    momentum before and after.
  - `cs`, each separation after the first: the cause, the fall test, the limit, the body's and the board's state.
  - `cd`, every step from the first grab on: the body's place across and along the board, the contact, the water on the
    body, the board's roll and pitch ledgers.
  - The rows are read through wrappers that call the game's own functions unchanged. C-off checks this on rows.
- **`climbLevel` in `RIDER_KEYS`**, so the address's `&climbLevel=world|water` reaches the session.

## 2. Phase 1, the diagnosis: what is read

For each climb (`cj` to the lie, and 2 s on):
- **The join:** where the body's centre is in the board's frame (across `x`, height `y`, along `z`; the stringer is
  `x` = 0, the rail 0.23 m), the deck's tilt and which way (toward the swimmer: the rail on the swimmer's side is down),
  the roll rate, the pitch, the hold's length, whether the reel was in.
- **The climb:** the roll at 0.375 and 0.55 of the climb and at the lie; the lowest vertical part of the deck's normal
  (1 level, 0 on edge, −1 upside down); the share of the body's weight the water carries; the contact's load.
- **The release, if any:** the separation cause, the fall test (`flight` or `posture`), the limit that was acting
  (`flight`, `slip`, `tip`, `impact`), the code line, the time after the lie.

**A re-fall** is a separation within 2 s of a lie that followed a climb. **A capsize** is the deck's normal passing 60°
from the vertical (its vertical part under 0.5) between the join and 2 s after the lie.

## 3. Predictions (written before any Canyon climb row was read)

- **P1.** Each of the three Canyon re-falls is a capsize that starts during the climb. The rider is released as
  `lost board` by the posture test with the `flight` or the `slip` limit acting (`AttachedRider.finish`), with the deck
  past 60°. This is what both flat re-falls are (§7).
- **P2.** At the join of each Canyon re-fall the body's centre is at least 0.3 m off the stringer and the deck is tilted
  toward the swimmer by 8° or more. On the flat the two were 0.49 m with 14° and 0.55 m with 11°.
- **P3.** The Canyon climbs that hold start with the deck within 8° of level or tilted away from the swimmer, or with the
  body within 0.3 m of the stringer.
- **P4.** Seed 3's wave 10 on K (off 0.1 s after the lie, and again at 16.4 and 17.6 s) may be something else. I do not
  predict it.
- **P5, the switch.** With the climb waiting for a deck within 8° of level, no rider comes off within 2 s of a lie on the
  flat falls (seen, §7) or on the Canyon falls (not seen). On the Canyon the water's level (`water`) passes L1 and the
  world's (`world`) makes some first lies more than 0.5 s later, as the water there slopes.
- **P6.** L2's first clause fails on flat `standing5:both`: its first lie comes 0.60 s later (3.18 to 3.78 s), as seen in
  §7. The lie that holds comes 2.7 s sooner (6.48 to 3.78 s).

## 4. Phase 2, the switch: `?climbLevel=world|water`

**What was found on flat water (§7), which the switch answers.** Both flat re-falls are the pair rolling over during the
climb. The climb starts with the body beside the board and the deck tilted toward the swimmer. As the body comes across,
the roll grows by 25–45° toward the swimmer. From 11° and 14° that passes the prone balance's reach and the board goes
over. The same climb from a level deck ends inside the balance's reach.

**What changes.** Today the swimmer climbs once the hands have the deck up within about 32° (`CLIMB_UP`), the board
turning slower than 1.5 rad/s and the chest in reach (`BoardRecovery.step`). With the switch the deck must also be within
8° of level (`CLIMB_LEVEL`). The hands are already turning the board level (`BoardRecovery.align`); the swimmer only waits
for them. No force, gain, script or contact changes. Nothing holds him on.
- `world`: level is the world's horizontal.
- `water`: level is the water's surface under the board, the level the prone balance keeps (`PRONE_ROLL_SHIFT`).
- Off (anything else, and the online rooms): today's climb. Every default path is unchanged.

**The lines changed:** `src/physics/BoardRecovery.ts` (the gate, `level`), `src/physics/RideSession.ts` (the option, the
water's normal for `water`), `src/physics/wobbleKnobs.ts` (the probes' knob `climbLevelDeg`), and the switch's route
(`src/wave/SurfZoneSimulation.ts`, `src/wave/SurfZoneRunner.ts`, `src/game/PhysicalMode.ts`, `src/main.ts`),
`scripts/stability-ride.ts` (`RIDER_KEYS`), `src/physics/climbLevel.test.ts`.

**Which arm is named for Vicente.** The arm that passes L1 and L3 on every fall. If both do, the one whose first lies
come sooner. If neither passes L1 on the Canyon, phase 2 stops and the options go back with their costs.

**Not done here, by the brief:** the plate law stays off for climbs; the climb's script and the prone balance stay as
they are.

## 5. The lines (pass or fail)

- **L1.** With the switch on, no rider comes off within 2 s of lying down after a climb, on the flat falls
  (`standing5` and `prone-fling4` with `swim`, `reel`, `both`, on T and K) and on the Canyon `both` falls (Big `vb`,
  seeds 1–3, T and K). **L1b (added here):** on those falls no climb is a capsize (§2).
- **L2.** The first lie comes no more than 0.5 s later than today's on any fall. On the five re-fall cases the lie that
  holds comes sooner than today's.
- **L3.** Nothing new fails: every climb that completes today still completes; no rescue, no snapped leash, no lost
  board.

## 6. The controls (pass or fail)

- **C-off (the switch off is today's game).**
  - Flat: `off-T` and `off-K` against part 4's `h1-T` and `h1-K`: every row equal byte for byte, the climb rows
    (`cd`, `cj`, `cs`) and the wall-clock rows (`control`, `done`) left out. `c1-off` against part 4's `c1`.
  - Canyon: each sea's `off` file against part 4's file for that sea, the same rows left out. This also checks that the
    two more riders on the sea and the climb rows change nothing.
- **C-on (the switch changes only the wait before the climb).**
  - Flat: the lie, cruise, sprint and duck dive rows (`bare`, `duck`; `c1`) of `world` and `water` equal `off`'s.
  - Canyon: every row of `world` and `water` that is not a tail row (`sw`, `swx`, `cd`, `cj`, `cs`) equals `off`'s. These
    carry 3.9k's catch rows (part 4's C3 and C3b set), so the catch is reread with the switch on.
  - The change does not touch the prone body or its contact, so no further catch run is made.
- **The angle** (`KNOBS=climbLevelDeg=…`, flat falls): 4, 6, 10, 12, 14, 16 and 20°, to say how sharp 8° is.
- **The stability report** (`npm run report:stability`, one process at a time): quick with the switch off after the
  `src` change, then quick and full with the named arm, and full with it off before the hand-back. Off must equal the
  baseline exactly. On, every regression is reported and explained.
- **The tests:** `climbLevel.test.ts`, `BoardRecovery.test.ts`, `swimBack.test.ts`, then the whole suite before the
  hand-back.

A failed control stops the lines it anchors until it is explained.

## 7. Seen before this registration (disclosed)

**Part 4's rows:** the five re-falls' times above, and its `fw`, `fwx`, `sw`, `swx` rows. No climb row existed.

**Smoke runs, flat water only, from uncommitted bundles (14:26–14:55 UTC).** No Canyon run of any kind was made.
1. **The climb rows on the flat falls** (`FLAT_SEQ=fall`). The `fw` and `fwx` rows equal part 4's `h1-T`, 2,010 of 2,010.
   Eight climbs. Six hold. Two go over, the two flat re-falls:
   - `standing5:reel`, first climb: body 0.49 m off the stringer at deck height, deck 14° toward the swimmer. Roll 37° at
     0.375 of the climb, 52° at 0.55, past 90° before the lie, then upside down. Released 0.27 s after the lie: `lost board`,
     posture test, `flight` limit.
   - `standing5:both`, first climb: body 0.55 m off, near the tail, deck 11° toward. Roll 28°, 39°, 49° at the lie, then
     upside down. Released 0.68 s after the lie: `lost board`, posture test, `flight` limit.
   - The six that hold start with the body 0.08–0.19 m off the stringer, or with the deck within 4° of level, or tilted
     away (7° away with the body 0.49 m off: 22° toward at the lie, held).
2. **Four trial changes that were dropped** (none is in `src`):
   - *The deck's cut of a climbing part's buoyancy brought in with the rise:* both still went over. Not the cause.
   - *The rise starting later* (at 0.30, 0.375 and 0.55 of the climb, from 0.15): each setting saved one case and lost
     another.
   - *A wider balance reach while climbing* (0.15, 0.20, 0.25, 0.30 m, from 0.10): only 0.20 m held all six. A change to
     the prone balance, and not robust.
   - *The climb also waiting for a slower board* (0.75 rad/s, with the 8° level): six held, first lies 0.25–2.05 s later.
3. **The level gate.** Within 14°: `standing5:reel` still went over. Within 8°: six of six held.
4. **The switch as committed here** (`world` and `water`, one bundle from the uncommitted tree): off equals smoke 1's
   rows; `world` equals `water` on flat water; six of six hold at 4, 5, 6, 8, 10 and 12°. At 8° the first lies come
   0, 0.10, 0.15, 0.32, 0.13 and 0.60 s later (`prone-fling4` swim, reel, both; `standing5` swim, reel, both).

## 8. Jobs, processes, timetable

`jobs.txt`, run by `tools/queue.py` from `<scratch>/39k5`, bundles built by `tools/build.sh` from the committed state.
One game process of mine at a time (the coordinator's cap while 3.9q phase 22 runs). A file `<scratch>/39k5/HOLD` stops
new starts: on the coordinator's HOLD the running job finishes and nothing starts until RESUME.

| Batch | Jobs | Time |
| --- | --- | --- |
| A, flat | off, world, water on T and K (part 4's H1 sequence with the climb rows); C1 off, world, water; the angle sweep | seconds each |
| B, Canyon | Big `vb`, three riders on one sea (off, world, water), `TAIL=reel+swim:20`: T s2, K s2, K s3, then T s1, T s3, K s1 | 6 × about 15–25 min |
| C, stability | `jobs-stability.txt`, added with the amendment that names the arm | quick about 35 min, full about 2 h each, one process at a time |

## 9. Amendments

- **A1, 2026-12-11 about 15:00 UTC, before any Canyon job and before any registered row was read.** The climb rows gain
  three read-only fields, so the Canyon joins can be read against the water's level as the `water` arm reads it:
  `lw` (the deck's normal on the water's surface normal under the board; 1 is level with the water), `ws` (the surface's
  slope from the horizontal, degrees) and `rw` (the board's roll from the water's level, degrees). They come from one
  more read of the water (`sampleAt` at the board's place), in the probe only. C-off checks on rows that it changes
  nothing. Two flat jobs had run from the first bundle (`off-T`, `world-T`, 14:58:29–14:59:19 UTC). They were deleted
  unread and run again from the new bundle; the queue was held while it was rebuilt.
- **A2, 2026-12-11 about 15:03 UTC, before any Canyon job and before any registered row of the arms was read.** A third
  arm, `?climbLevel=rail`. Reading `off-T`'s climb table to test the reader (the only registered rows read so far; they
  equal smoke 1's), the joins that hold today are often pitched 9–29° and not rolled toward the swimmer. `world` and
  `water` read the deck's whole tilt, pitch included, so they also wait for those. `rail` reads only what the diagnosis
  names: the rail on the swimmer's side may not be more than 8° down from the water's level. A deck tilted away or
  pitched is climbed as today, and so is a board whose deck the chest is already over (`BoardRecovery.level`).
  - **P7 (before any `rail` run):** on the flat, `rail` holds all six climbs; the four falls that hold today keep
    today's rows exactly; the two re-fall cases' first lies come no more than 0.6 s later.
  - **The arm named for Vicente:** as §4, over the three arms.
  - **Jobs:** `rail-T`, `rail-K`, `c1-rail`, the angle sweep on `rail`; each Canyon sea carries four riders (off, world,
    water, rail). The flat jobs that had run from A1's bundle (`off-T`, `world-T`, and any other finished by then) were
    deleted and all run again from this one, so every registered row comes from one bundle.
- **A3, 2026-12-11 about 15:36 UTC, after T seed 2 and K seed 2 were read and before any row of K seed 3.** Phase 2
  stops, as §4 registered: no arm passes L1 on the Canyon.
  - T seed 2, wave 9: the deck is 2° from level when today's climb starts, so all three arms climb at the same instant
    and capsize the same way. P2 failed there, and P5.
  - K seed 2, wave 12: `world` capsizes. `water` and `rail` hold, with the first lie 1.67 s and 1.15 s later.
  - K seed 2, wave 11, which holds today: `world` capsizes twice. `water` rolls past 90° and comes off 2.4 s after its
    lie (outside L1's 2 s, inside L1b).
  - On the flat `rail` failed (P7): `standing5:both` capsizes twice at 8°.
  - **What still runs, as registered:** K seed 3, T seeds 1 and 3 and K seed 1, with the four riders. They serve
    Phase 1 (the third traced re-fall, the falls that hold) and say what the wait costs on the waves.
  - **What no longer runs:** the stability report with the switch. The switch is taken out of `src` at the round's end
    (it stays in the history, built at 310cc3e1), so no `src` or `scripts` line differs from the base at the hand-back.
    A quick report is run on that head for form.
  - **The hand-back** is Phase 1 and the options with their costs.

- **A4, 2026-12-11 about 16:28 UTC, after K seed 3, T seed 1 and T seed 3 were read and before K seed 1 has run.** What
  is left, and one control added before its run.
  - **The coordinator's HOLD** came at about 16:02:50 UTC. T seed 3 had started at 16:02:43 and finished at 16:16:30.
    Nothing started after it. K seed 1 runs at RESUME, from A2's bundle like every other registered row.
  - **The switch is out of `src`** since `749d39a4` (15:51:17 UTC): `git diff d1a8471f -- src scripts` is empty.
  - **C-head, a control on that head (new, pass or fail).** A probe bundle built from the head runs the flat `off-T` job
    once. Every row must equal the registered `off-T` file's, the wall-clock rows (`control`, `done`) left out. It says
    the game at the hand-back is the game part 4 measured.
  - **The quick stability report on the head** runs as A3 said, one process at a time, after C-head. It must equal the
    baseline exactly, as the base does.
  - **Readers written after rows were read** (no run): `tools/today.py`, `holds.py`, `ledger.py`, `window.py`, `sweep.py`
    and `separates.py`. The last one is a look that was not registered: which reading at the join separates the climbs
    that went over from those that held. It is reported as such.
  - **P3, read strictly:** T seed 3 wave 12 starts 0.45 m off the stringer with the deck 8.1° toward the swimmer and
    holds. P3 said a climb that holds starts within 8°.
