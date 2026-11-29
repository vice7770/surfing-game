# 3.6y brief: can a plan that works be chosen from what the surfer senses at the stick?

*From the Claude coordinator (Opus 5.5), surfer track, 2026-11-29.*

> **Status:** planned by the coordinator on Vicente's word, "Yes, plan it" (2026-11-29, about 18:55 UTC), after the
> 3.6x review (`claude/turn-search` `e0947722`, README §11). No other surfer round is running.
>
> Port 5183 serves B′ and C from `claude/less-stick` for his feel ride, and port 5177 serves 3.6i from
> `claude/turn-entry`. Do not touch those two worktrees, or `claude/turn-search`'s.

## The owner's question

**His words** (2026-11-29, about 11:40 UTC): "do you think its time to consider a new architeture as this keeps failing?"
3.6x then tested whether the body could make the turn at all.

**What 3.6x found** (README §3, §4, §11):
- **The body can make the turn.** On all 6 falling Compress cases, a planned movement on four of the balance's channels
  was found inside every bound. It lasts to the hold and turns further than standing tall: H 40.0–72.3° by tS 2.5,
  against 35.4–54.7°. The two commands are the ankle and the twist; the two asked channels are the lean and the twist.
- **One fixed plan per side is not enough.** On the 36 Big Compress turns:
  - balance falls go 19 → 10, against a line of 9;
  - the paired heading change has a median of −3.56°;
  - 2 rides that last today fall.
- **The plans had the wave's future.** The search rode each wave from the same start up to 400 times. The game's
  surfer gets one try.

**The coordinator's recommendation, which he accepted:** a test before any build. Can a plan that works be chosen from
what the surfer senses at the moment the stick is pushed? The three possible answers:
- **Yes:** a planner learned offline costs almost nothing in the game. It would be a library of plans and a rule that
  picks one from the surfer's senses. The next round builds it behind a switch, for his ride.
- **Not chosen:** some other wave's plan would have worked, but the senses do not pick it. The plans transfer, and a
  better chooser is needed.
- **No transfer:** no other wave's plan works. A planner must then plan inside the game. That needs a fast model of the
  board on the rail, which 3.6m and 3.6n could not fit.

**His bar** (standing rule 5): in Compress the surfer should not fall, 100 %, not "fewer". This round's lines are a
test's, not a ship rule. The pass rule for a new design that ships is his, and so is the #215 ruling (handoff, line 383).

## The coordinator's decisions (under rule 8)

### Q1, the start

