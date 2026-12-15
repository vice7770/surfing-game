# 3.9z: the balance with Compress and the turn at full stick, with the rider's water as one candidate cause (phase 1: measure)

**Work order** by Claude (Opus 5.5), the surfer track's coordinator, 2026-12-15.
- **Dispatched** at about 11:24 UTC (cd812bce).
- **Re-aimed** at about 11:30 UTC at Vicente's word, relayed by the orchestration (§1).
  - This version replaces the first one.
  - The first one asked mainly what the rider's water costs in speed. That question is now third, behind the balance and
    the turn.
  - No registration was committed under the first version. The registration under this version (§6) says whether
    the builder had seen any count before writing it.

- **Builder:** Opus 5.5 (`opus`) at high effort.
  - *Why high:* this is a diagnosis with open causes, and it only measures. CLAUDE.md gives high for diagnosis.
  - *Why not Fable:* rule 19 would put hard root-cause work on Fable at xhigh. The orchestration's order for this
    round is Opus, because Fable's weekly limit is at 95 % and the all-models limit at 97 %. Both reset at 14:00 UTC
    on 2026-12-15.
- **Branch:** `claude/rider-water`.
  - It starts from Vicente's build, `claude/ride-look-legs` c885add4.
  - The coordinator merged in `claude/later-cue` 41100224: the latest bench, with 3.9x's `STANDROW` and 3.9y's
    `CUEGATE`. The merge commit is fdccb475, and it touches only `docs/research/stability/`.
  - c885add4 is b9a1e495 plus Codex's pool (merge 60bc4662) and the revert of Codex's Canyon water. On the
    orchestration's full stability run, its 231 ride rows are byte-identical to b9a1e495's. So the 3.9w, 3.9x and
    3.9y rows describe today's game. R0 (§6.8) checks this for the bench before any new row is used.
- **Scope: phase 1 measures.**
  - No change to `src`. Nothing goes into Vicente's build or his address.
  - The stability report is not needed in this phase, because no `src` changes (as agreed for 3.9x).

## 1. The owner's question

- **His words,** about 11:20 UTC on 2026-12-15, sent with W5's chart and relayed by the orchestration: "are you under
  the idea that the speed and standing up on the board are related? The speed is one issue related to the wave speed
  that provides, balance needs to be worked on. As you know compress balance and turning speed need work. What are you
  doing and what are the next plans".
- **The orchestration's reading:**
  - Forward speed is the wave's push. That is a separate issue for the wave side, and W5 is parked.
  - The take-off is not his topic now.
  - The surfer round works on **the balance with Compress** and **turning speed**.
  - "Turning speed" means how fast the board turns at full stick, plus the speed it keeps through the turn.
- **Rule 20,** his words of 2026-12-13: "I just want the surf balance work, it should be the priority for you. nothing
  else should be worked on", then "not just balance, the sharp turn and the work you have been doing is the priority.
  Balance with compress turns, speed loss. This needs to be solved and tested by you and me".
- **Rule 12,** his words of 2026-12-02 (about 09:56 UTC): "I recommend maintaining a low, compressed athletic stance
  with knees bent and weight centered—and yes, keeping your legs elevated and mostly dry above the water's surface is
  essential for speed, stability, and control."
- **His main objective** (2026-11-30): more stability and more agility, never one traded silently. Report the falls
  and the turn's speed beside every finding.

## 2. The three questions of phase 1

1. **The balance with Compress.** Where and why do riders fall with Compress held on his ride? The rides are `hisway`
   and its climb drives.
   - Give it by phase: the stand, the first turn, the line, the up turn and the top.
   - Separate the falls tied to the take-off (3.9x) and the run-out stalls (3.9y) from the falls where the balance
     itself gives out.
   - For those, which term of the balance drains the reserve?
2. **Turning speed.** What limits the turn rate at full stick in his first turn with Compress? Give:
   - the heading rate over the first 1.5 s, against the stick;
   - the rail angle against the lean;
   - the speed kept.

   Check what the earlier rounds already closed (§3), and do not repeat them.
