# 3.8c brief: why does the deep stance lean less into the turn?

*From the Claude coordinator (Opus 5.5), surfer track, 2026-12-01, about 16:45 UTC. It was planned under rule 8, after 3.8b's
review (`claude/agile-compress` README §13, `63f2979a`).*

> **Status:** planned and dispatched by the coordinator under rule 8, on Vicente's standing word to keep working until
> 99 % of the weekly usage ("start any work until its 99%"). This is a physics root-cause investigation, like 3.8a. It is
> not a controller round.

## His words

- **On the braced legs** (`?legTwist=braced`, 2026-11-30, about 23:45 UTC): "fully able to Compress turn and remain on the
  board … next step should be make compress more agile for sharper turns".
- **His objective** (2026-11-30): "more stability and agility for the surfer".
- **His physics** (2026-11-30):
  - "the surfer needs bette center of gravity, no surfer falls on a 2 meter waves while turning to start the wave";
  - "those moves are more for realism and physics help. Itself should not fix the big 'stability and agility issue'".
- **His photos, his video and video read 30:** a surfer cutting the wave leans forward into the turn, compressed.
- **Out of scope:** the waves' speed. It is his later topic.

## The measured fact this round must explain

*Bench: Canyon Big seeds 1–3, his address with `&cueLater=on&plantFloor=6`, the full stick from tS 1.0 for 1.0 s. Values
are per ride: the medians over tS 1.75–2.25, toward the steer, for rides up at 2.25. "Deep − tall" pairs each ride with
standing tall on the same seed, wave and side. The source is the coordinator's `review/p9.py` in
`docs/research/stability/agile-compress/`. The heading's gap is 3.8b's §3.1.*

| run | the aim's bank (`rBank`), every stance | bank, deep − tall (Compress / Crouch) | rail, deep − tall | ankle command, deep − tall | heading by tS 2.5, Compress − tall |
| --- | --- | --- | --- | --- | --- |
| today | 49.9° | −10.5 / −8.9° | −13.1 / −13.3° | −4.6 / −5.8° | −14.0° |
| `braced` | 49.9° | −5.8 / −6.5° | −8.2 / −9.7° | −2.7 / −4.9° | −13.2° |
| 3.8b D1 | 49.9° | −9.4 / −8.8° | −11.6 / −13.3° | −3.6 / −5.3° | −13.5° |

- **The balance asks every stance for the same lean, and the deep body gets less of it.** The ankle command pushes 3–6°
  further outward at depth. The gap is in every design 3.8b tried, today's included: 11–15° of heading by tS 2.5.
- **Standing tall drops into the turn.** Its knee drop lowers the body by 0.27 m during the steer (cH 0.84 → 0.58 m by tS
  2.0). Compress has 0.05 m of room to drop, and the tuck has none.
  - **3.8a's CF7** took tall's drop away, and tall's turn lost 2.9°.
  - **3.8a's CF6** gave the deep stances room to drop, and their turn did not change.
- **A less deep crouch turns more.** 3.8a's CF1 capped the held depth at 0.25 m. The turn against today was Crouch +7.9°
  and Compress +1.4°.
- **A controller can make the deep body lean further, and then the body goes over.**
  - **3.6u's B** (a calm entry plus the slip share) turned Compress +26.5° and Crouch +13.2°, but the body went over after
    the release.
  - **3.6w** traced that over-lean to the 1 s stick.

## The question

**What in the body, board and water physics keeps the deep body from leaning into the turn as far as standing tall,
for the same lean asked?**
- Find the cause or causes with evidence: measurements in the game, plus sources.
- Then propose a physics fix, so that the deep stance's turn comes from the physics.
- The fix must not come from controller tuning or a learned correction.

## Read first: the record, and what must not be proposed again

- **Rules 2, 5, 9 and 10:** in the handoff, `docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md` on
  `claude/ride-everything`.
