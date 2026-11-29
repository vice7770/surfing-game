# 3.6s brief: the slip the board makes

*From the Claude coordinator (Opus 5.5), surfer track, 2026-11-29.*

> **Status:** planned by the coordinator under Vicente's standing word (handoff rule 8: "plan yourself and continue with this tests into you are hapy with the solution"). It runs in parallel with 3.6r.

## The owner's question

**His words:**
- "The turn is too slow in Compress and Crouch".
- "This system is not correctly implemented".
- "I dont want a nudge in the middle of the turning".

**Why this round.**
- **The aim asks for slip the board does not make.**
  - 3.6q measured the game's board in the steer: Big seeds 1–3, tS 1.25–2.0, base rides, model signs. Its slip is about 0.5–0.7° (β ≈ +0.009 to +0.012 rad), with the sign of today's aim (`claude/rail-picture` README §3).
  - Today's aim (`steadyTurn`) asks for 3–12° at the same speeds (3.6n's and 3.6q's check-5 tables).
  - So the balance aims for 5–20 times the slip the board makes.
- **The balance never senses slip** (3.6j). Its estimate of the slip is the picture's.
  - It holds that estimate to the aim with a tight cost: `stateScale` for β is 0.02 rad, about 1.15°.
  - It feeds the steady turn's slip forward into the commands.
- **3.6j found a slip term feeds the yaw swing.**
  - In its `aim` arm, the feed-forward built from the estimated slip pushed the ankle −0.8 to −2.7 rad per rad of slip.
  - With that term at nothing (the diagnostic `aimNoslip`), the bench's balance falls went from 47 to 18 and his way's from 19 to 5.
  - But the turn went too: that arm also dropped the yaw-rate aim, and the turn as it ships comes from that aim.
- **Never tried:** today's aim with its yaw rate kept, and only its slip made consistent with the board.
- **This error is measured on the game, not on a picture,** so this round tests directly in the game. A light check on the models comes first.

## The coordinator's decisions (under rule 8)

- **Q1, the start:** `claude/lean-speed` `7c1f4198`, the surfer track's latest game with every earlier switch off. The branch is `claude/slip-aim`, in the worktree `.claude/worktrees/slip-aim`.
- **Q2, the arms,** behind `?slipAim=<arm>`. Each keeps today's picture, its yaw-rate aim, the lean asked, the 0.1 s delay, the muscles and every bound.
  - **`loose`:** the slip's cost relaxed ten times (`stateScale[β]` from 0.02 to 0.2 rad). The balance stops holding an unsensed, mis-estimated slip tightly. Nothing else changes.
  - **`game`:** the aim's slip scaled to the board's measured slip, × 0.1, which is about 3.6q's ratio of the game's slip to the aim's.
    - The feed-forward is recomputed from a steady turn with that slip held.
    - Solve it as `steadyTurn` does, by least squares, with β fixed, and say which rows give.
  - **`both`:** `game` and `loose` together.

  Pre-register the exact construction of each before any game run, including how the gains are rebuilt for `loose` (`scheduledDesign` with the changed weights).
- **Q3, the check on the models first** (it screens; it decides only whether an arm goes to the game).
  - **The pictures:** today's picture; 3.6n's R1 at rail 0; and 3.6q's rail picture Q in Compress on the rail, read-only from `origin/claude/rail-picture`.
  - **The points:** 6, 7, 8 and 9.5 m/s, at rail 0 and the 12° cap.
  - **An arm goes to the game if:**
    - its closed loop with the delay is stable on today's picture and on R1 at rail 0;
    - and with the bench's ask, using 3.6l's harness on today's picture, it does not run away: the lean settles, within the limits.
  - **Reported:** the damping on each picture, the lean at +0.5 s, the first wrong-way swing, and the heading at +1.0 s.
