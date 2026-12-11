# 3.9k part 6, the far-out duck dive on the big wave: registration

*The builder (Claude Opus 5.5, xhigh), surfer track, 2026-12-11, written from about 17:40 UTC, before any registered run.
Branch `claude/duck-far` from `claude/climb-hold` 5ab6d687 (whose `src` and `scripts` equal part 4's d1a8471f). The work order
is `BRIEF.md` in this folder. Phase 1 is a measurement: no `src` line, no default and no fix changes.*

[M] is read from code or rows, [I] is inferred. T is today's water; K is the same address with `&flowW=kinematic`.

## 0. The coordinator's checkpoint (dated note)

**2026-12-11, about 17:50 UTC, the coordinator's addendum to the brief.** Vicente's order, confirmed at about 17:35 UTC, is
the duck dive measurement, then the climb fix. So this round **stops after phase 1 and hands back** (the brief's §8 items 1,
2, 4 and 5, with the picture and plain lines for phase 1), even if a small fix follows. **No phase-2 switch is built.** Phase 2
resumes only by the coordinator's message, after the climb fix has had the ocean slot. The hand-back names the fix I would
build, with its lines and its cost. Everything else in the brief stands.

## 1. What phase 1 must answer

1. Whether the far-out dive's nose-up (part 4: +43–48° at 0.3 s on the Canyon, against −1 to −5° on flat water) is the face's
   slope or the dive's own forces, and which term.
2. What ends the far-out dives (part 4: none handed back).
3. Whether any start of the dive keeps the board and hands back today.

## 2. The address and the waters

`?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb`,
the Canyon (B), Big, tide mid, calm, as part 4's H3 (`physicalSettingsFor('canyon', big, mid, calm, midday)` through
`surfZoneConfigFor`; his rider's options through `RIDER_KEYS`).

**T and K as separate processes, as part 4 (the brief).** K's process has `&flowW=kinematic` added to the address, so the
runner's own water is K's. The harness can also add a K view to a T process (`--waters T,K`, a second
`PhysicalSurfWater.forSimulation` of the same sea with `flowW: 'kinematic'`); that served the smoke runs only (§10) and is
not used by any registered run.

## 3. The harness (`duck-far.ts`, in this folder)

A copy of part 4's H3 (`../ocean-states/duck-ocean.ts`), always on the ocean. Part 4's meeting procedure is kept as it was:
the paddlers spawn 25 m inside the break point (`runner.focus`), heading out to sea, paddling; the dive is a 1.5 s press
started when the broken water (breaking ≥ 0.3, looked for up to 20 m seaward in 0.5 m steps) is `diveAt` m away; a paddler is
measured 4 s after the broken water reaches it (0 m); the setback is part 4's (against the same inputs on still water); the
lip strikes the paddlers as in part 4; a paddler that comes off swims back with part 4's `both` script.

**What is new.**
- **The yield.** Part 4 spawned one set of six paddlers at a time and waited for all six (or 40 s). On Big, the broken water
  rarely reaches the far-out place: the smoke survey (§10) found no breaking between 40 m outside and 40 m inside the break point in
  the first 15 s of seed 1, and part 4 met it once per water in 9 min of sea. So:
  - **The chain:** part 4's episodes, one chain per water, its six variants, exactly as part 4 ran them (control C1).
  - **The staggered sets:** a new set every `--every` s of sea, from that time on, each on its own 40 s clock, each paddler
    measured by part 4's rule. A staggered set holds the four far-out ways at part 4's places and the sweep (below), per
    water: 18 paddlers. It leaves out the inside pair, which the chain keeps. Several sets meet the same wave at different
    points of their paddle out. Every meeting is reported with its set, its spawn time and its hit time, and the distinct
    waves are counted (§5).
- **The timing sweep (D2):** five more far-out paddlers in each staggered set, in the on-time lane (along −2 m), the dive
  started at 0.3, 1, 5, 9 and 15 m (`sweep … m`). With the on-time way (2.5 m, the same lane) the sweep has six starts.
- **Part 4's clock.** A paddler's time while it is measured is its inputs' count times the step, as part 4's
  (`inputs.length × STEP`): the press's 1.5 s and the 4 s measure compare against it. (A summed clock ends the press one
  step later: 91 summed steps less one give 1.4999999999999996 s, still pressing; §10.)
