# 3.7b brief: a learned reflex (small corrections during the turn)

*From the Claude coordinator (Opus 5.5), surfer track, 2026-11-30, about 08:40 UTC.*

> **Status:** planned on Vicente's word "continue" (2026-11-30, about 08:35 UTC). It answers the morning question,
> where my recommendation was option (a): a learned reflex, tested first. No other surfer round runs.
>
> Port 5184 serves his three-flow surfer (`claude/three-flow`), and port 5183 serves B′ and C, for his rides. Do not
> touch those worktrees, or `plan-library`, `look-ahead`, `less-stick`, `turn-entry` or `turn-search`.

## The question

**What the last three rounds found:**
- **3.6x:** a planned movement inside every bound makes all 6 falling Compress test turns last and turn further than
  standing tall. But each plan was found with its wave's future known.
- **3.6y:** the plans work across waves. With hindsight, the best other wave's plan leaves 1 of 19 falls. But picking
  by what the surfer feels at the stick fails.
- **3.7a:** a pick learned from 3.6y's results beats chance (11 of 24 lasting picks, against about 5), but it fails
  rule 9 (12 falls, 3 lasting rides lost). The face ahead adds little.
- **The reading:** a plan chosen only at the stick cannot adapt to what happens during the turn.

**His model** (choice (a), 2026-11-29): "the feedback follows a lean planned for the turn, with small corrections under
it". The balance is only the judge.

**This round's question:** is there a reflex that makes the held-out waves' Big Compress turns pass rule 9's first
three lines? A reflex here means small corrections during the turn, computed each tick from what the surfer senses,
and learned in the game's own physics on some waves.
- **If yes,** the next round builds it into 3.6z's movement box behind `?flows=three`, for his ride, with the full
  rule 9 (all four lines).
- **If no,** a correction learned this way does not carry from wave to wave, and the choice goes back to him.

**Prior attempts:** 3.6o tuned the balance's own design weights (about 15,000 sets) against a fitted board model, and
none passed. The model was wrong on the rail, and its note 0.5 says the filter and predictor fail, not the gains. This
round is different in three ways:
- it searches in the game itself, not on a model;
- it adds a correction on top of today's balance, leaving the balance's design alone;
- it is judged on waves it never trained on.

## The coordinator's decisions (under rule 8)

### Q1, the start

- **The branch:** `claude/reflex`, from `claude/look-ahead` `4472e383`. It carries 3.6y's and 3.7a's probe, readers and
  cases.
- **No change under `src/`.** The probe drives 3.6x's hook (`AttachedRider.plannedTurn`). `planTick` calls
  `partAt(channel, tau)` on every control tick from the stick's first tick past the deadband (`AttachedRider.ts:4247`).
  A probe object can compute that part from the rider's state on each tick instead of from a table of values.
- **If you find you need a `src` change, stop and ask.**

### Q2, the reflex

- **When it acts:** on every control tick, from the stick's first tick to 2.0 s after the stick is released. On the
  bench's drive that is tS 1.0 to 4.0.
- **What it reads: only what the balance controller has on that tick,** never the true state.
  - the controller's own estimate and prediction (as 3.6y's `est` and 3.7a's reader saw them);
  - the reference it aims at;
  - the speed, depth and rail;
  - the stick's ask;
  - the time since the stick.

  Register the exact inputs (at most 10) and how each is scaled.
- **What it writes:** parts on 3.6x's four channels, with the same bounds and the same clamps on the totals:
  - the ankle's command and the twist's command, before their clamps;
  - the asked lean and twist (allowed by his rule 10).
- **Its form:** a planned part plus a feedback part, as his model (a) says.
  - **The planned part:** a smooth time course over the window, shared by all waves (knots as 3.6x's).
  - **The feedback part:** a linear map from the inputs to the channels.
  - **Size:** at most 40 values in all. Register the exact form before the first search number, with reasons.
- **Physics only (rule 2).** The reflex moves the body only through the actuators and clamps the balance already has.
  No bound is widened.

### Q3, training and testing: three folds by seed

- **The cases:** the 36 Big Compress turns of 3.6y and 3.7a (`results/coordinator-cases.json`).
- **The folds:**
  - **Fold A** trains on seeds 1 and 2 (24 turns on 12 waves) and is tested on seed 3's 12 turns.
  - **Fold B** trains on seeds 1 and 3, and is tested on seed 2.
  - **Fold C** trains on seeds 2 and 3, and is tested on seed 1.
- **The search, one per fold:**
  - CMA-ES over the reflex's values, starting at 0, which is today's game;
  - every candidate ridden on all of its fold's training turns in lockstep, using 3.6x Part 2's `sharedScores`
    machinery;
  - the score is the sum of 3.6x's per-case score (§0.4: lasting with the guard ranks first, then H and the lowest
    reserve), with each case's own target and guard;
  - the complete restore.
