# 3.9q: keep his speed out of turns, starting with why the board can't hold a line across the face. The coordinator's brief

Written 2026-12-10, at 10:17 UTC.
- **Start:** `claude/ride-look-legs` `3f96de53`. That is his ride build (`claude/ride-look` `fcd66fff`, the graphics line on
  `770b174b`) with 3.9p's `?frontPump=legs` merged in. With every switch off, its surfer physics is `770b174b`'s, ride for
  ride.
- **Branch:** `claude/held-line`.

## His words (verbatim)

- **2026-12-09** (relayed): "The surfer just cannot gain speed after a turn. 1. turn is too slow, lacks agility 2. the
  wave doesnt provide speed besides the initial catch 3. needs to turn faster in compress, and turn back to the other
  direction or no wave will be ridable. Problem: speed gain, example in realwaves the surfer still can keep surfer the
  wave if placed the right angle and position the wave will keep him in speed. The pump will increase the surfer speed
  but the baseline is kept by the wave the surfer stays in the wave."
- **2026-12-10, about 00:05** (relayed), after riding A1 with the front pump: "Front pump with the faster turn back (A1) -
  turn looks much faster and stable, good direction [...] the drag and lost of speed continues".
- **2026-12-10, about 10:10** (relayed by the orchestration session): "Yes, go". That approved a plan whose surfer item
  read: "Keep speed out of turns. This is your "drag and loss of speed" complaint. The earlier study says the speed is
  lost getting back up the wave after a turn. A1, the faster turn back you liked, is the closest step. The surfer track
  builds and tests it on its own, and you ride it later."
- He can't ride today, so this round hands back machine evidence. His ride comes later, through the coordinator.

## What is already measured (read these before designing anything)

- **Where the speed goes** (3.9f, `claude/speed-budget`; the turn-round work order's §2 on `claude/ride-everything`,
  `docs/superpowers/handoffs/2026-12-09-work-order-turn-round.md`):
  - the drag is right, at 5–7 km/h each second;
  - the wave pushes +8 to +9 km/h each second above 0.2 of the face, and +2.7 below 0.1;
  - every net loss happens below 0.2 of the face, which he reaches about 2 s after the stand;
  - the turn itself doesn't lose the speed. The foot does.
- **The line that keeps speed** (the work order's §2): ψ_max = acos(k / sin θ). `vb`'s held face on Big is 20.4°, so a
  held line keeps its speed within about 51–61° of the fall line.
- **The bots can't hold that line** (W1b, `docs/research/canyon-bar-break/hold/README.md`; 3.9j's C1,
  `docs/research/stability/turn-round/README.md` §6).
  - Asked for 50–60°, they hold 26–38° (p50), with the stick fully over on 37–78 % of samples.
  - A gain of 5 changes nothing.
  - On the right water (`&flowW=kinematic`) more lines pass (13–29 of 44, against 0–11), still at 26–29° held.
  - A1 doesn't change the held line.
