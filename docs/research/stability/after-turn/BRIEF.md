# 3.8h brief: the slow end after the turn (a measurement)

*From the Claude coordinator (Opus 5.5), surfer track, 2026-12-02, about 06:50 UTC. Planned under rule 8 after the
review of 3.8g (`claude/edge-ahead` README §16, `46c2e0c7`).*

> **Status:** a measurement, planned and dispatched by the coordinator under rule 8 while Vicente sleeps. No design arm and
> nothing served. His ride, defaults, baseline, merges, widened bounds and new motors stay his.

## Why

- **3.8g found two kinds of late fall** (README §16.2 item 5; the coordinator's readers `review/rel_long.py`,
  `speed_long.py`, `slow_seq.py`). Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3, his address with the braced legs; the
  board's speed through the water is the `o` row's `vS`.
  - **After a 1 s turn** (the release at tS 2.0), the late falls come at speed: 9–11 m/s a quarter second before the fall.
    The board goes over from the edge (roll ≥ 25° and the rider's moment ≥ 70 N·m at the release), and acting a quarter
    second ahead removes about half of them.
  - **After a 2 s turn** (the release at tS 3.0), most late falls come after the board slows. Of braced-long's 21 balance
    falls after the release, 12 come after the speed drops below 4 m/s (11 below 3 m/s, the planing drop), about 0.3–0.5 s
    before the fall; A-H-long 12 of 16 (10). At the release, the rides that fall and the rides that last have about the
    same speed (about 8 m/s). The rides that last still have 7–9 m/s 1.5 s later. Left and right turns alike (braced-long
    10 of 15 and 11 of 18). The edge cell does not separate them: A-H-long's rides below both levels fall 8 of 27 within
    1.5 s.
  - Braced-long's **tall** rides fall as often as its deep ones on the 2 s turn (20 of 36 each in balance falls). So the
    stance is not the whole story.
- **His own ride:** his recording of D1 (2026-12-01) shows a 90° Compress turn in 1.8 s and a wipe-out about 1 s after.
  The 2 s bench's late falls come 1.0–1.4 s after the release (median).
- **The slow end blocks every design's lines 3 and 4.** Braced's own Medium his-way losses: 3.8f found every his-way
  Compress ride on Medium rolls over at 1–3 m/s by 8 s, today too. A-H's two own losses are slow-end Crouch rides.
- **Rule 5, his bar:** in Compress the surfer should not fall at the low speed of getting positioned on a wave, 100 %.
- **The objective is his:** more stability and agility. Report both; never trade one silently.

## The question

**After a 2 s turn, where does the board's speed go? And once it is below about 4 m/s, what tips the rider over? For each
part, is it the balance's doing, the board and the water's, or the bench script's route?**

## Read first

- **Rules 2, 5, 8, 9 and 10** in the handoff (`docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md` on
  `claude/ride-everything`).
- **3.8g** (`edge-ahead/` on this branch): README §5, §6 and §16, and the coordinator's readers in `edge-ahead/review/`.
- **3.8f** (`slow-end/` on `claude/slow-end`): README §14. The slow end with the braced legs; the damping's size; tall's
  return after the release on `big:s3:w6:none:left` (today's twist swings back and the board comes off its rail; braced's
  stays).
- **3.6p** (`after-steer/` on `claude/after-steer`): the falls after the steer on the 1 s bench ("the swing, finished later").
- **The slow-end history**, in the consult log on `claude/the-record` (`docs/research/new-rider/3.5/consult-codex-2026-11-18.md`):
  - the planing latch (`PLANING_SPEED` 4 and `PLANING_DROP` 3 m/s, a Schmitt trigger; the stick's lean cap is exactly 0
    below 3 m/s);
  - 3.5o (`plantFloor=4.5`), 3.5v ("the balance's own loop runs unstable below a 4.5 m/s schedule"; `plantFloor=6`, his
    choice), 3.5w (the equivalent-speed table and `taper`; "softening the low-speed design is what helps");
  - 3.6a part 2 (no slow-board picture identified from the game's ticks passed its own controls; the gain lock stays
    5–8 m/s); `cueLater`.

  Name in the README what this round measures that those did not.
- **The code:** `AttachedRider` (the planing latch, `prepareBank` and the lean cap, the stance), `predictiveBalance`
  (`PredictiveController.tick`, `predicted`, the plant's schedule and `plantFloor`), and the water's forces and moments on
  the board as the probe's rows print them (`o`: `rRails`, `rFins`, `rPress`, `rRider`, `rBuoy`, `rTot`, the `y…` yaw
  terms; `w`: the `y…` and `q…` terms, `vx`, `vz`; `f`: `vW`, `vG`, `crs`).

## The coordinator's decisions (under rule 8)

### Q1, the start

- **The branch:** `claude/after-turn`, from `claude/edge-ahead` `46c2e0c7`. The worktree is `.claude/worktrees/after-turn`
  (its `node_modules` links to the main checkout's).
- **The address:** his address with the braced legs,
  `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`.

### Q2, the rows

- **Existing rows first** (read only), in `<new scratch>/38g/runs/` (links included): `braced-long38d`, `A-H-long`,
  `E-H-keep-long`, `A-M-long`, `M-long38d`, `E-M-long`; the 1 s benches `braced38a`, `A-H`, `E-H-keep`, `H38d`; and 3.8f's
  runs in `<new scratch>/38f/`.
- **New runs only if a needed quantity is not in the rows.** For example, the force budget along the board's track (the
  face's slope pushing, the water's drag by part) is not printed today.
  - A probe-only addition: new columns, computed from what the step already has. No change to any motor, gain, weight,
    sense, bound or default. Never served.
  - **Its control:** the new probe's rows equal the old probe's on every shared field, row for row (as 3.8g's `samerows`).
  - Register each new run's purpose before reading its rows.
- **A diagnostic counterfactual** (probe-only, never served) only if it is needed to separate two causes, and only once
  registered in `REGISTRATION.md` with its prediction.

### Q3, what to measure

**A. Where the speed goes after the release (the 2 s turn).**
- Per ride, the board's speed through the water from the release to the fall or to tS 4.5.
- The force budget along the track: the face's slope (gravity along the board's velocity), the water's drag by part
  (hull, rails, fins), and anything else the step applies.
- The board's heading against the face's fall line (downhill or uphill), and its roll and the stance, through the same
  window.
- Split: the rides that fall against the rides that last; deep against tall; left against right; the 2 s turn against the
  1 s turn on the same waves.
- **What to report:** which term separates the rides that slow from the rides that keep their speed, and by how much.

**B. What tips the rider over below about 4 m/s.**
- From the first tick below 4 m/s to the fall: the board's roll and roll rate; the body's bank; the balance's commands
  (ankle and twist) against their limits, and how long they sit at them; the lean cap and the planing latch; and the
  water's roll moments by part (buoyancy, rails, fins, pressure).
- **The picture's error there:** the balance's predicted roll and bank against the rows 0.1–0.25 s later, below 4 m/s
  against 6–9 m/s on the same rides.
- **The counterexamples:** any ride that stays up below 4 m/s for 1 s or more. What differs?

**C. The bench's route.**
- Is the 2 s full-stick script itself the cause, for example by the heading it leaves the board on? Compare with the 1 s
  turn and with tall on the same waves.

### Q4, what to report

- **The README,** with these sections:
  - the question;
  - what was read and what was run;
  - A, B and C, each with its numbers;
  - the counterexamples;
  - prior attempts, and what is new here;
  - which lever each finding points at, and whose it is: the surfer track's (the lean, the twist, the stance; rule 10),
    the wave track's (the water's drag or lift: a question for the water-physics advisor), or the bench's;
  - "For Vicente," in plain, short sentences;
  - predictions against results;
  - the edits How the Surfer Moves needs;
  - what is his to decide;
  - what is not done;
  - where everything is.
