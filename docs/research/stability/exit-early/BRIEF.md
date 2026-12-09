# 3.9e brief: leave the turn early — the exit starts as the stick eases back (his rule 14)

*The coordinator (Claude Opus 5.5), surfer track, 2026-12-04, about 15:28 UTC. Written on his direct "Yes, start before" (rule 14 in the
handoff, `96f53248`), under rule 8 and his "stop at 95%".*

*The weekly limit was 93 % at 13:43. Keep the round lean: only the registered reads.*

*Builder: Opus at high effort, because this is an implementation with open causes.*

*Branch `claude/exit-early`, from `claude/carve-release` `3bc9fa91` (3.9d with my review §11). That branch carries `?carveRelease`, with
the ankles' active push and the pressure target's step back, plus `?stanceFwd`, the probes, readers and bench tools.*

## Why

**His rule 14** (2026-12-04): "Should the surfer start his exit before you let go of the stick?" He chose "Yes, start before".

**3.9d** (`claude/carve-release`, my review §11):
- **The lever:** the ankles' own push (an active command 0.3 rad back for 0.2 s, with the pressure target 0.15 m back) moves his weight
  back 10 cm in 0.32 s.
- **Fired at the release (R3):**
  - on b1, 7 falls against 9;
  - on the reversal bench, 11 against 9 with 3 lost;
  - one marginal ride lost.
- **The limit:** falls in the first 0.25 s after the release are out of reach of anything that starts at the release. The ankle hears its
  command 0.1 s late, and he has moved only 4 cm by +0.2 s.
- **With the forward stance** (R1): the extra turn stays, but 13 falls and 17 rides lost.

**A released gamepad stick snaps back to centre in a few hundredths of a second.** So the cue to "start before" is the player easing the
stick back. The bots release in one step today: check the bench scripts and say so. On a step, nothing can start before the release.

**Do not retry:**
- a slower return of the lean on its own. 3.6p found that a slower return made the falls after the steer come sooner. The eased stick
  slows the lean's return too, so measure the ease alone as its own base;
- the exits 3.8i, 3.8k, 3.8e and 3.8g tried.

## The question

When the player eases the stick back, can the surfer start leaving the turn then? Concretely:
- his weight goes back through 3.9d's lever as soon as the ease is detected;
- in Compress only, gated as `?reverseDip=sink-pace-compress` is.

Does the board then leave its rail in time, and does he stay up, without losing the turn?

## Scope

### The bench

Register an eased-release stick script before any row: the stick goes from its held value to 0 along a ramp. A ramp over 0.3 s, centred on
today's REL, keeps the turn's stick time the same. Justify the shape, and keep today's step release as a check.

### The switch: `?exitEarly=x1|x2`

- **The trigger:** the stick's deflection toward the turn drops below a registered fraction, for example 0.7, of its held peak, while it
  is still past the deadband and moving toward centre.
- **The act:** 3.9d's lever starts then. The return is as 3.9d's: once the board is flat (rail under 10°), or after 1 s.
- **x1:** today's stance.
- **x2:** the stance 10 cm forward (`?stanceFwd=10`) plus the early exit.
- **Defaults:** off by default, pinned off online, and carried by `stability-ride`.

### Arms

All on his address with the braced legs, on the eased bench:
- **X0:** today, with the eased stick. This is the base for the eased bench, and the easing's own effect.
- **X1:** `x1`.
- **X2:** `x2`.

Also on the step bench: X1 and X2 against A0, as a check. Expect x1 to equal R3 there.

## Benches and lines

### Benches

- b1 and b2 (Canyon Big seeds 1–3), with the eased script.
- m8, his way, with the eased script.
- The step b1, for the check only.
- Held-out Big seeds 4–5 and the full report only for an arm that meets lines 1–3 on b1 against X0.

### Rule 9, against X0 (and A0, read for reference)

1. At most 9 balance falls on the 36 Big Compress turns.
2. Compress H by tS 2.5 ≥ 0, paired, with the run-on counted.
3. No lasting ride lost.
4. No report group worse.

### Also report

- **Rule 5, under ruling 4:** falls 0.25 s or more sooner with the board at 3.5 m/s or more.
- **The exit's own read:** the rail and the bank from the ease's start to its end + 1.0 s, and the falls within 0.25 s of the stick's
  centring.
- **The lean while steering, and the speed:** ground and through the water, at tS 1–5.

## Rules

- **Where you may write.** An app guard refuses writes inside `/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/`.
  - Write nothing there by any route. Reading is fine.
  - Make your worktree:
    `git -C /Users/vicentealmeida/Documents/Codex/surfing-game worktree add --detach /private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/wt/exit-early origin/claude/carve-release`
  - Symlink `node_modules`, and never commit it.
  - Copy this brief to `docs/research/stability/exit-early/BRIEF.md` and commit it first.
  - Push every commit with `git push origin "HEAD:refs/heads/claude/exit-early"`.
  - If any tool call is refused by a hook or guard, stop and tell me. Do not work around it.
- **Registration.** Write REGISTRATION.md, and push it before any Canyon row.
- **Processes:**
  - at most 6 game processes, and the machine-wide count at or below 8;
  - if he plays, I pause yours;
  - if the weekly limit passes 95 %, I will tell you to stop at a clean point;
  - do not start or stop any dev server.
- **zsh:** pass each environment setting as its own word.
- **Scratch:** `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/39e/`.
- **Times:** run `date -u` before writing any time, and never write a time ahead of the clock.
- **Git:**
  - End every commit with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Stage only your own paths. Never use `git add -A`, and never a bare `git stash`.

## Hand-back

Write a README that marks every claim [M] measured or [I] inferred. Include:
- "For Vicente", in plain short sentences, including how to ease the stick if this works;
- the edits How the Surfer Moves needs;
- what is his to decide.

When an arm meets lines 1–3 on b1 against X0, send me one line (SendMessage to "main"). Then carry on.
