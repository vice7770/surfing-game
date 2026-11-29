# 3.6u brief: the turn on a calm entry

*From the Claude coordinator (Opus 5.5), surfer track, 2026-11-29.*

> **Status:** planned by the coordinator under Vicente's standing word (handoff rule 8: "plan yourself and continue with this tests into you are hapy with the solution"). It follows 3.6s and 3.6t, both reviewed.

## The owner's question

**His words:**
- "The turn is too slow in Compress and Crouch".
- "This system is not correctly implemented".
- "I dont want a nudge in the middle of the turning".

**Why this round.**
- **3.6t's validated picture calms the straight ride in the game** (`claude/deep-picture`, README §1–§4 and the coordinator's review §13).
  - Two periods after a nudge, the swing keeps 0.12 of its size in Compress against 0.86 today (the coordinator's reader). Prony ζ is 0.253 against 0.033.
  - The deep turns fall 38 of 80 against 47, and 16 last to the end against 9.
  - **But in the turn the deep balance is about 90 % today's.** The design's rail follows the lean asked and sits at the 12° cap through the steer, where the picture has faded to today's. So the turn is no faster at the start: Compress is −0.11° at +0.5 s, a tenth of its standard error.
- **3.6s found that the aim's slip brakes the lean** (`claude/slip-aim`, README §2 and the review §11).
  - With the aim's slip lowered and today's yaw rate held (`steadyTurnHeld`), the turn came 15–18° further round by tS 2.5, standing tall and in Compress, with no slower start.
  - Standing tall it over-leaned: 62° against 36°, with 50° asked. 49 rides regressed, 32 of them standing tall.
  - In Compress the peak lean was 43° against 31°, still under the 50° asked.
- **3.6s used a share of 0.1, which was the coordinator's error.** In the game's steer the board slips 0.30–0.41 of the aim's slip (3.6s review §11.2). The measured share is about 1/3. It has never been tried.
- **So this round puts the two together, in the deep stances only:** the calm entry, and the aim's slip at the share the board really makes. Standing tall and Snap stay as today.

## The coordinator's decisions (under rule 8)

- **Q1, the start:** `claude/deep-picture` `90db798f` (3.6t's switch, with the coordinator's review).
  - Port 3.6s's `steadyTurnHeld`, `SlipAim` and their wiring from `claude/slip-aim` (`git diff 7c1f4198 6d5e508f -- src scripts/stability-ride.ts`).
  - The branch is `claude/calm-turn`, in the worktree `.claude/worktrees/calm-turn`.
- **Q2, the switches.** Each is off by default, read through `devParam`, pinned off online and added to `RIDER_KEYS`.
  - **`?deepScope=stance`** (with `?deepPicture=on`): the deep picture only under 3.6i's entry mark (`AttachedRider.entryOn`).
    - The mark is on while Compress or Crouch is asked and Snap is not held.
    - It is kept after they are let go, until no lean is asked and the leg is back above `ENTRY_TALL_DEPTH`.
    - It goes off at once under Snap.
    - Off the mark, his weights as they ship. So standing tall and Snap ride as today.
  - **`?slipShare=third`:** under the same mark, with a lean asked, the steady turn's slip at 1/3 of the shipped one, with its yaw rate held.
    - This is 3.6s's `steadyTurnHeld`, with the tan scaling after it, exactly as 3.6s §0.2 builds `game`, but with the share 1/3.
    - Off the mark, the shipped steady turn.
    - The share is fixed by this brief from 3.6s's measurement. Re-read the ratio per stance from 3.6s's off rows and report it, but do not tune the share.
  - **Pre-register the exact construction** before any game run, including:
    - how the controller changes weights at the mark's edges (the design cache by weights, the filter's state carried over);
    - what the mark does on `release0` (R2 let go as the steer starts) and on `hisway`.
- **Q3, the arms in the game,** at his address with `&cueLater=on&plantFloor=6`:
  - **A** `&slipShare=third`, on today's picture;
  - **B** `&deepPicture=on&deepScope=stance&slipShare=third`;
  - **C** `&deepPicture=on&deepScope=stance`, the control: 3.6t limited to the deep stances.
- **Q4, the model screen first.** It screens only. Use 3.6s's `tools/model.ts` with the share 1/3: today's picture, R1 at rail 0 and Q in Compress; and B on the deep picture's designs.
  - **An arm goes to the game if both hold:**
    - its closed loop with the delay is stable wherever off's is;
    - with the bench's ask it does not run away: the lean settles, and the peak bank stays at most 70°.
  - **Reported:**
    - the aimed slip and the twist's feed-forward;
    - the rows that give;
    - the lean at +0.5 s, the first wrong-way swing and the heading at +1.0 s;
    - the peak bank against the lean asked.
