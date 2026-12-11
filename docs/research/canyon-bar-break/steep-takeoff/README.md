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

### Phase 1, step 2: the arms

*Waiting for the water-physics advisor's answer (registered after it).*
