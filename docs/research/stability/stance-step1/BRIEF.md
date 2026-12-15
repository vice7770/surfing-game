# The stance model, step 1: the stances measured on today's game, the lean arms first

**Work order** by Claude (Opus 5.5), the surfer track's coordinator, 2026-12-15, at about 16:36 UTC. It carries out the
orchestration's go at the end of [REVIEW.md](../../stance-model/REVIEW.md) (724ae4c1).
- **Builder:** Opus 5.5 (`opus`) at high effort.
  - *Why high:* it only measures, but the cause of any fall it finds is open. CLAUDE.md gives high for diagnosis.
  - *Why Opus:* it is the orchestration's order. Nothing is designed here, so rule 19 (Fable) doesn't apply.
- **Branch:** `claude/stance-step1`, from abe3f426. That is the design's branch (`claude/stance-model` 724ae4c1) with the
  newest bench (`claude/rider-water` eca685eb) merged in. `src` is Vicente's build c885add4.
- **Scope:** measuring on the bench. No change to `src`, nothing in Vicente's build or address, no server, no browser,
  nothing on 5193.
- **Two parts.** Part 1 runs alone and ends at a checkpoint. Part 2 starts only on my go.

## 1. The question

- **Vicente's words** (handoff rule 22, 2026-12-15): "Stances is something that can be hold for a long time and affects
  overall qualities around the surfer, like compress increases stability and turn angle."