- **The paddlers stay ghosts** (part 4's premise): their reactions never reach the sea and the lip's parcels keep their
  speed, so adding sets changes neither the sea nor part 4's chain (seen in the smoke, §10).
- **The measures (§5)** for every far-out paddler, and the summaries for the inside ones. The chain's paddlers also
  write the series rows, for control C1.
- **The sea survey:** the breaking, the surface and the flow along the travel line through the break point, from 40 m
  outside to 80 m inside, every 0.25 s.
- **Flat water (D3, `--flat`):** part 4's four H1 duck cases (`PlaneWater` 20 m deep; 2 s lying, or 2 s lying and 4 s
  paddling; the press held 1.5 or 3 s; 10 s after), with the same measures. On `PlaneWater` K is T by construction (part 4's
  C2: 7,663 of 7,663 rows equal), so it runs once.

**The ledger, read only.** `BoardBody.pitchLedger = true` for the process: the board's own pitch ledger (step 3.8l, about its
centre of mass, about its lateral axis, + lifting the nose), a measurement switch the solve never reads
(`BoardBody.ts:425–431`). Hooks on each paddler's objects call the game's own method with the same arguments and only read:
- `BoardBody.pitchPatch` and `resolveBed`: the ledger's `pressure` split into the **hull law** and the **plate's cross-flow
  drag** (`hullForces.ts:443–448`: `kd·|v_n|·v_n` with `kd = ½ρ·A·deep·(C_D90 − C_n)`), explicit at each patch, implicit from
  the same substep's solve (`rhs`) and the plate's share of each patch's damping (`2·kd·|v_n|·h`);
- `BoardBody.applyImpulse`: every impulse after the board's step, booked by who gave it: **press**, **knee**, the **chest's
  rope**, the **hands' ropes**, the **balance across** and **along** (`DuckingBody.rope`, `balance`, `shove`, and
  `DuckingBody.step`'s own press and knee, told apart by where they act), the **body's contact** (`DetachedSurfer.resolveBoardContact`)
  and **other**.

## 4. The drives

| drive | what | seeds | sea | waters |
| --- | --- | --- | --- | --- |
| D1 | the far-out meeting: on top, on time (2.5 m), early (9 m), late (0.3 m) at part 4's places; the inside pair (15 m further in) in the chain | 1, 2, 3 | 10 min each | T and K, one process per water and seed |
| D2 | the sweep: 0.3, 1, 5, 9, 15 m in the on-time lane | the same runs | | |
| D3 | flat water, part 4's four cases | — | — | T (= K) |

- **Staggered sets every 4 s** (`--every 4`), the chain beside them.
- **If M1 is not met on T's seeds 1–3** (§6), seeds 4, 5 and 6 run on both waters with the same commands (the jobs file's
  gate). T's rows decide, as they come first and K meets the same broken water (part 4's meetings per seed were equal on
  the two waters). The rows are pooled with the first three. No other change.

## 5. The measures

**Clock (part 4's convention).** A row at time `t` holds the state after the step that starts `t` after the press (divers)
or after the broken water's arrival (on top). The first dive row, `t = 0`, is after the first ducking step. "Before the press"
is the state just before that step.

**For every far-out paddler** (series rows every 3rd frame from 2 s before to 8 s after; a summary each):
- **The wave at the press:** the broken water's distance (0.5 m steps); the breaking under the board's middle; the surface's
  slope along the board (the chord between the surface over its nose and over its tail, + rising toward the nose); the
  water's velocity at the nose, middle and tail stations (at the bottom, or 5 cm under the surface if the bottom is out),
  vertical and along the waves' travel; the board's ground speed, its speed through the water (5 cm down), its speed along
  the travel; whether the lip struck the body in the 2 s before.
- **The board:** its pitch in the world, and **against the local surface** (the world pitch less the chord's slope), before
  the press and at 0.1, 0.2, 0.3, 0.5 and 1.0 s; the pitch rate (about its lateral axis); the roll and the roll rate's sign
  flips per second of press (all, and "large", past 0.5 rad/s); the nose's, deck's and tail's depth under the local surface,
  the deepest of each while ducking, and which went 5 cm under first.
- **The ledger:** each term's mean moment, N·m, over −0.5–0, 0–0.1, 0.1–0.2, 0.2–0.3, 0.3–0.5 and 0.5–1.0 s:
  - water: hull law, plate drag, added mass, radiation, buoyancy, friction, bed, fins, rails, froth, suction, the gyroscopic
    term, and the ledger's own residual (`rider`: the rigid rider's coupling before the press; nothing after it);
  - the dive: press, knee, chest's rope, hands' ropes, balance across, balance along, contact, other.
  - **Closure:** the board's measured `I·Δω` on the axis over each session step (`I` at the step's end, from its own
    orientation and inertia) against the sum of every booked term. And a check of the split: the hull law plus the plate equals
    the ledger's `pressure` (`presCheck`).
  - **Not exposed by the code:** the hull law's own parts (its dynamic lift, its implicit damping and its pressure
    distribution) are one term; the added mass's two-sided share under the plate is not split from the one-sided; the
    swimmer's own water forces act on the body, not the board, and appear here only through the ropes and the contact.
