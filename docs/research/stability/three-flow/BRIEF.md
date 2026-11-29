# 3.6z brief: Vicente's three-flow surfer, part 1 (the judge, the reactions, and the plan's way in)

*From the Claude coordinator (Opus 5.5), surfer track, 2026-11-29.*

> **Status:** planned by the coordinator on Vicente's words in the side session (2026-11-29, about 20:40–20:58 UTC),
> relayed to the coordinator and checked against that session's transcript:
> - "(a) Physical body";
> - "send it to the coordinator to plan the round";
> - "lets implement it now as well if possible".
>
> **3.6y is running beside this round** (`claude/plan-library`, 6 game processes). Its question is this model's first
> box: can a plan be chosen from what the surfer senses at the stick? Two surfer builders run at once, on his standing
> word to run options in parallel (2026-11-28). They share no files.
>
> Port 5183 serves B′ and C (`claude/less-stick`), and port 5177 serves 3.6i (`claude/turn-entry`). Do not touch those
> worktrees, or `plan-library`, `turn-search` or `movement-sources`.

## The owner's model (his words, from the side session)

- **"The balance should not be inside the movement flow, instead seperate from it calculating if the user is still in a
  valid value."**
- **"The surfer will not interfere with the players movement and the balance function. Instead will react to it in a
  simple way, like putting its arms in certain way or touching the wave for balance. All this small details that help
  without affecting the play but also helps with realism."** He added: "REAL SURFERS LOOK AHEAD".
- **His two photos** of deep real turns, one with an arm up and one with a hand near the water, are labelled "Balance
  closed maxed the suffer doesnt fall". At the limit, he must not fall.

**Three flows, kept apart:**
1. **Movement.** The stick's lean goes to the picture, which plans the turn. Then come the feedback, the ankle and
   twist, the body and board, and the water and fins. The new position goes back to the picture.
2. **Balance, apart.** It only judges. It listens to changes of position and computes a ratio, shown on the bar. Past
   the balance value, he falls. At the limit, he does not.
3. **The surfer's reactions.** The arms, a hand to the wave, the head looking ahead, the trunk's fold. They are drawn
   only, react to the movement and the balance, and never push back.

**He chose (a), a physical body.** The body stays physical, with the ankle, the twist and the hip across. The feedback
follows a lean planned for the turn, with small corrections under it. The balance is only the judge.

**Read these first:**
- The comparison page (private): https://claude.ai/artifact/3SyHUqYdJfuA29vg44R3bf (read it with the Artifact tool's
  read action, if you have one).
- The hand-off note: `/Users/vicentealmeida/Library/Application Support/Claude/side-session-notes/local_9cf069a6-e4f1-4aa4-b2ff-224c856bc03a/balance-loop-handoff.md`.
- The sources doc: `docs/research/new-rider/surfer-movement-sources.md` on `claude/movement-sources` `d6ae69e8`. Read
  it with `git show`; do not check that branch out.

## What the record says about the movement box

- **3.6j:** with the balance's steady-turn aim taken out, the board turned 16–55° less. The turn as it ships comes from
  the aim (`steadyTurn()`).
- **3.6i E2:** a planned lean on today's picture added falls.
- **3.6l:** the aim goes to the finished lean at once and brakes its own lean.
- **3.6x** (`claude/turn-search`, README §3, §4, §11):
  - A searched plan on four channels lasts and turns further than standing tall on 6 of 6 falling Compress cases. The
    channels are the two commands, plus the asked lean and twist that feed the aim.
  - One fixed plan per side is not enough.
  - The plans were found with the aim in place. They are corrections to today's controller.
- **3.6y** (running) asks whether such a plan can be chosen at the stick.

So the movement box is the hard part, and it waits for 3.6y. The judge and the reactions do not.

## The coordinator's decisions (under rule 8)

### Q1, the start and the switch

- **The branch:** `claude/three-flow`, from `claude/turn-search` `ac4a4433`. Its `src` is 3.6x's `e0947722`: today's
  game plus the probe-only planned-turn hook.
- **One switch, `?flows=three`.** It is off by default and pinned off online, carried and parsed like the others
  (`RIDER_KEYS`, `main.ts`, `SurfZoneRunner`). Name it differently only if the code's conventions demand it, and say so.
- **With the switch off, the game is today's, frame for frame.**

### Q2, Part A: the judge (his flow 2)

1. **Map the judge in the code.**
   - Find the fall test (the page's step 9: separation in `endStep`, `this.attached = false`, the capture point along
     the felt vertical) and the bar (`AttachedRider.balanceReserve`, `AttachedRider.ts:3359`).
   - For the new surfer standing, `balanceReserve` is the least of the capture point's margin, the grip left and the
     knees left.
   - Say what each reads: the physical state, or the balance controller's estimate.
   - Say whether anything the judge computes feeds the movement: the commands, the reference, the gains. Give line
     numbers.
2. **"At the limit he must not fall."** From saved rows, with no new rides: 3.6j's off rows and labels, and 3.6x's
   rows.
   - **Every balance fall:** the reserve just before it, which of its limits ended the ride, and whether any fall is
     called while the judge still has room.
   - **Deep leans:** the deepest leans along the felt vertical that stand, against the photos' deep carves. The sources
     give a real bottom turn about 1.4 g and about 55°.
   - **The calls:** "the judge only judges" (yes or no, with the lines), and "a fall comes only past the limit" (yes or
     no, with the counts).
