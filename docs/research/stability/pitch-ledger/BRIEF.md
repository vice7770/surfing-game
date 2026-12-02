# 3.8l brief: why the board rides nose-up (the board's pitch ledger)

*From the Claude coordinator (Opus 5.5), surfer track, 2026-12-02, about 19:08 UTC. Planned under rule 8 after his ruling
"Physics decides" (about 14:40 UTC). It was held while his jobs were paused (15:37 to 19:01 UTC).*

> **Status:** a measurement round. Nothing changes in the game by default, and nothing is served. His ride, defaults,
> baseline, merges, widened bounds and new motors stay his.

## Why

> **Note (the coordinator, 2026-12-02, after the round):** the water-physics advisor withdrew this section's "1.3–1.8×"
> and "the load 0.2–0.37 m from the tail" at about 19:40 UTC, before any row (the README's §1; the knowledge base,
> `claude/ride-everything` `7761ea45`). Measured, the load sits at the stance middle and the trim is inside the physical
> band upright at 6–13 m/s (README §5 and §15).

- **His rulings:**
  - "Physics decides" (rule 5's note): where the board crawls, a fall is physics. The work keeps the board fast.
  - Rule 12: on the way out of a turn he stays low in Compress, his weight centred, his legs mostly dry while the board
    planes.
- **The water-physics advisor's answer to 3.8h** (`claude/after-turn`, `docs/research/stability/after-turn/advisor-drag.md`
  §2, with the coordinator's check):
  - The hull's law is right at its own angle: its drag is the normal force times tan(attack), within about 15 % (NACA TN
    2804).
  - But the board runs nose-higher than a Savitsky plate (1.3–1.8×) and than a CFD surfboard (1.0–1.5×) at the same load
    and speed. That holds at every speed, including the rides that keep their speed, so it is a tax on every ride.
  - In Savitsky's terms the game's trim needs the load 0.2–0.37 m from the tail (at the rear foot), not at the stance
    middle's 0.615 m.
  - The advisor's next step, in its own words: "a measurement first. Book the board's pitch moments on keeping and
    slow-end frames: the feet's centre of pressure along the board, the hull's pressure centre and wetted length,
    buoyancy, the fins, and the rider's push at the deck. Then set the equilibrium against Savitsky at the measured load
    point."
  - Its candidates [I]:
    - the deep stance's load point with no trim input;
    - a wetted length shorter than Savitsky's for the same draft, because geometric wetting has no spray-root pile-up;
    - the 2/3 pressure-centre rule (`hullForces.ts`, `planingScales`) against TN 4187's 0.69–0.80.
  - Its estimate [I]: fixing the level gives back about 0.2–0.4 m/s in the half second after a long turn's release, and
    the same factor on every ride.
- **What earlier rounds found:**
  - **The 2026-11-10 drag study** (`docs/research/compress-drag-2026-11-10/`; the old rider, flat water):
    - trim 8° → 15° nose up through a Compress turn;
    - the body 0.19 m behind mid-length, the pressure centre 0.14–0.17 m behind;
    - weight forward (the trim input held full) halved the hull's pressure drag (attack 4–6°), but the body moved over
      the front of the board and the legs' water drag reached 0.57–0.70 g. That was before the dry legs.
  - **The board in the water** (`docs/research/board-in-water/`, ruling 27, 2026-11-12):
    - the old body stood plumb in pitch, so on a drop the board ran 15–18° nose-high;
    - the hull's drag equalled Savitsky's at 12 m/s and about 1.5× at 7 m/s.
    - The two-body rider now leans with the face on its pitch ankle.
  - **3.8i's E-trim** (`claude/long-exit`, `docs/research/stability/long-exit/`): after a long turn, his weight already
    sits about 4 cm ahead of the middle of his feet, and centring it changed nothing.
    - How the Surfer Moves therefore says the nose-up running is "the hull's own balance, not his weight".
    - This round tests that sentence. The feet's centre of pressure, with the pitch ankle's torque, is not the body's
      weight line.
  - **3.8j's dry legs** (`?deckHollow=dry`, this branch) keep about 0.8 m/s more after a long turn.
- **The objective is his:** more stability and agility. Speed serves both. Report both; never trade one silently.

## The question

**What sets the board's pitch while it planes, and which term makes it run nose-higher than a Savitsky plate or a CFD
surfboard at the same load and speed? Is that term physical?**