- **The end:** hand-back (lying again from `climbOn(true)`), **time-out** (let go and not back within 6 s: a release plus a
  grab, whether or not the grab holds), or **grip lost** (the hands lose the board before the time-out). *Part 4's labels read
  a time-out whose grab failed as "grip lost"; part 4's T on-time row is such a time-out (it ends 6.00 s after letting go).*
  For a dive that does not hand back: how long, from the release's end (press and knee under 0.05), each of `backOver`'s four
  tests failed (`depth` ≤ 0.45 m, `up` ≥ 0.82, `rate` ≤ 1.5 rad/s, `chest` over the deck), and their failing shares over the last
  second. The setback; the lowest breath; the join speed; the lie after it (time; the median pitch and largest roll over the
  next 2 s); any re-fall within 2 s of lying.

**The inside paddlers:** the summary only (setback, kept, depth, end, timing).

**Counting meetings.** A far-out meeting is a far-out paddler measured by part 4's rule (the broken water reached it, 4 s
passed). M1 counts them per way (on top; on time; early; late) and water, across seeds, the chain's and the staggered sets'
together. **Distinct waves:** far-out meetings of one seed whose hit times lie within 8 s of the previous one are one wave.
The sweep is counted per start distance.

## 6. The lines

**Phase 1** (the brief's; tightened where marked):
- **M1:** at least 12 far-out meetings per way per water, across at least 3 seeds. The yield and the distinct waves are
  reported per way and water.
- **M2:** every far-out dive has the measures above. **The closure (registered):** in at least 95 % of a far-out dive's
  windows, |measured − booked| ≤ max(2 % of the sum of the terms' absolute values, 0.5 N·m). **The split check:**
  |`presCheck`| ≤ 10⁻⁴ N·m·s in every window. A window outside is named with its gap.

**Phase 2:** not run in this round (§0). The brief's F1–F4, C-off, C-on, C-catch and the stability report stand for it.

## 7. The controls (pass or fail)

- **C1, the chain is part 4.** For each water, every result of part 4's H3 (`<scratch>/39k4/runs/duck/{T,K}-s{1,2,3}.json`,
  seeds 1–3, 3 min) is reproduced by this round's chain on the same seed, variant and order: the setback within 10⁻⁶ m, the
  depth within 10⁻⁶ m, kept and the fall cause equal. Part 4's dive rows (`dv`, far-out and inside; the first dive of each
  variant) equal this round's at their shared frames (pitch, roll, depths, the bottom's heights, vertical speed, surface,
  speeds, breaking: within 10⁻³; the roll rate within 10⁻², the rows' rounding). Results measured after part 4's 3 min are
  not compared. This tests at once the harness copy, the K address, the clock, and that the ledger switch, the hooks and
  the added sets change nothing.
