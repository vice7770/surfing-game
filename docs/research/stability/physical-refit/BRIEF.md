# 3.6n brief: the physical refit

*From the Claude coordinator (Opus 5.5), surfer track, 2026-11-28.*

> **Status:** planned by the coordinator under Vicente's standing word (handoff rule 8). It runs in parallel with 3.6m, on his word: "the usage is also not being maxed i would say you can plan paralell options to this and test them all" (about 19:50 UTC). Model-only: no game code changes.

## The owner's question

**His words:**
- 2026-11-25: "The turn is too slow in Compress and Crouch".
- 2026-11-27: "This system is not correctly implemented".
- 2026-11-27: "I dont want a nudge in the middle of the turning".
- 2026-11-28: "plan yourself and continue with this tests into you are hapy with the solution", and run parallel options.

**Why this round.**
- 3.6m builds the balance on 3.6e's frozen fits of the board's measured response.
  - Those fits predict the board better than today's picture.
  - But their numbers are not physical. Some inertias run to 0; the water's scales reach ×10–36, and ±10⁶ in one fit not chosen.
  - So a design on them may be fragile.
- This round fits a picture whose numbers stay physical, and tests it once on fresh nudges.
- Then, on the models only, it checks a design on that picture by 3.6m's gate.
- It is the fallback Vicente approved in 3.6m's planning: "a physical refit: all five seeds, its numbers kept physical, tested on fresh seeds". It runs now, beside 3.6m.

## The coordinator's decisions (under rule 8)

- **Q1, the data.**
  - **The fitting set** is all five seeds of open twins on `none|compress|crouch:straight`:
    - 3.6d's Big seeds 1–3: `<scratch>/36d/twins/`, archived as `docs/research/stability/response/runs/twins.tar.gz`;
    - 3.6e's Big seeds 4–5: `<scratch>/36e/heldout/`, archived as `docs/research/stability/board-fit/runs/heldout.tar.gz`.
  - **The held-out set** is fresh Big seeds 6 and 7.
    - Run them with 3.6d's probe exactly as 3.6e §0.5 ran seeds 4–5: PERIODS 12, HOLD 5, his address, knobs off, `TWINS` the same three scripts, one process per seed.
    - Do not open them until the fits, the scales σ and every reader that touches them are committed. Then read them once, and report when each file was first opened.
- **Q2, the pictures.** Each is fitted per stance and speed bin, on 3.6e's bins unless a re-cut on five seeds is pre-registered.
  - **R1, bounded:**
    - 3.6e's set (c) structure;
    - the body and the inertias held at their physical values: `J` at 3.4a's, and `Ix`, `Iz`, `lower` and `upper` at the table's;
    - `kt` and `ct` within [0.5, 2];
    - the water's 12 scales within [0.25, 4] of the table, keeping the table's sign.
  - **R2, bounded with measured signs:** as R1, except that a water term may take the other sign wherever 3.6e's term table (§1) measured the other sign at that speed. Pre-register which terms.
  - **R3, heave and pitch:** R1 on the 14-state plant, with the board's heave and pitch states as `plantAt`'s heave options carry them (3.2p's `heaveSense`). 3.6e §8 suggested this.
  - Pre-register a smaller set if one of them cannot be built, and say why.
- **Q3, the bar.** It is 3.6e's registered bar, on the fresh seeds 6–7, and Compress decides:
  - the median error ratio to the shipped picture is at most 0.5;
  - it is better on at least 75 % of the sets.

  The tuck and standing tall are reported. 3.6e's two frozen fits are scored on the same fresh seeds beside them, to show whether their 0.41–0.55 holds on new waves.
- **Q4, the design check, model-only.**
  - Which pictures: every picture that passes the bar. If none passes, take the best one and label it so.
  - Design on it with his weights unchanged, in both of 3.6m's arms: `loop` (the estimate, the prediction and the gains) and `full` (the aim too).
  - Run 3.6m's five gate checks on it (3.6m's `BRIEF.md`, "The gate"), in every stance at 6, 7, 8 and 9.5 m/s.
  - Reuse 3.6m's gate code read-only once it is pushed (`git show origin/claude/measured-picture:<path>`). Otherwise follow 3.6m's brief with your own copy.
  - Report each design's conditioning and its gains beside today's.