## Read first

- **Rules 2, 5, 9, 10 and 12** in the handoff (`docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md` on
  `claude/ride-everything`), with the 2026-12-02 notes under rules 5 and 9.
- **The advisor's answer:** `advisor-drag.md` §2 and its readers (`advisor/hull_groups.py`, `advisor/savitsky.py`,
  `advisor/hull_trace.py`) on `claude/after-turn`; §1 for the deck and the legs.
- **Earlier studies:**
  - `docs/research/compress-drag-2026-11-10/README.md` (the trim, the what-ifs, `savitsky.py.txt`);
  - `docs/research/board-in-water/README.md` and `ruling-27.md`, and the flat-water lab `lab.ts` and its probes;
  - 3.8i's README on `claude/long-exit` (E-trim);
  - 3.8j's README in `docs/research/stability/dry-legs/`.
- **The code:**
  - `hullForces.ts`: `PRESSURE_COEFFICIENT`, `planingScales` (the 2/3 centre), `patchForce`, the buoyancy, the deck's
    faces.
  - `BoardBody`: `advance`'s right-hand side, the roll ledger (`roll`, step 3.3h), the yaw ledger, the foils
    (`finForce`), the buoyancy point, and the board's shape (`boardShape.ts`: length, rocker, fins).
  - `bankLedger.ts` (step 3.3l): the pattern for an exact attribution through the board's linear solve.
  - `AttachedRider`:
    - the trim (`TRIM_FREEDOM`, `TRIM_PRESSURE`, `TRIM_SHIFT`);
    - the feet's places and loads, and `coupleStanding`;
    - the pitch ankle (`standingBody`: `HIP_PITCH_*`, `PITCH_DAMPING_TIME`);
    - `waterForces`.

## The coordinator's decisions (under rule 8)

### Q1, the start

- **The branch:** `claude/pitch-ledger` from `claude/dry-legs` `09213553`. That is 3.8j as reviewed: the braced baseline
  and `?deckHollow=dry`. The worktree is `.claude/worktrees/pitch-ledger` (its `node_modules` links to the main
  checkout's).
- **The address:** his address with the braced legs,
  `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`.

### Q2, the instrument: a pitch ledger

- **The roll ledger's sibling, about the board's own pitch axis** (its lateral axis). It is a measurement tool, not part
  of the sim.
  - It is filled only while on, so the default game pays one branch per substep.
  - With it on, the rider is byte-identical to off. Prove it with a unit test, as `bankLedger.test.ts` does.
- **Two views, per substep, logged per frame:**
  1. **The moments** about the board's centre of mass, N·m, by source:
     - each foot's normal force and shear, with its point along the board;
     - the pitch ankle's torque;
     - the hull's patches (buoyancy, pressure, suction, friction), each with its centre along the board;
     - the fins and the rails, the froth, the explicit added mass;
     - every other entry of `advance`'s right-hand side;
     - and their sum.
  2. **The attribution:** the board's pitch acceleration by source, exact through the linear solve as the roll and bank
     ledgers do. The parts sum to the solve's own answer; that sum is the closure.
- **The centres, per frame:**
  - the feet's centre of pressure along the board, from the tail;
  - the body's centre of mass projected along the board;
  - the stance middle;
  - the hull's pressure centre and the buoyancy's centre;
  - the wetted length and the wetted bottom area;
  - the board's pitch to the local surface and its attack to the flow (the advisor's datum: the attack from the board's
    own axis, with the chord 2.9° steeper);
  - the tail's draft.
- **Register before any row:** the instrument's sign conventions and datums, and your predictions (which term sets the
  level, and by how much).

### Q3, the benches

- **A flat-water glide,** the cleanest comparison with Savitsky and D'Ambrosio 2020's CFD.
  - The board and rider on flat water, held at 4, 5, 6, 8 and 10 m/s by a force at the board's centre of mass along the
    track. Like a slope's gravity, it makes no moment.
  - In Compress, Crouch and tall, with no stick and no trim input.
  - Report per speed and stance: the steady trim, the load point, the hull's centre and the wetted length.
  - Use an existing lab (`docs/research/board-in-water/lab.ts`, or the 2026-11-10 face-hold lab) or build one in the
    probe. If neither works within about an hour, say so and skip this bench.
