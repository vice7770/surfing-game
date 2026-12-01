# 3.8b brief: Compress more agile for sharper turns, with the braced legs

*From the Claude coordinator (Opus 5.5), surfer track, 2026-12-01, about 14:10 UTC. It was planned under rule 8, after the
weekly reset, on Vicente's words below.*

## His words

- **The braced legs** (`?legTwist=braced`, port 5184, 2026-11-30, about 23:45 UTC): "looks more stable, no wobble on the
  board fully able to Compress turn and remain on the board. The issue is that the wave are not enough to generate speed
  to surf it. But we will work on it. Good improvement, next step should be make compress more agile for sharper turns".
- **Standing tall:** "tried to turn without compress on normal stance on a sharp wave and the surfer fell in front of
  the board. Really realistic and no wobble at all".
- **With his reactions** (`&flows=three`): "there is a stability gain … and the turn is slower but the stability is
  better". The drawn trunk was fixed since, at `6612643b` and `aab0c5a6`. It is drawing only.
- **"continue into 99% once it refresh tomorrow, start again".**
- **His objective:** "more stability and agility for the surfer".
- **Out of scope:** the waves' speed is his later topic.

## Where things stand

The facts come from 3.8a (`claude/lower-stance`, README §1–§13; the coordinator reproduced them). The bench is Canyon
Big, seeds 1–3, his address with `&cueLater=on&plantFloor=6`, and the full stick from tS 1.0 for 1.0 s.

| | balance falls, tall / Compress / Crouch (of 36) | lasting | paired H by tS 2.5 against today |
| --- | --- | --- | --- |
| today | 15 / 19 / 20 | 7 / 5 / 4 | – |
| `braced` | 13 / 9 / 6 | 9 / 15 / 18 | −0.68° / −0.78° / −5.37° |
| CF8, the twist's damping 3 → 12 (a diagnostic) | 14 / 7 / 10 | 8 / 17 / 14 | −2.05° / +1.72° / −0.15° |

- **The cause (3.8a):** the hips' twist joint has 20 N·m/rad and only 3 N·m·s/rad of passive damping at every depth, so
  the balance's 2.5–3 Hz swing reaches the deep board.
- **What `braced` does:** the planted, bent legs resist the twist, passively, growing with depth.
- **`braced`'s 16 regressions** (3.8a §5.1):
  - the test wave's placed-start straight rides fall 2.2–3 s sooner, because today that start rides with the twist held
    at its end stop;
  - Snap aims with the twist;
  - tall's edge ride, s3 w6 left;
  - two Medium rides ridden his way, at 4.6 and 4.8 s;
  - two Big Crouch rides thrown by the wave, which reach a reserve of 0.
- **The balance is still designed for today's loose twist.** Its picture (the model its filter, predictor, design and
  steady-turn aim use) does not know the braced legs.

## The question

**Can a balance designed for the braced twist make the Compress turn sharper, while keeping `braced`'s stability and
clearing its regressions?** In practice:
- the picture of the body gets the legs' twist impedance at each depth, as `braced` sets it;
- the gains and the steady-turn aim come from that picture.

## The coordinator's decisions (under rule 8)

### Q1, the start

- **The branch:** `claude/agile-compress`, from `claude/lower-stance` `aab0c5a6`. It holds `braced`, the three-flow
  build, and the trunk fixes.
- **Switches:** every change sits behind a switch that is off by default and pinned off online. The new design acts
  only together with `?legTwist=braced`, for example `?legTwist=braced&twistPicture=on`. Choose the name and register
  it.
- **With the switches off, the game is today's, frame for frame.**
- **The gain lock** (`src/physics/stabilityGains`) stays unchanged for the shipped designs. Lock the new design's gains
  in a test of their own.

### Q2, the design

1. **The picture.** Give the balance's internal model of the body the braced legs' twist stiffness and damping at each
   depth, exactly as the physics has them. This is a model correction that matches the physics, not tuning.
2. **The gains and the aim** come from the corrected picture: the design's gains and `steadyTurn()`'s aim. Keep the
   shipped cost weights, unless a registered change is needed for agility, with its reasons.
3. **The agility levers** you may register, each judged by the lines:
   - the aim's turn for the asked lean, on the corrected picture;
   - the twist's damping within the band 3.8a measured, from `braced`'s value to CF8's. The default size stays his
     ruling, so report a sensitivity, not a choice.
4. **The regressions.** Diagnose each of the 16 and register a physical fix where one exists. For example, a start that
   rides with the twist at its stop. Explain any regression that stays.
5. **Physics only (rule 2):** no hidden motor, no widened bound and no new motor. The planned-turn hook stays inert.

### Q3, prior attempts: do not repeat

- **3.6o:** weight sets on a fitted model; none passed. The filter and predictor failed, not the gains.
- **3.6m and 3.6n:** measured and refitted pictures of the board; no design on them passed the gate.
- **3.6l:** a faster lean, where every faster design turned the board further the wrong way first.
- **The don't-retry list:** `LEAN_IN_FEED` (lean-in study) and lower rate gains (bottom-turn-entry study).
- **3.7b and 3.7c:** a learned reflex. It bought stability by turning less, and it is not the fix.

**What is new here:** the physics changed under `braced`. The picture's twist must match it. This round is not another
picture of the board on the rail.

### Q4, the lines (rule 9), on stability and agility both

On the 36 Big Compress turns, paired with today (3.6j's off rows and labels):

1. **Falls:** balance falls ≤ 9.
2. **Turn:** the paired heading change by tS 2.5 has a median ≥ 0, toward standing tall's (report the median against
   tall's too).
3. **No lost rides:** no ride that lasts today falls.
4. **The report:** no group of the stability report gets more balance falls than today (the full report with the
   switches on).

**Report Crouch and tall the same way, and the straight rides and the test wave beside.** A design that keeps the falls
down by turning less does not pass. 3.7b showed that trap.

### Q5, the controls

- `npx tsc -b` is clean, and the gain lock passes 5 of 5 with its file unchanged.
- With the switches off: the quick report has 26 of 26 lines identical to `baseline-quick.json`, the byte check is at
  the reference, and the full report has 227 of 227 identical.
- The new design's gains are locked by their own test.
- Every switch is inert when off.

## The evidence to return

- **README sections:**
  - the registration and amendments;
  - the design;
  - the lines for each stance;
  - the 16 regressions, fixed or explained;
  - the controls;
  - "For Vicente", in plain, short sentences;
  - findings;
  - predictions against results;
  - the edits How the Surfer Moves needs;
  - what is not done;
  - where everything is.
- **Every physical result** carries its input, sample, time and reference frame.
- **Raw rows** go in `<scratch>/38b/`, where `<scratch>` is
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`.

## Logistics

- **Processes:** at most 6 game processes. Start a new one only while fewer than 8 run machine-wide, because he may
  ride on 5184. Never touch the `lower-stance` worktree; its dev server is serving him. Never touch the other
  worktrees either.
- **Usage:** the weekly window was reset at 14:00 UTC. Stop new work near 99 %, and commit and push with notes.
- **The network:** retry pushes, and never lose rows.
- **Commits:**
  - Each ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/agile-compress"` and verify with `git ls-remote`.
  - Open no PR.
  - Stage only your own paths. Never `git add -A`, never commit `node_modules`, never a bare `git stash`.
- **Tests:** run vitest with a path filter in the worktree. Run benchmarks as bundled Node.
- **Effort: high.** It is an implementation with open causes.
- **Registration:** register each design and its lines before you read their numbers.
- **Interim notes:** if the harness forces a pause while runs are going, keep the note to one line and keep working.
