# 3.6m brief: the measured picture

*From the Claude coordinator (Opus 5.5), surfer track, 2026-11-28.*

> **Status:** planned with Vicente on 2026-11-28. He chose option B on How the Surfer Moves ("Plan option B", about 19:00 UTC) and took every recommendation in two rounds of questions ("Use all recommended", twice). He then said **"Yes, start 3.6m"** at about 19:37 UTC. One Opus builder at xhigh runs it from this commit.

## The owner's question

**His words:**
- 2026-11-25: "The turn is too slow in Compress and Crouch".
- 2026-11-27, after riding 3.6i's combination: "This system is not correctly implemented".
- 2026-11-27: "I dont want a nudge in the middle of the turning".

**How this round came about.**
- 3.6l (consult log `c97c0a4f`) found that the lean's pace is the balance's own aim, on its own picture. Every faster design of its kind turned the board further the wrong way first.
- The only faster lean that picture allows runs through the ankle at its range and the hips' twist holding the nose. 3.6d measured the picture getting exactly those two channels wrong.
- 3.6e fitted the picture to the board's measured response, then stopped before building a balance on it: its question 4 was never reached.
- This round builds that balance and tests it, first on the models, then in the game.

## His decisions

**Round 1:**
- **Q1, what the round builds on: 3.6e's frozen fits.**
  - **Per stance,** it takes the fit with the smaller error on the unseen nudges (Big seeds 4–5):
    - for Compress (0.514 of today's picture's error) and standing tall (0.411): the registered fit, set (c);
    - for Crouch (0.443): the speed-following fit, set (c), the only fit that passed there.
  - A balance designed on it is checked on the models first (Part 1 and the gate), then built in the game behind a switch that is off by default (Part 2).
  - Nudges during the bots' turns check whether the straight-ride fit still holds once the board is on its rail. They are read, not fitted, and decide nothing.
- **Q2, what the balance takes from the new picture: two arms.**
  - **`loop`:** the estimate (the Kalman filter), the prediction and the gains come from the fitted picture. The aim, `steadyTurn`'s steady turn for the lean asked, stays today's.
  - **`full`:** all three, the aim included.
  - **Unchanged in both:**
    - his address's weights (`DEFAULT_WEIGHTS` with `riderBody: 'two'` and `plantFloor: 6`);
    - the stick's ask;
    - the senses' 0.1 s delay;
    - the muscles;
    - the ankle and twist limits.
- **Q3, the stances:** all three, each with its own fit, reported apart. They are standing tall (0 m), Compress (0.30 m) and Crouch, which is the tuck (0.45 m with `deepen=on`).
- **If no arm passes the gate,** the round stops and reports. The next round would then be a physical refit, on his word: all five seeds, its numbers kept physical, tested on fresh seeds.

**Round 2:**
- **Q1, the gate:** the five checks under "The gate", below. 3.6d's measured board is a warning only, because it matched the game in only 2 of 38 sets.
- **Q2, the pass lines:** 3.6l's lines 1–3, a new line 4 for the swing, and his ride (under "The pass lines", below). Halving the falls is reported, not required.
- **Q3, who and where.**
  - **One Opus builder at xhigh.**
    - `CLAUDE.md` puts an implementation with open causes at high, and a hard root-cause question at xhigh or max.
    - The coordinator chose xhigh because the design runs on a fitted picture with some inertias at zero, which can make it ill-conditioned, and because the round builds into the game.
  - **The start** is `claude/lean-speed` `7c1f4198`.
    - It is the surfer track's latest game, with every earlier switch (3.6h–3.6j) off.
    - So it is the game 3.6e's fits describe: 3.6l's full report has 227 of 227 rides identical to the baseline.
  - **The branch** is `claude/measured-picture`, in the worktree `.claude/worktrees/measured-picture`.
  - **The switch** is `?picture=loop|full`, off by default and pinned off online.
  - **The order:**
    - pre-register first;
    - then Part 1;
    - then Part 2, only for a passing arm;
    - stop at 80 % of the 5-hour window, at a clean pushed commit.

    Codex reviews alongside, from the plan in the consult log. The coordinator reviews before anything is served.