- **3.8a** (`claude/lower-stance`, README §1–§5 and §13): the diagnosis per stance, the nine counterfactuals, the sources.
- **3.8b** (this branch's `docs/research/stability/agile-compress/`, README §3, §4, §8 and §13), and its probe
  `twist-probe.ts`. Its o rows carry `rBank`, `bank`, `roll`, `rail`, `uA`, `uT`, `yd` and the rest.
- **The old rider's studies of the lean, the pull and the rail** (`docs/research/`): `angulation-study.md`,
  `body-lean-study.md`, `lean-in-study.md`, `rail-control-study.md`, `bottom-turn-entry-study.md` and
  `carve-flex-2026-11-10/`. That last one found that "a lower body alone is not the missing piece". They were measured on
  the old rider. Use them as background and for their methods, and check each claim on the new rider before you rely on
  it.
- **Ruled out, do not propose again:**
  - **The physics already settled:**
    - the hull's roll stiffness (step ten's answer in the handoff);
    - 3.4i's list: the roll inertia, the ankle's own 800 N·m/rad, counter-roll, the board's width, and the added mass
      on the wall;
    - as causes of the deep falls (3.8a): the knees' strength (CF2), the drop's stroke (CF6), and the legs' axial
      compliance (CF4).
  - **The controller designs already tried:**
    - 3.6l, a faster lean;
    - 3.6m–3.6o, pictures of the board on the rail and their weights;
    - 3.6q–3.6t, the rail and deep pictures and the slip aim;
    - 3.6u–3.6w, the calm entry, the slip share, the rail loop and less stick;
    - 3.7b and 3.7c, a learned reflex;
    - 3.8b, the picture of the braced twist, its two halves and the damping sensitivity;
    - `LEAN_IN_FEED` and lower rate gains.
- **Still open, from the record:**
  1. **The weight's lever on the board's roll at depth.** A lower centre of mass has less lever across the board for the
     same lean.
  2. **The legs' reach in the board's roll plane.**
     - The surfer stands side-on, so the board's rail-to-rail lean is the body's front–back balance.
     - In a deep crouch the ankles are deeply flexed and the knees are far forward. That may limit the lean differently
        on the toe side and the heel side, so split every measure by rail.
  3. **The drop.** Standing tall gets its rail while dropping into the turn; a held deep crouch has no drop left.
     - **3.8a's sources:** Koolen, Posa and Tedrake 2016, the variable-height pendulum; Berg, Eiken and Tesch 1995, whose
        skiers flex under the turn's load for about 1 s and then extend.
     - **His references:** a real crouch is moderate, and it is "a spike, not a state".
  4. **The weight's place fore and aft at depth:** the rail's bite and the board's pivot. Questions about the water go to
     the advisor.
  5. **The delay against a faster, lower body.** 3.8a's CF3 (67 ms) turned Compress +1.96°.
  6. **Whatever else the evidence shows.**

## The coordinator's decisions (under rule 8)

### Q1, the start

- **The branch:** `claude/deep-lean`, from `claude/agile-compress` `63f2979a`. It holds:
  - the braced legs;
  - the three-flow build and the trunk fixes;
  - 3.8b's switches.
- **The base physics** for this round is `?legTwist=braced`, which he rode and liked. Report today's game beside it.
- **Today's rows and labels:**
  - 3.6j's off rows (`<scratch>/36j/scr/off/`);
  - the labels (`<scratch>/review36j/m/off/big/rides.jsonl`);
  - 3.6z's switch-on rows (`<scratch>/38a/runs/today36z`), which have the same physics and carry the judge's fields.
- **`braced`'s rows:** `<scratch>/38a/runs/fix-braced`, and its full report `<scratch>/38a/full-on/`.
- **Diagnostic changes** are allowed in probes, or behind a switch that is off by default and pinned off online. Never
  change a default.
- **A proposed fix that widens a bound, adds a motor or changes a default** is only a proposal. Those rulings are his.

### Q2, the diagnosis: the lean's chain at depth

Use the 36 Big turns in tall, Compress and Crouch, on the same waves, with `braced` and with today. Look through the steer,
tS 1.0–2.5.
- **The chain from the aim to the turn, link by link:**
  1. the aim's bank;
  2. the commands: the ankle, the twist, the knees and the hips;
  3. the body's bank against the felt vertical;
  4. the board's roll and the rail;
  5. the yaw rate and the turn.
- **Where and when the deep chain loses the lean against tall's,** and in which link.
- **The forces and moments involved:**
  - the ankle's torque, against its bound;
  - the moment of the weight about the board's roll axis;
  - the centre of mass over the feet, across and along the board, and its height;
  - the knees' and ankles' angles, against their ranges;
  - the centre of pressure, against the feet's support.
- **Split every measure** by toe-side and heel-side turns, and by Compress and Crouch.

### Q3, the diagnostic counterfactuals

These are probe-only, labelled as diagnostics, and never served. Change one factor at a time, on the 36 Compress and
Crouch turns with `braced`:
1. **Whatever Q2 points at first.**
2. **Tall's design row for the deep stance, in the balance only.** This separates the design from the body. It is a
   diagnostic only: rule 2 still applies to any fix.