- **Q5, no game change.** This round changes no `src` file. A passing picture could become a third arm of 3.6m's switch in a later round; that is the coordinator's call.

## What is known (read these first)

- **3.6e's README** (`docs/research/stability/board-fit/README.md`, §0–§8), especially:
  - the held-out ratios: Compress 0.514 for the registered fit and 0.540 for the speed-following fit; the tuck 0.545 and 0.443; standing tall 0.411 and 0.474;
  - the bin's own mean response: 0.483, 0.401 and 0.404;
  - one plant per kick leaves a relative residual of 0.15–0.36, against 0.34–0.65 for one plant per bin. Most of the misfit is the plant changing from one kick to the next;
  - the closures with today's design ring at the game's frequency;
  - §8: per-kick fits with the term-level structure imposed, and the 14-state plant.
- **3.6g's review** (consult log `215caf8a`):
  - the twins cannot separate `J` from the water, so hold the body at a measured value rather than fit it;
  - 3.6e's term table cannot identify the rider's mechanics, and its roll side is untested. Treat its signs as hints, not measurements.
- **3.6f:** the lever is the game's own geometry, and the game's coupled solve conserves the rider's momentum.
- **The code:**
  - `board-fit/fitLib.ts` (`buildPlant`, `NESTED`, `isLog`, `openResp`, `predErr`, the bins and the bootstrap);
  - `board-fit/fit.ts`, `knownfit.ts` and `knownltv.ts` (the known-plant controls), and `heldout.ts`;
  - `response/response-probe.ts` and `run.py`.
- **The known-plant control is mandatory:** a synthetic plant with known multipliers must be recovered before any game fit counts (3.6e §2).

## The evidence to return

- **The commits,** with their order and times: the pre-registration, the amendments, the time the held-out files were first opened, and the results.
- **The fits:** per picture, stance and bin, the multipliers with their set-block bootstrap, which bounds bind, and the in-sample errors.
- **The held-out table:** per picture and stance, the median ratio, its interval, and the sets better; the frozen fits on seeds 6–7 beside them.
- **The design check:** the gate's table per picture, arm, stance and speed, check by check, with each design's conditioning and gains.
- **A README** in this folder with the findings, the predictions against the result, and "For Vicente" in plain words.
- **The living doc's edits** for How the Surfer Moves, listed in the hand-back. Do not edit it.
- Give every physical result with its input, sample, time and reference frame.

## Logistics

- Work only in `.claude/worktrees/physical-refit`, on `claude/physical-refit` (from `claude/lean-speed` `7c1f4198`). Its `node_modules` is a symlink to the main checkout's; never commit it.
- `<scratch>` is `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`. Put raw runs in `<scratch>/36n/`.
- **Game processes: other builders share the machine.**
  - Run at most 2 of your own at once.
  - Count machine-wide (`ps`) before each start, and start only while fewer than 8 are running in all.
  - Wait when the machine is full.
- Commit with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Push with `git push origin "HEAD:refs/heads/claude/physical-refit"`, and check it with `git ls-remote`.
- Stage only your own paths.
  - Never `git add -A`, never commit `node_modules`, and never use a bare `git stash`.
  - Never run the whole vitest suite; use a path filter.
  - Never open a PR, and never merge.
- Benchmark timings in bundled Node (`npx rolldown`), not under vitest. In zsh, an unquoted `$VAR` does not split into words.
- At 80 % of the 5-hour window, stop at a clean pushed commit and hand back. Commit and push at every milestone.
