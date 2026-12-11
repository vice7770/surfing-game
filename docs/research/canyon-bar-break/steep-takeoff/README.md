# A steeper take-off on the corrected water (round W3)

## The builder's round W3

*Claude Opus 5.5, the builder, wave track, high effort. Branch `claude/steep-takeoff` from `claude/one-physics` a22cc894
(brief 4e5a8742). Phase 1 (read only, no game process) written from 10:55 UTC, 2026-12-11.*

Tags: [M] measured or computed this round from the game's own functions, [I] my inference, [S] sourced (the advisor's
answer, cited where used).

### Phase 1, step 1: where the take-off face comes from (Canyon B, Big, `vb`, the corrected water)

All lines are at a22cc894 (this branch's base; the brief commit adds only text).

**The rider's place** [M] (`bed-map.ts`, this folder; its output `out/bed-map.txt`):
- The probe places the prone rider at `focus.x + rideLineupAlong`, `focus.z − rideLineupOffset`
  (`docs/research/stability/speed-read/speed-probe.ts` 1321–1323), with `focus = sim.breakPoint()`.
- `breakPoint` → `takeOffPoint` (`src/wave/SurfZoneSimulation.ts` 3378, 1688–1715): on Canyon B the peak's x is
  `CANYON_B.takeOffX` −112 (`src/wave/Bathymetry.ts` 574), the upcoast bar's tip; z is where the bed first reaches
  `canyonTakeOffDepth` (1583; `CANYON_TAKE_OFF_DEPTH` 0.95 + 1.11 Hs, 1543) = 3.61 m at Big, scanning in from the
  relaxation zone (`firstReaching`, 1718). Take-off (−112, −180.5).
- The start: `CANYON_START_ALONG` −10 m along shore (1672) and `CANYON_RIDE_LINEUP` 3 m seaward at Big (1617–1621;
  `rideLineupOffset` 1650). Start (−122, −183.5), on the upcoast bar's −x arm, 3.71 m of still water.
- The take-off depth and the 3 m start were both fitted on the bars' old onset 0.40 (their notes at 1535–1543 and
  1600–1616: "re-measure if the bars, their breaking or the swells change"). `vb` changes the breaking, so neither has
  been re-fitted for it.

**The bed under the take-off** (`src/wave/Bathymetry.ts`):
- `CANYON` (259–) with version B's `CANYON_B` (574): the upcoast bar `upPeakX` −112, `upSlope` 1/50, `upRounding` 12,
  `upReach` 55, `upCrestZ` −130, `upCrestDepth` 2.6 (411); the arms' `barAngle` 40°, `barTaper` 12, `barKnee` 15 (406);
  the floor `floorDepth` 5 from `floorEdge` −230, ramping down at 1/30 seaward of it (386).
- `canyonBarDepth` (1012–1029): a V of contours from the tip, `d = tan θ (√(u² + b²) − b) − z`; along d the profile is
  `top·d + (slope − top)·rounded(d + crestZ, barKnee)`. On the upcoast bar `top` = 2.6/130 = 1/50 = `upSlope`, so the bar
  is one plane at 1:50 from the 5 m floor to the waterline: no knee, no step, no trough [M: every 5 m from z −260 to −120
  reads 1:50.0 at x −122 and x −112].
- `withBars` (1098–1107) and `canyonSeaDepth` (1056): the bar where it is shallower than the floor and the 1:15 beach
  face, faded past each arm's reach. Along shore at the start's z the bed is shallowest at the tip (3.67 m at x −110) and
  deepens slowly to either side (3.71 m at −120, 4.14 m at −150, 4.19 m at −60) [M].
- The `+x` arm's bowl (`bowlFrom` 55 m from the tip, 475; `bowlArmAngle` 32°, 483) starts at x −57, 65 m from the start:
  it does not touch the take-off.

**The breaking rule at the take-off** (`vb`):
- `BAR_BREAK.vb` onset 0.45, end 0.35 (`Bathymetry.ts` 1149–1152); `barBreakSwitch` (`src/game/PhysicalMode.ts` 729),
  read on version B only (`SurfZoneSimulation.ts` 1981–1982).
