# 3.6r brief: a balance robust to its picture

*From the Claude coordinator (Opus 5.5), surfer track, 2026-11-28.*

> **Status:** planned by the coordinator under Vicente's standing word (handoff rule 8: "plan yourself and continue with this tests into you are hapy with the solution"), after the four parallel rounds 3.6m–3.6p. It started at about 00:10 UTC on 2026-11-29, after the 5-hour window reset. 3.6q (the board measured on the rail) runs beside it. Check 3 was amended before the start (below).

## The owner's question

**His words:**
- "The turn is too slow in Compress and Crouch".
- "This system is not correctly implemented".
- "I dont want a nudge in the middle of the turning".

**Why this round.**

Four rounds share one thread: the balance loop's own swing, and the picture its filter and predictor run on.
- **3.6m and 3.6n.**
  - Fitted pictures beat today's riding straight. 3.6n's physical R1 leaves 0.45 of today's error on fresh waves, and with today's balance it gives the game's light straight ringing.
  - On the rail, both fits are worse than today's picture (3.6m's turn nudges).
  - Every design on them is fragile on the other picture. None passes.
- **3.6o, note 0.5:**
  - the fitted plant can be stabilised by state feedback, but not through today's filter and predictor;
  - the balance's estimate and prediction fail, not its gains.
- **3.6p.** The falls after the steer are the swing finishing later: the body is already headed in when the stick centres.

So this round looks for a balance that stays well damped on both pictures we trust, each in its own regime, instead of one tuned to a single picture:
- **R1 at rail 0**, for riding straight (3.6n);
- **today's picture on the rail**, for turning: it beats both fits on 3.6m's turn nudges.

## The coordinator's decisions (under rule 8)

- **Q1, the start:** `claude/rail-picture` `d27d00e1`. That is `claude/measured-picture` `f9664840` plus 3.6n's folder, and it carries:
  - `src`'s unread `DesignWeights.picture` table and `measuredPlantAt`;
  - 3.6m's gate tools;
  - 3.6n's R1 fits;
  - 3.6l's harness (`lean-speed/tools/`).

  The branch is `claude/robust-balance`. Do not touch `claude/rail-picture`, where 3.6q works.
- **Q2, two arms.**
  - **`filter`.** Today's picture stays for the design, the estimate and the prediction.
    - **What changes:** the Kalman filter's noise, `DesignWeights.processNoise` (5 entries), `senseNoise` (7) and `bias` (2), chosen so the loop is robust across the trusted pictures.
    - **Also allowed, if the noise alone cannot pass:** the weights `stateScale` and ρ, labelled as such.
    - This is the loop-transfer-recovery lever: a filter that leans on the senses rather than on a wrong picture. No earlier round tried it on the new rider; the consult log and the code notes show none.
    - **The search:**
      - over log-multipliers within ×[1/8, 8];
      - pre-register the method;
      - include today's values as the control.
  - **`picture`.** A validated picture, using 3.6m's `DesignWeights.picture` scaffolding:
    - R1's multipliers at rail 0, fading to today's (every multiplier 1) at the schedule's 12° cap;
    - linear in value for the water's scales, and in log for the rest, as 3.6e's `isLog` sets them;
    - the design, the filter, the prediction and the aim all on that picture, with his weights.
    - At the cap it is today's picture, so the aim in a turn stays today's.
