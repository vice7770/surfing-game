# The turn back when Compress comes a moment late

*Work order by the surfer track's coordinator (Claude Opus 5.5), 2026-12-15, 19:03 UTC. Builder: Opus 5.5 at medium effort,
because it is one specified change in one function, and the bench exists. Branch `claude/late-press`, from Vicente's build
`claude/ride-look-legs` b4a0dd21.*

## 1. The question

Vicente's own pump (2026-12-15, handoff rule 22): L2 (Crouch) held, R2 (Compress) pulsed. At the top of the pump the stick
goes over and R2 goes down again at about the same moment.

The quicker turn back (`?reverseDip=sink-pace-compress`, in Vicente's address) starts only if Compress is down **on the step
the stick crosses** (`AttachedRider.reverseDipStick`). On flat water, with R2 pressed 0.05 s after the stick, it never starts,
and one second later the board points 6 to 26° less the new way (`docs/research/clip-43-goal/press-order.txt` on
`claude/ride-everything`; found by the orchestration).

**If R2 comes up to 0.2 s late, can the turn back start then, without more falls?**

Nobody has tried or ruled on this. 3.8t gated the piece to Compress because it costs rides standing tall
(`../reverse-dip/README.md`). Here the legs are still on their way down when it starts, from Crouch or from tall, so whether
it is safe has to be measured.

## 2. The change

One switch, off by default and pinned off online: `?lateDip=on`. It acts only with `reverseDip=sink-pace-compress`.

- A reversal that finds Compress not held is remembered for 0.2 s.
- If Compress becomes the stance held (`compressHeld`) within that time, with the stick still past its deadband on the new
  side and Snap not held, the turn back starts on that step, exactly as if the stick had crossed then: the same clocks, sink
  and pace.
- It starts once for a reversal. The stick leaving the new side, Snap, or 0.2 s forgets it.
- No depth, pace or limit changes.

Unit tests first: each rule above, and the switch off.

## 3. The runs

Vicente's new address (the top entry of `docs/superpowers/handoffs/2026-11-24-cross-machine-pickup.md` on
`claude/ride-everything`), the Canyon's Big waves, seeds 1 to 5, 8 s rides, the two arms in one process per seed.

- **The bench:** copy `docs/research/stability/stance-table/stance-probe.ts` from `claude/stance-table` into this folder and
  add a drive family. The stick is `rev` and `revR`: full one way from tS 1.0, full the other way from tS 2.0 to 3.0. Compress
  is held from tS 0.2, let go 0.3 s before the stick crosses, and pressed again at −0.05, +0.05, +0.10 or +0.20 s from the
  crossing.
- **Two ways of holding:** L2 held throughout (Vicente's pump), and R2 alone.
- **So 16 drives an arm,** plus `hisway:rev` and `hisway:revR`.
- **Flat water too, first:** `press-order.ts` (copy it from `docs/research/clip-43-goal/` on `claude/ride-everything`) with the
  switch off and on, L2 held and R2 alone, 9 to 13 m/s. If the piece does not turn the board further there, stop and say so.

## 4. Register before any wave row is opened

The readings, the pairing and these lines. A *cell* is one way of holding at one late press (+0.05, +0.10, +0.20), left and
right together.

- **L1, the falls.** In each of the six cells, balance falls at most today's + 1, and rides that last 8 s at least today's
  − 1. Summed over the six cells, no more balance falls than today. A stall that replaces an earlier fall is listed apart and
  is not a worse ride.
- **L2, the turn.** The board's heading toward the new side 1.0 s after the crossing. In each cell the paired median is
  higher than today's, on at least two thirds of the pairs. And the arm wins back at least half of what today loses between
  R2 at −0.05 s and that late press.
- **L3, nothing else moves.** With the switch off, every row is today's, as text. With it on, so is every row of the drives
  with R2 down before the crossing.
- **L4, the stability report.** Its rides never reverse the stick, so the quick run with the switch on must equal the one with
  it off. The full run waits for my word.

Beside the lines: the lowest balance reserve in the second after the crossing, how deep the legs go and how light the feet get,
the speed 2 s after the crossing, and the old-way swing.

## 5. Controls

- **R0:** `hisway:rev` and `hisway:revR` on the new address equal 3.9z phase 2's rows on the old one
  (`<scratch>/39z/p2/runs/T/on/T1`), as text once the printed address is set aside. It shows on waves what has been shown on
  flat water: rides without L2 did not change.
- **R1:** before the first press that differs, the two arms' rows are the same.
- **R2:** the bench passes `bothHeld` and `lateDip` on to the rider (older benches do not know them): print the built switches
  and check. Then count on how many rides the piece starts in each cell, off and on.
- **R3:** a second reader with no shared code recounts every number in §4.

## 6. Rules

- **Raw rows** in `<scratch>/lp1`. **One game process of yours,** 8 on the machine, through the queue
  (`../carve-falls/tools/queue.py`, `R39V=<scratch>/lp1`), under `nice -n 15`, in the background. I raise the share when
  another round ends. Stop only what you started.
- **Other rounds' folders and saved rides** are read only. Work only in the worktree named in the dispatch. Never write inside
  `.claude/worktrees/`, and never touch the main checkout.
- **What stays closed by Vicente's rulings:** the ankle, the first turn, 3.9w's yaw hand, the designed pivot. Probe none.
- **No browser, no server, no merge.** Nothing goes into Vicente's build or address from here.
- **Commits:** only your own paths; never `git add -A`, `node_modules` or a bare `git stash`. End each with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Run the dispatch's privacy grep on the staged diff first; it must
  print 0. Committed text has no local paths and never the local user name.
- **Pushing:** `git push origin "HEAD:refs/heads/claude/late-press"`, then check it with `git ls-remote`.
- **Usage:** never spend extra credits. At 99 % of the weekly limit, commit, push and stop.
- **Commands:** Python with `-I`; quote globs in zsh; `npx tsc --noEmit` after any change to a `.ts` file; `date -u` in its
  own call before writing a time.
- **Wording:** "the rider"; "Vicente" or "you" for the owner, never a gendered pronoun. Short sentences, plain words.

## 7. Hand back

A README of one to two pages: the answer first, then the table with each line passed or missed, the controls, and what is
unsure. List the edits How the Surfer Moves will need. If a line is missed, stop and say what you would try. Build no second
version without my word.