- `canyonOnset` (1131–1137) and `canyonEnd` (1160–1166) blend the bars' pair in only where the bed is `onsetShallow` 3 m
  or shallower, easing back to the spot's 0.65 / 0.15 by `onsetDeep` 4.5 m (422). The take-off's 3.6–3.7 m is inside that
  easing: at the start the onset reads 0.53–0.54 and the end 0.25–0.27; `vb`'s own 0.45 / 0.35 is reached only at 3.0 m,
  about 30 m further in (z −150) [M].
- The solver's threshold (`src/wave/BoussinesqSolver.ts` 496–541, the line at 537): a cell breaks when its surface rises
  faster than `√(g h) · (onset + (end − onset)·ramp)`, the ramp over Kennedy's T* after the break's age. Before the first
  break a face can steepen until `c·tan θ ≈ onset·√(g h)`. The wind scales the onset (`windOnsetScale` 1431–1434, set at
  2007): calm in the probe, so 1.
- The breaking age passes along the crest by rule A on the bars (`barJoin` 0, 432; `canyonJoin`).

**The swell** (`src/game/SurfConditions.ts` 80; `src/game/PhysicalMode.ts` `swellFor` 257): Big is Hs 2.4 m, Tp 14 s,
spread 0.2 but `REFRACTED_SPREADING` 150 (PhysicalMode 115), direction 0 (square to the beach). Its height is given at
5 m (`CANYON_SWELL_DEPTH`, `SurfZoneSimulation.ts` 1448) and de-shoaled to the 7.9 m edge (`edgeHeight` 1451: Hs 2.17 m
there) [M]. `surfZoneSea` (1467–1490) builds the random sea from 64 components (`GPU_TIER_COMPONENTS`, PhysicalMode 169;
the probe asks the GPU tier's sea on the CPU), seeded per run.

**The crest along the shore:** square crests meet the bar's V (40° arms, the tip rounded over 12 m) and refract onto the
tip; the bar's notes give the arms' swell as 0.65–0.75 of the tip's 30 m down each arm (`Bathymetry.ts` 391–405). The
start, 10 m down the −x arm, sits just off the focus.

**The face the probe reads:** `proneStation` at the board's middle (`speed-probe.ts` 1094–1100): the surface's fall along
the board's level heading, from `PhysicalSurfWater.sampleAt`'s slope (`src/physics/PhysicalSurfWater.ts` 860–901), the
solver's own surface. The window is `inTakeOffWindow` (`src/physics/takeOffCue.ts` 36–42: shoreward at ≥ 0.8 of the
crest's speed and ≥ 3 m/s, at least halfway up the face, between 1.1 and 2.2 face heights ahead of the crest).
`&flowW=kinematic` changes the water the board feels, not this surface.

**What that adds up to** [I]: the rider takes off on a plain 1:50 slope, in water where `vb`'s onset is still easing up
toward 0.65. On a 1:50 plane a wave of Hs 2.4 m, Tp 14 s steepens slowly over tens of metres (Iribarren about 0.2–0.25 on
this bar, spilling), so 3 m outside the fitted take-off the window's face is 12.6° at the median and 17° at its steepest
(W2c's K0 row), below the 20–21° that W1 measured by the curl at onset.

### Phase 1, step 2: the advisor's levers

The water-physics advisor answered at 11:07 UTC, in a read-only consult the coordinator holds; I read it in full. In
short [S, as the advisor cites them]:
- **Real faces:** a 1:50 beach-break spiller at Hs 2.2 m, Tp 14 s (Carini 2019, Duck) reaches 21–22° at onset and 25.5°
  just after; about 17° 1.4 s before onset; plungers about 30°. So 19–21° under the board is realistic in about the last
  second before the peak spills; 22–24° only for the steeper sets.
- **The game:** `vb` gives 21.0° at onset on Big (W1), about 1–4° under a real spiller; the window's 12.6–17° is a real
  spiller 1.5–3 s before onset. In this solver the face at the catch is set by the breaking onset (the rise-rate test
  is a slope limit), not by the bed.
- **"An earlier onset" steepens nothing:** a steeper take-off needs a later onset. The brief's example was the wrong way.
- **Two traps:** the start is fitted to the old 0.40 onset (every later onset needs its own start); on Big `vb`'s 0.45 is
  only about 0.52 where the sets break (the depth easing).
- **Its levers:** (1) a later onset where Big breaks, within the 1:50 spillers' measured range: the bars' `onsetDeep`
  4.5 → 4.0 / 3.8 / 3.7 m; (2) a plunge-leaning tip, a steeper seaward face with an onset keyed to ξ; (3) a peakier tip
  (`upRounding` or `barAngle`). Offshore wind as a free control; an unsourced bound at an onset of 0.75.

## The registration (phase 1, step 3)

*The coordinator's decisions (under rule 8), sent at about 11:12 UTC, registered here before any run. The builder's notes
on how each is built are marked as such.*

### The arms

All on Canyon B, Big, `barBreak=vb`, `flowW=kinematic`. Each is a dev switch on this branch only, off by default, read
only with `barBreak=vb` on version B, and pinned off in online rooms beside `barBreak`. With every switch off the game
must equal the base.

| Arm | Knob | Sizes | Effective onset at 3.61 m (Big's fitted break) [M, the code's arithmetic] | Effective end there |
| --- | --- | --- | --- | --- |
| base `vb` | none | | 0.52 | 0.28 |
| **A** (lever 1) | the bars' `onsetDeep`, `?barDeep=<m>` | 3.7, 3.8, 4.0 m | 0.64, 0.62, 0.58 | 0.16, 0.18, 0.22 |
| **X** (the bound) | the bars' onset 0.75, `?barBound=0.75` | 0.75 | 0.75 | 0.35 |
| **W** (a control) | the game's offshore wind, −5 m/s (probe-only) | −5 m/s | 0.52 × the wind's scale (about 1.04) | 0.28 (the wind scales the onset only) |

- **A, lever 1.** `onsetDeep` is the depth by which the bars' rule has eased back to the spot's 0.65 / 0.15
  (`Bathymetry.ts` 422; read only by `canyonOnset` and `canyonEnd`). Moving it from 4.5 m to 3.7–4.0 m keeps `vb`'s
  0.45 / 0.35 at 3 m and less (Medium unchanged), and raises the onset where Big breaks. *Builder's note:* the field is
  shared by the onset and the end, so the end where Big breaks falls toward 0.15 with it (the column above); that is the
  field as the code has it, and it is reported per break cell.
- **X, the bound. Unsourced, above every published onset (0.65 at most), never ships, and labelled so wherever it
  appears.** It answers one question: is a steeper face enough at all? *Builder's note:* it sets the bars' onset to 0.75
  and their `onsetShallow` to 4.0 m (`onsetDeep` stays 4.5), so the onset is 0.75 and the end `vb`'s 0.35 wherever the bed
  is 4.0 m deep or shallower, easing back to 0.65 / 0.15 by 4.5 m so the floor does not break.
- **W, a control.** The game's own "offshore" (−5 m/s, `SurfConditions.ts` 149) on plain `vb`; it scales the onset by
  `windOnsetScale` (`SurfZoneSimulation.ts` 1431–1434). In the headless sea it changes nothing else (the chop and the
  sound are the page's). The probe hard-codes calm wind, so W is a probe-only change (an env `WIND`).

### Not registered

- **Lever 2, a plunge-leaning tip** (a steeper seaward face at the tip with an onset keyed to ξ): it reopens his 10-23
  ruling, "one bar, spilling all the way in", and the question of a tube at the Canyon; the reef tube is his last stage.
- **Lever 3, a peakier tip** (`upRounding` or `barAngle`): its gain comes through the depth-easing artefact (a deeper
  break reads a higher onset), and it risks the arms' peel (at 60–65° the arms' white stalled, `Bathymetry.ts` 399–402).

### The measures (added to W2c's)

W2c's reader columns stay (waves, windows, stands and their speed, `sM` median and steepest, the angle to the face, the
speed through the water, the windows on breaking water). Added:
- **The wave-only face:** the steepest 2 m chord 2–4 m ahead of the crest, in the start's column ± 4 m along shore, from
  the window's opening to 1 s after it, and at each wave's onset in that column. Beside `sM`. *Builder's note:* read
  from the solver's own surface in each solver column whose centre lies within ± 4 m of the start's x; the crest is the
  column's highest surface within ± 4 m of the board's crest (the probe's wave frame); chords centred 2–4 m shoreward of
  it every 0.25 m; at an onset the crest is the column's highest surface within 6 m seaward of the breaking cell. Read
  only (no reaction, no water sample), in new row kinds the old reader ignores.
- **|∇η| under the board** from the `q` row's `sl`, as atan, beside `sM` (which is along the heading).
- **The effective onset and end at each arm's break cell:** the solver's own onset × the wind's scale × the cell's onset
  factor, and the cell's end, at every new break (a column's outermost cell with strength > 0.3 jumping more than 5 m
  seaward, the game's onsets without their filters).
- **Each arm's 90 % break depth at the tip,** by the take-off fit's own definition (`CANYON_TAKE_OFF_DEPTH`; the
  canyon-beach-break report): each crest's most seaward break in the tip's column (x −112 ± 4 m), the 90th percentile of
  their still depths (that report's quantile). *Builder's note:* crests are the tip column's breaks grouped in time (a
  gap of more than 3 s starts a new crest), not that report's phase density.

### The starts

- Each arm's primary start is 3 m seaward of its own measured 90 % break depth at the tip, given to the probe as
  `startOut` (m seaward of the take-off at z −180.5; along shore the start stays 10 m to −x). On the tip's 1:50 axis a
  depth D lies at z = −50 D, so `startOut` = 3 + 50 D − 180.5.
- The base `vb` break depth is measured and reported too.
- The break depths come first, from a solver-only run of the same bundle (no riders), the same address, seeds 1–3, 12
  peak periods, the probe's 1/60 s step (so the sea is the catch runs' own).

### The controls

- **C0, the gate:** with every switch off, the new bundle reproduces K0 (`vb`, the corrected water, 3 of 42) and 3.9k's
  T (`vb`, today's water, 19 of 42) to the digit on W2c's reader. One seed of each suffices if every old row matches
  exactly (the control row's wall-clock spin-up and the closing row's seconds aside).
- **C1:** each arm's knob also on today's water (no `flowW`), seed 1 at least.

### The lines (the brief's)

- **L1, the pass line:** at least 12 stands of 42 at 15–19 km/h on the corrected water (3.9m's C1).
- **L2:** the face under the board's middle in the window, median and steepest (W2c's columns), with the wave-only face
  and |∇η| beside them.
- **L3:** his 10-11 rule, at most 1 window in 10 opening on breaking water (`brk` ≥ 0.3).
- **L4:** the wave elsewhere: the onset's place and time against base `vb` (the break depths, the start-column onsets),
  the face at onset; any close-out.
- **L5:** where the probe rides on after the stand, the falls and the speed in the first 2 s, against today's water.
- **Compared against** K0 and W2c's `kennedy` at −12 m (8 of 39, steepest 20.0°). **Never against today's 12.7° stands,**
  which carry the hidden 60–150 N push.

### The order and the gate (at most 2 game processes, about 4 hours)

1. C0.
2. The break depths: base `vb`, X, A3.7.
3. The catch jobs: X and A3.7 at their own starts, seeds 1–3.
4. The gate:
   - if X stays well under 12 of 42, the face lever cannot reach L1 even past the published onsets: skip A3.8 and A4.0, run
     C1 (today's water, seed 1) for X and A3.7, and report;
   - otherwise A3.8 and A4.0 (seeds 1–3), C1 for every arm, and held-out seeds 4–5 on the most realistic arm that meets L1
     with L3 held.
5. W, and a −8 m start on A3.7, only if time allows. Short of time: drop W and the −8 m start first, then A4.0.

## Phase 2, stopped at step 2: a premise is wrong

*Written from 12:13 UTC, 2026-12-11. Phase 2 ran from 11:17 UTC on the coordinator's word, at most 2 game processes. It
stopped after step 2 (the break depths), before any catch job, because the measured break depths contradict the premise
the arms A were sized on. The queue was stopped by hand at 11:57 UTC after X's and A3.7's first seeds had started; no
other job ran.*

### For Vicente

- The test harness still gives exactly the same results as before with the new switches off (checked row for row).
- On V&B, your Big waves break shallower than the take-off was set for. Nine in ten of them have started breaking by
  about 3.2 m of water at the peak; the take-off was set at 3.6 m, from the older rule. So the rider waits about 30 m
  seaward of where most waves break, on faces that have not steepened yet.
- Where they break, V&B's own threshold (0.45) is already in force, so the planned "later onset between 3 and 4.5 m"
  barely touches them. In the first seed it moved nothing: the same depths, the same faces at the break (about 20°).
- The deliberately unrealistic bound (0.75) does steepen the wave: about 25° at the break, against about 20°. But Big then
  breaks in about 2 m of water, 50 m further in, so the rider would have to start some 70 m in from today's start.
- No catch has been tested yet. Before any, the coordinator has to decide what the realistic arm should be.

### C0, the gate [M]

- The bundle carries the switches (off) and W3's read-only rows (`WFACE=on`). Its K0 and T job lines, seed 1, reproduce
  every old row of the surfer track's K0 and 3.9k T runs exactly: 4846 of 4846 and 12876 of 12876 rows (the control
  row's wall-clock spin-up and the closing row's seconds aside), and W2c's reader prints the same lines (`out/c0.txt`).
- The switches' own checks: `tsc` clean; the touched tests for `barBreak`, `barDeep` and `barBound` pass (4 of 4, run by
  name). *The full run of the three touched test files was still going at the time of writing.*

### The break depths [M]

The tip's column (x −112 ± 4 m), each crest's most seaward break (strength > 0.3, a column's outermost cell jumping
seaward more than 5 m), its still depth; crests grouped by phase (`tools/w3face.py`). The same sea as the catch runs (the
probe's address and 1/60 s step, `BREAKONLY=on`); `out/breaks-and-c0-windows.txt`.

| Arm | Seeds | Crests | Break depth, median | **90 % (the fit's)** | One in ten breaks seaward of z | Effective onset at the break, median | Wave-only face at the break, median (q25–q75) | Start by the rule (`startOut`) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| base `vb` | 1–3 | 44 | 2.31 m | **3.17 m** | −158.5 | **0.450** | 20.4° (18.8–21.9) | −19 m |
| base `vb` | 1 | 16 | 2.00 m | 3.03 m | −151.5 | 0.450 | 19.4° (17.7–20.4) | −26 m |
| A3.7 | 1 | 16 | 1.99 m | 2.94 m | −146.5 | 0.450 | 19.5° (17.6–20.9) | −30.5 m |
| X (0.75, unsourced) | 1 | 12 | 1.71 m | 2.08 m | −103.5 | 0.750 | 24.7° (23.0–28.1) | −73.5 m |

The start by the rule is 3 m seaward of the 90 % depth on the tip's 1:50 axis, against the take-off at z −180.5:
`startOut` = 3 + 50 D − 180.5. Today's start is +3.

- **Where `vb`'s Big breaks:** 35 of the 44 crests break at 3.0 m or less, where `vb`'s 0.45 / 0.35 is whole; the other 9
  break at 3.0–3.6 m on an onset of at most 0.52. The fitted take-off (3.61 m, from the bars' old 0.40) lies seaward of
  nine in ten breaks, and the start 3 m beyond it.
- **So the premise "`vb`'s 0.45 is about 0.52 where Big breaks" does not hold [M].** It is the onset at the fitted 3.61 m,
  not at the breaks. The arms A move only the 3.0–4.5 m band, so they reach about one crest in five. A3.7's first seed
  moves nothing measurable (90 % depth 2.94 against 3.03 m on the same seed, the face at the break 19.5° against 19.4°).
- **X steepens the wave as the advisor's table predicted:** about 25° at the break (against 20°). It also moves the break
  about 1 m shallower and 48 m further in (one in ten seaward of z −103.5 against −151.5), which is an L4 change of its
  own.
- **The window's wave-only face** (C0's seed 1, base `vb`, the corrected water): the steepest 2 m chord 2–4 m ahead of the
  crest within 1 s of each window's opening is 20.2–21.4° (3 windows), while `sM` under the board peaks at 16.3–17.5°.
  On today's water (the same sea) it is 14.5–21.0° over 7 windows, 6 of which stood. The wave offers about 20–21° near
  the board within a second of the opening; the board's middle reads 3–4° less [M, n small].

### What the coordinator has to decide [I]

1. **A as registered cannot test lever 1.** To raise the onset where `vb`'s Big breaks (2–3.2 m), the knob has to act at
   those depths: for example the bars' onset itself (0.45 → 0.50 / 0.55 / 0.60 with `vb`'s end), or `onsetShallow` and
   `onsetDeep` together. Either reaches Medium too (its breaks sit in the same depths), unlike A.
2. **The starts.** The rule puts base `vb`'s start at −19 m (seeds 1–3), close to W2c's −12 m, and X's at about −73 m.
   On X, his 10-11 rule (L3) needs checking at a start that far in.
3. **Whether to run X's catch at all** at −73 m. It is the bound, and it is the only arm that changes the face.

### Not done

- Step 3 (the catch jobs) and everything after it; C1; W; held-out seeds.
- The break depths for A3.7 and X on seeds 2–3 (seed 1 only).

### The files (phase 2 so far)

- `w3-probe.ts`: the speed probe copied, with `WIND`, `BREAKONLY` and `WFACE` (its header).
- `tools/queue.py` (W2c's, its folder taken from `W3_DIR`), `tools/w3face.py` (the reader), `tools/c0check.py` (the
  row-for-row check), `tools/w2face.py` (W2c's reader, unchanged).
- `jobs-1-c0-bd.txt`: the jobs in the order queued (the queue was stopped after X's and A3.7's seed 1).
- `out/c0.txt`, `out/breaks-and-c0-windows.txt`, `out/queue-1.out`.
- The raw rows stay local.
- The switches: `SurfZoneConfig.barDeep` and `barBound`, `barSteepShape` (`src/wave/SurfZoneSimulation.ts`),
  `barSteepSwitches` (`src/game/PhysicalMode.ts`), pinned off in `src/main.ts`; tests in `PhysicalMode.test.ts` and
  `SurfZoneSimulation.test.ts`.

*The builder (Claude Opus 5.5), wave track, 2026-12-11, about 12:17 UTC.*

## The re-registration (the coordinator's decisions, about 12:23 UTC)

*Registered before any of the runs it orders. The reason: the break rows above. The 3-seed base reads a median break
depth of 2.31 m, the fit's 90 % at 3.17 m and an effective onset of 0.450 (q25–q75 0.450–0.450), and A3.7's seed 1
matches base. The coordinator checked those rows and accepted the premise finding.*

1. **A is dropped.** It cannot test lever 1: Big's breaks sit where `vb`'s 0.45 is whole, and A3.7's seed 1 matches base.
   `?barDeep` stays as built, off by default.
2. **Next, in order, at most 2 game processes:**
   - a. X's break depths on seeds 2–3 (solver-only); X's start by the rule from seeds 1–3.
   - b. The catch, paired by seed (seeds 1–3): base `vb` at its rule start (−19 m) and X at its own. Read for each: L1,
     L3, where Big breaks, per window the wave-only face against `sM`, and per window where the steepest 2 m chord sits
     against the board's middle (ahead or behind, up or down the face): does the board sit below the steep part?
     *Builder's note:* the probe's `wf` rows now carry, at each step, the steepest chord's centre against the board's
     centre of mass: `dz` (m, + shoreward, down the face), `dx` (along shore) and `dh` (m, the chord's surface above the
     surface under the board). The reader reads them at each window's steepest moment. The change only adds fields to
     the new `wf` rows; the bundle's diff against C0's is confined to that read-only code.
   - c. The gate, on X's total stands over seeds 1–3:
     - 6 of 42 or fewer: stop and report. The steepest wave this water makes (unsourced) does not give the catch, so the
       limit is the board's place, not the wave.
     - 7–11: report and wait.
     - 12 or more with L3 held: go on to **A′**, `?barBound=0.55`, then `0.50`: the bars' onset inside the sourced range
       (0.65 or less) with `vb`'s end kept, each at its own break-depth start, seeds 1–3, then C1, then held-out seeds 4–5
       on any arm meeting L1 with L3 held. A′ also reaches Medium; that is noted and not tested.
   - W and the −8 m start are dropped for now.
3. **G10's frame-rate window,** about 14:30–15:00 UTC: on the coordinator's word, running jobs finish and none starts.

### A finding for later (not W3's to act on)

The take-off fit (`CANYON_TAKE_OFF_DEPTH`, `SurfZoneSimulation.ts` 1543: 0.95 + 1.11 Hs, 3.61 m at Big) lies seaward of
nine in ten of `vb`'s Big breaks (their 90 % depth 3.17 m, seeds 1–3). It was fitted on the bars' old 0.40 onset, and its
own comment asks for a re-measure when the bars' breaking changes. Changing it is not this round's job.

## Phase 2, steps a–c: the gate lands at 7–11, so W3 waits (builder, about 13:33 UTC)

### For Vicente

At X, the steepest wave this water makes (the bars break at onset 0.75, a number with no source that never ships), the
test rider stands on **11 of 46 waves** over seeds 1–3, against 2 of 39 on today's corrected water at its own start.
That is close to the 12 the line asks for, but it is not the catch: 6 of 25 windows open on water that is already
breaking (the line allows about 1 in 10), 10 of the 11 stands fall inside the 5 s hold, and the board does 6.9 m/s through
the water 2 s after standing against 10.7 on today's water. A steeper wave helps the catch; it does not give a ride.

### Where Big breaks (step a)

| Arm (seeds 1–3, the tip's column) | Crests | Break depth, median | 90 % (the fit's) | One in ten seaward of z | Effective onset | Face at the break, median (q25–q75) |
| --- | --- | --- | --- | --- | --- | --- |
| base `vb` | 44 | 2.31 m | 3.17 m | −158.5 | 0.450 | 20.4° (18.8–21.9) |
| X (0.75, unsourced) | 38 | 1.89 m | 2.40 m | −119.5 | 0.750 | 25.2° (21.3–28.1) |

X's start by the rule: 3 + 50 × 2.40 − 180.5 = **−57.5 m** (base: −19 m). The catch runs read the same breaks again
(base 46 crests, X 40) and agree within 0.1 m.

### The catch, paired by seed (step b)

Bot b1 with `&deckHollow=dry@1,5`, `none:straight`, prone, corrected water (`&flowW=kinematic&barBreak=vb`), Canyon B
at Big, seeds 1–3. K0 and T are the surfer track's 3.9k rows at −12 m (old water; read here for comparison only).

| Arm | Start | Waves | Windows | Stands | Stand km/h, median (range) | In 15–19 | L1 | L3 (brk ≥ 0.3) | Falls ≤ 2 s / ≤ 5 s | vW at 2 s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| base `vb` | −19 m | 39 | 17 | **2** | 13.4 (12.3–14.5) | 0 | no | 1 of 17 | 2 / 2 of 2 | none |
| X (0.75, unsourced) | −57.5 m | 46 | 25 | **11** | 18.4 (12.6–24.0) | 4 | no (11 < 12) | **6 of 25: fails** | 2 / 10 of 11 | 6.94 m/s |
| K0 (today's water, kennedy) | −12 m | 42 | 12 | 3 | 13.0 (12.0–14.7) | 0 | no | 0 of 12 | 3 / 3 of 3 | none |
| T (today's water) | −12 m | 42 | 26 | 19 | 21.0 (12.0–27.6) | 3 | no | 0 of 26 | 3 / 4 of 19 | 10.69 m/s |

Per seed, X against base: seed 1, 3 against 1; seed 2, 4 against 1; seed 3, 4 against 0. One of X's stands (s2 w13)
opened on brk 0.46; without it X stands on 10.

**The face, per window (opening to +1 s):**

| Arm | `sM` median over each window | Steepest `sM` | Wave-only face, steepest | ... on stands | ... on misses | Angle to the face |
| --- | --- | --- | --- | --- | --- | --- |
| base `vb` | 15.6° | 17.8° | 20.4° (19.2–21.5) | 21.5° (n 2) | 20.4° (n 15) | 10.2° |
| X | 19.3° | 21.4° | 24.8° (22.8–27.4) | 26.5° (n 11) | 24.1° (n 14) | 12.8° |

The board feels 3–4° less than the steepest chord of the wave around it on both arms.

**Where the steep part sits against the board's middle** (at each window's steepest moment; dz + means the chord's centre
is shoreward of the board's centre of mass, down the face; dh + means the chord's surface is above the surface under the
board):

| Arm | All windows: dz, median (q25–q75) | dh | Stands: dz | dh | Misses: dz | dh |
| --- | --- | --- | --- | --- | --- | --- |
| base `vb` | +1.62 m (+1.16 to +1.89) | −0.52 m | +1.71 m | −0.59 m | +1.62 m | −0.43 m |
| X | +0.57 m (−0.21 to +1.25) | −0.36 m | +0.57 m | −0.36 m | +0.45 m (−0.87 to +1.50) | −0.17 m |

The answer to "does the board sit below the steep part?" is **no: it sits above and behind it.** On base `vb`, in 15 of 17
windows the steepest 2 m of face is shoreward of the board's middle (median 1.6 m, q25–q75 1.2–1.9) and about half a metre lower: the board is
still on the gentler slope near the crest when the wave is steepest. On X the steep part is closer (0.6 m) and more
stands come; X's stands mostly sit with the chord 0.4–1.2 m ahead (q25–q75). Where X's chord sits behind the board (dz < 0, 8
windows), the board has slid down ahead of the steep part; 5 of those 8 open with the lip already breaking (brk
0.18–0.58), and 1 of the 8 stood (s2 w5, dz −0.21 m). Along shore the chord lies a median 2.8 m (X) and 3.9 m (base) from the board.

### The gate (step c)

X's total over seeds 1–3 is **11 stands**: the 7–11 band. **I report and wait.** A′ (`?barBound=0.55`, `0.50`) is not
run. L3 also fails on X (6 of 25 windows on breaking water), so even at 12 X would not have passed the gate.

### Other results

- **The full test run** of the three touched files (`SurfZoneSimulation.test`, `PhysicalMode.test`,
  `Bathymetry.test`, one worker) passed: 3 files, 282 tests, in 6651 s (11:22–13:13 UTC). The slow file was not
  isolated; the run shared the machine with the surfer track's tests and four to five game processes.
- **The new probe fields** changed only the `wf` rows' read-only code (bundle diff checked); the catch rows' old kinds
  were not re-compared against C0, since C0's arms did not change and no old row's code moved.

### Files

- `out/breaks-X75.txt`: X's break depths, seeds 1–3 (step a).
- `out/catch.txt`: the paired catch, seeds 1–3, every window (step b).
- `jobs-2-xbd.txt`, `jobs-3-catch.txt`, `out/queue-2.out`, `out/queue-3.out`: the job lines and the queue's log.

## W3 closed (the coordinator's decision; written by the builder, 13:36 UTC)

### For Vicente

Making the wave steeper does not give you the catch. Even on the steepest wave this water can make, the test rider
stands on 11 of 46 waves, and only 4 of those are at the target speed of 15–19 km/h. Almost every stand falls within
5 s. When a take-off starts, the board is behind and above the steepest part of the wave, not on it. The wave stays as it
is.

### The result (seeds 1–3, Canyon B at Big, bot b1, prone, `none:straight`)

| Arm | Water | Start | 90 % break depth | Stands / waves | In 15–19 km/h | L3 (windows on brk ≥ 0.3) | Falls ≤ 5 s | vW at 2 s | Steepest chord vs board: dz, dh (median) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| base `vb` | corrected | −19 m | 3.17 m | 2 / 39 | 0 | 1 of 17 | 2 of 2 | none | +1.62 m ahead, 0.52 m lower |
| X (0.75, unsourced) | corrected | −57.5 m | 2.40 m | 11 / 46 | 4 | 6 of 25 | 10 of 11 | 6.94 m/s | +0.57 m ahead, 0.36 m lower |
| K0 | old | −12 m | – | 3 / 42 | 0 | 0 of 12 | 3 of 3 | none | not measured |
| T | old | −12 m | – | 19 / 42 | 3 | 0 of 26 | 4 of 19 | 10.69 m/s | not measured |

L1 asks for at least 12 stands of 42 with a median stand speed of 15–19 km/h, and L3 for at most 1 window in 10 on
breaking water. dz is measured at each window's steepest moment: + means the chord is shoreward of the board's middle, down the face.
No arm meets L1.

### The decision

- **A′ is not run.** `?barBound` 0.55 or 0.50 steepens the face less than X does. X is the steepest arm, and it still
  fails L1 (4 stands in band against 12) and L3. So A′ cannot meet the line.
- **The finding.** On `vb`, the wave's steepness is not what limits the catch. When a window opens, the board sits
  0.6–1.6 m behind the steepest 2 m chord (median, X to base) and 0.36–0.52 m above it. The board feels 3–4° less than that
  chord. After the stand the board is slow and falls.
- **The wave stays as it is.** `?barDeep` and `?barBound` stay on this branch as test switches, off by default, and read
  only with `?barBreak=vb`. Online rooms pin them off. Nothing merges.

### For later (not W3's to act on)

The take-off fit (`CANYON_TAKE_OFF_DEPTH`, 0.95 + 1.11 Hs, 3.61 m at Big) lies seaward of nine in ten of `vb`'s Big
breaks (their 90 % depth is 3.17 m). It was fitted on the bars' old 0.40 onset, and its own comment asks for a re-measure.

*Builder, W3, 2026-12-11 13:36 UTC.*
