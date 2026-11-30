# 3.8a brief: why does a lower stance fall more in a turn?

*From the Claude coordinator (Opus 5.5), surfer track, 2026-11-30, about 19:30 UTC.*

> **Status:** planned on Vicente's word "Yes, start it" (2026-11-30, about 19:25 UTC). It answers my question: "Shall I
> start a physics root-cause round on this now?". This is a root-cause investigation of the physics, not a controller
> round.
>
> **Running beside it:** 3.7c (`claude/reflex-turn`, the learned reflex with the turn required), now limited to 4 game
> processes. Port 5184 serves his three-flow surfer. Do not touch those worktrees, or `plan-library`, `look-ahead`,
> `less-stick`, `turn-entry` or `turn-search`.

## The owner's words

- **About 09:05 UTC:** "the balance and wave cutting setup still the same issue. Balance seems to be improving but still
  the surfer needs bette center of gravity, no surfer falls on a 2 meter waves while turning to start the wave".
- **About 19:20 UTC:** "those moves are more for realism and physics help. Itself should not fix the big 'stability and
  agility issue'".
- **His main objective (11:00 UTC):** "more stability and agility for the surfer".
- **His rule 5** (2026-11-16): "In compress the surfer should not fall in the lower speed of getting positioning in a
  wave … because the center of gravity is supposed to do that."

## The measured fact this round must explain

Today's game is 3.6j's off rows: Canyon Big, seeds 1–3, his address with `&cueLater=on&plantFloor=6`, and the bench's
full stick from tS 1.0 for 1.0 s. Balance falls, by the report's cause rule:

| stance | turns (36 each) | straight rides (18 each) |
| --- | --- | --- |
| standing tall | **15** (7 last) | – |
| Compress | **19** (5 last) | 1 |
| Crouch | **20** (4 last) | 1 |

**In the game, going lower makes the turn fall more. In real surfing the lower stance is the stable one.** Straight
rides are fine, so the trouble is in the turn.

## The question

What in the body, board and water physics makes a lower stance less stable in a turn? Find the cause or causes with
evidence: measurements in the game, plus sources. Then propose a physics fix, so that stability and agility come from
the physics. The fix must not come from controller tuning or a learned correction.

## Read first: the record, and what must not be proposed again

- **Rule 2 and rules 5, 9 and 10:** in the handoff, `docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md` on
  `claude/ride-everything`.
- **Ruled out, do not propose again:**
  - **the hull's roll stiffness.** Step ten's answer, handoff "STEP TEN'S ANSWER (advisor, PR #380)": K_hull is about
    100 N·m/rad at 5–7 m/s, right within about 1.5×, so the hull is not the bug, and "no hull value can save the rider".
  - **3.4i's list:** the roll inertia, the ankle's own 800 N·m/rad, counter-roll, the board's width, and the added mass
    on the wall.
- **Still open, from the record:**
  1. **The delay** (`docs/research/new-rider/ruling-29.md`, about L705). A lower stance falls faster, so the 0.1 s delay
     costs it more. 3.6h's quicker rider (67 ms) cut Compress's Big falls from 19 to 6.
  2. **The depth.** His Kirra and Shorts references (handoff L176–190 and L408–419) show a real crouch is moderate
     (knees 100–115°, hips 55–65 % of standing), held for 0.5–1 s: "a spike, not a state". The game's Compress is a
     held crouch of about 66°, deeper than the reference's deepest. The achieved depth also overshoots the 0.30 m ceiling
     on 28–95 % of Compress's live ticks (handoff about L842–852).
  3. **The knees' strength at depth.** `kneeStrength` gives 3.0, 2.25, 2.1 and 1.9 body weights for tall, Crouch,
     Compress and tuck (`standingBody.ts`, `KNEE_TORQUE = 300`, provisional). 3.6w found the knees' reserve at 0 at the
     release on many deep falls.
  4. **The legs as suspension.** Does the board's motion pass straight into the body, or do the legs absorb it as a real
     surfer's do?
  5. **Whatever else the evidence shows.**
- **3.6z's judge instrumentation** is on this branch. The bar's five margins and `ft`, the test that ended each ride,
  are on the rows with `&flows=three`, and those rides' physics is identical to today's (756 of 756 row groups). Its
  Canyon Big rows are already in `<scratch>/36z/big-three/`.

## The coordinator's decisions (under rule 8)