- **Canyon Big:** the 1 s turn (3.8h's `b1` drive) and the 2 s turn (`bl`'s drive), organic seeds 1–3, his address with
  the braced legs, and the same with `&deckHollow=dry`.
  - Phases: straight before the steer, the turn, the half second after the release, and below 4 m/s.
- **Medium his way, held to 8 s** (3.8j's `m8` drive), where the board slows at the end of a ride.
- **Compare each** with Savitsky at the measured load point and speed (the advisor's `savitsky.py`) and with D'Ambrosio
  2020's equilibria (`advisor-drag.md` §2).

### Q4, diagnostic what-ifs (at most two)

- **Only on the terms the ledger names.** Each is a probe-only knob: identity by default, read by no address, never
  served.
- **Register each before its rows:** its mechanism, the predicted change in trim and speed, and the reading rule.
- **Candidates** (the advisor's):
  - the hull's pressure centre at TN 4187's 0.75 of the wetted length;
  - the spray root's wetted length;
  - the deep stance's load held at the stance middle (`TRIM_FREEDOM` 0).
- **Report for each:** the trim; the speed kept (vS at REL + 0.5 and REL + 1.5, and on the straight ride); the turn (H by
  tS 2.5 on the 1 s turn and by 3.0 on the 2 s turn); the falls by stance.
- **Measure only.** No rule 9 verdict, no full report.

### Q5, what to report

- **The README sections:**
  - the question;
  - the instrument and the registration;
  - the closure;
  - each bench's numbers;
  - which term makes the nose-up running, and whether it is physical (judged against the advisor's reference values
    when I forward them);
  - the what-ifs;
  - the controls;
  - prior attempts and what is new;
  - "For Vicente", in plain, short sentences;
  - predictions against results;
  - the edits How the Surfer Moves needs, including the sentence "the hull's own balance, not his weight";
  - what is his to decide;
  - what is not done;
  - where everything is.
- **Every physical result** carries its input, sample, time and reference frame.

### Q6, the controls

- The ledger on and off: the rider byte-identical (a unit test), and the Canyon byte check at the reference.
- The closure: the ledger's attribution sums to the solve's pitch acceleration within float rounding.
- The probe's braced rows equal 3.8h's `bl` and `b1` and 3.8j's `m8` row for row, on the fields they share.
- `tsc -b` is clean. The gain lock and the touched suites pass, run by path.
- If a what-if needs a knob in `src`, the switch-off quick report gives 26 of 26 against the braced baseline.

## The advisor beside you

- The water-physics advisor runs at the same time, read-only, on the reference values:
  - where a real surfer's load acts along the board;
  - a real shortboard's running trim;
  - a rockered hull's pressure centre and wetted length.
- I will forward its answer. It does not block your rows.

## Logistics

- **Processes:** at most 8 game processes machine-wide (his limit).
  - 3.8k's queue (pgid 36156) runs until about 20:45 UTC and fills up to 8.
  - Start your first probe process only after 3.8k's queue log (`<new scratch>/38k/queue-main.log`) shows
    `start report off`, its last job. Then start one only while fewer than 8 run machine-wide. Count node processes
    with `--max-old-space-size`, as 3.8k's `tools/queue.py` does.
  - Until then, read, build and test. Unit tests run by path are fine.
- **Usage:** the 5-hour window was at 9 % at 19:03 UTC and resets at 20:30 UTC; the weekly window was at 45 %. If a call
  fails on a usage limit, commit and push what you have, and stop with a note.
- **Work only in `.claude/worktrees/pitch-ledger`.** Never write in the main checkout or any other worktree.
- **Background work:** use the harness's tracked background commands, not `nohup`.
- **Raw rows** go in `<new scratch>/38l/`, where `<new scratch>` is
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad`.
  The advisor writes in `38l/advisor/`; leave that folder to it.
- **Commits:**
  - Each ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/pitch-ledger"` and verify with `git ls-remote`.
  - Open no PR.
  - Stage only your own paths. Never `git add -A`, never commit `node_modules`, never a bare `git stash`.
  - Commit and push work in progress at each milestone.
- **Tests:** run vitest by file path. Run benchmarks as bundled Node.
- **Effort: high.** It is a diagnosis with open causes (`CLAUDE.md`).
- **Times:** check `date -u` before writing any time.
