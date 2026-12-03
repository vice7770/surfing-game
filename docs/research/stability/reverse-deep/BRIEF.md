# 3.8t brief: the reverse-turn candidate, in Compress only

*The coordinator (Claude Opus 5.5), surfer track, 2026-12-03, about 08:51 UTC, under rule 8 and his "continue with all the work dont
wait for my feedback". Builder: Opus at medium effort (a specified one-gate change and its checks). Branch `claude/reverse-deep`,
from `claude/reverse-check` `6c26edca`.*

## Why

- **V2,** `?reverseDip=sink-pace` (3.8r, confirmed on held-out waves by 3.8s, both reviewed): at the stick's reversal the legs sink
  half a rung and the lean's pace doubles.
  - **In Compress, with the dry legs,** the board turns 12–23° further the new way one second after the reversal, without more
    falls on the 1 s turn.
  - **Standing tall it costs rides:** on the held-out b1, falls 2 → 6 and 3–4 lasting rides lost; seeds 1–3 show the same.
  - Crouch has no rung below, so V2 there is the pace alone, which swings the board the old way first (3.8r).
- **So the candidate for his ride** is V2 acting only when Compress is held at the reversal.

## Scope

- **A new value, `?reverseDip=sink-pace-compress`:**
  - V2 exactly as it is, firing only when Compress is held at the reversal's frame;
  - otherwise nothing happens, so tall and Crouch reversals stay as today.
  - Off by default, pinned off online, carried by `scripts/stability-ride.ts`. No other change.
- **Checks:**
  1. **Composition, row for row,** on 3.8r's reversal bench (Big seeds 1–3, b1 and b2) and 3.8s's held-out seeds 4–5, braced and dry:
     - Compress reversal rides equal V2's rows;
     - tall and Crouch reversal rides equal the base's;
     - every non-reversal ride equals the base.
  2. **His way reversed** (3.8s's `hisway:rev|revR`, Medium and Big): equals V2d's rows, since his way is Compress. State it as
     composition.
  3. **The switch off:** the quick report 26 of 26 identical to the braced baseline (`claude/braced-baseline` `d5331fba`).
  4. **Standard benches:** with the switch on, the quick report and b1, b2 and m8 are identical by construction. Show the quick report.
  5. **The rest:** the Canyon byte check at the reference (`src` changes); `tsc -b` clean; the touched suites by path, with a unit
     test for the gate.
- **The lines,** read by composition, per stance: Compress as V2's (reported); tall and Crouch as the base's (no change).

## Logistics

- **Worktree:** `.claude/worktrees/reverse-deep`, with `node_modules` symlinked to the main checkout's.
- **Registration:** write `REGISTRATION.md` and push it before any Canyon row.
- **Processes:**
  - At most 3 game processes of your own. Start none while 8 or more node processes with `--max-old-space-size` run machine-wide.
  - **Vicente may be about to ride:** if the coordinator messages a lower cap, follow it at once.
- **Git:**
  - Never edit a script while it runs.
  - Stage only your own paths; never `git add -A`.
  - Push with `git push origin "HEAD:refs/heads/claude/reverse-deep"` and check it with `git ls-remote`.
  - No pull request, no merge.
  - Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **README:** carries a "For Vicente" section in plain, short sentences, and the edits How the Surfer Moves needs.

## Hand-back (at most 30 lines)

- The branch and the head; the registration's time.
- The composition checks.
- The controls.
- What is not done.
