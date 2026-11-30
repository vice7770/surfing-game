# 3.7a brief: a chooser that looks ahead

*From the Claude coordinator (Opus 5.5), surfer track, 2026-11-30, about 01:00 UTC.*

> **Status:** planned and dispatched by the coordinator under rule 8 (handoff rule 8, "plan and run the surfer rounds
> yourself"). Before he went to bed (about 00:25 UTC), Vicente asked "do you have work thro the night?". I told him
> that if 3.6y's result held, I would start this test overnight: a chooser that also sees the wave ahead ("REAL SURFERS
> LOOK AHEAD", his words in the side session) and learns which movement worked where.
>
> **Running beside it:** 3.6z (`claude/three-flow`) is finishing its last controls, with up to 5 game processes. Do not
> touch its worktree, or those of `plan-library`, `less-stick`, `turn-entry` or `turn-search`. Port 5184 serves 3.6z
> and port 5183 serves B′ and C, for his feel ride.

## The question

**What 3.6y found** (`claude/plan-library` `f0cec19e`, README §3–§6 and the coordinator's §13, reproduced with the
coordinator's own code):
- **A library of 23 kept plans** from the 36 Big Compress turns. A plan is kept when it lasts on its own case.
- **For 23 of the 24 turns the wave does not take,** some other wave's plan lasts. The oracle (the best of the other
  waves' plans, chosen with the outcome known) passes rule 9's first three lines: 1 balance fall, a paired heading
  median of +9.52°, and no lasting ride lost.
- **The registered chooser fails.** It is the leave-one-wave-out nearest neighbour on the balance controller's 24
  senses and estimates at the stick. It leaves 15 balance falls and loses 3 lasting rides.
- **The senses carry signal only at the very nearest case.** The nearest case's plan lasts on 8 of 24 cases, against
  4.6 by chance. With the 3 or 5 nearest, the result is at chance.
- **At the stick, both sides of a wave have identical features.** The tick comes before the stick has moved anything.

**This round's question:** can a plan that works be chosen at the stick if the chooser also sees the face of the wave
ahead, and learns from 3.6y's matrix which plan worked where?
- **"Predictable with the face ahead":** a planner learned offline can be loaded into 3.6z's Part D, and he can ride
  it.
- **"Still not chosen":** the next step goes to Vicente. The options are a learned reflex that adapts during the turn,
  or a planner with a fast board model.

## The coordinator's decisions (under rule 8)

### Q1, the start

- **The branch:** `claude/look-ahead`, from `claude/plan-library` `f0cec19e` (3.6y's head, with its probe, readers and
  the coordinator's review). There is no change under `src/`: the probe can sample the sea itself. If you need a `src`
  change, stop and ask.
- **Reuse 3.6y's outcomes.** That means:
  - its matrix rows (`<scratch>/36y/matrix/`: 23 kept plans × 36 cases, 828 rides);
  - its library (`<scratch>/36y/library.json`);
  - its 36 no-plan sense rows;
  - its targets and guards (`results/coordinator-cases.json`).

  The only new rides are the look-ahead recordings (Q2), the confirmation (Q5) and the test wave (Q6).

### Q2, what the rider can see ahead (new rows, no outcome)

- **Record one `ahead` row per no-plan rider,** on each of the 18 waves, both sides. Take it on the stick's first
  control tick past the deadband, the same tick as 3.6y's `sense` row.
- **Use the current sea surface only,** never a later state. Sample with `SurfWater.surfaceAt` and `sampleAt`
  (`src/physics/SurfWater.ts:133`), relative to the board and in the board's own frame.
- **What to sample:**
  1. **Ahead along the board's heading:** the surface height above the board's base, and its slope, at 1, 2, 3 and
     4 m.
  2. **Toward the turn's side,** that is, toward the stick's side, which the stick has just chosen: the same at 2 and
     4 m at 45° off the heading. These features can tell the two sides of a wave apart.
  3. **The board's place on the face:** the surface slope under the board along its heading and across it, and the
     height above the lowest surface within 5 m.
- **Register the exact list** (8–16 numbers, each with its formula) in an amendment before any chooser number is
  computed. Every no-plan ride with the `ahead` row must be frame-identical to 3.6j's off rows.

### Q3, the choosers (registered before any outcome is read)

- **Primary, C-B: a per-plan success vote.**
  - **The features:** 3.6y's 24, plus the `ahead` list, each z-scored over the 36 cases.
  - **The vote:** for a test case j, for each kept plan i on another wave, look at the 5 cases nearest to j in the
    matrix (Euclidean distance, j's own wave left out). The vote is the share of those 5 on which plan i lasted.
  - **The choice:** the plan with the highest vote. A tie goes first to the plan whose own case is nearest j, then to
    the earlier plan in the table.
- **Beside, C-A:** the leave-one-wave-out nearest neighbour, as 3.6y's, on the 24 features plus the `ahead` list.
- **Beside, C-A0:** the same nearest neighbour on the `ahead` list alone.
- **The data:** every chooser reads only the features and 3.6y's matrix outcomes. Nothing comes from the test case's
  own wave.

### Q4, the lines and the decision

- **The lines are 3.6y Part 3's,** which are rule 9's first three. They run on the 36 Big Compress turns, paired with
  today (3.6j's labels and rows), using the matrix ride of each pick:
  1. balance falls ≤ 9 (today 19);
  2. the paired heading change by tS 2.5 has a median ≥ 0, over the rides up at tS 2.5 in both;
  3. no ride that lasts today falls.
- **The decision rests on the primary (C-B):**
  - **"Predictable with the face ahead"** if C-B passes all three lines;
  - **"Still not chosen"** otherwise.
- **C-A and C-A0** are reported beside and decide nothing. Report the signal too: for C-B and for the plain nearest
  neighbour, how often the chosen plan lasts, against chance.

### Q5, the confirmation

If C-B passes, replay each of its picks fresh, one process per wave. Each must be frame-identical to its matrix ride.
If it fails, there is no confirmation.

### Q6, the test wave (beside)

Record the `ahead` rows of the test wave's four Compress turns (catch and ride, left and right). Pick for each with
C-B, using all 36 cases as the training data, ride the pick, and report it paired with today.

### Q7, the controls

1. **The build:** `git diff e0947722 -- src` is empty and `npx tsc -b` is clean.
2. **The reports:** at the start, the quick report (26 of 26 identical to `baseline-quick.json`) and the Canyon byte
   check at the reference (snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`).
3. **The no-plan rides with the `ahead` row** are frame-identical to 3.6j's off rows.
4. **3.6y's outcomes are re-read** with your own reader, and the picks of 3.6y's registered chooser are reproduced
   (36 of 36), before anything new is read.

### Q8, predictions

Write them before any chooser number, at low confidence.

## The evidence to return

- **The README sections:**
  - §0: the registration and the amendments, including the `ahead` list;
  - §1: the cost;
  - §2: the controls;
  - §3: the `ahead` features, and how far apart the cases sit;
  - §4: the choosers' lines and the decision, with the signal against chance;
  - §5: the confirmation, if one runs;
  - §6: the test wave;
  - §7: For Vicente, in plain, short sentences;
  - §8: findings;
  - §9: predictions against the results;
  - §10: the edits How the Surfer Moves needs;
  - §11: what is not done;
  - §12: where everything is.
- **Every physical result** carries its input, sample, time and reference frame.
- **Raw rows** go in `<scratch>/36la/`, where `<scratch>` is
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`.

## Logistics

- **Processes:** at most 6 game processes of this round. Start a new one only while fewer than 8 run machine-wide
  (3.6z may hold up to 5).
- **The worktree:** `.claude/worktrees/look-ahead`, with `node_modules` as a symlink to the main checkout's.
- **Usage is not a limit** (Vicente, 2026-11-29). Only near a hard limit (about 90–95 % of a window), commit and push
  with notes.
- **The network:** DNS has failed several times tonight. Retry pushes, and never lose rows.
- **Commits:**
  - Each ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/look-ahead"` and verify with `git ls-remote`.
  - Stage only your own paths. Never `git add -A`, never commit `node_modules`, never a bare `git stash`.
- **Tests in a worktree:** run vitest with a path filter (`--dir src` finds nothing there). Run benchmarks as bundled
  Node.
- **Effort: high.** The machinery exists; the new parts are the `ahead` row, the choosers and the reader.
