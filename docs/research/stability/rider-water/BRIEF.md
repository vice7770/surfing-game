# 3.9z: why the rider's legs and body are in the water, and what it costs (phase 1: measure)

**Work order** by Claude (Opus 5.5), the surfer track's coordinator, 2026-12-15, about 11:25 UTC.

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
    3.9y rows describe today's game. R0 (§4.6) checks this for the bench before any new row is used.
- **Scope: phase 1 measures.**
  - No change to `src`. Nothing goes into Vicente's build or his address.
  - The stability report is not needed in this phase, because no `src` changes (as agreed for 3.9x).

## 1. The owner's question

- **His words,** about 11:15 UTC on 2026-12-15, relayed by the orchestration: "continue the riding work".
  - He named no lead. The orchestration picked this one under rule 20: the speed lost through turns.
- **Rule 20,** his words of 2026-12-13: "I just want the surf balance work, it should be the priority for you. nothing
  else should be worked on", then "not just balance, the sharp turn and the work you have been doing is the priority.
  Balance with compress turns, speed loss. This needs to be solved and tested by you and me".
- **Rule 12,** his words of 2026-12-02 (about 09:56 UTC): "I recommend maintaining a low, compressed athletic stance
  with knees bent and weight centered—and yes, keeping your legs elevated and mostly dry above the water's surface is
  essential for speed, stability, and control."
- **His main objective** (2026-11-30): more stability and more agility, never one traded silently. Report the falls
  and the turn speed beside every finding.
- **Why this lead** [M]. These are the measured speed losses after a turn:
  - **W5's checkpoint 1** (`claude/wave-top` 7e066543, phase A README §0, item 3, from 3.9w's `on` rows):
    - a board on a hard rail (45° or more) loses about 16 km/h each second, mostly to the hull's pressure and to the
      rider's legs in the water;
    - angled boards on a rail of 10° or more lose 4–10 km/h each second to the rider's water, 2–9 m ahead of the
      crest. Nearly all of it is on the legs.
  - **The orchestration's recount of 3.9w's `on` rows,** for angled boards (ψ ≥ 30°) 4–6 m ahead of the crest:
    - the rider's water costs −9.9 km/h each second, against a drive of +1.6;
    - the legs are wet on 74 % of the steps (W5: 73 %);
    - when wet, the median |Fleg| is about 280 N (W5: about 250 N).
  - **W5's checkpoint 2** (`claude/wave-top` b4b099ba, phase C README §3): with `?crestShape=ref`, for boards
    pointing down 0–1 m ahead, the legs go from −0.6 to −3.9 and the body from −0.1 to −6.9 km/h each second.
  - **3.9y** (`claude/later-cue` 41100224): the falls at 2–8 s are run-out stalls under 6 m/s, on all three drives.
- **A real surfer's legs** are seldom in the water while riding, so this loss may be the game's own. That is the
  question.

## 2. Prior work: read it first

- **3.8h's drag questions and the water-physics advisor's answer.** See the consult log
  (`claude/the-record`, `docs/research/new-rider/3.5/consult-codex-2026-11-18.md`), the 2026-12-02 entry "The
  water-physics advisor on 3.8h's two drag questions, and my correction".
  - In the game, a slow board's drag is mostly the tuck's legs.
  - Each leg is one sphere, about 0.12 m in radius, centred 0.125 m above the stance in the tuck.
  - A standing part is tested against the solver's undisturbed surface, with no deck and no hollow.
  - The slow, nose-high board puts the stance's deck at that surface.
  - A real transom runs dry above a transom Froude number of about 2.5 (Haase et al. 2016) [L]. CFD of a
    surfboard at 6 m/s puts the surface 0.17 m below the tail (D'Ambrosio 2020) [L]. So a real rider's legs are in
    air.
- **3.8j** (`claude/dry-legs` 09213553): `?deckHollow=dry`, which is `on` plus the tail's air path.
  - It is in Vicente's address today (`deckHollow=dry`).
  - The hollow opens from the tail while the board planes, when the tail's Froude number is at least 2.5. It shuts as
    the board slows below about 4–4.5 m/s, where the tail sinks.
  - 3.8j's result: dry legs while the board planes, more speed, the same turn and about the same falls.
  - His ride: "The dry legs looks good. but the agility turn still an issue."
- **3.8h's diagnostic knob** `WOBBLE.bodyWater` (`wobbleKnobs.ts`). Set to 0, it leaves the standing body's parts
  dry. It is identity by default and read by no address. It is for a later phase, not this one.
- **W5's drag budget** (`claude/wave-top`, `docs/research/water-physics/notes/w5-top-of-wave/phase-a/`: the README's
  §1 and `a2_budget.py`).
  - It splits the speed's change into drive, hull, rail, fins, the rider's water, other, rider and a residual, and
    checks the closure.
  - Use the same split, so your numbers compare with W5's and the orchestration's.
  - Phase C's README §3 has the legs and body split with `ref`.