- **Q3, the gate.** An arm passes when all of these hold in every stance (tall 0 m, Compress 0.30 m, Crouch 0.45 m) at 6, 7, 8 and 9.5 m/s:
  1. **Damped where each picture is trusted:**
     - on R1 at rail 0, the least-damped closed-loop mode with the 0.1 s line has damping of at least 0.2 (today's design: 0.07–0.25);
     - on today's picture at the 12° cap, at least 0.3 (today's: 0.48–0.57).
  2. **Stable on today's picture at rail 0** (damping above 0).
  3. **No slower turn, and a bounded first swing** (amended by the coordinator before the start; see below). This is judged on today's picture at the schedule's rail with the bench's ask (3.6l's harness), against today's design:
     - the lean at +0.5 s is at least as large;
     - the heading toward the steer at +1.0 s is at least as large;
     - the least heading in the first 0.5 s, the wrong-way swing, is at most 2° beyond today's.

     Report the most negative yaw rate in the first 0.5 s and the heading at +1.5 s beside them.

     **Why it was amended:**
     - 3.6l, 3.6m and 3.6n each found that a faster lean turns the board further the wrong way first: in 3.6m, 15 of 15 cases that leaned at least as fast. 3.6q's rail-fitted design failed the old check at all 12 points while passing checks 1 and 2 everywhere.
     - The board must swing out to lean in faster, so the old "no more wrong-way swing" forbade any faster turn.
     - The game already swings 1.7–4.6° the wrong way first.
     - His "nudge" was the turn held back in the middle (3.6i's board aim), and the game's line 3 (no slower, no nudge) still guards that.
  4. **Within the limits:** the ankle, the twist and the feet reached no more often, on the same runs and on R1 at rail 0.
  5. **For `picture`, the aim is possible** at the bench's largest ask, within those limits.

  **Reported, deciding nothing:**
  - each arm on R1 at 12°, which 3.6m's turn nudges showed is wrong;
  - each arm on 3.6e's fit, which the game's straight rides contradict;
  - S0 (3.6d's measured board).

  If 3.6q's rail-fitted picture passes its bar while this round runs, report each arm on it too.
- **Q3b, a third arm, `rail`, if 3.6q's picture passes its bar.**
  - It is a design with his weights on 3.6q's frozen rail-fitted picture: R1 at rail 0, and 3.6q's fit on the rail.
  - The coordinator sends word when 3.6q's held-out read is in.
  - Its gate is the same as the other arms', with 3.6q's picture added to check 1's trusted pictures on the rail.
- **Q4, Part 2: the build, only for a passing arm.**
  - **The switch:** `?robust=filter|picture`, read through `devParam` as 3.6j's `turnFirstSwitch` is, and added to `RIDER_KEYS` in `scripts/stability-ride.ts`. It is off by default and pinned off online.
  - **With the switch off:** the byte check is identical, the quick and full reports are identical, `tsc` is clean, and the gain lock passes with its file untouched.
  - **Pre-register** before any game run.
  - **Screen** with 3.6m's sets and readers, `measured-picture/BRIEF.md` "Part 2".
- **Q5, the pass lines** (with the switch off as the control):
  1. at most 1 regression, each explained;
  2. **falls no worse:**
     - at most 47 of the bench's 80 deep turns;
     - at most 22 of 36 for `release0:left|right`;
     - at most 2 of 36 straight deep rides.

     His way is reported but not counted twice: it is frame-identical to `compress` on Big (3.6p). Falls during and after the steer are reported apart.
  3. 3.6j's no-slower and no-nudge lines;
  4. **the swing dies out sooner:** the closed twins on straight rides in Compress and Crouch (Big seeds 1–3, Prony on Ω) are damped at least twice as much as off;
  5. **his ride:** a passing arm on port 5179, a second on 5180; the closest arm meeting lines 2 and 3 if none passes, labelled; else nothing.

## What is known (read these first)

- **The four rounds' READMEs, each with the coordinator's review at its end:**
  - `measured-picture/README.md` §11;
  - `physical-refit/README.md` §10 and its correction;
  - 3.6o: `git show origin/claude/measured-gains:docs/research/stability/measured-gains/README.md`, §6 note 0.5 and §9;
  - 3.6p: `git show origin/claude/after-steer:docs/research/stability/after-steer/README.md` §9.
- **`predictiveBalance.ts`:**
  - `design()` (:1235), where the filter is built from `processNoise`, `senseNoise` and `bias`;
  - `kalman()` (:116), `closedLoop()` (:1381), `leastDamping()` (:1420);
  - `scheduledDesign()`, which reads `DesignWeights.picture`.
- **3.6l's harness** (`lean-speed/tools/`) and **3.6m's gate** (`measured-picture/tools/gate.ts`).

## The evidence to return

- **The commits,** with their order and times.
- **The search and the gate's table** per arm, stance, speed and picture, with the binding check for each failing point.
- **The chosen settings,** with the gains and the filter's gain beside today's.
- **If built:**
  - the switch-off identity;
  - the screening tables per line;
  - line 4's damping;
  - the full reports, with each regression explained.
- **A README** in this folder, with "For Vicente" in plain words, and the edits How the Surfer Moves needs, listed (do not edit it).
- Give every physical result with its input, sample, time and reference frame.

## Logistics

- Work only in `.claude/worktrees/robust-balance`, on `claude/robust-balance`. Its `node_modules` is a symlink to the main checkout's; never commit it.
- `<scratch>` is `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`.
  - Put raw runs in `<scratch>/36r/`.
  - 3.6d's twins are in `<scratch>/36d/twins/` (read-only).
- **Game processes:** other builders share the machine.
  - Run at most 4 of your own at once. A stability report counts as its `--jobs`.
  - Count machine-wide (`ps`) before each start, and start only while fewer than 8 run in all.
- **The quick report** runs with no switch after each `src` change, and the full report before the hand-back.
- Commit with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Push with `git push origin "HEAD:refs/heads/claude/robust-balance"`, and check it with `git ls-remote`.
- Stage only your own paths.
  - Never `git add -A`, never commit `node_modules`, and never use a bare `git stash`.
  - Never run the whole vitest suite; use a path filter.
  - Never open a PR, and never merge.
- Benchmark timings in bundled Node, not under vitest. In zsh, an unquoted `$VAR` does not split into words.
- **Usage:** at 80 % of the 5-hour window, stop at a clean pushed commit and hand back. Commit and push at every milestone.