**What waits for a later round:**
- the physical refit, and a picture measured in the turn (Codex's "longer route");
- the falls after the steer;
- Crouch's knee strength before the steer;
- the water's deep-rail mode (3.6k);
- option C, more switches on today's picture (not recommended).

**His standing rules:**
- "The turn is not to be limited."
- No hidden motors.
- No bound widened: a binding bound goes to him as a finding.
- The bots ride his way.

## What is known

### The board's measured response (3.6d–3.6g)

**3.6d's kicked twins** (`docs/research/stability/response/`).
- **The sample:** Big seeds 1–3; `none|compress|crouch:straight`; open-loop ankle and twist nudges at tS 1.0–2.5; the model's signs.
- Per ankle command, the game's board rolls 2.75 times as much as the picture's, and yaws 2.05 times as much, 44° earlier.
- Per twist command, it slips 3.88 times as much.
- After an open ankle nudge, its yaw rate reaches −0.38 rad/s per rad within 3 ticks in Compress, where the picture says +0.007.

**3.6e's fits** (`docs/research/stability/board-fit/`, README §3–§4).
- **What is fitted.** Multipliers on `plantAt`'s own quantities:
  - the water's 12 scales;
  - the board's roll and yaw inertias, `Ix` and `Iz`;
  - the body's `J`;
  - the twist's `kt` and `ct`;
  - the legs' and the trunk's yaw inertias, `lower` and `upper`.

  They are fitted per stance and speed bin to the open twins' 8 mechanical states over 1.0 s.
- **The speed bins (m/s):**

  | stance | bin 1 | bin 2 | bin 3 |
  | --- | --- | --- | --- |
  | Compress | [4, 8.7) | [8.7, 10.1) | [10.1, ∞) |
  | the tuck | [4, 8.5) | [8.5, 10) | [10, ∞) |
  | standing tall | [4, 9.2) | [9.2, 10.4) | [10.4, ∞) |
- **The held-out read** (Big seeds 4–5, read once). The table gives set (c)'s median error as a ratio to the shipped picture's; the bar was 0.5.

  | stance | registered fit | speed-following fit | the bin's own mean response |
  | --- | --- | --- | --- |
  | Compress | 0.514 | 0.540 | 0.483 |
  | the tuck | 0.545 | 0.443 | 0.401 |
  | standing tall | 0.411 | 0.474 | 0.404 |

  The bin's own mean response is close to every fit, so no single plant per bin does much better.
- **Closed with today's design** (3.6e Q3; pooled sets on Big seeds 1–5; Prony on Ω, the model's −r, over 1.5 s):
  - the fitted pictures ring at the game's frequency, within 0.15 Hz, and barely decay (table below);
  - set by set, the waveform is not reproduced: the error is 0.70–0.93 for the chosen fits, against a bar of 0.6.
- **The numbers are not physical.**
  - Some inertias run to their bound at 0: Compress's `Iz` in its lowest bin, and its `J` and `lower` in its two upper bins.
  - The water's scales reach ×10–36 above 8.7 m/s.
  - The speed-following fit's middle Compress bin, which is not chosen, puts the slip's scales at ±10⁶.
  - **Expect an ill-conditioned design, and report it.**
- **Question 4** (§0.6: a design on the fitted plant) was never run. This round runs it first.

