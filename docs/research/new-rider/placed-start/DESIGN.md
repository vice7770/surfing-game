# A placed standing start on the right water: design (read-only)

*Surfer track of Breakline, beside round 3.9m. Read-only design agent (Opus 5.5, effort high), written 2026-12-09 from
15:28 UTC. No game process, build, test, `src` edit, commit or push. Code was read through `git show`, `git grep` and a
detached worktree at `<S>/wt/placed-start-ro` (`d8013089`). The saved rows were read with `python3 -I` using the readers in
`<S>/placed-start/tools/`, and their outputs are in `<S>/placed-start/out/`.*

Tags: **[C]** read in the code, **[M]** measured on saved rows, **[I]** inferred.

## 0. Premises: what holds and what to correct (read first)

1. **C2b's placement is where 3.9l said it is** [C].
   - It is at `turn-round/bot-probe.ts:532,538` (`285206e0`), and at `hip-lead/bot-probe.ts:536,542` (`d8013089`).
   - **Correction to 3.9l's framing.** The placement is one call to the game's own API: `RideSession.place({…, phase:
     'standing', followSurface: true})` (`RideSession.ts:502–534` at `d8013089`). Only C2b's choice of spot (2 m ahead of the
     curl at the arm's first curl onset, ψ 50°) needs W1's onset and face code.
   - A start at the benches' own stand spot needs none of W1's code. So "not small" holds for porting C2b's spot, not for
     a placed start as such.
2. **K is on both revisions, not only on `claude/one-physics`** [C]. `flowW` has been on the line since 3.9g (`c13296a7`).
   - `git diff d8013089 68d9ab0c -- src` touches only the `hipLead` switch: 9 files, all of them `hipLead`.
   - A probe built on `d8013089` has K.
   - Line numbers differ between the two revisions. `AttachedRider.ts` at `68d9ab0c` (= `285206e0`) sits about 45–100
     lines earlier: for example `mount` is at 3822 on `d8013089` and 3777 on `68d9ab0c`. `RideSession.place` is at 502
     against 499, and `PhysicalSurfWater.ts:721` is the same on both. Lines below are `d8013089`'s unless marked.
3. **T and K share one sea** [C]. That is the fact this design rests on.
   - `flowW` is read only in `PhysicalSurfWater.forSimulation` (`PhysicalSurfWater.ts:550,574`). It changes only the
     upward flow (`flowY`) the bodies feel (`:721–731`).
   - The solver, the surface, the horizontal flow and the breaking are the same.
   - In the bench probe the riders never push the water (`addReaction` is a no-op, `hip-probe.ts:952–955`). So a T rider
     and a K rider on the same wave meet the same sea, step for step.
4. **The natural K stands cannot check a turn** [M]. This qualifies the brief's "spot-check it against the few natural
   K stands".
   - All three of K0's stands are on `none:straight`: s2 w11, s2 w12 and s3 w10, at 12.0–14.7 km/h.
   - All three fall by balance 0.87, 0.75 and 0.70 s after the stand, **before the stick at tS 1.0**
     (`39k/runs/b1/K/big_s{2,3}.jsonl` summaries).
   - 3.9m's natural K stands are on a 30–32 L board, so they are not this rider's board. They fall on the same waves
     (s2 w12 and s3 w10 in every 3.9m arm; `39m/out/k0-*.out`).
   - T's own slow stands fall the same way: 3.3–4.1 m/s, falling at 0.82–1.8 s and labelled 'wave'
     (`39j/runs/b1/A0/rides.jsonl`: s1 w8, s1 w13, s2 w9).
   - So the natural K stands can check only the stand and its first 0.7 s, never M, H or the turn.

## 1. The code read

### 1.1 How a bench ride starts

The bench probe is 3.9l's `docs/research/stability/hip-lead/hip-probe.ts` (`d8013089`), loaded after W1b's tap by
`hip-lead/turn-ride.ts`. With `hipLead` off its rows equal 3.9j's `exit-probe.ts` rows: 3.9l's K1 control, 73225 of 73225
rows. Its organic drive is `scripts/stability-ride.ts`'s (`:263–387`), with variants added.