3. **The weight's lever,** for example the height of the centre of mass in the roll plane, if the model allows one clean
   change.
4. **The ankle's range at depth,** if Q2 shows that it binds.
5. **A short drop into the turn from the deep stance,** tall's own mechanism, if the model allows it without a new motor.

**Report for each:**
- balance falls, lasting rides and lost rides;
- H by tS 2.5, paired with today and with `braced`;
- Compress's turn against tall's on the same wave.

**The question for each:** does this factor close the deep turn's gap to tall, and at what cost in stability?

### Q4, the sources

- **One research agent** on how surfers, skiers and snowboarders get the rail and the lean from a low stance:
  - the knee drive;
  - angulation;
  - the weight over the rail;
  - the timing of the compression.

  Cite each claim.
- **Footage:** use the existing reads, not new ones:
  - clips 13–29, on `claude/the-record` and the clip branches;
  - video read 30, on `claude/video-ref-two-surfers`. It found no trunk angle that passes the gate, and a fold that
    depends on the rider.
- **The water-physics advisor** (`.claude/agents/water-physics.md`, on `opus`): consult it only for a new question about the
  board in the water. One example is the rail's bite against the load's height or its place fore and aft.

### Q5, the conclusion and the fix

- **The cause or causes,** ranked by evidence.
- **The proposed physics fix,** with what it changes and which parts need his ruling.
- **A test of the leading fix,** behind a switch that is off by default, on top of `braced`. Judge it by rule 9's four lines,
  on the 36 Compress turns paired with today:
  1. balance falls ≤ 9;
  2. the paired heading median ≥ 0;
  3. no lasting ride lost;
  4. no group of the stability report with more balance falls than today.
- **Report beside the lines:**
  - **Compress's H against `braced`, and its gap to tall** (−13° today). The agility goal is to close that gap with no
    more falls than `braced`.
  - **Crouch and tall** the same way, plus the straight rides and the test wave.
- **Two traps to avoid:**
  - A fix that keeps the falls down by turning less does not pass. That was 3.7b's trap.
  - A fix that turns more but falls more is a trade. Report it as a trade, never as progress, because his objective is
    both.

### Q6, the controls

- **`npx tsc -b` is clean.** The gain lock passes 5 of 5 with its file unchanged, and 3.8b's twist-picture lock passes.
- **With the switches off:**
  - the quick report has 26 of 26 lines identical to `baseline-quick.json`;
  - the byte check is at the reference;
  - the full report has 227 of 227 identical.
- **`npm run report:stability`:** the quick run after each change, and the full run with the fix's switch before the
  hand-back. Report and explain every regression. Note that the report counts a fall as sooner only when it comes
  strictly more than 0.25 s sooner (3.8b §13.3).
- **Every switch or probe is inert when off.**

## The evidence to return

- **README sections:**
  - the diagnosis;
  - the counterfactuals;
  - the sources;
  - the cause and the fix;
  - the fix's test, with rule 9's four lines;
  - the regressions;
  - the controls;
  - "For Vicente", in plain, short sentences;
  - findings;
  - predictions against results;
  - the edits How the Surfer Moves needs;
  - what is not done;
  - where everything is.
- **Every physical result** carries its input, sample, time and reference frame.
- **Raw rows** go in `<scratch>/38c/`, where `<scratch>` is
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`.

## Logistics

- **Processes:** at most 6 game processes. Start a new one only while fewer than 8 run machine-wide, because he may ride on
  5184. Work only in `.claude/worktrees/deep-lean`. Never touch the other worktrees: `lower-stance` (its dev server is
  serving him), `agile-compress`, `record`, or any other.
- **Usage:** the weekly window was at about 2 % at 16:40 UTC. Stop new work near 99 %, and commit and push with notes.
- **The network:** retry pushes, and never lose rows.
- **Commits:**
  - Each ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/deep-lean"` and verify with `git ls-remote`.
  - Open no PR.
  - Stage only your own paths. Never `git add -A`, never commit `node_modules`, never a bare `git stash`.
- **Tests:** run vitest with a path filter in the worktree. Run benchmarks as bundled Node.
- **Effort: xhigh.** It is a hard root-cause investigation (`CLAUDE.md`).
- **Registration:** register each counterfactual's line and the fix test's lines before you read their numbers.
- **Interim notes:** if the harness forces a pause while runs are going, keep the note to one line and keep working.
