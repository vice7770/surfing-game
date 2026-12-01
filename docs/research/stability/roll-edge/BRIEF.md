# 3.8e brief: keep the deep turn's extra lean, and stop the board before the edge

*From the Claude coordinator (Opus 5.5), surfer track, 2026-12-01, about 23:20 UTC. It was planned under rule 8, after
3.8d's review (`claude/lean-metres` README §16, `a5f71279`).*

> **Status:** planned and dispatched by the coordinator under rule 8. Vicente's standing word is to plan and run surfer
> rounds, judged by the stability system.
>
> This is a **controller round under rule 10**: the stick sets the turn, and the balance may shape the lean (#215).
> 3.8d showed that asking the deep stances for standing tall's moment turns them further. The cost comes after the
> release. It is decided by how far the board has gone onto its rail by the time the stick is let go.

## His words

- **His objective** (2026-11-30): "more stability and agility for the surfer". Judge and report both, and never trade
  one for the other silently.
- **His ride of 3.8b's D1** (2026-12-01, about 19:25 UTC): "the turn is still quite slow its not as agile on the turn
  yet … on a bigger wave there was wobble once and the surfer fell".
- **When the wobble came** (about 20:00 UTC): "After a turn". His recorded ride wiped out about 1 s after a 1.8 s
  Compress turn.
- **His ride of the dip by hand** (about 20:50 UTC): "it does increase but also makes it more unstable because of the
  quick stance change".
- **His Ruling C** (2026-11-17): Compress stays a held stance.
- **Out of scope:** the waves' speed, and the wave track (another session works on it).

## The measured facts (3.8d; every number verified by the coordinator in README §16)

*The bench: Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3. His address with
`&cueLater=on&plantFloor=6&flows=three&legTwist=braced`. The full stick ±1 from tS 1.0 for 1.0 s, held to tS 5.0, on
the 36 turns per stance. Signs are toward the steer. M = −g·`qRid` is the rider's roll moment on the board (N·m;
positive puts the inside rail down). The roll is the board's (`o` rows). "After the release" means a balance fall after
tS 2.0 and before 3.5.*

- **The balance's aim asks the deep stances for less.** For the same stick, its steady turn holds 11 % (Compress) and
  20 % (the tuck) less ankle torque than tall's. That means less roll and a slower turn.
- **`?leanMetres=moment` (M)** asks about 1.12× the lean in Compress and 1.23× in the tuck at the bench's speeds.
  - Compress turns +3.7° against braced by tS 2.5, on 21 of 22 rides. Its gap to tall on the same rides goes from
    −12.8° to −6.1°.
  - Compress has 10 balance falls (0 inside the steer), against braced's 9. Crouch has 14, against 6.
  - The Big set has 61 balance falls, against braced's 52 and today's 77.
- **`height` (H)** closes the gap (+10.6°), with 13 and 14 falls.
- **The returns at the release** did not help without giving back the turn. `-stick` changed nothing. `-body` got 8
  falls and turned +1.0°.
- **The deciding state** (README §16.3; `review/p15d.py`, `p18d.py`). Deep stances, rides up at tS 2.0, s1 w9 apart:

| at tS 2.0 | the rider's moment ≥ 70 N·m and the board's roll ≥ 25° | the moment < 70 N·m and the roll < 25° |
| --- | --- | --- |
| braced: falls after the release | 4 of 4 | 1 of 36 |
| M | 11 of 11 | 1 of 26 |
| Mb | 10 of 11 | 0 of 19 |
| H | 16 of 19 | 0 of 21 |

  - By roll alone at tS 2.0: below 20°, 0–2 of 21–33 fall per arm. At 25° or more, braced falls 4 of 7, M 11 of 15 and
    H 17 of 21.
  - The arms fall more because they bring more rides past the edge by the release: braced 7, M 15, H 21.
  - Once a board is there, cutting the ask at the release does not save it.
  - **Tall tolerates more:** braced's tall falls 5 of 8 from that cell and 0 of 4 below it.
  - The largest roll at any time separates the rides poorly: many pass 25° during the steer and last. The state at the
    moment of release is what separates them. This is a correlation, so testing it is this round's job.
- **The extra turn does not need the rides past the edge.** On the rides below 25° at the release, M turns +3.0° by tS
  2.5 against braced (35 pairs, 32 up), and H turns +6.3° (26 pairs, all up).
- **The long turn** (the full stick for 2.0 s):
  - Braced falls 20 / 20 / 18 of 36 (tall / Compress / Crouch). Of those, 9 / 9 / 8 come while the stick is still held,
    at tS 2.1–2.9.
  - M turns Compress +6.0° by tS 3.0 and moves falls into the steer (12 inside, against 9).