| step | where (`hip-probe.ts`, `d8013089`) | what |
|---|---|---|
| sea | `:913–914`, `:950` | `surfZoneConfigFor(settings, SEED, true)` plus `compute: 'cpu'`; `new SurfZoneSimulation(config)` |
| water | `:951–955` | one `PhysicalSurfWater.forSimulation(sim, undefined, 1)` wrapper, `addReaction` a no-op; every rider and every row reads it |
| variants | `:921–946` | `name=extra@turnFor,hold[,paceK]`. Each variant's config must equal the base's outside `RIDER_KEYS` (`:936–939`), so **`flowW` cannot differ per variant today**: K must come in through `EXTRA`, which is what K0 did |
| wave trigger | `:1081–1096` | a crest seen at `probeZ` places a trial |
| spawn | `:973–981` | per variant × script: `new RideSession(v.opts)` and `session.place({x: startX, z: startZ, heading 0, speed 0, phase: 'prone'}, water)` |
| paddle, sprint, cue | `:1006–1020` | the gauge (`WaveFrameGauge.update`); the cue is `playerCue(today, speedThroughWater ≥ CUE_LATER_SPEED)`; the sprint starts within 2 s of the crest |
| pop | `:1019–1028` | `popUp: pop` on the cue (the twin never pops) |
| step | `:1037` | `session.step(STEP, water, input)` |
| stand | `:1039–1047` | `standAt` = the first step after which `session.phase === 'standing'` |
| the scripts' clock | `:1022–1027`, `stanceInput` `:351–378` | `since = t − standAt`. Compress from `C_AT` = 0.2 s, the stick from `TURN_AT` = 1.0 s for `turnFor`; his way trims +1 from the stand until vW ≥ 4.4 |
| rows | `:1049–1066` | `f`, `o`, `w`, `b` and `r` each standing frame (`p` only with `PITCH=on`); `tw` for the twin; `summary` at the end (`:1108–1114`) |

### 1.2 Where the stand's state is set

| state | caught stand (today) | placed with `RideSession.place(…'standing')` |
|---|---|---|
| phase clock | `popUp` starts `push` (`PUSH_TIME` 0.72 s, `AttachedRider.ts:2265`, `:3674–3680`), then `landing` (0.48 s), then `standing` with **`SETTLE_TIME` 0.8 s** (`:2267`, `advancePhase` `:3746–3770`, `beginTransition` `:3719–3743`) | `rider.phase = 'standing'` directly (`RideSession.ts:525`); the duration stays 0, so **no settle** |
| the body's pose | a minimum-jerk blend from the landing's parts to the standing pose over 0.8 s, with `postureRate` carrying the centre of mass (`updatePosture` `:7463–7490`) | the full standing pose at once, `postureRate` 0 |
| balance and controller | while not `freeBody` (the landing), every substep: `standingBody.idle()`, `human.reset()`, `resetBalance()` (`:4558–4561`); `pairFresh` held true (`:7093`). The stand starts the balance fresh | `mount` (`:3822–3951`): the same resets (`human.reset`, `resetBalance` `:5862–5898`, `pairFresh`, `legFresh`) plus lean, swing, twist, leg and arms zeroed; `planing` and `banked` set when the board's speed is over 4 m/s (`:3878–3880`) |
| the leg and the felt vertical | `legFresh` at the landing (`:3733`), seeded in `prepareLeg` (`:6014–6022`); `pairFelt` seeded at the first free substep (`:7130–7143`) | the same seeds (`mount` `:3918`, `:3873`) |
| the board's pose and velocity | wherever the catch and the pop-up left it, with its rates: at the stand on T the pitch is −16.9° p50, vW 5.85 m/s, ff 0.79, aoc 2.9 m [M] | `board.place`: on the surface, along its slope, `velocity = flow + speed·heading` (level), `y` from `followSurface`, **angular rates 0** (`RideSession.ts:503–524`); the rider at the board's velocity (`mount` `:3890–3892`) |
| ψ, the place on the face | where the catch put it, mostly a straight-in line | whatever `x, z, heading` the caller gives |
| the flow window on K | K0: K's window opens 0.40 s later than T's, and the prone board climbs to ff 0.94 and loses the wave (`39k/out/timeline.out`) [M] | not applicable: the placed board starts already riding |

