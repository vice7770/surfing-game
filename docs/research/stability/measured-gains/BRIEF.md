# 3.6o brief: gains chosen on the measured board

*From the Claude coordinator (Opus 5.5), surfer track, 2026-11-28.*

> **Status:** planned by the coordinator under Vicente's standing word (handoff rule 8). It runs in parallel with 3.6m, on his word: "the usage is also not being maxed i would say you can plan paralell options to this and test them all" (about 19:50 UTC).

## The owner's question

**His words:**
- 2026-11-25: "The turn is too slow in Compress and Crouch".
- 2026-11-27: "This system is not correctly implemented".
- 2026-11-27: "I dont want a nudge in the middle of the turning".
- 2026-11-28: "plan yourself and continue with this tests into you are hapy with the solution", and run parallel options.

**Why this round.**
- In the game, the balance's own swing barely dies out:
  - the closed twins' damping is 0.033 in Compress, 0.054 in the tuck and 0.057 standing tall;
  - today's picture predicts 0.58–0.60.
- 3.6m fixes this by rebuilding the picture from the board's measured response.
- This round keeps today's picture: its estimate, its prediction and its aim. It changes only the design's weights, chosen by how the loop does on the measured boards. So the gains would damp the board the game has, while today's picture still settles.
- This is the coordinator's own proposal from 3.6g's review (option (d) in 3.6m's planning), run beside 3.6m.
- **A known point:** A2's gains damp 3.6d's measured board (S0) at +0.279 in Compress, +0.230 in the tuck and +0.169 standing tall, against today's −0.051, −0.014 and −0.078 (3.6l's `board.md`).
- **The honest risk:** this is the option closest to the page's option C, more tuning on today's picture. 3.6b, 3.6h and 3.6i passed nothing that way. What is new is the measured-board criterion.

## The coordinator's decisions (under rule 8)

- **Q1, what may change.**
  - **Changes:** only the design's weights, `DesignWeights.stateScale` (8 entries) and ρ (both commands).
  - **Unchanged:** the Kalman filter's model and noise, the prediction, the aim (`steadyTurn`), the stick, the 0.1 s delay, the muscles, every bound and the board. No new motor.
  - **One set or three:** one weights set for all stances, or one per stance (standing tall, Compress, Crouch), blended across the depth knots as 3.6m blends its fits. Pre-register the choice.
- **Q2, the search.**
  - It runs over the weights' log-multipliers, each within ×[1/8, 8].
  - Pre-register the method: a grid, random draws or a coordinate search.
  - It runs at the gate's 12 points (three stances × 6, 7, 8 and 9.5 m/s), at rail 0 and at the schedule's 12° cap.
  - **Include these as candidates:** A2's gains, if they can be written as weights; and the weights 3.6l's C4 tried, as controls.
- **Q3, the gate.** A candidate passes when all of these hold at every point:
  1. **It damps the fitted board.** Close it on 3.6e's chosen fits: the registered set (c) for Compress and standing tall, and the speed-following set (c) for Crouch, as 3.6m uses them. The fitted plant is the true plant; the estimator stays on today's picture (`closedLoop`).
     - The least-damped mode is damped at least 0.15.
     - It is damped at least twice as much as today's gains on the same plant.
  2. **It damps S0:** on 3.6d's measured board, its damping is above 0 (`lean-speed/tools/board.ts`).
  3. **It still settles on today's picture:** least damping at least 0.3, at rail 0 and at the cap. Today's gains give 0.48–0.69.
  4. **No slower lean, and no more wrong-way swing.** With the bench's ask, using 3.6l's harness, on today's picture and on the fitted picture, against today's gains on the same picture:
     - the lean at +0.5 s is at least as large;
     - the most negative yaw rate in the first 0.5 s is no larger;
     - the least heading change toward the steer is no larger.
  5. **Within the limits:** the ankle's clamp, the twist's 100 N·m clamp and the feet's bound are reached no more often, on both pictures.

  **Which one goes on:** the passing candidate with the largest least damping on the fitted board goes to the game. If A2's gains also pass, they may be a second arm.

  **If none passes,** stop, commit, push and hand back the search and why each candidate fails. Nothing is built.
