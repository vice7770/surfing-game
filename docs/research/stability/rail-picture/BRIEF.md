# 3.6q brief: the board measured on the rail

*From the Claude coordinator (Opus 5.5), surfer track, 2026-11-28.*

> **Status:** planned by the coordinator under Vicente's standing word (handoff rule 8: "plan yourself and continue with this tests into you are hapy with the solution"). It follows 3.6m and 3.6n. Model-first: no game build in this round.

## The owner's question

**His words:**
- "The turn is too slow in Compress and Crouch".
- "This system is not correctly implemented".
- "I dont want a nudge in the middle of the turning".

**Why this round.**
- **The balance designs and predicts with a picture of the board.** Two fits of that picture now beat today's riding straight:
  - 3.6e's, which is not physical;
  - 3.6n's R1, which is bounded and physical, and leaves 0.45 of today's error on fresh waves.
- **Both fail on the rail.** On 3.6m's nudges during the bots' turns, they are worse than today's picture in 21 and 20 of 22 readable sets at 11–12° of rail. Both carry their rail-0 multipliers to every rail.
- **So every design on them is fragile exactly where he turns:**
  - each design is unstable on the other's picture at the 12° cap;
  - neither passes 3.6m's gate.
- This round measures the board's response on the rail and refits R1's bounded structure there. Then it checks a design on that picture with the gate amended below. It builds nothing in the game.

## The coordinator's decisions (under rule 8)

- **Q1, the start:** `claude/measured-picture` `f9664840`, which carries:
  - `src`'s unread `DesignWeights.picture` table, `measuredPlantAt` and the identity test;
  - 3.6m's tools: the gate, and the turn-nudge reader `tools/nudges.ts`;
  - 3.6n's folder, checked out from `claude/physical-refit` `9cacc2df`: R1's fits, `refitLib.ts`, the known-plant control and the held-out reader.
