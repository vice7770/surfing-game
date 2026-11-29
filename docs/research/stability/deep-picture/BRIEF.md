# 3.6t brief: the validated picture in the deep stances, in the game

*From the Claude coordinator (Opus 5.5), surfer track, 2026-11-29.*

> **Status:** planned by the coordinator under Vicente's standing word (handoff rule 8). It runs in parallel with 3.6s.

## The owner's question

**His words:**
- "The turn is too slow in Compress and Crouch".
- "This system is not correctly implemented".
- "I dont want a nudge in the middle of the turning".

**Why this round.**
- 3.6r's `picture` arm (`claude/robust-balance` `67ec545a`, reviewed at `f1f535d8`, README §11) designs the balance on a validated picture:
  - 3.6n's physical refit R1 riding straight, the picture that predicts straight nudges best (0.45 of today's error on fresh waves);
  - fading to today's picture by the 12° cap, the picture that predicts turn nudges best (3.6m).
- **In Compress and Crouch it is the first design to pass checks 1–4 at every point.** On the models:
  - damped 0.655–0.702 on R1 at rail 0, against today's −0.03 to +0.25;
  - damped 0.40–0.46 on today's picture at the cap;
  - stable on today's picture at rail 0.
- **On today's picture at the schedule's rail, with the bench's full stick,** it turns 1–11° further by +1.5 s, and its first wrong-way swing is at most 0.87° further. It damps 3.6d's measured board: +0.25 and +0.23, against today's −0.05 and −0.01.
- **It fails only check 5 at 9.5 m/s:** the aim's feet torque is 1.06 and 1.00 of the bound. Today's own aim is at 1.06 in Compress there.
- **Standing tall fails** on the feet's bound, so it stays today's.
- **The coordinator's call:** test it in the game, in the deep stances only.

## The coordinator's decisions (under rule 8)

- **Q1, the start:** `claude/robust-balance` `f1f535d8`, which carries:
  - `src`'s `DesignWeights.picture` scaffolding (3.6m);
  - R1's fits (`physical-refit/results/fit/`);
  - 3.6r's `picture` factory and gate tools (`robust-balance/tools/`).

  The branch is `claude/deep-picture`.
- **Q2, what is built,** behind `?deepPicture=on`.
  - **The 0.30 m and 0.45 m depth knots** take the validated picture: `plantAt` with R1's multipliers at rail 0, fading to today's by the cap, exactly as 3.6r registered it (README §0).
    - Linear in value for the water's scales, log for the rest.
    - The 10° knot keeps its sixth of R1's departure.
    - Every speed and every rail.
  - **The design, the filter, the prediction and the aim** come from that picture, with his weights unchanged.
  - **The 0 m and 0.195 m knots stay today's,** so standing tall is unchanged. The blend between 0.195 m and 0.30 m mixes the two.
  - **R1's set for Compress and the tuck** is copied into `src` (beside 3.6m's `measuredPicture.ts`), with a test that it equals the JSON.
  - **The switch** is read through `devParam` as 3.6j's `turnFirstSwitch` is, and added to `RIDER_KEYS` in `scripts/stability-ride.ts`. It is off by default and pinned off online.
- **Q3, the controls, before any game run:**
  - the switch-off identity: 408 of 408 knots equal `scheduledDesign` with his weights;
  - the deep knots equal 3.6r's `picture` factory, max |Δ| 0;
  - 3.6r's gate rows at the 8 deep points reproduce;
  - the byte check, the quick report and `tsc`;
  - the gain lock passes with its file untouched.
- **Q4, the game.**
  - **Pre-register** the lines, the readers and your predictions before any game run.
  - **Screen** with 3.6j's and 3.6p's sets and readers:
    - Big seeds 1–3: the bench's 80, `hisway`, `release0`, the straight deep rides, Snap and tall;
    - the test wave's 8;
    - the extra set: `:long`, `:rev` and `release0.2|0.4|0.6`.
  - **The swing** (line 4): 3.6d's probe with the switch on, `TWINS=compress:straight,crouch:straight`, Big seeds 1–3, the closed twins, read as 3.6m's reader reads them (Prony on Ω). Off is 3.6d's own rows (`response/runs/twins.tar.gz`).
- **Q5, the pass lines** (with the switch off as the control):
  1. **Regressions:** at most 1 by the standing rule, each explained. Tall and Snap rides count.
  2. **Falls no worse:**
     - at most 47 of the bench's 80;
     - at most 22 of 36 for `release0:left|right`;
     - at most 2 of 36 straight deep rides.

     Count his way once: it is frame-identical to `compress` on Big. Report the falls during and after the steer apart.
  3. **No slower turn, and no nudge:** 3.6j's lines 3 and 4 (`line4.py`), in Compress and Crouch. Standing tall is reported as the control.
  4. **The swing dies out sooner:** the closed twins on straight rides in Compress and Crouch are damped at least twice as much as off.
  5. **His ride:**
     - a passing arm on port 5179;
     - if it does not pass but meets lines 1–3, it is served labelled as not passing;
     - otherwise nothing.

     The coordinator serves it after review.

  **Full reports:** run `npm run report:stability` with the switch on if lines 2–4 hold in the screening, or 1–3 for the closest; and once with no switch.

  **Reported:**
  - the falls after the steer;
  - the held turn;
  - the release offsets;
  - the board's slip in the steer;
  - the ankle and twist at their limits;
  - the feet's torque over the bound.

## What is known (read these first)

- **3.6r's README**, §0–§11, including the coordinator's review in §11, and its `results/gate-picture.md`.
- **3.6n's README** (`physical-refit/README.md`) §10 and its correction, and 3.6m's (`measured-picture/README.md`) §11.
- **3.6q's README** §3 (the game's slip) and §13: `git show origin/claude/rail-picture:docs/research/stability/rail-picture/README.md`.
- **3.6p's README** §9, on the falls after the steer: `git show origin/claude/after-steer:docs/research/stability/after-steer/README.md`.

## The evidence to return

- **The commits,** with their order and times.
- **The controls.**
- **The screening tables per line,** with the swing's damping.
- **The full reports,** each regression explained.
- **Which line the arm meets,** and whether the brief's rule serves it.
- **A README** in this folder, with "For Vicente" in plain words, and the edits How the Surfer Moves needs, listed (do not edit it).
- Give every physical result with its input, sample, time and reference frame.

## Logistics

- Work only in `.claude/worktrees/deep-picture`, on `claude/deep-picture`. Its `node_modules` is a symlink to the main checkout's; never commit it.
- `<scratch>` is `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`.
  - Put raw runs in `<scratch>/36t/`.
  - Other rounds' rows there are read-only.
- **Game processes:** other builders share the machine.
  - Run at most 4 of your own at once. A stability report counts as its `--jobs`.
  - Count machine-wide (`ps`) before each start, and start only while fewer than 8 run in all.
- **The quick report** runs with no switch after each `src` change, and the full report before the hand-back.
- Commit with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Push with `git push origin "HEAD:refs/heads/claude/deep-picture"`, and check it with `git ls-remote`.
- Stage only your own paths.
  - Never `git add -A`, never commit `node_modules`, and never use a bare `git stash`.
  - Never run the whole vitest suite; use a path filter.
  - Never open a PR, and never merge.
- Benchmark timings in bundled Node, not under vitest. In zsh, an unquoted `$VAR` does not split into words.
- **Usage:** at 80 % of the 5-hour window, stop at a clean pushed commit and hand back. Commit and push at every milestone.
