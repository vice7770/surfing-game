# 3.6x brief: is there a planned turn this body can make?

*From the Claude coordinator (Opus 5.5), surfer track, 2026-11-29.*

> **Status:** planned by the coordinator on Vicente's word, "Yes, plan the test" (2026-11-29, about 11:45 UTC). It follows 3.6w, which was reviewed at `claude/less-stick` `a9460d3b` (README §13). No other surfer round is running.
>
> Port 5183 serves B′ and C from `claude/less-stick` for his feel ride, so do not touch that worktree.

## The owner's question

**His words** (2026-11-29, about 11:40 UTC): "do you think its time to consider a new architeture as this keeps failing?"

**The coordinator's answer:** change the balance, not the game, and run one test first.
- **Nothing has passed.** Since 3.6h, no change to the turn has passed his rules.
- **Every round changed the same part.** That part is a balance that reacts after 0.1 s and steers by a linear picture of the board. The picture is wrong on the rail, which is where the surfer falls.
- **Reaction time matters most.** In 3.6h, the quicker rider (67 ms) was the largest single lever: Compress's Big turn falls went from 19 to 6.
- **People plan their turns.** People also react in about 0.1 s, and they still turn hard in a crouch. The coordinator's reading is that they plan the turn before they start it.
- **The proposed new part** is a surfer that plans its turns. The movement for a turn would be found in the game's own physics, within the body's real limits. Today's balance would correct around it.
- **The test comes first.**

**The question this round answers:** with the body's limits as they are, can a planned movement make the bench's Compress and Crouch turns as fast as standing tall, without a fall?
- **Yes:** a planning surfer can be built. That is the next round.
- **No:** the limit is the body itself: its strength, its range and its 0.1 s reaction. No new controller fixes that, so the choice goes to Vicente.

**His acceptance bar** (standing rule 5): in Compress the surfer should not fall, 100 %, not "fewer". Crouch may fall when a turn is too sharp, and tall may fall. So Compress is this round's main stance.

## The coordinator's decisions (under rule 8)

### Q1, the start

- **The base:** `claude/less-stick` `a9460d3b`. With every switch off it rides as today's game (227 of 227 and 26 of 26 identical).
- **The branch** is `claude/turn-search`, in the worktree `.claude/worktrees/turn-search`.
- **Today's game** is his address plus `&cueLater=on&plantFloor=6`, with no other switch. This round uses none of the 3.6t–3.6w switches.

### Q2, the plan

This is the round's one `src` change. It is a probe hook, not a game switch.

- **What it adds.** A planned part, over a 2.0 s window from the stick's first tick (tS 1.0 on the bench). It acts on four channels the balance already has:
  1. its ankle command (`u[0]`, before the clamp; any overflow reaches the hip across, as today);
  2. its twist command (`u[1]`, before the clamp);
  3. the lean it is asked (`bankAsked`);
  4. the twist it is asked (`twistAsked`).
- **Its shape.** Piecewise linear, with knots every 0.4 s (tS 1.0, 1.4, …, 3.0) and zero at both ends. That leaves 4 free values per channel, 16 in all. The knots keep the plan smooth, with nothing faster than about 1 Hz, so it cannot buzz.
- **Its bounds.**
  - The ankle part stays within ±`ANKLE_REST_RANGE` (0.25 rad).
  - The twist part stays within ±`TWIST_BODY_TORQUE` (100 N·m).
  - The total lean asked never goes past what the full stick asks.
  - The total twist asked stays within its own range.
  - Every clamp in the game binds the totals as it does today. No bound is widened.
- **Physics only.** Nothing outside these four channels changes: no force, torque, limit, design knot, gain, filter or reference.
  - The filter and the predictor are fed the command actually sent, as today.
  - The knees and the hip's pitch ride as today.
- **Off, it is today's game.** With no plan, or with every knot at zero, every frame is byte-identical. Only the probe sets the plan, never an address, so it cannot reach the game online.
- **Not decided here.** Suppose a planned surfer is built later. Whether a planned reference counts as "what the rider tries to do" is then Vicente's ruling (the handoff's #215 boundary). This round ships nothing.

### Q3, the cases

The coordinator registered these cases from 3.6j's off rows (`<scratch>/36j/scr/off`), with the reader `<scratch>/plan36x/cases.py`. They are rides on Canyon Big with the bench's drive: full stick from tS 1.0 for 1.0 s.

**The selection rule:**
- **Compress:** per side and seed, the first wave (in wave order) with a balance fall. That gives 6 cases.
- **Crouch:** per side, the first falling wave of the lowest seed that has one. That gives 2 cases.
- **Controls:** Compress, per side, the first ride that lasts. That gives 2 cases.