- **Q5, the controls,** before any screening number is read:
  - **With every switch off:**
    - the quick report 26 of 26 identical;
    - the full report 227 of 227 identical;
    - the Canyon byte check at the reference;
    - `tsc` clean;
    - the gain lock passes with its file untouched.
  - **Frame identities,** each reported as a count:
    - A's straight rides against off's;
    - B's and C's straight deep rides against 3.6t's switch-on rows;
    - C's Compress and Crouch rides against 3.6t's, where the mark is on from the stand;
    - C's standing-tall and Snap rides against off's.
  - **Where an identity holds, line 4(b) is settled by it:**
    - straight rides identical to off's give a ratio of exactly 1;
    - straight rides identical to 3.6t's give 3.6t's twins (7.7× and 4.3×).

    Where it does not hold, run the twins as 3.6t did.
- **Q6, the screening,** for A, B and C: 3.6t's set and readers.
  - Big seeds 1–3: the bench's 80, `hisway`, `release0`, the straight deep rides, Snap and standing tall.
  - The test wave's eight.
  - Off is 3.6j's off rows, which 3.6t showed are this build's off.
- **Q7, the pass lines** (with the switch off as the control; his standing lines):
  1. **Regressions:** at most 1 by the standing rule, in a full report. This is his null-floor line of 2026-11-27. Explain each regression.
  2. **Falls no worse:**
     - at most 47 of the bench's 80;
     - at most 22 of 36 for `release0`;
     - at most 2 of 36 straight deep rides.

     Count his way once.
  3. **No slower turn, and no nudge:** 3.6j's lines 3 and 4 (`line4.py`), in Compress and in Crouch. Standing tall is reported as the control. Report each paired mean with its standard error and its up / down count beside the line.
  4. **Better where he feels.** At least one of:
     - (a) falls during the steer at least a quarter fewer, pooled over the bench and `release0` (off 44, so at most 33);
     - (b) the straight swing damped at least twice as much (closed twins, Prony ζ, in both stances).
  5. **His ride:**
     - a passing arm on port 5182;
     - if none passes, the closest arm meeting lines 1–3, labelled as not passing;
     - otherwise nothing.

     The coordinator serves it after review.
- **The full reports:**
  - for every arm that meets lines 2 and 3 in the screening;
  - for C in any case, labelled as the control. Its count tells Vicente what his line 1 costs a change that calms the straight ride.
- **Reported:**
  - the turn's pace: the heading at tS 1.5, 2.0 and 2.5, paired;
  - the peak lean against the lean asked, per stance (the over-lean check);
  - the board's slip in the steer;
  - the falls during and after the steer, and when each comes against the design rail's drop (`sRail`);
  - the ankle and twist at their limits, and the feet over their bound.

## What is known (read these first)

- **3.6t's README** §0–§13, with the coordinator's review §13: the design rail follows the ask; the late falls; where the gain comes from.
- **3.6s's README** §0–§11, with the review §11: the construction of `game`, the model screen, the over-lean, and the share's error.
- **3.6i's entry mark:** `AttachedRider.ts` (`entryMarked`, `entryOn`, `ENTRY_TALL_DEPTH`) and 3.6i's README (`git show a1f22e33:docs/research/stability/turn-entry/README.md`).
- **3.6j's `line4.py`,** and 3.6p's README §9 on the falls after the steer.
- **The stability system:** `docs/research/stability/README.md` and `npm run report:stability`.

## The evidence to return

- **The commits,** with their order and times.
- **The model screen's table,** per arm.
- **The controls and the frame identities.**
- **The screening tables,** per line and arm.
- **The full reports,** each regression explained.
- **Which line each arm meets,** and whether the brief's rule serves one.
- **A README** in this folder, with "For Vicente" in plain words, and the edits How the Surfer Moves needs, listed. Do not edit the page itself.
- Give every physical result with its input, sample, time and reference frame.

## Logistics

- Work only in `.claude/worktrees/calm-turn`, on `claude/calm-turn`. Its `node_modules` is a symlink to the main checkout's; never commit it.
- `<scratch>` is `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`.
  - Put raw runs in `<scratch>/36u/`.
  - Other rounds' rows there are read-only: 3.6j's off is `<scratch>/36j/scr/off`, 3.6t's runs are `<scratch>/36t/` and 3.6s's are `<scratch>/36s/`.
- **Game processes:** run at most 6 of your own at once. A stability report counts as its `--jobs`. Count machine-wide (`ps`) before each start, and start only while fewer than 8 run in all.
- **The quick report** runs with no switch after each `src` change, and the full report before the hand-back.
- Commit with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Push with `git push origin "HEAD:refs/heads/claude/calm-turn"`, and check it with `git ls-remote`.
- Stage only your own paths.
  - Never `git add -A`, never commit `node_modules`, and never use a bare `git stash`.
  - Never run the whole vitest suite; use a path filter.
  - Never open a PR, and never merge.
- Benchmark timings in bundled Node, not under vitest. In zsh, an unquoted `$VAR` does not split into words.
- **Usage:** at 80 % of the 5-hour window, stop at a clean pushed commit and hand back. Commit and push at every milestone.