### Q1, the start

- **The branch:** `claude/lower-stance`, from `claude/three-flow` `d77a7256`. It has today's game, the probe hook and
  the judge's instrumentation.
- **Diagnostic changes are allowed** in probes or behind a switch that is off by default. Never change a default.
- **A proposed fix that widens a bound, adds a motor or changes a default** is only a proposal. Those rulings are his.

### Q2, the diagnosis: same waves, three stances

- **For every one of the 36 Big turns,** in tall, Compress and Crouch, from saved rows first:
  - which test ended each balance fall: the capture point, grip, knees, posture or flight;
  - each margin's course over the second before the fall.
- **Then, around the stick and the fall,** compare the three stances on the same waves:
  - the depth, targeted and achieved;
  - the knees' reserve;
  - the board's rail and roll;
  - the body's bank against the felt vertical;
  - the centre of gravity's height and its place over the feet, across and along the board;
  - the capture point's margin and its speed.
- **The aim:** what differs physically, at the moment it matters, between the stance that stands and the one that
  falls.

### Q3, the diagnostic counterfactuals

These are probe-only, labelled as diagnostics, and never served.
- **The tests:** one physical factor changed at a time, on the 36 Compress and Crouch turns:
  1. a moderate depth, the reference's crouch;
  2. the knees' strength;
  3. the delay (3.6h already measured 67 ms; reuse it where you can);
  4. the legs' compliance, if the model has a stiffness or damping for it;
  5. any other factor that Q2 points at.
- **For each,** report the balance falls and the turn (H by tS 2.5, paired with today), so that both stability and
  agility are measured.
- **The question for each:** does this factor make lower more stable than tall, as in real surfing?

### Q4, the sources

Use one research agent on the biomechanics: why a lower centre of gravity is more stable for real surfers. Consider:
- suspension;
- base support;
- the knee's lateral authority;
- the felt vertical in a turn;
- the timing of the crouch.

Cite each claim. Consult the water-physics advisor (`.claude/agents/water-physics.md`, on `opus`) only for any new
question about the board in the water that step ten did not settle.

### Q5, the conclusion and the fix

- **The cause or causes,** ranked by evidence.
- **The proposed physics fix,** with what it changes and which parts need his ruling.
- **A small test of the leading fix,** behind a switch that is off by default. Judge it by rule 9's first three lines,
  on the 36 turns, for each of Compress and Crouch:
  1. balance falls ≤ 9;
  2. the paired heading median is ≥ 0;
  3. no lasting ride is lost.
- **Report the straight rides and tall beside.** The fix must not trade agility for stability.

### Q6, the controls

- `npx tsc -b` is clean, and the gain lock passes 5 of 5 with its file unchanged.
- At the start, the quick report has 26 of 26 lines identical to `baseline-quick.json`, and the byte check is at the
  reference.
- Every switch or probe is inert when off. Before the hand-back, run the full report.

## The evidence to return

- **README sections:**
  - the diagnosis;
  - the counterfactuals;
  - the sources;
  - the cause and the fix;
  - the fix's test;
  - "For Vicente", in plain, short sentences;
  - findings;
  - predictions against results;
  - the edits How the Surfer Moves needs;
  - what is not done;
  - where everything is.
- **Every physical result** carries its input, sample, time and reference frame.
- **Raw rows** go in `<scratch>/38a/`, where `<scratch>` is
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`.

## Logistics

- **Processes:** at most 4 game processes while 3.7c runs. Start a new one only while fewer than 8 run machine-wide.
  When 3.7c ends, you may use 6.
- **The worktree:** `.claude/worktrees/lower-stance`, with `node_modules` symlinked to the main checkout's.
- **Usage is not a limit** (his word). Only near a hard limit, commit and push with notes.
- **The network:** DNS has failed several times. Retry pushes, and never lose rows.
- **Commits:**
  - Each ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/lower-stance"` and verify with `git ls-remote`.
  - Stage only your own paths. Never `git add -A`, never commit `node_modules`, never a bare `git stash`.
- **Tests:** in a worktree, run vitest with a path filter. Run benchmarks as bundled Node.
- **Effort: xhigh.** It is a hard root-cause investigation (`CLAUDE.md`).
- **Registration:** register each counterfactual's line and the fix test's lines before you read their numbers.
- **Interim notes:** if the harness forces a pause while runs are going, keep the note to one line and keep working.