- **Q4, the game,** behind `?slipAim=<arm>`.
  - **The switch** is read through `devParam` as 3.6j's `turnFirstSwitch` is, and added to `RIDER_KEYS` in `scripts/stability-ride.ts`. It is off by default and pinned off online.
  - **With the switch off,** the byte check is identical, the quick and full reports are identical, `tsc` is clean, and the gain lock passes with its file untouched.
  - **Pre-register** the lines, the readers and your predictions before any game run.
  - **Screen** with 3.6j's and 3.6p's sets and readers: Big seeds 1–3, the bench's 80, `hisway`, `release0`, the straight deep rides, Snap and tall, plus the test wave's 8.
- **Q5, the pass lines** (with the switch off as the control).
  1. **Regressions:** at most 1 by the standing rule, each explained.
  2. **Falls no worse anywhere:**
     - at most 47 of the bench's 80;
     - at most 22 of 36 for `release0:left|right`;
     - at most 2 of 36 straight deep rides.

     Count `hisway` once: it is frame-identical to `compress` on Big (3.6p).
  3. **No slower turn, and no nudge:** 3.6j's lines 3 and 4 (`line4.py`), in each stance.
  4. **Better somewhere that he feels.** At least one of:
     - balance falls during the steer at least a quarter fewer, pooled over the bench and `release0`;
     - the swing dies out at least twice as fast: the closed twins on straight rides in Compress and Crouch, Prony on Ω, 3.6m's reader.
  5. **His ride:**
     - a passing arm on port 5181;
     - if none passes, the closest arm meeting lines 1–3, labelled as not passing;
     - otherwise nothing.

     The coordinator serves it after review.

  **Reported:** the falls after the steer; the held turn; the release offsets; the ankle and twist at their limits; the board's slip in the steer under each arm, against off's.

## What is known (read these first)

- **3.6q's README** (`git show origin/claude/rail-picture:docs/research/stability/rail-picture/README.md`): §3 the game's slip, and §13 the coordinator's review.
- **3.6j's README** (`git show 7e4e149d:docs/research/stability/turn-first/README.md`): §1–§2, the slip term and `aimNoslip`, and §0.3 item 3.
- **The code:** `predictiveBalance.ts`:
  - `steadyTurn()` (:1573), the aim;
  - `PredictiveController.tick()` (:1910), where `u = u_ref − bias − K(x̂ − x_ref)`;
  - `design()` (:1235), and `DEFAULT_WEIGHTS` (:1022), with β's scale at 0.02 rad.
- **The stability system:** `docs/research/stability/README.md`, and `npm run report:stability`.

## The evidence to return

- **The commits,** with their order and times.
- **The model check's table** per arm.
- **If an arm goes to the game:**
  - the switch-off identity;
  - the screening tables per line;
  - the full reports for any arm meeting lines 1–3, each regression explained;
  - which line each arm meets;
  - the slip in the steer under each arm.
- **A README** in this folder, with "For Vicente" in plain words, and the edits How the Surfer Moves needs, listed (do not edit it).
- Give every physical result with its input, sample, time and reference frame.

## Logistics

- Work only in `.claude/worktrees/slip-aim`, on `claude/slip-aim`. Its `node_modules` is a symlink to the main checkout's; never commit it.
- `<scratch>` is `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`. Put raw runs in `<scratch>/36s/`. 3.6j's, 3.6p's and 3.6q's rows there are read-only.
- **Game processes:** other builders share the machine.
  - Run at most 4 of your own at once. A stability report counts as its `--jobs`.
  - Count machine-wide (`ps`) before each start, and start only while fewer than 8 run in all.
- **The quick report** runs with no switch after each `src` change, and the full report before the hand-back.
- Commit with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Push with `git push origin "HEAD:refs/heads/claude/slip-aim"`, and check it with `git ls-remote`.
- Stage only your own paths.
  - Never `git add -A`, never commit `node_modules`, and never use a bare `git stash`.
  - Never run the whole vitest suite; use a path filter.
  - Never open a PR, and never merge.
- Benchmark timings in bundled Node, not under vitest. In zsh, an unquoted `$VAR` does not split into words.
- **Usage:** at 80 % of the 5-hour window, stop at a clean pushed commit and hand back. Commit and push at every milestone.
