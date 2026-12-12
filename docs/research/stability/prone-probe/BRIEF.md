# Work order: the prone probe (3.9i) — measure the board while he lies on it, old water against corrected

*The coordinator (Claude Opus 5.5), surfer track, written 2026-12-04 at about 21:13 UTC, to run after the weekly reset (8 December,
about 14:00 UTC). 3.9h stays reserved for the climb-back up the face, which is on hold.*

## His words

- **The question** (direct, in the coordinator's session): "how much work is to change the old water for paddle to the new water physics".
- **My answer** (summarised): one water means the paddle cannot keep the old water, so the corrected water (`?flowW=kinematic`) must
  hold for the whole ride, and the catch must work on it. I estimated 3–4 rounds: measure, fix (1–2), then re-check the whole ride.
  I proposed running the measurement first, alongside the wave-side work, because it needs nothing from him.
- **His answer** (direct, at about 21:12 UTC): "Yes, measure first".
- **His direction, which still holds** (relayed, shortly before 19:26 UTC): after the reset the objective is the wave side, and movement
  feedback waits. This probe is a measurement only, with no game change and no ride for him.

## Why

- **3.9g** (`claude/flow-fix`, README §0–8; my review §8 at `b56de8e8`): the corrected upward flow is right, but the catch breaks. On Big,
  2 of 42 waves stand against 18; on Medium, 2 of 35 against 13.
- **The water-physics advisor**
  (`docs/research/water-physics/notes/surfer-39g-catch/answer.md` on `claude/ride-everything` `94cb47b3`, with my check):
  - On the old water the prone board lies along the face, at −14° to −20° of pitch on a 17–21° slope, and the face's pressure pushes it
    in.
  - On the corrected water it stays level, then nose-up (−7.7° → +9.1° over the pop-up), gets no push, and never drops in.
  - Keeping the old water while prone has no physical case.
- **The gap:** the probe writes no rows while he lies down, before the cue. So what holds the nose up is not traced. The candidates, as
  the advisor ranks them:
  - the moment balance between the hull's centre of lift at 3–4 m/s and the prone rider's place (`PRONE_SHIFT = { x: 0.1, z: 0 }`,
    `AttachedRider.ts:285`: no fore-aft shift);
  - the board bridging the rounded crest, its tail on a 5–10° slope;
  - the window's timing (`inTakeOffWindow` opens 0.2–0.5 s later on the corrected water);
  - the hull at 1–4 m/s (11–18° of attack while prone is high).
- **Not the cause** (the advisor, from sources): the paddling (2.1 m/s) and the 1.2 s pop-up.

## The round

**Builder:** Opus at high effort, because this is a diagnosis with open causes.
**Branch:** `claude/prone-probe`, from `claude/flow-fix` `b56de8e8`. That branch carries the switch, 3.9g's probe and readers
(`docs/research/stability/flow-fix/tools/`), and 3.9f's budget tools.

### The probe, with no game change

Under a probe flag, as `PITCH` and `PLACE` are, write rows every frame from the moment the take-off window opens (and from the start of
the paddle toward the wave, if cheap) to the stand. Each row records:
- the board's pitch, attack and roll;
- the slope under the nose, the middle and the tail;
- its place on the face, and its distance ahead of the crest;
- vW and vG;
- the water's flow at the board: `w`, `w0y`, `ub` and `sl`;
- the hull's forces: pressure, lift, friction and buoyancy;
- the centre of pressure along the board;
- the prone rider's centre of mass along the board;
- the paddle's force and its point of action;
- the pitch moments about the board's centre of mass, by source (hull pressure, buoyancy, the rider's weight and contact, the paddle,
  the fins), with their sum against the board's pitch acceleration as a closure check.

### Arms and benches

On his address with the braced and dry legs:
- **T:** today's water.
- **K:** `&flowW=kinematic`.

Big b1 and Medium m8, seeds 1–3. The scripts act only after the stand, so one script per bench is enough (`none:straight`); add `hisway`
on m8.

### Controls

- With the flag off, the rows equal today's byte for byte, leaving out the wall-time fields.
- With the flag on, every non-probe row is unchanged.
- The quick stability report equals the braced baseline.
- `tsc -b` and the touched suites pass.

### The reads

1. **T against K on the same waves,** from the window to the stand: pitch, slope, push and speed through the water. Use the waves T
   catches and K does not.
2. **The pitch-moment budget:** which moment holds the nose up on K, and how big the gap is in N·m.
3. **The nose's clearance** on flat water, prone and paddling, against the coaching's 2–3 cm for a shortboard.
4. **A ranked cause, and the fix it points to,** with the fix's size. Do not build the fix. It must stay within rule 2 (physics only)
   and one water.

## Rules

- **Write only from a worktree under your own session's scratchpad.** Never write inside `.claude/worktrees/`: the app's guard refuses it.
- **Registration.** Write REGISTRATION.md, and push it before any Canyon row.
- **Processes:** at most 4 game processes, with the machine-wide count at or below 8, because the wave side may run too. Start or stop no
  dev server.
- **Times:** run `date -u` before writing any time, and never write a time ahead of the clock.
- **Git:**
  - End every commit with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Stage only your own paths.
  - Push with `git push origin "HEAD:refs/heads/claude/prone-probe"`.
- **His 99 % weekly stop holds** in the new week too.

## Hand-back

Write a README that marks every claim [M] measured or [I] inferred. Include:
- "For Vicente", in plain short sentences;
- the fix it points to, and its size;
- what is his to decide.

Rows from 3.9g, 3.9f and 3.9c live in the 2026-12-04 session's scratchpad and may be gone after a reboot. This round reruns its own T and
K, so it does not need them.
