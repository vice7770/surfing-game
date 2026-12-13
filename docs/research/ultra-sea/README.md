# G16: Ultra's slow sea

## G16 builder, Claude Opus 5.5 (2026-12-13, signed)

**The question.** His rule (2026-12-09) is 60 fps on every setting on his M4 Pro at the Canyon, with the sea's speed
reported. G15 measured Ultra at full size from his pulled-back camera running the sea at 0.34–0.37 of real time at
57–59 fps, and the sea-first guard (`?seaGuard=on`, G7) not stepping there. His word (2026-12-13, about 00:40 UTC):
"Yes, all three", this round among them.

**The branch.** `claude/ultra-sea` from his ride build `claude/ride-look-legs` 4e9b7f64.

Tags: [M] measured, [C] read from the code, [I] my inference.

### The cause, part 2: why the guard does not step at his camera

**His 23:24 camera is the Wave Lab's fly camera** (G13's fit: eye (−41.9, 120, 130), yaw 158, pitch −33.5, at the
fly camera's ceiling). G15's bench drove it in the Wave Lab. [C: G13 README, `g15-fps.mjs`]

**The guard is blind in the Wave Lab by design.** [C]
- `src/main.ts`, `guardFrame` (G7): the guard gets a sample only while
  `!frozen && !online && !waveLab.active && timeScale === 1 && !document.hidden`.
- In the lab it gets `frame(undefined)` every frame. That marks it paused: it never reads the sea's speed and never
  steps.
- G7's registration gives the reason: the lab's clock can be slowed or paused (`LabClock`), so its sea time does not
  follow the wall clock.
- So in the lab the guard keeps whatever level the last ride left it at.

**That explains G15's rows exactly.** In each G15 run, the arm that reached his camera first was drawn at full size
and slow. The other arm's guard had already stepped to 0.85 on the ride camera with the glow on. It drew his camera
at 0.85 and at 60 fps, with the sea at 1.0, because the level carried into the lab. [M: G15's
`live-ultra*.json`; C]

**Why it steps on the ride camera:** a ride feeds the guard every frame. When the sea's 2 s window reads under 0.97
for 2 s, it steps: the 60 fps cap first (passed over here, since the frames are already at 60), then the render scale
by 0.85. [C: `seaGuard.ts`]

### The cause, part 1: why the sea slows at his camera

**The sea's step is serial and shares the GPU with the drawing.** [C]
- The worker steps the sea on the GPU through WebGPU (`GpuBoussinesq.runWaterStep`). Each 1/60 s step encodes its
  compute, copies its fields back (6.3 MB a step, the lab's telemetry), submits, and waits for `mapAsync`.
- One step is in flight at a time (`WorkerSurfZone`, `MAX_BATCH_STEPS = 1`).
- The main thread asks for at most 3 steps a frame (`main.ts`, the accumulator loop). The worker keeps at most 6
  unsent steps (`MAX_QUEUED_STEPS = 6`) and drops the rest of the requested time. So a sea that falls behind never
  catches up: it runs slow.

**At his camera on Ultra, the drawing leaves the sea no room.**
- Held GPU time per frame at his camera on Ultra's full 3264×1778 (G13 and G15): 13.9 ms with the glow off, 16.0 ms
  with the glow at 2×. On the ride camera: 10.3 and 11.3 ms. [M: earlier rounds]
- The sea step's own GPU work is about 4.5–6 ms: its wait for the GPU's result when the GPU has room. [M: this round,
  `waitMsP50` on the cameras that keep real time]
- At his camera that adds up to more than the 16.7 ms a 60 fps frame has. On the ride camera it fits, and it tips
  only with the glow on (and here, at Big, with the glow off too). [I, from the two measurements]
- **When it does not fit, the sea's wait for its result grows from about 5 ms to 59–110 ms** (p50). The sea then
  makes 8–17 steps a second instead of 60: 0.14–0.27 of real time at Big, 0.34–0.37 at G15's Medium. [M: table 1]

### The fix: `?guardLab=on`, off by default

It works only with `?seaGuard=on`, which is already in his address. It changes the drawing's frame cap and render
scale only, as G7's guard does: no shader, no physics, no saved setting, and never online.

1. **The guard reads the Wave Lab while the lab's clock runs at full speed** (`seaGuardSees` in `seaGuard.ts`). It
   reads nothing while the lab is paused or in slow motion, where the sea's clock does not follow the wall clock.
2. **The lab keeps a level of its own** (`labSeaGuard` in `main.ts`). The rides and the lab each start from the level
   that last kept their own sea at real time, and neither inherits the other's.
   - This answers the coordinator's handover question. With one guard, the lab's 0.72 carried into the next ride, and
     the ride then retried its way back up. Each failed retry costs about 1 s of slow sea.
   - The telemetry's SEA GUARD row shows the guard of the scene on screen.
3. **A slow lag step, the lab's guard only.** The lab's guard also steps down when the sea's speed over 20 s, with no
   level change in it, is under 0.99 (`SEA_GUARD.lagWindowS`, `lagBelow`).
   - G7's 2 s reading under 0.97 never fires at a level that keeps the sea at 0.97–0.99 for good. On the two-guard
     build his camera sat at 0.85 with the sea at 0.985 over 45 s (`timing/live-ultra-two-guards.json`).
   - The ride's guard does not take it: see "Why the ride's guard has no lag step" below.
4. **Failed retries back off** (both guards, `SEA_GUARD.holdMaxS`). G7 holds a level 60 s after a failed step up and
   then retries; each failed retry costs about 0.6–1 s of slow sea. Now each failure in a row doubles the hold, 60, 120,
   240 s at most, and a step up that lasts 15 s resets the count. A fall behind within 15 s of a step up (`lagFailedUpS`, now 25 s)
   counts as that step failing, not only a fall within its 5 s trial (25 s since c3eaae16, past the 20 s reading): on the lag-step build, falls 5–15 s after an up
   made the level swing 0.72↔0.85 every minute.
5. **A settle after each step down** (both guards, `SEA_GUARD.downSettleS`, 1.5 s). The first readings after a step
   down still carry the failed level's queued GPU work and the resize. On the backoff build they made the guard step
   twice more, to 0.52, after one failed retry.

**The off path.** With the switch off:
- `seaGuardSees` returns G7's condition exactly. A test checks every combination of frozen, online, hidden, slow
  motion and the lab's clock.
- There is no lab guard. `drawingGuard` is the game's guard, and the switch-detection branch never runs.
- The game's guard is built with `SeaGuardOptions` all false, and then `judge`, `stepDown` and `change` take G7's
  paths unchanged. G7's own tests all pass unchanged, and a new test holds a sea at 0.98 for 90 s with no step.
- `src/game/seaGuard.test.ts`: 37 tests pass, run alone. `tsc -b` is clean.
- No shader is touched, so the 192-program digest is not affected.

**How the fix got here.** Each step was measured live at his address on Ultra. Every file is in `timing/`.

| Build | What it added | What the run showed | Files |
| --- | --- | --- | --- |
| uncommitted, on 4e9b7f64 | one guard that reads the lab | His camera went to 60 fps with the sea at 0.97–1.00. The lab's 0.72 carried into the ride. | `live-ultra-first-build.json` |
| ee5337cd, on 4e9b7f64 | the lab's own guard | Handover fixed. His camera stayed at 0.85 with the sea at **0.985** for 45 s: G7's reading never fires there. | `live-ultra-two-guards.json`, `handover-ultra-two-guards.json` |
| 23fb33e5, on bb2523f4 | the slow lag step, both guards | His camera reached 0.72 with the sea at 0.995–0.997. The face camera read 0.987: one failed retry a minute costs about 0.6 s of sea. | `live-ultra-lag-step.json`, `handover-ultra-lag-step.json` |
| 3be3fbd5, on c70366fe | retry backoff; a fall 5–15 s after a step up counts as a failure | **A cascade:** after a failed retry the guard stepped down twice more, to 0.52 (1703×931), on the queued work of the failed level. | `live-ultra-backoff.json`, `handover-ultra-backoff.json` |
| 8aa5d109, on c70366fe | 1.5 s settle after a step down | Lab cameras pass. The ride's guard, with the lag step, went to 0.61 (2004×1092) for 0.985–0.99. | `live-ultra-fix.json` (lab rows final), `handover-ultra-ride-lag.json` |
| 6eda6e13, on c70366fe | the lag step for the lab's guard only | Ride rows final (the ride's guard does not change after this). | `live-ultra-fix-ride.json`, `handover-ultra.json` |
| c3eaae16, on c70366fe | the lab's lag reading over 20 s, not 10 | **Final.** High's first lab visit had stepped on a 10 s reading of 0.989. Lab rows below. | `live-ultra-fix-lab.json`, `handover-high.json` (`handover-high-lag10.json` before) |

