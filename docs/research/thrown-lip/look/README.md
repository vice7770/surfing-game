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
