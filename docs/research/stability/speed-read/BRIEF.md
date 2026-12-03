# 3.9a brief: the surfer's speed — what the screen shows, what the wave gives, and what slows him

*The coordinator (Claude Opus 5.5), surfer track, 2026-12-03, about 21:25 UTC. Written under rule 8, and on his ask (relayed,
about 21:00 UTC): "You can review option maybe something in physics is not mapping the speed well".*

*Builder: Opus at high effort, because this is a measurement with open causes.*

*Branch `claude/speed-read`, from `claude/rider-place` `472bfeeb`. That branch carries 3.8x's lab, 3.8y's probes and 3.8v's bench tools.
This is a measurement round: probes only, and nothing in the game changes.*

**No game process, lab run or test run may start until I send "resume".** He is riding now. Read, write probes and register meanwhile.

## Why

### His words

Relayed, verbatim: "Speed seems maybe a bit low, I dont know how are you calculating speed but the surfer before refactored did have
some fake gain of speed but the initial speed generated from the wave seem to be more realistic. The current state the surfer seems
a bit slow and loses speed to fast. You can review option maybe something in physics is not mapping the speed well, maybe the speed
value is giving is to high but the surfer is going slower."

He also said: "the turn is not faster enough", and "the surfer positioning is still not realistic".

### What is known

- **The HUD's km/h** is `ride.speed` × 3.6. That is the board's horizontal speed over the ground
  (`src/wave/SurfZoneRunner.ts:1232`), not its speed through the water (`throughWater`, `SurfZoneRunner.ts:1032`). The orchestration
  session read this.
- **My first read** (`<scratch>/speed-review/hud_vs_water.py`, 3.8u's braced A0 rows):
  - On the face, the screen's number is 30–50 % above the speed through the water. At the stand: 23 against 16 km/h on m8, and 28
    against 19 on b1. At tS 1.0: 31 against 23, and 36 against 27.
  - After the turn the two agree.
  - On b1 the speed through the water falls from about 37 km/h at the release to about 19 at tS 5.
- **Earlier rounds** (read their READMEs):
  - **3.8h** (`claude/after-turn`): after a 2 s turn the board runs on along the flat foot and loses 3 m/s in 0.5 s.
  - **The advisor** corrected 3.8h's figure for the water on the body to 215 N tucked and 38 N in Compress.
  - **3.8j** (`claude/dry-legs`): the dry legs give +0.8 m/s after long turns.
  - **3.8l** (`claude/pitch-ledger`): the board rides nose-up, with the hull law at the top of the real band (about 12° at 6 m/s).
    The advisor priced the slow end's 1–3° excess at about 0.1–0.25 m/s.
  - **3.8i** (`claude/long-exit`): the board crawls at the flat foot.
  - **3.8y** (`claude/rider-place`): he stands about 0.24 m behind the board's middle.
  - **The September studies:** `docs/research/carve-drag-study.md`, `body-lean-study.md` and `performance-study.md` on
    `claude/ride-everything`.
- **The old rider's speed forces.** `COMPRESS_PULL`, `CARVE_CARRY` and `LEAN_OUT_PULL` (`AttachedRider.ts` around lines 773–832) are off
  for the new rider (ruling 29: no force on the body without its source). [I] That is likely his "fake gain of speed".

## The questions

1. **The screen against the water.** By phase, on his way (m8, and b1's Compress and `hisway` rides), and in his own recording's
   pattern: how far apart are the screen's ground speed and the speed through the water? Where does the gap come from (the wave's
   flow under him)? Which speed matches what the eye sees (the water's surface texture and foam moving past)? Read the renderer to
   answer the last one.
2. **The take-off.** On the same waves and seeds, compare the new rider (his address) with the old rider (the pre-refactor default
   address; name it):
   - the speed, over the ground and through the water, at the stand and 1 s and 2 s after;
   - where on the face the stand happens;
   - the time from the catch to the stand.
   - Is the new rider's take-off slower, and why? Count the old rider's speed forces separately.
3. **What slows him after a turn,** force by force: the hull's pressure drag, friction, the fins and rails, the body's water, gravity
   along the face, and the water's inertia.
   - Read it on b1 and m8 (A0) from the release to tS 5, and on a straight trim for contrast.
   - Compare each term with real surfboard drag at the same speed and trim: Savitsky, and the advisor's knowledge base
     `docs/research/water-physics/`.
   - Which terms are too big, and by how much?
4. **His place and the speed.** In 3.8x's lab, running straight: the trim, the drag and the speed held at 4–10 m/s, for rider places
   from −0.35 to +0.05 m. What would standing 0.10–0.15 m further forward be worth in speed?

## Lines

Register before any row is read. Write down each comparison, and what counts as "too big" or "too slow", in REGISTRATION.md.

## Rules

- **Processes:**
  - Before "resume": none.
  - After "resume": at most 4 game or lab processes, and the machine-wide count at or below 8.
  - If he plays again, I pause yours.
  - Do not start or stop any dev server.
- **zsh:** pass each environment setting as its own word.
- **Scratch:** `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/39a/`.
  Read other rounds' scratch folders only. Reuse saved rows only where a control proves them equal.
- **Times:** run `date -u` before writing any time, and never write a time ahead of the clock.
- **Git:**
  - End every commit with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/speed-read"`, and check it with `git ls-remote`.
  - Stage only your own paths. Never use `git add -A`, and never commit `node_modules`.
- **The advisor.** If you need the water-physics advisor, ask me in one line.

## Hand-back

Write a README that marks every claim [M] measured or [I] inferred. Include:
- "For Vicente", in plain short sentences, with km/h where he reads km/h;
- the edits How the Surfer Moves needs;
- what is his to decide: which speed the screen shows, and any default.

Then reply with the answer to each question, the commit hashes, and anything you could not do.
