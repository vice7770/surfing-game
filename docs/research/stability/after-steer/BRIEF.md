# 3.6p brief: the falls after the steer

*From the Claude coordinator (Opus 5.5), surfer track, 2026-11-28.*

> **Status:** planned by the coordinator under Vicente's standing word (handoff rule 8). It runs in parallel with 3.6m, on his word: "the usage is also not being maxed i would say you can plan paralell options to this and test them all" (about 19:50 UTC).

## The owner's question

**His words:**
- 2026-11-25: "The turn is too slow in Compress and Crouch".
- 2026-11-27: "This system is not correctly implemented".
- 2026-11-27: "I dont want a nudge in the middle of the turning".
- 2026-11-28: "plan yourself and continue with this tests into you are hapy with the solution", and run parallel options.

**Why this round.**
- The turn rounds measured the falls during the steer.
- On the bench's 80 deep turns with the switches off, 29 balance falls come during the steer and 18 after it (3.6i).
- 3.6i's combination took the falls during the steer from 29 to 1, but those after it rose from 18 to 25. So a turn that survives its steer can still throw him once the stick returns.
- This round finds what throws him after the steer ends, and builds one targeted fix, tested with the stability report.
- The coordinator offered it to Vicente as the alternative to option B. It runs now, beside 3.6m.

## The coordinator's decisions (under rule 8)

- **Q1, Part 1: the diagnosis, from saved rows only.** Run no new game until the diagnosis is committed and pushed.
  - **The rows** (`<scratch>` below), all with the switches off:
    - 3.6j's bench: `review36j/m/off/big/big_s{1,2,3}.jsonl`;
    - the held turn: `36j/ext/off/`;
    - 3.6i's screening, with his way, the release offsets and c3/c3x: `36i/` and `review36i/`, and 3.6i's README on `claude/turn-entry` `a1f22e33`: §2, the screening; §3, the full reports; §4, the turn just after letting go of R2;
    - the full report's rides from 3.6l's review: `36l/rep-full/`.
  - **Count** the balance falls after the steer (tS ≥ 2.0) by set and stance: the bench, his way, `release0` and the held turn. Time each from the steer's end.
  - **Codex's sequence** (consult log, 2026-11-27, "Deep-stance turn entry approved"): for each fall, compare successively:
    - the outgoing speed and course;
    - the wave position;
    - renewed lateral acceleration;
    - the loaded capture.

    Add:
    - the lean asked's return (`prepareBank`'s ease at `LEAN_IN_RATE`);
    - the balance's reference as it changes back;
    - the rail coming out;
    - the body's lean against the board;
    - the side of the fall (`side.py --convention geometric`).
  - **One named pair,** as Codex asked: one fall and one survivor, with the sign and timing of the delivered ankle and twist, the rail, the course and the relative sideways speed.
  - **If the rows lack a field,** extend 3.6j's `first-probe.ts` with read-only fields, pre-registered, and rerun only the sets you need.
- **Q2, the fix.** One or two candidates aimed at the cause found.
  - **Within the balance's own design:**
    - its weights;
    - the shape over time of the lean it aims for, and of the lean asked's return;
    - its feed-forward.
  - **Not allowed:** a new motor or a widened bound. The size of the stick's ask is unchanged.
  - **Pre-register** the candidates, their signs and their predictions before any game run.
  - **If the cause is outside the balance,** for example the wave, the whitewater or a bound, stop and report it as a finding. Build nothing.
- **Q3, the switch.**
  - `?afterSteer=<arm>`, read through `devParam` as 3.6j's `turnFirstSwitch` is, and added to `RIDER_KEYS` in `scripts/stability-ride.ts`. It is off by default and pinned off online.
  - **With it off:** the byte check is identical, the quick and full reports are identical, `tsc` is clean, and the gain lock passes with its file untouched.
- **Q4, the pass lines** (with the switch off as the control):
  1. at most 1 regression by the standing rule, each explained;
  2. **balance falls after the steer** (tS ≥ 2.0) are at least a third fewer, pooled over the bench's 80, `hisway:left|right` and `release0:left|right` on Big, with none of the three worse;
  3. **falls during the steer are no worse** in each of the three, and `compress|crouch:straight` has at most 2 of 36;
  4. 3.6j's no-slower and no-nudge lines (`line4.py`), as 3.6l's brief sets them out;
  5. his ride on port 5180, served by the coordinator after review.

  Report the held turn, the release offsets (`release0.2|0.4|0.6`), Snap and the test wave beside them.

## What is known (read these first)

- **3.6i's README** (`claude/turn-entry` `a1f22e33`, `docs/research/stability/turn-entry/README.md`):
  - the c3/c3x results: 29 during and 18 after, moved to 1 during and 25 after;
  - the seven late regressions under c3, on rides that took a different line out of the turn.
- **Codex's 2026-11-27 entries** in the consult log (`claude/the-record`): the sequence above, and that the late cause needs those late trajectories.
- **How the Surfer Moves** (`docs/research/new-rider/how-the-surfer-moves.html` on `claude/ride-everything`): the chain from the stick to the board. `prepareBank` sets `want = steer × RAIL_RANGE + hand`, and `leanAsked` is eased at `LEAN_IN_RATE`.
- **The stability system:** `docs/research/stability/README.md`, and `npm run report:stability`.
- **Earlier attempts to read first:**
  - 3.2q's lean hold, removed after his "barely turns" ride (see `leanHeld`'s note in `AttachedRider.ts`);
  - `HIP_CAPTURE_GAIN` is 0 (`AttachedRider.ts`, its note);
  - 3.6c's reading: the tip is the body's speed across the feet.

## The evidence to return

- **The commits,** with their order and times.
- **Part 1's tables:** the falls after the steer by set, stance and time; Codex's sequence per fall; the named pair; the cause, with what rules out the others.
- **If built:** the pre-registration; the switch-off identity; the screening tables per line; the full reports with each regression explained; which line each arm meets.
- **A README** in this folder with the findings, the predictions against the result, and "For Vicente" in plain words.
- **The living doc's edits** for How the Surfer Moves, listed in the hand-back. Do not edit it.
- Give every physical result with its input, sample, time and reference frame.

## Logistics

- Work only in `.claude/worktrees/after-steer`, on `claude/after-steer` (from `claude/lean-speed` `7c1f4198`). Its `node_modules` is a symlink to the main checkout's; never commit it.
- `<scratch>` is `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`. The rows above are read-only. Put your own runs in `<scratch>/36p/`.
- **Game processes: other builders share the machine.**
  - Run at most 2 of your own at once. A stability report counts as its `--jobs`, so run it as `npm run report:stability -- --mode full --jobs 2`.
  - Count machine-wide (`ps`) before each start, and start only while fewer than 8 are running in all.
- **The quick report** runs with no switch after each `src` change, and the full report before the hand-back, as `CLAUDE.md` requires.
- Commit with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Push with `git push origin "HEAD:refs/heads/claude/after-steer"`, and check it with `git ls-remote`.
- Stage only your own paths.
  - Never `git add -A`, never commit `node_modules`, and never use a bare `git stash`.
  - Never run the whole vitest suite; use a path filter.
  - Never open a PR, and never merge.
- Benchmark timings in bundled Node, not under vitest. In zsh, an unquoted `$VAR` does not split into words.
- At 80 % of the 5-hour window, stop at a clean pushed commit and hand back. Commit and push at every milestone.
