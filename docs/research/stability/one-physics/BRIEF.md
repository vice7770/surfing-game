# Work order: one physics for lying and riding (3.9k): the lying body on the right water

*The coordinator (Claude Opus 5.5), surfer track, 2026-12-09, drafted from about 08:10 UTC and dispatched after 3.9j's
follow-up. Builder: Opus at **high** effort, because this is an implementation with open causes (`CLAUDE.md`).*

## 1. His words (2026-12-09, relayed by the orchestration session)

- About 00:47 UTC, after riding `vb`, his point 2: "the wave doesnt provide speed besides the initial catch".
- About 01:16 UTC: "what about the paddeling physics for the water, like the laying on the board has different physicss. Can
  we have the same physics for riding and paddleing".
- About 01:25 UTC, his standing list: movement on the new wave, "physics on paddleling and being in the ocean", graphics.
- About 01:10 UTC: "after step 3. can you do the 4. each is fixes you dont need my feedback".

## 2. Why this round now

- The turn-round work order (`docs/superpowers/handoffs/2026-12-09-work-order-turn-round.md` on `claude/ride-everything`,
  §11) queued 3.9k after the turn fixes. **The coordinator moved it ahead of the turn's entry at 08:03 UTC**, on the
  orchestration session's advice (the work order's §7 amendment, `159be022`), from 3.9j's part C:
  - with bots placed standing on Big `vb`, the held line on today's water reaches the foot of the face within about 2 s
    (share 0.04–0.18 at 2 s);
  - on the right water (`&flowW=kinematic`) the same bots are slower but stay higher (0.19–0.47) and hold the line two to
    three times as often (13–29 of 44 against 0–11);
  - the hull's pressure on the face is 0.30–0.60 of the textbook's on today's water and 0.93–1.14 on the right water (3.9g).
  - So speed and line verdicts on today's water are suspect, and so is any turn design judged by them.
- **The right water cannot be ridden yet:** it breaks the catch. On Big, 2 of 42 waves stand against 18 (3.9g).

## 3. What is measured (read these first)

