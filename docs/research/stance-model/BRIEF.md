# The stance and action model: a design round (no code)

**Work order** by Claude (Opus 5.5), the surfer track's coordinator, 2026-12-15, about 15:25 UTC.
- **Builder:** Claude on Fable (`fable`), at xhigh effort. Rule 19 sends surfer designs there. This one joins most of
  the surfer track's rounds into one model, and a wrong target would cost many builds.
- **Branch:** `claude/stance-model`, from `c885add4`, Vicente's build. Code lines in the design are at that commit.
- **Deliverable:** `docs/research/stance-model/DESIGN.md`. Nothing in `src`, no game runs, nothing on port 5193.

## 1. Vicente's words

- **Rule 22** (2026-12-15, about 14:45 UTC; `docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md` on
  `claude/ride-everything`):
  - "I also want 4 stances, normal, crouch and compress and snap(maybe needs a better name). Idea on the stances and how
    they work: Stances is something that can be hold for a long time and affects overall qualities around the surfer,
    like compress increases stability and turn angle. Actions is something that can be done at any moment in a stance,
    like putting arm on the wave when in a tube to slow down or holding the board when turning(probably only possible
    when crouched or compressed). All of this need to be modelled but this should be the basis."
  - "Not sure of snap should be an action as it is a very quick press of the board for sharp turns"
  - On clip 43: "the game should be able to map all movement to replicate this surfing"
- **Earlier the same day** (about 11:20 UTC): "compress balance and turning speed need work".
- **Rule 12** (2026-12-02): "I recommend maintaining a low, compressed athletic stance with knees bent and weight
  centered—and yes, keeping your legs elevated and mostly dry above the water's surface is essential for speed,
  stability, and control."
- **Open:** whether Snap is a stance or an action. The orchestration is asking Vicente now. Design both (§4.3). If the
  answer arrives while you work, I pass it on.

## 2. The question

Write one design that says, for each stance and each action:
- what it does in the game today, with measured values;
- what it should do, with evidence;
- how to get there, with pass lines and a build order.

The project's main objective applies to every piece: more stability **and** more agility. Report both, and never trade
one for the other silently.

## 3. Read first, in this order

1. Rule 22 in the handoff (above), and the rules around it.
2. **Clip 43's read and its review** (Vicente's reference for this model):
   `docs/research/new-rider/3.9/video-ref-43-riku-small-wave-tips.md` on `claude/video-ref-43` 3461db7a. It has the
   movement list and the snap's timing.
3. **The photo reads P1–P3 and their review:** `docs/research/new-rider/3.9/photo-refs/` on `claude/photo-refs` 99e042c9.
   Quote no angle from the photos; the lean can't be read in them. You may use their other findings, with the review's
   marks: the inside hand reaches the water; the body is lowest mid-turn and extends at the exit; the head and shoulders
   turn up the face while the hips stay low and aft (inferred); the two legs bend by different amounts.
4. **The movement map v5:** `docs/research/new-rider/3.5/movement-map/`, and the clip registry
   `docs/research/new-rider/CLIP-REGISTRY.md`, on `claude/the-record` (the newest registry is on `claude/video-ref-43`).
   Clip 42 (a turn and snap, narrated) is on `claude/video-ref-42` c2d58cae.
5. **3.9z, phases 1 and 2:** `docs/research/stability/rider-water/` on `claude/rider-water` eca685eb. Read README.md
   §2 and §10, and every signed section of REVIEW.md. README §10.5 lists ten limits between the stick and the body's
   lean, with lines, values and rulings.
6. **3.9q** (the held line and the first turns, phases 1–22): the consult log,
   `docs/research/new-rider/3.5/consult-codex-2026-11-18.md`, on `claude/the-record`.
7. **How the Surfer Moves:** `docs/research/new-rider/how-the-surfer-moves.html` on `claude/ride-everything` 2ab16c9b.
   Read all of it, cards S and T above all.
