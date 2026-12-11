# W3: a steeper take-off on the corrected water (brief)

*The coordinator (Claude Opus 5.5), wave track, 2026-12-11, about 10:53 UTC.*

## His question

- On 2026-12-11, about 10:45 UTC, Vicente was offered this test:

  > The corrected water turns harder and holds lines better, but the rider can't catch waves on it: the take-off face
  > is about 17° and a catch needs about 20°. Tests a steeper take-off without changing the game. Changing the wave
  > itself stays your call.

  At about 10:50 UTC he answered: "i like those 2 oprions too, work on all at the same time if possible".
- So the question is: can a steeper face where he catches let the test rider catch on the corrected water
  (`&flowW=kinematic`) about as often as on today's water? And what else would that steeper face change?
- This round only measures. No default changes, no shipped wave changes, no merge.

## What is known (read these first)

- **W2c** (`claude/wave-hold` bad81d77, `docs/research/canyon-bar-break/catch-face/README.md`):
  - On the corrected water, a catch needs a steepest face of about 19–20° under the board's middle in the take-off window. 36 of 39 stands had that.
  - Today's water stands from 12.7°.
  - On `vb` the take-off window's median face is 12.6–13.7°, and its steepest is about 17°.
  - `kennedy` from 12 m in reaches 19.0° and 8 of 39 stands.
  - No start reaches K0's 12 of 42.
  - His 10-11 rule ("don't start on top of the breaking") holds at 12 m in.
- **W1** (`claude/bar-break`, `docs/research/canyon-bar-break/README.md`): the bar-break rules. `vb`'s face holds about 20° at most by the curl. `kennedy`'s onset is about 26°.
- **3.9g's catch note** (`claude/ride-everything`, `docs/research/water-physics/notes/surfer-39g-catch/answer.md`): today's water gives the prone board a hidden push of about 60–150 N that the corrected water does not.
- **The hull's lift at the catch** (`claude/ride-everything`, `docs/research/water-physics/notes/surfer-hull-lift/answer.md`): the hull law is consistent. The ranked causes are:
  1. the pair's place and float;
  2. the face (12–18° against the ~20° needed);
  3. the hull law's missing cross-flow.
- **3.9m** (`claude/board-volume`, `docs/research/stability/board-volume/README.md`): no bigger board catches on the corrected water. Its line C1 is at least 12 stands of 42 at 15–19 km/h.
- **The water-physics advisor** is answering in parallel two questions: how steep a real take-off face is on a beach-break bar, and which of the game's wave knobs could make it steeper the way a real bar does. The coordinator will forward its answer. **Register no arm before it arrives.**

## Base, branch and harness

- **Source:** `claude/one-physics` a22cc894, the base of the K0 harness that W2c used unchanged.
- **Branch:** this branch, `claude/steep-takeoff`, starts there. Work in the worktree the coordinator names in the dispatch.
- **Harness:** W2c's copy of the surfer track's 3.9k K0 harness. It has three parts: the speed-probe bundle built from a22cc894, its job queue with its own process marker, and the reader `w2face.py`. The coordinator names its folder in the dispatch. Copy it into your own folder with your own process marker, and leave W2c's copy as it is.
- **Source changes:** if a knob needs one, put it behind an off-by-default dev switch on this research branch only, read the way `?startOut` is and pinned off online. With the switch off, the bundle must reproduce K0's and W2c's rows to the digit.

## Phase 1: read only, no game process

1. **Map the face.** Find where the face under a prone board in the take-off window comes from on Canyon Big `vb` on the corrected water. Look at:
   - the bar's depth and shape (the Canyon seabed);
   - the bar-break rule's shoaling and onset;
   - the swell's height and period;
   - the crest's shape along the shore.

   Cite the file and line for each.
