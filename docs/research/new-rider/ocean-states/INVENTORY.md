# Being in the ocean: every state the game has for the rider and the board when not riding

*Read-only audit for round 3.9k's part 4, surfer track. Claude (Opus 5.5), audit agent, written from 15:20 UTC on 2026-12-09.
Code read at `claude/one-physics` `68d9ab0c`, in a detached worktree at `<S>/wt/ocean-states-ro`. Main is `origin/main` `ef78cb8f`.
No game process ran, nothing was built, and no `src` line was changed.*

[M] means read from code or committed rows. [I] means inferred. T is today's water and K is `&flowW=kinematic`. Both use his address.
Line numbers are `68d9ab0c`'s.

## 0. Premises checked first

1. **"Sitting" is not a physical state.**
   - The physics has only the prone rider, at rest or paddling. The sit is drawn on top of the prone physics.
   - It starts when the rider has been idle for 2 s: prone, no stroke, no duck, the hands at the rails and the board under 0.5 m/s
     (`stageBlend.ts:111–116`, `:374–386`). It is drawn in `HumanoidRig.ts:911`, `:1055`, `:1175` and `:1283`.
   - The drawn sitter's board is the prone body's board [I]. That board is +6.3° nose-up, with the nose 1.6 cm out and the tail
     26 cm under on still water (3.9k phase 1, §3). The drawing puts the sitter's hips at the prone body's centre of mass
     (`SIT.hipsOver`, `stagePoses.ts:530`), so the drawn sit inherits that trim.
2. **K already reaches every physical state below.**
   - One water sample serves the board, the lying rider, the swimmer and the ducking body. `flowW` lives inside that sample
     (`PhysicalSurfWater.ts:721–730`). The swimmer and the ducking body read it through `SurfWaterBodyField.ts:19–23`.
   - The coordinator's §11 answer had already said this for paddling. It holds for every ocean state as well.
   - So "one physics" leaves no water to switch in these states. What differs between them is each state's body model (§2).
3. **On flat water (`PlaneWater`), K is the same as T by construction.**
   - `flowW` is an option of `PhysicalSurfWater` only.
   - So part 4's "on both waters" gives information only on the Canyon. Flat rows on both waters are a control, not a comparison.
