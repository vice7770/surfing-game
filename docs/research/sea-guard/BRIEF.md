# Round G7 brief: the sea-first guard, behind `?seaGuard=on`

*The coordinator (wave track), 2026-12-09, written from about 20:49 UTC on Vicente's word "Yes, brief it". Model
opus, at **high** effort: the round is a new controller across the render loop and the graphics settings, and its
thresholds are open to tuning. CLAUDE.md gives high for "an implementation with open causes".*

`<scratch>` below is the session's scratch folder. The dispatch message gives its path. Never write that path into a
committed file.

## 1. His question

- **His words, 2026-12-09:**
  - rule 16, at about 17:04 UTC: "I think for now the usable beach is Canyon so any test should run on that, all
    settings should be 60 fps for the m4. That is the goal, maybe 60 on lower setting for the m1";
  - on whether to find out why `bedDetail` slows the sea at 120 fps: "Yes, look into it";
  - on "Should a builder add a guard that keeps the waves at real time?": "Yes, brief it".
- **What the guard is for:** the waves must keep real time whatever the drawing costs.
  - When the sea's simulation falls behind real time, the game lowers its drawing work until the sea keeps up: first
    the frame cap, then the render scale.
  - When there is room again, it raises them back toward the player's own settings.
- **The finding it answers** (`docs/research/water-look-g6/README.md`, "The coordinator's idle re-check" and "Why the
  sea slows at 120 Hz", at `f1bdbd5b`):
  - **The shared GPU:** the drawing and the WebGPU sea solver share the GPU. Each 1/60 s sea step waits for its own
    result (`deviceMap`), and must finish within 16.7 ms to keep real time.
  - **At the screen's 120 Hz cap,** with all seven look switches at High's full pixels:
    - each step waits about 37 ms, against about 5, and the sea runs at 0.36–0.37 of real time;
    - at render scale 0.5 the same seven keep the sea at 1.00.
  - **At Ultra and 60 fps,** the sea's step takes 16.4 ms at p50 against its 16.7, with or without the switches. The
    sea kept 1.00 on a quiet machine, but read 0.96 once beside the surfer track's processes.
- **Where the screen's cap can be set:** only the Custom preset can choose it (`src/game/Settings.ts:257`). Every
  preset caps at 60.

## 2. Where to start

- **Branch:** `claude/sea-guard`, new, from this brief's commit.
  - That commit sits on `claude/water-look` `f1bdbd5b`, so the seven look switches exist for the heavy case.
  - The guard's own code must not depend on them, so that it can later move to another base. Merges are his call.
- **Worktree:** `<scratch>/wt/sea-guard`, at the brief's commit, with `node_modules` linked.
  - The link shows as untracked. Never stage it.
  - Commit there and push with `git push origin "HEAD:refs/heads/claude/sea-guard"`. Check the push with
    `git ls-remote`.
- **Never write in the main checkout,** and never inside its `.claude/worktrees/`, by any route. If a write or commit is
  refused, stop and report.

## 3. Read first

- **The finding:** `docs/research/water-look-g6/README.md`, its two sections named above.
  - The raw runs are `fps/runs/idle-*.json` and `fps/runs/bed120-*.json`.
  - Their `pipelineMsP50` and `pipelineMsP95` give the step's breakdown.
- **The settings:**
  - `src/game/Graphics.ts`: the presets and `resolveGraphics`, whose `frameInterval` is 0 for the screen's cap;
  - `src/game/Settings.ts`: `frameLimit`, `:257`;
  - `src/game/frameLimit.ts`.
- **The render loop:** `src/main.ts`: the frame loop, `pixelRatio()`, and its `setPixelRatio` calls at `:266` and
  `:1346`.
- **How the main thread sees the sea's time:**
  - the host snapshot's `status.seaTime` (`src/dev/Autopilot.ts:32` reads it);
  - how the survey computes `simulationSecondsPerWallSecond` (`scripts/browser/fps-survey.mjs`).
- **The pattern for a dev switch:** `src/scene/water/lookSwitches.ts`, and how `src/main.ts` pins those switches off
  online (`:540–548`).

## 4. The build, behind `?seaGuard=on`

The switch is off by default and pinned off online, like the look switches. With it off, nothing changes: the same
frames and the same bytes.

| Part | Start value (provisional; the benches and his eye decide) |
| --- | --- |
| The signal | The sea's speed: the advance of the sea's time over wall time, on the main thread, over a sliding 2 s window, on any screen where the sea steps. It ignores the first 3 s of a ride, a pause, a hidden tab, and any frame gap over 250 ms while the sea's clock catches up. |
| Falling behind | The speed below 0.97 for 2 s. |
| Stepping down, in order | First, a screen cap drops to 60. Then the render scale steps down by 0.85× at a time, to a floor of half the player's own. One step at a time, at least 2 s apart. |
| Stepping up | After 10 s at 0.995 or more, one step back, in the reverse order, never above the player's settings. If the sea falls behind within 5 s of a step up, that level holds for 60 s. |
| What it never touches | The player's saved settings, the look switches, the sea's detail, the solver and its step, and the physics. It changes only how the frame is drawn. |
| Shown | One line in the ride's telemetry, for example "SEA GUARD · 60 fps · scale 0.85". No popup. |

- **The order is a choice:** dropping the cap first keeps the picture sharp, and the render scale first would keep 120
  fps. At 60 fps every preset measured keeps the sea at real time, so the cap goes first. His eye may reverse this.
- **Rule 1:** the guard changes drawing only. So the sea's and the rider's bytes are the same with it off and on. Show
  that with the five rule-1 scenes' hashes (G6 README, "Rule 1: the bytes").
- **The code:** keep the controller a small, pure module, with the sea-time samples in and the level out, and unit tests.
  Keep its wiring in `main.ts` thin.

## 5. The order of work

1. **Build** the controller, the switch, its wiring and the telemetry line.
   - Unit tests cover: falling behind, the order of the steps, the floor, the recovery, the hold, the ignored gaps, and
     the switch off.
   - Run `tsc` with both configs and the touched tests, and check rule 1.
2. **Register before any browser run.** Commit `REGISTRATION.md` with the benches, the pass lines of §6 and your
   predictions.
3. **Stop at the gate** before any browser or game process. The surfer track's benches share this machine, and the
   sea's speed at 120 Hz is very sensitive to CPU load. End your turn with the commits, the build and the run list. I
   resume you when the machine is quiet.
4. **Bench on the Canyon** (B, Big, `vb`, `?canyonWaves=true&barBreak=vb`), on a production build, with `npm run
   survey:fps`, in the window I arrange:
   - **A:** Custom with the screen's cap, all seven look switches, full pixels (the 0.36 case), guard off and on;
   - **B:** Ultra at 60 fps, every switch off, guard off and on (it should take no step);
   - **C:** High at 60 fps, every switch off, guard on (no step);
   - two runs of each, off and on interleaved. Use at most one game Chrome at a time, and check `ps` for other game
     processes before each run.
   - A survey row may be needed for A, or the address may carry `&seaGuard=on`. Add what you need to
     `fps-survey.mjs`, and keep its existing rows as they are.

## 6. Pass lines, and what to return

- **A, guard on:** once settled, the sea's speed is at least 0.98 over the sample. It settles within 10 s. Report the
  level it settles at, the frame rate there, and the level over time.
- **B and C, guard on:** no step taken, with the frame rate and the sea's speed unchanged within run-to-run spread.
- **Steadiness:** at most one step up and back down in a 60 s sample.
- **Rule 1:** the hashes are equal with the switch off and on.
- **Return:**
  - for Vicente, three lines first: what the guard does, what it costs him in sharpness or frame rate, and where it
    acts;
  - the tables, the tests, the commits and the pushed head;
  - what was not measured: the M1, Padang, the other spots and presets.

## 7. Not in scope

- the solver, its step or its readback (fix 3 in the G6 README);
- `bedDetail` itself (fix 2);
- the presets, the defaults, the baseline and merges;
- any display beyond the telemetry line;
- online play, where the switch stays pinned off.
