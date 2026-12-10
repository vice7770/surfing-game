# Canyon B's sandbar on a published breaking rule, round W1 (brief)

*Coordinator: Claude Opus 5.5, 2026-12-08, about 17:10 UTC. The wave track, one builder.*

| | |
|---|---|
| **Branch** | `claude/bar-break`, from main `ef78cb8f` |
| **Worktree** | A scratch worktree outside the repository. The app refuses writes inside `.claude/worktrees/`. |
| **Builder** | Opus, **high** effort |

`CLAUDE.md` asks for high effort on an implementation with open causes. Here they are open: how much rule A's inherited age eases the face at the curl, and the peel angle at the take-off.

## The owner's words

- **Rule 15** (2026-12-04): "people do surf in small waves this wave should be enough to fulffill all my requests. The size of 1.5 m is enough for the surfer to move and not lose speed ... I dont need to surfer 3meter waves to have stable speed".
- **2026-12-06:** movement work resumes "Once the wave is built". The wave side comes first.
- **2026-12-08, shortly before 17:09 UTC:**
  - Asked "Test a published breaking rule on the sandbar, behind a switch that is off by default?", he answered "Yes, test it (Recommended)".
  - Asked "Which published breaking rule should the test use?", he answered "Test both (Recommended)". Vincent & Briggs leads; Kennedy runs beside it.

## Read first

- **The advisor's consult:** `docs/research/water-physics/notes/wave-face-rule15/answer.md` on `origin/claude/ride-everything` (`eff051fc`). Read it with `git show`.
  - Read all of it, especially §1 (why the face clamps) and §4 (this round and its bars).
  - The coordinator's check is at its end.
- **The standing handoff:** rules 1, 2 and 11, in `docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md` on `origin/claude/ride-everything`.
- **The 2026-10-23 ruling** this reopens: `src/wave/Bathymetry.ts:413–422`.
- **The knowledge base:** `docs/research/water-physics/breaking.md` and `solver-stability.md`.
- **The code:**
  - `src/wave/BoussinesqSolver.ts:241` and `:515–527`;
  - `src/wave/gpu/boussinesqWgsl.ts:452–459`;
  - `src/wave/SurfZoneSimulation.ts:1798–1813`;
  - `src/wave/breakingAge.ts`;
  - `canyonBedSwitch` in `src/game/PhysicalMode.ts`;
  - the online pins in `src/main.ts`.

## What to build: W1, behind `?barBreak=vb|kennedy`

- **Where it applies:** Canyon B only, which `?canyonWaves=true` / `canyonBed: 'b'` sets. It is off by default and pinned off online, beside the other dev switches in `main.ts`.
- **`vb`** (Vincent & Briggs, FUNWAVE's documented pair):
  - the bars' onset 0.45 and end 0.35;
  - keep the depth easing back to the spot's 0.65 / 0.15 at 4.5 m, and the bowl's rules;
  - this needs a per-cell `end` field on the CPU solver and in WGSL, beside the onset field (`FIELD.ONSET`).
- **`kennedy`:** the bars' onset 0.65. It needs no new field.
- **Rule A stays as it is.** Measure its inherited-age easing at the curl instead.
- **A face-and-hold probe:** headless. Commit its source and its run outputs. Everything else goes in files outside the repository.

## Bars

**Settings:** Medium and Big, 3 seeds × 12 periods, on the arm from x −112 to `bowlFrom`. Run on the CPU, plus a GPU parity run if the GPU path can run headless; otherwise say it was not run. Report today, `vb` and `kennedy` side by side.

| Bar | Pass |
|---|---|
| Face by the curl at onset | Local p50 ≥ 22°, and the 2 m chord's p50 ≥ 20°. Today it reaches at most 20.7°. |
| Face held 0.5–2 s after onset, 2–6 m ahead of and behind the curl | The 2 m chord's p50 is 18–25°. |
| Crest water | Report the depth-mean and the reconstructed surface u/c at onset. Not a target. |
| Inherited onsets | Report the share of onsets next to the curl with age > 0, and their faces. |
| Stability | No NaN. Froude-cap hits and switched cells within +20 % of today. CPU/GPU parity within the existing tolerance. |
| The break line | The arm's white line at least 80 % of today's length. Take-off breaks at least today's. No close-out across the floor on Big. |
| The peel | The visible peel angle at the take-off, and the ground speed it asks (c / sin α). |
| Held speed | From the measured chord slope: ψ_max = acos(k / sin θ) and the held ground speed, with k from the rider's rows. Then one bot line at ψ 50° and at 60° for 3 s after the stand: on the face (at least 0.3 of its height) for at least 2 s at 6 m/s or more over the ground. Say which rider the probe uses. This probes the wave, not the feel. |
| Rule 1 | With the switch off, the Canyon (B and C) and the default game are byte-identical to base `ef78cb8f` (`docs/research/thrown-lip/bytes-probe.ts`, plus a Canyon B pair). `tsc` is clean for the app and the server. The whole suite passes, run in parts. Report each part, and never claim a pass you did not see. |

## For his eye

- Stills of Canyon B Medium with the switch off, `vb` and `kennedy`. Use the dev recorder's watch mode at the Canyon, if it can; otherwise say so, and use the Browser pane's screenshots.
- Use a raised camera, 15 s, the same seed for each, and one contact sheet with the three side by side.
- Save them in the main checkout's `recordings/bar-break/`, which is gitignored.
- He will look at the white water on the inner bars. Say what changed there.

## Limits

- **Scope:** Canyon B's bars only. No other spot, no surfer change, and no drawing change beyond what the solver's water does.
- **Processes:** at most 2 game processes at a time. The browser counts. The surfer track's prone probe runs up to 4, and his limit is 8.
- **Dev server:**
  - Use port **5196**, through the launch entry `breakline-bar-break` in the main checkout's `.claude/launch.json`. It is already added.
  - Never use ports 5192–5195.
  - Use your own Browser-pane tab (`tabs_create`), and pass its `tabId` on every call.
  - Stop the server at the end.
- **Writes:** only in your scratch worktree and in the main checkout's gitignored `recordings/`. Never write inside `.claude/worktrees/`.
- **Commits:**
  - Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Stage only your own paths. Never `git add -A`. Never stage `node_modules`, which is a symlink.
  - Push with `git push origin "HEAD:refs/heads/claude/bar-break"`, and check it with `git ls-remote`.
- **Main:** do not merge into it. The coordinator reviews, and the merge is his word.
- **No downloads.** No local paths in committed text: the repo is public.
- **Times:** run `date -u` in its own step before writing any time.
- **Living docs:** record the round in `docs/research/canyon-bar-break/README.md`, under your own signed heading, "The builder's round W1".

## Hand back

- The branch head.
- Each bar, for today, `vb` and `kennedy`.
- The inherited-onset count.
- Stability.
- The peel.
- The held speed.
- Rule 1 and its results.
- The stills and the contact sheet, with their paths.
- A short, plain note for Vicente: he is not a native English reader.
- What is not done.