3. **The rider's legs and body in the water, as one candidate cause for both.** In this order:
   1. as a push on the balance: its share of the reserve's drain;
   2. as a torque against the turn;
   3. only then as drag on speed.

   Compress lowers the body, so check whether it wets the legs more.

## 3. What earlier rounds closed: do not repeat them

His words of 2026-12-15 put the turning speed back on the table. The designs and probes below stay closed unless he
reopens one by name. If a finding points at a closed lever, report it as a finding and name the ruling that closed it.
- **3.9h** (`claude/climb-back` f38c807f): the reach, measured on Big waves from his catch.
  - From the stick's full lock to a course that keeps pace with the wave takes 2.2 s. The parts are:
    - 0.30 s for the lean-in ramp (`LEAN_IN_RATE`, 1.4 rad/s);
    - 0.57 s for the body's lean behind it;
    - 1.28 s for the board to come round on the rail it has.

    These are medians, so they need not add up.
  - The wave gives 1.25 s.
- **3.9q** (`claude/held-line`, phases 1–22). How the Surfer Moves' "What goes wrong" bullets list the phases. No arm
  passed. Among them:
  - the up turn: the rail lags a fast lean; `?upTurn` and the rail cap fail;
  - the balance's rail picture above 10.5 m/s, which became `?fastRail` (3.9v);
  - the fins doubled;
  - the water turns the nose down;
  - the bank held by a test hand holds the line, but the rider cannot hold that bank;
  - the stick's lean, and the balance's flat-water picture of it.
  - **The ankle tests ended** at his ruling of 2026-12-11.
  - **P2** (phase 22, `?facePicture=on`, the face's righting and grip in the balance's picture) moves neither the body
    nor the bank, and was not served.
- **3.9s** (`claude/snap-pivot`): a carve's side push is carried by the banked hull, not the fins.
  - **His picks of 2026-12-12:**
    - the designed pivot is closed: Snap stays a carve, under his rule of 2026-11-05;
    - the first turn: "Stop here". Today's first turn stays, on course 2.20 s after the stick against the 1.25 s the
      wave gives. No round opens on the release (standing a leaned rider back up) or on the face's slope in the
      balance.
- **3.9t** (`claude/line-design` fe372c33): the held line. Gate A failed, and the round stopped for good (2026-12-12).
- **3.9u** (`claude/turn-speed` 75b03b60): where the speed goes after a turn. It was closed at his word, and nothing
  was built.
  - In sharp turns at speed, 21 of 60 two-second full-lock turns fall, and 11 of 60 one-second ones.
  - 18 of 30 straight rides end in a stall.
- **3.9v** (`claude/fast-rail` 0bc120bd): the sharp turn that holds. Phase 1 is
  `docs/research/stability/carve-falls/README.md`; phase 2 and the orchestration's review are in
  `docs/research/stability/fast-rail/`. Both are in this branch.
  - `?fastRail=on` (G12b, the rail picture measured above 11.0 m/s) is in his build and his address.
  - The balance bar is the least of three margins: the capture point inside the feet, the grip left and the knees'
    strength left.
  - In a sharp turn at speed, the knees are often the least until the last tenth of a second, while the capture point
    is what goes.
- **3.9w** (`claude/turn-sooner` be6061e6): a turn that is over sooner, with a yaw hand.
  - It was closed at gate 0 by his "Yes, stop here" (2026-12-14). The first turn's timing and the ankle closed again.
- **So:** measuring what limits the turn rate today is in scope. Rerunning any of these designs or probes is not.

## 4. The rider's water: prior work and where it lives

