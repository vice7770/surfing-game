# 3.8j registration: dry standing legs over a planing board (his rule 12)

*Builder: Claude Opus 5.5, high effort. Written 2026-12-02, 10:15–10:21 UTC, and pushed with the code at 10:21 UTC
(`c4901b00`), after the brief, the code and its unit tests, and **before any game process of this round ran**. The only
rows read before this were earlier rounds' (3.8h's `bl` and `b1`, 3.8f's Medium, through their own outputs) and a
flat-water exploration (`explore/flat.ts`, no sea, below). (The header first said "about 10:20–10:30"; the commit time is
the true one.) Amendment 1 (§6) follows, also before any run.*

## 0. What was read and run before this was written

- The brief (`BRIEF.md`); the handoff's rules 2, 3, 5, 9, 10 and 12 (`claude/ride-everything`); the deck-hollow README
  (`docs/research/deck-hollow-2026-11-10/README.md`: its rule, its caveats, "the tail late in the turn"); the code it names
  (`deckHollow.ts`, `BoardBody.placeHollow`, `hollowWetAt`, `deckDepth`, `AttachedRider.overHollow`, `waterForces`,
  `applyWater`, `hullForces.patchForce`'s `deckWet`); the advisor's answer (`../after-turn/advisor-drag.md` §1) and the
  consult log's rows of 2026-11-10, 2026-11-14 and 2026-12-02; 3.8h's README §3 and §7 and its probe; 3.8f's README §1–§4.
- **Every reader of the hollow:** `BoardBody.substep` (the deck patches' `deckWet` into `patchForce`: the deck's skin
  friction, the deck-face pressure, `deckWettedArea` and through it the added mass and the froth's wetted area; and the
  hull-buoyancy blend's dry-deck gate, which only `?buoyFrame=hull` reads, off on his address); `AttachedRider.waterForces`
  (`overHollow`, then `applyWater`: an upright part over the deck is dry from the surface line down to the deck plane by the
  hollow's open share, for its buoyancy and its drag alike). **The hull's buoyancy is not a reader:** it stays the slab's own
  volume under the sampled surface line, whatever the hollow says. So `dry` does not touch the board's buoyancy over a dry
  deck (the consult of 2026-11-14's open question): that stays as it is, and open.
- **A flat-water exploration** (his rider with the braced legs on `PlaneWater`, straight, no wave; `explore/flat.ts`, run
  before this was written). As the board slows it runs nose-high and the tail sinks: in the tuck from 7 m/s, at 5–6 m/s the
  board is 7–11° nose-up with the tail's bottom edge 11–16 cm under (V/√(g·d_T) 4–6); at 4–5 m/s 15–19° with the tail
  25–30 cm under (2.3–3.1); at 3–3.5 m/s 18–25° with 30–40 cm (1.5–2). Both rails are under at every station behind the
  entry, so `on` vents none of them (mask `000000000000`), while `dry` vents them (`111111000000` to `111111110000`) down to
  about 4.2 m/s. The water's work on the tuck's body to 1.15 s: `on` −388 J, `dry` −118 J; the board 0.5 m/s faster.
  **So the game's tail sits about twice as deep as the advisor's 0.10–0.13 m** (the board runs nose-higher than a real one:
  advisor-drag §2), and the bar shuts near 4 m/s, not 2.5.

## 1. The rule as built (`?deckHollow=dry`)

`dry` is `on` plus the tail's air path. In `BoardBody.placeHollow`, every substep, under the same conditions as `on` (an
attached upright rider, the board the right way up, water running along it):

1. **V** is the hollow's speed: the water's speed along the board (`alongFlow`, the mean over the wetted bottom patches;
   positive nose first). It is the speed `on` already uses for its seal clock.
2. **d_T**, the tail's bottom edge under the surface (`BoardBody.tailDepth`): along each strip (the j-th patch across
   every station), the bottom's depth under the surface sampled at the tail station's patch, d₀, carried half a station
   aft to the board's end by the slope to the next station's patch, d₁: d₀ + (d₀ − d₁)/2 (`railDepth`'s rule, along the
   board instead of across it). The deepest strip's (a banked tail's low corner). −∞ out of the water.
3. **The tail's air path is open** while the flow is nose first, d_T > 0 and **V ≥ 2.5 √(g·d_T)** (`TRANSOM.froude` = 2.5,
   g = 9.81; `transomDry`).
4. **While it is open, every station whose low rail's deck edge is under is vented, its high rail under or not** (both
   under included). Without it, as `on`: vented only while the high rail is out.
5. **Everything else is `on`'s, unchanged:** the entry (where the low rail first goes under, walking from the nose), the
   seal clock from the entry (T = 2.3 √(d/g), the wet share by smoothstep from 0.6 T to T), the 1.5 Froude cut at each
   station's own depth, the foam fade, the lip, tube and covered exclusions, the deck plane as the floor for the rider's
   parts, the hull's deck wetting. The buoyancy is untouched.

