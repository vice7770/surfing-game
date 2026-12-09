# Round G7 registration: the sea-first guard, before any browser run

*The G7 builder (Claude, wave track), 2026-12-09, written from about 21:00 UTC, before any browser, preview server or
game process of this round. Tags: [M] measured, [I] the builder's reading or prediction. The brief is
[`BRIEF.md`](BRIEF.md); this file registers what will be run, the pass lines it is held to, and what the builder
expects, so the results can be read against it.*

## What was built

- **The controller**, `src/game/seaGuard.ts`: pure, with the frames' wall times and the sea's clock in and the drawing
  level out. Its constants are `SEA_GUARD`. Unit tests in `src/game/seaGuard.test.ts`.
- **The switch**, `?seaGuard=on` (`seaGuardSwitch`), read through `devParam` like the look switches. Off by default.
- **The wiring**, `src/main.ts`, kept thin:
  - `SurfGame.seaGuard` exists only with the switch on. With it off, the frame cap and the pixel ratio are computed as
    before (`guardedFrameInterval` and `guardedPixelRatio` return the player's numbers unchanged without a guard).
  - Each drawn frame where the sea steps at real time feeds the guard (`guardFrame`). A pause, the loading card, the
    Wave Lab, slow motion, a held still frame, a hidden page and online play feed nothing.
  - A new level calls `resize()`, which sets the renderer's pixel ratio. The glow and see-through passes follow the
    drawing buffer's size on their own.
  - Online: `startOnline` resets the guard to the player's own level, and online frames feed it nothing. So online
    frames are drawn at the player's settings. The room's config has no field for it.
- **The telemetry line**: one row in the ride's telemetry, `SEA GUARD`, for example `60 fps · scale 0.85 · sea 1.00×`,
  with `· held` during a hold. No popup.
- **For the benches**: `window.breaklineSeaGuard` (switch on only) exposes the level and a history of its steps.
  `scripts/browser/fps-survey.mjs` records them per sample as `seaGuard`. That includes the steps in the sample, the
  first step down after the sample's sea began, and the sea's speed and rendered frame rate from then to the sample's
  end. Its existing rows and output are unchanged.

## The values as built

| Part | As built | Against the brief |
| --- | --- | --- |
| Signal | The sea's clock (`status.seaTime`, as the main thread sees it each drawn frame) over a sliding 2 s window. The window starts at the first frame that showed a new sea value at or after 2 s ago, and ends at now with the clock's value now. | As the brief. Reading from the frame a value first showed removes most of the 1/60 s quantisation. [I] |
| Ignored | The first 3 s of a new sea (a new surf zone, or a jump of the clock over 1 s or backwards). After a pause, a frame gap over 250 ms, or any frame that does not step the sea, 1 s is ignored. After each step the window starts again. The window reads once it has 1 s of data. | The 1 s settle after a gap, the window restart after a step and the 1 s minimum are the builder's. Without the restart, the slow frames from before a step would trigger a second step 2 s later, before the first one could be judged. |
| Falling behind | The window under 0.97 for 2 s. | As the brief. |
| Stepping down | A screen cap goes to 60 first. Then the render scale goes 0.85, 0.7225, 0.614, 0.522 and 0.5 times the player's own, so 0.5 is the floor. One step at a time, at least 2 s apart. In practice a step comes at least 3 s after the last (1 s to fill the window, then 2 s behind). | As the brief, with one addition: when frames already run at 65 fps or less (a 60 Hz screen with the screen's cap), the cap step changes nothing, so it is passed over to the first scale step. |
| Stepping up | After 10 s, the sea's speed over the last 10 s is at least 0.995, with no 2 s reading under 0.97 in them. One step back, never above the player's settings. | "10 s at 0.995 or more" is read over the 10 s span as one window. A 2 s window's frame-to-frame jitter of about ±0.4–0.8 % would otherwise keep dipping under 0.995 and stop every recovery. [I: the arithmetic in the test rig] |
| A failed step up | Within 5 s of a step up, the step is a trial. The window reads after 0.5 s, and a reading under 0.97 for 0.5 s steps straight back, without the 2 s gap. That level then holds for 60 s. | **The builder's change.** The brief's 1 s + 2 s would cost about 1.9 s of sea at 0.36 per failed trial. That alone takes a 60 s sample to about 0.967, under the brief's own 0.98 pass line. The brief's literal reading, without the window restart, still gives about 0.977. With the trial rule the cost is about 0.6 s, so about 0.99. [I: arithmetic; the unit test reproduces it] Setting `trialWindowS` and `trialBehindForS` to 1 and 2, and dropping the gap exemption, gives the brief's rule back. |
| The level across seas | The level carries from one sea to the next (the menu's waves, a ride, a lesson). New player settings return it to the player's own. | **The builder's choice.** Resetting it at every sea would give each ride on a heavy setting about 6 s of slow motion before the first step. |
| Never touched | The saved settings, the look switches, the sea's detail, the solver, its step and the physics. It changes the frame cap and the pixel ratio only. | As the brief. |

**A known edge** [I: the unit tests "takes no step for one full stall" and "does step for half a second at half
speed"]. With a 2 s window and "under 0.97 for 2 s", a short slow spell is smeared over the window. Half a second at
half speed loses 0.25 s of sea and keeps the window under 0.97 for about 2.3 s, so it takes a step. After a further
10 s at real time the guard steps back up. A full stall of the sea's clock does not take a step, because the window's
start skips past it once its first frame leaves. But the margin is narrow: it reads under 0.97 for about 1.94 s of the
2 s. The G6 survey's quiet runs show no such spell in a Canyon ride. The 2 s bins of every ride at the 60 fps cap read
59.8–60.5 steps a second [M: `../water-look-g6/fps/runs/idle-presets-*.json`]. One quiet 120 Hz bin read 56.0
(`idle-cap-off.json`). On a loaded machine, Ultra's bins fell to 56.1 (`presets-off-r1.json`). So B could take one step
if a run meets such a spell. That would be the guard doing what it is for, but it would fail B's "no step" line.

## Rule 1

- **By construction:** the guard is read only in `src/main.ts`, which neither the solver, the worker nor the rider
  imports. `seaGuard.ts` imports only `devTools`. A unit test checks that `SurfZoneSimulation.ts`, `SurfZoneRunner.ts`,
  `PhysicalMode.ts`, `SurfZoneWorkerCore.ts`, `surfZoneWorker.ts` and `RideSession.ts` never name it. [M: the test]
- **The five scenes' hashes** come from G1's probe (`docs/research/thrown-lip/bytes-probe.ts`). It steps
  `SurfZoneSimulation` in Node, so it cannot see a `main.ts` switch. The ten runs therefore check that the branch's
  simulation is G6's, with the switch off and on. That is a headless game process, so it is on the run list below,
  after the gate. Expected: all ten equal G6's table (`fbbfd48656032a5e`, `95ca223f8a7388cb`, `d924eb07c66a1e86`,
  `293bc508b7107f75`, `05b08eae0bf4139d`). [I]

## The benches (step 4, in the window the coordinator arranges)

On the Canyon: B, Big, `vb` (`?canyonWaves=true&barBreak=vb`), in a production build of this branch served by `vite
preview` on port 4179, with `npm run survey:fps` in a 1512 × 982 window (G6's method). One game Chrome at a time, `ps`
checked before each run. The order interleaves off and on.

| Run | Survey | Address after `http://localhost:4179/` | Ride |
| --- | --- | --- | --- |
| A-off-r1, A-on-r1, A-off-r2, A-on-r2 | features, `--only="Display cap: screen"` (High's values, Custom, the screen's cap, full pixels) | `?canyonWaves=true&barBreak=vb&waterGlow=on&faceStreaks=on&tubeShade=on&bedDetail=on&causticSun=on&thinFoam=on&seeThrough=on`, plus `&seaGuard=on` for "on" | 60 s sample after 5 s |
| BC-off-r1, BC-on-r1, BC-off-r2, BC-on-r2 | presets, `--presets=high,ultra --spots=Canyon` (every switch off; High is C, Ultra is B; every menu and the Wave Lab too) | `?canyonWaves=true&barBreak=vb`, plus `&seaGuard=on` for "on" | 60 s sample after 5 s |

The exact commands, from the worktree's root, with the code at `1745cde5`:

```sh
# 0. Before the window (CPU only, no browser): the production build and the rule-1 probe's bundle.
npm run build                                   # tsc -b && vite build -> dist/
npx rolldown docs/research/thrown-lip/bytes-probe.ts -o <scratch>/bytes-g7.mjs --format esm --platform node

# 1. The rule-1 probe: ten headless sea runs, one at a time, 40 s of sea each (deterministic; no quiet window needed,
#    but they are game processes, so after the gate).
for search in "?canyonWaves=true&barBreak=vb" "?canyonWaves=true&barBreak=vb&seaGuard=on"; do
  node <scratch>/bytes-g7.mjs --spot canyon --search "$search" --until 40; done
node <scratch>/bytes-g7.mjs --spot canyon --until 40
node <scratch>/bytes-g7.mjs --spot canyon --search "?seaGuard=on" --until 40
node <scratch>/bytes-g7.mjs --spot pool --search "?poolSize=ref&tubeForm=early" --until 40
node <scratch>/bytes-g7.mjs --spot pool --search "?poolSize=ref&tubeForm=early&seaGuard=on" --until 40
node <scratch>/bytes-g7.mjs --spot pool --waves thrown --swell big --until 40
node <scratch>/bytes-g7.mjs --spot pool --waves thrown --swell big --search "?seaGuard=on" --until 40
node <scratch>/bytes-g7.mjs --spot pool --waves training --swell medium --until 40
node <scratch>/bytes-g7.mjs --spot pool --waves training --swell medium --search "?seaGuard=on" --until 40

# 2. In the quiet window: the server, then eight survey runs in this order, `ps` checked before each.
npx vite preview --port 4179 --strictPort       # in the background, serving dist/
ps -axo pid,etime,command | grep -Ei 'chrome|vite|vitest|node .*(survey|bench|report|probe|film)' | grep -v grep
SEVEN='&waterGlow=on&faceStreaks=on&tubeShade=on&bedDetail=on&causticSun=on&thinFoam=on&seeThrough=on'
npm run survey:fps -- docs/research/sea-guard/fps/runs/A-off-r1.json  --features --spot=Canyon --swell=Big --only="Display cap: screen" --rideSeconds=60 --width=1512 --height=982 --commit=1745cde5 --url="http://localhost:4179/?canyonWaves=true&barBreak=vb$SEVEN"
npm run survey:fps -- docs/research/sea-guard/fps/runs/A-on-r1.json   (the same, --url ending "$SEVEN&seaGuard=on")
npm run survey:fps -- docs/research/sea-guard/fps/runs/A-off-r2.json  (as A-off-r1)
npm run survey:fps -- docs/research/sea-guard/fps/runs/A-on-r2.json   (as A-on-r1)
npm run survey:fps -- docs/research/sea-guard/fps/runs/BC-off-r1.json --presets=high,ultra --spots=Canyon --swell=Big --rideSeconds=60 --width=1512 --height=982 --commit=1745cde5 --url="http://localhost:4179/?canyonWaves=true&barBreak=vb"
npm run survey:fps -- docs/research/sea-guard/fps/runs/BC-on-r1.json  (the same, --url ending "&seaGuard=on")
npm run survey:fps -- docs/research/sea-guard/fps/runs/BC-off-r2.json (as BC-off-r1)
npm run survey:fps -- docs/research/sea-guard/fps/runs/BC-on-r2.json  (as BC-on-r1)
```

**How long** [I]: the build and the bundle take about 1–2 min, and the probe about 10–20 min of CPU, outside the
window. In the window, each A run is about 1.5 min (a page load, the menu, and a 65 s ride). Each BC run is about
4.5 min: per preset, four menus at 6 s, a 65 s ride, the pause and the Wave Lab, with loads. With `ps` checks between
runs, the eight runs take about **25–30 minutes** of quiet machine.

The brief asks only for "guard on" at C. The combined presets run measures C off as well, at no extra cost, so that
"unchanged" has a reference.

## Pass lines (the brief's §6)

- **A, guard on:** once settled, the sea's speed is at least 0.98 over the sample (`seaGuard.settledSeaSpeed`). It
  settles within 10 s (`secondsFromSeaToFirstDown`). Report the level it settles at, the frame rate there
  (`settledRenderedFps`), and the level over time (`history`).
- **B and C, guard on:** no step (`stepsDownInSample` 0, and no step in the history after the ride's sea began). The
  frame rate and the sea's speed match the off runs within the off runs' run-to-run spread.
- **Steadiness:** at most one step up and back down in a 60 s sample.
- **Rule 1:** the hashes are equal with the switch off and on.

## Predictions [I]

- **A, guard off:** as G6. The sea at 0.36–0.37 of real time, at 108–111 fps, with the sea's step waiting about 37 ms
  for the GPU.
- **A, guard on:**
  - **On the menus:** the title's waves may already make the guard step down before the ride, at the screen's cap
    with all seven switches. Not predicted either way: those waves were not measured at 120 Hz with all seven. If they
    do, the ride starts at the lower level and takes no first step of its own.
  - **On the ride:** otherwise, the first step is the cap to 60, about 6–7 s after the ride's sea begins: 3 s ignored,
    1 s to fill the window, then 2 s behind, plus however long the GPU's backlog takes to clear. That is within 10 s.
  - **At 60 fps** with all seven at full pixels, the sea keeps 1.00 (G6's table A: High, all seven, 60 fps, 1.00). So
    it settles at **60 fps, scale 1.00**, at about 60 fps rendered.
  - **About 10 s after settling,** one trial back at the screen's cap. The sea falls behind within about 1 s, it steps
    back to 60 fps, and that level holds for 60 s. So a 60 s sample shows one step up and one back down, which meets
    the steadiness line.
  - **Settled sea speed over the sample:** 0.985–0.995. The trial costs about 0.6–0.8 s of sea.
- **B (Ultra, 60 fps), guard on:** no step on a quiet machine. The sea at 1.00, as G6's quiet Ultra runs. The risk is
  Ultra's thin margin: its step takes 16.4 of 16.7 ms at p50. One 2 s stretch at 0.93–0.96, as on a loaded machine,
  would give one step to scale 0.85 and a return about 10 s later. Then B fails its "no step" line, and the history
  shows where. Probability on a quiet machine: low. [I]
- **C (High, 60 fps), guard on:** no step. The sea at 1.00 and 60 fps, as the off runs.
- **The menus, the pause and the Wave Lab** (B and C runs): no step. The Wave Lab feeds the guard nothing (its clock
  can be slowed or paused), so it keeps whatever level the guard had when it opened: the player's own, here.
- **The guard's own cost:** none measurable. It does a few array operations a frame. [I]

## Not measured in this round (by the brief)

The M1, Padang, the other spots and presets, the 120 Hz cap on presets other than Custom-from-High, and online play.

## The coordinator's review at the gate (about 21:16 UTC)

*Signed: the coordinator, wave track. I read `src/main.ts`'s diff, `src/game/seaGuard.ts` and the survey's diff from
`16438998` to `6c4d284d`. The builder's text above stands as written.*

- **With the switch off, nothing changes.** [M: the code]
  - The guard is `undefined`, so `guardedFrameInterval` and `guardedPixelRatio` return the player's own numbers.
  - The readout returns the same rows.
  - The added calls are optional-chained no-ops.
- **Online, the guard does nothing.** Starting a room resets it to the player's level, and `guardFrame` feeds it no
  sample while `this.online` is set. That has the effect of the brief's "pinned off online". [M: the code]
- **Rule 1 holds by the diff, so the probe is skipped.** [M: `git diff --name-only 16438998..6c4d284d`; `git grep`]
  - Since the brief, only `src/main.ts`, the guard module, its test, the survey and docs have changed.
  - `seaGuard.ts` imports only `devTools`, and only `main.ts` imports it.
  - Nothing the simulation, the worker or the rider imports has changed, so their bytes cannot differ.
  - G1's probe runs the simulation headless, where no `main.ts` switch exists. Its ten runs would only repeat G6's
    table, so I struck them from the run list. The brief's rule-1 pass line is met by construction.
- **The builder's decisions 1–7 are accepted.** They sit within the brief's "start values (provisional)". Decision 1
  removes a contradiction in my brief: a full 1 s + 2 s trial at 0.36 of real time breaks the brief's own 0.98 line.
- **Decision 8, the known edge, stays as built for the benches.** [I]
  - If B or C takes a step on the quiet machine, the fix is to require the lag to last. Either judge 2 s readings over
    a longer span, or judge the sea's accumulated lag.
  - Loosening 0.97 is not the fix.
- **The survey's `--rideSeconds=60` is allowed.** The check on the ordinary route (`fps-survey.mjs:63–73`) applies only
  with `--baseline`. [M]
- **The build:** `npm run build` at 21:16 UTC, from `6c4d284d`. Its `src` is that of `1745cde5`.