### 1.3 How C2b places its ghost rider

- **The spot** (`turn-round/bot-probe.ts:522–543`, `285206e0`). At the first curl onset of each crest peeling toward +x,
  with x between TIP+4 and TIP+12 (−108 to −100), the spot is the steepest front cell 2 m along the crest
  (`faceInColumn`). Its heading is the fall line there plus ψ 50° (`fallAt`).
- **The placement:** `speed: 5` on top of the flow, `phase: 'standing'`, `followSurface: true`. The water is `ghost`, a
  no-reaction wrapper of `forSimulation(sim)`.
- **The sea:** `surfZoneConfigFor(settings, SEED, false, {stage: 2, compute: 'cpu'})` and
  `new SurfZoneSimulation(config, 'spun-up')` (`:124`, `:137`). That differs from the bench's call (`…, SEED, true)`,
  default start), so **C2b's sea need not be the bench's sea** [C].
- **The drive** is the C1 controller (gain 2.5 toward ψ) until the share falls below 0.2, then the S-line.

### 1.4 What each probe writes

| probe | rows |
|---|---|
| bench (`hip-probe.ts`) | `control`, `built`, `stand`, `weights`; then `f`, `o`, `w`, `b`, `r` per standing frame (≈ 860–1060 frame rows a ride in 3.9j's b1/b2/rb1/hw files) [M]; `tw`, `summary`, `done`. The tap adds `<OUT>.tap.jsonl` (the share of the face, the break along the crest) |
| benchmark (`scripts/stability-ride.ts`) | `control`, `built`, `stand`, `weights`, `f`, `tw`, `summary`, `done`. The report's `measure` (`scripts/stability-report.ts:146–203`) reads `f`, `summary` and `tw` (the twin's vW at the stand + 0.7 s against 3.6 m/s sets the 'wave' cause) |
| C2b (`bot-probe.ts`) | one JSON: `onsets`, `holds`, `lines`, `bots[].samples` {t, ground, through, share, riding, psiNow, res, bud}, `heldSteer`, `slines[].samples` (adding st, ph) and `turns`. **None of the bench's `o`, `w`, `b`, `r` rows** |

## 2. The options

### (A) C2b's placement moved into the bench probe, behind a knob

- **What.** W1's onset and face code (`bot-probe.ts:159–227` and the onset loop `:455–545`, about 150 lines) goes into a
  copy of the bench probe. At each crest's first curl onset a standing rider is placed per variant × script at C2b's spot
  and driven by the bench's scripts from the placement (`standAt` = the placement).
- **Files:** a new copy of the probe, about 170–200 lines added; a wrapper; readers unchanged.
- **Byte-identical with the knob off:** every row, if the onset code runs only with the knob on.
- **Risks:**
  - It is not the bench's ride. The line is ψ 50° along the face near the curl at the arm's tip, not the lineup's
    straight-in catch, so H and M (relative to the heading at the stick) measure a different turn.
  - There is no settle and the board starts without rates (§1.2).
  - C2b's sea is built by a different call (§1.3).
  - On T it is expected to fail the faithfulness check by construction.
- **Timing:** `C_AT` and `TURN_AT` from the placement. Without the 0.8 s settle, the stick at 1.0 s meets a body that has
  had 1.0 s on a clean start instead of 0.2 s after the settle.
- **Rank: last.** It answers G4's line question (C2b already did), not the benches'.

### (B) A T stand placed again at the same spot on K

- **What.** In one process, a T "scout" variant catches as today. On the step its riders stand, for each K variant ×
  script a new `RideSession` is placed with `place({x, z, heading: the board's heading, speed: vW along it, phase:
  'standing', followSurface: true}, waterK)`. Its `standAt` is set to the scout's stand step, so `standSea` pairs with
  T's arm, and it is stepped on `waterK` from the next step.
- **Files:** the probe copy with about 50–70 lines: the K wrapper (as in (C)), the scout hook, a rider record that skips
  the prone logic, and `standAt` set by hand. The wrapper and readers are unchanged.
