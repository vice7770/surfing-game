# 3.9y: a later take-off cue, on the bench

**Work order** by Claude (Opus 5.5), the surfer track's coordinator, 2026-12-14, about 17:30 UTC.

- **Builder:** Opus 5.5 (`opus`) at high effort.
  - *Why high:* this is an arms measurement with an open mechanism, a stand the wave can carry against a lost stand.
    CLAUDE.md gives high for an implementation with open causes.
  - *Why no Fable:* the orchestration's order for this track today. Fable is at 95 % weekly.
- **Branch:** `claude/later-cue`, from Vicente's build, `claude/ride-look-legs` = `claude/fast-rail-main` = `b9a1e495`.
  - The coordinator merged in `claude/stand-falls` 38015e61: 3.9x phase 1's bench key `STANDROW`, its tools and its
    README. The merge commit is `e6d598b8`, and it touches only `docs/research/stability/`.
  - Since 3.9x's base `28d77bf7`, Vicente's build changed only the camera, the pad's sticks and the Wave Pool's water.
    R0 (§4.7) proves that this changes no bench row.
- **The scope is the bench first.**
  - The bench computes the cue itself (`carve-probe.ts` `stepRider`, near line 2567), so the arms below need no `src`.
  - If an arm truly needs `src` (`CUE_LATER_SPEED` is a const in `src/physics/takeOffCue.ts`), add an off-by-default
    parameter, and then:
    - with it off, the rows must be byte-identical (R0);
    - the tests and `npx tsc --noEmit` must stay clean;
    - the stability quick run must be unchanged against the braced baseline after each change;
    - the full run comes before review.
  - **The stability quick run is part of the evidence in any case** (`npm run report:stability`, against
    `docs/research/stability/baseline-quick.json`).
- **Nothing goes into Vicente's build or his address** without his word.

## 1. The owner's question

- **Rule 20,** Vicente's words, 2026-12-13: "I just want the surf balance work, it should be the priority for you.
  nothing else should be worked on", then "not just balance, the sharp turn and the work you have been doing is the
  priority. Balance with compress turns, speed loss. This needs to be solved and tested by you and me".
  - The orchestration agreed that the cue is within rule 20, because the stand starts the ride.
- **His answer,** 17:18 UTC on 2026-12-14, relayed by the orchestration: **"Yes, test the cue"**.
  - The question was "Test a later take-off cue on the bench?", sent with 3.9x's picture.
  - The question's text: "Falls right after you stand come mostly from the catch: the take-off cue lights while the
    board is still near the top of a wave that is leaving it."
  - It named the trade-off: on weak waves a later cue means no stand at all, instead of a stand that falls.
- **His main objective** (2026-11-30): more stability and more agility, never one traded silently. A later cue delays
  the ride, so the delay and the speed at +2 s are reported beside the falls (§4.6).
- **What 3.9x phase 1 found** (`claude/stand-falls` 38015e61, accepted by the orchestration at 17:16 UTC; `hisway`,
  seeds 1–20; 290 waves, 109 stands, 22 falls before tS 2.0):
  - by 3.5z's prone twin at 3.6 m/s, W 16, B 0, D 1, X 5: mostly the catch;
  - every stand whose twin holds 3.6 m/s lasts 2 s: 80 of 80;
  - under 4 m/s at the stand, 16 of 17 fall; at 4–5 m/s, 6 of 37; at 5 m/s or more, 0 of 55;
  - the falls stand near the top of the face (0.94), on 8°, nose up 6.7°, at 3.82 m/s. The lasting stands are at 0.79
    of the face, on 18°, nose down 15.5°, at 5.83 m/s;
  - Compress and the trim change nothing (22, 23 and 22 falls on the three drives);
  - from the cue to the stand takes 1.2 s on every stand.
- **The orchestration's finding at the cue** [M] (the twin's `tx` rows; W falls n 16 against lasting n 76):
  - **At today's cue the groups are the same:**
    - the twin at 3.64 against 3.66 m/s;
    - speeding up on 16 of 16 and 76 of 76;
    - face fraction 0.87 against 0.83;
    - 2.44 against 2.68 m ahead of the crest.
  - **They split after the cue.** The twin at the cue −0.3, 0, +0.3, +0.6 and +1.2 s:
    - W: 3.46, 3.64, 3.70, 3.67, 3.48;
    - lasting: 3.35, 3.66, 4.00, 4.39, 5.00.
  - **The acceleration** over the 0.3 s before the cue separates them only weakly: +0.55 against +1.08 m/s², with
    overlapping ranges.
  - **So** 4.0 m/s may already be the useful arm, with 4.4 and 5.0 kept for the cost side. A "speeding up" gate is a
    control only.
- **The question for this round:** does a cue that waits for a faster board, or for a board that has dropped in, turn
  today's falls just after the stand into lasting stands? And what does it cost:
  - lasting stands lost;
  - waves with no stand;
  - the ride after the stand;
  - the delay?

## 2. Prior work: read it first