- **Q2, readable nudges on the rail (Part 1).** Only 28 of 610 of 3.6m's open turn sets were readable; 68 % met a clamp.
  - **The masks that fired most:** 1 (the rest at the room), 2 (past the hip's share) and 32. See 3.6m's `results/nudges-turns.md`, "Which of 3.6d's checks the open sets miss".
  - **Where the clamps come from:** an open twin replays the base ride's commands after the kick. A base sitting at a clamp makes the twin unreadable at any kick size, while a twin that drifts far from its base meets clamps the base never met.
  - **Pilot first**, on Big seed 1 only. Pre-register the levers, and read only the counts of readable sets:
    - smaller kicks: `DELTA_A`, `DELTA_T` at ¼ and ½ of 3.6d's 0.005 rad and 1 N·m;
    - a shorter read window, `W` = 20 and 30 ticks against 60, with the mask read on that window only. The 2.5 Hz swing's period is 24 ticks;
    - the held turn (`<stance>:long`, a steer of +1 for 2 s from tS 1.0). Add it to `response-probe.ts`'s script parser, as 3.6j's `first-probe.ts` has it, read-only, so the kicks at tS 1.5, 2.0 and 2.5 land inside a steadier rail;
    - which clamp bit each unreadable set meets, and whether the base sits at it at the kick tick.
  - **The rule:** take the cheapest pilot setting that makes at least 40 % of the rail sets (rail at the kick ≥ 8°) readable, with 3.6d's linearity checks on its window.
    - If no setting reaches 20 %, stop and report. Open twins cannot read the rail, and the coordinator plans another method.
- **Q3, the runs.**
  - **Fitting:** Big seeds 1–3, scripts `none|compress|crouch:left|right` and `none|compress|crouch:long`, with the pilot's setting.
  - **Held-out:** fresh Big seeds 8–9, the same scripts. Do not open them until the fits, σ and every reader are committed; then read them once.
  - **Also read** the game's slip in the steer, `beta` on the base rides' tick rows in model signs, at tS 1.25–2.0 per stance. Check 5 needs it.
- **Q4, the picture (Part 2).**
  - **The structure:** R1's bounds:
    - inertias held;
    - `kt` and `ct` within [0.5, 2];
    - the water's 12 scales within [0.25, 4] of the table, keeping its sign.
  - **What changes:** each water scale may change with the rail, log-linearly from its rail-0 value to a value at 12°, clamped to the same box.
    - The rail-0 values are R1's frozen ones.
    - Only the values at 12° are fitted, on the rail sets.
  - **Pre-register** whether the inertias may also change with the rail, and how a rail beyond 12° is treated. The game's rail passes 20° in the steer, and the design's schedule is capped at 12°.
  - **The known-plant control is mandatory** before any game fit counts, as 3.6e §2 and 3.6n's `known.ts`.
- **Q5, the bar** (the held-out rail sets, Compress decides; the tuck and standing tall reported):
  - **On the rail,** the median ratio to today's picture is at most 0.7, and the new picture is better on at least 75 % of the sets;
  - **off the rail,** R1's 0.451 / 0.386 / 0.452 on seeds 6–7 still holds. It must, since the rail-0 values are R1's.
- **Q6, the design check (Part 3, model-only),** with 3.6m's gate amended as follows:
  - **Check 2:** the design settles on the rail-fitted picture and on R1 at rail 0. Today's picture is reported, not required.
    - **Why:** check 2 cut both ways in 3.6n, since today's design was unstable on R1 at 12° too.
    - Today's picture is beaten at rail 0 by R1, and, if Q5 passes, on the rail as well.
  - **Check 3** (no slower lean, no more wrong-way swing in the first 0.5 s) is unchanged. Also report the heading at +1.0 s and +1.5 s, for Codex's open question on that line.
  - **Check 5:** the aim's slip must have the sign of the game's slip in the steer (Q3), not today's aim's, and be no larger than the game's.
  - **Checks 1 and 4** are unchanged. Run both arms (`loop` and `full`), in every stance at 6, 7, 8 and 9.5 m/s, at rail 0 and at the schedule's rail.
  - **If an arm passes,** commit and push the gate's table. The game build is a separate round, on the coordinator's call.

## What is known (read these first)

- **3.6m's README** (`docs/research/stability/measured-picture/README.md`): §0–§11, including the coordinator's review in §11.
- **3.6n's README** (`docs/research/stability/physical-refit/README.md`): §0–§10, including the coordinator's review and its correction.
- **3.6e's README** (`board-fit/README.md`) §0–§8, and 3.6d's (`response/README.md`): the probe, the twins, the masks and the linearity checks.
- **Codex's 2026-11-27 view of B:** check the response with load and rail near the turn's entry, apex and release before relying on it in a turn.

## The evidence to return

- **The commits,** with their order and times, and when the held-out files were first opened.
- **The pilot:** readable fraction per lever and stance, the clamp bits, the base at the clamp, and the chosen setting.
- **The game's slip in the steer,** per stance.
- **The known-plant control**, then the fits: per stance, bin and rail, the multipliers with their bootstrap and the bounds that bind.
- **The held-out table:**
  - per stance and kick time, on and off the rail;
  - R1 and today's picture beside it;
  - the bar's verdict.
- **The amended gate's table** per arm, stance, speed and rail, with each design's conditioning.
- **A README** in this folder, with "For Vicente" in plain words, and the edits How the Surfer Moves needs, listed (do not edit it).
- Give every physical result with its input, sample, time and reference frame.

## Logistics

- Work only in `.claude/worktrees/rail-picture`, on `claude/rail-picture`. Its `node_modules` is a symlink to the main checkout's; never commit it.
- `<scratch>` is `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`.
  - Put raw runs in `<scratch>/36q/`.
  - 3.6m's runs in `<scratch>/36m/nudge/` and 3.6n's in `<scratch>/36n/` are read-only.
- **Game processes: other builders share the machine.**
  - Run at most 4 of your own at once.
  - Count machine-wide (`ps`) before each start, and start only while fewer than 8 game processes run in all.
- **No `src` change is planned.** If the probe needs one, keep it under `docs/research/` or behind a knob read by no address. Run the quick report after any `src` change, as `CLAUDE.md` requires.
- Commit with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Push with `git push origin "HEAD:refs/heads/claude/rail-picture"`, and check it with `git ls-remote`.
- Stage only your own paths.
  - Never `git add -A`, never commit `node_modules`, and never use a bare `git stash`.
  - Never run the whole vitest suite; use a path filter.
  - Never open a PR, and never merge.
- Benchmark timings in bundled Node, not under vitest. In zsh, an unquoted `$VAR` does not split into words.
- **Usage:** at 80 % of the 5-hour window, stop at a clean pushed commit and hand back. The window resets at 23:50 UTC, and the coordinator resumes the round after the reset. Commit and push at every milestone.
