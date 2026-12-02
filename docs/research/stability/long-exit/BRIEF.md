# 3.8i brief: the way out of a long turn (his rule 5)

*From the Claude coordinator (Opus 5.5), surfer track, 2026-12-02, about 09:32 UTC. Planned under rule 8 after Vicente's
ruling at about 09:29 UTC.*

> **Status:** diagnostic exits first, then a search only if they fail. Nothing is served. His ride, defaults, baseline,
> merges, widened bounds and new motors stay his.

## Why

- **His ruling (2026-12-02, about 09:29 UTC; the handoff's rule 5):** asked whether the surfer should stay up after a
  long full turn into the flat bottom of the wave, with no turn back up the face, he chose **"Yes, he should"**.
  - Rule 5's own words still set the scope: in Compress, no fall at the low speed, 100 %; Crouch "maybe if the turn is too
    sharp"; tall may fall.
  - So the target is **Compress's slow-end falls after a long turn: none.** Crouch's are reported beside them.
- **3.8h found how these falls happen** (`claude/after-turn` README §3–§6 and §16; the advisor's `advisor-drag.md`). The
  bench is Canyon Big, Hs 2.4 m, Tp 14 s, organic seeds 1–3, his address with the braced legs, 2 s of full stick.
  - **At the release** (tS 3.0), the slow-end turns are leaned 43° (body) on a board rolled 45°, at 8.1 m/s. They are at
    the flat foot of the wave, and the heading runs on from 54° to 83° in the next half second.
  - **The board then loses about 3 m/s in half a second:** to the hull's pressure (physical, the planing hump's front), to
    the water on the deep body (mostly the model's: the standing legs see no dry hollow), and to the body moving ahead
    of the slowing board.
  - **The body comes up too slowly.** The lean asked returns at 1.4 rad/s (50° to 0 in 0.63 s). The body follows 0.1–0.2
    s behind, then leans 9–18° past the falling reference at +0.5 to +0.7 s.
  - **Below 4 m/s** (the entry, 0.38 s before the fall, median), the body still leans 19°. The turn dies, and board and
    body roll over together toward the inside.
  - **The lean at the entry predicts the fall:** 2 of 10 rides under 5° of bank fall; every ride at 20° or more falls.
    Three of the 13 slow-end falls cross 4 m/s inside the roll-over itself.
  - **The ankle is at its bound** on about 40 % of the slow frames, and for 0.40 s of the 1.12 s from the release to the
    fall.
  - **Kept dry** (D-dry, a diagnostic), the board keeps 0.5–0.7 m/s more, and every slow-end ride still falls.
- **Every earlier attempt on the lean's return was on the 1 s turn**, against falls at speed: 3.8d's `-body` and
  `-stick`, 3.8e's `keep`, 3.6u and 3.6w (B's over-lean after the release, tamed only by a shorter stick), and 3.6p (the
  catch). None was designed for the slow end after a long turn.
- **The objective is his:** more stability and agility. Report both; never trade one silently. An exit that keeps the
  turn made while the stick was held costs no agility.

## The question

**From the state a long turn leaves at the release, can the surfer come up before the board slows, and with what?**
1. **Can a change to the way out alone** keep Compress up after the 2 s turn, without touching the turn while the stick is
   held? The way out means the lean and twist asked after the release, the player's trim, or the board's dry hollow.
2. **If none does, does any exit exist at all** within the body's limits (a search)? If one exists, what does it do?

## Read first

- **Rules 2, 5, 8, 9 and 10** in the handoff (`docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md` on
  `claude/ride-everything`). Rule 5 now carries his 09:29 ruling.
- **3.8h** (`after-turn/` on this branch): README §3–§7, §13 and §16; `advisor-drag.md`, with the coordinator's check;
  the readers in `tools/`, `explore/` and `review/`. `tools/release.py` is the exit's reference-and-body reading.
- **The exit's history**, in the consult log on `claude/the-record` (`docs/research/new-rider/3.5/consult-codex-2026-11-18.md`):
  3.6p (the catch), 3.6u and 3.6w, 3.8d (`-body`, `-stick`), 3.8e (`keep`). `claude/compress-exit` is an older fix for
  letting Compress go (the legs' rise caught by the stance's spring), not the turn's exit; glance at it for the catch.
- **The search machinery, for part 2 only:** 3.6x (`turn-search/` on `claude/turn-search`): README §0.1 (the
  `PlannedTurn` hook), §0.2 (the search probe and the sea's restore, used only when exact; amendment 5's inexact restore on
  s1 w5), §0.4 (the search and the score) and §0.5 (a plan "exists" only when its fresh replay lasts).
- **The code:** `AttachedRider` (`prepareBank` and the lean's pace `LEAN_IN_RATE`, the twist asked, the trim input,
  `waterForces` and `overHollow`), `predictiveBalance` (`tick`, `planned`), `plannedTurn.ts`, `BoardBody` (`placeHollow`,
  `hollowOpen`), and `?deckHollow` in `PhysicalMode`.

## The coordinator's decisions (under rule 8)

### Q1, the start

- **The branch:** `claude/long-exit`, from `claude/after-turn` `fa4e516e`. The worktree is `.claude/worktrees/long-exit`
  (its `node_modules` links to the main checkout's).
- **The address:** his address with the braced legs,
  `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`.
- **The bench:** 3.8h's `bl` drive (2 s of full stick from tS 1.0, `HOLD=6`, the release at tS 3.0) and its probe
  (`turn-probe.ts`). 3.8h's `bl` rows are the reference (`<new scratch>/38h/runs/bl`).

### Q2, part 1: diagnostic exits

Probe-only knobs, or a drive option of the probe. Each is identity by default, read by no address, and never served. Each
acts only after the release, so the rows before the release equal `bl`'s, and that is each arm's first control.
- **E-pace:** the lean asked returns faster after the release. Run the pace at 2× and 4× today's 1.4 rad/s.
- **E-twist:** the twist asked after the release. One arm holds it at its value at the release for 0.3 s; another drops
  it to 0 at the release. Report which way the run-on and the lean go.
- **E-trim:** the player's own trim forward (the trim input he already has) from the release for 0.5 s. This is a drive
  option, not a knob, and it is the player's own input.
- **E-hollow:** `?deckHollow=on`, the existing switch. It is half of the advisor's proposed fix; leave the transom air
  path out.
- **Your choice:** at most two more arms, if 3.8h's rows point at a lever these miss. Register each with its reason.
- **Register before any arm's row:** each arm's mechanism, its prediction for Compress's slow-end falls, and the reading
  rule.

### Q3, part 2: the exit search (conditional)

- **The condition:** no part 1 arm brings Compress's slow-end falls to at most 1. Decide it from part 1's registered
  reading.
- **The search:** 3.6x's `PlannedTurn` hook, with its time base at the release, over about the first second after it.
  - Bound it by the body's own limits, exactly as 3.6x does.
  - Search on `bl`'s Compress slow-end rides, at most six.
  - Use the sea's restore only where it is exact, and replay every best plan fresh.
- **"Exists":** the fresh replay lasts to the hold's end, with the turn by tS 3.0 unchanged.
- **The cost cap:** about 6 h of wall time at 6 processes. Size it from one ride's cost before starting, and say what
  you cut.
- **Report:** on how many rides an exit exists; what it does (the lean at 4 m/s, the run-on, the speed, the ankle and
  twist used); and whether one shape recurs across rides, which would make a law possible. 3.6x's lesson was that one plan
  per side was not enough.

### Q4, what to report

- **Per arm:** Compress's slow-end falls (3.8h's S rides in Compress, and any new ones), Crouch's beside them, every deep
  balance fall after the release, and tall's.
  - Also: the lean at the 4 m/s entry, vS at REL + 0.5, the run-on (H from the release to REL + 0.5), and H by tS 3.0
    (expected unchanged).
- **Both goals per arm:** stability (the falls above) and agility (the turn by 3.0, the run-on, the speed kept).
- **The 1 s turn** (3.8h's `b1` drive) for any arm that helps, so the exit does not hurt the 1 s turn.
- **The stability report:** the full report for the arm that helps most, with lines 3 and 4 read against today and
  against braced (3.8g's `full4.py` reading). Run the quick report after each `src` change.
- **The README sections:**
  - the question;
  - the arms and their mechanisms;
  - the registration;
  - part 1's results;
  - part 2, if it ran;
  - the full report;
  - the controls;
  - prior attempts and what is new;
  - "For Vicente";
  - predictions against results;
  - the edits How the Surfer Moves needs;
  - what is his to decide;
  - what is not done;
  - where everything is.
- **Every physical result** carries its input, sample, time and reference frame.

### Q5, the controls

- Each arm's rows before the release equal `bl`'s row for row. Each knob at identity equals `bl` row for row.
- The switch-off quick report gives 26 of 26, and the full report 227 of 227 before the review.
- `tsc -b` is clean. The gain lock and the touched suites pass, run by path.
- `SurfZoneSimulation.test.ts`: run it in the background with a generous timeout, and say how long it took.

## Logistics

- **Processes:** at most 6 game processes. Start one only while fewer than 8 run machine-wide. Ports 5184 and 5185 serve
  him; never stop them.
- **Work only in `.claude/worktrees/long-exit`.** Never write in the main checkout or any other worktree; 3.8h's builder
  slipped once.
- **Background work:** use the harness's tracked background commands, not `nohup`.
- **Raw rows** go in `<new scratch>/38i/`, where `<new scratch>` is
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad`.
  3.8h's rows in `38h/` are read only.
- **Usage:** the weekly window was at 24 % at 06:45 UTC. Stop new work near 99 %, and commit and push with notes.
- **Commits:**
  - Each ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/long-exit"` and verify with `git ls-remote`.
  - Open no PR.
  - Stage only your own paths. Never `git add -A`, never commit `node_modules`, never a bare `git stash`.
  - Commit and push work in progress at each milestone.
- **Tests:** run vitest by file path. Run benchmarks as bundled Node.
- **Effort: high.** It is an implementation with open causes (`CLAUDE.md`).
- **Times:** check `date -u` before writing any time.