- **Line 3, read on every ride as the handoff words it,** is missed by M and Mb on Crouch turns. Braced itself loses
  three rides that last today: `big:s3:w6:none:left`, and the knife-edge `med:s1:w6:hisway` and `med:s2:w11:hisway`,
  which today lasts with a lowest reserve of 0.000.

## The question

**Keep the deep stances' extra lean through the steer. While the stick is still held, stop the board before the edge
the rows show (far onto its rail, with the rider's moment well past the 55–60 N·m step). Then the release starts from a
state the pair comes back from.**
- The stick sets the turn (rule 10), and the balance may shape the lean.
- Compress is the target. Report Crouch beside it. Tall keeps today's design.
- His objective is both: the falls after the release back to braced's or fewer, and the extra turn kept.

## Read first, and what must not be proposed again

- **Rules 2, 5, 9 and 10:** in the handoff, `docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md` on
  `claude/ride-everything`.
- **3.8d** (this branch's `docs/research/stability/lean-metres/`): README §1, §2, §4, §6, §7 and §16, `REGISTRATION.md`,
  its probe `metres-probe.ts`, its `tools/`, and the coordinator's readers in `review/` (`p14d.py`–`p18d.py`).
- **3.8c** (`deep-lean/`) and **3.8a** (`lower-stance/`) behind it.
- **Do not propose again:**
  - **3.8d's returns at or after the release** (`-stick`, `-body`). They act too late.
  - **Shortening or capping the player's stick** (3.6w's route). The stick is his (rule 10).
  - **3.6l, a faster lean.**
  - **3.6u's B** (a calm entry plus the slip share).
  - **3.6m–3.6t** (pictures of the board on the rail, their weights, the slip aim) and **3.6v** (the rail loop).
  - **3.7b and 3.7c**, a learned reflex. It traded the good rides' turn for the bad rides' rescue.
  - **3.8b's picture of the braced twist** (D1), and **3.8c's ankle lever** as the agility fix.
  - `LEAN_IN_FEED` and lower rate gains.
  - **The physics already settled:** step ten, 3.4i's list, and 3.8a's CF2, CF4 and CF6.
- **What is new here:** a limit keyed to the board's measured state while the stick is held. No earlier round limited the
  board's state during the steer. The schedule's `railCap` caps the design's rail knot, not the board.

## The coordinator's decisions (under rule 8)

### Q1, the start

- **The branch:** `claude/roll-edge`, from `claude/lean-metres` `a5f71279`. It holds 3.8d's `leanMetres` switch, the
  braced legs, the three-flow build, and 3.8b's and 3.8c's switches.
- **The base** is `?legTwist=braced`, and the main arm adds `&leanMetres=moment`. Report braced, M and today beside it.
- **Earlier rows, read only:**
  - **under `<old scratch>`:**
    - today: 3.6j's off rows `36j/scr/off/`, with the labels `review36j/m/off/big/rides.jsonl`;
    - braced: `38a/runs/fix-braced`, and its full report `38a/full-on/`.
  - **3.8d, under `<new scratch>/38d/`:**
    - the runs `runs/*` (M, H, Mb, braced-long, M-long);
    - the full reports `full-M/`, `full-Mb/` and `full-off/`.
- **Every change goes behind a switch** that is off by default and pinned off online. Never change a default.
- **A design that widens a bound, adds a motor or changes a default** is only a proposal. Those rulings are his.

### Q2, the design

- **The edge.** While a deep stance and the stick are both held, the lean asked stops pushing the board further once
  it nears the edge. The lean sent is held, or eased back toward the body's own lean at the lean's pace, until the board
  is back under the edge. After the release, the lean asked follows the stick down, as in M. Tall keeps today's design.
  - **Its key** is yours to choose, and you register it from 3.8d's rows before any new run. It can be the board's roll
    (the balance's own estimate), the rider's moment on the board, or both. Use only what the rider senses or the
    balance already estimates (rule 2). Name what you read in the code.
  - **Its levels** are registered from 3.8d's rows. My reading is a roll of about 20–25° with the moment at about
    65–70 N·m. Add one margin arm a step lower.
  - **Where it enters:** the lean handed to the balance, as 3.8d's `metresLean` does. That keeps it a reference change
    under rule 10. A limit on the ankle's torque command is a proposal only, for his ruling.
  - **Explain it with the chain on the bench,** as 3.8d did: the lean sent → e and cPA → M → the rail → the yaw. Report
    the release table (below) for every arm.
- **The arms,** each registered before its rows:
  - **E-M:** M plus the edge. This is the main arm.
  - **E-H:** H plus the edge. This is the agility arm.
  - **E-braced:** the edge alone, on braced with no extra lean. Does it cut braced's own late falls, and at what cost
    to the turn?
  - **A margin arm:** the main arm's levels one step lower.
  - **Optionally, tall with the edge,** as a check only, never chosen. Tall falls 5 of 8 in the edge cell.
- **The chosen arm** for the long turn and the full report is picked by a rule you register before any arm's rows: the
  most of rule 9's lines 1–3 on the bench, then the fewest Compress falls after the release, then the larger Compress H
  against braced.

### Q3, the lines

**Rule 9's four lines:**
1. balance falls ≤ 9 on the 36 Big Compress turns;
2. the paired heading median by tS 2.5, against today, ≥ 0;
3. no ride that lasts today falls. Read it on every ride of the full report, as the handoff words it, and report the
   Compress-turn reading beside it. List braced's own three apart;
4. no group of the stability report with more balance falls than today.

**Reported beside them:**
- **Compress's H** against braced and against M, and the gap to tall. Give each on all the rides and on the rides that
  end the steer below the edge.
- **Crouch and tall,** the same way.
- **The release table** for every arm (as `review/p15d.py` and `p18d.py`): how many rides end the steer in the edge
  cell, and the falls after the release in each cell.
- **The falls inside and after the steer,** split.
- **The long turn:** the full stick for 2.0 s, held to tS 6.0. Give the falls (inside and after), and H by tS 3.0. The
  edge should help most here, and his recorded ride was a long turn.
- **The slow end** (Medium his way, Big s3 w3), the straight rides and the test wave.

**Two traps to avoid:**
- **A design that keeps the falls down by turning less does not pass.** That was 3.7b's trap, and Mb's. Check H on the
  rides below the edge against M's +3.0°.
- **A design that turns more but falls more is a trade.** Report it as a trade, never as progress.

### Q4, the controls

- **`tsc -b` is clean.**
- **These tests pass:**
  - the gain lock, 5 of 5, with its file unchanged;
  - 3.8b's twist-picture lock;
  - `ankleLever.test.ts`;
  - `leanMetres.test.ts`.
- **With the new switch off:**
  - the quick report has 26 of 26 lines identical to `baseline-quick.json`;
  - the byte check is at the reference;
  - the full report has 227 of 227 identical;
  - this branch's probe with `&legTwist=braced&leanMetres=moment` equals 3.8d's `M` row for row;
  - with `&legTwist=braced` alone, it equals `fix-braced`.
- **With the switch on,** tall's rows equal braced's, except in the optional tall arm.
- **`npm run report:stability`:**
  - Run the quick report after each change, and the full report with the chosen arm before the hand-back.
  - Explain every regression.
  - List the rides that sit exactly at 0.25 s.
- **Every switch is inert when off.**

## The evidence to return

- **README sections:**
  - the design, its key and its chain;
  - the arms and rule 9's four lines;
  - the release table;
  - the long turn;
  - the regressions;
  - the controls;
  - "For Vicente", in plain, short sentences;
  - findings;
  - predictions against results;
  - the edits How the Surfer Moves needs;
  - what is not done;
  - where everything is.
- **Every physical result** carries its input, sample, time and reference frame.
- **Paths:**
  - `<old scratch>` is
    `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`.
    It holds earlier rounds' rows, read only.
  - `<new scratch>` is
    `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad`.
    3.8d's rows are in `38d/` (read only). **This round's raw rows** go in `38e/`.

## Logistics

- **Processes:** run at most 6 game processes. Start a new one only while fewer than 8 run machine-wide, because he may
  ride on ports 5184 and 5185.
- **Work only in `.claude/worktrees/roll-edge`.** Its `node_modules` is a link to the main checkout's.
- **Never touch** the main checkout (another session works on the wave track there) or any other worktree:
  `lean-metres`, `lower-stance`, `agile-compress`, `deep-lean`, `record`, `thrown-lip` and the rest.
- **Usage:** the weekly window was at 14 % at 23:10 UTC. Stop new work near 99 %, and commit and push with notes.
- **The network:** 3.8d's builder lost its session to a network error once. Commit and push work in progress at each
  milestone, retry pushes, and never lose rows.
- **Commits:**
  - Each ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/roll-edge"` and verify with `git ls-remote`.
  - Open no PR.
  - Stage only your own paths. Never `git add -A`, never commit `node_modules`, never a bare `git stash`.
- **Tests:** run vitest by file path in the worktree, for example
  `./node_modules/.bin/vitest run src/physics/leanMetres.test.ts`. A name filter with `--dir src` finds nothing. Run
  benchmarks as bundled Node.
- **Effort: high.** It is an implementation with open causes (`CLAUDE.md`).
- **Interim notes:** if the harness forces a pause while runs are going, keep the note to one line and keep working.