| Case | Ride | Today | Heading change today, tS 1.0 → 2.5 | Target |
| --- | --- | --- | --- | --- |
| Compress | `big:s1:w5:compress:left` | falls at tS 1.52 | down by then | 35.4° (tall's median) |
| Compress | `big:s2:w6:compress:left` | falls at tS 4.28 | 48.5° | 54.7° (tall, same wave) |
| Compress | `big:s3:w6:compress:left` | falls at tS 2.65 | 22.4° | 35.5° (tall, same wave) |
| Compress | `big:s1:w5:compress:right` | falls at tS 1.78 | down by then | 35.4° (tall's median) |
| Compress | `big:s2:w10:compress:right` | falls at tS 1.88 | down by then | 35.4° (tall's median) |
| Compress | `big:s3:w6:compress:right` | falls at tS 2.65 | 5.5° | 41.4° (tall, same wave) |
| Crouch | `big:s1:w5:crouch:left` | falls at tS 1.97 | down by then | 35.4° (tall's median) |
| Crouch | `big:s1:w5:crouch:right` | falls at tS 1.88 | down by then | 35.4° (tall's median) |
| Control | `big:s3:w3:compress:left` | lasts | 10.6° | 24.0° (tall, same wave) |
| Control | `big:s1:w11:compress:right` | lasts | 25.5° | 60.2° (tall, same wave) |

Confirm each case's label and heading with your own reader before you use them.

### Q4, the target

The target is the board's heading change toward the steer, from tS 1.0 to tS 2.5, in the world frame:
- **The turn.** At least the same wave's standing-tall turn (`none:<side>`), if tall is still up at tS 2.5. Otherwise, tall's Big median, 35.4° (20 rides up at tS 2.5 in 3.6j's off rows).
- **No fall.** The ride has no fall of any cause until the hold ends, at tS 5.0. In today's off rows, 6 of the 54 balance falls in the Big tall, Compress and Crouch turns come after tS 4.0, so the whole hold counts.
- **No stall.** A plan does not count if the board's speed through the water at tS 2.5 is below 80 % of the speed of today's standing-tall ride on the same wave. If tall is down by then, use tall's Big median speed. A pivot from a stall is not the turn he asked for.
- **For reference.** Report B's Compress median beside the target: 39.9° (3.6u's rows), the fastest deep turn the game has made.

### Q5, the search

- **The method.** CMA-ES, or CEM if you give the reason, over the 16 values scaled by their bounds. Each search takes at least 400 rides.
- **The score.** Register its exact function in the README before the first search runs.
  - A ride that lasts to the hold beats any fall.
  - Among rides that last, more heading at tS 2.5 is better.
  - Among falls, a later fall is better.
  - Ties go to the higher lowest balance reserve.
- **The pilot.** The first search runs on the control `big:s3:w3:compress:left`, to set σ and the population. Say what you set and why. The pilot counts as that control's search.
- **"Exists":** the best plan's ride, replayed fresh, lasts to the hold and meets the target and the speed guard. The replay is frame-identical to the search's ride.
- **"Not found":** two independent searches (different random seeds) of at least 400 rides each both fail. After one failed search, the case is only "not found yet".

### Q6, the read and the decision

Register these before any search runs.

**Per case, report:**
- today's ride;
- the best plan's heading at tS 2.5, and its largest heading change up to tS 3.0;
- when the ride falls, or that it lasts;
- the speed through the water at tS 2.5;
- the lowest balance reserve;
- the share of the window in which each limit binds: the ankle's range or the rail's bite, the hip across, the twist's limit, and the knees' reserve at 0;
- each search's best score against the number of rides it took.

**The decision for Compress (his bar):**
- **"Possible in Compress":** a plan exists in at least 5 of the 6 falling Compress cases.
- **"Not found in Compress":** a plan exists in at most 1 of the 6. Then report, from the best plans, which limit binds and for how long.
- **Otherwise "mixed".** Name the cases.

Crouch and the controls are reported beside, and decide nothing.

**What the plans do** (reported, deciding nothing):
- whether the board goes the wrong way first;
- when the twist leads the lean;
- the peak bank, and when it comes;
- how the planned lean compares with today's ask;
- how these plans differ from the fixed designs on the don't-retry list (below).

### Q7, Part 2: one plan per side

Run Part 2 only if Part 1 is "possible in Compress".

- **The plan.** Find one shared plan per side for Compress, on that side's three falling cases, scored by the sum of their scores.
- **The ride.** Ride it on all 36 Big Compress turns and on the test wave's Compress turns, paired with today.
- **"A fixed plan is enough"** if all three of these hold:
  - the shared plans cut the Big Compress balance falls by at least half (19 → at most 9);
  - the median paired heading change at tS 2.5 is at least 0;
  - no ride that lasts today falls.
- **Otherwise "the plan must adapt to the wave".** Say what would have to adapt.
- **If a shared search would take more than about 4 h of wall time,** use the median of the per-case plans instead, with no search, and say so.
- **If Part 1 is not "possible in Compress",** there is no Part 2. Hand back after Part 1.

### Q8, the controls

Run these before any search number is read.

- **With the hook present and no plan:** the quick report (26 of 26), the full report (227 of 227), the byte check, `tsc` and the gain lock.
- **Each case with no plan** is frame-identical to 3.6j's off rows.
- **A plan replays** frame-identically.
- **A unit test** shows that the clamps bind the total command, and that the plan touches nothing outside its four channels.
- **One ride's cost.** Measure it before you size the searches.
  - Restoring the spun-up sea may skip work (`WorkerSurfZone`'s `exportState` / `restore`, and `SurfZoneRunner`). Use it only if a restored ride is frame-identical to a fresh one.
  - If Part 1 would take more than about 8 h of wall time at 6 processes, cut cases in this order: the controls first, then Crouch. Never cut below the six Compress cases or below 400 rides per search. Say what you cut.

## What is known (read these first)

- **3.6w's README** §0–§13, and the brief beside it (`docs/research/stability/less-stick/`): the bench, the probe bundle, the readers and the identity controls.
- **3.6v's README**, with the review §13 (`git show 426a01ef:docs/research/stability/rail-loop/README.md`): in the turn, the rider reaches its limits a median 0.1 s after any kick.
- **3.6i's README** (`docs/research/stability/turn-entry/README.md`): the falls go into the turn, and a simple planned lean (`turnPlan`) put the body ahead of the turn.
- **The don't-retry list:**
  - a feed-forward on the reference's rate (`LEAN_IN_FEED`) dropped riders (`docs/research/lean-in-study.md`);
  - lower rate gains broke rail changes (`docs/research/bottom-turn-entry-study.md`).

  Those were fixed designs. This round searches, so they do not forbid it, but say how your plans differ.
- **Ruling 29** (`docs/research/new-rider/ruling-29.md`, "Explicit constraint handling is also refuted"): MPC is the one controller never tried. A lower stance falls faster, so the 0.1 s delay costs it more.
- **The standing rules:** rule 2 (physics only) and rule 5 (his bar), in `git show origin/claude/ride-everything:docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md`. That is the current copy; the copy on this branch is older.
- **The stability system:** `docs/research/stability/README.md` and `npm run report:stability`.

## The evidence to return

- **The commits,** with their order and times.
- **Part 0:** the hook, its controls and one ride's cost.
- **Part 1:**
  - the score function and the pilot's settings;
  - each case's search, with its best score against the rides it took;
  - the table per case, and the decision for Compress;
  - what the plans do.
- **Part 2, if it runs:** the shared plans, the paired table and the decision.
- **A README in this folder,** with a "For Vicente" section in plain words. List the edits How the Surfer Moves needs, but do not edit the page itself.
- **Every physical result** with its input, sample, time and reference frame.

## Logistics

- **Where to work.** Work only in `.claude/worktrees/turn-search`, on `claude/turn-search`. Its `node_modules` is a symlink to the main checkout's. Never commit it.
- **Do not touch** `.claude/worktrees/less-stick`. The dev server on port 5183 serves it for Vicente's ride, and any change there reloads his game. Do not touch the other worktrees or their runs either.
- **Read-only runs.** 3.6j's and 3.6u's runs (`<scratch>/36j/`, `<scratch>/36u/`) and the coordinator's `<scratch>/plan36x/` are read-only.
- **Scratch.** `<scratch>` is `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`. Put raw runs in `<scratch>/36x/`.
- **Game processes.** The machine runs at most 8 in all.
  - Use **at most 6** of your own at once, because Vicente may be riding on port 5183.
  - Count machine-wide (`ps`) before each start, and start only while fewer than 8 run in all.
  - A stability report counts as its `--jobs`.
- **The stability report.** Run the quick report with no plan after each `src` change, and the full report before the hand-back.
- **Commits.** End each commit message with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Pushes.** Push with `git push origin "HEAD:refs/heads/claude/turn-search"`, then check it with `git ls-remote`.
- **Staging and git.**
  - Stage only your own paths.
  - Never `git add -A`, never commit `node_modules`, and never use a bare `git stash`.
  - Never open a PR, and never merge.
- **Tests.** Never run the whole vitest suite. Use a path filter (`npx vitest run src/<path>`).
- **Timings.** Benchmark timings in bundled Node, not under vitest. In zsh, an unquoted `$VAR` does not split into words.
- **Usage.**
  - At 80 % of the 5-hour window, stop at a clean pushed commit and hand back.
  - Commit and push at every milestone.
  - Run long searches in the background and wait with a monitor, not a polling loop.
- **Effort: xhigh.** This is a hard root-cause question with an open search design (`CLAUDE.md`'s dispatch rule).