**The advisor's numbers:** 2.5 (the transom bar, Haase et al. 2016 and its review) and the kept 1.5, 2.3 and 0.6.

**My choices, registered [I]:**
- (a) d_T is read at the board's end, carried half a station aft from the tail station, and the deepest strip's.
- (b) Only with the flow nose first: a board moving tail first has no transom at its trailing end in the advisor's sense.
- (c) "From the tail forward to the hollow's entry" needs no test of its own: the entry is the first station from the nose
  with a rail under, so every station with a rail under is at or behind it.
- (d) The seal clock still runs from the entry, as the advisor asked ("keep the seal clock"). Over a shallow deck it closes
  sooner (T = 0.11 s at 2.3 cm), so a leg far behind the entry can be wet again although its station is vented. That is
  the rule's own reading, not a change to it; §4 reads how often it decides.

`?deckHollow=on` is unchanged: the new path runs only on `dry` (`hollowTail`), and with it off the vent test is `on`'s
expression to the bit. The switch is off by default; `main.ts` pins `deckHollow: undefined` for online rooms whatever its
value.

## 2. The arms and the runs

*His address with the braced legs, `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on`
+ `&cueLater=on&plantFloor=6&flows=three&legTwist=braced`, and the arm's switch.*

| arm | address extra |
| --- | --- |
| braced (the normal) | — |
| on | `&deckHollow=on` |
| dry | `&deckHollow=dry` |

**The probe** (`dry-probe.ts`): 3.8h's `turn-probe.ts` with two changes, its header lists them: (1) the three arms ride as
variants in one process on the same water (3.8f's design; riders read the water and never push it), each arm's rows to its
own folder in the original's format; (2) read-only columns in the `b` row: the hollow (open, the stations' air paths, the
entry, its speed), the tail (d_T, V/√(g·d_T), the path as the board opened it), the deck (its area under the surface line
and the part the water wets), the water on the body by part as the step's mean (the legs, the seven parts, the hands), and
each leg's wet share as the surface line says and as `applyWater` gives it with the hollow.

| bench | sea | drive | REL |
| --- | --- | --- | --- |
| **B2**, 3.8h's 2 s turn | Canyon Big (Hs 2.4 m, Tp 14 s), organic seeds 1–3, `PERIODS=12` | the ten scripts (tall, Compress, Crouch × left, right, straight; the twin), the stance from tS 0.2, the stick ±1 from tS 1.0 for 2.0 s, `HOLD=6` | tS 3.0 |
| **B1**, the 1 s turn | the same | the same with the stick for 1.0 s, `HOLD=5` | tS 2.0 |
| **M8**, his way held to 8 s | Canyon B Medium (Hs 1.4 m, Tp 11 s), seeds 1–3, `PERIODS=12` | `hisway` (Compress from tS 0.2, the trim at +1 until vW ≥ 4.4 m/s) and the twin, `HOLD=8` | — |

Nine processes (one per bench and seed, the three arms in each). Labels by the report's own cause rule
(`stability-report.mjs --mode full --only big|med --reuse`, each arm's folder and `--extra`). Then the full stability report
for `dry` (`--extra '&cueLater=on&plantFloor=6&legTwist=braced&deckHollow=dry'`), and the switch-off quick and full reports.

## 3. The measures

*vS the `o` row's speed through the water along the heading (m/s). H the heading change toward the steer since tS 1.0 (the
`o` row's `hdg`, world). "Along the track": the level direction of the board's velocity through the water, as 3.8h's
budget. "Planing": vS ≥ 4 m/s (the planing latch's speed).*

- **M1, the legs' water**, per arm, bench and stance, by phase (the turn, tS 1.0 → REL; the half second after the release,
  REL → REL + 0.5 without the last 0.25 s before a fall, as the coordinator's check of 3.8h; vS below 4 m/s): the step's
  mean water force on the two legs and on the body along the track (N), 3.8h's `Frw` beside it, and the legs' wet share
  (both legs' mean), with the share of planing frames on which both legs are under 0.05 wet ("mostly dry").
- **M2, the deck's share in the hollow:** 1 − dW/dA over frames with deck under the surface line, by phase; the tail's path
  open share and V/√(g·d_T) by speed band.
- **M3, the speed kept:** vS at REL + 0.5 and REL + 1.5, paired with braced on rides up then in both.
- **M4, the turn:** H by tS 2.5 on B1 and by 3.0 on B2, paired with braced; the run-on H(REL + 0.5) − H(REL).
- **M5, the falls by stance:** balance falls inside the steer (fellAt ≤ REL) and after it; 3.8h's slow-end falls (S: a turn
  up at REL that goes below vS 4 m/s after it and then falls by balance); M8: his way's balance falls by 5 s (the report's
  hold) and by 8 s.
- **Rule 9 on B1 against braced:** line 1, Compress balance falls on the 36 Compress turns ≤ 9 (braced has 9); line 2, the
  paired H by tS 2.5 on the Compress turns, median ≥ 0; line 3, no ride that lasts with braced falls, on every ride (the
  bench and the full report); line 4, no group of the full report with more balance falls than braced. The full report's
  lines 3 and 4 against braced's (the new baseline when it lands on `claude/braced-baseline`; until then 3.8a's braced full
  report) and, beside them, the old normal (`baseline-*-2026-11-25.json`).