- **C2, flat.** D3's rows equal part 4's H1 `dk` rows (`<scratch>/39k4/runs/flat/h1-T.jsonl`) at every shared frame (pitch,
  roll, roll rate, the deck's depths, vertical and ground speed); the ends, depths and pitch at 0.3 s equal part 4's D2 flat.
- **A control that fails** holds the rows it anchors (C1: D1 and D2; C2: D3) until it is explained.

## 8. Predictions (before any registered row)

| unknown | prediction | P |
| --- | --- | --- |
| the 43–48° | in most far-out timed dives the board turns more than 20° against the local surface by 0.3 s: the dive's dynamics, not the face's slope | 0.75 |
| | in most far-out timed dives, the term with the largest nose-up mean over 0–0.3 s is the **hull law** | 0.45 |
| | … the hands' ropes or the press | 0.20 |
| | … the added mass or radiation | 0.10 |
| | … the contact or the knee | 0.10 |
| | none of these | 0.15 |
| the water at the meeting | in most far-out meetings, just before the press, the board already moves shoreward (along the travel) at more than 3 m/s and through the water at more than 3 m/s | 0.60 |
| | in most, the breaking under the board at the press is under 0.3 (the crest breaks up the face, not under the board) | 0.70 |
| | in most, the lip struck the body in the 2 s before the press | 0.35 |
| timing | some start (sweep or the four ways) hands back in at least half its meetings on one water | 0.30 |
| | no far-out start hands back in more than a quarter of its meetings | 0.50 |
| the ending | most far-out timed dives end in a time-out | 0.60 |
| | … in a lost grip | 0.30 |
| | … in a hand-back | 0.10 |
| | the test that fails longest after the release: `up` 0.35, `chest` 0.30, `depth` 0.25, `rate` 0.10 | |
| the controls | C1 passes on both waters | 0.85 |
| the yield | M1 is met on seeds 1–3 | 0.50 |

The ledger is also read leaving out the added mass and the radiation (the water's answer to the board's own turning), and
as the dive's forces together against the water's: reported, not predicted.

## 9. Jobs, processes, timetable

`jobs.txt`, run by `tools/queue.py` from the bundle `tools/build.sh` makes from the committed state. At most 3 of mine
(`<scratch>/39k6/caps`), none started that takes the machine above 8, none started while `<scratch>/39k6/HOLD` exists.

| job | command | wall [I] |
| --- | --- | --- |
| flat | `duck-far.mjs --flat` | seconds |
| T s1–s3, then K s1–s3 | `duck-far.mjs --seed N --minutes 10 --every 4 --sweep --survey … --ocean '<the address' tail>[&flowW=kinematic]'` | about 1.3 h each, three at a time |
| T and K s4–s6 (gated on M1) | the same | the same |

The gate file `<scratch>/39k6/gate-m1` is written after T's seeds 1–3 are read: `skip` if M1 is met on them, `run` if not.

Runs, rows and bundles stay in `<scratch>/39k6/`. The readers, `tools/controls.py` (C1, C2) and `tools/read.py` (the
tables), are committed with this registration; a later change to them is dated and committed with what it changes.

## 10. Seen before this registration (disclosed)

Smoke runs from uncommitted bundles (`<scratch>/39k6/smoke/`), to check the harness runs and to time it:
- **Flat (`--flat`), T, at about 17:51 UTC.** I read its rows against part 4's H1: 644 of 644 shared frames equal (C2's
  method), and the first case's summary and ledger (hand-back 1.97 s after letting go, deck 0.61 m, pitch −4.5° at 0.3 s; the
  closure within 1 N·m of 1,100 N·m of terms).
- **The Canyon, seed 1, 15 s of sea** (T only; six paddlers, and fifteen sets of eleven every 1 s), with the survey: no paddler
  met broken water; the survey showed no breaking from 40 m outside to 65 m inside the break point in those 15 s, and crests
  travelling about 6 m/s. Wall: about 4 s a second of sea for the sea with six paddlers, about 0.04 s a second per paddler more.
- **The Canyon, seed 1, 45 s of sea, T with a K view in one process** (17:58–18:11 UTC; three runs: the chain alone, the chain
  with staggered sets every 4 s and the sweep, and the chain alone again after the clock fix), to time the jobs and check
  the copy:
  - No far-out paddler met broken water in 45 s. Breaking of 0.3 or more appeared on the travel line only 40–80 m inside
    the break point (from 32 s). Part 4's first set was given up at 40.0 s, as part 4's was.
  - The chain's inside pair on its second set reproduced part 4's seed-1 results on both waters: on top 6.171721 m (T) and
    5.830712 m (K); the dive on time, 15 m inside, 6.270886 m and 5.563107 m with a summed clock, against part 4's 6.356164
    and 5.806222. The cause: a summed clock reads 1.4999999999999996 s after 90 steps from the press and holds the press
    one step longer. With part 4's clock (§3) the dive gave 6.356164 m (T) and 5.806222 m (K), part 4's to 10⁻⁶ m.
  - The added sets left the chain's rows unchanged (the same results in the runs with and without them).
  - In the inside dive on time I saw, after §8's predictions were written in this file (about 18:00 UTC): the board's
    pitch went from 10° before the press to 2° at 0.3 s and 41° at 0.5 s; against the local surface −1°, −16°, +21°; and
    its ledger over 0.2–0.3 s had the hull law +388 N·m, the plate +217 N·m and the added mass −740 N·m. This is an inside
    dive, not a far-out one; the predictions were not changed after it.
  - Wall: about 10 s a second of sea with ten staggered sets of 22 (both waters) and the chain; the sea alone about 3.8 s a
    second of sea; each paddler about 0.04 s a second of sea.
- **A CPU profile** of 12 s of that sea (18:05–18:08 UTC): the runner's construction 97 s, the sea 46 s, the paddlers'
  steps 28 s, the lip's strikes 5.5 s, the broken water's search 3.2 s.