- **3.5u,** `docs/research/new-rider/3.5/cue-later.md`:
  - The owner's ruling (2026-11-23): "Yes, cue later".
  - **Its method:** for a threshold X, t_X is the first frame after today's cue with `vW` ≥ X while today's cue is
    lit. The stand comes at t_X + 1/60 + 1.2 s.
  - It chose 3.6 m/s on its one reference wave, where every run's prediction landed at 4.4 m/s or more. 3.8 m/s was
    the fallback.
  - The cue is a plain AND with no latch.
  - On today's waves, 3.6 m/s lands the falls' stands at a median 3.82 m/s.
- **The background:**
  - 3.5t: the slow take-off is a stall after the crest passes.
  - 3.5z, `claude/take-off-stall` b66eb87c: the prone twin and its candidates.
- **3.9x,** in this branch: `docs/research/stability/stand-falls/`.
  - `REGISTRATION.md` holds the classes W, B, D and X, and their timing rules.
  - The README, §5–§8, holds the mechanism and the candidates.
  - Its tools are in `tools/`, and its jobs in `jobs.txt`.

## 3. Start and scope

- **The worktree:** `<scratch>/wt/later-cue` on `claude/later-cue`, made by the coordinator. `node_modules` is a link
  to the main checkout's. Never commit it.
- **In scope:**
  - `docs/research/stability/later-cue/`: the README, REGISTRATION, tools, jobs and outputs;
  - reading any source;
  - the bench, `docs/research/stability/carve-falls/carve-probe.ts`, behind one new key (the suggested name is
    `CUEGATE`). Unset, every existing row stays byte-identical (R0). Set, the key:
    - adds the arms of §4.2. Script variants, such as `hisway:cue4.0`, let all the arms of a drive share one process's
      water and twin;
    - writes prone rows, `pr`, for every board while it lies down, from today's cue − 0.5 s: each riding board until
      its pop, and the twin until it falls off or the trial ends. Each row holds `t`, `vW`, the pitch (+ nose up, the
      `p` rows' measure), the slope under the board (the `b` rows' `sl` measure), the face fraction, the metres ahead
      of the crest, and whether today's cue and the player's cue are lit.
- **Out of scope:**
  - `src`, except for the off-by-default parameter the scope at the top allows;
  - any hand in the solve;
  - the pop-up's code (`PUSH_TIME`, `LANDING_TIME`);
  - the turn and the water.
- **No browser, no server, and nothing on 5193.** Never add `?sound` to any address.
- **Runs:** at most 4 game processes at once, under `nice -n 15`, in the background. Other tracks share the machine.
- **Rows:** write them under `<scratch>/39y/`. The dispatch message gives the absolute path.

## 4. Fixed before any 3.9y row is read

Copy this section into `REGISTRATION.md` with the UTC time and the predictions of §4.4. Commit and push it before the
first run, as 3.9x did with c7dd75a3.

### 4.1 The rides

- **As in 3.9x:** the Canyon, Big waves on `vb`, and the address and keys of 3.9x's `jobs.txt` (Vicente's address,
  `&cueLater=on&plantFloor=6`, and `&fastRail=on`). Seeds 1–20, 8 s rides.
- **The drives:** `hisway` (primary), `compress:straight` and `none:straight`, each with every arm, and the prone twin
  on every wave.
- **The order:**
  1. a twin-only pass on seeds 1–10, which fixes P (§4.3);
  2. `hisway`'s arms;
  3. the other two drives' arms.

  3.9x took 71 min for three drives and the twin at 4 processes. Expect about 2 h for `hisway` and about 3 h more for
  the rest. Write `hisway`'s analysis while the rest run.

### 4.2 The arms (when a riding rider pops up)

- **A0, today:** pop on the first frame of the player's cue (3.6 m/s). This is the control, a rerun of 3.9x with the
  `pr` rows on.