**Why the ride's guard has no lag step.** In a ride the sea step takes 16.4–16.6 ms p50 of the 16.7 ms budget, at any
render scale. The rider's physics are in it, and the wait for the GPU is only 8–9 ms. So a ride's sea sits at
0.985–1.00 whatever the drawing does, and the lag step bought nothing for its lower scale: 0.997 at 0.61 against
0.994–1.000 at 0.72–0.85. The lab's step has no rider, takes 11–14 ms, and is held back only by the drawing. [M:
`stepMsP50` and `waitMsP50` in every ride row]

### Results

All rows are live in Chrome at his full address (the brief's), Canyon, 1512×982 window at 2× (his MacBook's), display
at 120 Hz with `frameCap=lock`'s 60 fps, on mains. Lab cameras: the Wave Lab at Surf's Big as buoy values; ride: Surf,
Canyon, Big. "sea" is the sea's clock over the wall clock across the sample (45 s lab, 45 s ride unless noted);
"wait" is the sea step's wait for the GPU's result, p50. Load is the 1-minute load average at the sample's end.

**Table 1. Ultra today** (`?guardLab` off, on c70366fe, 01:50–02:00 UTC, `live-ultra-today.json`, 15 s samples)

| camera | glow | fps | gap p95 ms | sea | wait ms | canvas | guard | load |
| --- | --- | ---: | ---: | ---: | ---: | --- | --- | ---: |
| his | off | 55.4 | 31.1 | **0.272** | 59.7 | 3263×1785 | 1.00 | 3.7 |
| his | on | 51.1 | 36.6 | **0.212** | 67.3 | 3263×1785 | 1.00 | 3.0 |
| face | off | 59.3 | 22.7 | **0.541** | 13.0 | 3263×1785 | 1.00 | 3.0 |
| face | on | 60.1 | 17.5 | **0.740** | 6.1 | 3263×1785 | 1.00 | 2.8 |
| ride | off | 60 | 16.8 | 1.000 | 8.6 | 2774×1517 | 0.85 | 2.8 |
| ride | on | 60 | 17.0 | 0.986 | 8.8 | 2358×1289 | 0.72 | 2.5 |

**Table 2. Ultra with `?guardLab=on`** (final builds; lab rows c3eaae16 03:09–03:15 UTC, `live-ultra-fix-lab.json`, 40 s
samples; earlier lab rows 8aa5d109 02:24–02:31, `live-ultra-fix.json`; ride rows 6eda6e13 02:45–02:48,
`live-ultra-fix-ride.json`)

| camera | glow | fps | gap p95 ms | sea | wait ms | canvas | guard | load | build |
| --- | --- | ---: | ---: | ---: | ---: | --- | --- | ---: | --- |
| his | off | 60.2 | 18.3 | 0.989 | 5.2 | 2358×1289 | 0.72 | 4.8 | c3eaae16 |
| his | on | 60 | 18.4 | 0.985 | 4.5 | 2358×1289 | 0.72 | 3.8 | c3eaae16 |
| face | off | 60 | 18.2 | 1.000 | 4.8 | 2358×1289 | 0.72 | 3.4 | c3eaae16 |
| face | on | 60 | 17.8 | 1.000 | 4.9 | 2358×1289 | 0.72 | 3.0 | c3eaae16 |
| his | off | 60 | 18.0 | 0.999 | 5.5 | 2358×1284 | 0.72 | 3.8 | 8aa5d109 |
| his | on | 60 | 18.1 | 0.994 | 4.7 | 2358×1284 | 0.72 | 3.5 | 8aa5d109 |
| face | off | 60 | 17.8 | 1.000 | 4.7 | 2358×1284 | 0.72 | 2.7 | 8aa5d109 |
| face | on | 60 | 17.6 | 1.000 | 4.8 | 2774×1511 | 0.85 | 5.9 | 8aa5d109 |
| ride | off | 60 | 17.1 | 0.991 | 8.6 | 2004×1096 | 0.61 | 4.6 | 6eda6e13 |
| ride | on | 60 | 17.6 | 0.976 | 7.8 | 2358×1289 | 0.72 | 5.3 | 6eda6e13 |
| ride | off | 60 | 17.6 | 0.997 | 8.8 | 2004×1092 | 0.61 | 4.4 | 8aa5d109 |
| ride | on | 60 | 17.6 | 0.994 | 8.4 | 2358×1284 | 0.72 | 5.4 | 8aa5d109 |

**Table 3. High** (8aa5d109, the lab's lag reading then 10 s; ABBA off/lab, 2 rounds, 02:08–02:21 UTC,
`live-high.json`). Every one of 24 samples: 60 fps, gap p95 17.6–18.1 ms, sea 0.991–1.002, 2611×1422, the guard
never stepped in either arm, load 2.7–5.9.

**Against the pass lines.**
- **Ultra, 60 fps at all three cameras: met** in every sample (from 51–59 fps at his and the face camera today).
- **Ultra, sea 0.99 or better.**
  - The face camera meets it (1.000 in every sample, from 0.54–0.74).
  - His camera reads 0.985–0.999 (from 0.21–0.27). The residual 1 % is not the drawing: the sea's wait for the GPU is
    4.5–5.5 ms there, the same as on the face camera at 1.000 and as High's at its own 1.000. A smaller scale cannot
    buy it back, and the lab's lag step, chasing it, sometimes takes one step too many (0.61 at 111 s in
    `live-ultra-fix-lab.json`'s history) before stepping back up. [M; I]
  - The ride reads 0.976–0.997. **Today's game reads the same** (table 1, 0.986–1.000; table 4). The ride's sea is held
    by the worker's own step, 16.3–16.5 ms p50 of the 16.7 ms frame at every scale from 0.61 to 1.0, with the rider's
    physics in it; the GPU wait is 8–9 ms at every scale. The drawing is not what holds it. [M]
- **High unchanged: met.** 60 fps and sea 0.991 or better in all 24 samples, no step in either arm.
- **"The guard must not cost High resolution it doesn't need": met in the samples, not quite in the handover.** On the
  lab's first visit after a load, High's lab guard stepped once to 0.85 in both handover runs (10 s reading 0.989 at
  24 s; 20 s reading 0.990 at 45 s), and was back at full size 13–14 s into the next lab visit. High's rides never
  stepped from the lab's guard (the ride guard is a separate one). [M: `handover-high*.json`]

**Table 4. The coordinator's check of Codex's main change in rides** (c70366fe against bb2523f4, both with G16 off,
Ultra, ride camera, ABBA, 12 s samples, 02:40–02:47 UTC, `ride-ab-*.json`). **No c70366fe row is slower.**

