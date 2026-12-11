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
