# Round 3.9j brief: the turn round — a quicker turn and turn back that keep his speed

*Claude coordinator (Opus 5.5), surfer track, 2026-12-09, dispatched at about 01:48 UTC under his overnight words (relayed by
the orchestration session). The builder is Opus at high effort: an implementation with open causes (`CLAUDE.md`). The plan,
with the diagnosis and every source, is the work order `docs/superpowers/handoffs/2026-12-09-work-order-turn-round.md` on
`claude/ride-everything` (`99a29313`). Read it first, all of it. This brief is the builder's part of it.*

## His words (2026-12-09, relayed)

- "1. turn is too slow, lacks agility 2. the wave doesnt provide speed besides the initial catch 3. needs to turn faster in
  compress, and turn back to the other direction or no wave will be ridable." He adds that the surfer "loses all speed
  and cannot keep it, either because the turn is to slow or the board physics takes to much speed from drag".
- "just test big waves ignore medium for now."
- "im going to bed can you do this tests and the changes that need to be made."
- "after step 3. can you do the 4. each is fixes you dont need my feedback."

## Where you start

- **Branch** `claude/turn-round`, new, from `claude/wave-hold` `355b78df`. That is W1b's interim head, checked by the wave
  track and the coordinator: the ride build `90ce1544` plus W1b's tools and tables, with no `src` change. W1b's later
  commits will be docs and tables only. Merge them when the coordinator says they have landed.
- **Worktree:** the scratch worktree the coordinator names, detached at that commit. The app refuses writes inside the
  main checkout's `.claude/worktrees/`. Push with `git push origin "HEAD:refs/heads/claude/turn-round"` and check it with
  `git ls-remote`.
- **His address,** "today": `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb`.
  For the stability report that is `--extra '&cueLater=on&plantFloor=6&legTwist=braced&flows=three&deckHollow=dry&barBreak=vb'`.

## W1b's interim, today's wave, Big (checked against `docs/research/canyon-bar-break/hold/runs/` on `355b78df`)

These numbers are a reference for today's wave; the round's own control is on `vb`.
- **The 1 s full-stick turn from tS 1,** the course change toward the steer by tS 2, p50:
  - none 9.6–10.2°, Snap 9.6–9.9°, Compress 4.8–6.0°, Crouch 4.1–4.5°;
  - peak yaw 62–68, 50–60, 34–35 and 31–32 °/s.
- **The reversal** (the stick reversed at tS 2.0):
  - the board's yaw turns back after 0.42–0.53 s (none, Crouch, Compress) and 0.22–0.25 s (Snap);
  - the ground track turns back after 0.63–0.88 s;
  - in that second the course goes on the old way by 5–12° (Crouch, Compress) and 17–21° (none, Snap).
- **His way:**
  - over the ground 10.0 / 10.5 / 9.6 / 7.5 / 5.7 m/s at tS 1–5;
  - his share of the local wave height is 0.49 at tS 1, then 0.07–0.20 from tS 2;
  - 11 of 18 stand in the white at tS 1.