3. **The fix rule.** If the judge reads the controller's estimate, or feeds the movement, make it read the physical
   state, or stop feeding it, under the switch only. Otherwise change nothing in Part A.

### Q3, Part B: the reactions (his flow 3), drawn only

- **Under the switch**, draw the surfer's reactions on the drawn body:
  - **The arms.** Extend today's drawing-only arm carriage (`?armCarry`, `PhysicalMode.ts` around :598 and :1333).
  - **The head looking ahead** into the turn.
  - **A hand toward the wave** in deep leans toward the face, when the face is within reach.
  - **The trunk's fold** with the stance.
- **What it reads:**
  - the stick;
  - the rider's state;
  - the judge's reserve;
  - the plan, when one runs.

  Until a plan runs in the game, the asked turn (the stick's eased lean) stands in for the plan. It reads the plan, not
  only the position, because real reactions lead.
- **The timing comes from the sources** (`surfer-movement-sources.md` §8):
  - **The arm** rises 0.04–0.3 s before the rail bites, in 16 of 28 turns. It is often absent in bottom turns (clips
    12–15), and comes with or after the rail in re-entries (17–19).
  - **The gaze leads:** 50 of 50 frames in clip 29, and 8 of 8 in clip 27.
  - **The brace:** `engine-target.md` on `claude/the-record`, L227–231.
- **Use the sources' numbers** and say where each comes from. Where a source is missing, choose a plain default and
  mark it as yours.
- **It must never write to the physics.** With the switch on and off, the simulation is identical frame for frame:
  - the physics rows of the byte check are identical;
  - the quick report is identical to `baseline-quick.json`.

  Only the drawing differs. A unit test checks this on a ride.
- **The look is his to judge.** Give the coordinator the dev-server command and two or three addresses that show a turn
  in Compress and in Crouch. The coordinator serves them for him.

### Q4, Part C: the movement (his flow 1), designed now and built after 3.6y's verdict

1. **Write `DESIGN.md`.** Map his flow 1 onto the code, function by function: the stick → the picture's plan → the
   feedback (`PredictiveController.tick()`) → the clamps → the body, the board and the water. Compare two forms:
   - **C1: the plan rides on today's aim.** This is option D, which 3.6x and 3.6y test. The plan's lean and twist enter
     the asked lean and twist, and its commands add before the clamps.
   - **C2: the aim is out of the command path,** and the plan gives the reference. It needs new plans, because 3.6x's
     were found with the aim in place.

   For each form, give what changes in `tick()` and `steadyTurn()`, what 3.6j, 3.6i and 3.6l predict, and what plans
   and runs it needs.
2. **Build the plan's way in, under the switch.**
   - A planner at the stick's first control tick past the deadband. It reads the controller's own inputs on that tick,
     the same as 3.6y's features.
   - It chooses a plan from a library, stored as JSON data, and runs it through 3.6x's hook (`PlannedTurn`).
   - With an empty library, the switch's movement is today's. Unit-test that.
3. **Do not load a library or choose C1 or C2** until the coordinator sends 3.6y's verdict.

### Q5, Part D: the ride, after 3.6y's verdict and when the machine is free

- **The coordinator sends the verdict and the library to use.** Then run, with the switch on:
  - the full stability report;
  - 3.6x Part 2's three lines on the 36 Big Compress turns (balance falls ≤ 9 of today's 19; a paired heading median
    ≥ 0; no lasting ride lost);
  - the test wave.
- **Report against those lines,** and call nothing a pass. The pass rule for a new design is Vicente's.

### Q6, the controls

1. **The build:** `npx tsc -b` is clean; the gain lock passes 5 of 5, with its file unchanged; the named unit tests
   pass.
2. **With the switch off:** the byte check is at the reference, and the quick report has 26 of 26 lines identical to
   `baseline-quick.json`. The full report (227 of 227) runs before the final hand-back.
3. **With the switch on, Parts A and B only:** the physics rows are identical to the switch off (as Q3).

## Logistics

- **No game processes while 3.6y runs.** It uses 6 of the 8 the machine allows, and he may be riding. That rules out
  benches, reports and byte checks. `tsc`, unit tests on one ride, and reading saved rows are fine. The coordinator
  messages you when 3.6y is done; after that, use at most 6.
- **The worktree:** `.claude/worktrees/three-flow`. Its `node_modules` is a symlink to the main checkout's.
- **Tests:** run vitest with a path filter, for example `npx vitest run src/physics/plannedTurn`, because `--dir src`
  finds nothing in a worktree.
- **Hand back twice:**
  - **First, when Parts A and B and C's design and plumbing are done** (an interim hand-back, so he can see the
    reactions). Wait there for the coordinator's message with 3.6y's verdict.
  - **Then, after Part D.**
- **Usage:**
  - At 80 % of the 5-hour window, stop. Commit mergeable work with notes and hand back.
  - At 80 % of the weekly window, finish the current part and hand back.
- **The network:** if a push fails, keep working and retry later.
- **Commits:**
  - Each ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/three-flow"` and verify with `git ls-remote`.
  - Stage only your own paths. Never `git add -A`, never commit `node_modules`, never a bare `git stash`.
- **Effort: high.** It is an implementation with open causes: the judge's map, the reactions' design and the movement's
  form.
- **Living docs:** list the edits How the Surfer Moves needs. Describe the three-flow model there as a switch until
  Vicente accepts it. The coordinator applies the edits.
- **Every physical result** carries its input, sample, time and reference frame.
