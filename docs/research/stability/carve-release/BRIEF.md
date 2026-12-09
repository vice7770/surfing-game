# 3.9d brief: the exit — carve forward, release back

*The coordinator (Claude Opus 5.5), surfer track, 2026-12-04, about 11:07 UTC. Written on his direct word, "continue with movement
work" (this session, about 11:05 UTC), under rule 8 and his "Yes, stop at 95%". The weekly limit was 90 % at 11:06.*

*Builder: Opus at high effort, because this is an implementation with open causes.*

*Branch `claude/carve-release`, from `claude/stance-forward` `79899c97` (3.9b with my review §14). That branch carries `?stanceFwd`, 3.8y's
place probe and reader, 3.8v's bench tools, `?entryPace` and `?reverseDip`.*

## Why

**Every faster or deeper turn this week fails at the exit:** the board does not leave its rail when he lets go of the stick.
- 3.6u's B, 3.8d's M, 3.8m's grip, 3.8u's U2 and U3, 3.8v's P, 3.8z's `f15-steer`, and now 3.9b's forward stance all fail this way.
- So do the dry legs' two Crouch rides (3.9c).

**3.9b** (`claude/stance-forward`, my review §14). The stance 10 cm forward gives three things while he steers in Compress:
- his lean: +4.6° at +1.0 s;
- the turn: +5.56° by tS 2.5;
- speed on Medium waves: up to about 4 km/h more after a turn.

But after the release the board keeps its rail at 29–55°, against today's flattening, and he goes over: 15 falls against 9, and 19
lasting rides lost. His place reached 0.9–0.95 of the shift, with no lag.

**The lab** (3.8x and 3.8y, `docs/research/stability/rail-pull/` and `rider-place/`):
- with the weight in the band, a deep rail holds a real cutback's pull;
- behind the band, the board spins its nose in or digs, and drops the deep rail.

So the place itself decides whether the rail holds. [I] Forward to carve and back to release is the real surfer's pattern: drive off the
front foot, then load the back.

**3.8z** (`claude/carve-forward`, my review §15): a shift of the feet's pressure target reaches his place about 1 s late. It was +0.04 m
at +0.5 s and +0.09 m at the release. A release-time shift through that path would arrive too late.
- The code holds other levers. The pitch ankle's damping time is `PITCH_DAMPING_TIME` 0.3 s. The hips have their own fore-aft pitch:
  `HIP_PITCH_INERTIA`, `HIP_PITCH_TORQUE`, and `rotorImpulse(...)` around `AttachedRider.ts:6834`.
- [I] A body folding or opening at the hips moves the mass along the board faster than the feet do.

**Do not retry:**
- a faster return of the lean at the release (3.8i E-pace2 and E-pace4, 3.6p: it cuts the run-on and saves no fall);
- centring the weight through the trim at the release (3.8i E-centre: it moves 0.3–1.5 cm, too late);
- the hips' twist released (3.8k: it cuts the run-on, and line 2 fails);
- an edge limit during the steer (3.8e, 3.8g: too late, or it cuts the turn);
- rising at the exit while Compress is held. That breaks his rule 12, "the way out keeps Compress low".

## The questions

1. **What limits how fast his weight moves along the board?**
   - Measure the place's step response at 6–8 m/s, straight, braced, in Compress:
     - to a step in the feet's pressure target;
     - to the hips' fore-aft pitch, within its torque and range;
     - with the stance as today and 10 cm forward.
   - Name the binding term: the pitch loop's gains or damping, the hip's torque or range, the feet's grip, or the body's inertia.
2. **A fast lever within rule 2.** Find the body's own actuators, with no limit widened, that move his place back 0.10–0.15 m within about
   0.2–0.3 s of the release. Register it before any Canyon row.
3. **The cycle,** in Compress only, gated as `?reverseDip=sink-pace-compress` is:
   - the stance 10 cm forward (3.9b's F10), or today's stance with the weight forward while steering;
   - at the stick's release, his place goes back by the registered amount through the fast lever;
   - it returns to the stance once the board is flat (a rail under about 10°) or after a registered time.
   - **Register at most three arms,** for example:
     - R1: F10 plus back at the release;
     - R2: today's stance, forward 0.10 while steering through the fast lever, back at the release;
     - R3: R1's release only, a diagnostic.
4. **Does the board leave its rail after the release, and does he stay up,** without losing what the forward stance gained while steering?

## Benches and lines

### Arms

His address with the braced legs, and the best arm also on `&deckHollow=dry`:
- the base;
- F10 (3.9b's rows, reused where a control proves them equal);
- the registered arms.

### Benches

- b1 and b2 (Canyon Big seeds 1–3).
- m8, his way.
- The reversal bench, Compress.
- Held-out Big seeds 4–5 for any arm that meets lines 1–3 on b1.
- The full report for each such arm.

### Rule 9, against braced

1. At most 9 balance falls on the 36 Big Compress turns.
2. Compress H by tS 2.5 ≥ 0, paired, with the run-on counted.
3. No lasting ride lost.
4. No report group worse.

### Rule 5, under his ruling 4

Handoff `4177bc23`: a fall below about 3.5–4 m/s is physics. Count the falls 0.25 s or more sooner with the board at 3.5 m/s or more.

### The exit's own read

- the rail and the body's bank at REL + 0.25, + 0.5 and + 1.0 s;
- the roll-overs at the release;
- his place over time from the release.

### Also report

- the lean while steering (+0.5 and +1.0 s, and the peak);
- the speed, ground and through the water, at tS 1–5;
- the stand-up;
- the reverse turn against 3.8t's on the dry arm.

### Controls

- The quick report with every switch off equals the braced baseline.
- Each arm equals its base before its first act.
- `tsc -b`, the touched suites, and the Canyon byte check.

## Rules

- **Where you may write.** An app guard refuses writes inside `/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/`.
  - Write nothing there by any route. Reading is fine.
  - Make your worktree:
    `git -C /Users/vicentealmeida/Documents/Codex/surfing-game worktree add --detach /private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/wt/carve-release origin/claude/stance-forward`
  - Symlink `node_modules`, and never commit it.
  - Copy this brief to `docs/research/stability/carve-release/BRIEF.md` and commit it first.
  - Push every commit with `git push origin "HEAD:refs/heads/claude/carve-release"`.
  - If any tool call is refused by a hook or guard, stop and tell me. Do not work around it.
- **The switch.** One switch, off by default, pinned off online, and carried by `stability-ride`. Defaults are his.
- **Registration.** Write REGISTRATION.md, and push it before any Canyon row.
- **Processes:**
  - at most 6 game processes, and the machine-wide count at or below 8;
  - he may play in the daytime: if he does, I pause yours;
  - do not start or stop any dev server.
- **zsh:** pass each environment setting as its own word.
- **Scratch:** `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/39d/`.
  Read other rounds' folders only. Reuse earlier rows only where a control proves them equal.
- **Times:** run `date -u` before writing any time, and never write a time ahead of the clock.
- **Git:**
  - End every commit with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Stage only your own paths. Never use `git add -A`, and never a bare `git stash`.

## Hand-back

Write a README that marks every claim [M] measured or [I] inferred. Include:
- "For Vicente", in plain short sentences;
- the edits How the Surfer Moves needs;
- what is his to decide.

When an arm meets lines 1–3 on b1, send me one line (SendMessage to "main"). Then carry on. If question 1 finds no fast lever within rule 2,
stop there and hand back with the measurement.