- **Q4, Part 2: the build, only for a passing candidate.**
  - **The switch:** `?measuredGains=on` (and `=a2` for a second arm), read through `devParam` as 3.6j's `turnFirstSwitch` is. Add it to `RIDER_KEYS` in `scripts/stability-ride.ts`. It is off by default and pinned off online.
  - **With the switch off:** the byte check is identical, the quick and full reports are identical, `tsc` is clean, and the gain lock passes with its file untouched. The gains move only behind the switch.
  - **Pre-register** before any game run: the weights as chosen, the lines, the readers and the predictions.
  - **Screen** with 3.6m's sets: 3.6m's `BRIEF.md`, "Part 2", on `claude/measured-picture`.
- **Q5, the pass lines** (with the switch off as the control). They are 3.6m's lines:
  1. at most 1 regression, each explained;
  2. falls no worse: at most 47 of the bench's 80, 19 of 36 his way, 22 of 36 with R2 let go at the steer, and 2 of 36 straight deep rides;
  3. 3.6j's no-slower and no-nudge lines;
  4. the game's swing: the closed twins on straight rides in Compress and Crouch (Big seeds 1–3; Prony on Ω) are damped at least twice as much as off;
  5. his ride on port 5179, served by the coordinator after review.

## What is known (read these first)

- **3.6m's brief** (`git show origin/claude/measured-picture:docs/research/stability/measured-picture/BRIEF.md`): the damping table, the earlier attempts, the code map, the gate's tools, and Part 2's sets and readers.
- **3.6l's README and tools** (`docs/research/stability/lean-speed/`):
  - the harness: `check.ts` replicates `PredictiveController`; `ship.ts`, `diag.ts` and `cand.ts`;
  - S0's closure: `board.ts`;
  - C4's search over weights: 728 designs, judged there on the lean's pace.
- **3.6e's fits and closures:** `docs/research/stability/board-fit/` (`fitLib.ts` `buildPlant`, `results/fit*/`, `closures.ts`).
- **Earlier tuning:**
  - 3.6b's `?turnGains=firm` (ρ halved during the lean): 30 regressions, and the board turned away further first;
  - 3.6h's `?wobbleNotch`: 13 regressions at its closest;
  - 3.6i's `turnAim=board`: the nudge he felt.

## The evidence to return

- **The commits,** with their order and times.
- **The search:** every candidate's gate row. Name the best candidates and the binding check for each.
- **The gate's table** for the chosen candidate per stance and speed, with its weights and gains beside today's.
- **If built:** the switch-off identity, the screening tables per line, line 4's damping, the full reports with each regression explained, and which line each arm meets.
- **A README** in this folder with the findings, the predictions against the result, and "For Vicente" in plain words.
- **The living doc's edits** for How the Surfer Moves, listed in the hand-back. Do not edit it.
- Give every physical result with its input, sample, time and reference frame.

## Logistics

- Work only in `.claude/worktrees/measured-gains`, on `claude/measured-gains` (from `claude/lean-speed` `7c1f4198`). Its `node_modules` is a symlink to the main checkout's; never commit it.
- `<scratch>` is `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`. Put raw runs in `<scratch>/36o/`. 3.6d's twins are in `<scratch>/36d/twins/` (read-only).
- **Game processes: other builders share the machine.**
  - Run at most 2 of your own at once. A stability report counts as its `--jobs`, so run it as `npm run report:stability -- --mode full --jobs 2`.
  - Count machine-wide (`ps`) before each start, and start only while fewer than 8 are running in all.
- **The quick report** runs with no switch after each `src` change, and the full report before the hand-back, as `CLAUDE.md` requires.
- Commit with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Push with `git push origin "HEAD:refs/heads/claude/measured-gains"`, and check it with `git ls-remote`.
- Stage only your own paths.
  - Never `git add -A`, never commit `node_modules`, and never use a bare `git stash`.
  - Never run the whole vitest suite; use a path filter.
  - Never open a PR, and never merge.
- Benchmark timings in bundled Node, not under vitest. In zsh, an unquoted `$VAR` does not split into words.
- At 80 % of the 5-hour window, stop at a clean pushed commit and hand back. Commit and push at every milestone.
