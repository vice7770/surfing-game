# 3.8p brief: the board-first reversal

*The coordinator (Claude Opus 5.5), surfer track, 2026-12-03, about 01:48 UTC, under rule 8 and his "continue with all the work
dont wait for my feedback". Builder: Opus at high effort (an implementation with open causes). Branch `claude/board-first`, from
`claude/reverse-turn` `f62bb603` (3.8o's probe, benches and readers; `src` as `426bdc0e`).*

## Why

- **His feel ride** (2026-12-03, about 00:30 UTC, relayed verbatim): "... responds very slow to a reverse turn ... once he fully
  turns he cant turn to in the other direction ... like 0.1 s from a human".
- **3.8o's answer** (README §0 and §15, reviewed):
  - For about 0.57 s after the stick reverses, the game does exactly what it does on a release. The lean asked unwinds at its
    fixed pace (`LEAN_IN_RATE` 1.4 rad/s), and the rest follows it.
  - In Compress the board turns 17–33° further the old way, and 1 s after the reversal it still points 15–19° the old way.
  - The body's lean holds the old rail through the ankle. The rider's coupling holds the old turn.
  - The hips' command stays the old way (−17 to −40 N·m of ±100), and the ankle's own command is near zero.
  - The game's route is body first: the rail crosses with the bank.
  - A faster body-first reversal turns the board the old way first, and more rides fall (×2: 21 → 23 falls; a step: 15 → 3
    lasting rides of 36).
- **The footage** (`<scratch>/38o-ref/direction-changes.md`; V10 checked by the coordinator):
  - Real boards reverse board first: in V10 the top turn takes 0.17 s, under a body that "does not change at all", with the feet
    planted and the rear arm 0.12 s ahead.
  - The gaps between turns are about 0.4–0.5 s of video time.

## The question

Can the board lead the reversal, with the hips' twist yawing it the new way and the feet rolling it off its old rail at the
stick's reversal, while the lean keeps its pace? Does that make the reverse turn faster without more falls? Report both goals.

## Scope

1. **One switch, `?boardFirst=...`, with at most three values, registered before any row.** Off by default, pinned off online,
   carried by `scripts/stability-ride.ts`.
   - **R1, the hips:** at the stick's reversal, the hips' twist command acts toward the new turn, within its present ±100 N·m.
     It holds for a window you define and justify: until the board's yaw rate has turned, with a cap.
   - **R2, the hips and the feet:** R1, plus the ankle's command rolling the deck toward the new rail, within its present bound,
     over the same window.
   - **R3:** R2 with the lean's pace doubled for a reversal only. This is 3.8o's K = 2, which gained 9–13° alone with a few more
     falls.
2. **The trigger:** the stick crossing from one side, through its deadband, to the other side, within a short time you justify.
   - It never fires on a release to centre.
   - On a straight ride, a single turn, or Snap, the ride stays row for row as today.
3. **Rules:**
   - Rule 2: no added force and no new motor; the commands stay inside the limits they have today.
   - Rule 10: a plan may shape the lean and twist; his stick sets where and how hard to turn.
   - Rule 12: the stance is his.
   - Rule 13 (the dip) is 3.8n's; leave it out here. Note where it would join.

## Benches and pass lines (register them)

- **The reversal bench, as 3.8o ran it:**
  - his address with the braced legs, and with `&deckHollow=dry`;
  - Canyon Big, seeds 1–3;
  - `<stance>:rev` and `:revR` for tall, Compress and Crouch;
  - TURN_FOR 1.0 s and 2.0 s.
  - **The base** is braced; 3.8o's rows may stand in once your control shows them equal.
- **Measures on the reversal bench,** paired with braced (medians with counts, up and down):
  - the heading the new way at +0.5 s and +1.0 s after the reversal;
  - the most old-way gain;
  - the yaw, bank and rail crossing times;
  - the hips' and ankle's commands against their limits;
  - the balance falls within the hold, and the lasting rides, per stance.
- **The design's lines on the reversal bench,** per stance (Compress first):
  - the heading at +1.0 s gains, paired median > 0;
  - the old-way gain shrinks;
  - no more balance falls than braced;
  - no lasting ride lost.
- **Rule 9 on the standard benches** (b1, b2, m8, and the quick and full reports):
  - with no reversal in them, they must be identical to braced. Show it: the quick report 26 of 26, and the rows of b1 and b2.
  - If they are not identical, run the full report and read rule 9's four lines.

## Controls

- The switch off: the quick report 26 of 26 identical to the braced baseline (`claude/braced-baseline` `d5331fba`).
- The Canyon byte check at the reference (`a367d938f15fa934`, `9e5831f80e38abd9`).
- `tsc -b` clean, and the touched suites by path, the gain lock among them.
- The trigger never fires on any non-reversal ride, shown by row identity.

## Logistics

- **Worktree:** `.claude/worktrees/board-first`, with `node_modules` symlinked to the main checkout's.
- **Registration:** write `REGISTRATION.md` and push it before any Canyon row.
- **Processes:**
  - The surfer track keeps to 6 game processes machine-wide, counting yours (`.../scratchpad/38p/`) with 3.8n's (`.../38n/`).
  - Start none while those reach 6, or while 8 or more run machine-wide. The wave track has 2.
  - At most 3 of your own.
- **Git:**
  - Stage only your own paths; never `git add -A`.
  - Push with `git push origin "HEAD:refs/heads/claude/board-first"` and check it with `git ls-remote`.
  - No pull request, no merge.
  - Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **README:** carries a "For Vicente" section in plain, short sentences, and the edits How the Surfer Moves needs.

## Hand-back (at most 40 lines)

- The branch and the head; the registration's time.
- Each design's reversal measures against braced, per stance.
- The design's lines and rule 9.
- The controls.
- What is not done.