8. **The 3 November Snap study:** `docs/research/snap-stance-2026-11-03/README.md` on `claude/ride-everything`. That day
   Vicente made Snap the fourth stance, held.
9. **Prior stance and action rounds.** Find each one in the consult log, in `docs/research/*-study.md` and on its branch
   before you design anything it tried. List what each tried, what it measured and what Vicente said. Twice before, a
   round rebuilt something he had already ridden and rejected, so this search comes first. Branches to check, at least:
   - **Compress and crouch:** `claude/agile-compress`, `claude/analog-compress`, `claude/compress-ladder`,
     `claude/compress-exit`, `claude/compress-drag-ledger`, `claude/turn-crouch`, `claude/lower-stance`.
   - **Stances:** `claude/stances`, `claude/stance-map`, `claude/stance-forward`, `claude/stance-handover`,
     `claude/rider-stance-depth`.
   - **Snap:** `claude/snap-stance`, `claude/snap-carve`, `claude/snap-quick`, `claude/fast-snap`, `claude/snap-upturn`,
     `claude/snap-pivot`, and the other `claude/snap-*` branches.
   - **The front pump:** 3.9o and 3.9p, `claude/front-pump` and `claude/front-pump-legs`. Vicente's rule: ordinary
     pumping stays passive physics, and the front pump is a separate button move.
   - **The hand in the face:** `claude/hand-moment-row` and the rounds behind it.
   - **The three-flow model** (2026-11-29): the movement follows the stick, the balance only judges, and drawn reactions
     sit on top. Vicente chose the physical body. `claude/three-flow`, `?flows=three`.
   - **The deep stances** (3.8d and the rounds after it).
10. **The code at c885add4:** `src/game/Bindings.ts` (the keys), `src/physics/AttachedRider.ts`,
    `src/physics/humanBalance.ts`, `src/physics/predictiveBalance.ts`, and the drawn body.
11. **The stability report:** `docs/research/stability/README.md` and its baseline on the surfer track's branches.

**Numbers you may start from.** Check each against its source before you use it:
- Held straight with Compress, 0 of 109 rides end in a balance fall. On the climbs, 12 of 30 do on each drive. With full
  lock held for 2 s, 11 and 7 of 30 do (3.9z phase 1).
- At full stick, the board comes round 18–22° in 1.5 s, peaking at 42–56°/s. The body leans 25° of the 50° asked at
  +1 s, and stays about 8° over the deck's roll.