- **3.8h's drag questions and the water-physics advisor's answer.** See the consult log (`claude/the-record`,
  `docs/research/new-rider/3.5/consult-codex-2026-11-18.md`), the 2026-12-02 entry "The water-physics advisor on
  3.8h's two drag questions, and my correction".
  - In the game, a slow board's drag is mostly the tuck's legs.
  - Each leg is one sphere, about 0.12 m in radius, centred 0.125 m above the stance in the tuck.
  - A standing part is tested against the solver's undisturbed surface, with no deck and no hollow.
  - A real transom runs dry above a transom Froude number of about 2.5 (Haase et al. 2016) [L]. CFD of a
    surfboard at 6 m/s puts the surface 0.17 m below the tail (D'Ambrosio 2020) [L].
- **3.8j** (`claude/dry-legs` 09213553): `?deckHollow=dry`, which is in his address today.
  - The hollow opens from the tail while the board planes, when the tail's Froude number is at least 2.5. It shuts
    below about 4–4.5 m/s.
  - His ride: "The dry legs looks good. but the agility turn still an issue."
- **3.8h's diagnostic knob** `WOBBLE.bodyWater` (`wobbleKnobs.ts`). Set to 0, it leaves the standing body dry. It is
  for a later phase.
- **The code at c885add4:**
  - `AttachedRider.waterForces()` (`AttachedRider.ts:6492`), `applyWater()` (:6655), `wetForce()` (:6687),
    `overHollow()` (:6643), `standingHand()` (:6567), `legFold()` (:4398) and `submergedFraction()` (:272);
  - the ledger's `riderWater` booking (:6981);
  - in `BoardBody`: `hollowOpen`, `deckDepth`, `placeHollow` and `tailDepth`.
- **The rider's spheres** (`riderPosture.ts` `RIDER_PARTS`): `pelvis`, `torso`, `head`, `leftArm`, `rightArm`,
  `leftLeg` and `rightLeg` (20, 23, 5, 5, 5, 7.5 and 7.5 kg). The hands are slots 7 and 8.
  - The game has no feet, shins, knees or thighs: each leg is one sphere. Report by sphere.
- **The `b` rows** (`carve-falls/carve-probe.ts`, the header near line 356) carry:
  - the hollow: `hO`, `hM`, `hE` and `hV`;
  - the tail: `tD`, `tF` and `tO`;
  - the deck: `dA` and `dW`;
  - the water on the body: `Fleg`, `Fbod` (all seven parts, legs included) and `Fhd`;
  - each leg's wet shares, `L5` and `L6`;
  - the board's forces by term, and the wave frame.

  The `o` rows carry the board's roll and yaw moments by term (`r*`, `y*`), the rail and the roll. The `f` rows carry
  the speeds and the balance's limit and margins.
- **W5's drag budget** (`claude/wave-top`, `docs/research/water-physics/notes/w5-top-of-wave/phase-a/`, the README's
  §1 and `a2_budget.py`). Use its split for the speed, so your numbers compare.

## 5. Start and scope

- **The worktree:** `<scratch>/wt/rider-water` on `claude/rider-water`, made by the coordinator. `node_modules` is a
  link to the main checkout's. Never commit it.
- **In scope:**
  - `docs/research/stability/rider-water/`: the README, REGISTRATION, tools and outputs;
  - reading any source, and reading the existing rows;
  - one new bench key (suggested name `WETROW`), only if the rows cannot answer a question of §2. It might log, for
    each sphere, its wet share, its depth, the deck plane under it, and the force and moment it puts on the board.
    Unset, every row must stay byte-identical (R0).
- **Out of scope:**
  - `src` and any design;
  - the wave and the take-off cue;
  - any hand in the solve. A later phase that needs a hand puts it inside the solve, never through `applyImpulse`.
- **No browser, no server, and nothing on 5193.** Never add `?sound` to any address.
- **Runs:**
  - none before 14:00 UTC, unless the rows cannot answer and the run is small (one seed, one drive);
  - at most 4 game processes at once, under `nice -n 15`, in the background;
  - check the machine's load first, because other sessions run tests on it.
- **New rows:** write them under `<scratch>/39z/`.
- **Usage:**
  - commit and push at every stage;
  - before each stage, read the plan's usage (see the dispatch message). If the all-models weekly figure passes 99 %,
    commit, push and stop with a report.

## 6. Fixed before any count is read

Copy this section into `REGISTRATION.md` with the UTC time. Make each definition mechanical. Commit and push it
before you read any fall, margin, heading rate or wet share by phase. Change it later only by a dated amendment.

### 6.1 Input