- **Today half of that holds.** Compress falls less than standing tall in hard turns, but 1 s after the stick goes over it
  has turned 0.50 as far (the stability report's 1 s turn, 26 pairs, `fastRail` on; both reviews).
- **Part 1 asks:** with `fastRail` on, does asking Compress for more lean give a faster turn that can be ridden?
- **The main objective** (Vicente, 2026-11-30): more stability and more agility, never one traded silently. Report the
  falls and the turn side by side, always.

## 2. Read first

| Document | What to take from it |
| --- | --- |
| [The design](../../stance-model/DESIGN.md) §2.2, §5.3, §10, §11 | the benches, Compress's targets, the pass lines, step 1 |
| [Its two reviews](../../stance-model/REVIEW.md) | §2.1, the orchestration's qualifier on it, and its list of what to register |
| [3.8d](../lean-metres/README.md) §1 to §4, §6, §9 to §12 | the two arms, how they act, the falls after the release, the returns that failed |
| [3.8g](../edge-ahead/README.md) | why the early edge is left out |
| [3.9v](../carve-falls/README.md) §10 and [its phase 2](../fast-rail/orchestration-review.md) | `fastRail`: what it changes, and only above 11.0 m/s |
| [3.9z](../rider-water/README.md) §10, its [REVIEW.md](../rider-water/REVIEW.md) and [REGISTRATION.md](../rider-water/REGISTRATION.md) §2 and §3 | the fall classes, the climbs' phases, the control's rows |

**The code path, at c885add4:** `AttachedRider.metresLean` (AttachedRider.ts:4918) raises the lean handed to the balance
while a low stance is held (`height` k = 0.846 m over the leg's length, `moment` k = `momentRatio`). The call is at
AttachedRider.ts:5121. The lean sent stays within the speed's cap, atan(v² / (g × 4.5 m)), or the stick's own lean if
that is larger. `momentRatio` (predictiveBalance.ts:2444) reads the rider's own rail table, so `fastRail`'s when it is on.

## 3. Part 1: the lean arms

### 3.1 The runs

| Arm | Added to the address |
| --- | --- |
| `on`, the control | `&fastRail=on` |
| `moment` | `&fastRail=on&leanMetres=moment` |
| `height` | `&fastRail=on&leanMetres=height` |

- **Left out:** the crouch, `rollEdge`, the `-stick` and `-body` returns, `turnDip`. Add no arm of your own.
- **The drives,** all with Compress held from tS 0.2 s, 8 s a ride, seeds 1 to 5, Big on the Canyon:
  - **T1:** `hisway:left`, `:right`, `:rev`, `:revR`, full stick from tS 1.0 for 1 s (the reversals: 1 s each way);
  - **T2:** `hisway:left`, `:right`, full stick from tS 1.0 for 2 s;
  - **C:** `hisway:climb`, `hisway:climb1`.
- **The jobs:** from 3.9z phase 2's `../rider-water/jobs-p2.txt`, with the same address, bundle source and env keys, run by
  `../carve-falls/tools/queue.py`. Put the three arms side by side in one process, so each seed's sea runs once:
  - T: `on/T1=&fastRail=on@1,8;on/T2=&fastRail=on&only=LR@2,8;moment/T1=&fastRail=on&leanMetres=moment@1,8;moment/T2=&fastRail=on&leanMetres=moment&only=LR@2,8;height/T1=&fastRail=on&leanMetres=height@1,8;height/T2=&fastRail=on&leanMetres=height&only=LR@2,8`
  - C: `on=&fastRail=on@1,8;moment=&fastRail=on&leanMetres=moment@1,8;height=&fastRail=on&leanMetres=height@1,8`
- **Order:** seed 1 of T and C, then R0 and its gate, then seeds 2 to 5.
- **Time, from the logs:** a job with six variants on five drives took 16 to 20 minutes (3.9v phase 2). So about an hour
  for the ten jobs, 4 at once.

### 3.2 Controls

- **R0, the bench is today's:** every row of the control equals 3.9z phase 2's, line for line, on all five seeds
  (`<scratch>/39z/p2/runs/C/on`, `T/on/T1`, `T/on/T2`). A mismatch stops the round.
- **R1, the pairs are pairs:** before the stick's first press, every row of an arm equals the control's, apart from the
  `o` row's `mK`.
- **R2, the switch acts:** from the `o` row, k (`mK`), the added lean (`mX`) and the lean sent (`mS`) at +0.5 and +1.0 s,
  by speed, against the cap (`cap`). Say how often the cap holds the lean sent.
- **R3, the falls:** on the control, your fall classes give §10.1 of the design, drive by drive.
- **R4, a second reader:** written apart (its own loader and fall list). It recounts every number the pass lines use.

### 3.3 Register before any arm's row is read

Write `REGISTRATION.md`, commit and push it before opening an arm's rows. Say what you had already seen. It fixes the
formulas, samples, windows and frames for:

1. **The falls,** by 3.9z's classes at 8 s, for each drive: take-off, stall, balance, lasting.
   - That rule puts every fall before tS 2.0 in the take-off. The stick goes over at 1.0 s on T and at 0.5 or 1.0 s on C,
     so also count apart the falls between the press and tS 2.0.
   - List by ride: those the arm loses, those it saves, and those that fall 0.25 s or more sooner.
   - The S-line's phases count only while the climb's controller is idle (`c.m` = 0). 3.9z's registration left that out.
2. **The turn, read three ways** (the orchestration's list). The board's heading since the press, toward the steer, in
   the world frame, with the ground course beside it:
   - **a. while the stick is held:** +0.5 and +1.0 s;
   - **b. on the same waves at +1.5 s,** both rides still up;
   - **c. on the rides that last:** the same marks, and 1 s after the release, on the rides still up 2 s after the release
     in both arms (tS 4.0 on T1, 5.0 on T2).
   - For each: the pairs, the medians, the median of the paired differences, how many turn further, and a 95 % interval
     that resamples waves. Give left and right apart, then together.
   - The last sample is small on T2. Of the control's 60 rides there, 19 are still up at tS 5.0 (44 of 60 at tS 4.0 on
     T1) [M, my count]. List also the rides that drop out of each reading, and in which arm they fell.
   - T1 and T2 are the same ride until tS 2.0, and so are the reversals' first halves. Check it, and count each once.
   - Read a reversal from its own turn (tS 2.0): the heading swung toward the new side 1.5 s later. Report it; it
     decides nothing.
3. **The board's roll at the release,** toward the steer, in 3.8d's bins: under 15°, 15 to 20, 20 to 25, 25 to 30, 30 and
   more. In each, the balance falls within 1.5 s of the release over the rides (`../lean-metres/review/p15e.py`). Then
   split the arm's gain at +1.5 s the same way: rides under 25° at the release, and at 25° or more.
4. **The climbs' up turns,** split by their starting speed at 10.7 m/s through the water: the falls in the turn, and from
   +0.7 to +1.4 s the body's lean, the deck's roll, the lean sent and the turn rate. The orchestration's reader is
   `../rider-water/review/p2check-orchestration.py`. On the control it counts 5 of 12 and 4 of 23.
5. **The body's lean at 50° or more** in any turn: the falls in that turn or within 1.5 s of it, and by the end of the
   ride, beside the turns that stay under 50°. In 3.9q phase 2, all 22 rides whose first up turn reached 50° had fallen by
   the end of the ride. Few climb rides last to 8 s at all, so the end of the ride alone doesn't separate them.
6. **`fastRail`'s reach:** whether the ride passes 11.0 m/s through the water between the press and the release. Split the
   falls and the gain by it. On the control, 10 or 11 of the 27 pressed turns on each T drive do [M, my count from 3.9z
   phase 2's `f` rows]. Up to 11.0 m/s `fastRail`'s table is today's, so it can't help the others.
7. **The speed kept:** through the water at +1.5 s and 2 s after the release, paired.
8. **The chain,** arm less control in 0.25 s windows from the press to 1 s after the release: the lean sent, the body's
   lean, the rider's roll moment, the deck's roll, the rail, the yaw rate and the heading (`../edge-ahead/tools/mech.py`
   does this on 3.8's rows).

### 3.4 The pass lines

Falls and turn in one table, on seeds 1 to 5. An arm passes only if it meets all of these:

| Line | What it needs |
| --- | --- |
| **L1, falls** (the design's §10.2, line 2) | on each of the eight drives, no class worse than the control's by more than 1 ride |
| **L1b, falls in all** (added by me) | the balance falls after tS 2.0 summed over the eight drives, plus the falls between the press and tS 2.0 (each wave and side once, since T1, T2 and the reversals share them): no more than the control's. L1 alone would let one more fall on every drive through |
| **L2, the turn is not traded** (line 3) | on T1 and T2, left and right, the paired medians of the heading at +1.5 s, the peak turn rate, the lean at +1.0 s and the speed through the water at +1.5 s are each no lower than the control's. Give the size of any miss |
| **L3, a faster turn** (the orchestration's) | the turn gains in all three readings: at +1.0 s held; at +1.5 s, on T1 and on T2; and at +1.5 s on the rides that last, on T1 and on T2. A gain is a paired median above 0 with at least two thirds of the pairs turning further. If a sample has fewer than 10 pairs, read T1 and T2 together and say so |
| **L4, the stability report** (line 4) | 0 regressions against `fastRail` alone, by the project's rule, leaving the crouch apart (§3.5). Explain each one. `fastRail` itself went in with 4 regressions against 20 improvements, so if an arm misses only this line, say so and the orchestration decides |

- Meeting L3 but not L1, L1b or L2 is a trade, and it does not pass. Nor does fewer falls with a slower turn.
- Change no line after the first arm's row is read. If a line turns out to be badly put, say so beside its result.

### 3.5 The stability report

Run the full report for `moment` and for `height` once the bench jobs are done. You can read the bench while they run.
- **The address:** `--mode full --extra '&cueLater=on&plantFloor=6&legTwist=braced&fastRail=on&leanMetres=…'`.
- **Its reference:** 3.9v phase 2's report with `fastRail` alone, `<scratch>/39v/runs/p2/stab/full-on`. Two full reports
  side by side took 58 minutes there.
- **Why now:** it is the bench where 3.8d closed Compress's gap and where `fastRail` took its falls from 9 to 3 of 36. It
  also has normal on the same waves. So give there, for Compress: the falls, the turn against the reference, and the turn
  against normal's on the same rides. `../fast-rail/tools/stabcmp.py` compares two reports ride by ride.
- **The crouch's rides** change too, because the switch acts on both low stances. List them apart. They don't count
  against an arm, since a version to ride would act in Compress only.
- **Normal's, Snap's and the straight rides** must equal the reference's, frame for frame: the switch acts only on a lean
  asked in a low stance.

### 3.6 After the read

- **An arm passes:** run seeds 6 to 10, the control and that arm, on the same drives and lines. Say nothing about riding
  it before that.
- **None passes:** stop there. Say which line failed, where the added falls are (the roll at the release, above or below
  11.0 m/s, the lean at 50° or more), and what became of the gain. Don't try a new arm.

### 3.7 The checkpoint

`README.md` in this folder:
- **The answer first,** in a few plain lines, then the one table with the falls and the turn, then the rest.
- **Every number** carries its input, sample, time and frame, and a mark: [M] measured, [C] computed, [L] literature,
  [I] inferred.
- **What you didn't check,** and the edits How the Surfer Moves will need, listed and not made.
- **One small table with a line per ride** (`out/rides-p1.jsonl`): the class, the fall time, the marks above, the roll at
  the release. The scratch rows get cleaned, so this is what a later round can recount.

Commit, push, check the remote and stop. I review it, then the orchestration. Nothing goes to Vicente before its review.

## 4. Part 2: the stance table (not before my go)

The design's step 1 in full: normal, the crouch at a light pull and at full, Compress and Snap, on today's game, on the
straight ride, T1, T2 and the climbs, with the time into and out of each stance, the hand held, and a pump press each
second. I send its exact cells after the checkpoint, because the lean arms may change them. Prepare nothing for it yet.

## 5. What stays closed

The ankle tests (2026-12-11), the first turn (2026-12-12 and 12-14), 3.9w's yaw hand and the designed pivot, all by
Vicente's rulings. P2 (the face in the balance's picture) is set aside too, with no ruling on it. If a finding points at
one of them, report it and say so. Probe none of them.

## 6. Rules

- **The machine:** at most 4 game processes of yours at once and 8 in all, under `nice -n 15`, in the background. Check
  the load first. Stop only what you started.
- **Usage:** if your tools can read the plan's usage, check it before each stage. At 99 % of the weekly limit, start
  nothing more: commit, push and report. Never spend extra credits.
- **The worktree:** work only in the one named in the dispatch. Never write inside `.claude/worktrees/`, and never touch
  the main checkout.
- **Commits:** stage only your own paths, never `git add -A`, never `node_modules`, no bare `git stash`. End each with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Privacy:** before each commit, run the grep in the dispatch on the staged diff; it must print 0. Committed text has
  no local paths (write `<scratch>`) and never the local user name.
- **Pushing:** `git push origin "HEAD:refs/heads/claude/stance-step1"`, then check it with `git ls-remote`.
- **Commands:** Python with `-I`; quote globs in zsh, and write `"${r}:path"`, never `$r:path`; anything over about 2
  minutes in the background; `npx tsc --noEmit` after any change to a bench file.
- **Times:** run `date -u` in its own call before writing one.
- **Wording:** "the rider"; "Vicente" or "you" for the owner, never a gendered pronoun. Short sentences, plain words.