- Climb turns that start at 10.7 m/s or more fall more often (3.9q: 20 of 21, against 1 of 21 slower). The failing ones
  start faster and lean less (3.9z phase 2, the orchestration's addition).

## 4. What the design must hold

### 4.1 The stances: normal, crouch and Compress

For each stance, every quality it changes while held, with four things:
- **Today's value,** measured: from which row, run or report, with the sample, time and frame.
- **Where it lives in the code:** file and line at c885add4.
- **A target,** with its evidence: footage (clip and time), physics, or Vicente's words.
- **Its cost:** what the player gives up by holding it, and how fast the rider gets into and out of it.

Cover at least: the balance reserve (the stability bar), falls held straight and in hard turns, the turn rate and lean
at full stick, the speed kept, the legs' contact with the water (rule 12), and the body's height.

Vicente's example is "compress increases stability and turn angle". Show whether Compress does that today, and by how
much.

### 4.2 The actions: the hand in the wave, holding the rail, the front pump, and Snap

For each action:
- **The trigger:** which key, and whether it's a press or a hold.
- **Its length and body sequence,** from the clips, with the clip and time for each step.
- **The stances it's allowed from.** Holding the rail in a turn doesn't exist today. Vicente thinks it's "probably only
  possible when crouched or compressed".
- **Its physical effect:** the forces or torques on the body and the board, or what else it changes.
- **What the player sees and feels.**

### 4.3 Snap, both ways

- **As an action:** a quick press that releases the tail, like the clip's.
- **As today:** a stance, held, that carves (the 2026-11-03 decision).

For each way, give what it needs, what it costs and what it gives. Don't choose between them: the answer is Vicente's.

### 4.4 Closed levers

For every target, name each closed lever it would need, the evidence and ruling that closed it, and what would be
different this time. **Reopen none:** that is Vicente's word. Verify each ruling in the consult log. At least:
- the ankle ("The ankle tests are closed", 2026-12-11);
- the first turn ("Stop here", 3.9s, 2026-12-12);
- P2, the face in the balance's picture (3.9q phases 21–22);
- 3.9w's entry cue ("Yes, stop here", 2026-12-14);
- the Snap pivot (3.9s).

README §10.5 on `claude/rider-water` names more.

### 4.5 Where the physics can't give a quality

Say so plainly, with the evidence. Then say what a game rule would do instead (for example, a stance that adds to the
balance reserve or to the turn's torque), and what that costs the player in honesty. Leave the choice to Vicente.

### 4.6 Pass lines

For each piece, set before any build, against today's measured value:
- **Falls,** by class: take-off, stall and balance, as 3.9z counts them.
- **Turn speed:** the heading turned in 1.5 s, the peak rate, the lean at +1 s and the speed kept.
- **The stability report** (`npm run report:stability`), with 0 regressions by the project's rule: a ride that lasted
  now falls, a balance fall 0.25 s or more sooner, or a lowest reserve more than 0.10 down.

### 4.7 A build order

Small steps, each behind an off-by-default switch, each tested alone on the bench before Vicente rides it. Mark the
steps that need Vicente's word first, above all any that touches a closed lever.

### 4.8 What you didn't check, and the questions for Vicente

Keep the questions few and short, each with your recommendation. The orchestration sends them after its review.

## 5. How to work

- **No code and no game runs:** nothing in `src`, no bench, no browser, no server, nothing on port 5193, and never
  `?sound`.
  - You may read existing rows with small Python readers when a value exists in them but not in a report. Rows are under
    `<scratch>/39w`, `<scratch>/39x`, `<scratch>/39v` and `<scratch>/39z`. Commit any reader beside the design.
  - A value that was never measured is listed as "not measured", with the run that would measure it.
- **Marks:** [M] measured, [C] computed, [L] literature or [I] inferred on every number, with its input, sample, time
  and frame. Footage is cited by clip and time.
- **Wording:** say "the rider" for the surfer, and "Vicente" or "you" for the owner, never a gendered pronoun.
- **Checkpoints:**
  1. After the reading, commit `DESIGN.md` with its outline, the table of prior rounds (§3.9) and the list of
     qualities and actions with the evidence found. Then go on without waiting.
  2. The full design. Then stop and report. The coordinator reviews it, then the orchestration. Nothing goes to Vicente
     before that, and nothing is built before Vicente's word.

## 6. Rules

- **Worktree:** work and commit only in `<scratch>/wt/stance-model`. Never touch the main checkout or any
  `.claude/worktrees/` folder. Never switch branches or reset.
- **Git:** stage only your own paths; never `git add -A`, never `node_modules`, never a bare `git stash`.
  - Before each commit, run the privacy grep on the staged diff (the pattern is in your dispatch message). It must print
    0. Committed text uses `<scratch>`, never a local path, a user name or an email address.
  - End every commit message with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/stance-model"` and check it with `git ls-remote`.
  - Commit and push at every stage.
- **Shell:** run Python with `-I`. The shell is zsh: quote globs and write `"${r}:path"`. `grep` is ugrep: use Python for
  complex patterns, and add `< /dev/null` to bare greps. Run `date -u` in its own call before writing any time.
- **Reading other branches:** use `git show "origin/<branch>:<path>"` rather than a checkout.
- **Usage:** before each stage, read the plan's usage. At 99 % of the weekly limit, start nothing more: commit, push and
  report. Extra usage is switched on for the account, and Vicente's rule is never to spend extra credits.