- **Register λ, σ₀ and the number of generations from the size and the cost.** Take one fold's pilot generations, then
  set the settings in an amendment before any test-wave number is read.
- **Each fold's reflex** is its search's best: the highest summed training score, the earlier on a tie. It is then
  ridden fresh on its fold's 12 test turns. Those rides are the only ones that count for the lines.

### Q4, the order and the stop line

- **Stage 1, the pilot fold (A).** Train, then ride it on seed 3's 12 turns.
- **The registered promise line:** on those 12 turns, balance falls at most half of today's on seed 3, and no ride that
  lasts today on seed 3 falls.
  - If fold A meets it, run folds B and C.
  - If not, stop and report "the reflex does not carry". Folds B and C are not run.
- **Stage 2:** folds B and C. Then the three test sets together make all 36 turns, each ridden by a reflex that never
  trained on its seed.

### Q5, the lines and the decision

- **Rule 9's first three lines,** on the 36 turns out of sample, paired with today (3.6j's labels and rows):
  1. balance falls ≤ 9 (today 19);
  2. the paired heading change by tS 2.5 has a median ≥ 0, over the rides up at 2.5 in both;
  3. no ride that lasts today falls.
- **The decision:**
  - **"A reflex carries"** if all three pass;
  - **"Not with this reflex"** otherwise, or if stage 1 stops.
- **Beside, deciding nothing:**
  - each fold's training lines, in sample;
  - the three reflexes' values compared (do the folds agree?);
  - the test wave's four Compress turns, with fold A's reflex;
  - how often each channel's clamp binds;
  - a straight ride of each seed's waves with the reflex on. It must not act there, because the stick is centred.

### Q6, the controls

1. **The build:** `git diff e0947722 -- src` is empty, and `npx tsc -b` is clean.
2. **The reports:** the quick report (26 of 26 identical to `baseline-quick.json`) and the byte check at the reference
   (snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`) at the start, and the full report before the hand-back.
3. **The no-plan controls:** every search and test process's no-plan controls are frame-identical to 3.6j's off rows,
   and every restored generation's control is identical to its first.
4. **The best reflex replays fresh:** each fold's best reflex, replayed fresh on one of its training turns, is
   frame-identical to its search ride.
5. **Zero means today:** a reflex of all zeros rides as today, frame for frame, on one wave (a unit test or a probe
   check).

### Q7, predictions

Write them before any search number, at low confidence.

## The evidence to return

- **README sections** in 3.6y's style, from the registration and amendments to "For Vicente", findings, predictions
  against results, the edits How the Surfer Moves needs, what is not done, and where everything is.
- **Every physical result** carries its input, sample, time and reference frame.
- **Raw rows** go in `<scratch>/37b/`, where `<scratch>` is
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`.

## Logistics

- **Processes:** at most 6 game processes of this round. Start a new one only while fewer than 8 run machine-wide,
  because he may be riding.
- **If the whole round would take more than about 12 h at 6 processes,** cut the generations first, then the training
  waves per fold, and say so.
- **The worktree:** `.claude/worktrees/reflex`. Its `node_modules` is a symlink to the main checkout's.
- **Usage is not a limit** (his word). Only near a hard limit (about 90–95 % of a window), commit and push with notes.
- **The network:** DNS has failed several times. Retry pushes, and never lose rows.
- **Commits:**
  - Each ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/reflex"` and verify with `git ls-remote`.
  - Stage only your own paths. Never `git add -A`, never commit `node_modules`, never a bare `git stash`.
- **Tests:** in a worktree, run vitest with a path filter. Run benchmarks as bundled Node.
- **Effort: high.** It is an implementation with open causes: the reflex's form, the lockstep across folds and the
  cost.
- **Interim notes:** if the harness forces a pause while runs are going, keep the note to one line, and do not stop
  the work.