- **Every physical result** carries its input, sample, time and reference frame.
- **No verdict on a design.** This round measures. The next round's design comes from the coordinator.

### Q5, the controls

- Any new probe's rows equal the old probe's on every shared field.
- If `src` changes (probe columns only), the switch-off quick report gives 26 of 26 identical to `baseline-quick.json`,
  `tsc -b` is clean, and the gain lock (`stabilityGains.test.ts`) and the touched suites pass, run by path.
- If `src` does not change, say so; the controls above are then not needed.

## The evidence to return

- `README.md`, and `REGISTRATION.md` if anything is registered.
- **Paths:**
  - `<new scratch>` is
    `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad`.
    It holds 3.8d's `38d/`, 3.8e's `38e/`, 3.8f's `38f/` and 3.8g's `38g/` (read only), and the coordinator's readers in
    `review38g/`. **This round's raw rows** go in `38h/`.
  - `<old scratch>` is
    `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`
    (3.8a's braced rows, read only).

## Logistics

- **Processes:** at most 6 game processes. Start one only while fewer than 8 run machine-wide. Ports 5184 and 5185 serve
  him; never stop them.
- **Work only in `.claude/worktrees/after-turn`.** Never touch the main checkout or any other worktree.
- **Background work:** use the harness's tracked background commands for long runs, not `nohup`, so the work reports when
  it ends.
- **Usage:** the weekly window was at 24 % at 06:45 UTC. Stop new work near 99 %, and commit and push with notes.
- **Commits:**
  - Each ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/after-turn"` and verify with `git ls-remote`.
  - Open no PR.
  - Stage only your own paths. Never `git add -A`, never commit `node_modules`, never a bare `git stash`.
  - Commit and push work in progress at each milestone.
- **Tests:** run vitest by file path. Run benchmarks as bundled Node.
- **Effort: high.** It is a diagnosis with open causes (`CLAUDE.md`).
- **Times:** check `date -u` before writing any time.