- **A1, A2 and A3:** pop on the first frame at which today's cue is lit and the board's speed through the water
  (`speedThroughWater`, the cue's own measure) is at least 4.0, 4.4 or 5.0 m/s. This is a plain AND with no latch, as
  in 3.5u.
- **A4, dropped in:** pop on the first frame at which the player's cue is lit and the riding board's nose is down by at
  least P° (§4.3). It is read on the riding board itself, at the frame of its pop.
- **No stand:** if an arm's condition is never met while the rider lies on the board, the wave counts as "no stand".

### 4.3 The dropped-in gate

- **Where the measure comes from:** the `tx` rows carry no pitch, so the new `pr` rows supply it. Before its pop, a
  riding board is the twin: the same rider, lying down, on the same water. In A0 the rider pops at today's cue, so only
  the twin's rows show what a board that waits does after it.
- **The threshold P** is fixed from the twin's `pr` rows on seeds 1–10 only, by this rule. P is the largest whole
  degree of nose down that the twin reaches within 1.0 s after today's cue on at least 90 % of the `hisway` waves whose
  3.9x stand lasted.
  - Write P into the registration as a dated amendment before any arm runs.
  - Seeds 11–20 are the test half. Report both halves.
- **Logged, not gated:**
  - the slope under the board;
  - the acceleration over the 0.3 s before each frame (the "speeding up" control).

### 4.4 Predictions, from 3.9x's rows only, before any 3.9y row

- **For each `hisway` wave and each X** (4.0, 4.4, 5.0), from the twin's rows:
  - t_X;
  - the predicted stand time, t_X + 1/60 + 1.2 s;
  - the twin's `vW` there, and whether the twin is still attached.
- **The "speeding up" gate,** as a prediction-only control: the acceleration over the 0.3 s before ≥ +1.08 m/s².
- **The caveat:** the twin's rows do not say whether today's cue is lit, so the runs decide.

### 4.5 The outcomes, per wave and arm

- **Each wave is one of:**
  - lasting: stood, with no fall before tS 2.0;
  - fall: `fellAfterStand` < 2.0;
  - no stand.
- **For each stand:**
  - its delay against today (this arm's stand time less A0's, on the same wave);
  - its speed through the water at the stand and at tS 2.0;
  - its face fraction at the stand;
  - its fall by 8 s, if any;
  - its 3.9x class at 3.6 m/s, read against this arm's own stand time, so that a fall which moves from W to B shows.

### 4.6 The lines (each arm against A0, on the same 290 waves per drive; `hisway` decides)

- **L1, falls within 2 s:** at most half of A0's.
- **L2, lasting stands lost:** at most 4 of A0's lasting stands become a fall or no stand.
  - Name each one.
  - Count how many come from today's 4–5 m/s band (31 on `hisway` in 3.9x).
- **L3, no new 2–8 s falls:** on the stands kept by both, the falls between tS 2.0 and 8 s do not increase. Name every
  new one, and give the strict count of new ones beside the net change.
- **The trade-off line** (reported, with no threshold): stands lost to no stand, split by today's outcome.
  - A fall that becomes no stand is the trade Vicente weighs.
  - A lasting stand that becomes no stand also counts in L2.
- **Agility, beside the lines:** the delay and the speed at tS 2.0, as paired medians with their ranges.
- **An arm passes** on `hisway` if L1, L2 and L3 all hold.
  - The recommendation is the passing arm with the shortest median delay. If none passes, say so.
  - Report the other two drives the same way.

### 4.7 Controls

- **R0:** A0's `hisway` and twin rows, less the `pr` rows, equal 3.9x's (`<scratch>/39x/runs/on/`) on seeds 1–5 step for
  step. Stop on any difference.
- **R1:** a second reader recounts the transition tables and L1–L3 from the raw rows, with a script that did not make
  the tables.
- **R2:** one twin per wave, the same in every arm.
- **R3:** no arm pops before today's cue, and every pop meets its arm's condition on its own frame.

## 5. Reports beside the reading

- the predictions of §4.4 against the measured stands;
- the "feet under water" check by arm;
- where each arm's stands are: the metres ahead of the crest and the face fraction.

## 6. The evidence to return

A README in `docs/research/stability/later-cue/` gives:
- **for each arm and drive:**
  - the transition table against A0 on the same 290 waves (lasting, fall, no stand to lasting, fall, no stand);
  - every lasting stand lost, named;
  - L1–L3 and the trade-off line;
- **for each kept stand:** its delay, its speed at the stand and at +2 s, and its face fraction;
- **the 3.9x classes per arm;**
- **the controls** R0–R3, and the predictions against the measurements;
- **the stability quick run.** If `src` changed, the full run too;
- **every number marked** [M] measured, [C] computed, [L] literature or [I] inferred;
- **what you did not check;**
- **the edits How the Surfer Moves will need,** listed and not made.

Commit the tools and jobs. Push, check the push with `git ls-remote`, and stop.

## 7. Checkpoints

- **Before the first run:** the registration, with the predictions, is pushed. You need not wait for an answer.
- **Before the arms run:** P's amendment is pushed.
- **At the end:** stop. The coordinator reviews the round, then the orchestration, which puts it to Vicente with a
  picture.
- **Stop at once** on a failed control and report it. Change the registration only by a dated amendment that the
  coordinator accepts before it is used.
- **A build** of a passing arm is a `src` switch, off by default, and needs Vicente's word.

## 8. Rules

- **The worktree:**
  - work only in the worktree the coordinator made for you;
  - never write inside `.claude/worktrees/`;
  - never switch branches or reset the main checkout.
- **Commits:**
  - stage only your own paths, never with `git add -A`;
  - never stage `node_modules`, and never use a bare `git stash`;
  - end every commit with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Privacy:**
  - before each commit, grep the staged diff with the command the dispatch message gives. The count must be 0;
  - committed text holds no local paths: write `<scratch>`;
  - never write the local user name into a committed file.
- **Pushing:** push with `git push origin "HEAD:refs/heads/claude/later-cue"`, and check it with `git ls-remote`.
- **Commands:**
  - run Python with `-I`, and quote globs in zsh;
  - run anything over about 2 minutes in the background;
  - run `npx tsc --noEmit` after any bench change.
- **Timing:** run `date -u` in its own call before writing any time.
- **Wording:** in new text, write "the rider". Write "Vicente" or "you" for the owner, never a gendered pronoun.
- **Usage:** start no run once the weekly figure passes 99 %.