**3.6f and 3.6g:** no single physical term closes the gap, neither the feet's lever nor the body's own inertia. With the water free, the fit trades `J` against the water (3.6g's review, `215caf8a`).

**Codex** (consult log, 2026-11-27, "How the Surfer Moves review"):
- B is a longer route.
- The twins are impulse data from straight rides. Before relying on the response in a turn, check it with load and rail near the turn's entry, apex and release.
- This round reads that check (Part 1, item 5). It decides nothing.

### How damped the swing is today

0 means the swing never dies out. **On its own picture**, today's balance's least-damped closed-loop mode, with the delay, is damped:
- 0.66–0.69 at rail 0;
- 0.48–0.57 at the schedule's 12° cap.

That is over all three stances at 6, 7, 8 and 9.5 m/s (`closedLoop`, `leastDamping`; 3.6l's `diag.json`).

On the other boards:

| today's balance, closed on | Compress | Crouch (the tuck) | standing tall | how it was read |
| --- | --- | --- | --- | --- |
| the fitted picture (the chosen fit) | 0.072 | 0.083 | 0.127 | 3.6e Q3: Prony on simulated kicks, pooled sets |
| 3.6d's measured board (S0) | −0.051 | −0.014 | −0.078 | 3.6l's `board.md`: Prony, 55 bases |
| the game (closed twins) | 0.033 | 0.054 | 0.057 | 3.6e Q3: Prony on Ω; 91, 80 and 115 sets; Big seeds 1–5 |

- On S0, A2's gains give +0.279, +0.230 and +0.169 (3.6l). So gains that S0 calls damped exist.
- **The read-outs differ:** some are the closed loop's eigenvalues, others Prony on simulated or game responses. Say which each number is.

### Earlier attempts (read these first; do not repeat them)

- **3.4a** put the body's own inertia `J` in the picture (`riderBody: 'two'`). On recorded rides it cut the lean row's one-step error about threefold. He rides it.
- **3.5w** (consult log, 2026-11-23) built flat-water rows at the board's ridden attitude.
  - They restored the weathercock, but halved the roll terms.
  - Designed on them, the gains rose to 1.5–2 times shipped: Compress's bank gain was 3.2–4.0, against 1.4–2.2.
  - The turn reference asked for 23–45° of wrong-way sideslip at a 21° lean.
  - They were dropped. That is why gate check 5 exists.
- **3.5v–3.5y** gave `plantFloor=6` (he rides it) and the speed tapers.
- **3.6a part 2:** no plant identified from the game's own ticks passed its own controls, so the gain lock stays at 5–8 m/s.
- **3.6b:** `?turnGains=firm` halved ρ while a lean was asked. 30 rides regressed, and the board turned away further first.
- **3.6h:** `?wobbleNotch` on the ankle row calmed the deep wobble. At its closest it had 13 regressions.
- **3.6l** (`claude/lean-speed`, README) left:
  - its gate harness (`lean-speed/tools/`);
  - its finding, on today's picture: every faster design of its kind turns the board further the wrong way first.
- **No fitted picture has ever been wired into `src`.** `predictiveBalance.ts` carries no 3.6e note.

### The code (`claude/lean-speed` `7c1f4198`)

**`predictiveBalance.ts`:**
- `plantAt` (:713), `design` (:1235), `closedLoop` (:1381), `leastDamping` (:1420) and `steadyTurn` (:1573).
- `scheduledDesign(speed, depth, rail, weights)` (:1499) builds the design at a knot and caches it by its weights. So a new weights field gives the new picture designs of its own.
- `PredictiveController` (:1713) has `blend()` (:1828) and `tick()` (:1910).
  - **The knots `blend()` mixes:** 8 at a time, from
    - `SCHEDULE_SPEEDS`, 4–12 m/s every 0.5;
    - `SCHEDULE_DEPTHS_DEEP`, [0, 0.195, 0.3, 0.45];
    - `SCHEDULE_RAILS`, from `RAIL_ANGLES` [0, 10, 15, 20, 30, 40]°. The game's rail is capped at 12° by `SCHEDULE_RAIL_CAP`.
  - **It already keeps separate blended slots** (`plan`, `tall` and `free`). That is the pattern for `loop`'s two designs.

**3.6e's `buildPlant(v, depth, rail, m)`** (`board-fit/fitLib.ts:40`):
- It applies the multipliers through `plantAt`'s own options. With every multiplier 1 it is his plant, bit for bit (`shippedPlant`).
- **The fits:** `board-fit/results/fit/fit-<stance>.json` (registered) and `results/fit-ltv/fit-<stance>.json` (speed-following). Set (c)'s values are in `results/final/fit-summary.md`.
- The parameters in `isLog` are fitted in log space.

**The switch pattern** is 3.6j's:
- `turnFirstSwitch` (`src/game/PhysicalMode.ts:1591`), read through `devParam`;
- `SurfZoneConfig.turnFirst`;
- `RIDER_KEYS` in `scripts/stability-ride.ts` (:241).

**3.6d's probe** (`response/response-probe.ts`):
- `TWINS=<script>,…` sets twins beside each script's rider.
- Kicks come at tS 1.0, 1.5, 2.0 and 2.5 (`KICK_TIMES`): open and closed, ankle and twist.
- A turn script such as `compress:left` steers from tS 1.0 for 1.0 s. So its kicks fall at the turn's entry, middle and release, and after it.

**The readers:**
- 3.6e's `heldout.ts` (`predErr`) and `closures.ts`;
- 3.6d's `responseLib.ts`, `analyse.ts` (`ring`, Prony) and `response.ts`;
- 3.6l's `lean-speed/tools/`: `check.ts` (which replicates `PredictiveController`), `ship.ts`, `diag.ts`, `cand.ts` and `board.ts`.

## Part 1: the designs and the check, on the models (no game change)

1. **Put the fitted picture in `src`,** behind a new weights field. It changes nothing until the switch reads it.
   - **The values:** per stance, set (c) of the chosen fit (above). Copy them from the JSON into a table in `src`, with a test that the table equals the JSON.
   - **At the schedule's knots:**
     - **speed:** each knot takes its own bin, by that stance's edges. Knots below 4 m/s take the lowest bin, and his plant floor stays.
     - **depth:** standing tall is at 0, Compress at 0.30 and Crouch at 0.45. The 0.195 knot interpolates between standing tall's and Compress's at its own depth (0.65 of the way). It interpolates in 3.6e's parameter space: in log where `isLog`, linear for the water's scales.
     - **rail:** every rail knot takes the same multipliers.

     Another rule may be pre-registered, before any design is read.
   - **The identity control:** with every multiplier 1, every design equals the shipped one bit for bit.
2. **The designs:** `design` with his weights unchanged, at every knot the gate and the game use. For `full`, the aim comes from the fitted picture; for `loop`, from today's.
   - Report the gains beside today's at each gate point.
   - Report every design that is ill-conditioned or fails.
3. **Controls first.** Reproduce:
   - 3.6e's Q3 closures (today's design on the fitted picture, as above);
   - 3.6l's harness on today's picture.
4. **The gate** (below), per arm, stance and speed.
5. **The turn nudges.** They run with the switch off, and can run beside items 1–4.
   - **The probe:** 3.6d's, with `TWINS=none:left,none:right,compress:left,compress:right,crouch:left,crouch:right`, on Big seeds 1–3, PERIODS 12, his address, knobs off.
   - **The read:** each picture's open-loop prediction error, by 3.6e's `predErr`. Evaluate each picture at the kick's own speed, depth and rail.
   - **Per kick time:** entry (1.0), middle (1.5), release (2.0) and after (2.5).
   - **The window:** 3.6e's 1.0 s, cut where the base ride falls.
   - Give 3.6e's straight-ride numbers beside it.
   - It is reported, and decides nothing.

## The gate (pre-register it before any design is read)

**An arm passes** when all of these hold in every stance at 6, 7, 8 and 9.5 m/s:
1. **It damps the swing on the fitted picture.**
   - The least-damped closed-loop mode with the delay (`closedLoop`, `leastDamping`, 6 ticks) has damping of at least 0.3, at rail 0 and at the schedule's cap.
   - 3.6e's closure on simulated kicks (Prony) is reported beside it.
2. **It still settles on today's picture:** the same mode's damping is above 0, at rail 0 and at the cap.
3. **No slower lean, and no more wrong-way swing.** This is on the fitted picture with the bench's ask, using 3.6l's harness with the fitted picture as the board. It is judged against today's balance on the same picture:
   - the body's lean at +0.5 s is at least as large;
   - in the first 0.5 s, the most negative yaw rate is no larger;
   - in the first 0.5 s, the least heading change toward the steer is no larger.
4. **Within the body's limits.** On the same runs, and against today's balance on the same picture, each of these happens no more often:
   - the ankle at its clamp;
   - the twist at its 100 N·m clamp;
   - the ankle's torque over the feet's bound (load × half-width).
5. **For `full`, the aim is possible.** The steady turn for the bench's largest ask at that speed:
   - holds within the ankle's range, the twist's clamp and the feet's bound;
   - asks for slip of the same sign as today's aim, and no larger.

**3.6d's measured board, a warning.**
- Each arm is also closed on S0 (`lean-speed/tools/board.ts`).
- An arm with damping at or below 0 there is named a risk.
- It decides nothing, because it matched the game in only 2 of 38 sets.

**If no arm passes:** stop, commit, push and hand back the gains, the gate's table and why each arm fails. Nothing is built.

**If one or both pass:** commit and push the study and the gate's table before building, so the coordinator can check them while you build. Every passing arm goes to the game.

## Part 2: the build and the test (only for a passing arm)

**The switch.**
- `?picture=loop|full` (`SurfZoneConfig.picture`) is read through `devParam`, as 3.6j's `turnFirstSwitch` is. Add `picture` to `RIDER_KEYS`. That keeps it off by default and pinned off online.
- **With the switch off, the ride is unchanged:**
  - the byte check is identical;
  - the quick and full reports are identical;
  - `tsc` is clean;
  - the gain lock (`npx vitest run src/physics/stabilityGains`) passes, with its file untouched.
- The gains move only behind the switch. The lock moves only when Vicente accepts.

**Pre-register** before any game run, and commit it:
- the arms as built;
- the lines and your readers;
- your predictions from the models.

Later changes go in only as dated amendments that fix a bug. Commit each one before the numbers it governs are read.

**Screen** with 3.6j's and 3.6l's tools: `turn-first/first-probe.ts`, `run.py`, `line4.py`, `quantities.py` and `measure.sh`, and 3.6i's `screen.py`, `release.py` and `side.py`. Extend the probe for the new switch.
- **The screening set,** on Big seeds 1–3: `none|compress|crouch:left|right`, `hisway:left|right`, `release0:left|right`, `compress|crouch:straight` and `snap:left|right`. Add the test wave's 8.
- **The extra set:** `none|compress|crouch:long`, `none|compress|crouch:rev` and `release0.2|0.4|0.6:left|right`.

**The swing in the game** (line 4).
- Run 3.6d's probe with the arm on: `TWINS=compress:straight,crouch:straight,none:straight`, on Big seeds 1–3, reading the closed twins.
- Read them as 3.6e's Q3 read the game (Prony on Ω).
- Off is 3.6d's own rows, because the switch-off game is identical. They are archived in `response/runs/twins.tar.gz`, and whole in the coordinator's `scratchpad/36d/twins/`.

**Full reports.** Run `npm run report:stability` with the two bundles from this branch, as 3.6j §0.5 ran them, with `&picture=<arm>`:
- for each arm that meets lines 2–4 in the screening;
- otherwise, only if one meets lines 2 and 3, for that one, labelled "closest, not passing";
- and once with no switch.

Run the quick report with no switch after each `src` change, as `CLAUDE.md` requires.

## The pass lines (with the switch off as the control)

1. **Regressions:** at most 1 by the standing rule, against `baseline-full.json`, each explained.
   - Name `big:s2:w16:crouch:left` as on the edge if it appears.
   - Standing tall and Snap rides count.
2. **Balance falls no worse than today,** split into during the steer ([1.0, 2.0) s) and after it:
   - the bench's 80 deep steer rides: at most 47;
   - `hisway:left|right` on Big: at most 19 of 36;
   - `release0:left|right` on Big: at most 22 of 36;
   - `compress|crouch:straight`: at most 2 of 36.

   Halving is reported, not required.
3. **Turns no slower, and no nudge.** These are 3.6j's lines 3 and 4, read by `line4.py`, as 3.6l's brief sets them out.
   - Over the 80, the mean paired change in `course05` and in `course10` is at least 0.
   - In each stance:
     - on the rides standing at tS 2.5 in both, the mean paired heading change toward the steer from tS 1.0 to 2.5 is at least 0;
     - on the rides standing at tS 3.0 in both, the mean paired largest heading change toward the steer from tS 1.0 to 3.0 is at least 0.
   - Report `hisway:left|right` beside Compress.
4. **The swing dies out sooner** (new; write the reader before any number).
   - In Compress and Crouch, the median damping of the closed twins on straight rides (Big seeds 1–3; Prony on Ω) is at least twice off's, on the same seeds and scripts.
   - Pooled over seeds 1–5, off's damping today is 0.033 in Compress and 0.054 in Crouch.
   - Standing tall is reported.
5. **His ride.**
   - A passing arm is served on port 5177. If both pass, the second goes on 5178.
   - If none passes, the closest arm that meets lines 2 and 3 is served, labelled as not passing.
   - If none meets them, nothing is served, and port 5177 keeps 3.6i's build (`claude/turn-entry` `a1f22e33`).
   - If the gate stops the round, nothing is built or served.

   The coordinator serves it after the review.

**Reported, deciding nothing:**
- standing tall's swing, and the straight swing (3.6h's measure);
- the turn nudges (Part 1, item 5);
- the lean and the rail at +0.5 s and +1.0 s, by stance and his way;
- for the arm and for off:
  - how often the ankle sits at its range during the steer;
  - how often the twist is at its clamp;
  - how often the feet's torque is over their bound;