## 4. Predictions (before any of this round's rows)

| # | prediction |
| --- | --- |
| P1 | The legs dry while planing: on B2's slow-end rides (braced's S), REL → REL + 0.5, the legs' water along the track with `dry` is under a quarter of braced's, in the tuck (3.8h's `Frw`: about −215 N) and in Compress (−38 N); `on` between the two (it vents only while a rail is out, the first tenth of a second or so). On planing frames, both legs under 0.05 wet on ≥ 90 % of `dry`'s frames in every stance. |
| P2 | The bar: the tail's path is open on ≥ 80 % of `dry`'s standing frames at vS ≥ 5 m/s and on ≤ 30 % below 3.5 m/s (the tail sits 0.25–0.35 m deep as the board slows). |
| P3 | The speed: on braced's S rides, vS at REL + 0.5 with `dry` is +0.3 to +0.7 m/s against braced (paired median; D-dry's +0.49 is the preview, the drier deck adds a little); `on` less. |
| P4 | The falls stay: of braced's slow-end falls on B2, at least 75 % still fall by balance with `dry`; the deep balance falls after the release on B2 within braced's ± 3, tall within ± 2. |
| P5 | The turn: H by tS 3.0 on B2 and by 2.5 on B1 (deep, paired) within ±1° of braced (median); the run-on within ±2°. |
| P6 | Rule 9 on B1: Compress balance falls 9 ± 2 (line 1 a coin toss); line 2 a coin toss around 0; line 3 not met (a physics change moves at least one ride at the edge somewhere in the full report); line 4 uncertain. `dry` is not a fall lever (3.8h §7). |
| P7 | M8: his way's slow-end roll-overs (3.8f: between 5.1 and 6.5 s at 1–3 m/s) stay: below the bar the tail's path is shut, so `dry` is braced there; his way's balance falls by 8 s within braced's ± 1. Compress's legs take little water on Medium in every arm. |
| P8 | The deck's share in the hollow on B2's S rides, REL → REL + 0.5: `dry` ≥ 0.6, `on` ≤ 0.3, braced 0 by definition. |

## 5. The controls

- **C1, the switch off is braced:** the braced variant's f, o, w and b rows equal 3.8h's `bl` (B2) and `b1` (B1) row for
  row, in order, on every field the reference prints (the new `b` columns left out), on all three seeds; and the labels ride
  for ride. If they are not equal, nothing else is read until the cause is found.
- **C2, `on` is today's `on`:** the unit test's digests (recorded at `e7e31df7` before any line of this round's code: the
  deep stances' 1 s turn and straight ride, frame for frame, off and `on`); and, if a slot allows, one seed of B2 with the
  base bundle (`<scratch>/38h/bin/turn-probe-9514542b.mjs`, whose src is this branch's base) against the `on` variant.
- **C3, M8's braced against 3.8f's braced** (G1, Medium, his way with the 8 s hold): the f rows and the labels.
- **C4:** the twins identical across the three arms.
- **C5:** `tsc -b` clean; the gain lock, `deckHollow.test.ts`, `PhysicalMode.test.ts` and the touched suites by path.
- **C6:** the switch-off quick report 26 of 26 and the switch-off full report 227 of 227 against the baseline the branch
  carries when they run (said which).
- **C7:** the Canyon byte check at the reference.

## 6. Amendment 1 (2026-12-02, about 10:30 UTC, before any game process of this round ran)

**The machine was full** (8 game processes: 3.8i's 6, the baseline run's 2), so the runs are packed tighter. Nothing about
the rule, the arms, the benches, the measures or the predictions changes:
- **One process per sea and seed.** On Big, the 2 s turn and the 1 s turn ride side by side on the same water: the probe's
  variants now carry their own stick length and hold (`name=extra@TURN_FOR,HOLD`; `b2/<arm>` at 2 s and 6 s, `b1/<arm>` at
  1 s and 5 s), each with its own twin. On Medium the three arms ride his way to 8 s (`m8/<arm>`). Six processes instead of
  nine; each arm's rows still go to its own folder in the original's format (`runs/<bench>/<arm>/`).
- The riders read the water and never push it, so the two benches' riders do not meet. C1 (the braced variants against
  3.8h's single-variant `bl` and `b1`, row for row) tests this as well as the switch.