- **The climbs:** 3.9w's `on` rows, `<scratch>/39w/runs/on/big_s1.jsonl` to `big_s5.jsonl`.
  - The input: his address with `&fastRail=on`; Big waves on the Canyon with `vb`, B shifted; seeds 1–5; 8 s rides.
  - The drives: `hisway:climb` and `hisway:climb1`, with `hisway` beside them.
  - 3.9w's reader of the first climbs is `<scratch>/39w/read/turns.jsonl`.
- **The stand, the line and the run-out, with Compress against without:** 3.9x's rows,
  `<scratch>/39x/runs/on/big_s1.jsonl` to `big_s20.jsonl`.
  - The drives: `hisway`, `compress:straight` and `none:straight`. All three carry `b` rows.
- **The 2–8 s stalls:** 3.9y's classes, `<scratch>/39y/runs/` (A0 is today's cue).
- **Full-lock turns with Compress:** 3.9v phase 2's rows with the switch on, `<scratch>/39v/runs/p2/on/{T1,T2}/big_s1.jsonl`
  to `big_s5.jsonl`. `on` is `?fastRail=on` (G12b), the switch in his address; `off` beside it is today's game
  without the switch (phase 1's A0).
  - T1 is 1 s at full lock from 1 s after the stand (left, right, and the two reversals). T2 is 2 s at full lock.
  - The test riders press full lock in one step.
  - Say which build each set of rows comes from. Where it is not today's, say whether a riding change lies between;
    the pickup records them.
- **The steps:** standing and attached, with a valid wave frame where a frame is used, and the frame pairs at 1/60 s.

### 6.2 The phases

Define each one by a fixed rule, from the drive's own command clock and the rows. Use 3.9w's reader where it applies.
- **The climb drives:**
  - the stand;
  - the first turn;
  - the line;
  - the up turn;
  - the top, 0–2 m ahead of the crest;
  - the run-out.
- **The straight drives:** the stand, the line and the run-out.
- **T1 and T2:** the lock, and the 1.5 s after it.

### 6.3 The falls

Classify each fall by fixed rules, in this order:
1. **(i) Tied to the take-off:** 3.9x's rule, a fall before tS 2.0 after the stand. Give its W/B/D class where the rows
   have the twin.
2. **(ii) A run-out stall:** 3.9y's rule, a fall between tS 2.0 and 8 s under 6 m/s through the water in a fixed
   window before it.
3. **(iii) The balance gives out:** the rest with the cause `balance`.
4. **(iv) Other causes,** each named: a foot slip, a lost board or an impact.

Give the counts by phase and drive.

### 6.4 The reserve and what drains it

- **The reserve** is the HUD bar: the least of the three margins (§3, 3.9v). For each fall of class (iii), report:
  - which margin is least in the last 1.0 s;
  - when the reserve crossed 0.3, the bar's red;
  - how fast the reserve fell.
- **The drain.** Fix, from the code (`humanBalance.ts`, `AttachedRider`), how the margin that goes is computed. Then
  fix a rule that splits its change over that last second into terms:
  - the lean asked and the body's lean;
  - the board's roll and yaw;
  - the ankle and the twist;
  - the grip;
  - the knees' load;
  - the water on the body and legs.

  Use the per-term books the rows carry where they exist (the `o` and `w` rows' `r*`, `y*` and `q*` terms, and the
  bank ledger). Say what the rows cannot split.
- **The lasting rides' same window,** in the same phase, goes beside it.

### 6.5 The turn at full stick

- **Inputs:** T1 and T2, and the climb drives' first turns.
- **Over the 1.5 s after full lock, give:**
  - the heading rate (deg/s) against the stick;
  - the rail angle against the lean asked and the body's lean;
  - the speed through the water and over the ground, at the lock and at +1.5 s.
- **The limit.** Split the delay as 3.9h did: the ramp, the body's lean, and the board coming round. Then split the
  board's yaw by its moment's terms (the `o` rows' `y*`: the fins, the rails, the pressure, the rider and the rest).
  - Give the rider's yaw moment.
  - Give the part of it the water on the legs and body makes, where the rows allow.

### 6.6 Wet, depth and segments

- **Wet:** a sphere is wet on a step when its share is above a fixed small threshold. Use `applyWater`'s share (the
  second element of `L5` and `L6`), with the surface line's share beside it.
- **Depth:** from the share, through the sphere's cap.
- **Segments:**
  - the legs from `L5`, `L6` and `Fleg`;
  - the body as `Fbod` less `Fleg`;
  - the hands as `Fhd`.
- **Compress against without:** `hisway` and `compress:straight` against `none:straight`, on the same waves.

### 6.7 The water's three roles

Each is as a share of its whole:
1. **A push on the balance:** its share of the drain (§6.4).
2. **A torque against the turn:** the rider's water's yaw and roll moments on the board (§6.5).
3. **Drag on speed:** W5's A2 split, with the legs, the rest of the body and the hands apart, beside the hull's
   pressure term.

Say why the water is there, with an ordered, exclusive split of the wet leg steps, fixed before counting:
- **(a) The deck is under the surface at the leg.** Split by the sink, the pitch, the rail or roll, and the hollow,
  shut or open.
- **(b) The leg sphere reaches below a dry deck's plane.**
- **(c) Face or lens water stands above a dry deck.**
- **(d) The surface's resolution.** If the rows cannot test this, say so and size the small run that could.

### 6.8 Controls

- **R0:** only if you add a key. With it unset, one seed of one drive is byte-identical to the old rows. With it
  set, the old row kinds still match.
- **R1:** a second reader, written apart from the tables, recounts the fall classes, the drain and the turn rates
  from the raw rows.
- **R2:** a wet leg has a nonzero `Fleg`, and a dry one has zero. Name any exception.
- **R3:** the fall counts by drive match 3.9x's and 3.9y's READMEs on the same rows.

## 7. Real surfers

- **The source:** the movement map, version 5 (`claude/the-record` fd01175b,
  `docs/research/new-rider/3.5/movement-map/page.html` and its `README.md`). `movement-map.md` there is the first
  version.
- **The questions:**
  - In a real Compress-style turn, do the legs or body touch the water?
  - How fast does a real board come round at the start of a bottom turn?

  Quote the move and the clip moments, with the map's own tags.
- **No new clip reads.**

## 8. The evidence to return

A README in `docs/research/stability/rider-water/` gives:
- **Q1:**
  - the falls by class, phase and drive;
  - for class (iii), the margin that goes and the drain by term;
  - the lasting rides beside them.
- **Q2:**
  - the heading rate, rail, lean and speed kept;
  - the limit split.
- **Q3:**
  - the water's three roles;
  - the wet shares, depth, segments and causes;
  - Compress against without.
- **The real surfers' answer.**
- **The controls,** R0–R3.
- **For every number:**
  - its input, sample, time and frame;
  - its mark: [M] measured, [C] computed, [L] literature or [I] inferred.
- **What you did not check.**
- **The edits How the Surfer Moves will need,** listed and not made.
- **Any lever the findings suggest,** as a question only. Say which rulings it touches. No design.

Commit the tools and outputs. Push, check the push with `git ls-remote`, and stop.

## 9. Checkpoints

- **Before you read the counts:** push the registration. You need not wait for an answer.
- **At the end of phase 1:** stop. The coordinator reviews, then the orchestration. Nothing goes to Vicente before
  the orchestration's review, and no design starts before its word.
- **Stop at once** on a failed control, or once the usage passes 99 %, and report.

## 10. Rules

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
- **Pushing:** push with `git push origin "HEAD:refs/heads/claude/rider-water"`, and check it with `git ls-remote`.
- **Commands:**
  - run Python with `-I`, and quote globs in zsh;
  - write `"${r}:path"` rather than `$r:path` in zsh, where `:s` is a modifier;
  - run anything over about 2 minutes in the background;
  - run `npx tsc --noEmit` after any bench change.
- **Timing:** run `date -u` in its own call before writing any time.
- **Wording:** in new text, write "the rider". Write "Vicente" or "you" for the owner, never a gendered pronoun.