- the held turn (`:long`):
  - its falls by stance, during and after the steer;
  - the rail at +0.5, +1.0 and +1.5 s;
  - which way the falls go;
- the release offsets;
- which way the remaining falls go (`side.py --convention geometric`);
- Snap;
- Crouch's dips before the steer.

## The evidence to return

- **Part 1's tables,** each with its input, sample, time and reference frame:
  - the identity control;
  - the gains beside today's;
  - the gate's table per arm, stance and speed;
  - the S0 warning;
  - the turn nudges.
- **If built:**
  - the pre-registration commit;
  - the screening tables per line;
  - the swing's damping;
  - the full reports, with each regression explained;
  - the byte check, `tsc` and the gain lock;
  - the switch-off identity.
- **A README** in this folder (`docs/research/stability/measured-picture/README.md`), with the findings, the predictions against the result, and "For Vicente" in plain words.
- **The living doc.** List the edits How the Surfer Moves needs in the hand-back. The coordinator applies them on `claude/ride-everything`. The stability README and baselines should not change; if they must, say why.

## Logistics

- Work only in `.claude/worktrees/measured-picture`, on `claude/measured-picture`. Its `node_modules` is a symlink to the main checkout's; never commit it.
- Commit with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Push with `git push origin "HEAD:refs/heads/claude/measured-picture"`, and check it with `git ls-remote`.
- Stage only your own paths.
  - Never `git add -A`, never commit `node_modules`, and never use a bare `git stash`.
  - Never run the whole vitest suite. Inside a worktree, use a path filter, for example `npx vitest run src/physics/predictiveBalance`.
  - Never open a PR, and never merge.
- Run at most 8 game processes at once, counted machine-wide before each start.
- Benchmark timings in bundled Node (`npx rolldown file.ts -o out.mjs --format esm`), not under vitest.
- At 80 % of the 5-hour window, stop at a clean pushed commit and hand back.
