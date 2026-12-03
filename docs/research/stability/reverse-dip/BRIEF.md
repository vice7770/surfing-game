# 3.8r brief: the reverse turn through the body (a quick sink at the reversal)

*The coordinator (Claude Opus 5.5), surfer track, 2026-12-03, about 04:39 UTC, under rule 8 and his "continue with all the work
dont wait for my feedback". Builder: Opus at high effort (an implementation with open causes). Branch `claude/reverse-dip`,
from `claude/board-first` `e1d8c603` (3.8p's reversal trigger, the reversal's doubled pace, the reversal bench and readers).
Port 3.8q's half-rung sink (`?turnDip=sink-half`, on `claude/dip-order`) as you need it.*

## Why

- **His complaint** (2026-12-03, about 00:30 UTC): the reverse turn in Compress is far too slow.
- **3.8o** (reviewed, with the correction in §15.5):
  - For about 0.57 s a reversal is a release. The lean asked unwinds at 1.4 rad/s, and the board follows his body.
  - A faster lean alone turns the board the old way first and falls more.
- **3.8p** (reviewed): the board cannot lead while the old turn holds his lean, at 20–40° into the old turn.
  - The hips first: −5° at +0.5 s, and lasting rides 15 → 11.
  - With the feet: he goes over the outside rail, and lasting rides 15 → 4.
  - With the faster lean too: +19.7° on the 6 rides still up, but only 2 of 36 last.
- **The footage:**
  - V10's top turn (0.17 s) happens under a body folded low over the deck.
  - In video read 31 the direction changes between the lows.
  - A body that leaves its lean while unloaded is the route the bench has not tried.
- **3.8q:** the depth decides the board's moment. A half-rung sink keeps most of it (Compress −0.85°, 6 falls against 9), and it
  is the first dip inside the clip's 45–55 % band.

## The question

At the stick's reversal, does a quick sink, which unloads the board and lowers his centre of mass so his lean can cross faster,
make the reverse turn quicker without more falls? Does it work with the reversal's doubled lean pace? Report both goals per
stance.

## Scope: one switch (`?reverseDip=...`), at most three values, registered before any row

- **V1:** at the stick's reversal, the legs' target sinks half a rung from the held stance, at the legs' own pace, then returns.
  Use 3.8q's E2 (tall to about 0.15 m, Compress to about 0.375 m) with a window and timing you justify. The lean asked keeps its
  pace.
- **V2:** V1 plus the lean's pace doubled for the reversal (3.8p's `pace` part, without the hips and feet).
- **V3, a diagnostic, never a design under rule 12:** an upward unloading at the reversal (3.8d's let-go of Compress for 0.25 s,
  then pressed again), plus the doubled pace. It tells whether unloading up or down is the lever. If it wins, the question goes to
  Vicente.
- **The trigger:** the stick's reversal only, as 3.8p's. Straight rides, single turns, releases and Snap stay row for row as
  today.
- **The rules stay:**
  - Rule 2: the legs' and the balance's own actuators, inside today's limits.
  - Rule 10.
  - Rule 12: V1 and V2 never stand him above his held stance.
  - Rule 13 is not changed here. The dip at turn entry stays 3.8n's and 3.8q's.

## Benches and lines

- **The reversal bench, as 3.8o and 3.8p ran it:**
  - his address with the braced legs, and with `&deckHollow=dry`;
  - Canyon Big, seeds 1–3;
  - `<stance>:rev` and `:revR` for tall, Compress and Crouch;
  - b1 (1 s and 1 s) and b2 (2 s and 2 s).
  - **The base** is braced: 3.8o's rows, once your control shows them equal.
- **Measures,** paired with braced:
  - the new-way heading at +0.5 s and +1.0 s;
  - the most old-way gain;
  - the yaw, bank and rail crossings;
  - the leg depth and the feet's load through the reversal (the unloading);
  - balance falls over the whole hold, lasting rides, and fall sides, per stance.
- **The design's lines,** per stance (Compress first):
  - the new-way heading at +1.0 s gains, paired median > 0, read on rides up in both;
  - the old-way gain shrinks;
  - no more balance falls over the hold than braced;
  - no lasting ride lost.
- **Rule 9 on the standard benches** holds by identity. Show it: the quick report 26 of 26, and b1, b2 and m8 row for row.

## Controls

- The switch off: the quick report 26 of 26 identical to the braced baseline (`claude/braced-baseline` `d5331fba`).
- The Canyon byte check at the reference.
- `tsc -b` clean, and the touched suites by path, the gain lock among them.
- The trigger never fires without a reversal.

## Logistics

- **Worktree:** `.claude/worktrees/reverse-dip`, with `node_modules` symlinked to the main checkout's.
- **Registration:** write `REGISTRATION.md` and push it before any Canyon row.
- **Processes:**
  - At most 4 game processes of your own.
  - Start none while 8 or more node processes with `--max-old-space-size` run machine-wide. 3.8q's last checks run beside you.
  - If the coordinator messages a lower cap (Vicente playing, or the wave track), follow it.
- **Git:**
  - Never edit a script while it runs.
  - Stage only your own paths; never `git add -A`.
  - Push with `git push origin "HEAD:refs/heads/claude/reverse-dip"` and check it with `git ls-remote`.
  - No pull request, no merge.
  - Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **README:** carries a "For Vicente" section in plain, short sentences, and the edits How the Surfer Moves needs.

## Hand-back (at most 40 lines)

- The branch and the head; the registration's time.
- Each arm against braced, per stance.
- The design's lines and rule 9.
- The controls.
- What is not done.