- **3.9g** (`claude/flow-fix` `b56de8e8`, README and the coordinator's §8): the switch, the catch counts, the quick report's
  10 regressions on the right water.
- **3.9i** (`claude/prone-probe` `8daca2fe`, README §0–§11, including the coordinator's review in §11):
  - on the right water the hull's nose-down moment on the lying board goes (99–149 N·m over the take-off window), and its load
    centre moves 0.21–0.31 m forward;
  - the lying rider's centre of mass is 0.32 m behind the board's;
  - on flat water, at rest the board lies 6.3° nose-up with the nose 1.6 cm out and the tail's bottom 26 cm under;
    paddling, it pitches to +11° with the nose 15–19 cm out; the hands' pull adds +13 to +26 N·m nose-up, acting
    0.18–0.25 m below the bottom;
  - moving the body forward (A1: 5–20 cm) lowers the paddling nose, but puts the resting nose 14–23 cm under;
  - **the coordinator's correction:** the coaching's 2–3 cm is a resting value with the board level. No place alone meets
    the source both at rest and while paddling. The fix's candidates are the place, how deep the board and the body float,
    and the paddle's moment.
- **The water-physics advisor** on 3.9g (`docs/research/water-physics/notes/surfer-39g-catch/answer.md` on
  `claude/ride-everything`): the old water tipped the lying board's nose down the face; keeping the old water only while
  lying has no physical case.
- **The work order's §11** (the table of what is the same and what differs between lying and riding, with code lines on
  `90ce1544`).
- **3.9j's C2b follow-up** (`docs/research/stability/turn-round/README.md` §6 "C2b" and §12): from a held line the bots'
  line decays to ψ about 22° before the up turn, and most lines fall in it, so the speed through a turn pair is still
  unmeasured. On the right water the full-lock up turn turns the board +42° in 1.2 s against +24° on today's water
  (p50), from a lower speed, keeping 0.79 against 0.90 of its ground speed. A1's speed cost after a reversal is spread
  over hull pressure, the water on the lowered body and, on a few rides, gravity.
- **The turn-entry design study** (`docs/research/new-rider/turn-entry/` on `claude/the-record` `389ba34a`, with the
  coordinator's check at the end of `DESIGN.md`): what must be measured again on the right water (its §1.8).

## 4. The round

**Branch:** `claude/one-physics`, from `claude/turn-round` at `285206e0` (3.9j's final, after its C2b follow-up, which carries `flowW`, the ride build
and 3.9j's arms, all off by default). The coordinator has merged `claude/prone-probe` (`8daca2fe`) as `356e1ba1`: it adds
docs, readers and the speed probe's prone rows, with no `src` change and no path that turn-round touches. Work in a scratch worktree, detached, and push with
`HEAD:refs/heads/claude/one-physics`.

### Phase 1: the design, sized on flat water, and the registration (no Canyon row before my word)

1. **Read the lying body's code** on the branch, with lines: the prone places (`riderPosture.ts`), the body's buoyancy and
   drag while lying (`waterForces`, `onDeck`), `PRONE_SHIFT`, the paddle's force and where it acts, the board's volume,
   mass and inertia, and the rider's mass and parts.
2. **Check each physical number against a source** (the board's volume and mass for its length; the rider's mass and the
   body's density by part; the paddling forces). A number that is off its source is a physics fix within rule 2; say which
   and cite the source.
3. **Design one switch, off by default** (for example `?proneBody=...`), with at most three arms, from:
   - the place along the board;
   - how deep the board and the body float (only through physical numbers: volume, density, the body's parts in the water);
   - the paddle's line of action;
   - a fore-and-aft body shift into the catch (the advisor's sourced 2–3 cm), as a movement of the body's own parts.
   No added force, one water, no change to the standing body. Check the transitions that start from the lying places: the
   pop-up, the duck dive and the climb-on.
4. **Size each arm on flat water** (3.9i's `MODE=flat`, extended where needed; at most 2 game processes), against the
   source's checks ([Rapture, prone positioning](https://www.rapturecamps.com/learn-to-surf/surf-fundamentals/prone-positioning)):
   - **F1:** lying still, the board level (pitch within ±1.5°) with the nose 2–5 cm out (2–3 cm the target);
   - **F2:** after three strokes and a stop, the board comes back level within 2 s and the nose does not go under;
   - **F3:** the paddling speed no lower than today's (5.6 km/h cruising, 7.5 km/h sprinting);
   - report the pitch and the nose while cruising and sprinting, against today's (+11°, 15–19 cm).
   F1–F3 are sizing targets taken from the source, so meeting them is not evidence for the catch. An arm that cannot meet
   them is dropped. If none can, stop and report.
5. **Register** each arm's fixed numbers, the lines of phase 2, the benches, the controls and your predictions with
   probabilities. Commit and push, then send me the registration and the flat-water table. **Phase 2 starts on my word.**

### Phase 2: on the Canyon (at most 4 game processes; the stability report alone with its 4)

- **Part 2, the catch on the right water.** Big `vb`, seeds 1–3, his address with `&flowW=kinematic`, the bots of 3.9g and
  3.9i (b1's stands and his way):
  - **C1:** stands on the right water with the arm, at least 12 of 42 (the advisor's prediction for a pitch fix; today's
    water stands 18, the right water today 2);
  - **C2:** the speed through the water at the stand 15–19 km/h;
  - **C3:** on today's water the arm loses at most 1 stand of today's 18;
  - the take-off window's timing and the angle to the face, against 3.9i's.
- **Part 3, riding on the right water** (only with an arm that passes C1):
  - the quick stability report twice: on today's water with the arm alone (its own regressions), and on the right water
    with the arm (expect the water's own; 3.9g had 10). Every regression listed and explained. The full report on the
    right water with the arm before you hand back;
  - the turn benches of 3.9j (b1, b2, rb1, rb2 and his way; seeds 1–3) on the right water with the arm, in four variants:
    A0, A1 (`&reverseDip=sink-pace-compress`), A2 (`&entryPace=pace-compress`) and A1+A2 (both; never measured together).
    Read S1–S4, G1–G3 and V1 again, against today's water on the rides that stand in both;
  - the first second of the turn, re-read on the new rows with the design study's readers
    (`docs/research/new-rider/turn-entry/` on `claude/the-record` `389ba34a`: `entry.py`, `step.py`, `paired.py`,
    `falls.py`, and my `review/` readers). Take each fall's cause from the report's labels (`rides.jsonl`), not the
    summary row's: the two differ on 6 of 38 Compress turns on today's b1. This is the next turn round's base;
  - where his speed goes after the catch: the share of the face at 1, 2 and 3 s and the speed through the water;
  - **the speed through a turn pair from his own catch** (his point 2; 3.9j's §9): on the right water with the arm, an
    S-line that starts from the rider's own line after b1's stand. The up turn starts at the first share of the face below
    0.2 (3.9j's §5 trigger). The down turn ends at ψ ≤ 50° or after a set time, whichever comes first; propose the time in
    the registration. Read V2 for A1 against A0 (ground speed at 5 and 8 s, paired; the time above 0.3 of the face), with
    the same drive on today's water as the control.
- **Part 4, being in the ocean, measured first** (today's body, on both waters; no change): after a fall, the swim back's
  time to the board; the duck dive's depth and how the board comes back up; the board floating with nobody on it.

## 5. Limits (the usual, and these)

- Agility and stability both; every change behind its switch, off by default; no default, baseline or merge; one builder.
- Game processes: at most 2 in phase 1 and 4 in phase 2 (the orchestration session's word for this track); unit tests and
  the build are not game processes. Run long jobs in the background and do not poll them.
- Making `flowW` or the new switch normal is his. So are widened bounds and new motors.
- Raw rows stay in the scratch; committed text has no local paths, names or e-mail addresses; stage your own paths only,
  never `git add -A`, never `node_modules`; commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`;
  push, then check with `git ls-remote`.
- The traps list of the surfer and wave handoff (`docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md`), in
  particular: test `!attached`, not `!upright`; never `npx tsc` in a worktree; the Canyon bench's three cautions; zsh word
  splitting; the deletions column before every push.
- Never write inside the main checkout's `.claude/worktrees/`.
- Stop starting new runs if the weekly all-models usage passes 99 %.

## 6. The evidence to return

- Phase 1: the code read with lines, the source checks, the arms, the flat-water table, and the registration's commit.
- Phase 2: for each part, the lines met or missed with the numbers, the controls, each regression explained, and a log
  entry per arm for his morning note: what changed and its switch; the effect on the catch, speed, turn rate, turn-back
  time and falls; the address to ride.
