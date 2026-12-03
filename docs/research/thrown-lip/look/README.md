# The Thrown lip's look: the advisor's consult and the coordinator's check (2026-12-02)

*The owner's question, after films of the Wave Pool's Thrown lip choice (main `69d84f85`):* "the speed and consistency looks good.
But the wave is really rough, can we work on the way it looks". His plan, the same day: "my idea was to work on a stable wave in
wave pool, then in the canyon beach add a tube in the reef section. SO the wave will be spitting then it will star a tube function
based ont he conditions of the beach".

- [The advisor's consult](#the-advisors-consult-water-physics-advisor-opus-high-2026-12-02) (preserved as written; local paths
  shortened by the coordinator, marked `<scratch>` or made relative).
- [The coordinator's check](#the-coordinators-check-claude-opus-55-2026-12-02).
- The advisor's probe, with relative imports: [sheet-probe.ts](sheet-probe.ts).

## The advisor's consult (water-physics advisor, opus, high, 2026-12-02)

I made no code edits, ran no game server and made no commits. I read the code in the worktree at main `69d84f85` (the recorder patch was ignored) and looked at all 18 stills: raised, low and front. I also ran a read-only headless probe of the drawn sheet. It is the choice's own config: Big 1.8 m, seed 1, CPU stage 2, sea time 20–50 s, one read every 6th step, 300 frames. The probe calls `writeSheet`, so it reads exactly the triangles the page draws and the rider meets. It is at `<scratch>/probe/sheet-probe.ts`. That is scratch space and may be cleared, so a builder should copy it.

**What the probe measured on the drawn sheet:**
- **Size:** 264 triangles and 189 points per frame on average.
- **Folds:** 11.1 % of the shared edges are folds (the two faces point more than 90° apart). 24.2 % are creases over 45°.
- **Zig-zag rows:** in 17.2 % of the steps from one row to the next, the row line turns back on itself.
- **Row spacing along the flow:** median 4.5 cm (10 %: 0.4 cm, 90 %: 6.5 cm). Between stations along the crest it is 0.25 m.
- **Thin triangles:** 20 % are slivers (area under 0.05 of the longest edge squared).
- **Long joins:** 5.3 % of the joins between stations are over 1 m (99th percentile 1.35 m).
- **Vertex normals:** almost none cancel out (0.8 % weak). The dark shards come from the folded shape itself, not from broken normals.

### 1. Defects

| Defect (what he sees) | Cause | Fix | Payoff | Cost (M-series) | Rule risk |
|---|---|---|---|---|---|
| **A. Dark blue shards, saw-teeth and facets on the sheet** (raised still-0, still-6; front still-0, still-12) | The rows leave every 0.025 √(h0/g) = 0.014 s at h0 3.06 m (`releaseTable.ts`). The step is 1/60 s. So about 1 step in 5 throws two rows from the same point (`ThrownLip.ts:361-406`: every row due in a step leaves from that step's root place). The rows move at about the crest's pace, so they sit only about 4.5 cm apart. Any centimetre of root motion folds that line. The sheet uses every row as a vertex (`ThrownLip.ts:804-808`). The Rich lip is double-sided (`LipSheetMesh.ts:184, 312`). A pleat whose camera-facing normal points down reflects no sky and draws the deep navy body. I did not measure how much comes from the root's motion and how much from two rows sharing one step. | (1) Release each row at its own table time inside the step: place it where its flight from that time puts it at the step's end. (2) Build the triangles on every few rows by release time (about 0.1 τ, roughly 4 rows), not on every row. That gives 0.15–0.2 m along the flow against 0.25 m along the crest. Triangle ids stay stable per (station, block). Each block's rows give their water to its triangles and take back the strike's change by their share of the water. | **Highest.** The shards and teeth go in every camera, and the curl reads as one glassy sheet. | Under 0.05 ms per step. About 70 triangles instead of 264. GPU cost is nil. | Changes what the rider meets. Drawn and met change together, because `sheet()` feeds both. Rule 11 gets more exact (rows leave at their measured times). The ledger must stay at round-off, including `worstStrike`. |
| **B. The "box": a flat-topped slab with a vertical wall and square corners** (low still-0 and still-9; front still-0) | From the first row's release, `cutJet` (`rootCut.ts:22-39`, called at `sweptLoft.ts:1269` and `:1285`) lays the case's jet on the vertical through the throat. The outer surface meets that vertical at a right angle, so the slab has a flat top and a flat front. The sheet then leaves from the middle of that wall (`rootMiddle`, `ThrownLip.ts:368`, `:1112-1126`), so it looks like a blade sticking out of a box. | Round the cut inside its own box. Round the top corner and the throat corner (radius about ⅓ of the root's height). Keep the middle point on the vertical, so the rows still leave from a drawn point. | **High** from the low and front cameras. The root reads as a rounded lip, not a box. | About 0 ms: one profile edit per cut slice, no new triangles. | Drawing and contact read the same loft, so they change together. It only removes drawn water, never adds any. The change runs only where `TubeFace.thrown` is set (rule 1). |
| **C. Large flat panels** | The joins between stations live on by station number while either station has rows in flight (`ThrownLip.ts:219-220, 330, 767-773`). When the front's points change, old and new stations coexist, and a join can skip a station. 5.3 % of joins are over 1 m. | Drop a join whose two stations' throw places are more than about 2.5 station widths apart, or rebuild the joins from each step's neighbours. | Medium. | Nil. | Drawn and met change together. Small holes may open in the sheet. |
| **D. Paper-thin drawing of a thick struck slab** (a rule-2 gap, not only a look problem) | The rider is offered each triangle with a radius of half its thickness (`ThrownLip.ts:836-840`). The median thickness is 0.59 m (0.23–1.43; README choice table). So a strike can come from about 0.3 m away from any drawn water. The drawing is one surface (`richLip.ts:367`). | (a) Draw the slab: two faces at ±t/2 along the normal, closed at the tip and the sides. (b) Or shrink the contact to the drawn surface; that changes the physics. | (a) gives the lip some body. Being honest, it will look fat and fill the already small tube. | (a) about 2.2× the triangles (under 1000): nil. | **His decision.** Measure the thickness again after A: removing the pleats removes area, so the sheet gets thicker. |
| **E. Straight, clean tip edge** | On the straight pool crest every station throws its first row with the same table, so the tip is a straight line. Real lips tear into fingers and drops (KB: lip-look ruling 9, which cites Feddersen 2024). | Defer to the spray round (his order). A drawn-only torn edge would draw less water than the rider meets. | Medium. | Low. | Prior art: under `lipLook=fray` the teeth and drops were never built. The foam streaks on the tube mesh missed twice (steps 13 and 15: "tiger stripes", "cracked paint"). Do not retry streaks first. |
| **F. Cellular, dimpled sea** (raised still-12; front still-0, still-6, still-12) | Probably (about 65 %) the sea's foam lace: `foamPattern.ts:17` draws a Voronoi network with 0.7 m cells whose holes open as the foam fades. It shows only where the peel has passed, and the holes grow away from the break. It is drawn grey-beige, and there is no white bore in front of it. The other candidate is the bed caustics (`CausticMap.ts:16-21`: 48 m window, 16× peak). | First take two stills: one with Foam set to simple and one with Caustics off. The real fix is whitewater with a roller the rider meets, which is the second item in his order. `afterTube=roller` exists opt-in (ruling 11) and the Thrown choice does not set it. | High, but a separate round. | To measure. | The roller is felt, so drawn and felt must change together. |
| **G. Orange dots near the lip** | The Rich spray sprites (`richSpray.ts:39-44, 78-80`): mist and drops lit by the sun's light through forward scattering. The warm sun tints them, and they are few, large discs. Real spray is near white, with only the light's own tint. | Last, in the spray and lighting round. | Low. | About 0. | None. |
| **H. Small tube** | Known limit: the Kennedy onset holds the face near 23°, and the rows bunch within about 0.5 m of the root. | Not reopened. No look fix enlarges it. | — | — | — |
| **I. Seam at the foot (about 0.6 m)** | Known limit. | Later, maybe: the landing foam drawn along the seam, where the rows land anyway. Not in the first round. | Low. | Low. | Drawing only. |

One more note: the low-camera film's overlay says "PRACTICE GROUNDSWELL". That is only the recorder's label, because the local patch passes no `source`. The log shows the same pool start, and the sheet is visible.

### 2. One first round

**What to build:** A, B and C together, behind an opt-in switch (for example `?thrownSheet=smooth`), so one build can film both before and after. They touch two places: `ThrownLip.release`/`sheet` and `cutJet`.
- Effort: high.
- Leave D, E, F and G out of this round.

**Bars, headless.** Same seed and config as my probe, 20–50 s, every 6th step:

| Measure | Today | Bar |
|---|---|---|
| Fold edges | 11.1 % | 2 % or less |
| Row turn-backs among the triangulated rows | 17.2 % | 2 % or less |
| Slivers | 20 % | 5 % or less |
| Joins over 1 m | 5.3 % | 0 |

**Also check and report:**
- **The ledger:** water, momentum and strike at float64 round-off, 0 landings adding energy, 0 % starved.
- **The choice table (reported, not gated):** the first landing (0.87 case-s, 6.7 m), the tube readers, the strike impulse (median 6.0 N·s) and the sheet thickness. Explain any change.
- **Rule 1:** the four byte hashes unchanged, `tsc` clean, the suites passing.
- **Cost:** sheet ms per step and the page build.

**How to show him.** Use the same three cameras (raised, low, front), the same seed and the same times. Take stills at 0, 3, 6, 9, 12 and 15 s, with the switch off and on, at 1280×720 on the CPU tier in Rich, and put them side by side. Add one Classic pair: the sheet's shape is the water, so it changes in Classic too, while Classic's shading stays the same.

The stock recorder cannot film this choice. It needs the local patch (the `waves` parameter, aiming at the sheet, the camera lift). Whether to commit that as a dev-only feature is the coordinator's call.

**What he should expect:** no navy shards, no saw-teeth and no box corners. He should see one smooth sheet growing from a rounded root. The tube will still be small, and the water behind the break will still look like lace until the whitewater round.

### 3. From the pool to the Canyon reef tube

**What the pool fix should keep general:**
- **Build the sheet by release time and distance,** not by the pool table's row index or count. Today there is one table (`RELEASE_BIG`, 36 rows at 0.025 τ) scaled only by h0 (`ThrownLip.ts:11, 50-52, 350-351`), so every pool tube is the same shape at a different size.
- **Make the rounded root work on any case profile.** Where there is no overhang (`cutJet` returns false, as on a spilling station) it must draw no box and no sheet.
- **Keep one function for drawn and struck.** Key the shading on physical thickness and the spot's own optics (`setOptics`), not on pool-tuned constants.

**What the Canyon needs that the pool does not:**
1. **His word on the two 2026-10-23 records.**
   - One record says he does not want a Canyon tube. The other says "A tube on the reef section is OK ... later".
   - His 12-02 plan reads like the second, but only he can say that it replaces the first.
2. **Sourced bowl cases.**
   - No Basilisk case exists for the bowl's 1:18 face, and the old Canyon cases "no longer apply".
   - One level-13 case takes about 3–4 h on one M4 core (Rapier study S3).
   - For tubes that vary, run several cases across the bowl's measured ξ of 0.52–0.64 (Medium and Big) and its depths, each with its own release table. Small spills (ξ 0.28–0.44): no tube.
   - The "tube function" is then a library of release tables, looked up the way `ProfileLibrary.profileAt` already looks up profiles (slope, foot height, foot depth). Each wave's local ξ, h0 and tide depth pick the shape.
3. **A spill-to-tube change along the crest.** Stations must switch from no jet to jet by local ξ (`breakerForm`, `CrestKinematics.ts:28`) within one run. The bowl's 20–30 m crest curves, so the rays converge. Some folds will be real there, and the fold bar must tell those apart from drawing faults.
4. **Wind.** Today wind only scales the breaking onset (`Breaking.ts:84`). The breaker type does not use it. Any wind effect on the tube needs a source first; I opened none this round.
5. **Online.** The Canyon is played online, but the sheet is solo only (no `exportState`, and the online pins clear `thrownLip`). One water online needs the ledger port and the snapshot handover, which he set aside for later.
6. **The same face limit (the biggest risk).** The bowl's live face is also held at about 21–26°. The "do not retry" line and the join addendum apply there too, so expect a small Canyon tube as well unless the sea makes its own steeper face.

Built this way, the look fix makes the Canyon work easier. Tuning it to the pool's one table would make it harder.

**Files:** `src/wave/thrownLip/ThrownLip.ts`, `src/wave/thrownLip/rootCut.ts`, `src/wave/barrel/sweptLoft.ts`, `src/scene/LipSheetMesh.ts`, `src/scene/water/richLip.ts`, `docs/research/thrown-lip/README.md`.

**Sources** (project records only, no outside pages opened this round):
- the KB yardsticks in `docs/research/water-physics/thrown-lip-consult.md` §3 (tip about 4 cm, mid-sheet 0.045 H);
- consult-log rulings 9 and 23–25b (prior lip-look rounds);
- the Rapier study, `rapier-tube-layer.md` §3 on branch `claude/rapier-tube-study-3e804c` (the bowl's ξ, face and plunging length).

## The coordinator's check (Claude Opus 5.5, 2026-12-02)

**The code.** I read the lines the consult cites, at main `69d84f85`:
- `ThrownLip.ts:361-406`: every row due by the step's clock leaves from that step's `rootMiddle`, at the step's place. Two rows
  due in one step start from one point.
- `releaseTable.ts`: `RELEASE_BIG`'s rows are 0.025 τ apart (the first at 0.525 τ). At h0 3.06 m that is 0.014 s, against a
  1/60 s step.
- `ThrownLip.sheet()`: each join between stations makes one quad per pair of consecutive rows, so every row is a vertex. Joins
  are kept by station number while either station has rows in flight.
- `rootCut.ts` `cutJet`: every point from the outer surface's crossing to the throat is laid on the throat's vertical. That is
  the flat wall.
- `LipSheetMesh.ts`: both materials are `DoubleSide`.
- `forEachContactNear`: each triangle is offered with half its thickness as its radius.
- `foamPattern.ts:17`: `FOAM_CELL` is a 0.7 m Voronoi lace. This is defect F's likely cause; the consult's 65 % stands until
  the two test stills are taken.
- `THROWN_LIP_CHOICE` sets no `afterTube`.

**The probe.** I rebuilt the advisor's probe from its source with rolldown; the bundle came out byte-identical to the
advisor's. I ran it with the same settings: Big 1.8 m, seed 1, CPU stage 2, to 50 s of sea time, every 6th step, 300 frames,
1 min 36 s on one core. Every number reproduced:
- 264 triangles and 189 points per frame;
- folds 11.1 % and creases over 45° 24.2 %;
- weak vertex normals 0.8 %;
- slivers 20.0 %;
- row turn-backs 17.2 %;
- row spacing 0.4 / 4.5 / 6.5 cm (10th, 50th and 90th percentiles);
- joins 0.18 / 0.25 / 0.66 m, with a 99th percentile of 1.35 m; joins over 1 m 5.3 %.

**One more reading from the same run.** The first row leaves from the overhang's centroid and the second from the root's
middle. They sit 0.15 / 0.23 / 0.40 m apart, five times the other rows' spacing, so the tip starts with a jump. A's coarser
blocks must handle row 0's different origin.

**Not checked.**
- I did not map each shard in the stills to a fold. The fold rate fits what the stills show.
- F's cause is untested.
- The costs are the consult's estimates, not measurements.

**My recommendation to him.**
- One round of A, B and C behind `?thrownSheet=smooth` (off by default), as the consult says, judged by its four bars, the
  ledger and rule 1.
- D after that round, once the thickness is measured again.
- F's two test stills (Foam simple, Caustics off) taken in the same round, because they are cheap.
- E and G later.

**The film tool.** The round's branch commits the recorder's filming patch as a dev-only feature: the `waves` parameter, the
thrown-sheet aim, `lift`, and stills every 3 s. Then every look round can film before and after from the same cameras. The
patch runs only under `?record` and does not touch the game.

## The builder's round 1 (Claude Opus 5.5, high effort, 2026-12-02, about 14:50 UTC)

*Brief: [BRIEF-round1.md](BRIEF-round1.md). Branch `claude/lip-smooth`. His go: "Yes, start it". Scope: A, B and C behind
`?thrownSheet=smooth`, off by default. Every run below: Big 1.8 m, seed 1, CPU stage 2, unless said. Raw outputs: [runs/](runs/).*

### What is built

- **The switch.** `?thrownSheet=smooth` sets `SurfZoneConfig.thrownSheet` (`thrownSheetSwitch`, `PhysicalMode.ts`). It is read
  on the pool's Barrel and its Thrown lip choice, and it does anything only where the thrown lip runs (`tubeFaceWith` gives
  `TubeFace.thrownSheet` only with `thrownLipOn`). `THROWN_LIP_CHOICE` does not set it. The online pins clear it, beside
  `thrownLip` (`main.ts`).
- **A1, rows at their own times** (`ThrownLip.releaseInTime`). A row due at table time t inside the step leaves from the drawn
  root where it stood at t: the place between the last step's root and this step's, by the station's clock. Row 0 does the
  same from the overhang's centroid. It then flies by g alone to the step's end (exact for g, as `fly`). Its water and
  momentum leave the sea through `take` exactly as before; only the place it is drawn at the step's end changes. On a
  station's first step there is no last place, so it flies from this step's place.
- **A2, blocks** (`ThrownLip.blockBuild`). Rows are grouped by release time, not row index: row 0 (the overhang's) is block 0,
  and the rest fill blocks of 0.1 √(h0/g) from the first root row (four of the pool table's rows).
  - Each station's block k is drawn from its oldest row in flight to the next block's oldest row (the newest block: to its
    newest row). Neighbouring stations' block k make one quad, two triangles, with ids stable per (station, block, half).
  - Each block's water goes to its strip's triangles that touch its station, a third of a triangle's area for each of
    that station's points in it (today's rule, applied to blocks). A strike's change goes back to the block's rows by
    their share of the water their block gave that triangle, so Σ water × Δv is the strike's reaction exactly.
  - **One change after the first measurement:** a station's newest block whose rows span under half a block is drawn
    with the block before it (the strip runs to the newest row). Without it, the young strips at the root folded: folds
    were 3.4 %, and 0.5 gave the fewest folds of 0.5, 0.75 and 1.
  - The first block is row 0 alone, so its 0.15–0.40 m jump from row 1 is one strip of the sheet, not a sliver.
  - `sheet()` feeds the page (`writeSheet`) and the rider (`forEachContactNear`) alike, so drawn and met change together.
- **B, the rounded root** (`cutJet(p, round)`, `rootCut.ts`; both calls in `sweptLoft.ts` pass it under the switch). The top
  corner, where the outer surface meets the vertical, becomes a quadratic curve from a point on the outer surface r behind
  the corner (never behind the crest landmark) to (xt, top − r), r = ⅓ of the root's height. Every point is clamped on or
  under the outer surface and on or behind the vertical. The points from there to the throat are laid by arc length, so
  the landmarks and the point count stand. Where `cutJet` returns false, nothing is drawn or changed.
- **C, no long joins** (`ThrownLip.joinTooLong`). A join whose stations' throws stand more than 2.5 of their mean station
  width apart is not drawn. Its count is kept (`joinsDropped`).
- **Kept general:** blocks by release time, not row count; the cut's rounding reads only the case profile; the parts can be
  turned off one by one for a probe (`ThrownLip.probeParts`, which the game never sets).

### The bars

`sheet-probe-r1.ts` is a copy of the advisor's probe with reads added; the advisor's own reads are unchanged, and the
copy run on base `0ca9d978`'s `src` reproduces his numbers exactly. Added: turn-backs and spacing among the rows the
triangles use, every drawn edge between two stations, the same join read on a row both stations have, the cost, and the
joins left out. To 50 s of sea time, every 6th step, 300 frames.

| Measure | Today | A1 alone | A1 + A2 | A + B + C (the switch) | Bar |
|---|---|---|---|---|---|
| Fold edges | 11.1 % | 2.7 % | 2.5 % | **2.5 %** | ≤ 2 %: **missed** |
| Row turn-backs, every row in flight (the advisor's read) | 17.2 % | 0.9 % | 0.9 % | 0.9 % | |
| Row turn-backs among the triangulated rows | 16.9 % | 0.9 % | 0.8 % | **0.8 %** | ≤ 2 %: met |
| Slivers | 20.0 % | 9.7 % | 0.7 % | **0.7 %** | ≤ 5 %: met |
| Joins over 1 m, the advisor's read | 5.3 % | 5.6 % | 5.6 % | 5.6 % | 0: see below |
| Joins over 1 m, read on a row both stations have | 0 | 0 | 0 | **0** | 0: met |
| Drawn edges between stations over 1 m | 0 (max 0.72 m) | 0 | 0 | 0 (max 0.63 m) | |
| Creases over 45° | 24.2 % | 11.6 % | 14.2 % | 14.2 % | |
| Triangles a frame | 264 | 255 | 79 | 79 | |
| Spacing of the triangulated rows (10 / 50 / 90 %) | 0.4 / 4.5 / 7.5 cm | 3.0 / 4.0 / 6.4 cm | 12 / 16 / 26 cm | 12 / 16 / 26 cm | |

- **The two causes of the pleats.** Rows sharing a step was the larger: A1 alone took folds from 11.1 % to 2.7 % and
  turn-backs from 17.2 % to 0.9 %. Blocks on top (A1 + A2) took slivers from 9.7 % to 0.7 % but folds only to 2.5 %.
- **What is left is the root's motion.** I tracked one station from 36.5 s. Its root moves 0.08 m a step along its ray
  and 0.03 m across it. Every few steps the station's ray (the crash slices' ray, `crashCurve.slice`) swings about 4° and
  back: −0.337 → −0.381 → −0.335 → −0.405 in its x part. With the root 2–5 m out along the ray, the root then jumps 0.11–0.21 m
  sideways in one step. The rows leaving then also fly about 0.4 m/s apart sideways. The remaining folds come in bursts
  (frames read at 35–40 s and 45–50 s hold two thirds of them) and sit among neighbouring stations in those bursts. The
  ray belongs to the swept barrel's slices, which this round may not touch. Using each block's water-weighted centre as its
  corner instead of its oldest row only gave 2.2 %.
- **The advisor's "joins over 1 m" read is not a drawing fault.** When station b has no row at a's first row, it compares
  a's first row with b's first row: two different rows, a flight apart, which no triangle joins. That happens on 36–37 %
  of the joins read. On a row both stations have, no join is over 1 m today or after, and no drawn edge between two
  stations is over 1 m. C never fired in this run (0 joins left out, 13.6 drawn a build): on the pool's straight crest no
  two joined stations threw over 2.5 widths apart. So C opens no holes here.
- The along-flow edges: in the 90 s choice run 4 of 11 104 triangles have a longest edge over 1 m (today 0 of 37 159).

### The ledger, rule 1 and the cost

- **The ledger** (the choice table run, 90 s; the switch on): starved 0.00 %, 0 clamps, 0 unplaced, worst water
  1.53e-15 m³ and momentum 1.63e-15 m⁴/s, 0 of 49 397 landings added energy. The strike run (60 s): worst |Δsheet − Δpatch|
  1.35e-17 m⁴/s (today 1.06e-17). The sheet probe's runs agree (worst 1.53e-15 / 1.63e-15).
- **Rule 1: the default game byte-identical** ([runs/bytes.txt](runs/bytes.txt)). `bytes-probe.ts` now also hashes the
  thrown lip's rows, the sheet the page draws and its ledger, where it runs. Bundled from base `0ca9d978`'s `src` and from
  this branch, to 40 s; all six pairs match: Canyon `95ca223f8a7388cb`, the default pool `05b08eae0bf4139d`, the Barrel 1.8 m
  `30e04710469bc76d` and 1.5 m `70d77f001cc3bc26` (the four as recorded before), and the Thrown lip choice with the switch
  off, 1.8 m `293bc508b7107f75` and 1.5 m `4c7d3e719db7d283`.
- **`tsc`:** clean for the app (`tsc -b`) and the server (`server/tsconfig.json`).
- **The suite**, five parts, one worker each (`vitest run --maxWorkers=1 <paths>`), each to completion: `src/ui src/net
  src/audio src/devTools src/dev server scripts` 64 files, 545 tests and 2 expected fails; `src/scene` 96 files, 800 tests;
  `src/game` 41 files, 485 tests (one new); `src/physics` 58 files, 638 tests and 21 expected fails; `src/wave` 110 files passed and 37 skipped (1310 tests passed,
  43 skipped; the 37 are the probes gated on their variables). `src/wave` started at 14:34 UTC, was paused on the owner's
  word from 15:37 UTC, and finished after its resume at 19:46 UTC, exit 0, with no timeout. All 406 test files ran.
- **No unpaired force:** each launch and landing is checked over the cells it touched (above), and each strike's reaction
  goes back to the rows exactly (`worstStrike`; a new test with a strike in all three axes).
- **The cost**, on this shared machine, one process:
  - the thrown lip's step: 0.166 → 0.175 ms (choice run, 90 s); the sheet probe 0.159 → 0.170 ms;
  - the sheet's build: 0.040 → 0.082 ms a build (sheet probe), 0.030 → 0.044 ms a step (choice run). The block build makes
    small maps each step; it is still under a tenth of a millisecond;
  - the page draws 79 triangles instead of 264 (most 210 instead of 727). I did not time the page's build: in the films
    the page's build is not logged, and the T6 browser check found it under the browser's 0.1 ms timer at 264.

### The choice table (reported, not gated)

[runs/choice-big-off.txt](runs/choice-big-off.txt) reproduces the recorded choice table exactly (but the wall and cost);
[runs/choice-big-on.txt](runs/choice-big-on.txt) has the switch on.

| | Switch off | Switch on | Why |
|---|---|---|---|
| First landing | 0.867 case-s, 6.73 m | 0.858 case-s, 6.67 m | Row 0 now leaves at its own time, up to one step (0.017 s) before the step's end, and has flown since. |
| Stage 0.6, one thickness off / mid-line (A/H²) | 0.0024 / 0.079 | 0.0130 / 0.081 | The readers find the stage by the underside's arc. The pleats made the arc longer, so stage 0.6 was read earlier in the flight (τ 0.44 s off, 0.52 s on). The void is read later, so it is larger. |
| Stage 0.8, one thickness off / mid-line | 0.031 / 0.110 | 0.059 / 0.056 | The same arc effect. Both medians sit in very wide spreads (0.002–0.15), so I do not read a change of tube size from them. |
| Strike impulse a strike (torso, 60 s) | 6.0 N·s (0.3–18.3), 14 997 strikes | 14.2 N·s (3.1–33.0), 6 626 strikes | A block triangle is about three times a row triangle, so each strike is one larger hit. The sheet's momentum the strikes changed: 106 732 → 104 557 N·s (−2 %). |
| Struck mass | 2.7 kg | 7.9 kg | Capped by the triangle's own water, which is larger. |
| Sheet thickness | 0.59 m (0.23–1.43) | 0.59 m (0.26–1.32) | The water and area are the same; the extremes from pleats are gone. |
| Rows held in the sea | 1 149 (1.39 %) | 1 252 (1.52 %) | A row is now checked at the root where it stood at its time. |

The rider will feel the strikes as fewer, larger hits for about the same total. That is a change in feel, and it is his to
judge on a ride.

### B, the rounded root

Read on every station that had released, every 6th step, 20–40 s (2 832 reads; 1 893 cut):
- the water removed by the rounding: 0.0053 m² per metre of crest (5–95 %: 0.0043–0.0059); never added;
- the root's height 0.51 m (0.46–0.54), so r is about 0.17 m;
- no point ahead of the vertical; the vertical's middle (where rows leave) on the drawn vertical in every read;
- where the cut returns false (939 reads), the profile untouched.

**The throat corner is not rounded.** In all 1 893 cut profiles the face below the throat turns forward from the vertical,
by 7° at the median (5–33°). That corner is concave, so any rounding there would add drawn water, which the brief forbids.
It is nearly straight anyway.

### The films

Made with the dev film tool, `?inpage&record&spot=pool&size=big&waves=thrown&watch=15`, the page's seed, `&graphics=medium`
(Rich, CPU tier, 1280×720), from 14:26 to 14:49 UTC. Each film is in its own folder under the main checkout's
`recordings/lip-smooth/` (not committed): `raised-off`, `raised-on`, `low-off`, `low-on`, `front-off`, `front-on`,
`classic-raised-off`, `classic-raised-on`, `f-foam-simple`, `f-caustics-off`. Each holds `waves.mp4` (15 s) and stills at
0, 3, 6, 9, 12 and 15 s. Contact sheets, off left and on right: `sheet-raised.jpg`, `sheet-low.jpg`, `sheet-front.jpg`,
`sheet-classic-raised.jpg`, and `sheet-f-test.jpg` (the raised camera with the switch on: as is, Foam simple, Caustics off).
The Classic pair and the F stills set the graphics in the page's saved settings, which I removed afterwards.

**What the stills show** (my read): the low camera shows the root's rounded shoulder instead of the box's square top. In
the raised and front cameras the dark navy shards are fewer, but not gone; at these distances the change is modest.
The dark underside of the curl still shows where the sheet faces the camera.

**F's test.** With Foam set to simple the cellular lace behind the break is gone; with Caustics off it stays. So the lace
is the foam pattern (`foamPattern.ts`), as the consult thought likely.

### For Vicente

You can try it with `?thrownSheet=smooth` on the Thrown lip.
- The lip leaves the wave from a rounded top now, not a square box.
- The thrown sheet is built from fewer, larger pieces. Most saw-teeth and thin slivers are gone. Some dark folds are
  still there. They come from the drawn wave turning its direction by a few degrees for a moment. Fixing that would mean
  changing the tube itself, so I did not.
- The water behind the break looks like lace because of the foam pattern. With Foam set to simple it goes away.
- If the lip hits you, you will feel fewer hits, but each one is bigger. The total push is about the same.

### Not done

- **The fold bar is missed** (2.5 % against 2 %). Its cause is the slices' ray swinging (above). Steadying it is outside
  this round's scope.
- The throat corner is not rounded (it is concave; rounding would add water).
- The page's sheet build was not timed in the browser.
- D, E, F's fix, G, the tube's size and the seam: not touched, as the brief says.

## The coordinator's check of round 1 (Claude Opus 5.5, 2026-12-02, about 15:45 UTC)

He paused every heavy process at 15:37 UTC, so I started no runs. This check reads three things: the code, the saved runs in
[runs/](runs/), and the films' stills. My own re-runs of the probes and the byte check wait for his word to resume.

**The switch's wiring (code read):**
- `thrownSheetSwitch()` is read only for the pool's Barrel settings.
- `tubeFaceWith` adds `thrownSheet` only where `thrownLipOn`, and `THROWN_LIP_CHOICE` does not set it.
- The online pins clear it, beside `thrownLip`.
- `ThrownLip`'s parts are all off without it, and `cutJet`'s `round` defaults to false.

**Rule 1 so far:**
- `runs/bytes.txt`: the six pairs hash the same, base `0ca9d978` against `3ce80a16`. The pairs are the Canyon, the default pool,
  the Barrel at 1.8 m and 1.5 m, and the Thrown lip with the switch off at both sizes.
- The four finished suite parts ran after the last code change. The code is from 14:12 UTC, the parts ran 14:26–14:34 UTC, and
  `155df74a` changes no code.
- The `src/wave` part is paused, so rule 1 is not complete. Nothing merges before it passes.

**The bars (`runs/sheet-*.txt`):**

| Measure | Today | With the switch | Bar |
|---|---|---|---|
| Folds | 11.1 % | 2.5 % | 2 %: missed |
| Row turn-backs (all rows) | 17.2 % | 0.9 % | 2 %: met |
| Slivers | 20.0 % | 0.7 % | 5 %: met |
| Triangles per frame | 264 | 79 | (none) |

- **The joins over 1 m:** I read the advisor's probe. `ib = b[ra] ?? b[rb]` compares two different rows when station b lacks
  a's first row, but the sheet only joins equal rows. The builder is right: no drawn join is over 1 m.

**The ledger (`runs/choice-big-on.txt`):**
- 0 starved, 0 clamps, 0 unplaced.
- The worst water error is 1.53e-15 m³, and the worst momentum error 1.63e-15 m⁴/s.
- 0 of 49 397 landings added energy, and none landed on a drawn surface under the sea.

**The strike (`runs/choice-strike-*.txt`), with the switch on against off:**

| Measure | Off | On |
|---|---|---|
| Strikes | 14 997 | 6 626 |
| Median impulse | 6.0 N·s | 14.2 N·s |
| Struck mass | 2.7 kg | 7.9 kg |
| Δv on the still 23 kg torso, median (5–95 %) | 0.26 m/s (0.01–0.80) | 0.62 m/s (0.14–1.43) |
| Total momentum changed | 106 732 N·s | 104 557 N·s (−2.0 %) |
| Pairing, worst | 1.06e-17 | 1.35e-17 |

This changes what the rider feels: fewer, bigger hits for the same total. His ride decides.

**The films** (the contact sheets, plus full-resolution crops of front 3 s and raised 9 s):
- The twisted zig-zag strips and the fine stripes inside the dark areas are gone, and the low camera's top is a little rounder.
- **A large dark navy wedge remains** on the now-smooth sheet in the raised and front views. So the pleats were not its only
  cause: from these angles, the sheet's own shading draws it dark. That wedge is now the main visible defect, and its cause is
  not found yet.
- **F:** in the builder's stills, Foam simple removes the cellular lace and Caustics off does not. The lace is the foam pattern
  (`foamPattern.ts`).

**Not checked:**
- My own re-runs (paused on his word).
- The page's build cost.
- The Classic pair.

**My summary for him:**
- The numbers moved a lot. The look moved only a little: the strips and stripes went, and the dark wedge stayed.
- The fold bar misses by 0.5 points, from the root's sideways jumps. Fixing that means steadying the drawn tube's slices,
  which is his scope call.
- The next most useful step is to find why the smooth sheet draws dark.

### After the resume: my re-runs and rule 1 (Claude Opus 5.5, 2026-12-02, about 19:50 UTC)

He resumed the paused jobs at 19:01 UTC: "continue with the suspended processes". I then re-ran every probe that the check
above read from saved runs. Each bundle was rebuilt with rolldown on this branch, whose code is `3ce80a16`'s. The surfer's
3.8k ran at the same time, so only the timings moved.

**The sheet probe** (`sheet-probe-r1.ts`; Big 1.8 m, seed 1, CPU stage 2, to 50 s, every 6th step):
- **With the switch:** every measured line equals `runs/sheet-smooth.txt`. Folds 2.5 %, row turn-backs 0.9 %, slivers
  0.7 %, 79 triangles.
- **Without it, on this branch:** every measured line equals `runs/sheet-base.txt`, which the builder bundled from base
  `0ca9d978`'s source. Folds 11.1 %, turn-backs 17.2 %, slivers 20.0 %, 264 triangles. Only the header differs: `parts`
  reads all false here, and `null` on the base, which has no parts.

**The byte check** (`bytes-probe.ts` from this branch, bundled once on base `0ca9d978`'s source and once on this branch; the
two bundles differ; the switch not set; to 40 s):
- All six pairs hash the same: the Canyon, the default pool, the Barrel at 1.8 m and 1.5 m, and the Thrown lip choice at
  both sizes, with the lip on.
- Every hash in `runs/bytes.txt` reproduces. My run also prints each pair's hashes at 30 s and 40 s, which the saved file
  leaves out. They match too.

**The ledger and the strike** (`t6-probe.ts`, the four runs in `runs/choice-*.txt`): every line equals the saved run, apart
from the wall-clock times and the ms costs.
- **The ledger, switch on, to 90 s:** 0 starved, 0 clamps, 0 unplaced. The worst water error is 1.53e-15 m³ and the worst
  momentum error 1.63e-15 m⁴/s. 0 of 49 397 landings added energy.
- **The strike, to 60 s:** 6 626 strikes with the switch against 14 997 without, with medians of 14.2 and 6.0 N·s. The
  worst pairing is 1.35e-17 m⁴/s, so no force is unpaired.

**The timings** moved with the load: the sheet probe's step took 0.253 ms with the switch and 0.224 ms without. The
builder's unloaded figures (0.170 and 0.159 ms) stay the cost.

**Rule 1 is complete:**
- `tsc` is clean for the app and the server (my run, on `dd4f329c`).
- **`src/wave`** (the builder's part 5) passed: 110 test files passed and 37 skipped; 1 310 tests passed and 43 skipped. It
  ran from 14:34 to 19:46 UTC, which includes the 3 h 24 min pause. Nothing timed out.
- **The whole suite, in five parts:** 369 test files passed and 37 skipped (406 in all); 3 778 tests passed, 23 expected
  failures and 43 skipped. The round adds no skip.
- The byte check and the pairing are above.

**Still not checked:** the page's build cost, and the Classic pair of films.

**What this changes:** nothing in my summary above. The numbers hold and rule 1 passes, so round 1 could merge behind its
switch, off by default, on his word. The fold bar is still missed, and the dark wedge is still the main visible defect.

## The builder's wedge round (Claude Opus 5.5, high effort, 2026-12-03, about 00:40–01:40 UTC)

*Brief: [BRIEF-wedge.md](BRIEF-wedge.md). Branch `claude/lip-wedge`, from `86f46270`. His words: "Yes, find the cause", then
"continue with all the work dont wait for my feedback". Every film: the dev film tool in watch mode,
`?inpage&record&spot=pool&size=big&waves=thrown`, the page's seed, Rich at Medium (`&graphics=medium`), CPU tier,
1280×720. The films and sheets are in the main checkout's `recordings/lip-wedge/` (not committed).*

### The cause

**The thrown sheet is drawn as an almost opaque sheet of bottomless-water colour.** The dark navy wedge is the whole
thrown sheet, seen from its front.

- **The opacity** (`richLip.ts`, `richLipBody`, the line `diffuseColor.a = mix( max( 0.55, 1.0 - exp( -4.0 *
  vLipThickness ) ), 0.97, vLipFoam )`). It lets e^{−4t} of the background through: 4 per metre, whatever the water. The
  thrown sheet's water is 0.59 m thick at the median (0.26–1.32, round 1's table). So the sheet is 0.906 opaque at the
  median, 0.647 at 0.26 m and 0.995 at 1.32 m. The pool's own water attenuates a beam by 0.39, 0.11 and 0.06 per metre
  (650, 550, 450 nm; `beamAttenuation`, pool turbidity 0.05). Over 0.59 m it keeps 0.79, 0.94 and 0.96 of the light. A
  real lip that thick is glass with a green bias (`docs/research/water-physics/lip-thickness-and-foam-2026-11-13.md`
  §2). The `−4` came with the parcel lips at the other spots (G9); it does not read the spot's water.
- **The colour** (`richLipBody`: `diffuseColor.rgb = waterDeepReflectance * waterBodyGain`). It is R∞ of bottomless
  pool water, 0.0013 / 0.0101 / 0.070, times the body gain 4: (0.005, 0.041, 0.281). Lit by the sun and the sky, that
  is deep navy.
- **Nothing lights it from behind in these views.** The sky's light through the lip is added only where the view ray
  points up (`lipSkyward = smoothstep( -0.1, 0.2, lipThrough.y )`). The raised and front cameras look down onto the
  sheet, so it adds nothing. The sun's crest light needs the sun behind the lip. The sheet faces these cameras, so its
  Fresnel reflection is about 2 %.
- **The same wedge without round 1's switch.** With `?thrownSheet=smooth` off, the wedge is in the same place, with the
  pleats' shading over it. So it is not round 1's doing.

**What it is not** (each from the A/B stills, unless said):
- **Not the winding or the normals.** Front faces drawn red and back faces blue: the whole wedge is red and uniform.
  These cameras see the sheet's front, and every triangle in it is wound the same way.
- **Not the underside.** The same still: no back face is in view.
- **Not transparent self-overlap.** The diffuse light alone, drawn opaque, is already the same navy, so one layer is
  that dark by itself. Where the curl lies over itself, the layers only stack the same colour.
- **Not shadows** (code read). The sheet casts none (`castShadow` is false) and receives none: High's `surfaces`
  shadows go only to the sea, the seabed and the far field (`main.ts`, `shadowSurfaces`).
- **Not the water light (ruling 25e) or the land haze.** The specular-only and emissive-only stills are black where
  the wedge is. The land haze adds nothing nearer than 25 m (`HAZE_NEAR`), and these cameras stand 7–15 m from the
  lip. The water light's body gain would only scale the navy.
- **Not the body colour as the sheet thickens.** The colour is the same at every thickness; the thickness sets only the
  opacity.

### The A/B stills

All from the front camera (`side=0&shoreward=14&lift=2`) at 3 s, the same seed, cropped to the lip, one change each.
The changes are a local patch, kept as [wedge-debug.patch](wedge-debug.patch) (`?lipDebug=…`; it applies to base
`6170d49d`'s `LipSheetMesh.ts`; not part of the branch's code). Contact sheet: `recordings/lip-wedge/sheet-diag-front3.jpg`;
crops in `recordings/lip-wedge/crops/`.

| Still | Change | What it shows |
|---|---|---|
| `diag-off-base` | `?thrownSheet` off | The wedge, with the pleats' shading |
| `diag-on-base` | `?thrownSheet=smooth`, as is | The wedge (round 1's `front3-on`, reproduced) |
| `diag-face` | front faces red, back faces blue | All red: the sheet's front, one winding |
| `diag-normal` | the world normal as a colour | Smooth, no flipped patches |
| `diag-diffuse` | the diffuse light only, opaque | The same navy as the wedge |
| `diag-spec` | the specular light only | Black: no sky reflected at this angle |
| `diag-emis` | the emitted light only (sun and sky through) | Black: no light through |
| `diag-body` | the body as a slab's own backscatter, R∞ (1 − e^{−2ct}), the opacity as is | Darker still: the opacity hides what is behind |
| `diag-alpha` | the opacity as a slab's, 1 − e^{−ct}, the colour as is | The wedge is gone: the face behind shows through |
| `diag-slab` | the fix | The wedge is gone |

### The fix: `?lipShade=slab`

Off by default; online rooms pin it off (`main.ts`, beside `thrownSheet`). Drawn only.
- **The switch.** `lipShadeSwitch` (`LipSheetMesh.ts`) sets `SurfZoneConfig.lipShade`, read on the pool's Barrel and its
  Thrown lip choice. `PhysicalMode` passes it to `LipSheetMesh.setShade`. The solver never reads it.
- **What it draws.** Only the thrown sheet (`showTriangles`) changes material; the parcel lips at the other spots keep
  theirs. In Rich it is `richLipSlabBody` (`richLip.ts`), on a second `MeshPhysicalMaterial`:
  - the view ray crosses the sheet's thickness, lengthened by its refracted angle (at least 0.2), t, as the swept
    barrel's sheet does (`sweptSheetBody`);
  - the light behind comes through as e^{−ct} of the pool's own water and (1 − F)² through the two faces. That share is
    the drawn background itself: the material blends ONE, ONE_MINUS_SRC_ALPHA with alpha = 1 − that share. So nothing
    behind the sheet is modelled;
  - the sheet's own light is added on top: its backscatter R∞ (1 − e^{−2ct}) lit as the body is (two-flux, as
    `sweptSheetBody`), its Fresnel reflection of the sky (three's specular, as before) and the sun's crest light when the
    sun is behind (as before);
  - the sky sampled through the lip is dropped: the real background is there now;
  - the fog and the land haze fade only the added light (their colour is scaled by alpha), because the background is
    faded already.
- **Classic** gets the same opacity on a second `ShaderMaterial` (`classicSlabFragment`): its own colours and Fresnel,
  with alpha 1 − e^{−ct}(1 − F)².
- **The numbers** for the pool's water (`lipSlabKept`, tested): alpha 0.128 face on at 0.59 m (it was 0.906), 0.080 at
  0.26 m and 0.220 at 1.32 m; at 60° 0.205 at 0.59 m; at a grazing cosine of 0.1 it is 0.860, because the faces reflect.
- **One approximation.** The share kept is one number for the three channels, weighted by luminance. A real 0.59 m lip
  also takes more red (0.79 against 0.94 in green), a slight cyan tint, which this does not draw.
- **Honest to a real lip.** It is the knowledge base's rule for the outer face: "sky reflection plus transmission"
  (`lip-thickness-and-foam-2026-11-13.md` §3), and its numbers (§2). It adds no white and no colour of its own.

**What he will see.** The navy wedge is gone in all three cameras and in Classic. The thrown sheet now reads as clear
water: from the front it is faint, a glassy veil over the face, with the tube's own shading behind it. A real clear
lip shows itself more than this one does, through refraction (the face behind bent by the curved sheet) and its torn,
white edge. This switch draws neither: no refraction (a parallel slab bends nothing, but a curved lip does), and the
torn edge is defect E, kept for the spray round.

### The checks

- **`tsc`:** clean for the app (`tsc -b`, exit 0) and the server (`tsc -p server/tsconfig.json --noEmit`, exit 0).
- **The tests**, each part with one worker (`vitest run --maxWorkers=1 <paths>`), each run to completion on the final
  code, exit 0:
  - `src/scene`: 96 files, 805 tests passed (round 1's 800, plus 5 new in `LipSheetMesh.test.ts`);
  - `src/game`: 41 files, 485 tests passed;
  - `src/ui src/net src/audio src/devTools src/dev server scripts`: 64 files, 545 tests passed and 2 expected fails.
  - **Not run: `src/wave` and `src/physics`.** This round changes no code there. `src/wave` gains one optional field on
    `SurfZoneConfig`, a type and a comment that the solver never reads; `tsc` checks it, and the byte probe below shows
    the sim unchanged. `src/wave` took about 1 h 50 min of running in round 1.
  - The new tests: the switch's parsing; the thrown sheet keeps the look's own material when off and takes the slab only
    when on, with the same triangles, and a parcels lip afterwards goes back to its own; the slab's blending; the slab
    program changes only the body, the fog and the haze (every haze route); and `lipSlabKept` against the pool's water.
  - **The switch-off program is the base's.** A one-off check (not committed) built the Rich lip's program from this
    branch and from base `6170d49d`'s `LipSheetMesh.ts` and `richLip.ts`, for each haze route: the vertex and fragment
    programs, the uniforms, the cache key, and the Classic material's shaders and blending are identical.
- **The byte probe** ([runs/bytes-wedge.txt](runs/bytes-wedge.txt); `bytes-probe.ts` bundled from base `6170d49d`'s `src`
  and from this branch; to 40 s; the 30 s and 40 s hashes and the hash of every second's hash):
  - **The switch off, base against this branch:** all six pairs hash the same. Canyon `95ca223f8a7388cb`, the default
    pool `05b08eae0bf4139d`, the Barrel at 1.8 m `30e04710469bc76d` and 1.5 m `70d77f001cc3bc26`, the Thrown lip choice
    at 1.8 m `293bc508b7107f75` and 1.5 m `4c7d3e719db7d283`. These are the hashes in round 1's `runs/bytes.txt`.
  - **The switch on:** the Thrown lip choice with `?lipShade=slab` hashes as without it, at both sizes
    (`293bc508b7107f75`, `4c7d3e719db7d283`). With `?thrownSheet=smooth`, adding `?lipShade=slab` changes nothing either:
    `84c24a126c61f56a` at 1.8 m and `19477ab704633e4f` at 1.5 m, both ways. The probe hashes the rows, the sheet the page
    draws (and the rider meets) and the ledger, so the switch changes none of them.
- **The cost.** Not measured in the browser. By the code: the same triangles and the same page build
  (`showTriangles` is unchanged but for choosing the material). The Rich slab program drops one environment-map lookup
  (the sky through the lip) and adds about a dozen arithmetic operations (three exponentials, a square root, a dot);
  the Classic slab adds about as many. Turning the switch on compiles one more program the first time the sheet draws.

### The films

Each in its own folder under the main checkout's `recordings/lip-wedge/`, with `waves.mp4` (15 s) and stills at 0, 3, 6, 9,
12 and 15 s: `raised-base`, `raised-slab` (`side=12&shoreward=8&lift=4`), `low-base`, `low-slab` (the defaults),
`front-base`, `front-slab` (`side=0&shoreward=14&lift=2`), all with `?thrownSheet=smooth`, Rich at Medium; and the Classic
pair `classic-raised-base`, `classic-raised-slab` (Medium with the Classic look set in the page's saved settings, removed
afterwards). Contact sheets, without the fix on the left and with it on the right: `sheet-raised.jpg`, `sheet-low.jpg`,
`sheet-front.jpg`, `sheet-classic-raised.jpg`; and the phase 1 stills, `sheet-diag-front3.jpg`. The phase 1 films
(`diag-*`) are 4 s each.

**My read of the sheets.** Raised: the navy blade at 0–15 s is gone; the curl behind it shows through, a little darker
where the tube is. Front: the wedge at 0, 3, 9 and 15 s is gone; the lip is a faint glassy line. Low: the small navy
flap at the tip at 0 s is gone. Classic: its dark teal blade at 3 s is gone.

### For Vicente

- I found the cause of the dark wedge. The thrown sheet was drawn almost solid (about 90 % opaque), in the colour of
  very deep water.
- A real lip of clear water this thick is almost like glass. You see the wave behind it.
- I made a new switch: `?lipShade=slab`. With it, the sheet lets the wave behind it show through. The dark wedge is
  gone.
- The switch only changes the picture. The water and the hits on the rider are the same.
- The lip now looks faint from the front. A real lip also bends the light and has a torn white edge. We do not draw
  those yet.
- To try it: the Thrown lip with `?lipShade=slab` (and `?thrownSheet=smooth` if you like).

### Not done

- Not merged; the merge is his word, after the coordinator's review.
- No refraction and no red tint through the sheet (above).
- The cost not measured in the browser (above).
- `src/wave` and `src/physics` not run (above).

## The coordinator's check of the wedge round (Claude Opus 5.5, 2026-12-03, about 03:20 UTC)

I checked the builder's evidence on `42d94356`. Every check below is my own unless it says otherwise.

**The cause, read in the code at base `6170d49d`** (`src/scene/water/richLip.ts`, `richLipBody`):
- `diffuseColor.a = mix( max( 0.55, 1.0 - exp( -4.0 * vLipThickness ) ), 0.97, vLipFoam )`. So the sheet is 0.65 opaque at
  0.26 m, 0.91 at 0.59 m and 0.99 at 1.32 m. I recomputed all three.
- The body is `waterDeepReflectance * waterBodyGain`, the colour of bottomless water.
- The only light through the sheet is the sky's, gated by `lipSkyward`. The raised and front cameras look down onto the
  sheet, so nothing comes through.
- So these views see a nearly solid navy sheet: the wedge. It is the drawing, not the pleats, and the switch-off films show it
  too.

**The fix** (`richLipSlabBody`, `lipSlabKept`):
- It reuses the game's own water optics (`beamAttenuation`, `refractedCosine`, `schlickFresnel`), as the swept barrel's sheet
  does.
- It keeps e^{−ct} of the light behind the sheet over the refracted path, through two faces, (1 − F)².
- It adds the sheet's own backscatter, R∞ (1 − e^{−2ct}), its Fresnel reflection and the sun's crest light.
- No light is invented.
- It follows the knowledge base's "glass with a green bias" (`lip-thickness-and-foam-2026-11-13.md` §2). The one stated
  approximation is a single luminance share, so the slight red loss is not drawn.

**The stills** (`sheet-front.jpg`, `sheet-raised.jpg`, in the gitignored `recordings/lip-wedge/`):
- The navy wedge is gone in all six moments of both cameras.
- With the fix, the lip reads as a faint glassy veil.
- From the front it may read too faint for his eye: we draw no refraction and no torn white edge (defect E). His look decides.

**Rule 1:**
- **`tsc`:** clean for the app and the server (my run).
- **The byte probe, my run** (`bytes-probe.ts` rebuilt on `42d94356`, to 40 s):
  - With the switch off, the six pairs hash as base: Canyon `95ca223f8a7388cb`, default pool `05b08eae0bf4139d`, Barrel 1.8 m
    `30e04710469bc76d`, Barrel 1.5 m `70d77f001cc3bc26`, Thrown lip 1.8 m `293bc508b7107f75`, Thrown lip 1.5 m
    `4c7d3e719db7d283`.
  - `?lipShade=slab` hashes the same at both sizes, and `?thrownSheet=smooth` with and without it hashes the same
    (`84c24a126c61f56a`). So the switch changes only drawing.
- **The suite, all five parts:**
  - **My runs on `42d94356`:** `src/physics` 58 files, 638 tests passed and 21 expected fails. `src/wave` 110 files passed and
    37 skipped, 1 310 tests passed. It ran 01:40–03:18 UTC.
  - **The builder's runs on the final code:** `src/scene` 96 files and 805 tests; `src/game` 41 files and 485 tests; the first
    part 64 files, 545 tests and 2 expected fails.
  - **In all:** 369 files passed and 37 skipped of 406.
- **The online pin:** `lipShade: undefined` beside `thrownSheet` in `main.ts`.

**Not checked:** the drawing cost in the browser.

**My summary for him:** the wedge's cause is found and fixed behind `?lipShade=slab`, off by default. Only the picture
changes. Rule 1 passes. The lip now looks like clear water and may look too faint. Merging is his word.