- **The branch:** `claude/plan-library`, from `claude/turn-search` `e0947722` (3.6x's head). Its `src` carries 3.6x's
  probe-only hook (`plannedTurn.ts`, `PredictiveController.planned`, `AttachedRider.planTick`).
- **No change under `src/`.** The hook is enough. If you find you need a `src` change, stop and ask.
- **The probe files go in `docs/research/stability/plan-library/`.** Copy what you reuse from
  `docs/research/stability/turn-search/` (`search.ts`, `restore.ts`, the readers, the run scripts), change the copies
  there, and record what changed.

### Q2, the cases

- **The 36 Big Compress turns stood on today.** The source is 3.6j's off labels (Canyon Big seeds 1–3, his address
  with `&cueLater=on&plantFloor=6`, the bench's drive).
  - The coordinator's table is `results/coordinator-cases.md` and `.json`, from `coordinator-cases.py`. Confirm it
    with your own reader before the first search.
  - Today: 19 balance falls, 12 wave falls and 5 that last.
  - Each case's target and guard follow 3.6x's rule.
- **The order** of the table (seed, wave, then left before right) is the order for ties.

### Q3, Part 1: the library

- **One search per case, by 3.6x's rules,** with no rule changed:
  - CMA-ES, λ 16, σ₀ 0.3, 25 generations and 400 rides, generator seed 1;
  - 3.6x's score (§0.4) and its target and guard;
  - all four channels (16 values);
  - the complete restore (amendment 5).
- **The library plan** of a case is its search's best ride: the highest score, and the earlier ride on a tie.
  - For 3.6x's 8 cases, do not search again. Take the best plan of 3.6x's generator-seed-1 search; for s1 w5, that is
    the re-run's (amendment 5).
  - The 28 new cases sit on 16 waves. Run one process per wave, with both sides together, as 3.6x did.
- **What the library keeps:** a plan stays in the library only if it lasts on its own case, by its search ride. A
  plan that falls on its own wave is dropped. That rule reads only the plan's own case, never a test case.

### Q4, Part 1b, beside, for #215: the two commands alone

- **The question:** a planner that changes the lean and twist asked crosses #215. Can the two commands alone do the
  turn?
- **The cases:** 3.6x's 6 falling Compress cases.
- **The search:** one per case, as Q3, with only the ankle and twist command channels free (8 values). The asked lean
  and twist parts are held at 0.
- **The call:**
  - "Commands alone: possible in Compress" if a plan that lasts, meets its target and its guard, and replays fresh
    frame-identical, is found on at least 5 of 6;
  - otherwise "not shown with one search". One search cannot say "not found".
- **It decides nothing in Part 3,** and the #215 ruling stays his.

### Q5, Part 2: the transfer matrix

- **Every library plan rides every case.** That is up to 36 × 36 planned rides, plus each case's no-plan ride. A
  plan's values are toward the steer, so any plan can ride either side.
- **One process per wave.** Ride all the planned riders and both no-plan riders on the fresh sea from the wave's
  placement. You may split them into passes with the complete restore, if each pass's control is identical to the
  first's.
- **For each ride, record:**
  - its registered score;
  - whether it lasts;
  - the fall time and cause, by the report's rule;
  - H, V and the lowest reserve.
- **The diagonal is a fresh replay.** Each case's own plan must be frame-identical to its library search ride; for
  3.6x's 8 cases, against 3.6x's search rides.
- **Measure one wave's cost before you size the matrix.** If the matrix would take more than about 3 h at 6
  processes, cut it as follows and say so:
  - test the plans on the 19 balance-fall cases and the 5 lasting cases only;
  - keep every plan in the library as a candidate.

### Q6, Part 3: the read

Part 3 runs no new rides, except the confirmation and the test wave.

- **The senses at the stick.** For each case, record what the balance controller has on the stick's first control tick
  past the deadband, in today's no-plan ride. That is the same tick the plan latches.
  - It means the `sense` vector, the speed, depth, rail, tilt and face arguments of `PredictiveController.tick`, and
    the filter's estimate.
  - Record nothing the controller does not have, and nothing later than that tick.
  - Record them in Part 2's no-plan rides (the probe can read them; no `src` change).
- **The features.** Use every one of those numbers that varies across the 36 cases, each z-scored over the 36, with
  Euclidean distance.
  - Register the exact list in an amendment before any matrix number is read.
  - Exploratory sets may be reported beside, deciding nothing.
- **The chooser (primary): leave-one-wave-out nearest neighbour.**
  - For each case j, take the kept library plan of the nearest case i on another wave. Both sides of j's own wave are
    left out.
  - A tie goes to the earlier case in the table.
  - Its ride on j is the matrix's ride of plan i on case j.
- **The lines,** the same as 3.6x's Part 2, on the 36 turns, paired with today:
  1. **Falls:** balance falls ≤ 9 (today 19).
  2. **Turn:** the paired heading change by tS 2.5, over rides up at 2.5 in both, has a median ≥ 0.
  3. **No lost rides:** no ride that lasts today falls, by any cause.
- **Beside, deciding nothing:**
  - **The oracle.** For each j, the best-scoring ride on j among the kept plans of other waves. It is an upper bound on
    any chooser from this library. Give its three lines.
  - **Leave-one-seed-out.** The same chooser, picking only among the other seeds' cases.
  - **The wave falls,** today against the chooser's.
  - **The matrix's summary.** For each plan, on how many other waves' cases it lasts and meets its target and guard.
    For each case, how many other waves' plans do.
- **The decision (registered):**
  - **"Predictable":** the primary chooser passes all three lines.
  - **"Transfers, not chosen":** the chooser fails, but the oracle passes all three.
  - **"Does not transfer":** the oracle fails at least one line.
- **The confirmation.** Replay every ride the primary chooser picks fresh, one process per wave. Each must be
  frame-identical to its matrix ride.
- **The test wave** (beside). Pick by the same features, with the 36 cases as the library. Ride the chosen plan on the
  test wave's four Compress turns (catch and ride, left and right), paired with today.

### Q7, the controls

1. **The build:**
   - `git diff e0947722 -- src` is empty;
   - `npx tsc -b` is clean;
   - the gain lock passes 5 of 5, with its file unchanged;
   - `npx vitest run src/physics/plannedTurn` passes 5 of 5.
2. **The reports:**
   - at the start, the quick report (26 of 26 identical to `baseline-quick.json`) and the Canyon byte check at the
     reference;
   - before the hand-back, the full report (227 of 227 identical to `baseline-full.json`).
3. **The no-plan controls:** every process's first no-plan control is frame-identical to 3.6j's off rows, and every
   restored generation's control is identical to its first.
4. **The diagonal:** as Q5.
5. **The cost:** one search's and one matrix wave's cost, measured before each part is sized.

### Q8, predictions

Write yours before any number, as 3.6x did in §0.10, at low confidence.

### Q9, the order

1. Read the brief and the code.
2. Commit the pre-registration before the first search: the cases, the features' rule, the chooser, the lines and the
   decision.
3. Start the controls.
4. Run Part 1b first (6 cases, 4 processes), with Part 1's processes queued behind it.
5. Run Part 1, then Part 2.
6. Register the feature list in an amendment before the matrix is read.
7. Run Part 3, the confirmation and the test wave.
8. Run the full report, then write up and hand back.

## What is known (read these first)

- **3.6x's README** (`claude/turn-search` `e0947722`):
  - §0: the hook, the search, the score, and amendments 1–5. Amendment 5's complete restore matters most.
  - §1: the cost. The sea is about 100 ms a step while the wave breaks; the rider is 2.4 ms a rider-step.
  - §3 and §4: the results.
  - §11: the coordinator's review.
- **3.6x's brief** (`45c56825`).
- **`CLAUDE.md`:** the stability report's rules and the living docs.
- **The handoff's standing rules** (`docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md`):
  - rule 2: physics only;
  - rule 5: his bar;
  - line 383: #215.
- **`docs/research/new-rider/3.5/playing-agent-scope.md` §5.** It explains why a learned policy was ruled out in
  November: one process, a flat reward, and a stick inert below 4 m/s. Two things have changed since: the machine now
  runs 6 processes, and 3.6x's score works.

## The evidence to return

- **README sections** in 3.6x's style:
  - §0: the registration and amendments;
  - §1: the cost;
  - §2: the controls;
  - §3: Part 1, the library. Per case, today against its plan, and how many met the target, the guard and lasting.
  - §4: Part 1b;
  - §5: Part 2, the matrix's summary;
  - §6: Part 3. The features, the chooser's three lines, the oracle's, leave-one-seed-out, the decision, the
    confirmation and the test wave.
  - §7: For Vicente, in plain, short sentences;
  - §8: findings for the coordinator;
  - §9: predictions against results;
  - §10: the edits How the Surfer Moves needs;
  - §11: what is not done;
  - §12: where everything is.
- **Every physical result** carries its input, sample, time and reference frame.
- **Raw rows** go in `<scratch>/36y/`, where `<scratch>` is
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`.

## Logistics

- **Processes:** at most 6 game processes of this round at once (`node --max-old-space-size=` with `/36y/` in the
  command). Start a new one only while fewer than 8 run machine-wide, because he may ride on port 5183.
- **The worktree:** `.claude/worktrees/plan-library`. Its `node_modules` is a symlink to the main checkout's.
- **Usage:**
  - At 80 % of the 5-hour window, stop. Commit mergeable work with notes and hand back.
  - At 80 % of the weekly window, finish the current part and hand back.
- **The network:** 3.6x lost DNS twice. Retry pushes, and never lose rows.
- **Commits:**
  - Each ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/plan-library"` and verify with `git ls-remote`.
  - Stage only your paths. Never `git add -A`, never commit `node_modules`, never a bare `git stash`.
- **Effort: high.** The machinery exists; the new parts are a matrix mode, a record of the senses and a reader.
- **If Part 1 would take more than about 6 h, stop and ask.**