- **3.9w** (`claude/turn-sooner` be6061e6, `docs/research/stability/turn-sooner/README.md`). It holds the climb drives
  `hisway:climb` and `hisway:climb1`, and its reader of the first climbs (`<scratch>/39w/read/turns.jsonl`).
- **3.9x and 3.9y,** in this branch (`stand-falls/`, `later-cue/`): the stand and the run-out stalls.
- **The code at c885add4:**
  - `AttachedRider.waterForces()` (`AttachedRider.ts:6492`), `applyWater()` (:6655), `wetForce()` (:6687),
    `overHollow()` (:6643), `standingHand()` (:6567), `legFold()` (:4398) and `submergedFraction()` (:272);
  - the ledger's `riderWater` booking (:6981);
  - in `BoardBody`: `hollowOpen`, `hollowEntry`, `deckDepth`, `placeHollow`, `tailDepth`, and `deckHollow.ts`.
- **The rider's spheres** (`riderPosture.ts` `RIDER_PARTS`): `pelvis`, `torso`, `head`, `leftArm`, `rightArm`,
  `leftLeg`, `rightLeg` (slots 0–6; 20, 23, 5, 5, 5, 7.5 and 7.5 kg). The two hands are slots 7 and 8.
  - The game has no feet, shins, knees or thighs: each leg is one sphere.
  - Report by sphere. Where you say how far up a leg the water reaches, compute it from the sphere's wet share,
    and mark it [C].
- **The bench's `b` rows already carry** (`carve-falls/carve-probe.ts`, the header near line 356):
  - the hollow: `hO`, `hM`, `hE` and `hV`;
  - the tail: `tD`, `tF` and `tO`;
  - the deck under the surface line: `dA` and `dW`;
  - the water on the body: `Fleg` (the two legs), `Fbod` (all seven parts, legs included) and `Fhd` (the hands), each
    the step's mean world force;
  - each leg's `L5` and `L6`, which hold:
    - the sphere's wet share by the surface line;
    - the share `applyWater` gives with the hollow;
    - the hollow's own share at the leg;
    - the leg's board z;
    - over the deck with the hollow open;
  - the board's forces by term (`Fp`, `Fb`, `Fam`, `Frad`, `Ffr`, …) and the wave frame (`aoc`, `ff`, `sy`, `sl`, …).

  The `o` rows carry the rail and the roll, and the `f` rows the speeds.

## 3. Start and scope

- **The worktree:** `<scratch>/wt/rider-water` on `claude/rider-water`, made by the coordinator. `node_modules` is a
  link to the main checkout's. Never commit it.
- **In scope:**
  - `docs/research/stability/rider-water/`: the README, REGISTRATION, tools and outputs;
  - reading any source, and reading the existing rows;
  - one new bench key (suggested name `WETROW`), only if the rows cannot answer a question of §4. It might log each
    sphere's wet share and depth, the deck plane under it, the surface it sampled and the lens's ceiling share. Unset,
    every row must stay byte-identical (R0).
- **Out of scope:**
  - `src` and any design;
  - the wave;
  - any hand in the solve. A later phase that needs a hand puts it inside the solve, never through `applyImpulse`.
- **No browser, no server, and nothing on 5193.** Never add `?sound` to any address.
- **Runs:**
  - none before 14:00 UTC, unless the rows cannot answer and the run is small (one seed, one drive);
  - at most 4 game processes at once, under `nice -n 15`, in the background;
  - check the machine's load first, because other sessions run tests on it.
- **New rows:** write them under `<scratch>/39z/`. The dispatch message gives the absolute path.
- **Usage:**
  - commit and push at every stage;
  - before each stage, read the plan's usage (see the dispatch message). If the all-models weekly figure passes 99 %,
    commit, push and stop with a report.

## 4. Fixed before any wet count is read

Copy this section into `REGISTRATION.md` with the UTC time. Make each definition mechanical. Commit and push it
before you read any wet share or force by phase. Change it later only by a dated amendment.

### 4.1 Input and sample

- **The turns:** 3.9w's `on` rows, `<scratch>/39w/runs/on/big_s1.jsonl` to `big_s5.jsonl`.
  - The input: his address with `&fastRail=on`; Big waves on the Canyon with `vb`, B shifted; seeds 1–5; 8 s rides.
  - The drives: `hisway:climb` and `hisway:climb1`, with `hisway` beside them.