- **The S-line, a pair of turns across the face, has never been measured** (3.9j's C2 and C2b).
  - Released at 50°, the board falls within 1.33 s.
  - Started from a held line, the line has decayed to 22° by the first turn up, and most lines fall in that 1.2 s turn.
  - The work order's S-line "from a real catch" was never run.
- **The rides reach the foot** (3.9n): by tS 2–3 they are at the foot on either water. The bots' turn starts at tS 1.0,
  and by tS 2.5 the board has come only about 25° round.
- **The rail and where he stands:**
  - 3.6k: a rail force isn't the lever. The lab board carves steadily at 40° and 7 m/s with the rail held.
  - 3.8x: a deep rail holds only in a narrow band of the rider's fore-and-aft place.
  - 3.8y: in deep turns he stands 0.21–0.25 m behind the board's middle. The band moves forward with speed: about −0.20
    to 0.00 m at 5–6 m/s, −0.15 to +0.05 m at 7 m/s, and about 0 to +0.05 m at 8–10 m/s.
  - 3.8z and 3.9b: weight forward in a carve, or the whole stance forward, gave more lean, more turn and more speed. Both
    failed at the release, where the board kept its rail and he went over.
  - 3.9d: an exit that saves those falls must begin before the release.
- **His way:** he holds Compress from 0.1–0.3 s after the stand and trims forward at the stand. The stability report's
  `hisway` script rides it. Bot drives must ride his way too.

## The question

Why can't the board hold a line 50–60° across the face on `vb` with the stick fully over? What would let it, so that a pair
of turns (down the face, back up it, then down again) keeps his speed? And does A1 keep more speed through that pair?

## Phase 1: the S-line from a real catch, and the held line taken apart. No `src` change: probes only.

**1a. The S-line from a real catch (the measurement the round is judged by).**
- **Base it on** the work order's §5 part C2.
- **The ride:** his way through the stand. Steer along the open face toward ψ 50° with C1's controller. Below 0.2 of the
  face, a full-stick turn up it. Above 0.6 of the face, or after 1.2 s, a full-stick turn back down. Compress is held, and
  the stick is let go between turns. Run to tS 8.
- **Arms:** A0, and A1 (`&reverseDip=sink-pace-compress`), on Big `vb`, his address, seeds 1–3.
- **Per ride**, over the ground and through the water:
  - the speed at tS 1–8, and the share of time above 0.3 of the face;
  - each turn's heading change, its time, and the share of speed kept through it;
  - how the ride ends.
- **The registered drive's details are yours.** Write them into the registration before any row. If the drive can't
  reach its first turn up, report that as a finding. Don't change the rule to make it work.

**1b. The held line taken apart.**
- **The tap:** a read-only tap on C1's held line (ψ 50° and 60°, standing tall and in Compress, 3 s, gain 2.5). Use
  3.9j's `bot-probe.ts` with W1b's tap. Each step, in the face's plane, record:
  - the forces across the heading: gravity, the hull's side force (pressure and friction), the fins' side force and their
    angle of attack, and the legs' forces on the deck;
  - the yaw moments about the board's middle: hull, fins and rider;
  - the rail's angle to the local face, and the board's slip angle;
  - his fore-and-aft place against 3.8y's band at that speed;
  - the lean asked against the lean reached, the stick, and the reserve, with which limit is nearest.
- **Control:** with the tap on, every existing field equals 3.9j's C1 rows, at zero tolerance.
- **Find what gives first** when ψ leaves the line, with numbers at that moment and over the held seconds:
  - (a) the board yaws downhill;
  - (b) it slips sideways at a held heading;
  - (c) the body can't hold the lean, or a balance limit stops the ask;
  - (d) the controller;
  - (e) something else, named.
- **Diagnostic variants:** probe-only overrides, never in `src`. Each tests one named cause, with a prediction registered
  first. For example:
  - his forward trim held through the line;
  - the rider placed in 3.8y's band for his speed;
  - the right water, to read what differs there.
- **If the cause points at a water law** (the fins' or the hull's side force, or their yaw moment):
  - stop and tell me;
  - I'll consult the water-physics advisor, and a law changes only behind a switch, on a source.

**Phase 1 ends** with:
- the cause, marked [M] or [I];
- 1a's table for A0 and A1;
- a registration of up to three arms, under one new switch that is off by default and pinned off online. Each arm:
  - aims at the cause found;
  - predicts its effect on the held ψ, on 1a's speed through the turn pair, and on the falls;
  - names any widened bound or new motor it needs. Those are his call, so mark them.
- Then STOP for my review. No arm is built before it.

## Phase 2 (after my review): the arms

The benches run on Big `vb`, his address, seeds 1–3, then on the held-out seeds 4–5 for any arm that passes.
- **1a, the S-line from a real catch.** It judges the round.
- **C1, the held line,** measured on its own.
- **The five benches** (b1, b2, rb1, rb2, his way). Each arm runs with and without A1.
- **The stability report:** the quick run after each change, the full run before the hand-back, switch on and off.

**The lines** (the work order's §6, with V2 as this round's main line):
- **S1–S4** as there (rule 9 on `vb`, read in two parts; no lasting ride lost; no group with more balance falls; rule 5
  at 3.5–4 m/s), and with the switch off, the byte check.
- **G1 and G3** (turn and turn back) as there.
- **G4, the held line:**
  - the held ψ p50 at 60° rises by at least 10° in Compress;
  - more lines pass than A0;
  - no stance goes lower.
- **V1** as there.
- **V2, the main line:** on 1a, the paired ground speed at tS 5 and tS 8 is higher than A0's on the median. So is the time
  above 0.3 of the face.
- **Ready for his ride:** S1–S4, G1, V1 and V2, on seeds 1–3 and 4–5.

## Evidence to return

- `REGISTRATION.md`, committed before any row, with the predictions.
- `README.md`, with three plain lines for Vicente first.
- The readers, and the `runs/` tables.
- For each number: the input, the sample, the time and the frame.
- Mark anything not final.
- The edits How the Surfer Moves needs, as a list. It is on another branch, so I apply them.

## Dispatch

**Effort:** xhigh, because the cause is open. Why the held line decays is a hard root-cause question, and the arms depend
on its answer. **Model:** opus. You are the only builder on the surfer track.

**The machine:**
- Read the caps file `<scratch>/39q/caps` before every start. It holds "<this round's limit> <machine limit>". It reads
  "3 8" now, while my own one-process check finishes. I'll raise it to "4 8".
- Tonight the wave track asks for a quiet machine for a 120 Hz frame-rate check. When I write "0 8", let the running jobs
  end and start nothing.
- 3.9p's `tools/queue.py` is the pattern: copy it with this round's environment name.

**Git:**
- Your worktree is `<scratch>/wt/held-line`, with `node_modules` linked.
- Stage only your own paths. Never `git add -A`. Never commit `node_modules`. Never a bare `git stash`.
- Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Push with `git push origin "HEAD:refs/heads/claude/held-line"`, then check with `git ls-remote`.

**Files:**
- Committed text carries no local paths or emails; write `<scratch>`.
- Run Python with `-I`.
- Never write inside `.claude/worktrees/`.
- Tests in a scratch worktree take explicit paths: `npx vitest run src/physics/<file>.test.ts`, not `--dir src`.

**Hand-backs:**
- While your background work runs, send interim reports with SendMessage.
- Phase 1's end is a hand-back.