2. **Pick at most three ways** to steepen that face that a real sandbar could make, using the advisor's answer. Examples: a shallower or steeper bar where he takes off, a peakier crest, an earlier onset. For each, give:
   - the knob, and its smallest form as a probe-only change or a dev switch;
   - what else it changes:
     - where and when the wave breaks;
     - closeouts;
     - the curl and the ride after the catch;
     - his 10-11 rule;
     - the look.
3. **Register before any run** in `docs/research/canyon-bar-break/steep-takeoff/README.md`:
   - the arms, each with two or three sizes chosen to put the steepest window face at about 20–24°;
   - the controls;
   - the lines below.

   Then stop and send the coordinator the registration. Phase 2 starts on the coordinator's word.

## Phase 2: the runs, on the coordinator's word

- **Jobs,** as in W2c. One game process per seed.
  - Bot b1 (`&deckHollow=dry`), Big, seeds 1–3, 12 peak periods each.
  - `none:straight`, `PRONE=on`.
  - Base address `&cueLater=on&plantFloor=6&flows=three&legTwist=braced`, then `&barBreak=vb&flowW=kinematic`, plus the arm's knob.
- **At most 2 game processes at a time.** The surfer track runs two rounds beside you. Count the machine's game processes before each batch. The machine's limit is 8 in all.
- **Controls:**
  - **C0:** with the knob off, the bundle reproduces, to the digit on W2c's reader:
    - K0's rows (3 of 42 on `vb`, corrected water);
    - 3.9k's T rows (today's water, 19 of 42).
  - **C1:** each arm's knob also runs on today's water, on seed 1 at least, to show whether it changes today's catch too.
- **Lines.** L1 is the pass line; the others describe.
  - **L1:** at least 12 stands of 42 at 15–19 km/h on the corrected water (3.9m's C1).
  - **L2:** the face under the board's middle in the window, as the median and the steepest (W2c's columns).
  - **L3:** his 10-11 rule. At most 1 window in 10 opens on breaking water (`brk` ≥ 0.3).
  - **L4:** the wave elsewhere:
    - where and when it breaks (the onset's distance and time, against today's);
    - the face by the curl (W1's measure);
    - any closeout.
  - **L5:** if the probe rides on after the stand, the falls and the speed in the first 2 s, against today's water.
- **Held-out seeds:** if an arm meets L1 with L3 held, run seeds 4–5 on it before calling it.

## What to hand back

- **The README:**
  - a plain-English "For Vicente" section at the top;
  - his question and the method;
  - a table per arm like W2c's;
  - the controls and lines L1–L5;
  - what it means, with each claim marked [M] measured, [I] inferred or [S] sourced;
  - what was not done;
  - the files;
  - your signature under your own heading, with the UTC time.
- **Files:** commit the reader, the jobs, the logs and the small outputs. Raw rows stay local. No local paths in committed text.
- **Push:** `git push origin "HEAD:refs/heads/claude/steep-takeoff"`. Verify with `git ls-remote` and name the head in the hand-back.
- **If you added a dev switch:** run `tsc` and the touched tests, and check that off equals the base.

## Rules

- **Measurement only:** no defaults, nothing shipped outside the switch, no merge. Changing the wave is his call.
- **His rule 16:** every test runs on the Canyon.
- **The reef tube** is his last stage. Don't touch it.
- **Effort is high,** because the lever is open: which knob is real, and whether a steeper face is enough.
- **Git:**
  - Never `git add -A`, never a bare `git stash`.
  - Never commit `node_modules`. The worktree's `node_modules` is a link to the main checkout's, and git shows it as untracked.
  - Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Writing:**
  - Run `date -u` in its own call before writing any time.
  - No local paths in committed text.
  - Don't name other games.
- **Usage:** the weekly limit read 0 % at about 10:20 UTC. If it passes 99 %, start no new batch, and commit and push what you have with notes.
- **Stop and ask the coordinator** if:
  - a premise above is wrong;
  - a control fails;
  - a knob would need more than a dev switch.