- **Byte-identical with the knob off:** every variant without the knob, as in (C).
- **Risks:**
  - The mount differences in §1.2: no 0.8 s settle, no landing, and the board's roll, pitch and yaw rates set to 0.
  - The rider moves at the board's velocity.
  - Planing and banking are set by the 4 m/s test, not by the ride.
  - The settle can be imitated only by reaching the private `beginTransition('standing', SETTLE_TIME)` with a landing
    pose, which copies more state.
  - Its faithfulness on T is an open, measurable question (§3.2).
- **Timing:** `standAt` is the scout's stand step, so `C_AT`, `TURN_AT` and the pairing by `standSea` carry over exactly.
- **Rank: second.** Use it only if (C)'s hand-over check fails.

### (C) Better: hand the caught ride over to K's water on the same sea (recommended)

- **What.** Nothing is placed.
  - A K variant's riders catch on T exactly as the T arm does: same sea, same inputs before the stand, so the same
    stands.
  - At a chosen moment of their own pop-up the same session goes on stepping and reading on a second water wrapper built
    with `flowW: 'kinematic'`.
  - The stand's whole state (pose, settle, balance, board rates, place on the face, speed) is the game's own caught state.
  - The physics after the hand-over is K's.
- **The precedent.** 3.9g's speed probe built a second water the same way
  (`speed-read/speed-probe.ts:1056–1058` at `d8013089`): `Object.create(sim)`, then `defineProperty(…, 'config',
  {value: {...sim.config, flowW: …}})`, then `forSimulation`.
  - K0's `w0y` column came from that second wrapper.
  - On K0's K rows the exact K − T upward flow at the board (`w[1] − w0y`) agrees with the estimate u·∇η within
    0.01–0.04 m/s [M] (`out/dwk-K0-K.out`). So the two wrappers read one sea as intended.
- **The knob.** It is probe-only and set per variant in its address, `&kFrom=start|pop|landing|stand`, with the water
  taken from the variant's own `&flowW=…`:
  - `landing` (the main arm): the first step that begins in `landing`, 0.48 s before the stand. The landing carries the
    body upright, and the balance is reset every substep (`:4558–4561`), so the capture test is not yet judging.
  - `stand`: the first step after the stand frame. This is a bracket that shows the step's effect on a judged rider.
  - `pop`: the step after the pop is pressed. This is a bracket that adds K's push (0.72 s) to the run.
  - `start`: K from the placement (the prone `place` uses `waterK`). This is native K, the control against K0.
  - With `&kFrom` and no `&flowW` the target is a second T wrapper: the identity control (`TT`).
