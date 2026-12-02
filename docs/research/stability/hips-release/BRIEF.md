# 3.8k brief: let the hips go at the release (Compress and Crouch)

*From the Claude coordinator (Opus 5.5), surfer track, 2026-12-02, about 14:42 UTC. Planned under rule 8 after his ruling
"Physics decides" (about 14:40 UTC).*

> **Status:** a design behind an off-by-default switch, judged by rule 9 against braced. Nothing is served without his
> word. His ride, defaults, baseline, merges, widened bounds and new motors stay his.

## Why

- **His rulings today:**
  - "braced is normal": rule 9 reads against his address with the braced legs, and the baseline is theirs;
  - rule 12: the way out of a turn stays low in Compress, the weight centred;
  - "Physics decides": where the board crawls, a fall is physics. The work keeps the board fast, and fixes the falls a
    real surfer would not have.
- **3.8i found one exit change that saves falls at speed** (`claude/long-exit`, README §4, §6, §15): E-twist-drop, the hips'
  active twist torque (the balance's twist command) set to 0 for 0.3 s from the release, with the joint's passive spring
  and damper kept (`WOBBLE.exitTwist = 2`, probes only).
  - On the 2 s turn it cuts the run-on about 3.5° and saves two Compress falls at speed (`s3:w6`, `s3:w9`). The slow ends
    stay.
  - In its full report against braced: Big 50 against 52, Big Compress 7 against 9, test wave 11 and 12, Medium 15, and
    none of braced's 61 lasting rides lost.
  - **But** it also acts on Snap turns: 13 Snap turns fall 0.3–1.7 s sooner (20 regression lines).
- **3.8j's dry legs** (`?deckHollow=dry`) keep more speed. They lose two Crouch rides of one wave (`big:s3:w13:crouch:left`
  and `:right`): at a fast 1 s turn's release, the dry deck no longer catches the roll. A change that tames the roll at
  the release might save them.
- **The objective is his:** more stability and agility. Report both; never trade one silently.

## The question

**As a design for Compress and Crouch only, does letting the hips go at the release pass rule 9 against braced, alone and
with the dry legs?**

## Read first

- **Rules 2, 3, 5, 9, 10 and 12** in the handoff (`docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md` on
  `claude/ride-everything`), with today's notes under rules 5 and 9.
- **3.8i** (`docs/research/stability/long-exit/` on this branch): README §2 (the arms), §4, §6 and §15; the exit knobs in
  `wobbleKnobs.ts` and `AttachedRider` (the exit clock, `twistHeld`).
- **3.8j** (`docs/research/stability/dry-legs/`): README §3.2 (the two lost Crouch rides traced), §5 and §14.
- **3.8f** (`claude/slow-end` README §14): tall's return after the release, and what the twist does to the rail.
- **The stability README** §12 (the braced baseline).

## The coordinator's decisions (under rule 8)

### Q1, the start

- **The branch:** `claude/hips-release` at `7620d590`, which is `claude/dry-legs` `09213553` with `claude/long-exit`
  `f33893e4` merged in. So it has the braced baseline, `?deckHollow=dry` and 3.8i's exit knobs. `tsc -b` is clean, and
  the deck-hollow, exit-knob, gain-lock, body-water and edge-ahead suites pass (30 of 30). The worktree is
  `.claude/worktrees/hips-release` (its `node_modules` links to the main checkout's).
- **The address:** his address with the braced legs,
  `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`.

### Q2, the design

- **A switch**, for example `?hipsRelease=on`, off by default and pinned off online. It may be ridden, so it is not a
  probe-only knob.
- **What it does:** E-twist-drop's action, only while Compress or Crouch is held. From the release (the first substep with
  the stick back inside its deadband after a press), the hips' active twist command is 0 for 0.3 s. The joint's passive
  spring and damper stay, the clamps still bind, and the filter and the predictor are fed the command sent. Tall and Snap
  are untouched.
- **A probe-only knob for the duration** (0.2 and 0.4 s) is allowed as a sensitivity check. Register it first.
- **Rules:**
  - rule 2: no new force; it removes an active torque for a moment;
  - rule 10: the balance may shape the twist;
  - rule 12: the stance stays as he holds it.
- **Unit tests:** off, frame for frame as today. On, tall and Snap frame for frame as today. On, Compress and Crouch
  differ only from the release, and only in the twist command for 0.3 s.

### Q3, the arms and the benches

- **Arms:** braced (the normal); braced with `hipsRelease`; braced with `hipsRelease` and `deckHollow=dry`; and braced with
  `deckHollow=dry` alone (3.8j's rows may stand in if they equal a fresh run).
- **The benches:** the 1 s turn (3.8h's `b1` drive), the 2 s turn (`bl`'s drive) and Medium his way held to 8 s (3.8j's
  `m8` drive).
- **Rule 9 against braced** on the 1 s turn: Compress balance falls of 36; the paired heading by tS 2.5 (median); line 3 on
  every ride. Then the full stability report for each candidate arm (lines 3 and 4 against the braced baseline), and for
  the old normal beside it.
- **Both goals per arm:** the falls by stance (inside and after the steer), the heading by tS 2.5 and 3.0, the run-on, and
  the speed kept.
- **The regressions:** each one explained (the stability system's rule), the Snap turns especially.

### Q4, what to report

- **The README sections:**
  - the question;
  - the design and the registration;
  - each arm on each bench;
  - rule 9's lines;
  - the full reports and their regressions;
  - the controls;
  - prior attempts and what is new;
  - "For Vicente", in plain, short sentences;
  - predictions against results;
  - the edits How the Surfer Moves needs;
  - what is his to decide;
  - what is not done;
  - where everything is.
- **Every physical result** carries its input, sample, time and reference frame.

### Q5, the controls

- The switch off equals braced row for row (3.8h's `bl` and `b1`).
- The switch-off quick report gives 26 of 26 and the full report 227 of 227 against the braced baseline.
- The Canyon byte check stays at the reference.
- `tsc -b` is clean. The gain lock, the exit-knob suite, the deck-hollow suite and the touched suites pass, run by path.

## Logistics

- **Processes:** at most 8 game processes machine-wide. Start one only while fewer than 8 run.
- **Usage:** the 5-hour window was at 79 % at 14:41 UTC and resets at 15:30 UTC; the weekly window was at 42 %. If a call
  fails on a usage limit, commit and push what you have, and stop with a note; the coordinator resumes you after the reset.
- **Work only in `.claude/worktrees/hips-release`.** Never write in the main checkout or any other worktree.
- **Background work:** use the harness's tracked background commands, not `nohup`.
- **Raw rows** go in `<new scratch>/38k/`, where `<new scratch>` is
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad`.
- **Commits:**
  - Each ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/hips-release"` and verify with `git ls-remote`.
  - Open no PR.
  - Stage only your own paths. Never `git add -A`, never commit `node_modules`, never a bare `git stash`.
  - Commit and push work in progress at each milestone.
- **Tests:** run vitest by file path. Run benchmarks as bundled Node.
- **Effort: high.** It is an implementation with open causes (`CLAUDE.md`).
- **Times:** check `date -u` before writing any time.
