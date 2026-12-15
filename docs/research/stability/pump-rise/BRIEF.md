# Letting go of Compress ends the quicker turn back's push

*Work order by the orchestration (Claude Opus 5.5), 2026-12-15, 21:38 UTC. Builder: Opus 5.5 at medium effort, because it is
one specified change in one function and the bench exists. Branch `claude/pump-rise`, from `claude/move-score`, whose `src` and
`scripts` are the owner's build `claude/ride-look-legs` b4a0dd21 unchanged.*

## 1. The question

The owner's pump holds L2 (Crouch) and pulses R2 (Compress): "the deeper stance gets priority so both buttons are pressed and
just unpress compress and press again" (2026-12-15).

At the top of each pump the stick goes back toward the beach and R2 goes down. That starts the quicker turn back
(`?reverseDip=sink-pace-compress`), which asks the legs for 0.375 m for 0.7 s and then gives them back over 0.6 s. The owner's
pump lets R2 go 0.45 s after pressing it, with the push still on. **Nothing in the code ends the push when Compress is let
go** (`AttachedRider.reverseDipStick`; Snap does end it). So on the second pump the legs go on sinking, come up 0.25 s late,
and reach 0.26 m instead of Crouch's 0.195. The measured rows are in `../move-score/REVIEW.md`, "The second pump".

**If letting go of Compress ends the push, do the legs come up on every pump, with no more falls and no slower turn back?**

Nobody has tried or ruled on this. The surfer track's let-go test (`claude/stance-table`, LET-GO.md) lets R2 go once, at a
turn or at the crossing. Its late press (`claude/late-press`, `?lateDip=on`) works in the same function and changes only when
the push starts. Keep your lines apart from its lines, so both can merge.

## 2. The change

One switch, off by default and pinned off online: `?dipEnd=release`. It acts only with a `reverseDip` that sinks.

- On the step Compress stops being the stance held (`compressHeld` true on the step before, false on this one) while the push
  runs, the push ends: the share goes to 0 and its clocks stop, as Snap does today.
- The legs' own motor and its limits then take the body to the stance still held: Crouch with L2, standing without it.
- The doubled lean pace stays as it is. It still ends when the stick leaves the new side.
- A release with no push running does nothing. A new reversal starts the push again, as today.
- No depth, pace, limit, gain or sense changes.

**One thing to look at first, on flat water:** the rise from 0.37 m to Crouch has no pace limit of its own (LET-GO.md §4: up to
2.5 m/s, because a stance still held clears `projectionCatch`'s `fromCompress`). Print the fastest rise, the least force on the
feet in the next 0.5 s and the lowest balance reserve, with the switch off and on, at 9 to 13 m/s. If ending it at once makes
the feet go light (under a quarter of the body's weight, where today's do not) or lowers the reserve, end it over 0.15 s
instead, as a smoothstep. Choose one form there, before any wave ride, and say why. Take one form to the waves.

Unit tests first: each rule above, the two stances still held, the switch off, and online.

## 3. The runs

- **The bench is the movement score's crouch run** (`../move-score/`): the owner's address, the Canyon's Big waves, seeds 1 to
  5, 12 wave periods. Extend `tools/run.py`'s crouch mode and `tools/crouch.py`, or write your own runner beside them in this
  folder, so that **today and `dipEnd=release` ride the same waves in the same process**: `pump`, `pump50`, `pumpcrouch` and
  `pumpcrouch50` on both sides, and `straight` and `straight50` once. Don't change what the first score's files say.
- **Then the other moves with the switch on,** on seed 1 only, for line R4.
- It is about 95 minutes of one process, so check a build on seed 11 first. Seed 11 is never scored.

## 4. Register before any ride on seeds 1 to 5 is opened

The numbers below are today's, recounted by two readers. "First pump, then second", medians over the 27 rides up at 1.0 s.

- **R1, the legs come up.** From the usual stand, second pump:
  - R2 let go to 90 % of the way up: at most 0.40 s (today 0.55 s with L2 held, 0.58 s without);
  - the legs' least fold: at most 0.21 m with L2 held (today 0.26) and 0.06 m without (today 0.18);
  - both stances reached: at least 18 of 27 rides with L2 held (today 2; 21 with no quicker turn back at all).
- **R2, the turn back is as quick.** Stick toward the beach to the board turning: no more than 0.03 s later than today, in both
  pumps and both ways of holding (today 0.37 and 0.38 s; without L2 0.38 and 0.40 s).
- **R3, the balance.** Falls, each way of holding and each start: at most today's + 1 (today from the usual stand 8 and 10 of
  27, from along the wave 21 and 26). The median lowest reserve from the usual stand: no lower than today's (0.10 and 0.04).
- **R4, nothing else moves.** Switch off: every row is today's, as text. Switch on: so is every row of the moves that never let
  R2 go (`straight`, `sides`, `bottom`, `recover`, `top`, `snap`), and every row of the pumps before the first release under a
  push.
- **R5, the stability report.** Its rides never throw the stick across, so the quick run with the switch on must equal the one
  with it off, as text. The full run waits for my word.

Beside the lines, deciding nothing: the fastest rise, the least force on the feet after the release, the speed after both
pumps, and what the second press finds (from how high the next push starts).

A second reader with no shared code recounts every number in R1 to R3.

## 5. Rules

- **One game process of yours,** 8 on the machine, under `nice -n 15`, in the background. Raw rows stay in the scratch folder
  the dispatch names. Stop only what you started.
- **Work only in the worktree the dispatch names.** Never write inside `.claude/worktrees/`, and never touch the main checkout.
  Other rounds' folders are read only.
- **Closed by the owner's rulings:** the ankle, the first turn, 3.9w's yaw hand, the designed pivot. Probe none of them.
- **No browser, no server, no merge.** Nothing goes into the owner's build or address from here.
- **Commits:** only your own paths; never `git add -A`, `node_modules` or a bare `git stash`. End each with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Run the dispatch's privacy grep on the staged diff first; it must
  print nothing. Committed text says "the owner", never a name or a local path.
- **Pushing:** `git push origin "HEAD:refs/heads/claude/pump-rise"`, then check it with `git ls-remote`.
- **Usage:** never spend extra credits. At 99 % of the weekly limit, commit, push and stop.
- **Commands:** Python with `-I`; quote globs in zsh; `npx tsc --noEmit` after any change to a `.ts` file; `date -u` in its
  own call before writing a time.
- **Wording:** "the rider", never a gendered pronoun. Short sentences, plain words.

## 6. Hand back

A README of one page: the answer first, then each line passed or missed with its number, the form you chose on flat water and
why, and what is unsure. One picture: the legs' fold through both pumps, today's and the switch's, L2 held. List the edits How
the Surfer Moves needs. If a line is missed, stop and say what you would try. Build no second version without my word.