| build | glow | fps | gap p95 ms | sea | step ms p50 | wait ms | canvas | guard | load |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- | --- | ---: |
| c70366fe (A1) | off | 60 | 17.6 | 1.000 | 16.3 | 8.5 | 2774×1517 | 0.85 | 3.8 |
| c70366fe (A1) | on | 60 | 17.6 | 0.998 | 16.5 | 9.1 | 2358×1289 | 0.72 | 3.7 |
| bb2523f4 (B1) | off | 60 | 17.5 | 1.000 | 16.5 | 8.8 | 2774×1517 | 0.85 | 4.7 |
| bb2523f4 (B1) | on | 60 | 17.5 | 0.986 | 16.5 | 8.9 | 2358×1289 | 0.72 | 4.9 |
| bb2523f4 (B2) | off | 60 | 17.6 | 0.988 | 16.5 | 9.0 | 2774×1517 | 0.85 | 4.2 |
| bb2523f4 (B2) | on | 60 | 17.6 | 0.988 | 16.5 | 9.1 | 2358×1289 | 0.72 | 5.1 |
| c70366fe (A2) | off | 60 | 17.0 | 0.996 | 16.5 | 8.8 | 2358×1289 | 0.72 | 5.2 |
| c70366fe (A2) | on | 60 | 17.2 | 1.000 | 16.5 | 9.2 | 2358×1289 | 0.72 | 4.9 |

The bb2523f4 rows are from `git archive` of the bb2523f4 merge (23fb33e5) with the switch off, served from a scratch
copy. Both builds step Ultra rides to 0.72–0.85 by G7's own rule.

**Table 5. The handover** (lab → ride → lab → ride, 50 s each, his camera in the lab, glow off; sea lost = wall time
minus sea time)

| preset, build | scene | sea lost in first 10 s | in 50 s | canvas widths (s: width) | load |
| --- | --- | ---: | ---: | --- | ---: |
| Ultra, 6eda6e13 | 1. lab (fresh load) | 6.62 s | 9.22 s | 1: 3263, 7: 2774, 11: 2358, 23: 2004, 27: 1703, 39: 2004, 49: 2358 | 4.6 |
| | 2. ride | 5.12 s | 6.26 s | 0: 3263, 6: 2774, 11: 2358, 23: 2774, 24: 2358, 44: 2004 | 4.9 |
| | 3. lab | 0.09 s | 0.78 s | 0: 2004, 13: 2358, 23: 2774, 24: 2358 | 4.8 |
| | 4. ride | 0.10 s | 0.78 s | 0: 2004, 13: 2358, 24: 2774, 25: 2358, 39: 2004 | 4.8 |
| High, c3eaae16 | 1. lab (fresh load) | 0.12 s | 0.29 s | 0: 2611, 45: 2219 | 4.1 |
| | 2. ride | 0.03 s | 0.03 s | 0: 2611 | 4.4 |
| | 3. lab | 0.15 s | 0.15 s | 1: 2219, 14: 2611 | 3.7 |
| | 4. ride | 0.01 s | 0.05 s | 0: 2611 | 3.0 |

- **The coordinator's question: a ride after the lab costs 0.10 s of sea in its first 10 s on Ultra** (0.03–0.1 s on
  every build with two guards), far under the 1 s line. The ride starts from its own level, not the lab's.
- The first visit to each scene after a load costs 5–7 s on Ultra: G7's ladder from full size, 3 s ignoring a new
  sea, then a 2 s reading at 0.2–0.3 per step. Today's game pays the same in a ride, and never leaves full size in the
  lab.
- Ultra's first lab visit went down to 0.52 for 12 s in this run (a reading of 0.74 at 0.61, 26 s in). The other
  first visits on the settle builds stayed at 0.61 or above. [M]

**Table 6. His camera: Ultra at 0.72 beside High** (the coordinator's item 2). Held sea at 298.4 s, his camera, the
`lookStills` page, GPU ms per frame, p50 of 8 rounds of 12 frames, 02:55–02:57 UTC, load 3.1–3.9, `timing/held/`.

| preset | canvas | glow off | glow 2× |
| --- | --- | ---: | ---: |
| High | 2611×1422 | 12.3 | 13.6 |
| Ultra | 2611×1422 | 11.9 | 13.2 |
| Ultra (guardLab's 0.72) | 2358×1289 | 11.0 | 11.9 |
| Ultra (full) | 3264×1778 | 14.6 | 17.0 |

- **At his camera, Ultra draws nothing High does not.** Ultra and High at 2611×1422 give byte-identical frames (same
  file hash), and the same GPU time within the spread. Ultra's extras over High are its render scale (1.25), the soft
  (PCSS) rider shadow, the 20 m surfer detail and the beach bar's 2K textures and pendant lights (`Graphics.ts`,
  `strings.ts`). His camera has no rider in the lab and, on these frames, no visible difference from the bar. [M; C]
- **So Ultra with the guard draws his camera below High:** 2358×1289 against 2611×1422, 82 % of High's pixels, the
  same picture. The guard's ladder has no step between 0.85 (2774, sea 0.985) and 0.72 (2358). [M; I]
- The live stills are in `sheets/sheet-3-his-camera-ultra-vs-high.jpg`.

**Table 7. The beach walk on Ultra** (the coordinator's question about walk round 4's 0.982–0.988). c3eaae16, Canyon
Medium as walk round 4 ran it, glow off, the walk as its `walk-fps.mjs` drives it, 10 s samples, 03:20–03:23 UTC,
`live-ultra-walk.json`. The rows marked `lab-default` in that file are the Wave Lab with its own camera; the bench sent
the walk there by mistake (fixed in `g16-fps.mjs`).

| arm | state | fps | gap p95 ms | sea | step ms p50/p95 | wait ms p50 | canvas | guard | load |
| --- | --- | ---: | ---: | ---: | --- | ---: | --- | --- | ---: |
| off | walking | 60 | 18.2 | 0.993 | 16.3/19.0 | 9.5 | 3263×1785 | 1.00 | 3.0 |
| off | running | 60 | 18.3 | 1.005 | 12.2/18.0 | 8.9 | 3263×1785 | 1.00 | 2.8 |
| guardLab | walking | 60 | 18.2 | 0.978 | 16.3/20.0 | 9.4 | 2774×1517 | 0.85 | 3.5 |
| guardLab | running | 60 | 18.2 | 0.987 | 11.2/17.2 | 6.6 | 2774×1517 | 0.85 | 3.6 |

1. **Does the guard act on the walk?** Yes, the game's guard does, by G7's rule. The walk is neither frozen nor the
   Wave Lab, so `guardFrame` feeds the ride guard every frame. It steps when the sea reads under 0.97 for 2 s. With
   `?guardLab=on` the walk keeps that same guard, which gains only the backoff and the settle. The lab's guard and its
   lag step never see the walk. In the guardLab run the step to 0.85 was G7's at 106 s (0.949 for 2 s), and a retry at
   118 s fell back (0.902). Walk round 4's Ultra canvas, 2774×1517, is that same 0.85. [C: `main.ts` `guardFrame`; M]
2. **Is 0.98 inside the pass line?** It is outside the 0.99 line, as the Ultra ride rows are (0.976–1.000, tables 2
   and 4). This round's line was set for its three cameras. I had not applied it to the walk.
3. **Why.** The walk's sea step is 16.3 ms p50 (p95 19–20) of the 16.7 ms frame, with a GPU wait of 9.4–9.5 ms. That
   is the ride's picture. The drawing is not what holds it. At full size the sea read 0.993 walking, and at 0.85 it read
   0.978, so the step sits at the frame's edge and these 10 s readings scatter by about 1 % either way. A smaller
   render scale does not buy it back. [M; I] One reading per state, so High's 1.000 against Ultra's 0.98 in walk round
   4 is not resolved by this alone.

**Stills.** `sheets/sheet-2-ultra-today-vs-fix.jpg`: his, face and ride camera on Ultra, today against `guardLab`,
with the scale each reached. `sheet-1-ultra-before-after.jpg` is from the first build.

### Open, for the coordinator

- **The 0.99 line at his camera sits at the measurement's own noise.** With the GPU wait at 4.5–5.5 ms (room to
  spare), the lab's sea reads 0.985–1.000 from sample to sample at the same scale. A lag step on the sea's speed alone
  cannot tell that from the drawing, so it sometimes takes a step it does not need and steps back up later. A next
  step, if wanted: read the sea step's GPU wait (already in the worker's `pipelineMs.deviceMap`) and lag-step only when
  it has grown. Or set the lab's line at 0.98.