- **Files and size:**
  - `docs/research/stability/<round>/k-probe.ts`: a copy of `hip-lead/hip-probe.ts` (`d8013089`) with about 45 changed
    lines:

    | change | lines |
    |---|---|
    | header | ~12 |
    | parse `kFrom` from the variant's extra and record it | ~6 |
    | allow `flowW` to differ from the base only when `kFrom` is set (`:936–939`) | ~2 |
    | one target wrapper per distinct `flowW` (`Object.create(sim)` + `defineProperty` + `forSimulation`), built only if a variant asks | ~10 |
    | a `kOn` latch at the top of `stepRider` from the phase before the step | ~8 |
    | `wr = kOn ? target : water` passed to `gauge.update`, the cue's `speedThroughWater`, `trimOf`, `session.step`, `frameRow`, `budgetRow` (through `hollowColumns` and `legWet`) and the `tw` row's `vThrough` | ~8 edits |
    | the prone `place` with the target for `start` | 1 |
    | `kFrom` and `kAt` (the hand-over's t) on the K variant's `control` and `summary` rows only | ~3 |
    | `printedSwitches` prints `kFrom` as built | ~2 |

  - `<round>/turn-ride.ts`: the tap and `k-probe` (9 lines).
  - `tools/label.sh`'s `extra_of` gains the K arms (+3 lines).
  - A small `tools/kcheck.py` reads the hand-over checks (≈100 lines). Row equality reuses `hip-lead/tools/same.py`.
  - **No `src` change.**
- **Byte-identical with the knob off** [C]:
  - A variant without `kFrom` is stepped and read on the base wrapper exactly as `hip-probe.ts` does it, and its
    `control` row gains no field.
  - The second wrapper is a separate instance. Its sampling state is its own: `sampleTime`, which `BoardBody` resets to 0
    after every step (`BoardBody.ts:986`, `:1210`), and a stencil cache that is inactive outside a scope
    (`PhysicalSurfWater.ts:274–320`).
  - So the T riders' samples cannot change. The controls C-T1 and C-T2 show it on the rows.
  - The game is untouched.
- **Timing.**
  - The landing and the settle are clocked (0.48 s and 0.8 s), so a K rider handed over at `pop`, `landing` or `stand`
    stands **on the same step** as its T twin, unless it separates during the pop-up.
  - So `C_AT`, `TURN_AT`, the hold and `standSea` are the T arm's sea moments. `g0.py`'s pairing (same `standSea`) pairs
    T and K arms wave for wave, and the stability report's `measure` reads the K files unchanged.
- **Risks:**
  1. **The step at the hand-over** [M].
     - K's upward flow at the board is lower by 0.68 m/s p50 during the landing (p10–p90 0.37–0.91; `out/dw-K0-T.out`)
       and by 0.66 m/s at the stand (`out/t_first-b1-A0.out`). Against 5.7–5.85 m/s through the water, that is about
       +6.4 to +6.7° of attack, at once.
     - Every placed or handed start meets this: K's board lives in a different heave and pitch equilibrium (K0: −1.7°
       against T's −9.2° in the pop-up).
     - Putting it in the landing gives the board 0.48 s to settle before the capture test judges. The `stand` bracket
       measures how much it matters (§3.3). A linear `flowY` blend over the landing is the fallback if it does.
  2. **The cause label.** The twin never pops, so with `pop`, `landing` or `stand` it stays on T. The report's 'wave' label
     on a K arm therefore asks whether T's wave left. That is the right question for "is it the riding", but say so in
     the round's text. With `start` the twin is K's.
  3. **Process size.** b1 with 7 variants is 91 riders, twice 3.9j's largest (45). If memory is a concern, run b1's four
     controls in their own process (+3 processes, about +15 min).
  4. **The tap.** `hip-lead/tools/tap.py` already maps ids in multi-variant processes from the `control` rows, so more
     variants cost nothing.

### (D) Rejected: copy the caught state into a new session

A deep copy of `RideSession`, `BoardBody`, `AttachedRider`, the predictor and `HumanBalance` touches hundreds of private
fields and typed arrays, and the probe's own maps are keyed by rider. (C) gives the exact state without copying anything.

## 3. The faithfulness check, with numbers

### 3.1 The reference: 3.9j's caught b1 on T [M]

These are A0, Big `vb`, seeds 1–3, his address, from `out/t_first-b1-A0.out`. A1 is the same in this window, since its
dip acts only at a reversal.

- **The stand** (19 waves): vW 5.85 m/s p50 (3.34–7.66), ff 0.79, aoc 2.9 m, pitch −16.9°, reserve 0.69.
- **The stick (tS 1.0)**, 36 Compress turns: vW 9.17 m/s, ff 0.454, aoc 5.4 m, reserve 0.44.
- **M's path** (−side × `o.rRider`, N·m, p50):

  | +0.1 s | +0.2 s | +0.3 s | +0.5 s | +0.75 s | +1.0 s |
  |---|---|---|---|---|---|
  | −1.2 | +11.6 | +26.6 | +35.9 | +58.5 | +72.1 |

- **M's first pass of 60 N·m:** +0.64 s p50 (n 28; never on 8).
- **H:** H(+0.3) −1.7°, **H(+0.5) −0.21°** (n 34), H(+1.0) +8.6°.
- **At tS 2.0:** vW 10.76 m/s and ff 0.045 (C1's caveat: at the foot).
- **Falls:** 6 of 36 before tS 2.0. Across all 228 rides, 6 fall before tS 1.0, all on one slow wave (s2 w9, 3.34 m/s).

### 3.2 On T

**For (C) the check is exact, with zero tolerance:**
- **C-T1:** the in-process T arm `b1/T` (A0, no knob) equals 3.9j's `b1/A0` rows: every `f`, `o`, `w`, `b`, `r`, `tw`,
  `stand` and `summary` row, seeds 1–3 (`same.py`).
- **C-T2:** `b1/TT` (`&kFrom=landing`, target a second T wrapper) equals `b1/T` row for row.
- Together they show that on T the handed start reproduces every number in §3.1 exactly. Any difference stops the round
  before a K row is read.

**For (B), if it is ever run**, paired B-on-T against caught T, same wave, Compress turns, seeds 1–3. It is faithful if
all of these hold:
- H(+0.5) within ±1.5°, which is G0's gain line, so a placement bias that large could fake a G0 gain; H(+1.0) within
  ±2°.
- M within ±10 N·m at each sample from +0.1 to +1.0 s.
- M's first pass of 60 N·m within ±0.10 s, with "never" within ±2 of 8.
- vW within ±0.3 m/s at tS 1.0 and 2.0; ff within ±0.05 at tS 1.0.
- Falls before tS 2.0 within ±2 of 6; the lowest reserve to +0.5 s within ±0.05.
- **Arm effects preserved:** (A1 − A0) on B-T against caught T within ±0.5° on H(+0.5), and within ±1 on S1's balance
  falls.

### 3.3 On K (spot-checks)

- **C-K1, native K = K0.** `b1/Ks` (`kFrom=start`) must stand on exactly K0's three waves of 42: s2 w11 at t 19.3833, s2
  w12 at 8.0833 and s3 w10 at 7.95 from placement. Its `none:straight` must fall at 0.8667, 0.75 and 0.70 s (balance).
  - K0's T arm already reproduced 3.9j's 19 stands at the same speeds, so the drives agree.
  - A mismatch stops the round until it is explained.
  - This proves the second wrapper is K.
- **C-K2, the hand-over's moment** (the key check). `b1/KA0` (landing) against `b1/Kt` (stand), A0, paired by
  `standSea`, Compress turns. The moment is not driving the result if all of these hold:
  - H(+0.5) within 1.5°;
  - M's first pass of 60 N·m within 0.10 s;
  - M within 10 N·m at +0.1 to +0.5 s;
  - vW within 0.3 m/s and ff within 0.05 at tS 1.0;
  - falls before tS 1.0 within ±2 of all rides;
  - the lowest reserve to +0.5 s within 0.05.

  If it fails, the first second on K is not readable (G0 is not reported on K), and K is read only from tS ≥ 2: G1's
  H(2.5), V1 at 3–5 s, and S1 with the falls before tS 1.0 listed apart. Then consider the `flowY` blend or (B).
- **C-K3, the pop-up survives:** at most 2 K-arm separations between the hand-over and the stand, out of each seed's
  stands × scripts. Report every one.
- **C-K4, the stand on K against T,** paired at tS 0: vW, ff, pitch and reserve. This is what 0.48 s of K in the landing
  changes. Reported, not gated.
- **C-K5, the slow stands** (consistency, not gated). Handed K rides that stand below 4.2 m/s should fall before tS 2.0,
  as T's three (0.82–1.8 s) and K0's three natural (0.70–0.87 s) do.
- **C-K6, side by side on s2 w12 and s3 w10,** the two waves both waters stand on. Compare `Ks` (12–13 km/h, falling
  ≤ 0.75 s) with `KA0` (T's 27 km/h stand). Reported: it shows how far T's start sits from K's own.
- **`b1/Kp` (pop)** is reported beside these. The stand speed K reaches after its own 1.2 s pop-up separates "riding on K"
  from "catching on K".

## 4. What it lets run, and its cost

- **Arms** (each `@turnFor,hold` as in 3.9l's `jobs-bench.txt`: b1 and rb1 `@1,5`, b2 and rb2 `@2,6`, hw `@1,8`):
  - `KA0 = &flowW=kinematic&kFrom=landing`
  - `KA1 = &reverseDip=sink-pace-compress&flowW=kinematic&kFrom=landing`
- **Their T pairs** are 3.9j's A0 and A1 rows: same sea, same probe lineage (C-T1).
- **The readers run unchanged:** `g0.py`, `lines.py`, `turnback.py`, `report.py`, `regress.py`, `tap.py`, and the report's
  `measure` through `label.sh`.

**Jobs (12 processes, at most 4 at once):**

| job | seeds | variants | riders a process | estimate a process |
|---|---|---|---|---|
| b1 | 1–3 | `b1/T`, `b1/TT`, `b1/Ks`, `b1/Kp`, `b1/Kt`, `b1/KA0`, `b1/KA1` (13 scripts) | 91 | ~34 min (s2 ~39) |
| b2 | 1–3 | `b2/KA0`, `b2/KA1` | 26 | ~19 min (s2 ~21) |
| rb1 + rb2 | 1–3 | `rb1/KA0`, `rb1/KA1`, `rb2/KA0`, `rb2/KA1` (the 9 reversal scripts; one process, since variants carry their own `@`) | 36 | ~21 min (s2 ~24) |
| hw | 1–3 | `hw/KA0`, `hw/KA1` (6 scripts) | 12 | ~15 min (s2 ~18) |

- **The estimate** comes from 3.9j's own wall times (`done` rows: b1 3 × 13 riders in 1234–1455 s, hw 3 × 6 in 965–1110
  s, rb1 5 × 9 in 1252–1507 s). They fit about 750 s for the sea plus about 14 s a rider [I]. Add 10–20% if K's riders
  last longer.
- **Wall time:** about **75–85 min** for the rides on 4 processes, plus about 10 min for the build (rolldown), labels
  (`stability-report --reuse`) and readers.
  - It must wait for 3.9m's 4 processes. The machine limit is 8 and G5 holds 2.
  - On 2 processes now it is about 2.2 h.
  - **A first look:** the three b1 jobs alone (about 40 min) give every control and b1's A0 and A1 on K. Decide the rest
    on C-T1, C-T2, C-K1 and C-K2.
- **Rows per ride:** unchanged from the bench, about 860–1060 frame rows (`f`, `o`, `w`, `b`, `r`; 964 a ride in 3.9j's
  b1/A0 seed 1), at most 1500 for a 5 s hold and 2400 for hw's 8 s, at about 0.8 kB a row.
- **Disk:** about **2.7–3.5 GB** for the 12 jobs. 3.9j's files were 30–80 MB per variant and seed.
- **No `src` change**, so the stability report's quick run equals the baseline by construction. Whether to run it anyway as
  the round's evidence is the coordinator's call (CLAUDE.md).

## 5. What a placed or handed start cannot say

- **Nothing about the catch on K.** It cannot say whether K catches (3 of 42), at what speed (12–15 km/h natural against
  T's 21) or where K would stand (K's window opens 0.40 s later; the prone board climbs to ff 0.94). The K arms start from
  **T's catch**: T's place on the face, T's speed (5.85 m/s p50), T's heading.
- **Its verdicts are about riding only,** from a start K cannot yet give. On his first two complaints ("turn is too slow",
  "the wave doesn't provide speed besides the initial catch") it does answer, on the same stand, whether K's water turns
  the board faster and gives speed after the catch (V1 at tS 3–5, paired T against K). That is the part of "the same
  physics for riding and paddling" that riding alone can settle.
- **The first half second after the hand-over carries a step:** −0.68 m/s of upward flow, about +6.5° of attack. C-K2
  says whether that drives the first second. If it does, G0 on K is not readable.
- **The 'wave' cause on K arms tests T's wave** (the twin stays on T), not K's.
- **Natural K stands cannot validate a turn:** all three fall before the stick (§0.4).
- **Nothing about a bigger board** (3.9m) or a changed body. **Nothing on held-out seeds 4–5** unless they are added (+6
  processes).

## 6. Recommendation

Use (C), the hand-over, not a placement. T and K are one sea in the bench probe (`flowW` changes only the bodies' upward
flow, `PhysicalSurfWater.ts:721–731`), so a K variant can catch on T and step on a second, K wrapper from its own landing
on. 3.9g's speed probe already builds such a wrapper (`speed-read/speed-probe.ts:1056–1058`). The stand state is then the
game's own caught state, with nothing reconstructed: settle, balance, board rates, place and speed. The K riders stand on
the same step as their T twins, so the scripts' `C_AT` and `TURN_AT`, `g0.py`'s pairing by `standSea` and the report's
`measure` all carry over unchanged. On T the check is exact rather than approximate (C-T1 and C-T2, zero tolerance). The
change is a probe copy with about 45 changed lines and no `src` edit, against about 50–70 for (B) and about 170–200 for C2b's spot (A).
Its open risk is the K − T step of about −0.68 m/s at the hand-over, and that is measured, not argued: the `stand` bracket
(C-K2) shows whether the moment matters. Native K (C-K1) shows the wrapper is K. Run the three b1 processes first (about
40 min, once 3.9m frees its slots). Go on to b2, rb1+rb2 and hw (A0 and A1 on K, about 40 more minutes) only if C-T1,
C-T2, C-K1 and C-K2 pass. If C-K2 fails, read K only from tS ≥ 2 s, and try the landing-blend or (B) as a second start. Every K
verdict should be reported as "riding on K from T's catch", never as K's own ride.

## Appendix: the readers and outputs of this study

- `tools/t_first.py` reads 3.9j's caught b1: the stand and the turn's first second (§3.1). Outputs:
  `out/t_first-b1-A0.out` and `out/t_first-b1-A1.out`.
- `tools/dw.py` reads K0's T rows: the estimated K − T upward flow at the board through the pop-up, u·∇η from the depth-mean
  flow and the surface slope. Output: `out/dw-K0-T.out`.

  | phase | K − T (m/s) | attack change |
  |---|---|---|
  | push | −0.70 | +9.9° |
  | landing | −0.68 | +6.7° |
  | stand | −0.66 | +6.4° |

- `tools/dwk.py` reads K0's K rows: the exact K − T (`w[1] − w0y`) beside the estimate. Output: `out/dwk-K0-K.out`.

  | phase | exact | estimate |
  |---|---|---|
  | prone, in the window | −0.775 | −0.786 |
  | push | −0.817 | −0.829 |
  | landing | −0.704 | −0.740 |
  | stand | −0.693 | −0.723 |

## Coordinator's check (Claude, Opus 5.5, 2026-12-09 at about 15:32 UTC)

The design above is the design agent's text, unchanged. I commissioned it as read-only work beside round 3.9m, on
Vicente's word at about 15:09 UTC ("any work can be done at the same time as this, all but the wave work it is the
heaviest").

**Checked against the source and the saved rows:**
- **C2b's placement is one call.** `session.place({…, phase: 'standing', followSurface: true}, ghost)` sits at
  `turn-round/bot-probe.ts:532` and `:538` (`285206e0`).
- **The two revisions differ only by `hipLead`.** `git diff 68d9ab0c d8013089 -- src` touches 8 files, not the 9 that §0.2
  says, and every changed line is `hipLead` or its plumbing.
- **One sea for T and K.**
  - The simulation only declares `flowW` (`SurfZoneSimulation.ts:133`). `PhysicalSurfWater` reads it (`:550`, `:574`) and
    uses it only for `flowY` (`:721–731`).
  - The bench probe's water has a no-op `addReaction` (`hip-probe.ts:952–955` at `d8013089`).
- **The precedent second water exists.** It is at `speed-read/speed-probe.ts:1055–1058`: `Object.create(sim)`, a
  `config` override, then `forSimulation`.
- **The pop-up is clocked.** `advancePhase` runs push → landing (`LANDING_TIME`) → standing (`SETTLE_TIME`). At the
  landing's end the rider stands whatever the board can carry; `standRefusal` only notes it. So a rider handed over in
  the pop-up stands on its twin's step unless it separates first (C-K3).
- **K0's natural K stands cannot check a turn.** s2 w11, s2 w12 and s3 w10 fall by balance 0.8667, 0.75 and 0.70 s after
  the stand, before the stick at 1.0 s. I read this from the summary rows.

**My ruling:** (C) is adopted as the start for a turn round on K. The round runs once 3.9m frees this track's processes,
under its own brief and registration. The three b1 processes run first, and the rest of the round depends on C-T1,
C-T2, C-K1 and C-K2. Every verdict is reported as "riding on K from T's catch".