- **The run-out stalls:** 3.9x's rows, `<scratch>/39x/runs/on/big_s1.jsonl` to `big_s20.jsonl`.
  - The drives: `hisway`, `compress:straight` and `none:straight`. They carry `b` rows on all three.
  - The 3.9y falls these come from are in `<scratch>/39y/runs/` (A0 is today's cue).
- **The steps:** W5's A2 sample (standing and attached, a valid wave frame), with the frame pairs at 1/60 s. Say where
  you differ from it, and why.

### 4.2 The phases

Define each one by a fixed rule, from the drive's own command clock and the rows. Use 3.9w's reader where it applies.
- **The climb drives:**
  - the stand;
  - the first turn;
  - the line;
  - the up turn;
  - the top, 0–2 m ahead of the crest;
  - the run-out.
- **`hisway` and the straight drives:** the stand, the line and the run-out.
- **The 2–8 s stalls:** a fixed window before each fall between tS 2.0 and 8 s, on all three 3.9x drives. Put the
  lasting rides' same window beside it.

### 4.3 Wet, depth and segments

- **Wet:** a sphere is wet on a step when its share is above a fixed small threshold.
  - Use the share the water force uses (`applyWater`'s, the second element of `L5` and `L6`).
  - Report the surface line's share beside it.
- **Depth:** the depth comes from the share, through the sphere's cap.
- **Segments:**
  - the legs from `L5`, `L6` and `Fleg`;
  - the body as `Fbod` less `Fleg`, and the hands as `Fhd`.

  Where the rows cannot say which body sphere is wet, say so. That is the case for `WETROW`.

### 4.4 The causes

Make these an ordered, exclusive split of the wet leg steps. You may refine them, but fix them before counting.
- **(a) The deck is under the surface at the leg.**
  - Split by what put it there: the board's sink, its pitch, its rail or roll, and the hollow, shut or open.
  - The fields: `dA`/`dW`, `tD`, `sy`, `bf`, the `o` rows' rail and roll, and `hO`/`hM`/`hE`.
- **(b) The deck is dry, but the sphere reaches below the deck's plane.** This is the leg's geometry: its radius
  against its height, and `legFold` in a deep crouch.
- **(c) The surface the sphere samples stands above a dry deck,** from the face rising beside a railed board or from
  a roller lens's ceiling.
- **(d) The surface's resolution.** The sampled surface at the sphere differs from a finer reference by enough to
  change wet into dry. If the rows cannot test this, say so, and size the small run that could.

### 4.5 The cost

- **The split:** W5's A2 split, with the rider's water split into the legs, the rest of the body and the hands.
  - The units: km/h each second, along the HUD speed over the ground (`f` `vG`), and through the water (`vW`) as
    W5 did.
  - Give each phase's rider's water as a share of all its losses (the negative terms).
  - Put the hull's pressure term (`Fp`) and the hull's total beside it.
- **Where:** in the turns and in the 2–8 s stalls.
- **The question:** in a stall, does the shut hollow wet the legs and deepen the stall?

### 4.6 Controls

- **R0:** only if you add a key. With it unset, one seed of one drive is byte-identical to the old rows. With it
  set, the old row kinds still match.
- **R1:** a second reader, written apart from the tables, recounts the wet shares and the cost by phase from the raw
  rows.
- **R2:** a wet leg (share above the threshold) has a nonzero `Fleg`, and a dry one has zero, on every step. Name any
  exception.
- **R3:** W5's closure on your sample (|res| as W5 reports it).

## 5. Real surfers

- **The source:** the movement map, version 5 (`claude/the-record` fd01175b,
  `docs/research/new-rider/3.5/movement-map/page.html` and its `README.md`). `movement-map.md` there is the first
  version.
- **The question:** for each phase, does the map show a real surfer's legs or body in the water? Quote the move and
  the clip moments, with the map's own tags.
- **No new clip reads.**

## 6. The evidence to return

A README in `docs/research/stability/rider-water/` gives, for each phase and drive:
- the share of time each sphere group is wet;
- the depth;
- the causes (a)–(d), with their counts;
- the cost, beside the hull's pressure drag;
- the real surfers' answer.

It also gives:
- the 2–8 s stalls, with the lasting rides' same window;
- the controls R0–R3;
- the input, sample, time and frame of every number;
- every number marked [M] measured, [C] computed, [L] literature or [I] inferred;
- what you did not check;
- the edits How the Surfer Moves will need, listed and not made;
- any lever the findings suggest, as a question only. No design.

Commit the tools and outputs. Push, check the push with `git ls-remote`, and stop.

## 7. Checkpoints

- **Before you read the counts:** push the registration. You need not wait for an answer.
- **At the end of phase 1:** stop. The coordinator reviews, then the orchestration. Nothing goes to Vicente before
  the orchestration's review, and no design starts before its word.
- **Stop at once** on a failed control, or once the usage passes 99 %, and report.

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
- **Pushing:** push with `git push origin "HEAD:refs/heads/claude/rider-water"`, and check it with `git ls-remote`.
- **Commands:**
  - run Python with `-I`, and quote globs in zsh;
  - write `"${r}:path"` rather than `$r:path` in zsh, where `:s` is a modifier;
  - run anything over about 2 minutes in the background;
  - run `npx tsc --noEmit` after any bench change.
- **Timing:** run `date -u` in its own call before writing any time.
- **Wording:** in new text, write "the rider". Write "Vicente" or "you" for the owner, never a gendered pronoun.