- **A ladder step between 0.85 and 0.72** (for example 0.8, 2611 wide, High's own size) would let Ultra draw his camera
  at High's size, if the sea keeps time there. Not measured.
- **Ultra rides** are bound by the worker's step, not by the drawing (table 4). The guard's steps there buy no sea, in
  today's game as with the switch. Not this round's to change: no physics.

### Machine notes

- Ports 5251 (this branch's `dist`, built at each measured commit; `dist/build.json` names it) and 5252 (the bb2523f4
  merge, for table 4); CDP 9431; one Chrome at a time. Port 5193 was checked before and after each GPU hold and never had
  a browser connected.
- Lock holds (UTC): 00:47–01:12 (25 min, **over the 20 min limit**), about 01:20–01:32, about 01:35–01:47,
  01:50–02:06 (15.4 min, slightly over the coordinator's 15 min), 02:08–02:21, 02:23–02:35, 02:39–02:52, 02:54–03:01, 03:07–03:16, and the last for the walk
  and sheets. Once at 01:32 I took the lock again right after releasing it, and gave it back at once.
- The coordinator's tests ran 01:22–01:37 and vite restarted at 01:38. The two-guard and lag-step runs (01:20–01:47,
  intermediate builds) overlapped them; no row in tables 1–6 comes from that window.

## G16b builder, Claude Opus 5.5 (2026-12-13, signed)

The coordinator's review at 03:36 UTC did not pass G16 (a7f081f2), for three reasons:
- with the switch on, the rides went softer for no gain in the sea;
- High's lab guard stepped on a first visit;
- his camera was marginal against the 0.99 line.

This round answers its four asks, A to D. Builds and commits:
- 1cd9206c: the rides' guard is G7's again, and the lab's lag step is gated on the GPU wait.
- 71a76e59: the lab's guard holds a level that read far behind (it came out of C).
- The tables below say which build each row is from.

### A. The rides' guard is G7's again, with the switch on

**The change.** With `?guardLab=on` the rides' guard is now built as `new SeaGuard(false)`, exactly G7's. Only the lab's
guard takes the backoff, the settle and the lag step. [C: `main.ts`]

**The check.** I ran an ABBA at the ride camera, switch on against off. Ultra, Canyon Big, 4 rounds, 12 s samples
with glow off and on, 8 samples an arm. 03:39–03:49 UTC, load 2.0–5.2, `timing/g16b-ride-abba.json`, build 1cd9206c.

| arm | n | sea median | sea min–max | wait ms p50 (median) | canvases |
| --- | ---: | ---: | --- | ---: | --- |
| off | 8 | 1.000 | 0.995–1.000 | 9.0 | 2774×1511 (glow off, rounds 0 and 2), else 2358×1284 |
| on | 8 | 1.000 | 0.994–1.000 | 8.95 | the same, sample for sample |

- All 16 samples ran at 60 fps, gap p95 17.3–17.9 ms.
- Both arms took the same scale in the same rounds: 0.85 with the glow off in rounds 0 and 2, 0.72 otherwise.
- Sheet 2's ride pair is from these consecutive loads: both at 2774×1511, sea 0.997 (off) and 0.999 (on).

### B. The lab's lag step reads the GPU wait

**The gate.** The game passes the worker's latest `pipelineMs.deviceMap` with each sample: the sea step's wait for the
GPU's result. The lab's guard keeps those waits over its 20 s lag window. The lag step now fires only when their
p95 is at least 10 ms (`SEA_GUARD.lagWaitP95Ms`, option `lagWaitGate`). With no waits reported, as on a CPU sea, it
fires as in G16. [C]

**Why 10 ms** [M: every his and face sample of G16, `timing/live-*.json`]:
- Wait p95 with room on the GPU: 5.0–9.6 ms. That covers High and Ultra at every scale that keeps real time.
- Wait p95 at his camera at 0.85 on Ultra, sea 0.985: 11.9 ms.
- Wait p95 when the drawing holds the sea back: 14–150 ms.

**High at his camera.** Three fresh loads, each lab → ride → lab → ride, 40 s a scene. 03:52–04:04 UTC, load 2.0–5.1,
`timing/g16b-handover-high-{1,2,3}.json`.

| load | lab | ride | lab | ride | guard events |
| --- | ---: | ---: | ---: | ---: | --- |
| 1 | 0.997 | 0.999 | 0.988 | 0.997 | none |
| 2 | 0.997 | 0.999 | 0.995 | 1.000 | none |
| 3 | 0.997 | 0.999 | 0.985 | 0.999 | none |

- **No step on High in any of the 12 scenes.** Every scene drew 2611×1422 throughout.
- The second lab visits read 0.985–0.995 at full size, and the gate did not step on them. Under G16's ungated lag step
  they would have stepped, as in `handover-high*.json`.
- Those readings are the lab's own variation after a ride, not the drawing: the wait p95 stayed under 10 ms. [M; I]

### D. What makes the ride's GPU wait 8–9 ms on Ultra

**The run.** Ultra's ride camera, Canyon Big, glow off, the guard taken out of his address so each arm keeps its own
scale. The order was U S B R H, then H R B S U. 12 s samples, 04:20–04:29 UTC, load 2.4–3.6,
`timing/g16b-ride-extras.json`, build 1cd9206c.

The arms:
- **U:** Ultra.
- **S:** Ultra without the soft rider shadow or the 20 m surfer detail (Custom, which takes High's surfer detail).
- **B:** Ultra with High's beach bar instead of the 2K textures and pendant lights.
- **R:** Ultra at render scale 1, not 1.25.
- **H:** High.

| arm | canvas | sea (2 samples) | wait ms p50 | wait ms p95 | share of waits ≥ 10 ms |
| --- | --- | --- | ---: | ---: | ---: |
| U | 3263×1778 | 0.689, 0.709 | 10.5–11.1 | 24.8–25.0 | 0.66 |
| S | 3263×1778 | 0.676, 0.697 | 11.2–12.2 | 24.8 | 0.63–0.69 |
| B | 3263×1778 | 0.678, 0.691 | 11.1–11.5 | 24.8–24.9 | 0.68–0.69 |
| R | 2611×1422 | 1.000, 1.000 | 9.0 | 10.3–10.4 | 0.12–0.13 |
| H | 2611×1422 | 0.999, 0.999 | 8.9 | 10.2–10.5 | 0.11–0.12 |

**No Ultra extra makes the 8–9 ms.**
- High waits 8.9 ms at the same ride at the same moments. Ultra at render scale 1 waits 9.0 ms, the same as High.
- The 8–9 ms is the ride's own: the sea step waits that long in a ride on High too.
- The soft shadow with the surfer detail (S), and the beach bar (B), change nothing measurable against U.

**Ultra's render scale is the one extra that costs the ride.**
- At 1.25 the wait goes to 11 ms p50 and 25 ms p95, and the sea runs at 0.68–0.71 without the guard.
- This is why G7 steps every Ultra ride to 0.85 or 0.72, in today's game as with the switch. [M]

### C. Ultra at his camera, re-timed

**Setup.** Ultra, his camera, Canyon Big, a fresh load per arm. The lab ran 40 s at its own camera, then his camera,
8 s to settle, then 15 s samples with the glow off, on, on, off, 2 loads an arm. The **pin** arm has no guard, at
render scale 0.7675: 2003×1091, the 0.61 level, where the drawing is plainly not the bound.

| run | build | time (UTC), load | n | fps | sea median | sea min–max | canvases | file |
| --- | --- | --- | ---: | --- | ---: | --- | --- | --- |
| guardLab | 1cd9206c | 04:07–04:17, 2.5–3.9 | 8 | 59.6–60 | 0.980 | 0.947–1.000 | 0.72, 0.85 | `g16b-his-ultra.json` |
| pin (0.61, no guard) | 1cd9206c | 04:09–04:14, 2.8–3.6 | 8 | 60 | **1.000** | 1.000–1.000 | 2003×1091 | `g16b-his-ultra.json` |
| guardLab | **71a76e59** | 04:32–04:38, 2.2–3.6 | 8 | 60.1 | **1.000** | 0.988–1.001 | 0.72 (4), 0.85 (4) | `g16b-his-ultra-hold.json` |

- **The sea does not scatter by itself.** Pinned where the drawing is not the bound, it read 1.000 in all 8 samples,
  with the GPU wait at 4.4–5.3 ms p50.
- **That corrects my G16 reading.** G16's 0.985–0.989 at his camera were the guard's own transitions inside the
  samples, not the sea's scatter. I withdraw the claim in G16's "Open" list that the 0.99 line sits inside the sea's
  noise. [M]
- **Where the 1cd9206c lows came from** (0.947–0.960 in 3 of 8 samples), from the guard's history:
  - the step down when the camera moved there;
  - a retry of full size 11 s later (read 0.36);
  - a second retry of full size 70 s later (0.375).
  
  Each retry at full size costs about 1 s of sea.
- **The fix (71a76e59, the lab's guard only, option `farBehindHold`).**
  - A step down from a reading under 0.5 holds 60 s before any retry.
  - A failed retry that read under 0.5 holds the longest backoff, 240 s, at once.
  - At 0.85 his camera reads 0.989 with a GPU-wait p95 of 11.5–12.7 ms, so the gated lag step still takes it to 0.72.
    That is why the camera alternates 0.72 and 0.85.
- **Result on 71a76e59.**
  - 60 fps in all 8 samples, sea median 1.000.
  - **7 of 8 at 0.99 or better.** One sample read 0.988 at 0.72 with the GPU wait 4.6 ms p50 (5.6 p95); the guard did
    nothing inside that sample.
  - The guard's history per load: the fall at 62 s held to 122 s, the lag step to 0.72 at 84 s, and one retry of 0.85
    at 122 s, which failed in load 0. In load 1 it held, and a retry of full size at 132 s failed and holds 240 s.
- **High on 71a76e59.** One more lab → ride → lab → ride handover: no guard event, 2611×1422 throughout, sea
  0.995–1.000 (`g16b-handover-high-4.json`, 04:38–04:41 UTC).

### The pass lines after G16b

- **Ultra, 60 fps at all three cameras:** met.
- **Ultra, sea 0.99 or better:**
  - his camera: median 1.000, 7 of 8 samples;
  - face camera: 1.000 (G16, the lab's guard unchanged there apart from the gate and the hold);
  - ride: the switch no longer touches it; on and off read the same, median 1.000 (A).
- **High unchanged:** 16 scenes on 4 fresh loads with no guard step (B, and C's High handover).
- **High's resolution:** never cost.
- **Not re-timed:** the face camera on 1cd9206c or 71a76e59. The gate can only hold back a lag step there, and the hold
  only lengthens waits after a fall far behind. G16's face rows read 1.000 at 0.72.

### Machine notes (G16b)

- **Lock holds:** 03:39–03:49, 03:52–04:04 (11.5 min), 04:07–04:17, 04:20–04:29, 04:32–04:41. All under 15 min, with
  3 min between them.
- **Port 5193:** checked before and after each hold, never connected.
- **Ports 5251 and CDP 9431 only:** `dist` was rebuilt at 1cd9206c and at 71a76e59, after hold D ended.

## G16c builder, Claude Opus 5.5 (2026-12-13, signed)

**What this round is.** A measurement only, on 4cb102f4 (`dist/build.json` says 4cb102f4). His full address plus
`&guardLab=on`, Canyon Big, the 120 Hz display with the 60 fps cap.

**The run.** One lock hold, 04:44–04:54 UTC, load 2.3–4.5.
- Two fresh loads on Ultra. The lab ran 40 s at its own camera, then his camera, then the face camera. Each camera
  took 4 samples of 12 s (glow off, on, on, off) after 8 s to settle.
- Then one load on High at the face camera.

**What the bench now records.** For each sample `g16-fps.mjs` adds the longest frame, the count of frames over 50 ms,
and its span on the page's clock. That span shows whether a guard move fell inside the sample.

Files: `timing/g16c-ultra.json`, `timing/g16c-high-face.json`.

| preset | camera | load | glow | fps | sea | canvas (scale) | wait ms p50/p95 | longest frame ms | frames > 50 ms | guard moves in the sample |
| --- | --- | ---: | --- | ---: | ---: | --- | --- | ---: | ---: | --- |
| Ultra | his | 1 | off | 60.8 | 1.002 | 2358×1289 (0.72) | 5.3/8.5 | 25.0 | 0 | down to 0.72 at 69 s, as the sample began |
| Ultra | his | 1 | on | 60 | 1.000 | 2358×1289 (0.72) | 5.5/6.3 | 17.7 | 0 | none |
| Ultra | his | 1 | on | 60 | 0.998 | 2358×1289 (0.72) | 5.1/6.3 | 17.8 | 0 | none |
| Ultra | his | 1 | off | 59.8 | **0.932** | 2774×1517 (0.85) | 4.7/14.0 | 33.3 | 0 | **up to full size at 134 s, fell at 135 s (0.346)** |
| Ultra | face | 1 | off | 60 | 1.000 | 2774×1517 (0.85) | 4.7/5.8 | 18.7 | 0 | none |
| Ultra | face | 1 | on | 60 | 0.999 | 2774×1517 (0.85) | 4.9/6.0 | 18.8 | 0 | none |
| Ultra | face | 1 | on | 60 | 1.001 | 2774×1517 (0.85) | 5.0/6.2 | 18.7 | 0 | none |
| Ultra | face | 1 | off | 60 | 1.000 | 2774×1517 (0.85) | 4.8/5.8 | 18.8 | 0 | none |
| Ultra | his | 2 | off | 60 | 1.006 | 2358×1289 (0.72) | 5.6/7.9 | 18.7 | 0 | down to 0.72 at 68 s, as the sample began |
| Ultra | his | 2 | on | 60 | 1.000 | 2358×1289 (0.72) | 5.3/5.9 | 18.7 | 0 | none |
| Ultra | his | 2 | on | 60 | 0.999 | 2358×1289 (0.72) | 4.8/5.2 | 18.7 | 0 | none |
| Ultra | his | 2 | off | 59.9 | **0.944** | 2774×1517 (0.85) | 4.4/20.5 | 24.9 | 0 | **up to full size at 132 s, fell at 133 s (0.392)** |
| Ultra | face | 2 | off | 60 | 1.000 | 2774×1517 (0.85) | 4.6/4.8 | 18.8 | 0 | none |
| Ultra | face | 2 | on | 60 | 1.000 | 2774×1517 (0.85) | 4.8/5.4 | 18.8 | 0 | none |
| Ultra | face | 2 | on | 60 | 1.000 | 2774×1517 (0.85) | 4.8/5.2 | 18.7 | 0 | none |
| Ultra | face | 2 | off | 60 | 1.000 | 2774×1517 (0.85) | 4.6/4.9 | 18.5 | 0 | none |
| High | face | 1 | off | 60 | 1.000 | 2611×1428 (1.00) | 5.4/8.7 | 18.6 | 0 | none |
| High | face | 1 | on | 60 | 1.000 | 2611×1428 (1.00) | 5.3/5.7 | 18.5 | 0 | none |
| High | face | 1 | on | 60 | 1.000 | 2611×1428 (1.00) | 5.4/6.2 | 18.6 | 0 | none |
| High | face | 1 | off | 60 | 1.000 | 2611×1428 (1.00) | 4.6/5.7 | 18.6 | 0 | none |

### Against the coordinator's acceptance, set before the data

- **Face camera, Ultra: met.** All 8 samples read 0.999–1.001 at 60 fps, at 0.85 (2774×1517), with the GPU wait at
  4.6–5.0 ms p50 and 4.8–6.2 ms p95.
- **High: met.** There was no guard event, and all 4 face samples read 1.000 at full size.
- **His camera, Ultra: not met.**
  - G16b gave 7 of 8 samples at 0.99 or better; these 8 give 6. That is **13 of 16** against the 15 asked for, though
    the median is 1.000.
  - **Both lows here are guard moves, not hitches.** Neither sample has a frame over 50 ms; the longest are 33.3 and
    24.9 ms.
  - In both loads the guard fell from full size at about 62 s, reading 0.30, far behind, and that held it 60 s.
  - At about 122 s it stepped up to 0.85, which held.
  - At 132–134 s it stepped up to full size again and fell within a second (0.35–0.39). After that it holds 240 s.
  - That one failed retry costs about 0.7 s of sea, inside a 12 s sample.
- **Every row at 60 fps: met, with a caveat.** The rows read 59.8–60.8 fps. The two rows at 59.8 and 59.9 are those
  same two retries.

**A fix I'd propose, not built (this round is measurement only).**
- **The problem:** the far-behind hold in 71a76e59 holds *any* step up for 60 s. Once it ends, the guard climbs straight
  back to the level that read 0.3.
- **The proposal:** make it a ceiling. A level that read under 0.5 is not tried again for `holdMaxS` (240 s). The
  levels under it may still climb back after the usual 10 s.
- **What it would have changed in this run:** both lows were retries of full size. The 0.85 retries at 122 s held, and
  would have come about 50 s sooner.
- **The cost:** after a long look at an expensive view, a cheaper view stays one level below full size for up to 4
  minutes. [I, from the histories in both files]

### Machine notes (G16c)

- **Lock hold:** 04:44–04:54 UTC, 10 min.
- **Port 5193:** checked before and after the hold, never connected.
- **Ports used:** 5251 and CDP 9431. The walk builder's ports 5261/5262 and CDP 9441 were not touched.

## G16d builder, Claude Opus 5.5 (2026-12-13, signed)

**The change, f9e232b9.** The lab guard only: `farBehindBar` replaces `farBehindHold` in `labSeaGuard`.
- A size whose step down read under `farBehindBelow` (0.5) is barred from any step up into it for `holdMaxS` (240 s). Every size above it is barred too.
- The sizes below it still step up by G7's rules, up to the size under the bar. A failed retry of a barred size adds no other hold.
- A new sea, new settings or a reset lift the bar, as they reset the backoff.
- The ride guard is still plain `new SeaGuard(false)`, and the code paths without the option are unchanged.
- The telemetry line ends `barred` while a bar is set, and the history logs a `bar` event.

**Unit tests**, 5 new; 59 pass across seaGuard, lookSwitches and frameLimit:
- the bar stops a climb into the barred size, then allows one retry after 240 s;
- 0.72 climbs back to 0.85 within 15 s and never into full size;
- a new sea lifts the bar;
- new settings and a reset lift it;
- there is no bar without the switch (G7, and the G16b options).

**Bench additions** (`g16-fps.mjs`):
- per-camera states (`--camStates`);
- a tail at the face camera after the last load's samples, reading the lab guard's size every 5 s (`--tail`);
- a return to the lab after the ride (`--labAgain`).

**The run.** His full address plus `&guardLab=on`, Canyon Big, the 120 Hz display with the 60 fps cap. `dist/build.json` says f9e232b9. Three lock holds with 3 minutes between them:

| Hold | Time (UTC) | Length | Load avg | Content | File |
| --- | --- | --- | --- | --- | --- |
| A | 05:04–05:13 | 8.8 min | 2.5–4.2 | Ultra, 2 loads | `timing/g16d-ultra-A.json` |
| B | 05:16–05:25 | 8.8 min | 2.7–4.3 | Ultra, 2 loads | `timing/g16d-ultra-B.json` |
| C | 05:28–05:37 | 9.7 min | 2.9–5.1 | High, 2 loads | `timing/g16d-high.json` |

- Each Ultra load: 40 s at the lab camera, then his camera ×4 (glow off, on, on, off), then the face camera ×2. Each sample is 12 s after 8 s to settle. The second load of each hold then stays 160 s at the face camera.
- Each High load: his camera ×2, the face ×2, a ride ×2, then the lab again at his camera ×2.
- Port 5193 was checked before and after each hold and was never connected.

### Ultra, his camera (16 samples)

Loads 1–2 are hold A, loads 3–4 are hold B.

| load | glow | fps | sea | canvas (scale) | wait ms p50/p95 | longest frame ms | frames > 50 ms | guard moves in the sample |
| ---: | --- | ---: | ---: | --- | --- | ---: | ---: | --- |
| 1 | off | 60 | 0.998 | 2774×1517 (0.85) | 5.4/14.2 | 18.6 | 0 | none |
| 1 | on | 60 | **0.961** | 2358×1289 (0.72) | 5.2/5.8 | 18.5 | 0 | **up to 0.85 at 94 s, failed at 95 s (0.508), held 60 s** |
| 1 | on | 60 | 1.000 | 2358×1289 (0.72) | 4.7/5.4 | 18.4 | 0 | none |
| 1 | off | 60 | 1.000 | 2358×1289 (0.72) | 4.6/5.5 | 18.6 | 0 | none |
| 2 | off | 60 | 0.996 | 2774×1517 (0.85) | 5.7/13.2 | 18.6 | 0 | none |
| 2 | on | 60 | 0.996 | 2358×1289 (0.72) | 5.2/5.9 | 18.7 | 0 | up to 0.85 at 96 s, failed at 97 s (0.95), held 60 s |
| 2 | on | 60 | 1.000 | 2358×1289 (0.72) | 4.7/5.4 | 18.3 | 0 | none |
| 2 | off | 60 | 1.000 | 2358×1289 (0.72) | 4.3/5.4 | 18.5 | 0 | none |
| 3 | off | 60 | 0.991 | 2774×1517 (0.85) | 5.5/13.3 | 18.5 | 0 | none |
| 3 | on | 60 | **0.954** | 2358×1289 (0.72) | 5.7/7.8 | 18.7 | 0 | **up to 0.85 at 94 s, failed at 95 s (0.476): 0.85 barred 240 s** |
| 3 | on | 60 | 1.000 | 2358×1289 (0.72) | 4.9/5.5 | 18.3 | 0 | none |
| 3 | off | 60 | 1.000 | 2358×1289 (0.72) | 4.4/5.3 | 18.5 | 0 | none |
| 4 | off | 60 | **0.989** | 2358×1289 (0.72) | 6.1/11.9 | 18.5 | 0 | **down to 0.72 at 79 s (0.942)** |
| 4 | on | 60 | 0.995 | 2358×1289 (0.72) | 5.5/6.7 | 18.7 | 0 | up to 0.85 at 91 s, failed at 92 s (0.952), held 60 s |
| 4 | on | 60 | 1.000 | 2358×1289 (0.72) | 4.8/5.7 | 18.6 | 0 | none |
| 4 | off | 60 | 1.000 | 2358×1289 (0.72) | 4.4/5.3 | 18.6 | 0 | none |

### Ultra, face camera (8 samples)

All 8 samples are 60 fps and sea 1.000, with no frame over 50 ms and the longest frame 18.2–18.6 ms. The wait is 4.6–4.9 ms p50 and 4.8–5.9 ms p95.

The canvas was 0.85 (2774×1517), except load 3, which was 0.72 (2358×1289) under its 0.85 bar. The only guard moves were the climbs from 0.72 to 0.85 at 152–157 s, inside the first face sample of loads 1, 2 and 4.

### High, 2 loads (hold C)

| camera | samples | fps | sea | longest frame ms | frames > 50 ms |
| --- | ---: | ---: | --- | ---: | ---: |
| his | 4 | 60 | 0.995–1.000 | 18.3–24.4 | 0 |
| face | 4 | 60 | 1.000 | 18.4–18.6 | 0 |
| ride | 4 | 60 | 1.000, 0.987, 1.000, 0.991 | 18.5–18.7 | 0 |
| lab again, his | 4 | 59.9–60 | 0.999–1.000 | 18.6–33.4 | 0 |

- High stayed at full size throughout. Neither guard logged an event in either load: no step, hold or bar.
- The ride rows are the ride guard, plain G7, with no step. The 0.987 is the ride's own bound (its sea step is 16.5 ms p50), as G16b recorded.

### Against the coordinator's acceptance, set before the data

- **Every row at 59.5 fps or more: met.** The rows read 59.9–60.8 fps.
- **Face camera, all 8 at 0.99 or better: met.**
- **High, no step: met.** Neither guard logged an event.
- **His camera: not met.**
  - The median is 0.999, but only **13 of 16 samples are at 0.99 or better** (0.954, 0.961, 0.989 fall below).
  - **All three lows are guard moves, not hitches.** No sample at his camera has a frame over 50 ms, and the longest is 18.7 ms.

### What the bar did and what is left

**The bar did its job.** In none of the 4 loads did the guard retry full size at his camera; in G16c both lows were such retries. In every load full size read 0.31–0.32 at about 62 s and was barred.

**The lows moved one size down.** At his camera, 0.85 is marginal:
- It reads 0.991–0.998, with the wait at 13–14 ms p95.
- In all 4 loads it fell to 0.72 within about 20 s. Three falls were the 2 s rule (0.746, 0.898, 0.942); one was the lag step (0.99).
- G7's rule then retries 0.85 after 10 s of good reading. The retry fails within about 1 s and costs about 0.5 s of sea.
- In G16c, G16b's 60 s far-behind hold from the full-size fall happened to cover this retry. The bar no longer holds the sizes below, as asked, so the retry shows.
- One failed retry read 0.476, under 0.5, so it barred 0.85 for 240 s (load 3).

**How long the guard stays below full size after his camera.** Read from the lab history and the tail at the face camera:

| Period after load | Size | Why |
| --- | --- | --- |
| 62–80 s | 0.85 | Full size barred |
| 80 s to 152–157 s | 0.72 | After 0.85's failed retry: a 60 s hold |
| ~155 s to ~302 s | 0.85 | Back up at the face camera; full size still barred |
| Load 3: 95 s to past 335 s | 0.72 | 0.85 itself barred (its failed retry read under 0.5) |

- In total the guard stays below full size **about 240 s after the fall at his camera**: about 4 minutes, of which roughly 70 s is at 0.72.
- When the bar ends (302 s), full size is retried at the face camera.
  - In load 2 it held 31 s, then the lag step took it down (0.99). The tail shows full size from 307 to 332 s, then 0.85.
  - In load 4 it failed within 1 s (0.90) and held 0.85 a further 60 s.
- So on Ultra at the moving face camera, full size is itself at the edge.

**Options for the coordinator (not built; this round was the fix and its check):**
- (a) Also bar a size left on the 2 s rule (reading under 0.97) for `holdS` (60 s). It keeps 240 s under 0.5 and leaves the lag step unbarred.
  - On this bench it removes the 10 s retry of 0.85 at his camera; the next retry falls about 60 s later.
  - If the view still costs too much, a player looking at his camera pays one failed retry a minute, about 0.5 s of sea.
- (b) Make 0.72 the lab's top size at his camera's cost. That needs a cost model of the view, which the guard does not have.
- (c) Accept the result as it is: a median of 0.999, and lows from one retry per size per visit.

[I, from the lab histories in `g16d-ultra-A.json` and `g16d-ultra-B.json`]

### Machine notes (G16d)

- **Lock holds:** three, 8.8, 8.8 and 9.7 min, with 3 min between them, released each time.
- **Port 5193:** never connected.
- **Ports used:** 5251 and CDP 9431. The walk builder's ports 5261/5262 and CDP 9441 were not touched.

## G16e builder, Claude Opus 5.5 (2026-12-13, signed)

### The change (b6dd3fa1)

The change is in the lab guard only. `labSeaGuard` gains `behindBar: true`, which works with G16d's `farBehindBar`.

- **What gets barred.** A size left on the 2 s rule, with a reading under 0.97, is barred from any step up into it or above it.
- **How long.** The bar lasts the backoff's hold: 60 s, then 120 s, then 240 s, doubling for each failed retry in a row. It replaces G7's retry after 10 s of good reading, and G7's hold after a failed trial.
- **What stays as before:**
  - Readings under 0.5 still bar for 240 s at once.
  - The lag step bars nothing.
  - Sizes below a bar still climb.
  - Each size keeps its own bar, so a short bar on 0.85 never shortens full size's 240 s.
  - A new sea, new settings or a reset lift every bar.
- **Unchanged guards.** The ride guard is plain G7, and the code paths without the option are unchanged.
- **Tests.** There are 5 new unit tests, and 64 pass across seaGuard, lookSwitches and frameLimit. They check that:
  - no retry comes within 60 s of a 2 s-rule fall, where G7 alone retries within 15 s;
  - the bars run 60, 120 and 240 s;
  - a size below a bar still climbs once its own bar ends, and never into full size;
  - a new sea lifts the bar;
  - the lag step bars nothing.

### The run

The run used his full address plus `&guardLab=on`, Canyon Big, and 120 Hz with the 60 fps cap. `dist/build.json` reads b6dd3fa1. The bench is the same as G16d's.

| Hold | Time (UTC) | Load average | What ran | File |
| --- | --- | --- | --- | --- |
| A | 05:41–05:50 | 2.9–4.8 | Ultra, 2 loads | `timing/g16e-ultra-A.json` |
| B | 05:53–06:02 | 3.4–8.6 | Ultra, 2 loads | `timing/g16e-ultra-B.json` |
| C | 06:11–06:21 | 2.4–4.0 | High, 2 loads | `timing/g16e-high.json` |

- Hold C waited 9 minutes for the walk builder and the coordinator.
- The load average of 8.6 came at the start of hold B, load 3, right after the walk builder's hold.
- Port 5193 was never connected.

### Ultra, his camera (16 samples)

Loads 1 and 2 are hold A; loads 3 and 4 are hold B.

| load | glow | fps | sea | canvas (scale) | wait ms p50/p95 | longest frame ms | frames > 50 ms | guard moves in the sample |
| ---: | --- | ---: | ---: | --- | --- | ---: | ---: | --- |
| 1 | off | 60 | 0.995 | 2774×1517 (0.85) | 5.4/13.2 | 18.6 | 0 | none |
| 1 | on | 60 | 1.000 | 2358×1289 (0.72) | 5.2/5.9 | 18.5 | 0 | none |
| 1 | on | 60 | 1.000 | 2358×1289 (0.72) | 5.0/5.8 | 18.6 | 0 | none |
| 1 | off | 60 | 1.000 | 2358×1289 (0.72) | 4.3/5.2 | 18.6 | 0 | none |
| 2 | off | 60 | 0.992 | 2358×1289 (0.72) | 5.7/12.9 | 18.3 | 0 | down to 0.72 at 79 s (0.949): 0.85 barred 60 s |
| 2 | on | 60 | 1.000 | 2358×1289 (0.72) | 5.4/6.6 | 18.6 | 0 | none |
| 2 | on | 60 | 1.000 | 2358×1289 (0.72) | 4.8/5.4 | 18.6 | 0 | none |
| 2 | off | 60 | 1.000 | 2774×1517 (0.85) | 4.4/5.2 | 18.4 | 0 | up to 0.85 at 139 s (held) |
| 3 | off | 60 | 1.005 | 2358×1289 (0.72) | 5.9/7.9 | 18.4 | 0 | down to 0.72 at 69 s (0.915): 0.85 barred 60 s |
| 3 | on | 60 | 1.000 | 2358×1289 (0.72) | 5.7/6.4 | 18.6 | 0 | none |
| 3 | on | 60 | 1.001 | 2358×1289 (0.72) | 5.1/5.8 | 18.6 | 0 | none |
| 3 | off | 60 | 1.000 | 2774×1517 (0.85) | 4.5/12.7 | 18.5 | 0 | none (up to 0.85 at 129 s, before the sample) |
| 4 | off | 60 | **0.988** | 2774×1517 (0.85) | 5.5/14.4 | 18.6 | 0 | **none** |
| 4 | on | 60 | 0.994 | 2358×1289 (0.72) | 5.1/5.7 | 18.4 | 0 | up to 0.85 at 96 s, failed at 97 s (0.936): barred 120 s |
| 4 | on | 60 | 1.000 | 2358×1289 (0.72) | 4.7/5.4 | 18.3 | 0 | none |
| 4 | off | 60 | 1.000 | 2358×1289 (0.72) | 4.3/5.2 | 18.4 | 0 | none |

### Ultra, face camera (8 samples)

- All 8 samples ran at 60 fps with the sea at 1.000.
- The longest frame was 18.2–18.8 ms, and no frame was over 50 ms.
- The canvas was at 0.85, except in load 4, where it was at 0.72 under that load's 120 s bar on 0.85.

### High, 2 loads (16 samples)

| camera | samples | fps | sea | longest frame ms | frames > 50 ms |
| --- | ---: | ---: | --- | ---: | ---: |
| his | 4 | 60 | 0.993–1.001 | 18.4–18.6 | 0 |
| face | 4 | 60 | 0.999–1.001 | 18.3–18.7 | 0 |
| ride | 4 | 60 | 0.998–1.001 | 18.4–18.6 | 0 |
| lab again, his | 4 | 60 | 1.000 | 18.4–18.5 | 0 |

- **The lab guard logged no event in either load.**
- **The ride guard stepped once.** This is plain G7, unchanged by this round. In load 1 it stepped down to 0.85 at 178.8 s, reading 0.966, while the ride settled before its first sample. It came back up at 188.8 s, inside that sample, which read 1.001. In G16b and G16d the ride guard never stepped on High, so this is G7's ride behaviour on a 16.5 ms sea step, not the lab change.

### Against the coordinator's acceptance, set before the data

- **Every row at 59.5 fps or more: met** (60–60 fps).
- **Face camera, 8 of 8 at 0.99 or better: met.**
- **His camera, median 0.99 or better: met** (1.000).
- **His camera, at least 15 of 16 at 0.99 or better: met** (15 of 16).
- **His camera, "any low a single hitch": not met as written.**
  - The one low is 0.988, in load 4's first sample. It is neither a hitch nor a guard move: the longest frame was 18.6 ms, and the guard did not move inside the sample.
  - It is 0.85 at his camera running about 1 % behind, with the GPU wait p95 at 14.4 ms.
  - The lag step took it down 3 s after the sample ended (84.4 s, reading 0.986). The lag step bars nothing, as specified, so G7 retried 0.85 at 96 s. That retry failed within 1 s and cost load 4's second sample 0.994; then the bar went to 120 s.
- **High, "no step": met for the lab guard.** The ride guard, plain G7, stepped once for 10 s, as described above.

### The cost, read from the lab histories and the 160 s face tail

**Full size.**
- In all 4 loads, full size read 0.31–0.32 at about 62 s at his camera and was barred for 240 s.
- At about 302 s it was retried at the face camera:
  - In load 2 it held 31 s, then the lag step took it down (0.99).
  - In load 4 it failed within 1 s (0.95) and was barred 120 s more.
- So the guard stays below full size **about 240 s after his camera's fall**, and longer when the face retry fails.

**0.72.**

| load | down to 0.72 at | reading | back to 0.85 at | time at 0.72 |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 83 s | 0.65 | 143 s | 60 s |
| 2 | 79 s | 0.949 | 139 s | 60 s |
| 3 | 69 s | 0.915 | 129 s | 60 s |
| 4 | 84 s | 0.986, the lag step | 217 s | 133 s, after a failed retry and a 120 s bar |

**Moving to the face camera right after his camera.**
- His camera ran from about 60 to 142 s. The bars, not the view, set the timing.
- The step up to 0.85 came:
  - 0.9 s after the move in load 1;
  - before the move in loads 2 and 3 (13.5 and 2.7 s before), so 0.85 was already drawn when the camera moved;
  - 75 s after the move in load 4, waiting out its 120 s bar.
- The step up to full size came 161 s after the move in both loads that reached it, when the 240 s bar ended.

**For the owner, in short.** After a look from his camera on Ultra, the lab draws below full size for about 4 minutes, usually at 0.85 and for about 1 minute at 0.72. When that ends, full size is tried once; at the moving face camera it may not keep up and comes back down.

[I, from `g16e-ultra-A.json` and `g16e-ultra-B.json`]

### Machine notes (G16e)

- **Lock holds:** three, of 8.8, 8.8 and 9.7 minutes. There were at least 3 minutes between them, and the lock was released each time.
- **Ports used:** 5251 and CDP 9431 only.

## Coordinator's review of G16 to G16e (2026-12-13, 06:21 UTC)

*Claude coordinator (Opus 5.5). The builder's sections above stand as written.*

- **The verdict: not merged.** His pre-authorization covered the fix only if it passed. My acceptance for G16c–G16e was set before each run's data: every row at 60 fps; his camera's median at 0.99 or better, with at least 15 of 16 samples at 0.99 or better and any low a single hitch; the face camera's 8 of 8 at 0.99 or better; no step on High.
- **G16e (`b6dd3fa1`) meets four of those lines:**
  - all rows at 60 fps;
  - his camera's median 1.000, with 15 of 16 samples at 0.99 or better;
  - the face camera at 1.000 in all 8 samples;
  - no event from the lab guard on High.
- **It misses one clause as written.** The one low at his camera (0.988) is no hitch: the lab guard sat at 0.85, a size that runs about 1 % behind there, until the lag step took it down 3 s later.
- **High's single step,** 10 s at 0.85 during a ride's settle, came from the ride guard. That guard is G7's code, the same with the switch on or off, and his game already runs it. I don't count it against the fix.
- **Checked across the rounds:**
  - with the switch off, the code is G7's exactly;
  - the ride guard is plain G7 since G16b;
  - the ride ABBA showed no change;
  - tsc is clean and the guard tests pass (64 by G16e).
- **The cost to tell the owner:** after a look from his camera on Ultra, the lab draws below full size for about 4 minutes, mostly at 0.85 with about a minute at 0.72. Full size is then tried once.
- **Next:** the numbers go to the owner with the choice of adding `&guardLab=on` as it stands. Today his camera runs at 51–55 fps with the sea at 0.21–0.27; with the fix it runs at 60 fps with a median of 1.000.