4. **Main ships without `flowW`.**
   - The switch, the prone probe and 3.9g–3.9k are not on main.
   - The ocean code is the same on main and `68d9ab0c` (`RideSession`, `BoardRecovery`, `duckingBody`, `Leash`, `Breath`), apart
     from option plumbing.
   - One exception: main's `DetachedSurfer` has the thrown lip's `struckMass` (the lip strike's engaged mass), which
     `68d9ab0c` lacks. It changes only a lip strike on the swimmer.
5. **Today's body in these states is the shared one.**
   - `rider=new` gates the standing body only (`AttachedRider.ts:3583`, `:3823`, `:4512`, `:5639`, `:6960`).
   - The prone body, the swimmer and the ducking body are the same for the old and the new rider. 3.9i's free check found the
     prone rows equal across scripts.

## 1. The states

The states run in sequence. The game starts lying in the lineup (1) and paddles (2), and a ride (not covered here) ends in a fall (4).
The fall leads into the swim (5), the hold and climb (6), or a rescue (9). The duck dive (7) starts from (1) or (2), and the free
board (8) runs beside (5)–(6).

### State 1. Lying still in the lineup (drawn as the sit after 2 s)

- **Starts:** at a placement (`RideSession.place` `:499`, prone). That happens:
  - at the session's start (`SurfZoneRunner.seat` `:588`);
  - on R, the retry (`:791` → `launchRide` `:919`, a **teleport** to `rideLineup`, nose to the beach, the board given the
    surface water's velocity);
  - at a rescue (state 9);
  - at the end of a climb back on (state 6);
  - at a lesson's `place`.
- **Ends:** on a stroke (state 2), the duck input over 0.3 (state 7), a pop-up, or broken water knocking the rider off (state 4).
- **What moves it: physics.**
  - The board: the hull law with per-patch buoyancy, pressure and radiation (`BoardBody.step` `:961`, 4 substeps lying).
    `plateAllowed` is false here (`RideSession.ts:582`).
  - The body: the rigid prone rider. It has seven sphere parts on the deck, at 950 kg/m³ and 1025 kg/m³ water. The sphere below
    the deck counts as board (`AttachedRider.waterForces` `:6067–6116`). The drag along the body is sheltered (×0.1).
  - The contact: friction 0.7, grip 0.6 body weights.
  - The prone balance: an across-board hip shift only (`PRONE_SHIFT`).
- **K:** reaches it through the board's and the body's samples.
  - At the lineup, outside the break, u·∇η and u·∇h are small, so the difference should be small [I]. No row measures it.
  - One physics would change only the lying body (3.9k phases 1–3), not the water.
- **Found before:**
  - On still water: +6.35° nose-up, the nose +1.6 cm out, the tail −26.2 cm (3.9i `MODE=flat`, reproduced by 3.9k's statics).
  - The coaching is level with 2–3 cm of nose out. 3.9k phase 1 found that no lying place reaches it on a 25.75 L board with
    73 kg: the level board falls 378 N short. That is volume, not place.
  - 3.9m is now sizing 30–32 L with a probe-only volume knob.
  - The lineup on the swell (Canyon, idle) has never been measured on either water.

### State 2. Paddling: cruising, sprinting, through whitewater "on top"

- **Starts:** the paddle held while prone (`RideSession.step` `:556–572`). The sprint is a double press, held, while the reserve
  lasts (`PaddleReserve`).
- **Ends:** on letting go (state 1), a pop-up (the ride), a duck (state 7), or a fall (state 4).
- **What moves it: physics.**
  - The same board and body as state 1.
  - The hands' forces act at the hands' points along a fixed stroke path (`handLocal` `:4165–4189`). The cap is 0.4 body weights
    cruising and 0.8 sprinting.
  - The stroke's path and cadence are prescribed. The force is from the water.
- **K:** reaches it. This is 3.9k parts 1–3's subject.
- **Found before:**
  - Flat water: +11° pitch, the nose 15–19 cm out; 5.6 km/h cruising and 7.5 km/h sprinting (3.9i).
  - The catch: 18 stands on T against 2 on K (3.9g, 3.9i). 3.9k's K0 found 3 of 42 on Big `vb`.
  - Whitewater on top: 20 % keep the board at the Canyon, 15.5 m set back (duck-two-body, on the old rider and the old address).
  - This state is not part 4's (it belongs to parts 1–3). It is listed because the whitewater-on-top row is part 4's control.

### State 3. The ride's end into the water: the separation

- **Starts:** `AttachedRider.release` (`:4016`). It is set off by:
  - a balance fall;
  - lost grip;
  - the reef (`REEF_STRIKE_WINDOW` 0.6 s);
  - a lip strike;
  - losing the duck grip (`RideSession.ts:659`);
  - the duck's 6 s timeout (`:671`).
- **Ends:** the same step. `surfer.start(rider.handoffState(...))` (`:595`) gives the seven-part body its parts, centre of mass,
  velocity and spin from the rider: a continuous hand-over.
- **What moves it: physics,** with one scripted piece. The swimmer's link lengths ease from the rider's posture to the fall body's
  over `SHAPE_TIME` 0.25 s, a quintic tween of constraint lengths that conserves momentum (`DetachedSurfer.ts:254`, `:477–484`).
- **K:** reaches it.
- **Found before:** P4 and the wipeout spec kept the momentum across the hand-over (`RideSession.started`). The drawn fall is
  `fallStages.ts`, which is drawing only.

### State 4. In the water after a fall: floating, tumbling, held under

- **Starts:** at the separation (state 3).
- **Ends:** at a grab (state 6), a rescue (state 9), or R.
- **What moves it: physics,** with a controlled heading.
  - **The body:** `DetachedSurfer.step` (`:642–739`). It is seven spheres with distance links and joint-angle limits. Each part
    has:
    - buoyancy at 1000 kg/m³ times (1 − void fraction), for its submerged share;
    - quadratic drag, Cd 0.9 on the sphere's area, against the local flow plus the eddies (`SurfWaterBodyField`, the wipeout
      spec's Part B);
    - gravity;
    - a bed floor, and reef Coulomb friction.
  - **The heading** is a scalar the stick turns (`:728`). It is gated by `controlGain`: none while tumbling (relative speed over
    4 m/s, spin over 8 rad/s, or breaking over 0.7), restored when calm.
  - **The breath** drains under water (`Breath`, rest 65 s, effort-shortened).
  - **The board knocks** come through `resolveBoardContact` (swept box, restitution 0.05, friction 0.4). The lip strikes through
    `strikeBy`.
  - **The bounds:** `holdInside` (`RideSession.ts:708`) adds a velocity change to every node past the rider's bounds. That is a
    scripted pull, not a force from the world.
- **K:** reaches it through `SurfWaterBodyField`. The whitewater inside is where u·∇η and u·∇h are largest, so this is where K
  should differ most [I]. No row has measured it.
- **One physics would change:** the swimmer uses 1000 kg/m³ water against the lying body's 1025, which is 2.4 % less buoyancy
  (3.9k phase 1, §2). It uses plain spheres with no shelter or deck cut, against the lying body's water law. The same person
  meets the same water through two laws.
- **Found before:** the swim-back study (2026-10-29) found the swimmer did swim, at 0.92–0.95 m/s on flat water and 0.80 at the
  Canyon's inside. Hold-downs were unchanged.

### State 5. Swimming back and reeling the leash in

- **Starts:** in state 4, with input: the paddle is the stroke and the stick steers; the pop-up held is the reel.
- **Ends:** at a grab (`tryGrab`, `RideSession.ts:618`; `BoardRecovery.inReach`: the chest within 1.0 m of the board, closing at
  1.5 m/s or less, `controlGain` ≥ 0.5).
- **What moves it: physics.**
  - **The stroke:** 75 N per arm and 30 N per leg, times the part's wet share and `controlGain`.
    - Along the surface at atan 0.3.
    - Up at 60° when "held" under: the torso under, the head under by more than 2 radii, or under for longer than a crawl cycle.
    - Down at 45° when diving (`DetachedSurfer.ts:733–748`).
  - **The leash** (`Leash.ts:79`): an elastic cord with equal and opposite impulses at the ankle and the tail plug. It is 1.83 m,
    soft to 250 N, then 4000 N/m, and snaps at 1200 N.
  - **The reel** shortens the cord through the hand nearer the plug at 0.6 m/s, pulling at most 290 N (`RideSession.ts:609–615`).
  - `?swim=old` reels to the ankle instead.
- **K:** reaches it.
- **Found before** (swim-back, old rider, old address, T only, from the fall to lying on the board):
  - Big Canyon 3.4–8.3 s; Medium 1.8–2.8 s.
  - Twelve flat falls with the reel held: 2.1–5.5 s.
  - **His words** (2026-10-29): "The user should swim and go back to the board; right now after falling he just struggles without
    moving." No record that he rode the fix was found in the consult log [M, searched].

### State 6. Holding the board, turning it, and the climb back on

- **Starts:** at the grab (state 5), or at the duck's 6 s timeout (`RideSession.ts:669–672`, a grab attempt).
- **Ends:**
  - **Climb-ready:** the deck up within about 32° (`CLIMB_UP`), the board turning slower than 1.5 rad/s, the chest in reach.
    This leads to `climbOn(true)` (`:734`), which calls `AttachedRider.climbFrom` (`:3644`).
  - **Released:** the chest more than 2 m from its target.
  - **Re-fall:** the climb's contact fails.
- **What moves it: mixed.**
  - **The hold is physics.** The hands turn the board through a servo couple capped at 40 N·m, with its reaction on the arms
    (`BoardRecovery.align/turn` `:186–270`). The chest is held to 0.35 m from the board by a capped spring-damper (`hold`
    `:278`). It works through impulses; no position is assigned.
  - **The join is an inelastic momentum join.** Linear momentum is kept and the pair takes the swimmer's spin
    (`RideSession.ts:734–756`).
  - **The climb is scripted posture.** The rider's parts follow a minimum-jerk path in the board's frame over `CLIMB_TIME`
    1.2 s: across low over the first 55 %, rising from 15 % (`AttachedRider.ts:2251–2260`, `:7362–7414`).
  - The contact still carries it and can fail, and during the climb the parts beside the rail are in the water (`:6089`).
  - This is the one scripted motion in the ocean chain that moves the body relative to the board.
- **K:** reaches the board and the climbing body's water.
- **Found before:**
  - Rising first capsized the board, so the climb comes across low first.
  - The hand-back's stop is the drawn climb's largest spike (3.4 m/s at a joint).
  - Lying back on after a dive from paddling takes 4–6 s (duck-two-body, open items 3–4).
  - The plate law is withheld from falls, holds and climbs because it changed the climb. That is open item 5, the owner's call.

### State 7. The duck dive (two bodies, the default)

- **Starts:** lying, not climbing, with the duck input over 0.3 (`RideSession.ts:575–576` → `beginDucking` `:630`).
  - The rigid rider is set aside but still counts as attached.
  - The swimmer's body starts from the rider's parts.
  - The board gets `plateAllowed`, and with no rider on it, the submerged plate law.
- **Ends** (`stepDucking` `:648–675`) in one of three ways:
  - **Grip lost:** pulled past one body weight for 0.2 s. That is a fall (state 4).
  - **Hand-back:** let go, with the deck within 0.45 m of the surface, within 35° of level, turning slower than 1.5 rad/s, and the
    chest over it (`backOver` `:685`). This leads to the climb (state 6's scripted 1.2 s path).
  - **Timeout:** not back within 6 s (`DUCK_SURFACE_WAIT`). That is a release plus a grab (state 6).
- **What moves it: physics with prescribed muscle timing.**
  - **The board:** the hull law plus, from 15–50 cm under, the submerged plate: cross-flow drag (C_D90 1.18), two-sided added
    mass and radiation fading as e^(−2kd) (`hullForces.ts` `SUBMERGED`).
  - **The body:** the swimmer's seven spheres (state 4's law).
  - **Between them** (`DuckingBody.step`, `duckingBody.ts:126`):
    - rope grips at the rails;
    - a 250 N arm press at the grips;
    - a 150 N knee on the tail;
    - a balance shift of at most 200 N.
    These are internal forces applied as impulses after the board's step. Their timing follows minimum-jerk envelopes: the press
    over 0.35 s, the knee after 0.3 s over 0.25 s, the release over 1 s.
  - `?duckBody=old` keeps the rigid rider's posture and no plate.
- **K:** reaches both bodies.
- **Found before** (duck-two-body, 2026-10-31, old rider and address, T only):
  - **Flat water:** the deck 0.61–0.78 m deep, the nose 0.92–1.29 m; pitch +9° → −4.5° at 0.3 s; the roll up to 45°; lain on
    again 2.8–3.2 s after letting go (from rest) or more than 4 s (from paddling).
  - **The Canyon:** timed dives keep the board 100 % (on top 20 %), set back 4.6 m against 15.5 m, at 0.93 m deep.
  - **Open:**
    - the 50 L board dives nearly as deep (0.58 m against 0.61 m), because the hold-down is drag on post-step jolts, not the press;
    - the board rattles in roll at 10–20 Hz, with a 17.6 rad/s kick;
    - the late dive under the analytic bore.
  - **His words** (duck-dive-l3): "press down the wave, the mechanics of going below a wave".
  - No later ride of it by him was found in the consult log [M, searched].
  - 3.9m's bigger board makes open item 1 live again [I].

### State 8. The board with nobody on it

- **Starts:** in every fall (states 4–6) and during the duck (state 7, plate allowed). On the leash it is tethered. Past 1200 N the
  leash snaps and the board is free.
- **Ends:** at the climb on (`board.attach`), or at a placement.
- **What moves it: physics.**
  - The hull law with buoyancy, radiation and added mass.
  - The plate only while ducking. A free or held board keeps the planing law (`RideSession.ts:582`).
  - The leash's impulses, the swimmer's contact, the hands' couples (state 6), and the lip.
  - `railWet` stays off riderless (`BoardBody.railWetRiderless` false). `deckHollow=dry` applies by option.
- **K:** reaches it.
- **Found before:**
  - The swim-back trace showed the held board spinning at 2–8 rad/s before the fix.
  - 3.6c's M1 "bare boards" (`speed-probe` organic, `BARE`) stepped riderless copies of ridden boards. That is not supported with
    variants since 3.8j (`speed-probe.ts:1347–1350`).
  - `SurfZoneRunner`'s `{ board: true }` riderless runner is used only by tests (`SurfZoneRunner.test.ts:273–311`).
  - A riderless board at rest has not been measured for trim, roll decay or drift on either water.

### State 9. The rescue and the teleports

- **Starts:**
  - **The breath empty** (`SurfZoneRunner.ts:823`, "Held down too long", `RideHud.heldDownNotice`).
  - **Leaving the domain**, or a non-finite board.
  - **R, the retry.**
  - **A lesson's placement.**
- **Ends:** the same step, at `launchRide` → `session.reset` → `place`, prone at the lineup.
- **What moves it: scripted.** It is a teleport. The board is given the surface flow's velocity, and the leash, the breath and the
  reserve are reset.
- **K:** not applicable. The placement samples the same water.
- **Found before:** the rescue count is in the HUD. No study measured how often it happens.

### Drawn-only layers (no physics)

- The sit (state 1).
- The swim's crawl.
- The fall stages (`fallStages.ts`).
- The duck's drawing (`DIVE_DRAWN`, `?duckDrawn=old`).
- The climb's drawing.
- The leash cord (`LeashCord.ts`).

All of these draw from the physics' points and add no force.

## 2. Physical or scripted, and what one physics would touch

| state | board | body | scripted pieces | K reaches it | one-physics gap (no change proposed) |
| --- | --- | --- | --- | --- | --- |
| 1 lying still | hull law | rigid prone rider, deck-cut spheres, 1025 kg/m³ | sit drawn only | yes | volume, not water (3.9k ph. 1) |
| 2 paddling | hull law | rigid prone rider plus hand forces | stroke path and cadence | yes | parts 1–3 |
| 3 separation | — | hand-over | 0.25 s link-length tween | yes | — |
| 4 in the water | hull law, leash | 7-sphere swimmer, 1000 kg/m³, Cd 0.9 | the heading is a gated scalar; bounds push | yes | swimmer's water ≠ lying body's water law |
| 5 swim and reel | hull law, leash | swimmer plus stroke thrust | thrust direction rule | yes | as 4 |
| 6 hold and climb | hull law (plate withheld) | swimmer, then rigid rider | climb path 1.2 s (posture); hand servo | yes | plate withheld (open 5); scripted climb |
| 7 duck dive | hull law plus submerged plate | swimmer plus grips, press, knee, balance | minimum-jerk timing envelopes | yes | impulses after the board's step (open 1–2) |
| 8 riderless board | hull law (plate only ducking) | — | — | yes | plate law only while ducking |
| 9 rescue and retry | teleport | teleport | all | n/a | — |

## 3. The measurement plan for 3.9k part 4 (today's body, both waters, no change)

### Principles

- **Measurement only.** The lines below describe; none passes or fails.
- **Flat water is a control.** It is T = K by construction (§0.3), so the T/K comparison is made on the Canyon (Big `vb`,
  seeds 1–3), where the sea is the same on both waters because the probes' bodies are ghosts (`addReaction` no-op), so the
  waves can be matched.
- **The base is his address** with `&deckHollow=dry`, as 3.9i's jobs had. K adds `&flowW=kinematic`. The rider options come from
  `surfZoneConfigFor`, using `speed-probe`'s `RIDER_KEYS` pattern.

### Harnesses

| harness | exists | smallest probe-only addition |
| --- | --- | --- |
| `docs/research/stability/speed-read/speed-probe.ts` `MODE=flat` (`:1216`) | yes: his rider, `PlaneWater`, lie, cruise and sprint, `proneRow` | **H1:** a `FLAT_SEQ` env with these segments: `bare` (a riderless `BoardBody` at rest, then released from a 15° roll and a 10° pitch); `duck:1.5\|3@rest\|cruise`; `fall:prone-fling4\|standing5` followed by scripts `idle,swim,reel,both,away` for 20 s. Rows every frame for the duck, every 6th otherwise. About 60 lines, read only |
| `speed-probe.ts` `MODE=organic` | yes: Big `vb`, his address, variants T/K in one process, ghost water | **H2:** a `TAIL=reel+swim:20` env. A rider that falls (a ride's fall, or a prone knock-off) is not `done`: it is stepped 20 s more with the swim-back script, emitting `sw` rows. About 40 lines |
| `scripts/duck-dive-report.ts` | yes: on top, early, on time, late and inside; setback, kept, depth | **H3:** build the runner's config through `surfZoneConfigFor` with `location.search` set to his address (Canyon b, Big), pass `RIDER_KEYS` to `RideSession`, and add one idle-at-lineup variant (20 s with no input before the paddle). It also logs the time from a knock-off to lying on the board. About 30 lines. It writes to `--out` in the scratch folder, never to `docs/` |
| `docs/research/swim-back-2026-10-29/swim-probe.ts`, `duck-two-body/duck-probe.ts` | yes, old rider only; swim's Canyon mode needs a saved sea | none. Used as **controls only**, unchanged |

### What to measure (D lines, descriptive)

- **D1, the swim back** (state 4–6).
  - Per fall: time from the separation to the grab, to climb-ready, and to lying (`!climbingOn`).
  - The chest–board distance at the separation.
  - The swimmer's speed through the water (`away`).
  - The peak leash tension, the minimum breath, the climb's re-falls and the rescues.
  - Rows:
    - flat (H1): 2 falls × 5 scripts;
    - Canyon (H2): every fall on Big `vb` s1–3, T and K;
    - Canyon knock-offs (H3), timed from the knock-off to lying.
  - Reported as the median and range per fall type and water. Falls are matched by wave and script where both waters fall.
- **D2, the duck dive** (state 7).
  - The deepest deck (mid), nose and tail.
  - The pitch at 0.3 s.
  - The roll, at its most and in roll-rate sign flips per second.
  - The time from letting go to the hand-back, and which of the three ends it took.
  - Whether the board is kept; the breath.
  - Rows:
    - flat (H1): 1.5 and 3 s presses from rest and from cruise;
    - Canyon (H3): on top, early, on time, late, and on time 15 m inside;
    - setback at 4 s and depth, T and K.
- **D3, how the board comes back up** (state 7 → 6/1).
  - After letting go: the deck's depth and pitch against time until the hand-back.
  - The board's net vertical water force.
  - The join's relative speed at the hand-back.
- **D4, the board with nobody on it** (state 8).
  - **Flat (H1 `bare`):**
    - the rest trim: pitch, nose and tail heights;
    - the roll and pitch decay after release (period and damping ratio from the peaks);
    - the heave natural period.
  - **Canyon (H2):** the free board on the leash, from the fall to the grab:
    - the board's vertical velocity against the surface's rise under it;
    - the drift against the surface flow;
    - its spin.

    This is where T and K should part [I].
- **D5, lying idle on the swell** (state 1, H3's idle variant).
  - Pitch, nose clearance, tail depth and drift over 20 s at the lineup, T against K.
  - This is the drawn sit's board.

### Controls

- **C1:** H1 with `FLAT_SEQ` unset reproduces 3.9i's flat rows (`lie`/`cruise`/`sprint`), row for row, the wall-time fields aside.
- **C2:** every H1 row on T equals the K row (PlaneWater). Any difference means `flowW` leaks where it should not.
- **C3:** H2 with `TAIL` unset reproduces 3.9k K0's organic rows for Big `vb` s1–3, before each fall.
- **C4:** H3 run on its old hand-built config with `RideSession()` defaults reproduces `duck-two-body/canyon/final-seed2.json`
  (one seed). This shows today's code has not moved the dive.
- **C5:** `duck-probe.ts` (old rider) unchanged reproduces `duck-probe-output.txt`'s table, as an anchor for D2's flat rows under
  today's body.

### Processes and run time (at most 4 game processes; part 4 runs after 3.9m frees its 4)

| batch | jobs | processes | wall time [I] |
| --- | --- | --- | --- |
| A: flat | H1 T and K, plus C1 and C5 | 4 | about 10 min (at most 60 s of sea each, on still water) |
| B: Canyon falls | H2 Big `vb`, s1–3, one process each carrying T and K as variants, plus C3 | 4 | about 40–60 min |
| C: Canyon duck and idle | H3, 2 waters × s1–3 = 6 jobs, at 4 then 2, plus C4 | 4 | about 2 × 35–50 min |
| **Total** | 3 harness additions (about 130 probe-only lines), 16 jobs | ≤ 4 at once | **about 2.5–3 h**, plus the build (rolldown, not a game process) |

The wall times are estimated from the duck-dive report's 2009 s for 360 s of sea (about 5.6 s of wall time per second of sea, on
CPU) and 3.9i's organic jobs. They are not measured on this machine today.

### Left out on purpose

- The paddling and the catch (parts 1–3).
- Any change to the swimmer's water density, the plate's reach or the climb's script. Those are §2's gaps, for his decision after
  the rows.

## Coordinator's check (Claude, Opus 5.5, 2026-12-09 at about 15:24 UTC)

The audit above is the audit agent's text, unchanged. I commissioned it as read-only work beside round 3.9m, on Vicente's
word at about 15:09 UTC ("any work can be done at the same time as this, all but the wave work it is the heaviest").

**Checked against the source at `68d9ab0c` (and `origin/main` `ef78cb8f`):**
- **The sit is drawn only.** `src/scene/rig/stageBlend.ts` sits the drawing after `sitAfter` 2 s of idle (prone, no stroke,
  no duck, hands resting, the board under 0.5 m/s). No physics state changes.
- **The right water lives only in the Canyon's water sample.** `PhysicalSurfWater.ts:721` adds u·∇η and u·∇h to the
  upward flow when `flowW` is `kinematic`. `PlaneWater` has a fixed `flow` option and no `flowW`, so flat-water rows are
  the same on both waters.
- **The swimmer reads the same sample as the board.** `SurfWaterBodyField` answers its water through the one `SurfWater`
  seam.
- **The two bodies use different densities.** The swimmer uses `WATER_DENSITY` 1000 kg/m³ (`DetachedSurfer.ts:138`). The
  lying body uses `SEAWATER_DENSITY` 1025 (`PhysicalSurfWater.ts:11`).
- **The plate law is for the duck only.** `RideSession.ts:582` sets `board.plateAllowed = this.ducking`. Its comment
  keeps falls, holds and climbs on the law they were calibrated on. The duck-two-body README's open item 5 leaves that
  to the owner.
- **The climb is a scripted posture path.** `CLIMB_TIME` is 1.2 s (`AttachedRider.ts:2256`).
- **The duck's grip, press and knee** are impulses applied after the board and the body have each stepped
  (`duckingBody.ts`, `step`'s own comment).
- **What main lacks.** `origin/main` has no `flowW`. Its `DetachedSurfer` has the thrown lip's `struckMass`, which
  `68d9ab0c` lacks.

**Not checked:** the line numbers I did not open, and the plan's run-time estimate. The estimate is inferred, as the audit
says. The plan is part 4's starting point. It is not yet registered, and its harness additions are not yet reviewed.