- **The held line** (seed 1, W1's gain 2.5, 17 lines a cell):
  - passes: tall 3 at ψ 50° and 1 at 60°; Compress 2 at 50° and 8 at 60°;
  - the tall lines mostly fall on balance;
  - **the held ψ is 29–42° against the 50–60° asked**, with the stick at full lock on 39–57 % of samples (the orchestration
    session's read). A gain of 5 does not change that.
- **The drag over the load** is 0.04–0.15 on the held lines: 0.15–0.66 of 3.9a's Savitsky reference. It is not too big.
- **The work order's §4 on today's wave:** the line fails and the drag is in the band, so it is not case D. Gravity falls
  below the drag in the third second (case W's pattern), but the bot cannot reach the asked ψ even at full lock. **So
  holding a line across the face is part of the turn problem.** The case is read on `vb` when W1b's `vb` runs end.

## The tools already on the branch

- The 1 s and 2 s bench turns, the reversal bench and his way, with switch arms: 3.8u's `entry-pace/entry-probe.ts` and
  3.8v's `quick-lean/` (`jobs.txt`, `tools/queue.py`, `tools/bench.py`, `tools/build.sh`). 3.8o's
  `reverse-turn/reverse-probe.ts` defines the reversal bench. W1b's `REVERSE=1` drives are in its tooling (`b487548b`).
  Reuse them; do not rebuild them.
- W1b's `docs/research/canyon-bar-break/hold/`:
  - `hold-ride.ts` with `hold-tap.ts`: the report's own ride process with a read-only tap for the face share, the
    distance from the breaking front, and the speed budget per 0.25 s bin;
  - `bot-probe.ts`: the held line, his rider placed standing 2 m ahead of the curl;
  - `budget.ts`: 3.8h's speed budget, through the water;
  - `hold_report.py`: its tables.
- The stability report, `npm run report:stability` (`docs/research/stability/README.md`).

## Two phases: the machine is shared tonight

- **Phase 1, now.** The wave track's W1b runs continue unattended until about 03:45 UTC. Its pipeline counts every ride
  process (`stability-ride`, `hold-ride`, `bot-probe`) and waits for free slots.
  - Do now:
    - the branch;
    - part B's port, with `npx tsc -b` and the touched tests;
    - the byte check with every new switch off, as short sim checks (about a minute each, at most 2 at once);
    - the registration of parts A, B and C.
  - Run no ride, bench, bot probe or stability report.
  - Hand back to the coordinator when phase 1 is done, and wait.
- **Phase 2, on the coordinator's message** that W1b's runs are done. Then at most 4 game processes, none started while
  the machine runs 8 or more. The stability report runs alone with its 4.

## What to do

Write `docs/research/stability/turn-round/REGISTRATION.md` before any Canyon row: the arms, the drives, the seeds, the lines
(below, unchanged), and every reader's definition. Commit and push it. Commit and push after each part.

### Part A: what is built, on the new wave (no code change)

- **Arms:**
  - A0, today;
  - A1, `&reverseDip=sink-pace-compress`;
  - A2, `&entryPace=pace-compress`.
  - Not A1 with A2: 3.8v found them worse together on these legs.
- **Drives,** Canyon B Big under `vb`, seeds 1–3 × 12 periods:
  - b1: the 1 s full-stick turn from tS 1.0, held to tS 5. Every stance (none, Compress, Crouch, Snap), left and right,
    with straight twins.
  - The reversal bench: 1 s one way then 1 s the other, both orders, every stance. Also 2 s each way.
  - b2: the 2 s turn.
  - His way: Compress from 0.2 s, the trim forward until 4.4 m/s, with a 1 s turn, and reversed.
- **The tap:** load W1b's `hold-tap.ts` first in every Canyon process, as `hold-ride.ts` does. Show once, on b1 seed 1,
  that the ride's rows are unchanged by it.

### Part B: the forward stance with the early exit (3.9b, 3.9e; his rule 14)

- **The port** (phase 1). Merge `claude/exit-early` `ee08b86c`. Its code is `fc2541b5`: `?stanceFwd`, `?carveRelease`,
  `?exitEarly`.
  - A trial merge conflicts only in `src/main.ts`, the online pin list. Keep both sides' pins.
  - `npx tsc -b`, the touched tests, and the short byte checks with every new switch off.
  - In phase 2, first: b1 seed 1's rows equal to the base, and the quick stability report's `rides.jsonl` equal.
- **Re-register 3.9e's arms** on his address and `vb`, with 3.9e's eased release (0.3 s, linear, centred on the release):
  - X0, today, eased;
  - X2, `&exitEarly=x2`;
  - X2r, X2 with `&reverseDip=sink-pace-compress`;
  - X1, `&exitEarly=x1`, only if X2 fails, to tell the stance from the exit.
- The lines are this brief's, not 3.9e's.

### Part C: the line on the face (3.9h)

For today and for each arm that passes the stability lines of part A or B:

- **C1, the held line.** `bot-probe.ts` as W1b ran it (ψ 50° and 60°, for 3 s, standing tall and in Compress), on `vb` Big.
  - Also run it with `&flowW=kinematic` added. The rider is placed standing, so the broken catch on that water should not
    matter. If he cannot stay up there either, report that as its own finding.
  - Report the held ψ (p50, p10–p90) and the share of samples at full lock per arm. This is how far each arm lets him hold
    a line across the face.
- **C2, the S-line.** The dev autopilot (`scripts/ride-report.ts`) builds only the old rider, so extend `bot-probe.ts`
  instead. Add a new driver beside the held line; the held line's rows must not change.
  - The rider is placed as in C1, at ψ 50° toward the peel.
  - Below 0.2 of the face, a full-stick turn up it. Above 0.6 of the face, or 1.2 s after the turn started, a full-stick
    turn back down. The stick is released between turns. Compress is held. Ride to tS 8.
  - Run it on both waters.
- **Per ride,** over the ground and through the water:
  - the speed at tS 1–8;
  - the share of time above 0.3 of the face;
  - each turn's heading change, its time, and the share of speed kept through it;
  - how the ride ends.

### Part D (only in case D): nothing to build

The coordinator sends the water-physics advisor the force terms. Do not change the drag.

## The lines (registered in the work order's §6; quote them, do not change them)

Seeds 1–3 first. An arm that passes is run again on the held-out seeds 4–5.

- **Stability:**
  - S1: on the 36 Big Compress 1 s turns, no more balance falls than today, and at most 9.
  - S2: no ride that lasts today falls, in any stance, straight rides included.
  - S3: no group of the stability report has more balance falls than today.
    - The full report on `vb`, against today's on `vb`. Use W1b's run if the coordinator gives you its file; otherwise run
      A0's full report once, as a scratch baseline.
    - The report on the project's default build, against the project's baseline.
    - List and explain each regression under `CLAUDE.md`'s three rules.
  - S4 (rule 5): Compress falls count at 3.5–4 m/s or more.
  - With every switch off, the base frame for frame; `tsc` clean; the touched tests passing.
- **Agility:**
  - G1: the paired Compress heading toward the steer by tS 2.5, the run-on counted, with a median ≥ 0. A faster turn is
    +3° or more, with two thirds of the pairs up, and no stance's median below 0.
  - G2: the heading at +0.5 s and +1.0 s after the stick, paired.
  - G3, the turn back. On the reversal bench, measure:
    - the time from the reversal until the board turns the new way (the yaw rate across to the new side, staying there
      for 0.1 s), for the board's yaw and for the ground track;
    - the heading the new way at +0.5 s and +1.0 s.
    - Faster means Compress at least 0.1 s sooner on the median, with no stance slower.
  - G4, the line on the face, reported: C1's held ψ and full-lock share per arm, and W1's pass counts.
  - The peak yaw rate is reported, not judged.
- **Speed:**
  - V1: on every bench, the paired speed through the water and over the ground at tS 3, 4 and 5, with the median no lower
    than today's.
  - V2: C2's ground speed at tS 5 and tS 8, and its time above 0.3 of the face, higher than today's on the median.
    Shormann & in het Panhuis 2020 give 6.2 m/s into a bottom turn, 5.7 m/s in a cutback and 7.3 m/s as the mean top
    speed: a reference, not a line.
- **Ready for his ride:** S1–S4, G1 and V1, on seeds 1–3 and on seeds 4–5.

## The limits

- **Every change behind a switch that is off by default.** No default, baseline or merge into another branch. Never write
  or move the project's `baseline-*.json`.
- **Physics only** (rule 2): no hidden motor, no added push.
- **Leave these alone:** `RAIL_RANGE`, `TURN_RADIUS`, `LEAN_IN_RATE`, the ankle's range and the twist's torque. Widening
  them is his.
- **Scope:** his three points, nothing beyond them. The paddling round is a later round.
- **Between tracks:** propose no change to the face or the drag. If your numbers point there, say so in the hand-back.
- **No dev server and no browser.**
- **Usage:** stop starting runs if the coordinator says the weekly limit has passed 99 %.
- **Raw rows** stay in the session scratchpad folder the coordinator names, not in the repository.
- **Committed text** has no local paths, names or e-mail addresses. That includes job files: use a placeholder for the
  scratchpad. The repository is public.
- **Staging:** stage your own paths only. Never use `git add -A`, and never stage `node_modules`; the worktree's
  `node_modules` is a link.
- **Commits** end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Time:** if the round would run past about 6 hours of wall time, finish parts A and B on seeds 1–3 first, and report what
  remains.

## Hand back

- **After phase 1:** the port's commit, `tsc` and the tests, the short byte checks, and the registration's commit.
- **After phase 2,** `docs/research/stability/turn-round/README.md`, with [M] and [I] tags:
  - per part and arm, each line's verdict and its numbers;
  - the regressions, each explained;
  - the controls (byte checks, the tap check).
- **A log entry per arm,** for his morning note:
  - what changed, and its switch;
  - the measured effect on speed, turn rate, the time to turn back, and falls;
  - the address to ride.
- Your last commit and its push check.
- **What the numbers call for next.** Use the work order's §7, and check its §10 before proposing anything.