- **The K address alone, 6 s of sea** (from 18:11 UTC), to check the K process starts with `&flowW=kinematic` in the
  address.

Nothing else was run before this registration.

## A1. Amendment 1 (2026-12-11, about 18:32 UTC, before any K row and any row of seeds 4–6)

**What I saw, and only this, before writing it** (T's seeds 1–3, running since 18:13, at about 110 s of sea each): the far-out
meetings come one set per wave. Breaking of 0.3 first appears 38–48 m inside the break point on most waves; a far-out
meeting happens only when a wave breaks over the paddlers' own place, and then one set (of whichever age is there) meets it,
not several. So far 2 waves gave 2 meetings per way, and the sweep's starts of 1–15 m began together, because the broken
water first appeared 0.5–4.5 m away. I also read one dive's trace and ledger (seed 3, set 15, on time); the predictions in
§8 are not changed.

**The consequences for the yield.** Meetings per way are about the number of far-out waves, about one in 2.5–3 min per seed.
Seeds 1–3 (30 min of sea) may give about 11, near M1's 12. Run as registered, K's seeds 1–3 and the gated seeds 4–6 would
take the ocean slot to about 23:30 UTC, ahead of the climb fix.

**The changes (they govern only rows not yet made):**
1. **K pairs with T.** K's seeds 1–3 run their chain as registered (C1) and their staggered sets only at the sea times of T's
   staggered sets that met broken water far out, with the same variants (`--pairWith <T's rows>`, the harness's only change).
   The sea is the same on both waters (ghost paddlers; the felt breaking is the sea's, not the water's), so the paired sets
   start at the same places and times as T's. K's rows become paired with T's by seed, spawn time and variant; K meets what T
   met unless its own flow moves the paddlers apart, which is reported. A K job starts once its T run has finished
   (`waitdone` in `tools/queue.py`).
2. **Seeds 4–6, if the gate opens:** 6 min of sea each (not 10), without the sweep (its starts collapse), staggered every 4 s
   on T; K paired as in 1.
3. The gate is still read on T's seeds 1–3 alone, and M1 is counted as registered, over both runs' meetings per water.
4. **A check of the premise (C3, added):** on each seed, K's sea survey equals T's in breaking and surface height at every
   shared row (to 10⁻⁶); a failure holds K's rows until explained.

**Costs:** K's seeds about 45 min together instead of about 80; seeds 4–6 about 35 min (T) and 25 min (K). The last
registered row then lands at about 21:15 UTC with the gate open, about 20:15 without.

Two readers are added with this amendment: `tools/trace.py` (one dive's rows) and `tools/figure.py` (the picture for
Vicente). The T runs of seeds 1–3, the flat run and every line, control and prediction stand. The T runs keep the bundle built from
52d1856f (kept as `<scratch>/39k6/bin/duck-far-52d1856f.mjs`); K and seeds 4–6 run from the amended commit's bundle, whose
only change is `--pairWith`.

## A2. Amendment 2 (2026-12-11, about 18:35 UTC, a reading rule; T's seeds 1–3 at about 130 s of sea, nothing else run)

**What I saw:** on seed 1 the far-out paddlers that met the wave at 68 s had all lost their board earlier, before any broken
water reached them (the cause `lost board (on top)`, with no hit yet), swum back and lain on again. Part 4's swim script
then holds their input at "no paddle, no duck" for the rest of the run (`swimBack` returns that whenever the rider is on the
board), so at the meeting the duck input never reached them: no dive, and a setback of 40–68 m.

**The rule:** a far-out meeting enters the dive tables and M1's count only if the paddler had not separated from its board
before the press (divers) or the broken water's arrival (on top), that is, its first separation is at or after that time
(`swimSep ≥ 0`). The others are counted apart, per way and water, as "off the board before the meeting", with their cause.
This changes no run; `tools/read.py` applies it.

## A3. Readers (2026-12-11, about 19:01 UTC; no run changed)

- `tools/controls.py c3 <T survey> <K survey>`: control C3 of A1.
- `tools/drivers.py` (new): the world pitch split into the surface's slope, the board's trim on it before the press and the
  dive's own turn against the surface; each term's mean moment over 0–0.3 s and from 0.3 s to the highest pitch. Two
  **exploratory** readings, written after T's first rows were read and not registered: the dives grouped by the slope under
  the board at the press, and the board and swimmer after the release. They are reported as such.
- `tools/figure.py`: one row per dive (Canyon dives, then the flat dive).
