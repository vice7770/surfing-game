# 3.9w gate 0: would a sooner turn bring boards back near the wave with speed, with the fast-turn hold on?

*Work order from Claude (Opus 5.5), coordinator, surfer track, 2026-12-14 (drafted about 12:15 UTC; sent at
Vicente's answer of about 13:25 UTC, at about 13:30 UTC). The builder runs on `opus` at high effort: the job is measurement and a replay under
rules fixed here, plus a probe whose method needs care. It is not a root-cause hunt, and it uses no Fable (Fable is at
95 % of the week, and the orchestration's review asked for a check that costs none).*

## 1. The owner's question
- **His ride on the fast-turn hold** (`?fastRail=on`, 2026-12-14 about 10:41 UTC): "Turns hold better."
- **What the hold leaves** (3.9v phase 2's rows, reread by the coordinator and recounted by the orchestration). It saves
  31 sharp turns at speed. All 31 fall later, 30 of them slowly (under 6 m/s), at a median 6.2 s after the stand. They
  sit 13.5–15 m in front of the crest from 3 s on, on flat water, with the nose 13–20° from straight at the beach.
  Keeping pace with the crest needs about 45–50°. With the hold on, none of the 119 turn rides still standing at 4 s is
  within 6 m of the crest at 8 m/s or more.
- **3.9w, proposed:** make the turn over sooner, on top of the hold. That reopens two items Vicente closed:
  - the first turn's timing ("Stop here", 2026-12-12);
  - the rail's lag behind the lean, which is the ankle's command ("ankle tests end", 2026-12-11).
- **His answers** (button picks, about 13:25 UTC, relayed by the orchestration, with the stall picture):
  - **"Yes, check first"** to "Reopen the first turn's timing, to make the turn finish sooner on top of the hold?". The
    option read: "A check runs first on Opus, using no Fable: a replay read two ways and, if they disagree, a forced
    sooner turn on the bench. A design follows only if boards come back near the wave with speed; the result and the
    model choice come to you first."
  - **"Yes, add it"** to "Add the fast-turn hold to your build?". The hold is now in his build (§2).
- **What his word reopens.** "Stop here" (2026-12-12) and the ankle (2026-12-11) are reopened for this check. The design
  waits for the gate's result and his choice of model.
- **Gate 0 is the check.** Before any design, it asks whether a turn 0.6–1.0 s sooner brings boards back near the wave
  with speed, with the hold on.
- **The record it starts from:** 3.9h's replay (`origin/claude/climb-back`, README §3.3, §3.6 and §3.7;
  `tools/replay.py`), on 42 climb rides of 2026-12-11 without the hold. Rides back within 6 m of the crest at 8 m/s or
  more:

  | reading | count |
  | --- | --- |
  | the turn 1.0 s sooner, with the change of speed left in place (soft) | 17 of 42 |
  | the same with no falls | 33 |
  | the turn's own loss of speed moved earlier with it (strict), at each ride's own delay | 2 |
  | strict with no falls | 8 |
  | a turn under 0.6 s sooner | almost nothing |

  The soft reading alone would pass whatever the truth, so this gate reads it both ways.

## 2. Start and scope
- **Branch** `claude/turn-sooner` from `claude/fast-rail-main` 1834de33:
  - it is main b2625340 merged into fast-rail 0bc120bd;
  - 5193 serves it with his address + `&fastRail=on`;
  - with the switch on, its seed-1 bench rows equal 3.9v phase 2's `on` rows as text;
  - it is now his build too: at his "Yes, add it" the orchestration fast-forwards `claude/ride-look-legs` to it, and his
    address gains `&fastRail=on`. The stability baseline does not move.
- **Directory:** `docs/research/stability/turn-sooner/`.
- **In scope:** bench runs, readers, the replay, and the probe, only if §3.5 calls for it, written in the bench script.
- **Not in scope:**
  - **`src`:** nothing in it changes. If the probe seems to need `src`, stop and ask.
  - **Other work:** no servers, no browser, nothing on 5193, no Fable, no design.

## 3. Fixed before any row is read (copy into REGISTRATION.md with the time, before the first run)

### 3.1 The rides
- **The bench:**
  - the bench script is `docs/research/stability/carve-falls/carve-probe.ts` on this branch, built as 3.9v phase 2
    built it;
  - the jobs follow `docs/research/stability/fast-rail/jobs-p2.txt`: the same full address, Big waves, the Canyon with
    `vb`, seeds 1–5 and 8 s rides, under the T1 settings that file uses;
  - the environment matches that file (`PITCH=on,PLACE=on`, plus whatever the climb rows need to carry the `s` and
    `c` rows, step 4).
- **The drives:** `hisway:climb` and `hisway:climb1`, 3.9h's climb drive as the bench carries it (`carve-probe.ts`
  about lines 571–574). They ride his way: Compress from 0.2 s after the stand, and the trim forward from the stand.
- **The arms:**
  - **on:** `&fastRail=on`, the game as he plays it since about 13:25 UTC;
  - **off:** the same address without the hold, the game as it was until then.
- **The rows.** Confirm the climb rows carry what `climbread.py` reads: the `s`, `c`, `b`, `f`, `o` and `bd` rows, as
  3.9h's `climb-probe.ts` wrote them. Where a field is missing, adapt the reader, never the game, and disclose it.
- **The sample** on each arm is the first climbs labelled by 3.9h's `tools/climbread.py`: the first step below a fifth
  of the face. Copy the reader from `origin/claude/climb-back`. 3.9h found 42 of 52 on 2026-12-11's waves.
  - The waves have changed since: `canyonMiddle=shifted`, `climbUnder=on` and others are in his address now.
  - So the off arm is not expected to repeat 3.9h's counts. Report it beside them.

### 3.2 The replay
- **The rule** is 3.9h's `tools/replay.py`, unchanged.
  - **The model:** a point on the wave's travel line from the label, using the ride's own yaw rate and change of speed,
    with 1/30 s steps.
  - **Arrived:** back within 6 m of the crest after the farthest point, before vW drops under 6 m/s, within 4 s of the
    label.
  - **Back with speed:** arrived at 8 m/s or more.
- **The doses:** read every one from 0.2 s to 1.2 s in 0.2 s steps for the picture. The gate reads 0.6 s and 1.0 s.
- **The three ways:**
  - **soft:** 3.9h's `delay` with a fixed shift. The heading moves earlier, and the change of speed stays at its own
    time.
  - **strict:** `delay` + `dvmoved`. The change of speed moves earlier with the turn.
  - **middle:** only the carve's share moves with the turn. That is the change of speed from the label to the ride's
    own `tk`, 3.9h §3.3 and §3.6. After the turn the change of speed stays at its own time. State how you fill the
    frames between the shifted `tk` and the ride's own `tk`.
  - **The middle reading is reported only.** It decides nothing.
- **Falls:** each reading is made with the arm's own falls, which is the decision. It is also made with 3.9h's `nofall`
  as an upper bound, reported only.
- **The check:** run the replay with nothing changed against the measured rides, on each arm. Two thirds called right
  is the bar. Also report it on the rides that stood 4 s, since a fall is "neither" by construction.

### 3.3 The line
- The line is a fifth of the on arm's labelled first climbs, rounded up: 9 if there are 42.
- It is read on the on arm with its own falls, at 1.0 s.

### 3.4 The decision, in this order
1. **Soft under the line:** stop. No design is needed for a sooner turn.
2. **Strict at the line or over:** the design may follow.
3. **Only soft at the line or over:** the probe (§3.5), after the coordinator's word at checkpoint 1.

The 0.6 s readings say whether the plan's aim is enough: 0.6 s sooner, which would put keeping pace at 1.6 s or less
from full lock. They decide nothing on their own.

### 3.5 The probe (only if §3.4 calls for it)
**Why** [I]: a sooner turn that the game makes itself replaces both replay models with the water's own answer.

**The rides.** A second pass over the on arm's labelled first climbs: the same seeds and crests, with `&fastRail=on`.

**The hand.** The bench's yaw hand inside the solve, `HANDS=yaw`, 3.9q phase 16 (`carve-probe.ts` about lines 81–91).
- Its moment enters the solve's right-hand side through `AttachedRider.coupleYaw`, so the water's added mass and the
  rider share it. Never use `applyImpulse`: it skips the added mass. That error cost 3.9q phases 13–15 (consult log,
  2026-12-11).
- From the label, it commands the ride's own yaw rate `shift` s later, read from the first pass.
- It closes the gap to the ride's own heading `shift` s later, θ_own(t + shift). The first gap is closed over at most
  0.2 s. Report the gap at the label.
- No hand acts on speed or roll, and no test hand acts on the rider. The water decides the speed.

**The doses:** 0.6 s and 1.0 s.

**The count.** Use the replay's own rule on the probe's measured rows: the rule `replay.py` uses for its check, at
8 m/s or more. The same line and §3.4 apply.
- A probe at 1.0 s under the line means stop: if a forced sooner turn brings nothing back, no design is needed.
- Also report L1's form: within 6 m of the crest at 8 m/s or more, 4 s after the stand.

**What to report on the hand:**
- its moment about the world's up, p50 and p90, against the rider's own yaw push on the same rides;
- the gap at the label.

**A skid is not a sooner turn.** Report the slip angle through the forced turn against the ride's own at the same
phase of the turn. If the p50 slip is more than 3° over the ride's own, add an arm where the bank hand (`HANDS=yaw,bank`)
also brings the rail sooner, with the ride's own rail angle `shift` s later as its target. Report both arms.

**Controls:**
- **P1.** Each probe ride equals its on-arm ride, sample for sample, until the hand starts.
- **P2.** Dose 0: the hand follows the ride's own heading with no shift. It must reproduce the on arm's counts within
  one ride, and its speeds within 0.2 m/s at 1, 2 and 3 s after the label. This checks that the hand itself costs no
  speed.

### 3.6 Controls for the runs
- **R1.** Each on-arm ride equals its off-arm ride, sample for sample, until the hold first acts. This is 3.9v phase 2's
  control.
- **R2.** The replay's check, §3.2.
- **R3.** Report the off arm's measured arrivals and replay table beside 3.9h's published ones. A difference is
  expected (the waves changed); describe it.

## 4. What to measure besides the gate
- **The time from full lock to `tk`,** p50 on each arm. On 2026-12-11's rides 3.9h's ledger gave 2.20 s, the number
  L3 of the plan is set against.
- **Each arm's sample:** rides labelled, stood the 4 s from the label, fell, stalled.

## 5. The evidence to return
1. **The rows:** where they are in scratch, the jobs file, and the tools copied from `climb-back`, each adaptation
   disclosed.
2. **The tables, per arm:**
   - the sample;
   - the measured arrivals;
   - the replay table: nothing changed, the ride's own delay, the doses 0.2–1.2 s × soft, strict and middle × own falls
     and no falls;
   - the line and the decision by §3.4.
3. **The controls,** R1–R3, plus P1 and P2 if the probe runs.
4. **The probe's table, if it runs:** each dose, and each arm if the bank arm runs; the hand's moments; the slip.
5. **A JSON for the picture:**
   - the on arm's dose curves, soft, strict and middle;
   - the line;
   - the probe's points, if any;
   - the off arm beside them.

   The coordinator has the picture drawn.
6. **The record files:** `README.md` and `REGISTRATION.md` in the directory, with every number labelled [M], [C] or
   [I].
7. **The edits How the Surfer Moves needs,** listed, not made: it lives on `claude/ride-everything`.
8. **The stability report:** not needed if `src` is untouched; say so.

## 6. Checkpoints
1. **After the runs, the controls and the replay:** stop and send the readings and the decision by §3.4. Do not run the
   probe before the coordinator's word. You may write the probe's code while the runs go.
2. **After the probe, if any:** stop and send.

The coordinator checks each report against the rows. The orchestration reviews the gate's result before anything goes
to Vicente.

## 7. Rules
- **The work tree.** Work only in the worktree the coordinator made for you. Never write inside `.claude/worktrees/`.
  Never switch branches or reset the main checkout.
- **Commits:**
  - stage only your own paths, never with `git add -A`, and never stage node_modules or a bare `git stash`;
  - end every commit with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Privacy:**
  - before each commit, grep the staged diff for local paths, the local user name and e-mail domains (the dispatch
    message gives the exact command); it must count 0;
  - committed text holds no local paths: write `<scratch>`;
  - never write the local user name into a committed file.
- **Pushing:** push with `git push origin "HEAD:refs/heads/claude/turn-sooner"` and check it with `git ls-remote`.
- **Commands:**
  - run Python with `-I`, quote globs in zsh, and run anything over about 2 minutes in the background;
  - the full test suite is not needed (nothing in `src` changes); `npx tsc --noEmit` is, if the bench script changes.
- **Timing:** run `date -u` before writing any time.
- **Wording:** in new text, write "the rider". Write "Vicente" or "you" for the owner, never a gendered pronoun.
- **The replay's labels:** 3.9h marked its dose and its check as added after the rows were read. Here they are fixed
  before, so say that.
