# 3.9q registration: the held line and the S-line from a real catch (phase 1)

*The builder (Claude Opus 5.5), surfer track, 2026-12-10. Branch `claude/held-line` from `127e3c31` (his ride build
`3f96de53` and the brief). Written 10:38 UTC, before any game row of this round. Phase 1 only: probes, no `src` change, no
arm built. `<scratch>` below is the round's scratch folder; nothing here names a local path.*

## 1. What is registered

- **1a**, the S-line from a real catch: the drive (§2), the per-ride measures (§2.4), the control (§5.2), the predictions
  (§7.1).
- **1b**, the held line taken apart: the tap (§3), the reading of what gives first (§3.3), the control (§5.1), the
  predictions (§7.2).
- **Three diagnostic variants** (§4), each with its prediction (§7.3). Any further variant is added as a dated amendment,
  with its prediction, before its rows.
- **The jobs** (§6): `jobs.txt`, run by `tools/queue.py` within `<scratch>/caps`.

## 2. 1a: the S-line from a real catch

### 2.1 The probe and the sea

- `sline-probe.ts`: 3.9j's bench probe (`../exit-early/exit-probe.ts`, organic mode) copied, with one drive added and
  nothing else changed. Its header gives the drive in full.
- The sea: the Canyon, Big (`SWELL=big`), `vb`, 12 peak periods, seeds 1–3, today's water. The catch is the bench's real
  catch: each wave the probe places the riders prone at the lineup, they paddle, the cue pops them up, and his way takes it
  from the stand. A rider that has not stood 20 s after it was placed is dropped, as on the benches.
- His address: the bench probe's `OWNER` plus 3.9j's base, `&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb`.
- The arms: A0 (`@1,8`: today) and A1 (`&reverseDip=sink-pace-compress@1,8`), one process per seed, so A0 and A1 ride the
  same waves. Hold 8 s from the stand.
- The scripts, each ridden on every wave by both arms:
  - `hisway`, the control (§5.2): his way straight, as 3.9j's `hw` rows;
  - `hisway:sline`, **the registered drive**: the controller from tS 0.5 s;
  - `hisway:sline1`, descriptive only: the same drive with the controller from tS 1.0 s (the benches' turn time).

### 2.2 The drive (`hisway:sline`)

His way through the stand: Compress from tS 0.2 s and held to the end; trim +1 from the stand, released for good once the
speed through the water reaches 4.4 m/s (the bench's `hisway`). The stick, set each step before the step from the face at
the board:

1. **The open side**, once, on the first standing step: along the crest's tangent t̂ = (−u_z, u_x) (û the uphill unit
   of the fall line), the side whose breaking front is farther. The front is W1b's scan (`hold-tap.ts`): 0.5 m stations to
   80 m along ±t̂, any cell within ±8 m across the wave breaking (the solver's breaking strength > 0, still depth > 0.5 m,
   depth > 0.05 m). A side with no front counts as farther. On a tie (both none, or the same distance), the side away from
   the upcoast peak (x − upPeakX's sign, upPeakX −112). `dir` +1 is +t̂. The choice is written in an `sd` row.
2. **Straight** (stick 0) until tS 0.5 s.
3. **Along the open face toward ψ 50°** with C1's controller (3.9j's `stepBots`): stick = clamp(2.5 × wrap(fall heading +
   dir × 50° − heading), −1, 1). Steer +1 is the board's left, so an up turn's stick is `dir`.
4. **From then on, 3.9j's S-line triggers** (C2 and C2b's `bot-probe.ts`):
   - the first step the share is below 0.2 starts **the up turn**: stick `dir`, full;
   - the first step of the up turn with the share above 0.6, or 1.2 s after it began, starts **the down turn**: stick
     −`dir`, full;
   - the down turn ends (§2.3), and the stick is let go (0) until the next share below 0.2, which starts the next up turn.
5. To tS 8 s, or a fall.

### 2.3 The down turn's end (the one change from C2b's rule)

C2b ended the down turn at ψ ≤ 50° or 1.2 s. When the up turn ends below 50° (C2b: 41° p50 on today's water), that ends
the down turn on its first step, so it was never ridden (0.02 s p50). Registered here: the down turn ends at ψ ≤ its aim,
or 1.2 s after it began. The aim is 50° when the down turn starts above 50° (C2b's rule unchanged), else the ψ the up turn
started from: the turn back down to where the up turn began. Each `s` row carries the aim.

### 2.4 The face, ψ and the per-ride measures

- **The face** (W1's `fallAt`, as 3.9j's): η = h + bed on the solver; the fall line by central differences over ±0.5 m;
  the crest the highest η up to 8 m up the fall line, the trough the lowest up to 8 m down it (0.25 m steps); H = crest −
  trough; **the share** = (η here − trough) / H (0 when H ≤ 0.05 m).
- **ψ** = dir × wrap(the board's heading − the fall line's heading), deg: 0 straight down the face, 90 along it, toward the
  open side. Horizontal headings. The triggers read ψ and the share before the step; the `s` row adds them after it, with
  the heading's ψ (`pH`), the course through the water's (`pW`, the water sample at the board's centre) and over the
  ground's (`pG`).
- **Per ride** (A0 and A1, every wave, each script; the frame is the world's, horizontal):
  - **speed at tS 1, 2 … 8**: the `f` row's `vG` (over the ground) and `vW` (through the water, the bench's), at the step
    nearest each whole second (within 1/120 s); a ride down by then is marked down and counts 0 in the medians;
  - **time above 0.3 of the face**: the share of standing steps with the `s` row's share above 0.3, from tS 0.5 to the
    ride's end (and of the whole 8 s, a fallen ride counting below);
  - **each turn**: up or down, its start and end (tS), its length (s), the heading change (the `o` row's heading,
    unwrapped, signed toward the turn: + up the face for an up turn, + down it for a down turn), ψ at its start and end,
    and the share of speed kept (`vG` and `vW` at its end over its start). A turn cut short by a fall is marked;
  - **the turn pair**: an up turn and the down turn after it. Its speed kept is `vG` (and `vW`) at the down turn's end over
    the up turn's start;
  - **how the ride ends**: held to tS 8, or the separation (balance, lost board, …) and its tS, and the phase it came in
    (straight, the held line, the up turn, the down turn, released).
- **Whether the drive reaches its first turn up**: per ride, whether an up turn starts, and when. If it does not, that is a
  finding, and the rule is not changed to make it work.
- **V2** (the brief's main line, phase 2's, read here for A1 against A0 only, descriptive): paired by seed and wave, the
  ground speed at tS 5 and tS 8 (a ride down counts 0) and the time above 0.3, A1 minus A0, the median.

## 3. 1b: the held line taken apart

### 3.1 The probe

`held-probe.ts`: 3.9j's `bot-probe.ts` copied, with one read-only tap (`--tap 1`, the default; `--tap 0` is 3.9j's probe).
The held line is 3.9j's C1 unchanged: at each crest's first curl onset in x TIP+4..TIP+12 peeling +x, bots placed 2 m
ahead, standing, at 5 m/s along the heading on the water's flow; ψ 50° and 60°, tall (Compress 0) and Compress (1); C1's
controller at gain 2.5; 3 s or a fall. Big `vb`, his address, 12 periods, seeds 1–3; today's water, and the right water
(`&flowW=kinematic`) as in 3.9j.

### 3.2 The tap

- **Switches it sets**: the board's yaw (booked closed), roll and pitch ledgers (`BoardBody.yawLedger`,
  `yawLedgerClosed`, `rollLedger`, `pitchLedger`). They are booking-only flags (3.6c, 3.8l); the control (§5.1) checks it.
- **Wrappers** (each calls the original with its own arguments first, then reads): `BoardBody.step` (clears the step's fin
  sums), `BoardBody.applyFoils` (each fin's attack, recomputed exactly as `finForce`'s `planeForce` computes it, from the
  same state and a water sample of its own at the same point and sample time), `PredictiveController.tick` (the limits
  it was handed).
- **The row**, per held-line bot and step, after the bot's step (`taps`, in `bots` order; the header of `held-probe.ts`
  lists every key): the board's pose, velocity, spin, the flow at its centre, the surface gradient, the face (share, H,
  the fall line); the step's mean water forces by part (world N); the water on the rider and the legs' push on the deck;
  the three ledgers' moments about the board's centre of mass (N·m) and the pitch ledger's centres; the fins' attack and
  immersion (step means); the rider's lean asked, cap, want, bank, roll, rail, ankle, twist, hip swing, the balance's aim
  and prediction, depth, trim, place along the board (`Ch`), centre of pressure, front share, load, reserve and
  `balanceLimits`.

### 3.3 The reading (the reader `tools/held.py`)

All in the face's plane, at each step:

- **The face's frame.** n̂ the face's normal, from the surface gradient (−g_x, 1, −g_z) normalised. ĥ the board's forward
  projected on the face's plane, normalised. **ĉ = across the heading in the face's plane**, the unit in that plane
  perpendicular to ĥ, signed so that + is **up the face** (ĉ · û > 0).
- **Forces across the heading** (N, + up the face): gravity on the board and the rider ((m_b + m_r) g · ĉ, and each
  apart); the hull (buoyancy, pressure and friction, each, and their sum); the rails; the fins; the other water terms
  (added mass, radiation, froth, suction, the bed); the water on the rider; the legs' push on the deck (−the contact
  force). The board's own balance across: the water on the board + m_b g + the legs' push = m_b a.
- **Yaw moments** (N·m) about the board's centre of mass (the ledgers' own point; its place from the board's middle is
  `scz`, reported), about the world's up, **signed + toward the open side's uphill turn** (dir × the ledger: + raises ψ):
  the hull (buoyancy + pressure + friction + added mass + radiation), the rails, the fins, the rider (the ledger's
  residual: the feet's and the body's moment), the gyro, and the total (I·Δω).
- **ψ's loss, split**: over a span, Δψ_H = dir × (Δheading − Δ(the fall line's heading)). The board's own yaw is
  dir × Δheading; **the face's turn under the board** is −dir × Δ(fall line's heading).
- **The rail to the face**: the angle between the board's normal and n̂, about ĥ, + when the uphill rail is into the face
  (the board's normal tilted uphill of n̂). A level board on the face reads the face's cross-slope, atan(tan θ sin ψ)
  [I, geometry]. Also `prepareBank`'s `rail` (the rider's own, against the water's up at the board) and `roll`.
- **The slip angle**: β_W = ψ_H − ψ_W (heading against the course through the water), β_G = ψ_H − ψ_G (over the ground),
  deg, **+ = the board sliding down the face** of where it points.
- **His place**: `Ch` (his centre of mass along the board from the middle, m, the step's end; 3.8y's end-of-step place)
  against 3.8y's band at his speed through the water: the lab's B (G ≥ 0.9) at 30° and 40° rails, 5–7 m/s from §2.1,
  8–12 m/s from §2.2 (none at 11–12 and above), the nearest whole m/s row; "in", "behind by x m" or "ahead by x m".
- **The lean**: asked (`ask`, the eased ask), reached (`bank`, the body from the world's vertical), the difference; the
  stick; the reserve; the nearest limit (`balanceLimits.limit`) and its margin; whether the ankle's command is at its
  bound (`aSat`); the twist sent against its limit (`limT`).

**What gives first.** Per bot, **the moment ψ leaves the line**: the first sample (0.25 s grid from placement, the bot's
own `psiNow`) where ψ is 10° or more below the asked ψ. At that moment and over the held seconds (to the fall or 3 s),
the reader names the first of these to cross its threshold, in time order, looking back from that moment:

- (a) **the board yaws downhill**: the yaw moment's total (smoothed over 0.1 s) is toward downhill and the board's own yaw
  (dir × heading's change) carries at least half of Δψ_H since placement;
- (b) **it slips at a held heading**: β_W ≥ 5° while the board's own yaw since placement is under half of Δψ_H;
- (c) **the body can't hold the lean, or a limit stops it**: the bank reached is under 70 % of the lean asked with the
  stick at 0.5 or more, or `aSat` is 1, or the reserve is under 0.3;
- (d) **the controller**: the stick is under 0.5 while ψ is 5° or more below the asked;
- (e) **something else, named**: the face's turn under the board carries more than half of Δψ_H, or none of the above.

The tables give each cause's count per cell (ψ, stance, water), the medians of every term above at that moment and over
the held seconds (p10–p90), and the held-second shares of the stick at full lock. These thresholds are the reader's
definitions; the terms themselves are reported in full beside them.

**The water-law stop**: if the cause is the fins' or the hull's side force or their yaw moment (a law of the water, not
the rider), I stop and tell the coordinator before any arm is registered.

## 4. The diagnostic variants (probe-only overrides; nothing in `src`)

Each runs the held line exactly as §3 with the tap, on today's water, seeds 1–3, and one change:

- **D1, his forward trim held through the line** (`--trim 1`): the bots send trim +1 every step instead of 0. Tests: the
  trim (his fore-aft weight) is what lets the nose fall.
- **D2, the rider placed in 3.8y's band** (`--extra '&stanceFwd=15'`, the game's own 3.9b switch, opt-in): his centre
  of mass about 0.14 m further forward (3.9b: +0.131 to +0.142 m), from about −0.24 m to about −0.10 m, inside the band at
  5–7 m/s and at its rear edge at 8–10 m/s. Tests: his place behind the band is what lets the board turn down.
- **D3, the right water** (`--extra '&flowW=kinematic'`, 3.9j's `kin` rows with the tap): what differs there, term by
  term.

## 5. The controls

### 5.1 1b (first, before any reading)

With the tap on, the held-line probe against 3.9j's C1 files (`<scratch>/39j/bots/A0/today_s1..3.json` and
`kin_s1..3.json`): every key 3.9j wrote equal at zero tolerance, the wall clock aside; the tap adds `tap`, `taps`,
`tapMeta`. **If it does not match, I find out why before anything else and report it.** The diagnostics' rows are compared
with this control's, bot by bot (paired by seed, crest, ψ and stance).

### 5.2 1a

The `hisway` rows of this round's 1a files against 3.9j's `hw` rows (`<scratch>/39j/runs/hw/A0` and `A1`, `big_s1..3`):
every row of the `hisway` script (`stand`, `f`, `o`, `w`, `b`, `r`, `summary`), every field equal at zero tolerance. The
S-line scripts ride their own sessions on the same sea, which takes no reaction from any board, so they cannot move it.
And per S-line ride, until tS 0.5 s its rows equal the same wave's `hisway` rows (the stick is 0 until then).

### 5.3 Checks of the readers

On synthetic rows before the game rows are read: the face's frame (a level board on a 20.4° face at ψ 55° reads the
rail to the face 16.95° and ψ 55°), the slip's sign, the yaw split, and the turn table on a hand-built `s` row sequence.

## 6. The jobs (`jobs.txt`)

Stage 1, in this order, at most `<scratch>/caps`'s first number of this round's processes at once:
1. 1b's control, today's water, seed 1 (the tap on).
2. 1a, seeds 1–3 (A0 and A1 in one process per seed).
3. 1b, today's water seeds 2–3, the right water seeds 1–3.
4. D1 and D2, seeds 1–3.

The readers run as the files land. If 1b's control fails, the jobs after it stop until it is explained.

## 7. Predictions (before any row)

### 7.1 1a

- **P1a-1** The drive reaches its first up turn on at least half of the S-line rides that stand, at tS 1.5–3 s (3.9n:
  the rides reach the foot by tS 2–3).
- **P1a-2** ψ at the up turn's start is 15–35° p50 (C1's held decay), not 50°.
- **P1a-3** The up turn turns the heading 15–40° toward the crest and keeps 0.85–0.95 of the ground speed; at least 40 % of
  the rides that start one fall in it or within 0.5 s after it.
- **P1a-4** Fewer than a quarter of the S-line rides hold to tS 8 s; the time above 0.3 of the face is under 0.3 of the
  8 s on the median.
- **P1a-5** A1 against A0: the paired medians at tS 5 and 8 and of the time above 0.3 within ±0.05 (0 when most rides are
  down in both). V2 not met.
- **P1a-6** `hisway:sline1` reaches its first up turn later (≥ 0.3 s, p50) or not at all where `hisway:sline` reaches it,
  and holds less often to tS 8.

### 7.2 1b (my prior on the cause)

- **P1b-1** Over the first second Δψ_H is −10° to −25° (C1 rows: 50° → 25–38°); the board's own yaw carries at least 70 %
  of it, the face's turn under the board at most 30 %.
- **P1b-2** The cause is (a), the board yaws downhill, on most bots in every cell. The downhill yaw moment's largest term
  over the held seconds is the fins' (their side force up the face, acting 0.6–0.7 m behind the centre of mass); the
  rider's moment is toward the turn and smaller than the fins'.
- **P1b-3** The slip through the water at full lock is 2–8° down the face p50 (the fins' attack about the same), so (b) is
  not first.
- **P1b-4** The lean is reached within 70 % at full lock on most bots (so (c) is not first), and the nearest limit is the
  margin; the tall falls (3.9j: balance at 1.1–1.25 s) come after ψ has left the line.
- **P1b-5** The controller is at full lock on 40–80 % of the held seconds (3.9j: 37–78 %), so (d) is not first.
- **P1b-6** His place: `Ch` −0.22 to −0.26 m, behind 3.8y's band at every speed of the line (9–11 m/s, where the band is
  0..+0.05 m or none).
- **P1b-7** The rail to the face at full lock is 10–25° (the face's cross-slope at ψ 25–40° on a 20.4° face is 9–14°): the
  board sits a little past level in the world, not carved into the face.

### 7.3 The diagnostics

- **D1 (trim +1 held)**: the held ψ p50 at 60° Compress changes by less than 3° (3.8y: the trim's full reach is 6.3 cm);
  the fins' downhill moment falls by less than 15 %. A rise of 5° or more would name the trim.
- **D2 (stance 15 cm forward)**: the held ψ p50 at 60° Compress rises by 3–8° (3.9b: a forward stance turns further while
  steered), the fins' downhill moment falls by 10–30 %, the tall cells fall more on balance (3.9b: tall falls 13 → 22). A
  rise of 10° or more (G4's size) would name his place.
- **D3 (the right water)**: the held ψ p50 within ±3° of today's in every cell (3.9j: 26–29°), the passes more (3.9j: 13–29
  against 0–11); the hull's force up the face 2–3× today's (the work order), the slip through the water smaller, the yaw
  story the same.

## Amendment A (10:42 UTC, before any tap or S-line row is read; the first jobs are running)

Two flaws in §3.3's per-bot reading, found on paper:

- **(d) by construction.** C1's controller is proportional: its stick is 2.5 × the heading error (rad), so it is under 0.5
  whenever ψ is 5–11.5° below the ask. §3.3's (d) would therefore fire before every exit, whatever the cause. **The
  controller is judged instead by a fourth diagnostic, D4** (below), cell by cell, and the per-bot label drops (d).
- **(b) cannot fire on the heading's ψ.** A board that slips at a held heading keeps the heading's ψ, so an exit judged on
  that ψ alone never sees it. **ψ leaves the line** is now the first 0.25 s grid sample (from placement) where the
  heading's ψ_H (the bot's `psiNow`) **or** the course through the water's ψ_W (the tap's `pW`, after the step) is 10° or
  more below the asked ψ. The label at that moment, in this order:
  - (c) the body or a limit doesn't deliver the ask: the bank reached is under 70 % of the lean asked while the stick is at
    0.5 or more, or the ankle's command is at its bound, or the reserve is under 0.3;
  - (e-face) the face's turn under the board carries more than half of the Δψ that left;
  - (a) ψ_H left and the board's own yaw carries at least half of Δψ_H;
  - (b) ψ_W left while ψ_H is still above the ask − 10°;
  - (e) none of these; the terms are printed.

  Beside the label the reader prints every term at that moment and over the held seconds, so the label can be checked.

**D4, the controller** (`--gain 25`: full lock at a 2.3° heading error): the held line with the tap, today's water, seeds
1–3. Prediction: the held ψ p50 within ±3° of gain 2.5's in every cell (W1b and 3.9j: gain 5 changed nothing), the
full-lock share 80 % or more. (d) is named in a cell only if D4 raises its held ψ p50 by 5° or more. D4 runs from
`jobs2.txt`, after stage 1's gate.

## The coordinator's amendment 1 (sent 10:44 UTC; recorded 10:47 UTC, before any of its rows): 1c, the body through the turns

**Why** (the coordinator's words, summarised): Vicente chose "The turn" for a test comparing the game's body with real
surfers'. The wave track reads clip 11's bottom turn into the climb (7.25–8.95 s) and clip 18's re-entry and cutback with
a pose model; 1c gives the game's side. Read-only, on 1a's rides. It comes after 1a and 1b's core; if it threatens them it
is left out and said so.

### 1c.1 The rides and the drawing path (no `src` change)

- **The rides**: 1a's registered S-line, `hisway:sline`, A0 and A1, Big `vb` seeds 1–3, his address, ridden again by
  `sline-probe.ts` with `BODY=on` (a read-only body tap; off, the probe is the one that rode 1a). The body rows go to
  their own files (`runs/body/<arm>/big_s<seed>_w<wave>.jsonl`, one per ride); the ride's own rows go where 1a's went.
- **The drawn body, as the page draws the new rider** (`PhysicalMode`'s frame, `src/game/PhysicalMode.ts` 2745–2763):
  `writeRiderSnapshot` (`src/wave/SurfZoneRunner.ts`), `readRiderSnapshot` into a `RiderVisualState`; the fall's
  separation; the stance; with `?flows=three` the steer the rig reads is the plan's look (`flowLook`); `RiderMotion.update`;
  `clock`; then the drawer `SurferView` → `SkinnedSurfer.update` → **`PosedBody.update`** (`src/scene/rig/posedBody.ts`:
  `FallenSides`, `PointInertia`, `CauseFilter`, **`HumanoidRig.solve`**, `BodyInertia`, all at their defaults, as
  `SkinnedSurfer` builds it). The LOD choice and the materials are not part of the pose and are left out.
- **The skeleton**: `surfer1.glb`'s (the default body, `DEFAULT_SURFER`), read by `readGlbSkeleton`
  (`src/scene/rig/glbSkeleton.ts`): the skin's joints with their rest transforms, the skeleton `SkinnedSurfer` poses
  when the page loads `surfer1` (the same bones; the meshes and textures aside). So it is the drawn model's skeleton. His
  own body choice is not known to this round; the four bodies differ in height (1.654–1.734 m).
- **The gauge**: a `StanceGauge` built on the same bones at rest, before any pose (as `scripts/stance-report.ts` does);
  `measureJoints` through `gauge.measure`, and `measureHands` on `gauge.joints()`; the stance Regular (the page's default,
  and the physics rider's own `stance` read from the session, which must agree).

### 1c.2 The per-frame row (every 1/60 s, standing, S-line rides only), in the board's frame

- the knee flexion per leg from straight: 180° − the gauge's `kneeFront`, `kneeRear`;
- the hips' height above the deck: the gauge's `hipsDeck` (the hips' centre over the deck beneath it, m), and over the
  rig's head length;
- **the rig's head length** (no head-top joint in the model): the model's standing height (`surfers.json`, 1.654 m for
  `surfer1`) less the rest height of the head joint (`mixamorigHead`, the skull's base) above the rest toes
  (`mixamorig*ToeBase`, the soles' stand-in); printed once per file;
- the trunk's fold: the gauge's `trunkFlexion` (toward the toes) and `trunkPitch` (toward the nose), from the deck's normal;
- the twist: `chestTwist` − `hipTwist`; the pelvis's and the head's yaw against the board: `hipTwist`, `headYaw`;
- the hands: `measureHands`, and each wrist from its own shoulder in the board frame (x across, y the deck's normal,
  z the nose, m);
- the board: its roll (from the world's level about the heading, `prepareBank`'s), its yaw rate (world up, raw, and the
  rig's smoothed `RiderMotion.yawRate`), its speed over the ground and through the water (the bench's `vW`);
- **the physics' own body**, beside the drawn one: the leg's length (`legLength`, the physics' one leg; with its
  `leg.extension` and the held depth), each foot's distance from the pelvis point (the seven points, left and right), and
  the trunk's fold from the seven points (`measurePoints`: `trunkFlexion`, `trunkPitch`);
- the S-line's phase, the turn's index, its stick, and the time from the stick's start in the turn.

### 1c.3 The tables (reader `tools/body.py`)

- **Per turn** (up and down, each turn ridden): each measure at the stick's start (the turn's first step), at the board's
  peak yaw rate toward the turn within the turn (the raw world yaw rate × the turn's sign), and at the turn's end; and the
  time from the stick's start to the peak.
- **The order of movement** in each turn, from its first step to 0.5 s after its end, each part's first crossing:
  - **hips**: the pelvis's yaw on the deck (`hipTwist`) 5° or more from its value at the stick's start;
  - **shoulders**: the chest's yaw (`chestTwist`) 5° or more from its start;
  - **head**: the head's yaw (`headYaw`) 5° or more from its start;
  - **arms**: either wrist 0.05 m or more from its start place, in the board frame;
  - and beside them, not one of the four: **the trunk's lean** (`trunkFlexion`) 5° or more from its start.
  Each is given with its time from the stick's start and its sign (toward the turn or away). The order per turn and the
  medians per part are tabulated by arm and turn side.

### 1c.4 The controls

- **1a's rows with the tap and without it**: every row of `runs/sl` (1a's run, no tap) equal to the 1c run's, at zero
  tolerance, the `control` and `done` rows' wall clock aside.
- **A still standing frame**: `scripts/stance-report.ts`'s reading for `trim` and `compress-frontside`, Regular, on
  `surfer1` (`drawnStance` → `PosedBody.update` → `gauge.measure`), against the same final drawn state measured by the
  1c tap's own measuring function: every measure equal (zero tolerance). It checks the tap's skeleton, gauge and reading
  against the stance report's.

### 1c.5 Predictions

- In the up turns the hips and the shoulders move before the head and the arms (the rig is solved from the physics'
  points, whose trunk and pelvis lead), and the twist (`chestTwist` − `hipTwist`) stays within ±10°.
- The front knee's flexion at the peak yaw rate is 40–70° in Compress (the held depth), and the drawn and physical leg
  lengths change together (correlation over each ride above 0.8).
- The peak yaw rate comes 0.2–0.6 s after the stick's start.

## Amendment B (10:58 UTC, from the coordinator's 10:55 note; before any D5 row; the 1b control's result)

### B.1 The 1b control passed (10:54 UTC)

A0, today's water, seed 1, with the tap: every one of 3.9j's 25 keys but the wall clock is equal at zero tolerance (24
compared; 60 bots, 15 S-lines). The additions are the tap's (`tap`, `tapMeta`, `taps`) and C2b's `sstart` = `released`:
3.9j's A0 files came from its first bot probe (56641373), this probe copies C2b's (5f52d85d), whose default `released` is
that drive unchanged (3.9j REGISTRATION §13; its README records the same single difference for C2b's own control). The
gate is `go`; the rest of stage 1 runs.

### B.2 His place on the line, from the tap (before D2's rows)

A0, today's water, seed 1, the 60 bots, every standing step from 0.5 s after placement; `Ch` the end-of-step place from
the board's middle. Through the water the line runs at 5.9–10.0 m/s (p10–p90; p50 7.2); `Ch` p50 is −0.20 to −0.25 m at
every whole m/s from 4 to 12 (p10–p90 about −0.26 to −0.17). 3.8y's band comes from a still-water lab, so §3.3 reads it at
the speed through the water: at 6–8 m/s it runs from −0.25..−0.05 m (40° rail, 6 m/s) to −0.05..+0.05 m (8 m/s). D2 puts
him at about −0.10 m: in the band at 6–7 m/s, at its rear edge at 8. Read at the ground speed (8–10 m/s, the coordinator's
reading), the band is about 0..+0.05 m and D2 leaves him 0.10–0.15 m behind it. A dose at the band's front covers both.

### B.3 D5, the stance 0.30 m forward (probe-only)

- **What**: `held-probe.ts --stance-move 0.30` (`moveStance`): right after each session is made and before it is placed,
  the rider's `stanceForward` is set to 0.30 m and the constructor's own derived lines are recomputed from it (the feet,
  the pose, the prone height, the duck poses). The address can't do it: `AttachedRider` reads `stanceFwd` only as `5`,
  `10` or `15` (3.9b's switch), so a larger move would need `src`; the probe does it without. Its own bundle
  (`bin/held-probe-d5.mjs`, `build.sh d5`), so stage 1's queued jobs keep theirs.
- **The dose**: 3.9b's ratio (0.131–0.142 m of `Ch` per 0.15 m of stance) gives +0.26 to +0.28 m, `Ch` about +0.02 to
  +0.04 m: inside the band at 8–10 m/s on both rails by either speed, at or ahead of its front edge at 6–7 m/s on a 40°
  rail. D2 (rear) and D5 (front) bracket the band.
- **Its control, D5c** (first; D5 is not read before it passes): `--stance-move 0.15` on today's address, seed 1, equals
  D2's seed 1 (`&stanceFwd=15`) row for row at zero tolerance (`control.py rows`: every key but the address's own and
  the wall clock). If it fails, D5 is not read and the reason is reported.
- **The dose check**: D5's `Ch` p50 over the standing steps from 0.5 s (all bots, each seed) within −0.05..+0.07 m; outside
  it, D5 is read only as a description.
- **Predictions**: `Ch` p50 +0.01 to +0.05 m. The held ψ p50 at 60° Compress rises 3–10° over A0 (more than D2). The fins'
  downhill yaw moment (held-second p50) falls 15–40 %. The tall cells fall more on balance than A0 (3.9b's direction),
  and a few fall nose-in (`wave`). The passes (3.9j's rule) change by at most +5 in all.
- **Naming**: his fore-and-aft place is named the cause in a cell if D2, or D5 with its dose check passed, raises the held ψ
  p50 by 10° or more there. If neither does in any cell, the place is ruled out across the band, rear to front, for this
  line [M].
- **When**: in any case, not waiting on D2's reading, so the two are read together; seeds 1–3; `jobs4.txt`. Stage 2 is one
  queue over `jobs2.txt` (D4), `jobs4.txt` (D5c, D5) and `jobs3.txt` (1c), in that order, started once stage 1 has started
  its last job; 1c stays last (amendment 1's priority).

### B.4 A correction to §3.3's geometry (found by the reader's check, before any row)

"A level board on the face reads the face's cross-slope, atan(tan θ sin ψ)" holds for the rail measured against the
horizontal through ĥ (`held.py`'s `railH`, `prepareBank`'s datum): 16.943° at θ 20.4°, ψ 55°. Measured in the face's
own frame (`railF`, about ĥ in the face's plane) a level board reads 17.271° there. The reader prints both; P1b-7 is read
on `railH`, as its numbers were written.

## Amendment C (11:06 UTC, after reading A0's seed 1 with the tap; before any D6 row)

### C.1 What seed 1 showed, and a correction to the yaw reading (made after reading rows: said so)

- **The registered yaw moments are about the world's up, and on a board rolled onto the face that axis mixes in the
  pitch.** At placement (ψ 50 tall, 15 bots, t = 0) the hull reads +32 N·m and the rider −35 N·m about the world's up,
  total −4; the board sits 17° over on the face, and the rider's weight 0.19 m behind the board's centre of mass is a
  pitch moment whose share on the world's up is sin 17° of it. **The reader now also gives each moment about the face's
  normal n̂** (and the board's own normal): from the three ledgers, which book the same sources about the world's up
  (Y), the board's long axis (R) and its lateral axis (P), the moment vector per source is M = −P x̂_b + b ŷ_b + R ẑ_b with
  b = (Y + P x̂_b·ŷ − R ẑ_b·ŷ) / (ŷ_b·ŷ), then M·n̂ × dir (+ raises ψ). The world-up columns stay, as registered.
- About n̂, A0 seed 1 (15 bots a cell, p50): at placement every term is within ±3.5 N·m. By 0.25–0.5 s **the rider's
  term is −10 to −15 N·m (toward downhill) in every cell, the fins +10 to +13 (toward the turn), the hull within ±1.2**,
  the total −0.2 to −3.1; at 1.0 s the rider −25 to −40, the fins +20 to +35. P1b-2 (the fins' moment downhill, the
  rider's toward the turn) reads the other way on this seed. Not final: seeds 2–3 to come.
- The balance's twist (`twAct`, the hips' torque on the upper body through the motor lag, the rider's sign; its bound
  100 N·m, `limT`) is −28 to −34 N·m at 0.25 s, −58 to −74 at 0.5 s, −80 to −93 at 1.0 s, held-seconds p50 −93 to −95,
  while the stick asks the turn up (+). In `AttachedRider`'s yaw coupling the board takes `+active` about the leg
  (`tb.spring = tb.active + …`, the kick `gain · h · tb.spring`), so a negative twist turns the board's nose the
  heading's negative way: downhill for these bots (`direction` +1). **[I]: the balance's twist is a counter-steer held
  at its bound, and it is the rider's downhill moment.** The rider's term is a residual (the twist's kick, the lower
  body's yaw inertia, the feet's push across times its lever); the feet's push across the heading is 8–17 N at 0.25–0.5
  s, about 3 N·m at its 0.18 m lever, so the twist is the only large candidate.
- §3.3's (c) compares the ask (`leanAsked`, the balance's reference, from the world's vertical) with `bank` (the body's
  lean from the world's vertical): the same frame, checked against the controller's own state (its reference `rf[1]`
  tracks `ask`; its estimate `pd[1]` tracks `bank` once its 0.1 s line has filled). At placement the body is square to
  the face, `bank` −16.7 to −18.0°.

### C.2 D6, the twist's counter-steer removed (probe-only)

- **What**: `held-probe.ts --twist-side up`: on the held-line bots only (never the S-lines), each control tick's twist
  command is clamped to the turn's side: the controller's `u[1]` (the rider's `heldTwist = −u[1]`) to ≤ 0, so the hips
  may twist the board toward the turn but not against it. The clamped value is written into the controller's own sent
  command and its command history, so its estimate is fed what was sent (as its own clamps are). The S-lines in the same
  run are untouched: **D6's control is that its `slines` equal A0's at zero tolerance on each seed**.
- **Predictions, if the counter-steer is what turns the board down**: the board's own yaw over 0–0.5 s shrinks by half or
  more (A0 seed 1: −12°); the rider's moment about n̂ over 0.25–0.5 s is ≥ −3 N·m p50; ψ_H holds within 10° of the ask to
  1.0 s on most tall bots. **But the board then stays flatter** (the counter-steer is how the lean comes in; lean-speed's
  ankle alone leans 1.1–1.8× the shipped design at best on flat water), so I expect ψ_W, the course through the water,
  to leave the line at about the same time by slip: the exits move from (a) to (b), and the held ψ (3.9j's, on the
  heading) rises 10° or more while the passes (on the share and the speed) change by less than 5. Falls: fewer balance
  falls before 1.2 s in the tall cells (the counter-steer is at the bound when they fall), more `wave` or slide-outs later.
- **Reading**: the counter-steer is named the board's downhill yaw [M] if D6 halves the own yaw over 0–0.5 s in at least
  three of the four cells. Whether the line then holds or slides is the next layer, read on ψ_W and the forces across.
- **Runs**: seeds 1–3, today's water, with the tap, `jobs5.txt`, after stage 2's starts (its own bundle
  `bin/held-probe-d6.mjs`, `build.sh d6`).

## Amendment D (11:56 UTC; first committed with "12:00", a slip corrected here): the phase-2 arms, proposed for review (none built, no row of any arm exists)

Registered before any arm is built or run, from phase 1's readings (README). One new switch, **`?upTurn=`**, off by
default, read by the dev address only and pinned off in online rooms (as every step's switches). Each arm runs on 1a
(the S-line from his catch, `hisway:sline`, Big vb, seeds 1–3), on 1b's held line (C1, today's water, the tap) and on the
stability report (quick after each change, full before review).

**What they answer.** The S-line's first up turn throws him to the inside at speed: of the 15 rides that reach it, 8
fall within 1.7 s of its start (0.65 s p50), all balance, at 11.5–12.2 m/s through the water; over the last 0.6 s the lean
runs 21° → 59° toward the turn against an ask of 50°, while the board's own yaw rate rises with the lean's demand
(g·tan(lean)/v) to 46°/s and then falls (37, 37, 22°/s) as the demand climbs to 54–77°/s. The arms keep the lean asked
within what the board carried at that speed. They do not answer the held line's first second (the bench's start, [I]),
and whether the board's pull at a deep rail at 9.5–12 m/s is right is a water question (3.8x/3.8y), not theirs.

1. **`upTurn=ceiling`** (no new motor; an existing ask narrowed, not widened): the stick's lean ask is held to
   L(v) = 50° up to 9 m/s through the water, falling linearly to 42° at 12 m/s and 42° above (42° = atan(v·ω/g) at
   12 m/s with ω 0.75 rad/s, the yaw rate the board held before the falls). Below 9 m/s it is today's game, bit for bit.
2. **`upTurn=pace`** (no new motor; an existing pace narrowed): the lean asked's pace (`leanPace`, `LEAN_IN_RATE`
   1.4 rad/s) × k(v), k = 1 up to 9 m/s through the water, 0.5 at 12 m/s and above, linear between; the ask's ceiling
   unchanged. Below 9 m/s, today's game bit for bit.
3. **`upTurn=push`** — **a new motor: his call.** At the stick's press, for 0.3 s, the legs push the board across the
   deck toward the outside of the turn (the body reacted inward), bounded by the feet's grip, and the twist sent against
   the stick bounded at 30 N·m while it acts: the surfer's lean-in without the bicycle's counter-steer (ruling 29 §2's
   "a direct weighting of the rail toward the lean may be the honest form"). Not built or designed further until he
   rules.

**Predictions** (against A0 on the same rides; 1a's numbers are A0 `hisway:sline` over 19 rides, 15 reaching an up turn):

| | held ψ p50, each of the four cells | 1a: falls within 1.7 s of the first up turn (of 15) | 1a: the first up turn's heading change by 1.2 s, rides standing in both | 1a: turn pairs (9) and their ground speed kept (0.70) | 1a: standing at tS 3 s (9 of 19) |
| --- | --- | --- | --- | --- | --- |
| `ceiling` | within ±2° (the line runs at 6–10 m/s and its lean never passes 20° in the first 2 s) | 2–5 | −1 to −6° | 11–15 pairs; 0.72–0.80 | 11–14 |
| `pace` | within ±2° | 3–6 | −3 to −8° | 10–14 pairs; 0.71–0.78 | 10–13 |
| `push` [I, wide] | +4 to +12° (the start lean comes over without the downhill yaw) | 6–10 (the lean comes in sooner; the ceiling is today's) | +2 to +6° by 0.5 s | 8–12; 0.66–0.75 | 8–12 |

`ceiling` and `pace` trade turn for stability above 9 m/s; each reports both (falls and the heading change), per his
main objective. No arm changes a ride whose speed through the water stays under 9 m/s while the stick is held
(`ceiling`, `pace`): the stability report's rides that do so are predicted equal row for row.

## Amendment E (12:05 UTC, the coordinator's 12:03 note; before any E1 reading and any D7 row)

The arms of amendment D are held until E1 is read (the coordinator). No new runs for E1: it reads 1a's rows.

**Read before this amendment, said so**: on the 8 balance falls within 1.7 s of the first up turn (A0 `hisway:sline`),
the lean (`bank`), the board's roll (`roll`, not `rail`), the ask, the twist, the 3-frame yaw rate, g·tan(lean)/v_W, v_W,
`aSat` and the reserve at 0.6–0 s before the last standing step; and the medians of the own yaw against the lean's demand
in 0.25 s windows over every first up turn. Not read: the rail, the lag, the slip, the lateral forces, the fins' attack,
the roll ledger, the ringing.

### E1, the first up turns taken apart (reader `tools/upturn.py`)

- **The rides**: every first up turn (the first step with phase 1) of `hisway:sline` and `hisway:sline1`, A0 and A1,
  seeds 1–3 (`runs/sl`). A ride **falls in it** if its fall (`fellAfterStand`) comes before the turn's end + 0.5 s; the
  others (held) are the contrast.
- **Samples**: every 0.05 s (3 frames) from the turn's first step to its last standing step or the turn's end
  (the first step with another phase). The rider's sign throughout: + toward the turn (the stick's side at the first
  step).
- **Per sample**:
  - the lean (`o.bank`), the rail (`o.rail`, the board's roll against the water's up), **the lag** = lean − rail;
  - the lean's own rate (`o.bankRate`) against the controller's pace, `LEAN_IN_RATE` 1.4 rad/s = 80.2°/s; the ask's own
    rate beside it;
  - the yaw rate: the board's heading change over the trailing 0.1 s; **the demand** g·tan(lean)/v_W (v_W the `f` row's
    speed through the water); **G**: the board's horizontal acceleration over the ground (the `b` row's `vb`, trailing
    0.1 s) perpendicular to its horizontal velocity, toward the turn's centre, / g, beside tan(lean) (the demand in g);
  - each water force on the board toward the turn's centre (`b` row: `Ffin`, `Frl`, `Fp`, `Fb`, `Fam`, `Frad`, `Ffr`,
    `Ffro`, `Fsuc`, `Fbed`; world N) on that same horizontal unit;
  - **the slip**: β_W = the heading against the course through the water, the board's velocity less the water's (`vb`
    − `w`), + when the board slides to the turn's outside;
  - **the fins' attack (an estimate, said so)**: the rows carry no fin read (the held-line tap's `fa` is not in this
    probe), so the centre fin's attack is estimated as the slip β_W plus the yaw rate × the centre fin's lever behind the
    board's centre of mass (0.743 m: the fin 0.09 m ahead of the tail is 0.799 m behind mid-length, the centre of mass 0.056 m behind it, `scz`; first written as 0.80 m by a slip, corrected before any E1 row was read) / v_W, the side
    fins ±3° toe; against `FIN_STALL` 18°;
  - **the roll ledger** (`w` row, about the board's long axis, signed + rolling the board deeper onto the turn's rail):
    the water's righting (the sum of `qB`, `qP`, `qAm`, `qRad`, `qFr`, `qRail`, `qFin`, `qFro`, `qSuc`, `qBed`), the
    rider's (`qRid`: the ankle and the legs), the gyro (`qGy`), the total; the ankle's torque (`w.aT`) and whether its
    command sits at its bound (`o.aSat`); the feet's grip (`w.grip`);
  - **the ringing**: the period of the board's world yaw rate (`w.om`, every frame) between successive maxima, over each
    turn.
- **What gives first** (the rule), the first of these to fire, in time from the turn's first step:
  - **R-lean**: the lean's rate toward the turn exceeds 80.2°/s (the body leaning in faster than the controller's
    pace);
  - **a short pull**: over the trailing 0.2 s, the mean yaw rate is under 0.8 × the mean demand. It is **W** if the lag
    at that sample is 8° or less (the rail kept with the lean and the pull still fell short), **R-rail** if it is more;
    for R-rail the reader names by what, at that sample: the ankle at its bound (`aSat` 1), the rider's roll moment
    against the water's righting (which is larger), the grip.
  - None fires: "none". Counted per arm, script and outcome (falls in it / held).
- **If W names the falls (most of them, A0 `hisway:sline`)**, I stop and tell the coordinator before any arm.

### D7, the held line's start lean (probe-only; runs only because the coordinator's 45-minute test allows it)

- **What**: `held-probe.ts --start-lean plumb|half`, the held-line bots only (the S-lines are placed as today):
  - `plumb`: the bots are placed with the game's own `posture: 'plumb'` (`RiderPlacement`, step 3.1's placed start): the
    leg line measured along gravity, so the body starts plumb across and in pitch;
  - `half`: the same path, with the leg line measured along the unit halfway between gravity's up and the deck's normal
    (a wrapper on the rider's `standingBody.measure` and `bankOf` for the mount only, substituting that unit where the
    plumb path passes gravity's up): half the face's angle.
- **Its control**: the S-lines equal A0's at zero tolerance on each seed (`control.py sea`), as D6's.
- **Predictions, if the start lean drives the first second**: `plumb` halves the board's own yaw over 0–0.5 s (A0: −11.9
  to −13.2°) in at least three of the four cells; ψ_H at 1.0 s (the bots standing, fixed time; A0 22.2 / 31.1 / 28.3 /
  35.4°) 8° or more higher; the twist sent at 0.5 s smaller than 40 N·m against the turn (A0: 58–74); `half` between A0
  and `plumb` on the own yaw. Against it (step 3.1's note, "a start across a face had its bank run uphill"): more early
  balance falls to the inside on `plumb`.
- **Naming**: the start lean is named [M] if `plumb` halves the own yaw over 0–0.5 s in at least three of the four cells
  and `half` lies between A0 and `plumb` in at least three.
- **Runs**: seeds 1–3, today's water, the tap, `jobs6.txt`, as slots free under the cap.

## Amendment F (12:19 UTC, the coordinator's 12:14 note; before any row of seeds 4–5 exists)

### F.1 Seeds 1–3, as read

Amendment E's rule as registered named **W** (A0 `hisway:sline` falls 6 of 8, holds 6 of 7; `hisway:sline1` falls 6 of
7, holds 7 of 7; firing at t 0.00 s p50). Its trailing 0.2 s window, over a turn's first 0.2 s, reads the yaw from before
the press: it is **void as a reading of the turn**. The flaw is the rule's window, not the rows. In substance it is not
W: the pull per rail G/tan(rail) is about 1 in falls and holds alike, the fins' estimated attack peaks at 3.7° (p50) of
an 18° stall, the slip at 1.5°, and nothing reaches a bound (the coordinator accepted this at 12:14). On seeds 1–3 the
falls-against-holds contrasts (the lean's rate, the lag at the same lean, the speed at the start, the peak lean, the
falls' ends) are **[M], read after the rule**; the story, the rail held back by the lean's pace and then the lean past
the ask (R-rail then R-lean), is **[I]**. No corrected rule is applied to seeds 1–3.

### F.2 The corrected rule, applied blind to seeds 4–5

- **The rides**: every first up turn of `hisway:sline` and `hisway:sline1`, A0, seeds 4 and 5. A1 is A0 on every first up
  turn (it acts only on a reversal): checked, not assumed (F.3); if it differs it is read on its own.
- **Falls in it / held, the samples, the signs, every per-sample measure**: as amendment E.
- **What gives first**: amendment E's rule with the **window inside the turn**: only samples from t ≥ 0.20 s, so every
  trailing 0.2 s mean lies inside the turn. R-lean, a short pull (W if the lag ≤ 8°, else R-rail, by what), as E.
  (Known from seeds 1–3: the short pull fires at the counter-steer dip in holds too, so this rule alone does not tell
  falls from holds; the contrasts below do.)
- **W in substance**: G/tan(rail), p50 of the samples at 0.3–0.5 s with a rail over 10°. W is named in substance if the
  falls' value is under 0.8 **and** under the holds' by 0.15 or more.
- **The contrasts** (A0, both scripts pooled, falls against holds; seeds 1–3's values, read after, in brackets):
  - **C1**, the lean's own rate, p50 of the samples at 0.1–0.5 s: falls ≥ 1.5 × holds (sline 56 / 18, sline1 43 / 32 °/s);
  - **C2**, the lag at a lean of 30–45°, p50 of those samples: falls − holds ≥ +2.5° (+3.8, +4.2);
  - **C3**, the speed through the water at the turn's first step, p50: falls − holds ≥ +0.5 m/s (+1.2, +0.9);
  - **C4**, the peak lean, p50: the falls' above the ask (50°), the holds' under it (58 / 43, 56 / 36);
  - **C5**, the falls' ends: at the last standing sample the lean 45° or more with the rail 12° or more behind, on 60 % of
    the falls or more (11 of 15).
  - **The contrast holds out of sample** if C1, C2 and C3 each hold. Each is reported with its n; a group of fewer than 3
    rides is description only, and a contrast that cannot be judged is said so.
- The verdict is reported whatever it is, including that the contrast does not hold.

### F.3 The runs and their control

- `sline-probe.ts` (1a's bundle, unchanged), A0 and A1 in one process a seed, seeds 4 and 5, Big, 12 periods, from the
  worktree root; `jobs7.txt`, under the cap with 1c and D7.
- **The control**: each S-line's rows before its drive starts equal the same wave's `hisway` rows at zero tolerance (the
  second half of `control.py hw`, run with the file against itself, the first half then trivial, said so); and A1's
  rows equal A0's on every first up turn up to its end (a check in the reader, reported).
- Seeds 4–5 also add to phase 2's ready line; their 1a table is given beside seeds 1–3's, not pooled into it.

### F.4 The mechanism (the coordinator's item 4; rows only, description, no rule; seeds 1–3 read after, 4–5 fresh)

Over every first up turn, A0, both scripts:
- the lean's rate (p50 at 0.1–0.5 s) against the speed through the water at the turn's first step: the per-ride pairs and
  1 m/s bins;
- the counter-steer dip: over 0–0.3 s, the board's yaw rate (0.1 s) most away from the turn, the heading lost away from
  it, and v·ω there (v_W × that rate, in g), against the speed;
- the face's slope under the board at the turn's first step (`b.sl`, the angle from level and its part across the
  heading);
- the speed the balance is fed (`b.kSp`) against v_W and v_G there, and the schedule's clamp (`SCHEDULE_SPEEDS` 4–12 m/s,
  `blend` clamps the speed to it: `predictiveBalance.ts`);
- the balance's own forward run (`b.kB`, its bank 0.10 / 0.15 / 0.20 / 0.25 s ahead with this tick's asks held) against
  the lean reached at those times.

## The coordinator's amendments 2 and 2b to 1c (sent 12:30 and 12:31 UTC; recorded 12:33 UTC, before any row they define)

**Why** (the coordinator): Vicente said "Yes, measure it". A reader is measuring real lean speed by hand, frame by
frame, in turns filmed from behind and above (clips 12, 10, 5, 6, 2). It is not told the game's numbers and this round is
not told its numbers; the wave track compares them. These replace the 12:24 note's "drawn lean".

**Already read, said so**: after the 12:24 note, the gauge's `lean` (the ankles' middle to the neck) and `trunkTilt` (the
spine's base to the neck), from the world's vertical, beside the physics' bank (`o.bank`) on A0's and A1's up and down
turns, seeds 1–3, at the press, +0.1 s, +0.5 s and as the mean rate over 0.1–0.5 s (`tools/bodylean.py`, e648d8b1). No
measure below has a row yet.

### 2.1 The run

`sline-probe.ts` with `BODY=on`, its body tap extended (`body-measure.ts`, probe-only), A0 only (the variant `b2/A0`),
Big, seeds 1–3, then 4–5 if the queue reaches them before the hand-back; queued after D7 and F's seeds 4–5 (1c stays
last). Its controls: the ride's rows equal 1a's (`control.py same`, as 1c.4), and every key of the first body run's `k`
rows equal in the new run's (the tap only adds keys).

### 2.2 The measures, every 1/60 s standing, in the plane square to the board's horizontal heading (a camera straight behind)

The plane: the board's nose direction projected on the level, `ĥ`; the lateral unit `l̂` = the level unit square to `ĥ`
on the rider's toes' side; the world's up `û`. An angle in the plane is atan2(v·l̂, v·û), + toward the toes (the reader
turns it + toward the turn: × +1 on a toes-side turn, × −1 on a heels-side turn).

- **Body lean** (`bL`): the drawn skeleton's feet midpoint → its shoulders' midpoint. The feet midpoint: the mean of the
  two ankle joints and the two toe-base joints (`mixamorig*Foot`, `*ToeBase`, the gauge's `ankle` and `toe`), the soles'
  stand-in; the shoulders' midpoint: the two shoulder joints (`mixamorig*Arm`, the gauge's `shoulder`), not the neck.
- **Trunk lean** (`tL`): the hips' midpoint (the two hip joints, `mixamorig*UpLeg`, the gauge's `hip`) → the shoulders'
  midpoint.
- **Board roll** (`bR`): the board's line across, rail to rail (its x axis), from the world's horizontal in the plane:
  atan2(−a·û, a·l̂), a the board's axis toward the toes' rail; + the toes' rail down.
- **The body line's fore-aft angle** (`bF`): the same body line (feet midpoint → shoulders' midpoint) in the vertical
  plane containing ĥ: atan2(v·ĥ, v·û), + toward the nose.
- **Beside them, the physics** (`pL`): the physics' seven points, the feet's midpoint (`leftFoot`, `rightFoot`) → the
  `torso` point, in the same plane; and the physics' bank (`o.bank`, the run's own rows) as it is.
- **And the gauge's `lean` and `trunkTilt` as they are** (from the world's vertical toward the toes' level direction), so
  the size of the gap between the definitions shows.

### 2.3 The rates and the onset (reader `tools/bodyrate.py`), per turn

- **The turns**: A0's S-lines (`hisway:sline`), every up and down turn, by outcome: **falls** if the fall comes within the
  turn or within 0.5 s of its end, else **held**. A1 equals A0 on the first up turn (checked in 1a's rows).
- **The sampling**: 60 Hz as recorded; **30 fps** every second frame from the stick's press; **25 fps** linear
  interpolation at the press + k/25 s. All the rules below at each rate.
- **The smoothing**: a centred running median of 5 samples at 60 Hz and of 3 samples at 30 and 25 fps, used only to
  locate the peak and the start of the rise; every value and crossing is read on the unsmoothed series.
- **The peak** (each measure): the largest smoothed value toward the turn from the press to the turn's end + 0.5 s or the
  last standing sample, whichever is first; its value the unsmoothed value at that sample. **Cut** if the fall cuts the
  turn (falls, above): then it is the lean at the fall.
- **The onset (amendment 2b), on the body lean `bL`**:
  - the start of the sustained rise: the last local minimum of the smoothed body lean before its peak (a sample no higher
    than the 2 samples either side at 60 Hz, 1 at 30 and 25 fps), searched from the press − 1.0 s, among those at least
    5° below the peak; none, no onset;
  - the baseline: the median of the unsmoothed body lean over the 0.3 s ending at that start;
  - **the onset**: the first time after the start that the body lean crosses the baseline + 5°, linearly interpolated;
  - **the time to the peak**: the peak's time − the onset, and the peak's time − the press;
  - **the 10–90 % rise**: the first crossings after the start of the baseline + 10 % and + 90 % of (peak − baseline),
    interpolated; the rise time between them; the mean rate over it, 0.8 × (peak − baseline) ÷ the rise time.
- **For each of the body lean, the trunk lean and the board roll** (and beside them `pL`, `o.bank`, `lean`, `trunkTilt`):
  the steepest rise over windows of 0.1, 0.2, 0.3 and 0.5 s (n = the nearest whole number of samples at the rate, the
  actual window given), from the press − 0.5 s to its peak; its peak and cut mark; the time to its peak from the press
  and from the body lean's onset.
- **Reported**: p50 (p10–p90) by turn type and outcome at each rate, and the per-turn rows; seeds 1–3, and 4–5 apart if
  run.

## Amendment G (13:27 UTC, the coordinator's 13:13 note; before any arm row; the off control is running): phase 2

Phase 1 was accepted at 898e7dad. The arms are the README's table ("The arms proposed for phase 2"), with its predictions
for seeds 1–5 as written there (registered with it, before any arm existed). This amendment registers how they are built,
run and read. Nothing here changes a prediction.

### G.1 The switch as built (82077389, then f1f70d90: two faults found on review before any report or row, said so)

`?upTurn=rail|speed|ceiling` (`upTurnSwitch`, `PhysicalMode.ts`; `AttachedRiderOptions.upTurn`). It is read only as those
three values, by the dev address only, and pinned off in the online rooms (`main.ts`). Off, nothing is read or written.
`src/physics/upTurn.test.ts` checks this:
- the parse and the pin;
- off: the 16 recorded rides of `hipLead.test.ts` match frame for frame;
- `rail`: the straight rides match today's;
- `speed` and `ceiling` at 8 m/s: each ride equals off's.

Each arm narrows an existing command or ask. None adds a motor or a force, and none widens a bound.

- **`rail`**, on every substep (`upTurnAnkle`, after the ankle's command `lean` is clamped as today):
  - The side is the sign of the lean asked while the stick is past STEER_DEADBAND, else 0.
  - A **lean-in** is a run of substeps with a side set and the body's bank rate toward it above 20 °/s.
    - The bank rate is `bank.rate`: the bank's change over the substep, the vestibular rate, undelayed.
  - On a lean-in's first substep, side × `lean` is latched. On each of its substeps, side × `lean` is held to the latch + 2°.
    - In the rider's sign, `lean` > 0 toward a side holds the deck flatter than the body toward it.
  - The lean-in ends when the rate falls to 20 °/s or below, the stick centres or the side changes. The cap then lets go,
    and the next lean-in latches again.
  - The result is clamped to `lean`'s own bounds (the reach and the rail's bite).
  - The hip's demand (`SWING_SERIES` × the command past HIP_SHARE) is computed from today's `lean`.
  - The predictor is still fed its own command (`raw`), so the cap overrides the balance outside its model.
  - Fault fixed in f1f70d90: 82077389 latched once a press. The README's "its value when that lean-in began … lets go when
    the lean stops coming in" means once a lean-in.
- **`speed`**:
  - Where `lean` holds the deck flatter than the body on the body's own lean side (sign `lean` = sign `bank.angle`), it
    is × k(v). The arm does nothing else.
  - k(v): 1 up to 10 m/s, linear to 0.3 at 12 m/s, 0.3 above.
  - v is the speed the balance was fed on its last tick: the board's velocity along its heading less the water's flow,
    every CONTROL_STEP.
- **`ceiling`**:
  - The lean is held to L(v): 50° up to 9 m/s, linear to 42° at 12 m/s, 42° above, with v as for `speed`. Two places:
    - the lean the schedule's rail is solved from (both passes of the pull loop);
    - the lean the predictor is asked, after the plan, `leanMetres` and edge hooks, just before `predictor.tick`.
  - Fault fixed in f1f70d90: in 82077389 the loop re-read the raw ask.
  - The stick's own ask (`leanAsked`) is untouched: the drawn body, the hip and the read-outs see today's.
- **The read-out**: `upTurnProbe` (`act`, `n`, `base`, `k`, `cap`, `v`). The probe writes it as `ut` in the `o` row, on a
  rider with the switch only.

### G.2 The off control (first; nothing else runs until it passes)

- The quick report from f1f70d90, switch in and off (`npm run report:stability -- --mode quick`), into
  `<scratch>/39q/rep/quick-off`.
- It is compared with the reference `<scratch>/rlg-report/quick-off` (3f96de53, whose `src` equals 898e7dad's) by
  `tools/repcmp.py`: every ride file row for row and every `rides.jsonl` field, at zero tolerance.
- Only the wall-clock is left out: the `done` row's `seconds`, `times.json`, the logs, and `report.md`'s times.
- If it differs, I stop and report: the gate file reads `skip` and no arm job runs.
- The report's bundles from this build (`dist/scripts/stability-{report,ride}.mjs`) are copied to `<scratch>/39q/rep/`.
  Every later report and label uses them.

### G.3 The runs (`jobs-p2.txt`, `tools/queue.py`, the caps file before every start)

- **Bundles**: `bin/up-probe.mjs` and `bin/held-probe-p2.mjs` (`tools/build.sh p2`), from this amendment's commit.
  - The only probe change since phase 1 is `upTurn` in the two probes' `RIDER_KEYS`, plus the `ut` read-out.
- **1a, the S-lines**:
  - Variants A0, R (`&upTurn=rail`), S (`speed`) and C (`ceiling`), one process a seed; seeds 1–5, Big `vb`, 12 periods.
  - Scripts `hisway`, `hisway:sline`, `hisway:sline1` (`@1,8`), with `BODY=on`, so 1c's body rows (amendments 2/2b) come
    from the same rides.
  - Control: A0's rows equal phase 1's `sl/A0` rows, every row kind, at zero tolerance, with only the variant's name
    left out.
- **The five benches**: b1 (`@1,5`), b2 (`@2,6`), rb1 (`@1,5`), rb2 (`@2,6`) and hw (`@1,8`).
  - The work order's scripts: the single steers and twin; the reversals and twin; his way's six.
  - A0, R, S and C in one process a bench and seed; seeds 1–3, then 4–5.
  - **No A1 combinations.** The 13:13 note says "A1 not needed". The brief's "with and without A1" is set aside, for the
    coordinator to call.
- **The quick report for each arm** (`--extra '&cueLater=on&plantFloor=6&legTwist=braced&upTurn=<arm>'`), each run alone.
- **G4**:
  - `held-probe-p2` with `--extra '&upTurn=<arm>'` on today's water, seeds 1–3, Compress and tall as phase 1's C1.
  - A0 is phase 1's `bots/A0/today_s1–3`. Control: A0 seed 1 rerun on the p2 bundle equals phase 1's at zero tolerance.
- **Seeds 6–7**: only after amendment H registers each arm's predictions for them. A0 and the arms run the S-lines.
- **The full report**: only for an arm that meets S1–S4, G1, V1 and V2 on seeds 1–5, with switch on and off.

### G.4 The readers and the lines

- **Labels**: the report's own cause rule (`tools/label.sh`, `--reuse`, seeds 1–3) and `tools/label_py.py` (4–5).
- **S1–S4, G1, V1**: `tools/lines.py` on each bench (TURN_FOR 1 on b1, rb1 and hw; 2 on b2 and rb2), each arm against A0
  on matched rides. **G3**: `tools/turnback.py` on rb1 and rb2, reported.
- **CLAUDE.md's regressions**: `tools/regress.py` on each bench and `tools/report.py` on each quick report against the off
  control's. Each regression is listed and explained.
- **V2**: `tools/sline.py` on 1a. The paired ground speed at tS 5 and tS 8, and the time above 0.3 of the face, are
  higher than A0's on the median.
- **The first up turns**: `tools/upturn.py --from 0.2` with arms named (`--arms`), each arm's own first up turns.
  - Registered window: a fall in the turn or within 0.5 s of its end.
  - Falls 0.5–1.0 s after the end are listed apart (the coordinator's reader counted s2 `sline1` wave 12, 0.517 s after,
    as a fall).
  - Also from upturn.py: the lag at a lean of 30–45° (falls and holds); the lean's rate at 0.1–0.5 s by the 1 m/s bins of
    F.4 (11–12 m/s for the predictions); the heading change by 1.2 s.
- **From sline.py**: turn pairs and their ground speed kept; the up turn's heading change and its time to the ask.
- **The trunk** (`rail`'s and `speed`'s prediction): `tools/bodyrate.py`'s peaks of the body lean, the board roll and the
  trunk lean on the first up turns that fall, from the `BODY=on` rows.
- **`rail`'s exit check**: on b1, the Compress rides matched with A0, the rail toward the steer at tS 2.25 (the release +
  0.25 s, `o.rail`). The paired median (R − A0) must lie within ±2°. Other stances are reported.
- **`speed`'s falls to the outside**: on each bench and on 1a, the balance falls with the body banked more than 10° away
  from the stick's side on the last `o` row (`regress.py`'s rule), arm against A0.
- **G4** (`tools/held.py`), reported only: the held ψ p50 at 60° by stance, the lines passing, and no stance lower.
- **Judgement**: each arm is judged on stability (falls, reserves, S1–S4) and on agility (heading change, G1, speeds, V1,
  V2), side by side. `ceiling` trades turn for stability, and its row says so.

### G.5 The off control passed (13:33 UTC), and two keys left out as wall-clock (13:34 UTC, before any arm row was read)

- `tools/repcmp.py` on `<scratch>/39q/rep/quick-off` (f1f70d90, switch in and off, 13:22–13:32 UTC) against
  `<scratch>/rlg-report/quick-off`: **equal**. That covers 28 files and 5894 rows, and every `rides.jsonl` field; `report.md`
  differs only in its wall-time line (10.6 against 10.4 min).
- The first comparison differed in one key only, on each ride file's `control` row: `spinUp`. In
  `scripts/stability-ride.ts` that key is `(Date.now() - wall) / 1000`, the seconds the sea's spin-up took, so it is
  wall-clock. It is left out with the `done` row's `seconds`. The same two keys, and the run's own names (`variant`,
  `variants`), are left out by the S-lines' control (`tools/p2ctl.py`).
- The gate opened at 13:33 UTC. The report bundles from that build are frozen in `<scratch>/39q/rep/` (their sha1 in
  `bundles.sha`).
- **The readers added** before any arm row was read:
  - `tools/p2up.py`: the first up turns per arm, on `upturn.py`'s own turn reader. On phase 1's rows it gives A0 29 turns,
    15 falls, a lag of 11.0 / 7.0° and a lean rate of 56 °/s at 11–12 m/s, as phase 1.
  - `tools/p2ctl.py`: the S-lines' control.
  - `tools/exitchk.py`: `rail`'s exit check.

### G.6 A1 with a passing arm (the coordinator's ruling, recorded 13:38 UTC; no arm row read yet)

- The lines stay against A0, today's game, and the benches have no A1 combinations.
- His ride build carries A1 (`&reverseDip=sink-pace-compress`). So **any arm that meets S1–S4, G1, V1 and V2** also runs
  combined with A1 before the hand-back:
  - the S-lines on seeds 1–5, against A0 and A1 alone;
  - the benches on seeds 1–3, against A0 and A1 alone.
  - In the S-line the down turn after the first up turn is a reversal, so A1 acts there.
- That combination's predictions are registered before its rows (an amendment of their own). The report says whether the
  pair keeps the arm's gain and A1's.

## Amendment H (14:05 UTC): predictions for the held-out seeds 6–7, registered before any row on them exists

Seeds 6 and 7 have no row in this round, in any arm or in A0. The S-lines run there as G.3's 1a: A0, R, S and C in one process a seed, Big `vb`, 12 periods, `BODY=on` (`jobs-p2b.txt`).

**What these predictions rest on:** 1a's seeds 1–5, read with `tools/p2up.py`. In first up turns that fall (of 42), A0 has 20, `rail` 22, `speed` 17 and `ceiling` 18. On seeds 4–5 alone every arm has A0's 5 of 13. The lean's rate at 0.1–0.5 s, p50, at ≥ 11 m/s: 54, 50, 16 and 38 °/s. The lag at a lean of 30–45° in the falls: 10.8, 10.7, 10.4 and 10.5°. V2 was met by no arm on seeds 1–3.

Each arm is predicted against A0 on the same rides. "Δfalls" is the arm's falls minus A0's.

| | first up turns that fall | the lag at a lean of 30–45°, falls / holds (p50) | the lean's rate 0.1–0.5 s at ≥ 11 m/s (p50) | V2 (paired medians, ground speed at tS 5 and 8, time above 0.3) |
| --- | --- | --- | --- | --- |
| A0 | 35–60 % of the first up turns (about 14–20 turns on two seeds); almost every turn pressed at ≥ 10.7 m/s falls | 10–12 / 6.5–8° | 40–60 °/s, if three or more turns start there | (the base) |
| `rail` | Δfalls 0 to +2 | within ±0.5° of A0's | within ±6 °/s of A0's | not met (each median 0) |
| `speed` | Δfalls 0 to −2 | falls 0 to 1° below A0's | 20 °/s or less | not met |
| `ceiling` | Δfalls 0 to −2 | within ±1° of A0's | 0.6–0.8 × A0's | not met |

On the trunk (`BODY=on`, `hisway:sline`'s falling first up turns, if three or more):
- `speed`: the body lean's peak 3–10° below A0's and the board roll's peak 3–8° above A0's;
- `rail` and `ceiling`: both within ±3° of A0's.

## Amendment I (14:07 UTC, the coordinator's ruling of 14:06): no arm can pass; the runs cut

Recorded before any further row is read. The b1 rows (seeds 1–3, still running) and the quick reports have not been read.

- **No arm can pass.** The full report's gate (G.3) needs V2 on seeds 1–5, and no arm meets V2 on 1a: every paired
  median is 0. So there is no full report and no A1 combination (G.6).
- **Kept:**
  - b1 on seeds 1–3, running when the window began. Its lines and `rail`'s exit check are read as registered.
  - The S-lines on seeds 6–7, as amendment H.
  - The three quick reports, one per arm, each run alone. They are the standing rule's evidence and the broad check for
    side effects.
- **Dropped:** b1 on seeds 4–5; b2, rb1, rb2 and hw on every seed; G4. None of them can change any arm's verdict.
- **The job list** is now `jobs-p2c.txt`. Its queue starts when the caps file reads "4 8" again.
- **The hand-back:**
  - the verdict on every registered line;
  - the mechanism corrected;
  - the next test proposed with its predictions, from the A0 rows already run.

## Amendment J (14:33 UTC, the coordinator's 14:32 note): `speed` on his way and on the turn back, before any row

`speed` is the one arm with a stability gain on b1 (Compress balance falls 18 → 5 of 38), and it costs turn there (G1
−1.48°; Compress peak yaw toward the steer 27 against 33 °/s). This amendment asks whether that trade holds on his way
and on the turn back (his complaint 3). No row of either bench exists for any arm.

- **The runs** (`jobs-p2d.txt`): hw (`@1,8`) and rb1 (`@1,5`), seeds 1–3, Big `vb`, A0 and `speed` only, one process a
  bench and seed. These are the jobs-p2.txt lines with R and C taken out. They run beside the 6–7 S-lines, before the
  quick reports, under the caps; `stop.sh` kills them like any other job.
- **The readings**, as on b1:
  - labels: `tools/label.sh` (the report's cause rule);
  - `tools/lines.py` with TURN_FOR 1: S1, S2, G1 and the peak yaw toward the steer in Compress;
  - on rb1, G3 (the turn back): `tools/turnback.py`;
  - `tools/regress.py` with the side of each fall.
- **Already read, before this amendment, so it is not a prediction:** the "delayed" test on 1a (14:33 UTC,
  `tools/` inline, A0's 14 first-up-turn falls whose lean runs past the ask; phase 1's other 6 end classes set aside).
  The press to the fall, paired with A0: `speed` +0.50 s (median; +0.28 to +0.88, later on all 14), `ceiling` +0.23 s
  (+0.10 to +0.68, all 14), `rail` +0.00 s. Under `speed`, 1 of the 14 falls 0.52 s after its turn's end, so outside the
  registered window. The other 13 still fall in it.

**Predictions, `speed` against A0 on matched rides, seeds 1–3:**

| | hw (his way: `hisway` and its four steered scripts, Compress) | rb1 (the reversals, four stances) |
| --- | --- | --- |
| balance falls on the steered rides | 25–70 % fewer | Compress 20–60 % fewer |
| falls to the outside | no more than A0's + 2 | no more than A0's + 2 |
| S2: rides lasting with A0 that fall | 0–4, after the release | 0–4 |
| G1: Compress heading toward the steer at tS 2.5 (paired median) | −0.5 to −2.5° (G1 missed) | −0.5 to −2.5° |
| peak yaw toward the steer, Compress | 3–8 °/s below A0's | 3–8 °/s below A0's |
| G3: the Compress turn back | – | 0.03–0.20 s slower on the median; the heading the new way at +0.5 s 0.5–3° less (G3 not met) |
| V1: paired speed through the water at tS 3, 4 and 5 | within ±0.1 m/s | within ±0.1 m/s |

## Amendment K (15:49 UTC, the coordinator's 15:45 note): phase 3, the schedule's rail cap at 12, 16 and 20°, before any row

Phase 2 is accepted at 3f942097. Phase 3 is its proposal B: a probe-only grid of the balance's schedule cap
(`SCHEDULE_RAIL_CAP`, 12° today; the rider option `balance.railCap`). It is a diagnostic with an open cause: judged, not
tuned. No `src` change, so no stability report this phase. No row of any C exists.

**Read first (prior attempts):**
- 3.2m's grid (`3.2/README.md` Part 12 §4, `3.2/results/turn-capgrid-32m.jsonl`): one full-stick turn at 7.7 m/s on flat
  water, and the turn pair. Caps 9–13° are a plateau with no bottom-turn fall; 15° brings 2 bottom-turn falls back; at 20°
  the board spins out (peak yaw 280–318 °/s); at 25° and above the turn goes slow and the rider falls sooner. It was never
  swept at 10–12 m/s or on this wave.
- How the Surfer Moves (line 1383): 3.6t's picture "fades to today's by the 12° cap", and the schedule's rail sits at the
  cap through the steer.
- **Found reading the source, before any row:** the rail's plant (`RAIL_PLANT`) is measured at 5, 7 and 9 m/s and held
  outside them (`railCorrection`, `railPull`), at rails to 40° (`railLimit`). So at 10–12 m/s a design at a rail of 16 or
  20° is the 9 m/s table's. The pull there is 0.76–0.78 at rails of 30–40°, so the schedule's own rail for an ask of 50°
  is far past 20° (atan(tan 50° / 0.77) ≈ 57°, held to the table's 40°) [I]: the cap should bind at 16 and 20 as it does at 12.
- **Read from phase 2's A0 rows before this amendment** (they are C = 12's): the schedule's rail (`b.kRail`) reaches 12°
  on 18 of 19 `hisway:sline` and 18 of 19 `hisway:left` rides (seeds 1–3), and on none of the 19 no-stick `hisway` rides
  of 1a or hw. Each ride's peak yaw rate (`f.yaw`, absolute, standing, up to 0.25 s before a fall): over 200 °/s on 0 of
  78 S-line rides, 0 of 95 hw rides and 2 of 228 b1 rides; p90 142, 106 and 106 °/s.

### K.1 The build and the controls

- **The probe** (`sline-probe.ts`, bundled as `<scratch>/bin/cap-probe.mjs` from the commit that carries this amendment):
  a variant's extra may carry `&railCap=C`. The probe reads it (the game's address parser ignores it) and writes
  (C × π) / 180 into each of that variant's riders' own `railCap` field, right after the session is made and before any
  step. That is the value the constructor sets from `balance.railCap`; `RideSession` does not pass `balance` through, and
  the field is read only in the steps. Without `&railCap` nothing changes. This replaces the env `BALANCE` read the note
  names: a variant's own cap lets the three Cs ride one sea per seed, as phase 2's arms did.
- **Control 1:** C = 12's rows equal phase 2's A0 rows at zero tolerance, row for row and key for key, on every bench and
  seed run (S-lines 1–5, hw 1–3, b1 1–3). Left out: `variant`, `variants`, the `done` row's `seconds`, the `control` row's
  `spinUp`, and `&railCap=12` in the `control` row's `search` (`tools/p3ctl.py`). Nothing is read until it passes on the
  seeds it covers.
- **Control 2:** on every ride whose schedule rail stays below 12° throughout at C = 12, the C = 16 and C = 20 rows equal
  C = 12's (the cap never binds there).

### K.2 The runs (`jobs-p3.txt`, `tools/queue.py`, the caps file before every start; `stop.sh` covers them)

- `vb` Big, his address and build as phase 2. Variants `<bench>/C12=&railCap=12`, `C16=&railCap=16`, `C20=&railCap=20`, one
  process a bench and seed:
  - **primary**: 1a's S-lines (`hisway`, `hisway:sline`, `hisway:sline1`, `@1,8`), seeds 1–5 (no body tap); hw (`hisway`,
    `hisway:left|right|rev|revR`, `twin`, `@1,8`), seeds 1–3;
  - **secondary**: b1 (`@1,5`, the four stances' left, right and straight, `twin`), seeds 1–3.
- Labels: `tools/label.sh` (the report's cause rule).

### K.3 The lines and the predictions, each C paired with C = 12 on the same rides

| line | reader | C = 12 (phase 2's A0) | C = 16 | C = 20 (phase 2's proposal) |
| --- | --- | --- | --- | --- |
| **P1** hw: steered balance falls by tS 8 (of 38) | `hwlines.py` | 26 | within ±3 | within ±4 |
| **P2** falls to the outside: hw steered; 1a first up turns | `hwlines.py`, `p2up.py` | 1; 0 | C12's + 1 or fewer, each | C12's + 2 or fewer, each |
| **P3** 1a first up turns that fall (the registered window, seeds 1–5) | `p2up.py --base C12` | 20 of 42 | 15–21 | 12–20; any gain on turns pressed at 11.5 m/s or more |
| **P4** G1 on hw: the heading toward the steer at tS 2.5 from tS 1.0, `hisway:left|right`, paired median | `hwlines.py` | – | +0 to +2° | +0 to +3° |
| **P5** 1a: the first up turn's heading change by 1.2 s from its start, paired, standing at 1.2 s in both | `p3turn.py` | – | +0 to +2.5° | +0 to +4° |
| **P6** the forward run's miss at 11.5–13 m/s, rails 18–24° / 24–30° (p50) | `aheadrail.py` | +3.6 / +7.9° | +0.5 to +3 / +3 to +7° | within ±2.5° at both |
| **P7a** hw: the peak yaw toward the steer, tS 1.0 to the release, p50 | `hwlines.py` | 34 °/s | up 0–25 °/s | up 0–60 °/s |
| **P7b** spin-outs: rides whose peak yaw (absolute, standing, to 0.25 s before a fall) passes 200 °/s, S-lines + hw + b1 | `p3turn.py` | 0 + 0 + 2 | 0–2 more | 0–6 more (3.2m's risk) |
| **S1** b1: Compress balance falls (38 turns) | `lines.py` | 18 | within ±3 | within ±4 |
| **S2** b1: rides lasting at C = 12 that fall | `lines.py` | – | 0–4 | 0–4 |
| **SG1** b1: G1, Compress, paired median | `lines.py` | – | +0 to +2° | +0 to +3° |

- **The dose**: the schedule's rail (`b.kRail`) at +0.3 s from the first up turn's press equals C on 75 % or more of 1a's
  first up turns.
- **Not predicted (the question):** the direction of the ankle command at a lean of 30–45° in the falls (`lagsplit.py`):
  the rows carry the balance's estimate, not its full state, so the design at the board's rail cannot be recomputed on them.
- **Reported, not lines:** CLAUDE.md's three rules on hw and b1 (`regress.py`), each regression explained; 1a's S-line
  standing counts at tS 3 / 5 / 8 (`sline.py`); hw's reversals and the turn pairs kept.
- **The judgement, stability and agility side by side:**
  - a C **helps** if P1 or P3 falls by 3 or more, with P2 within its line, no spin-out added (P7b) and P4 and P5 not
    below −0.5°;
  - it **trades** if it gains on one side and loses on the other (said plainly, with both numbers);
  - it **fails** if neither P1 nor P3 falls by 3, or a spin-out or an outside fall comes with it.
  If a C helps, the hand-back proposes the switch (for example a cap that rises with speed), with its own tests and the
  stability report for the next phase. Nothing is built for it here.

### K.4 One more key left out of control 1 (15:55 UTC, found on the first partial file; no C16 or C20 outcome read)

The `built` row lists every address parameter asked with what the game built from it (`printedSwitches`). The probe's own
`&railCap=12` shows there as `railCap: {asked: '12', built: null}`, since the game has no such switch. It is a record of
the address, not of the ride, so control 1 leaves it out with `search`'s copy. With it left out, the first 5 171 rows of
C12's seed-4 S-line file equal phase 2's A0 (the run was still going). The only C16/C20 value read was the dose's
mechanics: C20's schedule rail reaches 20° (764 ticks so far), so the field write takes.

## Amendment L (16:25 UTC, the coordinator's note after the 1a interim): b1 cut, before any b1 row is read

The primary line has failed for both caps on 1a (first up turns that fall: C12 20 of 42, C16 32 of 37, C20 31 of 37, with
5 more rides at each falling in the drive before the turn; paired hold → fall 14 and 13, fall → hold 0; the coordinator's
reader 21 / 32 / 31). A 5 s bench cannot change that verdict, so b1 (the secondary bench) is cut.
- The queue is stopped. The two b1 processes already started (seeds 1 and 2, 16:20 and 16:22 UTC) are killed and their
  partial files moved aside unread (`runs/p3/b1.cut-<HHMM>`); seed 3 never starts. No b1 row is read.
- hw (primary) finishes as registered: seed 1 is done, seeds 2 and 3 run on to their `done` rows, then hw is read as K.3
  says (P1, P2, P4, P7a, P7b and CLAUDE.md's rules).
- S1, S2 and SG1 are not scored. P7b counts the S-lines and hw only.

## Amendment M (16:38 UTC, the coordinator's 16:36 order): phase 4, the rail plant at 9, 11 and 13 m/s, probe-only, before any row

The question: above 9 m/s the balance reads the rail's part of its plant from the 9 m/s rows (`RAIL_SPEEDS` stops at 9 and
`correctionIn` holds the last speed). Measured at 11 and 13 m/s, are those rows within 15 % of the rail's plant there?
No game code; nothing in `src` changes.

### M.1 The run

- 3.2m's `docs/research/new-rider/rail-dig/settled.probe.ts`, unchanged, run as 3.2m ran the table
  (`rail-dig/results/settled-long.jsonl`): the free set, `PART=free HOLD=10 LADDER=0.35,0.6,1,2,4,6,8,10 KEEP=1`, the
  file's defaults otherwise (TRIM 8, BACK 0.8, WINDOW 0.25). Speeds 9, 11 and 13 m/s; rails 0, 10, 15, 20, 30 and 40°:
  18 cells.
- Each cell is one node process (`SPEEDS=v RAILS=θ`): the probe bundled with its `vitest` import replaced by a two-line
  shim that runs the body (`tools/build.sh p4`), so the queue counts it under the caps file and `stop.sh` kills it. The
  probe builds a fresh lab for every cell, so a cell alone is the same measurement as the sweep; the control checks that
  too.
- One `cmd` job per cell, with `--out <its folder>` on the command line so a restarted queue adopts a running cell, and a
  marker written only after the cell's row is complete. A killed cell's folder is moved aside and the cell reruns from
  its start.
- Order: the timing cell (13 m/s, 20°) alone first; then the 9 m/s cells (the control); then 11 and 13 m/s. The grid's
  width is set from the timing cell's wall time and the caps (`4 8`).

### M.2 The control, read first: it gates the rest

- The 9 m/s cells against `RAIL_PLANT`'s 9 m/s rows (the same numbers as `settled-long.jsonl`'s): the twelve derivatives
  (roll, slip, yaw and rate, each N, Y and K), and trimYaw, trimSlipDeg and pull.
- A **miss** is a derivative more than 3 % (or 3 units, the settle rule's floor) from the table's, on a set settled in
  both; or a trim number more than 3 % from the table's beyond its rounding (0.0005 rad/s, 0.005°, 0.001).
- **If any settled number misses: stop and report.** The table itself would then be stale (the physics under it has
  moved since 2026-11-13), and the 11 and 13 m/s rows are not scored against it. Cells already running end; nothing more
  starts.

### M.3 How the rows are read

- The rail's part, per derivative: D(v, θ) = M(v, θ) − M(v, 0), what `railCorrection` adds to the straight table.
- **The ratio per rail:** D(v, θ) / D(9, θ) for each derivative, at 11 and 13 m/s. The summary per rail is the median
  over the derivatives whose |D(9, θ)| is at least 10 % of that derivative's largest |D(9, ·)| (a ratio of two small
  terms says nothing).
- **The slip flip:** the rail where the slip column's side force Y crosses zero, linear between the measured rails.
- **The pull at 30–40°:** the trim's pull at 30° and 40°.
- **Unsettled:** a cell is unsettled if any of its four sets is flagged `settled: false` (a stalled trim, |slip| > 20°,
  is reported as stalled). Unsettled sets are shown and left out of the rule.

### M.4 The decision rule for step 2 (15 %)

- Above 9 m/s the balance's rail part is D(9, θ) where the plant's is D(v, θ). The error per derivative is
  e = |D(9, θ) − D(v, θ)| / max(|M(v, θ)|, 0.10 · S), S being that derivative's largest |M(v, ·)| over the six rails at
  that speed: the rows' error as a share of the whole derivative the balance uses, with a floor so a term near zero
  does not decide.
- 3.2's robustness band was all twelve derivatives together within ±15 % (0 of 200 sets fail at 5–12 m/s).
- **The 9 m/s rows are off by more than 15 %** if at 11 or 13 m/s, at any rail from 10 to 40° with the set settled at
  both speeds, any derivative has e > 0.15. The hand-back then proposes step 2 (`?railPlant=fast`: the 11 and 13 m/s
  rows added to the rail table, off by default) with its benches, the 8 s lines, the two new lines and the stability
  reports. If none does, the rows hold, and the hand-back proposes the question of the 50° ask at every speed.
- Reported beside the rule, not part of it: the count of e > 0.15 and the largest e per speed; and the game's straight
  table (`PLANT_SPEEDS` at 9, 11 and 13 m/s) against this run's 0° rows.

### M.5 The predictions (as written in the phase 3 hand-back; the sixth follows from them)

1. The control: the 9 m/s cells reproduce `RAIL_PLANT` within 3 % on every settled number (every switch under the table
   is off by default, so exactly is expected).
2. The summary ratio per rail, at 15–40°: 1.3–1.7 at 11 m/s and 1.7–2.4 at 13 m/s (side forces going as v²: 1.49 and
   2.09).
3. The slip flip: between 15 and 22° at 11 and at 13 m/s (19.0° at 9 m/s on the table).
4. The pull at 30–40°: 0.70–0.85 at 11 and at 13 m/s (0.775 and 0.757 at 9).
5. Unsettled: at most 3 of the 12 cells at 11 and 13 m/s. (In `settled-long.jsonl` four cells carry one unsettled
   set: 7 m/s at 10°, 9 m/s at 0°, 10° and 30°.)
6. So the rule: the 9 m/s rows are off by more than 15 % at 13 m/s, and likely at 11; step 2 is proposed.

## Amendment N (17:09 UTC, the coordinator's 16:58 order): phase 5, the measured rail rows pushed probe-only, before any row

The question: with the rail plant measured at 11 and 13 m/s (phase 4) in the balance's picture instead of the 9 m/s rows,
do the first up turns from his catch fall less, without losing stability or agility elsewhere? No `src` change.

### N.1 The arms and the build

- **The push** (`rail-rows.ts`): before the sea, the sessions or any design, a variant's `&railRows=<arm>` (read by
  `sline-probe.ts` only) pushes rows into the game's own `RAIL_SPEEDS` and `RAIL_PLANT`. `railCorrection` (and so
  `plantAt` and every design) and `railPull` read those at each call. Each row carries the cell's twelve derivatives, its
  trim's yaw rate, slip and pull (`rail-rows-data.ts`, generated from `out/p4-cells.jsonl`).
  - **F11**: the 11 m/s rows, held above 11 (`RAIL_SPEEDS` 5, 7, 9, 11).
  - **F13**: the 11 and 13 m/s rows (5, 7, 9, 11, 13). 13 m/s at 40° is left out (not a trim), so the table's own
    missing-row rule reads its 30° row there.
  - **F9**, the neutrality control: the 9 m/s rows, all six, copied as 11 and 13 (5, 7, 9, 11, 13).
- **One variant per process**: the push is module state and cannot be undone; the probe throws if a process with
  `&railRows` holds any other variant.
- **The frozen and heave tables** (`FROZEN_PLANT`, `HEAVE_PLANT`) read the same `RAIL_SPEEDS` and have no 11 or 13 m/s
  rows. They are read only with `heaveSense` on, which his address leaves off (A0's `weights` row: `heaveSense: false`).
  The probe checks it on every stand and throws otherwise.
- **The bundles** (`tools/build.sh p5`): `rows-probe.mjs` (the probe) and `rows-check.mjs` (the push's check without a
  sea). One read-only line is appended to `predictiveBalance.ts` in the bundle only,
  `export const __designCacheSize = () => designCache.size;`, so the probe can show the design cache was empty when the
  rows were pushed. `src` on disk is unchanged; the build refuses unless `src` is clean.
- **The push's record**, per job, `<variant file>.rows.json` (not in the ride's rows): the design cache's size at the push
  and at the end, `RAIL_SPEEDS` after the push, the rows pushed, and the dose: `railCorrection` and `railPull` at 9, 10,
  11, 11.5, 12 and 13 m/s at 10, 12 and 15°.

### N.2 What was checked before this amendment (no sea; `rows-check.mjs`, each arm in its own process, before 17:09 UTC)

- **The design cache is empty at the push** (0) in all three arms. A design built after the push at 11 and 12 m/s, depth
  0.30, rails 10 and 15° (default weights) equals one built from `plantAt` directly.
- **The dose equals the rows' own interpolation** (largest difference 9 × 10⁻¹³) at 11 and 12 m/s, at 10, 12 and 15°. At
  12° (the schedule's cap), the game's whole picture (`PLANT_SPEEDS` plus the correction), side force per slip / roll
  moment per roll / roll moment per slip, and the pull:
  - A0 and F9: 11 m/s 2153 / −194 / +10, pull 0.851; 12 m/s 2652 / −286 / +3, pull 0.851;
  - F11: 11 m/s 1692 / −161 / +525, pull 0.809; 12 m/s 2190 / −253 / +517, pull 0.809;
  - F13: 11 m/s as F11; 12 m/s 1992 / −138 / +640, pull 0.792.
- **F9 is neutral where the game reads the table.** On a grid of 4–14 m/s by 0.05 and 0–45° by 0.25 (472 953 numbers),
  F9 moves 300 numbers of the correction, by at most 7 × 10⁻¹⁵, all above 9 m/s and all at rails between the table's
  angles. None is at a design's rail (the designs are built only at the table's angles, `SCHEDULE_RAILS`, the only
  callers of `plantAt` being `scheduledDesign`), and no pull moves (0 of 4 500 005 on a 0.00005° grid at five speeds).
  So F9 should ride as A0 to the last digit.

### N.3 The runs and the control

- `jobs-p5.txt` through `tools/queue.py`, the caps file before every start, `stop.sh` covering every job (node with
  `max-old-space-size` and this round's path). 8 s, his address and build, `vb` Big, as phase 3:
  - F9: 1a (`sl`) seeds 1–2 and hw seed 1;
  - F11 and F13: 1a seeds 1–5 and hw seeds 1–3.
  - Order: F9's three jobs and F11's 1a seed 1 first; the rest wait on a gate file written after the control.
- **A0** is phase 2's rows (`runs/p2/{sl,hw}/A0`), equal to phase 3's C12 (K's control 1).
- **The control, read first:** F9 against A0, row for row, every key, zero tolerance, on 1a seeds 1–2 and hw seed 1.
  Left out: `variant`, `variants`, the `done` row's `seconds`, the `control` row's `spinUp`, `&railRows=F9` in the
  `control` row's `search`, and `railRows` in the `built` row's switches (the probe's own parameter, as K.4). Also read:
  every job's cache at the push is 0, and its dose equals the rows'. **If F9 is not equal, stop and report**: nothing
  past the gate runs and no F11 or F13 row is scored.

### N.4 The pass rule (the coordinator's), each arm against A0, paired; `tools/p5lines.py`

An arm passes only if all six hold:
- **L1** 1a's falls drop by 3 or more: a ride counts if it falls in its first up turn (in it or within 0.5 s, as
  phase 2) or in the drive before it, over the rides either arm takes to a first up turn (A0: 20 of 42, 0 in the drive);
- **L2** hw's balance falls by tS 8 on `hisway:left|right` rise by at most 1 (A0 26 of 38);
- **L3** falls to the outside (hw's steered balance falls and 1a's first-up-turn falls, by the body's bank at the end)
  rise by at most 2 (A0 1: hw 1, 1a 0);
- **L4** the paired fall time: the median of (arm − A0) over hw's steered rides that are balance falls in both is not
  0.25 s or more sooner (> −0.25 s);
- **L5** the lean's rate at 0.1–0.5 s, p50, on 1a's first up turns pressed at 11 m/s or more, does not rise by more than
  10 °/s over A0's 54 (≤ 64);
- **L6** the first up turn's heading change by 1.2 s, every pair (the last standing step if sooner), median, does not
  drop by more than 2° (≥ −2°).

`p5lines.py` reproduces phase 3's numbers on phase 3's rows (C16: L1 20 → 37 of 42 with 5 in the drive, L2 26 → 27, L3
1 → 0, L5 54 → 67, L6 +2.60°). Its L4 on C16 is −0.24 s and on C20 −0.36 s.

**Reported beside them:**
- hw's balance falls before tS 2.5 (A0 10) and the falls' p50 time (A0 3.02 s on the matched rides);
- G1 at tS 2.5, paired, standing in both (`hwlines.py`);
- the peak yaw (hw toward the steer, A0 34 °/s; the S-lines' P7b) and the spin-outs (past 200 °/s; A0 0 and 0);
- the forward run's miss at 11.5–13 m/s, rails of 12–18 / 18–24 / 24–30° (A0 −2.5 / +3.6 / +7.9°; `aheadrail.py`);
- 1a's paired fall time (the S-line rides falling in both by tS 8) and CLAUDE.md's three rules on hw (`regress.py`).
- Any trade between stability and agility is stated plainly, with both numbers.

### N.5 The predictions (low confidence; [I])

The likeliest reading, before any row: at the 12° knot at 12 m/s, F13's picture (roll moment per roll −138, roll moment
per slip +640, side force per slip 1992) looks like the 9 m/s rows at 16–20° that phase 3's C16 and C20 designed on
(about −143, +568 and 1315 at 12 m/s, 20°). Those leaned him in faster and fell more. F13 keeps the 12° cap, so the
schedule's rail and the reference stay where they are; only the picture's numbers change. I expect F13 to move the way
C16 did, less far, and F11 to move less again. Neither is expected to pass.

| line | A0 | F9 | F11 | F13 |
|---|---|---|---|---|
| L1 1a falls (of ~42) | 20 | equal | 16–26 | 18–32 |
| L2 hw steered falls by tS 8 (of 38) | 26 | equal | 24–29 | 24–31 |
| L3 outside falls | 1 | equal | 0–3 | 0–4 |
| L4 paired fall time, s | – | equal | −0.6 to +0.3 | −1.0 to +0.3 |
| L5 lean rate at ≥ 11 m/s, °/s | 54 | equal | 50–66 | 52–80 |
| L6 heading by 1.2 s, every pair | – | equal | −2 to +5° | −3 to +8° |
| hw falls before tS 2.5 | 10 | equal | 8–14 | 8–17 |
| G1 at tS 2.5 (standing in both) | – | equal | −2 to +6° | −3 to +12° |
| hw peak yaw, °/s | 34 | equal | 32–40 | 32–44 |
| spin-outs (S-lines + hw) | 0 | equal | 0–1 | 0–2 |
| forward run's miss, 12–18 / 18–24 / 24–30° | −2.5 / +3.6 / +7.9 | equal | each within ±3 of A0's | each within −3 to +5 of A0's |

### N.6 The hand-back

Stop there. If an arm passes: register predictions and run seeds 6–7 on it, then propose step 2b (`?railPlant=fast`,
off by default) with its tests (off frame-identical; on equal to the pushed rows), the benches repeated through the switch
(equal to the probe's numbers), the quick report off (equal to the braced baseline), the quick report on and the full
report. If none passes: what the rows changed, and the next question (phase 4's fallback, the 50° asked at every speed,
stays on the list).

## Amendment O (20:51 UTC, the coordinator's 20:21 order): the judging lines from now on

Recorded after phase 7's reading, which applies these lines to rows already on disk (no game row). Beside the 8 s total
of balance falls, every bench from now on reports, per arm and bench, on the rides that stood:
- **O1, falls at 6 m/s or more**: balance falls whose speed through the water (`f` row `vW`) on the last standing row at
  or before the fall is 6 m/s or more;
- **O2, stalls**: the same under 6 m/s;
- **O3, the time from the stand to the first drop under 6 m/s**: the first standing frame from tS 0.75 s under 6 m/s,
  after a standing frame from tS 0.75 s at 6 m/s or more. Given as p50 (p25–p75), and paired against the control where
  both drop. Rides that fall first, stand 8 s without a drop, or never reach 6 m/s from tS 0.75 s are counted apart.

Two choices were made after rows were seen:
- the arming at tS 0.75 s: armed at the first 6 m/s, the first reading put the drop at 0.38 s (p50), the pop-up's own
  dip under 6 m/s and back;
- the last standing row: the coordinator's `fallspeed.py` reads the last row of any phase at or before the fall. One of
  A0's 1a rides differs (seed 5, `sline1`, wave 9: 6.18 m/s standing, 5.69 on the fall row).

The reader is `tools/stallread.py`.

## Amendment P (21:42 UTC, before any row): phase 8 (b), the placed trim

The coordinator's order (phase 8, after (c) was accepted) asks whether an angled line on this face holds speed, tested
directly at 8 s from his catch. Phase 1's placed bots (D7p: 3 s, placed 2 m ahead of the curl, 5.3 m/s) are the prior;
this test starts from his own catch.

### P.1 What runs

- **The probe.** `sline-probe.ts`, probe-only, no `src` change (its header note "3.9q phase 8 (b)").
  - **`hisway:place`** is his way to the stand. On its first standing step, after the step, the board is put back where it
    is with `RideSession.place`:
    - its heading is the keep-pace heading k from the wave's travel d, toward the S-line's open side;
    - cos k = (c − f·d) / vW, where c is the wave frame's crest speed, f the flow at the board and vW the speed through the
      water, so the board's shoreward speed over the ground equals the crest's;
    - it keeps its own vW, follows the surface, and the rider is plumb (D7's posture). The coordinator approved the plumb
      placement, the keep-pace heading and the peel prints every 0.25 s after (c).
  - **The controller**, from the next step: stick = clamp(2.5 × wrap(travel + dir × (k + shift) − heading), −1, 1).
    - k is read each step.
    - shift is +15° (up the face) while the face share (the wave frame's `faceFraction`, the `b` row's `ff`) is under
      0.35, −15° over 0.65, and 0 otherwise.
    - Compress (from 0.2 s) and the trim are his way's.
  - **The rows.** A `pp` row at the placement (before and after) and a `pt` row each standing step.
  - **`PEEL=on`** adds `pl` rows every 0.25 s on every standing rider, and a `pf` row per wave every 0.5 s (the probe's
    header). They hold phase 7's four peel prints, with the peel rate from the 0.25 s change, as approved.
- **The runs.**
  - Variant A0 only: p2's address, `A0=@1,8`, 8 s.
  - Scripts `hisway,hisway:place` on the same waves (one session each per wave; identical to the stand).
  - Big seeds 1–8, one job each (`jobs-p8.txt`), caps "4 8", the kill-safe queue, `stop.sh` covering them.
  - Seeds 1–4 run first. Seeds 5–8 wait on the control's gate file.

### P.2 The control (zero tolerance)

On seeds 1–4, every row of `hisway` equals p2's `sl/A0` `hisway` row byte for byte, the new `pl` rows left out. The
`weights` row is checked too. If any differs, the runs stop there and it is reported. Seeds 5–8 have no other control.

### P.3 The dose rule

A placed ride is **on the line** when both hold:
- **D1:** on its tS 0 row, the nose's angle from the wave's travel toward dir is within 3° of the keep-pace heading,
  computed again on that row (`b` row: `cs`, `w`, `vb`, `dX`, `dZ`). The board's track against phase 7's keep-pace track,
  acos(cs / |vG|), is reported beside it.
- **D2:** the face share `ff` is within 0.35–0.65 at tS 1 and at tS 2 (the nearest standing row within ±1 step).

Rides that fall before tS 2 are counted apart, by cause and time.

**The dose is delivered if at least half the placed rides standing at tS 2 are on the line.** Otherwise the answer is
read from the on-the-line rides, counted, beside D7p, and is labelled weak.

### P.4 The lines

Per script, beside each other on the same waves:
- the 8 s balance falls;
- amendment O's O1, O2 and O3, with O3 paired where both drop;
- the speed through the water at tS 3, 5 and 8 on the rides standing then;
- the face share at tS 0, 0.5, 1, 2, 3, 5 and 8;
- the nose and track from the wave's travel over time;
- for the placed rides, fast falls in the first 2 s: their speed and lean rate.

For the coordinator's addition, on both scripts' standing `b` rows from tS 0.5:
- the water's rise under the board (`w` y) by face band (0.2–0.4, 0.4–0.6, 0.6–0.8, 0.8–1.0);
- the drag D at the speeds reached: the water's forces on board and rider along the through-water velocity (vb − w),
  over the total mass;
- the implied trim speed per band, v = g × w / D(v), solved on D's speed curve;
- where on the face a held line could stay above 6 and 8 m/s;
- the rise (and the face slope, w = c tan β) a trim at 8 m/s would need.

**How the answer is called:**
- **Holds speed:** the on-the-line rides' p50 vW at tS 5 is 8 m/s or more, at least half are still at 6 m/s or more at
  tS 5, and O3 is later than `hisway`'s by 1 s or more (paired p50).
- **Does not hold:** the p50 vW at tS 3 is under 7 m/s, or the paired O3 is within ±0.5 s of `hisway`'s or earlier.
- **Otherwise:** mixed.

### P.5 Predictions [I]

- **D1** holds on 90 % or more of the placed rides; it holds by construction. The keep-pace heading at the stand is
  30–45°. The board stands at about 0.8 of the face (phase 7, tS 0), so the controller first aims 15° lower.
- **D2:** about 0.5 that the dose is delivered (half on the line at tS 2). Phase 1 found a placed board turns down off a
  held line within its first second, and (c) found the board needs 1.2–1.5 s for 15° of heading.
- **Speed on the line:** 5–7 m/s, set by the face's rise (the energy check, about 5.6 m/s at 0.4–0.7).
  - The on-the-line p50 vW at tS 3 is 6–8 m/s, against `hisway`'s about 9 at the foot.
  - At tS 5, 5–6.5 against `hisway`'s about 5.9.
  - The chance that they keep 8 m/s or more to tS 5 is 0.15. The likely call is "does not hold".
- **The bands:**
  - The rise is about 0.5 / 1.0 / 1.2 / 1.0 m/s from the lowest band up, and D is 1.7–2.0 m/s² at 6–9 m/s.
  - So the implied trim is about 2.5–3 / 5–6 / 6–7 / 5–6 m/s. No band reaches 8 m/s; 6 m/s at most in 0.6–0.8.
  - 8 m/s needs a rise of about 1.4 m/s, about 1.3–1.5 times today's best band.
- **Stability:**
  - Placed rides fall more in their first 2 s than `hisway`: up by 0–30 % of the rides, mostly fast falls (O1). The
    rail is held at 5–8 m/s, the balance's weakest range, from a plumb start.
  - Stalls (O2) within ±20 % of `hisway`'s.
- **Agility:** on the on-the-line rides, the nose stays within ±10° of k + shift. The heading toward the side at tS 1.5
  is 25° or more on 60 % of them, against about 3° for `hisway`.

### P.6 The caveat, stated in every reading

The start is not natural. The board is turned to the line in one step, and the rider is re-mounted plumb: the balance
restarts, the pop-up's landing is wiped and the reserve resets. The test asks what the face gives a board already on the
line, not whether he can get there. (c) answers the getting there.

## Amendment Q (22:34 UTC, before any row): phase 9, the held line re-dosed

The coordinator's order (22:20 UTC, phase 8 accepted at 3caf3b1f): Q1, does an angled line on this face hold speed,
asked again with the dose fixed. Answer yes or no with the dose met, then propose the next step. 3.9h is left out.

### Q.1 What runs

- **The probe.** `sline-probe.ts`, probe-only, no `src` change (its header note "3.9q phase 9"). Two new scripts, both
  placed as `hisway:place` (amendment P: the keep-pace heading k toward the open side, the rider plumb, at the board's
  own speed through the water), with three changes:
  1. **Unbroken water only** (registered now). On the standing step, before the placement, the board's own water sample
     (the one the `b` row reads) must show breaking under 0.3 and a void fraction of 0.5 or less. Otherwise the ride is
     not placed (`pp` placed false, `unbroken` 0). It rides on as his way, with the stick at 0, and is counted apart.
  2. **The band**, fixed from phase 8 and registered now: 2–6 m ahead of the crest, by the wave frame's `aheadOfCrest`
     (the `b` row's `aoc`). Its edges were chosen after phase 8's rows were seen.
  3. **The gentle aim.**
     - The target is T = k + shift. The shift is 0 inside the band. It is −10° (down, to run ahead) under 2 m, +10°
       (along, to let the crest come) over 6 m, and 0 without a valid frame.
     - The aim A follows T at 20°/s at most. A = k at the placement.
- **`hisway:band`, the gentle held line.** stick = clamp(2.5 × wrap(travel + dir × A − heading), −0.35, 0.35). It never
  asks for full lock.
- **`hisway:hold`, the yaw held by the probe.**
  - The stick is 0. After each standing step the board's yaw rate is set to clamp(10 × wrap(travel + dir × A − heading),
    −1.5, 1.5) rad/s.
  - The hand is a couple on the board alone: two equal and opposite horizontal impulses (`BoardBody.applyImpulse`), 0.5 m
    either side of the centre of mass along the board's horizontal forward line. They are sized from the board's own yaw
    response (`inverseEffectiveMass` at the two points).
  - It is a rate servo, stable at each step whatever the board's inertia. Within the next step the rider's feet and the
    water act on the board as usual. No `src` change.
  - **Its validity:** the hold is read for Q1 only if |nose − A| is 5° or less at p90 over its standing `pt` rows from
    tS 0.25 s. Otherwise it is reported as a failed hand.
- **The rows.** The `pt` row gains `arm`, A, T, the shift, `aoc`, and the hold's `wc` (the rate command), `tau` (its
  torque on the board alone) and `sat`. The `pp` row gains `brk`, `vfr` and `unbroken`.
- **The runs.**
  - Variant A0 only (p2's address, `A0=@1,8`), Big seeds 1–8, 8 s, `PEEL=on` as phase 8.
  - Scripts `hisway,hisway:band,hisway:hold` on the same waves (`jobs-p9.txt`, bundle `bin/band-probe.mjs`), caps "4 8",
    the kill-safe queue.
  - Seeds 1–4 run first. Seeds 5–8 wait for the gate file, written only after the control passes on all four (phase
    8's early gate is not repeated).

### Q.2 The control (zero tolerance)

On seeds 1–4, every `hisway` row (its `pl` rows included) and the `weights` row equal phase 8's run on the same seed
byte for byte (`tools/p9control.py`). If any differs, the runs stop and it is reported.

### Q.3 The dose rule

- **On the line, at time t:** standing, with the nose 25° or more along the wave toward dir (the `pt` row's `nose`),
  and 2–6 m ahead of the crest (the `b` row's `aoc`), at the nearest standing row within ±1 step of t. A fallen ride is
  off the line.
- **The share on the line** at tS 1, 2, 4 and 6, of each arm's placed rides (all of them, fallen or not). The share of
  those standing is printed beside it.
- **The dose is met for an arm if at least half its placed rides are on the line at tS 2.** The call is made only on a
  dosed arm, and only on its rides on the line at tS 2 (the dosed set).

### Q.4 The lines (each arm beside `hisway`, on the same waves)

- Amendment O's: O1 (balance falls at 6 m/s or more), O2 (stalls), O3 (the first drop under 6 m/s, armed from tS 0.75,
  paired), and the 8 s balance falls and other causes.
- The speed through the water at tS 3, 5 and 8.
- **The time on the band.** The standing time with `aoc` 2–6 m, from the stand to the fall or 8 s, per ride. **The speed
  gained there** is the sum of vW's changes over consecutive standing steps both on the band.
- **The fast falls by turn phase.** Each fall at 6 m/s or more (balance or lost board) is classed by the mean, over its
  last 0.5 s, of the steer toward the open side:
  - for `hisway:band`, the stick × dir: along over +0.035, down under −0.035 (a tenth of the cap), else held;
  - for `hisway:hold`, the hand's rate command × dir: along over +0.05 rad/s, down under −0.05, else held;
  - for `hisway`, none.
  - The side (inside or outside, regress.py's rule) and the shift are given beside it.
- The falls in the first 2 s, by cause and phase.
- **Agility:** the nose toward dir at tS 0.5, 1, 1.5, 2 and 3 (p50 of those standing), and the share with 25° or more at
  tS 1.5.
- The energy check (`tools/p8energy.py`) per arm.

**How Q1 is called, per dosed arm, on its dosed set:**
- **Holds (yes):** the p50 vW at tS 5 of those standing is 8 m/s or more; at least half of the dosed set is standing at
  6 m/s or more at tS 5 (a fallen ride counts against); and the paired O3 is 1 s or more later than `hisway`'s (p50).
- **Does not hold (no):** the p50 vW at tS 3 is under 7 m/s, or the paired O3 is within ±0.5 s of `hisway`'s or earlier.
- **Otherwise:** mixed.
- If both arms are dosed and called differently, both are reported. The hold answers the face without the rider's turns;
  the band answers it with them.
- If neither arm is dosed, Q1 is not answered by this test, and that is the answer given.

### Q.5 Predictions [I]

- **Placement:** unbroken on 36 or more of 40 per arm (phase 8: 38 of 40 under 0.3 of breaking).
- **The control:** passes, as phase 8's did.
- **`hisway`:** phase 8's lines exactly (33 balance falls by 8 s, O1 0, O2 33, O3 4.98 s, vW 9.58 / 6.03 / 2.61 at
  tS 3 / 5 / 8).
- **`hisway:band`:**
  - On the line at tS 1 / 2 / 4 / 6: 0.65 / 0.45 / 0.25 / 0.15 of the placed rides. The dose is met with 0.4.
    - The stick at 0.35 turns the board slowly: it must come up from about 40° to 50–55° as the speed builds, at about
      10°/s.
    - Boards that lag run ahead past 6 m.
  - Falls in the first 2 s: 6–14 of 40.
  - O1 by 8 s: 8–16, most of them along (toward the open side). O2: 15–25.
  - The 8 s balance falls: 30–38.
  - Time on the band, p50: 2.5 s (his way 1.0 s); the speed gained there, p50 +2.5 m/s (his way +3 m/s, passing down
    through it).
  - Agility: the nose at tS 1.5 is 40° (p50 standing), and 25° or more on 0.75 of those standing.
- **`hisway:hold`:**
  - The hand is valid (p90 error 5° or less) with 0.7.
  - On the line at tS 1 / 2 / 4 / 6: 0.75 / 0.55 / 0.35 / 0.2. The dose is met with 0.55.
  - Falls in the first 2 s: 3–12 of 40. The hand removes the turns. The balance meets a board yawing under it with a
    flat rail on a 17–20° slope.
  - O1: 5–14. The 8 s balance falls: 28–38.
  - Time on the band: 3 s. The speed gained there: +3 m/s.
  - The nose at tS 1.5: 45°; 25° or more on 0.9 of those standing.
- **Speed on the line (either dosed arm), on the energy balance's band trim of about 11 m/s, 9–10 corrected:**
  - p50 vW 8.5–10.5 m/s at tS 3, and 8–10 at tS 5;
  - at least half standing at 6 m/s or more at tS 5, with 0.6;
  - the paired O3 2 s or more later than his way's.
  - **The call:** "holds" with 0.55 on a dosed arm, "mixed" 0.3, "does not hold" 0.15.
- **The energy check:** the residual on the band positive (+0.5 to +1.5 m/s², p50), as in phase 8.

### Q.6 The caveat, stated in every reading

The start is not natural (P.6). In `hisway:hold` a hand that is not the rider's holds the board's yaw. The test asks
what the face gives a board kept on the band, not whether he can keep it there.

## Amendment R (23:24 UTC, before any row of (a) and before (b) is computed): phase 10, why he cannot stand on a board across the face

The coordinator's order (23:14 UTC, phase 9 accepted at 4059e3df) has two parts, run side by side.
- **(a)** The placement's own cost.
- **(b)** A read-only diagnosis.

Neither part changes `src`, and 3.9h stays out.

**What has been seen already.** Phase 9's tilt read (`tools/p9roll.py`), which gives the tilt, the rail's range, the
roll moments, the ankle's share at its bound and the side of the falls. None of R.4's channels or rules has been
computed on any sample.

### R.1 (a) What runs

- **The probe.** `sline-probe.ts` (its header note "3.9q phase 10 (a)"), bundle `bin/remount-probe.mjs`.
- **Four scripts on the same waves**, all his way's input throughout (Compress, the trim released, the stick 0):
  - `hisway`, the control;
  - `hisway:remount`: on the first standing step, after the step, `RideSession.place` itself, as phases 8 and 9 place,
    with the turn at zero. The board keeps its own heading at its own speed through the water, the rider is plumb
    (`posture: 'plumb'`) and the surface is followed;
  - `hisway:remount:board`: `place`'s board part alone, line for line (`BoardBody.place` with the pose and velocity
    `place` computes). The rider is not re-mounted;
  - `hisway:remount:rider`: `place`'s rider part alone, line for line (the rider re-mounted plumb through
    `board.attach`, with the session's resets). The board is not moved.
- **Why the two part arms were added:** the order asks which part of the reset causes any excess falls. The two parts
  are what `place` does, read from the source.
- **The runs.** A0 (`A0=@1,8`), Big `vb`, seeds 1–8, 8 s, `PEEL=on` (`jobs-p10.txt`), caps "4 8", the kill-safe queue.
  Seeds 1–4 run first.

### R.2 What the re-mount resets (read in the source before any row: `RideSession.place`, `BoardBody.place`, `AttachedRider.mount`, `resetBalance`, `PredictiveController.reset`)

- **The board (`BoardBody.place`).**
  - Its orientation is set flat on the surface under it: up along the surface's normal, the heading kept.
  - Its height is re-seated at the surface plus the shape's centre of mass, less 0.05 m.
  - Its velocity becomes the surface water's, plus the speed through the water along the heading, level; the vertical
    follows the surface (`followSurface`).
  - Its angular velocity is set to zero.
  - The added mass's memory (`previousAddedMass`) and the work ledger are cleared.
- **The rider (`AttachedRider.mount`), the new surfer.**
  - The body's state:
    - the lean and the balance shift, and their rates;
    - the bank's angle and rate, and its reference;
    - the ankle's rest and torque, and the swing;
    - the twist, the standing body and the human model (`standingBody.reset`, `human.reset`);
    - the depth held (`heldDepth` 0);
    - the friction and knee use, and the planing and banked flags (set again by the board's speed).
  - The body's position and velocity: the position goes to its target, the velocity to the board's at that point, and
    the angular velocity to the board's yaw only.
  - The felt water: `waterUp` is set vertical. It is re-read from the water every step (`AttachedRider.ts:4746`).
  - The posture: the first frame is measured plumb (`mountPosture: 'plumb'`).
  - `resetBalance`:
    - the held ankle command and twist;
    - the soles' load sense (`loadReady` false, `loadSlow` 0), and the pitch-rate sense;
    - the lean, twist and tilt asked, and the felt lean;
    - every switch's state (all off here).
  - `PredictiveController.reset`, the balance's own model and filters:
    - the delay lines of senses, commands, faces, headings and felts;
    - the estimate, `ticks`, and the held heading and bank;
    - the commands sent and raw, the bias, the notch filters' state, and the plan.
- **The session.** Ducking, the surfer, recovery, the leash, the breath, and the balance reserve (`reserve.reset`).
- **Not reset.** The stand's clock: his way's Compress schedule runs on from the natural stand. The pop-up's settle
  transition (`phaseTime`, `phaseDuration`) is not touched.
- **The new rows.** The `pp` row prints, before and after:
  - the board's roll and pitch against the surface's normal, its height over the surface, and its velocity and
    angular velocity;
  - the rider's bank angle and rate, the ankle's held command and rest, the depth, the lean asked, the felt lean, and
    `loadReady`;
  - the predictor's commands sent, the body's velocity against the board's, and the reserve.

### R.3 (a) The control, the lines and the predictions

- **The control (zero tolerance).** On seeds 1–4, every `hisway` row (`pl` included) and the `weights` row equal phase
  8's (`RUN=p10 tools/p9control.py`). The gate is written only after all four pass. If any differs, the runs stop and it
  is reported.
- **The lines, per arm against `hisway` on the same waves:**
  - the falls within 2 s and by 8 s, by cause;
  - O1, O2 and O3 (armed at tS 0.75, paired);
  - vW at tS 3, 5 and 8;
  - the turn-speed lines: the nose from the wave's travel at tS 0.5, 1, 1.5, 2 and 3, and the yaw rate's p50 and p90
    over tS 0.25–2;
  - the reset's sizes from the `pp` rows.
- **"Well above his way"** means at least twice his way's falls within 2 s, and at least 4 more.
  - If the full re-mount is well above, the cause is named by the part arms.
    - **The rider's part:** its falls within 2 s are within 3 of the full's, and the board's part is not well above
      his way.
    - **The board's part:** the reverse.
    - **Both:** each part is well above.
    - **The two together:** neither part is, while the full is.
  - With R.4's channels on the re-mount's falls, the reading names what gives first.
- **Predictions [I]:**
  - `hisway` equals phase 8's on all 8 seeds.
  - `hisway:remount`:
    - falls within 2 s: 10 of 40 (range 6–16), against his way's 4;
    - balance falls by 8 s: 30–38;
    - O1: 0–6;
    - O3 within ±0.5 s of his way's (p50, paired);
    - the nose at tS 1.5 within 3° of his way's.
  - `hisway:remount:board`: 3–8 falls within 2 s.
  - `hisway:remount:rider`: 6–16 falls within 2 s.
  - The cause:
    - the rider's part, with 0.6;
    - the board's part, 0.15;
    - both, 0.15;
    - only the two together, 0.1.
  - Near-straight placements fell within 2 s at 0.53 in phases 8 and 9. I predict the re-mount alone explains less than
    half of that excess, with 0.6. The rest is the placed controllers and the k they turned through, up to 15°.

### R.4 (b) The read: the channels, the timing and the rules (`tools/p10read.py`)

**The samples, in this order of weight:**
1. **Phase 1's natural first up turns, with no placement.**
   - A0, seeds 1–5, `hisway:sline` and `hisway:sline1` (`runs/sl/A0`): 42 turns, 20 falls and 22 holds.
   - A fall is a fall in the turn or within 0.5 s of its end, as `tools/upturn.py` counts.
   - The window runs from the turn's first step to its last standing step, or to its end if earlier.
2. **The placed rides.**
   - Phase 8's `hisway:place` (40), and phase 9's `hisway:band` and `hisway:hold` (37 placed each).
   - They are split by the tilt at tS 0.25 s (p9roll's: under 5°, 5–10°, 10° and over).
   - (a)'s three re-mount arms join when their rows exist.
   - A fall is a fall (balance or lost board) by tS 2.0. A no-fall is a ride standing at tS 2.0.
   - The window runs from tS 0.25 s to the last standing frame, at most tS 2.0.
3. **His way's 40 rides** (phase 8's `hisway`), the control, with the same window as 2.

**The sign: + toward the inside.**
- **Up turns:** + toward the turn, the stick's side at its first step (`upturn.py`'s sg).
- **Every other ride:** + toward the high side across the board, fixed per ride at tS 0.25 s.
  - It is the sign of (−d)·(the board's left), where d is the wave's travel (the `b` row's dX and dZ) and the left is
    the board's up × its forward (`bu` × `bf`).
  - If the board's heading is within 5° of the wave's travel, that sign is not defined. The ride is then judged
    two-sided: each channel is tried both ways, and fires if either side crosses. The output says so.

**The quantities**, every frame (60 Hz):
- the lean, the rail, the ask and the balance's reference are the `o` row's `bank`, `rail`, `ask` and `rBank`, each ×
  the sign;
- the slip is `upturn.py`'s, through the water at the board, + sliding to the outside or low side;
- G is `upturn.py`'s, the board's horizontal acceleration across its velocity over the trailing 0.1 s, in g, + toward
  the inside;
- the ankle at its bound is the `o` row's `aSat`.

**The channels.** A criterion counts when it holds on 6 consecutive frames (0.1 s), and its time is the first of those
frames.

| channel | measure | gives out when |
| --- | --- | --- |
| **C-grip**, the grip and slip | the slip | 4° or more toward the outside or low side. Phase 1's falls peaked at 1.5°; the fins stall at 18°. |
| **C-rail**, the rail against the water | **R-low**: the rail | −5° or less: the board rolled toward the outside or low side, against the water. |
| | **R-lag**: the lean − the rail | 12° or more: the rail behind the lean, amendment F's C5 line. |
| **C-bal**, the balance | **B-ankle**: the ankle | at its bound. |
| | **B-ref**: \|the reference − atan(G)\| | 10° or more: the balance aims at a lean the board's pull does not carry. |
| **C-body**, the body's lean against the lean asked | \|the lean − the ask\| | 8° or more. **L-past** if the lean is past the ask toward the inside, **L-off** if it is away from it toward the outside. |

**"First".** For each fall, the channel (sub-channel named) with the earliest time in the window. Ties on one frame are
named together. The lead is the fall's time (the summary's `fellAfterStand`) minus that time.

**The separating rule.**
- For each sample, a channel's firing share is counted over the falls and over the no-falls (or holds).
- A channel **separates** if it fires on at least 0.5 of the falls, and on at least twice its share of the no-falls.
- For each sample the reading names:
  - the first channel overall;
  - the earliest channel that separates, by the p50 of its time on the falls where it fires.
- If none separates, it says so.

**The splits.**
- By the steering: the band arm's high-side falls against the hold's low-side falls (p9roll's side rule).
- By the tilt, as above.

**The fix each answer points to.** Registered now, with the prior attempts checked (sources in the read's output):

| first, and separating | where it points | already tried |
| --- | --- | --- |
| C-grip | the board's side grip on a tilted face | Phase 6 read the face's grip at 0.50–0.61 of the balance's picture; P2 puts it in the picture (never built, his call). 3.6e and 3.6q built nothing. 3.2u's shaped rail found suction about 0 at slips of 0.8–3.3°. |
| C-rail, R-low | the board's roll on its rail (the hull's righting on a tilted face): board side | 3.2q, 3.2r, 3.2u, 3.6k, 3.8m `railWet` and 3.8x: none changed the turn per degree of rail. `railWet` was ridden and he felt no difference. The carve's load factor (phase 8) is untried, his call. |
| C-rail, R-lag | the rail behind the lean: the ankle command carrying the rail (phase 1: 80 % of the lag), balance side | phase 2's `upTurn` (fails); phase 5's rows (slower turns) |
| C-bal, B-ankle | the ankle's bound | `ankleRange=wide`, 3.3k (saved 0 of 96) and 3.4 (no change). Not a candidate on its own. |
| C-bal, B-ref | the balance's picture and reference on a tilted face | P1 and P2 (the face's numbers in the picture, never built, his call); 3.2q's lean hold (shipped, then removed) |
| C-body | the lean's pace and ask | 3.2L, 3.6b, 3.8r, 3.8u and 3.9j's A2: all failed the lines or his eye, except 3.8r's V2 |

**Predictions [I]:**
- **Up-turn falls:**
  - the first overall is B-ref, with 0.5, and it does not separate (it fires on half or more of the holds), with 0.6;
  - the earliest separating channel is R-lag, with 0.55, with L-past next.
- **Placed, a tilt of 10° or more:**
  - the band's high-side falls: R-lag or B-ref first, with 0.5; R-lag separates, with 0.45;
  - the hold's low-side falls: L-off first with 0.4, R-low 0.3, C-grip 0.2.
- **Placed, a tilt under 5°, and the re-mount's falls:** B-ref or B-ankle first, with 0.4. The two share one signature,
  with 0.5.
- **His way:** each channel fires on at most 0.25 of the rides standing at 2 s, except B-ref (up to 0.4).
- **C-grip** is first on at most 0.2 of any sample's falls.
- **The natural up-turn falls share the placed high-side signature** (the same earliest separating channel), with 0.5.
- **The call:** balance (the reference or the ask leading the board's pull) 0.5, board (the rail) 0.3, mixed 0.2.

### R.5 The caveat

The re-mount and the placements are test devices, and the hold's hand is not the rider's. The up turns are the
natural sample, which is why they carry the most weight.

## Amendment S (00:14 UTC, before any row): phase 11, more fin grip across the face, and the fins' accounting

The coordinator's order (00:08 UTC, phase 10 accepted at 9ddbb59c) has two parts:
- **(a)** an intervention, probe-only;
- **(b)** an accounting of the fins' grip, read-only, while (a) runs.

P2 stays with Vicente: it is not built or run. The board's physics is his call, so nothing ships: a dose that helps is
reported as a candidate, with its physical case. 3.9h stays out.

### S.1 (a) What runs

- **The dose.** `WOBBLE.fins` = f, through the probe's `KNOBS` (`KNOBS=fins=f`). It multiplies every fin's force and its
  implicit damping by f (`BoardBody.ts:1075`). No address, option or saved setting reads it (`wobbleKnobs.ts`).
  - f = 1 is the control and the baseline. The doses are f = 2 and f = 4.
- **The probe.** `sline-probe.ts` with the fins' tap (its header note "3.9q phase 11"), bundle `bin/fins-probe.mjs`
  (`build.sh p11`).
  - With `FINTAP=on` the tap writes `fn` rows to `<out>.fin.jsonl`. The variant's own file is unchanged by it.
- **The scripts, one process per seed and dose:**
  - `hisway`, `hisway:band` and `hisway:hold` on Big seeds 1–8;
  - on seeds 1–5, phase 1's S-line bench (`hisway:sline`, `hisway:sline1`) in the same process.
- **The runs.** A0 (`A0=@1,8`), 8 s, `PEEL=on`, 12 periods (`jobs-p11.txt`), caps "4 8", the kill-safe queue.
  - The order: ×1 on seeds 1–4; the gate; ×1 on seed 5; then ×2 and ×4, interleaved by seed.

### S.2 The control

- **Gating.** At ×1, on seeds 1–4, every `hisway` row (`pl` included) and the `weights` row equal phase 8's byte for byte
  (`RUN=p11x1 tools/p9control.py`).
  - The gate file is written only after all four pass.
  - If any differs, the runs stop and it is reported.
- **Checked and reported, not gating** (`tools/p11control.py`, on the row kinds the reference run wrote):
  - `hisway:band` and `hisway:hold` against phase 9's rows (seeds 1–5);
  - `hisway:sline` and `hisway:sline1` against phase 1's `sl/A0` (seeds 1–5). Phase 1's run had no `pl` rows, and ran
    `sl/A1` beside it.
  - If any of these differ, this run's ×1 rows are that script's baseline, and that is said.

### S.3 The lines, each dose against ×1 on the same waves

- **Per script** (`tools/p9read.py` with `RUN`, phase 9's lines):
  - the falls within 2 s, by cause, and the balance falls by 8 s;
  - O1, O2 and O3 (O3 paired with `hisway`);
  - vW at tS 3 and 5;
  - the nose from the wave's travel at tS 0.5, 1, 1.5, 2 and 3;
  - on `band` and `hold`, the dose on the line at tS 1, 2 and 4 (Q.3: standing, the nose 25° or more along the wave,
    2–6 m ahead of the crest).
- **The slip** (`p10side.py`'s, + toward the low side, tS 0.25 to the last standing frame, at most 1.5 s), on `band` and
  `hold`:
  - its p50 and p90 over the frames;
  - its swing: per ride, the p90 − p10 of the slip; the p50 over the rides.
- **The yaw rate** (p10lines'), per script: the p50 and p90 over tS 0.25–2, of the ride p50s.
- **The S-line's first up turns** (`upturn.py`'s `turn_of`):
  - their count and falls (in the turn or within 0.5 s of its end), against ×1's;
  - the heading turned toward the turn at 0.5, 1.0 and 1.5 s from the turn's first step: the p50 of those standing, and
    paired by turn where both stand.

### S.4 Judging

Falls and turn side by side, per dose.
- **A save** on `band` or `hold`: the falls within 2 s fall by at least a quarter of ×1's, and by at least 5 rides.
- **A cost in turn:**
  - on his way: the yaw rate's p50 down by 20 % or more, or the nose at tS 3 down by 1° or more;
  - on the up turns: the heading at 1.0 s down by 2° or more (paired p50), or the up-turn falls up by 4 or more.
- **A save with a cost** is a trade. It is reported as a trade, not a win. A candidate needs a save with no cost.
- **The answer per dose:** a save or not on each placed arm; the rides on the line at tS 2; and the cost.

### S.5 Predictions [I]

- **The control** passes (0.95). `band` and `hold` equal phase 9's (0.9). The S-line equals phase 1's (0.7).
- **The slip's p90** on `band` and `hold`: ×2 at 0.7 of ×1's (0.5–0.85); ×4 at 0.5 (0.3–0.7).
- **Falls within 2 s:**
  - `band` (×1: 25 of 37): ×2 21 (15–27); ×4 17 (10–26). A save at ×4 with 0.5, at ×2 with 0.3.
  - `hold` (×1: 34 of 37): ×2 31 (25–36); ×4 27 (18–36). A save at ×4 with 0.35, at ×2 with 0.15.
- **On the line at tS 2** (×1: 2 and 1 of 37): at most 4 at any dose, with 0.7. More fin behind the centre of mass turns
  the nose toward the slide, down the face, so the boards leave the line sooner. The gentle arm's nose at tS 1.5 is 3°
  or more lower at ×4, with 0.55.
- **His way:**
  - falls within 2 s 2–7 at each dose; balance falls by 8 s 30–36;
  - the nose within 1° of ×1's (0.7);
  - the yaw rate's p90 lower by 20 % or more at ×4 (0.55).
- **The S-line's first up turns** (×1: 42 turns, 20 falls):
  - falls: ×2 18–26, ×4 20–30. Up by 4 or more at ×4, with 0.45: more fin resists the roll and the tail's sweep, so the
    rail lags more;
  - the heading at 1.0 s down by 2° or more: at ×4 with 0.6, at ×2 with 0.4.
- **The call:** a save with no cost at some dose, 0.2; a save with a cost (a trade), 0.35; no save, 0.45.

### S.6 (b) The fins' accounting (read-only; the tap's rows from (a))

- **The question** (the coordinator's [I]). The law (`finForces.ts`) gives about 9 N/° per fully immersed fin at 7.5 m/s:
  Helmbold's slope at AR = 0.115²/0.0095 = 1.39 is 1.97 /rad, and 0.5 × 1025 × 0.0095 × 7.5² = 274 N. Three fins give
  about 28 N/°. Phase 10's bins put the fins' share nearer 6–7 N/° of the board's centre slip.
- **The sample.** The ×1 tap rows (seeds 1–5):
  - `band` and `hold` placed rides, tS 0.25 to the last standing frame, at most 1.5 s (p10side B's window);
  - his way's rides over the same window;
  - the S-line's first up turns.
  - ×2 and ×4 are read for the stall's share.
- **The accounting, in this order**, each as a factor on 28 N/° or as degrees of attack:
  1. **The replica's check:** the tap's fin forces summed on the board's side axis against the `b` row's `Ffin`, on the
     same step: the p50 ratio and the correlation. The tap is end-of-step; `Ffin` is the step's mean with its implicit
     part. If they differ by more than 10 %, the accounting is stated against the tap only.
  2. **The speed:** the load goes as U² along the chord, against 7.5 m/s.
  3. **The immersion:** the immersed share per fin (p50; the share of frames under 0.5).
  4. **The toe:** ±3° on the side fins. Its net is zero in the linear range by symmetry; the left−right split is read.
  5. **The attack against the board's centre slip.** Per fin, the across speed in three parts, as degrees:
     - the centre's, the `b` row's slip;
     - the rotation's, ω × r;
     - the flow at the fin against the flow at the board's sample.
  6. **Aerated water:** the void fraction at each fin's sample. The fin law does not read it; the hull's does
     (`hullForces.ts:355`).
  7. **Stall:** the share of frames with |attack| over 16° and over 18°.
- **The decomposition.** The fins' side force regressed on the board's centre slip (what phase 10 measured), against
  the same force on the fins' own attack (the law's slope as ridden), and the product of the factors.
- **Physical or a modelling artifact.** Each factor is read against Falk et al. 2019 and Kniesburges et al. 2025
  (`docs/research/board-surfer-physics-sources.md`) where they are usable. Would a real fin at that immersion, speed and
  attack see the same?
- **Predictions [I]:**
  - the replica within 10 % (0.7);
  - the largest single factor: the rotation's part of the attack (0.45), the immersion (0.25), the flow difference
    (0.15), the speed or another (0.15);
  - stall on under 5 % of the frames at ×1 (0.7);
  - the void fraction at the fins under 0.05 at p90 (0.6);
  - the gap mostly physical (0.55): the attack the tail's sweep removes is real kinematics;
  - the slope on the fins' own attack within 15 % of the law's at the ridden speed and immersion (0.8).

### S.7 The caveat

The placements are test devices, and the hold's hand is not the rider's (Q.6). A fin dose is a probe of the board's
grip, not a proposed board.

## Amendment T (01:55 UTC, before any ledger value was read): phase 12, the yaw split on the gentle line

The coordinator's order (phase 11 accepted at 6fad1d72): on the gentle line (`hisway:band`, fins ×1), what turns the
board's nose down the face as it slides, the rider's part or the water's? His way is the comparison. Tests only;
nothing ships; P2 is not built; 3.9h stays out.

### T.1 No new runs: the ledger is already in the rows

- **The closed yaw ledger has been on in every run of this probe** since 3.6c. `PROBE` defaults to on
  (`sline-probe.ts:551`), which sets `BoardBody.yawLedger`, `rollLedger` and `yawLedgerClosed`. A `w` row follows every
  standing step with the ledger's entries (`yB`, `yP`, `yAm`, `yRad`, `yFr`, `yBed`, `yFin`, `yRail`, `yFro`, `ySuc`,
  `yGy`, `yRid`, `yTot`, `yDup`) and the rider's yaw coupling (`om`, `uy`, `turn`, `low`, `twI`, `jTw`, `sH`, `sN`).
- **So the split is read from the rows already on disk:**
  - `hisway:band` from phase 9's `p9/A0`, Big seeds 1–8;
  - `hisway` from phase 8's `p8/A0`, seeds 1–8.
  Phase 11's control showed that these rows equal `p11x1`'s on seeds 1–5, every kind and the `w` rows included. On
  seeds 6–8 they are the same runs the order names.
- **The control asked for** (the ledger on, every row equal to `p11x1`) **holds by identity**: no run here turned it off,
  and no row changes.
- **That the ledger moves no force** is 3.6c's unit test (`src/physics/yawLedgerClosed.test.ts`), run once here:
  - a bare board's closed residual is under 1e-9;
  - the board's state after 30 steps is the same bit for bit with the ledger off, shipped or closed.
- **`hisway:hold` is left out.** The hand's yaw impulse comes after each step, outside the ledger (amendment Q).
- I have read the `w` rows' field names and the code that writes them, but no ledger value, before this entry.

### T.2 The split

- **The window:** tS 0.25–1.5 s, standing steps before the fall. Placed rides only on `band`.
- **The sliding steps:** |slip| ≥ 4°.
  - The slip is the board's centre through the water at its own sample, in the board's frame, from the `b` row (`vb`
    − `w` on `bu` × `bf`): + when the centre slides toward the board's left.
  - Each torque is signed with the slip, so **+ turns the nose toward the side the board slides to**. Across the face
    that is down the face (phase 10: every board slides toward the beach).
- **The parts**, each a mean torque over the step about the world's up (N·m), from the `w` row:
  - **T**, the board's own I·Δω/dt (`yTot`), booked apart;
  - **W, the water:** `yB + yP + yAm + yRad + yFr + yBed + yFin + yRail + yFro + ySuc`. Read apart: the fins (`yFin`),
    the rails (`yRail`), the hull's pressure, added mass and radiation (`yP + yAm + yRad`), and the rest (buoyancy,
    friction, bed, froth, suction);
  - **R, the rider:** `yRid`, the ledger's residual, which is everything the rider's coupling carries;
  - **G**, the gyroscopic term (`yGy`).
- **Within R**, the parts the row measures:
  - **R_L**, the lower body held to the board's turn: −`low` × `uy` × Δ`turn`/dt, between consecutive `w` rows (its
    inertia's reaction);
  - **R_tw**, the twist joint's reaction on the board: `jTw`/`sH`;
  - **R_f** = R − R_L − R_tw: the feet's contact forces' moment about the board's centre. This carries the body's
    push, its carried mass, and the slope's pull on the rider through the feet. It is a residual.
- **Gravity** has no yaw moment on the board about its own centre. The slope's pull reaches the board through the hull
  (W) and through the feet (R_f).
- **Per ride:**
  - each part's angular impulse over the sliding steps (Σ τ dt, N·m·s, toward the slide);
  - the board's yaw rate toward the slide (`om` signed), p50 over the sliding steps.
- **Pooled:** each part's p50 over the sliding steps, and the shares of the pooled impulse.

### T.3 The closure

- **Arithmetic:** T = W + R + G to 0.02 N·m per row (fourteen entries rounded to 0.001). This holds by construction, since
  R is the residual, and is stated as such.
- **Against the motion** (the check with teeth). T against the board's observed yaw acceleration, (`om`_k − `om`_(k−1))
  / dt from consecutive `w` rows: OLS through the origin, on each arm.
  - It passes if R² ≥ 0.90 on each arm and the fitted inertia (kg·m², the board's own) agrees between the arms within
    ±15 %.
  - If it fails, the split is not read and that is reported.
- **R_L's check:** `low` is positive and steady within a ride. If it is not, R_L is not separated.

### T.4 The call

**Per ride** with 6 or more sliding steps, from its impulses toward the slide:
- **rider-driven:** R > 0 and W ≤ 0;
- **water-driven:** W > 0 and R ≤ 0;
- **mixed:** both > 0;
- **no nose-down drive:** both ≤ 0.

**Per arm:**
- **Rider-driven** (or water-driven) if two thirds or more of its rides are, and the pooled impulses have the same sign
  pattern.
- **Mixed** otherwise.
- The falls within 2 s and the survivors are given apart.

**Where the call lands:**
- **Rider-driven:** the board's nose is turned down by the rider's coupling. R_tw and R_f say whether that is the twist
  or the feet, and so the line is lost in the balance's own command.
- **Water-driven:** the water turns the nose down against the rider's coupling. The fins, hull and rails say which, and
  so the line is lost in the board's physics.

Either way the next step on the line is Vicente's call.

### T.5 Predictions [I]

- **The closure against the motion passes** (0.8).
- **`band`'s call:** rider-driven 0.55, water-driven 0.25, mixed 0.2. The reasons:
  - 3.5s §1.1 found the game's water yaw on a face turned toward the face, in every arm, where the balance's model
    expects it down;
  - 3.5s §1.2 found the board turning at the coordinated rate of the body's bank.
- **Within W:**
  - the fins toward the slide (0.75): they weathervane the board into its slide;
  - the hull's pressure, added mass and radiation away from the slide, toward the face (0.6);
  - the rails under a third of |W| (0.5).
- **Within R:**
  - R_L against the board's yaw acceleration on 80 % or more of steps (0.8);
  - R_tw under a quarter of |R| (0.6);
  - R_f the largest part of R (0.6).
- **Falls and survivors:** the fallers' R toward the slide is larger (p50) than the survivors' (0.5).
- **His way:**
  - under 15 % of its window's steps slide 4° or more (0.7);
  - where it slides, the same call as `band` (0.5).

### T.6 The water-only check (optional; the coordinator's 5)

- **3.6c's bare board is gone.** 3.8j removed `spawnBare` (`BARE` is not supported with variants).
- **A riderless copy would not be the same water.** It is 73 kg lighter, so its hull wets and planes differently.
- **What would be the same water:** a copy carrying the rider's mass as a rigid payload at deck level, at the stance
  point (`BoardBody`'s `payloads`, probes only since 3.8m). It needs a probe change only, no `src` change.
- **It runs only after the split is read, and only if** the board's options can be copied from the session's board
  exactly.
- **If it runs:** each `band` ride's board state at tS 0.25 s is copied onto that board, which is stepped 75 steps on
  the same water. The read is its yaw rate toward its slide against the ridden board's, over the same window.
- **If it does not run,** the reason is given.

### T.3b (01:57 UTC: after T.3's closure failed and before any split value was read)

- **T.3's check against the motion failed as registered.** The R² was 0.875 on `band` and 0.866 on his way, under 0.90.
  The fitted inertias were 0.423 and 0.384 kg·m², 9.7 % apart.
- **The check was mis-specified.** The ledger's `total` is the y row of the board's world inertia tensor times its Δω
  (`BoardBody.ts:2016`, `I[3] dwx + I[4] dwy + I[5] dwz`). T.3 regressed it on the world yaw rate's change alone. On a
  board rolled 10° or more, with roll accelerations of hundreds of deg/s², the tensor's cross terms are not small.
- **The corrected check:**
  - T against (R I_b Rᵀ Δω)_y / dt, with no fitted parameter;
  - I_b is the board's own tensor as `BoardBody` builds it for his address (`p12-inertia.ts`: Ixx 0.4259, Iyy 0.4494,
    Izz 0.0262, Iyz −0.0094 kg·m²);
  - R comes from the `b` row's `bf` and `bu`, at the frame's end;
  - Δω is the world angular velocity's change between consecutive frames. That is the fins' tap's `wb`, so the check
    runs on `p11x1` seeds 1–5, rows equal to `p9/A0` and `p8/A0` there.
- **It passes** if, on each arm, the OLS slope of T on the prediction (through the origin) is within 0.95–1.05 and the R²
  is 0.95 or more.
- **If it passes,** the split is read as T.2 and T.4 registered, on seeds 1–8 (the same ledger code on 6–8). The
  hand-back says plainly that T.3 failed as registered and that the split rests on T.3b.
- **If it fails,** the split is not read.

### T.2c (02:06 UTC: after T's call on the world's up was read, before any run below): the split about the board's own up axis

**Why.** T.3b passed, and the split was read as registered (T.4's call on the world's up is reported as it came out).
The read shows a pattern that the world's axis can make:
- the hull's impulse and the feet's are both large and of opposite signs;
- the board's own `total` is small beside them.

On a board rolled across the face, the world's up carries a share of the board's **pitch** moments, the share being
the lateral axis's rise (`left_y`, the sine of the roll). The rider's weight on the deck and the hull's lift make a
large pitch couple. Projected this way, that couple reads as yaw of opposite signs in the hull and the feet, without
turning the nose in the deck's plane. Neither part pushes along the deck: about the board's own up, a load along the
board's up has no moment.

So the question is read again about **the board's own up**. That is the axis that turns the nose against the slide in
the deck's plane.

**The data.** Every run has had the pitch ledger on (`PROBE`), but its `p` row is written only with `PITCH=on`.
- **New runs:** `hisway` and `hisway:band`, Big seeds 1–8, A0, 8 s, his address, fins 1.
- **The setup is phase 11's:** the same bundle (`bin/fins-probe.mjs`), `PEEL=on`, `FINTAP=on` (for the board's
  angular velocity, `wb`), plus `PITCH=on`.
- **At most 4 processes.** The caps are read before each start.

**The control** (gating):
- Every row of the two scripts, of every kind the reference wrote, must be equal byte for byte:
  - to `p11x1`'s on seeds 1–5;
  - to `p9`'s (`band`) and `p8`'s (`hisway`) on seeds 6–8.
- The fins' tap must equal `p11x1`'s on seeds 1–5.
- Seeds 1–4 run first, behind a gate. If they differ, nothing after the gate runs and nothing is read.

**The part about the board's up.** Each part X has three ledger entries:
- `y_X` about the world's up;
- `q_X` about the board's forward (+ lifting the left rail);
- `m_X` about the board's lateral axis (+ lifting the nose, which is about −left).

So τ_left = −`m_X` and τ_fwd = `q_X`, and:

X_up = (`y_X` − τ_left·left_y − τ_fwd·fwd_y) / up_y

- The frame is the `b` row's, at the step's end. The axis moves about 1° within a step at the turn rates measured.
- The sign is the yaw ledger's (+ turns the nose toward the board's left), then signed with the slip as in T.2.
- The parts are the same groups: W (fins, rails, hull, rest), R (the residual), G, and T (the board's own).
- **R's parts:** R_L = −`low`·Δ`turn`/dt and R_tw = `jTw`/(`sH`·`uy`) are the coupling's torques **about the body's
  up** (`AttachedRider.up`, the heading banked by the ankle), not the board's. They are used as the board-up parts.
  R_f,up = R_up − R_L − R_tw is therefore approximate. The rows give a proxy for the angle between the two ups,
  |acos(`uy`) − acos(`bu_y`)|, and its p90 is reported. If that p90 is over 20°, R's sub-split is not read; R_up is.
- **The yaw rate about the board's up:** `wb`·`bu`, from the tap.

**The closure** (gating the read):
- (a) Each of the three ledgers' totals against the motion, (R I_b Rᵀ Δω)·axis / dt from the tap's `wb`, as in T.3b:
  `yTot` on world up, `qTot` on the board's forward, `mTot` on its −left.
- (b) T_up against the same on the board's up.
- **The pass line,** on each axis and each arm: an OLS slope through the origin of 0.95–1.05, and an R² of 0.95 or more.
- If any fails, the board-up split is not read and that is reported.

**The call:** T.4's rules, applied to W_up and R_up.

**Predictions [I]:**
- The control passes (0.95), and the closure passes (0.85).
- Pooled on `band`'s sliding steps, |hull_up| < ½|hull_y| and |R_f,up| < ½|R_f,y| (0.65).
- The fins turn the nose toward the slide on 80 % or more of `band`'s sliding steps (0.75).
- `band`'s call about the board's up:
  - water-driven 0.45;
  - rider-driven 0.35;
  - mixed 0.2.
- The board's yaw rate toward the slide about its own up has a p50 within 20 % of the world-up one (0.6).
- His way: under 15 % of steps sliding (0.7); where it slides, the same call as `band` (0.4).

## Amendment U (02:53 UTC, before any phase 13 value was read): phase 13, the side grip at a small slide

The coordinator's order (phase 12 accepted at bfa099ea; his complaint "the wave doesnt provide speed besides the
initial catch"). On the gentle line, at its own conditions:
- how much side force does the water give per degree of slide, and from which parts;
- where along the board does each part act;
- at what slide does the water's side force balance the slope's pull across the board;
- where does that force act relative to the feet's load centre?

Tests only. There is no `src` change, so no stability report. Nothing ships, P2 is not built, 3.9h stays out, and the
planing-plate sources are left to the water-physics advisor.

Before this entry I had read only code and field names, and phase 10's and phase 12's published numbers.

### U.1 The bins, from the rows on disk

**Data.** `p12/A0`, `hisway:band`'s placed rides, Big seeds 1–8. The window is tS 0.25–1.5 s, standing steps before
the fall.

**The low side**, per ride: σ = sign(−left_y) at tS 0.25, the side gravity pulls toward. Rides with |left_y| under
sin 3° there are not signed, and are left out and counted.

**The slide:** slip_low = σ × the T.2 slip (deg), + toward the low side.

**Bins:** under 0 (toward the high side), 0–2, 2–4, 4–6, 6–8, 8–10, and 10 or more.

**Per bin, each a pooled mean (p50 where it says so):**
- **The water's side force by part,** on the high-side axis h = −σ·left (+ holding the board against the slide down).
  The `b` row's step means:
  - the fins `Ffin`;
  - the rails `Frl`;
  - the hull's pressure `Fp`;
  - added mass `Fam`;
  - radiation `Frad`;
  - suction `Fsuc`;
  - the rest: buoyancy, friction, bed and froth.
  - The total also gets a p50.
- **Each part's lever:** Σ(σ·τ_up) / Σ(σ·F_left), m from the board's centre of mass, + forward. Here τ_up is the
  part's moment about the board's up (T.2c's reconstruction from the `w` and `p` rows), and F_left its force on the
  board's left. It is z where the along-board load's offset term is small. Also given: its place from the tail (lever
  + 0.833 m), and that place over the wetted length `Lw`.
- **The feet's lever.** Phase 12's inferred value. In the new runs it uses the measured contact (U.3).
- **The conditions:**
  - the speed through the water at the board, V = |`vb` − `w`|, and along the board;
  - the roll against the face, asin(h·n) (+ the high-side rail up from the face), with n the surface normal from the
    `b` row's slope (−slopeX, 1, −slopeZ) normalised;
  - the trim against the face, asin(`bf`·n) (+ nose up), and the `p` row's pressure-weighted attack `at`;
  - the slope's pull across the board, (m_b + m_r)·g·h_y (+ toward the low side, phase 10's definition).
- **Wetted:** the area `A`, the length `Lw`, the span `wA`–`wF`, and the wetted beam `A`/`Lw`.
- **Coefficients:**
  - C_A = F / (½ρV²A) and C_b = F / (½ρV²b²), with ρ = 1025 kg/m³ (`SEAWATER_DENSITY`) and b the board's beam
    (`shape.maxWidth`, printed by `p12-inertia.ts`);
  - C_V = V / √(g·b).

**The unheld balance slide:** the slide at which the water's mean side force (+h) reaches the slope's mean pull. It
is interpolated linearly between bin centres. If the force never reaches the pull, that is said.

**The closure (registered; gating the bins' read):** the board and rider's lateral momentum, from the rows on disk:
- the residual is (m_b·Δ`vb` + m_r·Δ`vr`)/dt − (m_b + m_r)·g − ΣF_water(board) − F_water(body: `Fbod` + `Fhd`), on h;
- it **passes** if the OLS slope of (m_b·a_b + m_r·a_r − M·g − F_body)·h on ΣF_water(board)·h is 0.95–1.05 and its R² is
  0.95 or more, over every window step;
- the residual's p50 and p90 are given.

**If the closure fails,** the bins are given flagged, and the board-only closure of U.3 decides.

### U.2 The rig: the slide held

**Scripts:** `hisway:slip0`, `slip2`, `slip4`, `slip6`, `slip8` and `slip10`, probe-only.
- They are placed as `hisway:band` (the keep-pace line, unbroken water only), with the stick at 0.
- After each standing step from the placement, the board's slide is held at σ × N° (toward the low side). σ is fixed
  at the first held step from the tilt, sign(−left_y). It is +1 if |left_y| < sin 1°, and that is flagged.

**The hold:** a rate servo on the board's yaw.
- ω_y is set to clamp(ω_path + K·(slip − σN), ±3 rad/s), with K = 10/s.
- ω_path is the turn rate of the horizontal heading of the board's velocity through the water over the last step (0 on
  the first held step).
- It is applied by `hisway:hold`'s yaw couple on the board alone: two equal and opposite horizontal impulses 0.5 m
  either side of the centre of mass.

**What keeps the hold out of the water's ledger:**
- **Every row of step k is written before the hand acts.** The hold is called after the step's last row. Phase 11's
  hold called it before the rows: its `wb` and `om` carried the hand's change, which the step's forces never saw.
- **The hand acts between steps,** outside every ledger and every force row.
- **It is a pure couple,** so it adds no net force, and the side forces and both lateral closures are untouched.
- **Its yaw impulse is recorded** in a new `sh` row, written after the hand. Its fields:
  - σ, the target and the slip before the hand;
  - ω_y before and after, the command and ω_path;
  - τ = 2·L·J / dt, the yaw moment the hand stands in for;
  - the saturation.
- **Its confound is quantified per target:**
  - the hand's |Δω| per step;
  - the yaw ledger's closure against the motion on the held rides, taking ω after the hand at step k−1 as the start.

**The read:** the held rides' standing steps over tS 0.25–1.5 s, by target.
- The achieved slip_low: its p50 and p10–p90.
- The same table as U.1, binned by the achieved slip, held rides pooled.
- The hand's τ toward the low side: + turning the nose toward the slide, which means the hold holds against a turn
  away from it.
- The falls within 2 s per target, reported and not judged.
- **The held balance slide:** where the held rides' mean side force reaches their mean pull, interpolated between
  achieved-slip bins.

**Bare:** not run. `BARE` is not supported with `VARIANTS`, and its riderless board (`spawnBare`) was removed in 3.8j.
Restoring it is more than a probe-only addition.

### U.3 The new row (every script): the board-only lateral closure

- **The `lc` row:** the rider's mean contact force over the step, `rd.contact.force` (world N; the rider's
  `stepImpulse` / dt). Probe-only, read only.
- **The force on the board** is F_c = −`cf`.
- **The closure:** (m_b·Δ`vb`/dt − m_b·g − ΣF_water − F_c)·h, with the same pass line as U.1, on `band` and on the
  held rides.
- **If F_c's sign is the other way,** the closure says so, and that is reported and not flipped.
- **The feet's lever** = R_f,up / (F_c·left), as phase 12's, with F_c measured.

### U.4 The runs and the control

**The setup:**
- **The bundle:** `slip-probe.mjs`, built from the probe at this amendment's commit.
- **The sea:** Big seeds 1–8, A0, 8 s, his address, the Canyon with `vb`.
- **The flags:** `PEEL=on`, `FINTAP=on`, `PITCH=on` and `KNOBS=fins=1`.
- **The scripts:** `hisway`, `hisway:band` and the six held slides, in one process per seed.
- **At most 4 processes.** The caps are read before each start, and `stop.sh` stays.

**The control (gating, on seeds 1–4):**
- Every row of `hisway` and `hisway:band`, of every kind `p12` wrote, must equal `p12`'s byte for byte. The fins' tap
  must equal too.
- If they differ, nothing after the gate runs and nothing is read.
- Seeds 5–8 run after the gate, and are checked the same way.

### U.5 Predictions [I]

**The bins (unheld `band`):**
1. The bins' closure passes (0.75).
2. The water's mean side force rises with the slide through 2–8°. The bins of 2–4, 4–6 and 6–8 are within ±30 % of
   phase 10's 42, 66 and 66 N (0.6).
3. The unheld balance slide is 5–10° (0.65).
4. The fins give 40 % or more of the side force in every bin from 2° (0.6).
5. The fins' lever is −0.53 to −0.62 m in every bin from 2° (0.85).
6. The water's whole lever is behind the feet's load centre (−0.23 m) in every bin from 2° (0.8). It is between −0.35
   and −0.55 m (0.6).
7. Suction is 0 in every bin (0.9).

**The rig:**
8. The achieved slip's p50 is within 1° of the target on every target from 2° (0.7).
9. At the same achieved slip of 4–8°, the held fins give at least 2× the unheld fins' side force: no nose-down sweep
   of the tail (0.65).
10. The held balance slide is under the unheld one, at 2–6° (0.6).
11. The hand's τ is toward the low side and grows with the target from 2° (0.7). The board, held, wants to turn into the
    slide.
12. The held water's lever is further aft than the unheld at the same slide (0.55).
13. The board-only lateral closure passes on `band` and on the held rides (0.75).
14. The control passes (0.95).

### U.6 (03:09 UTC, before any value below was read): the water-physics advisor's additions

The coordinator relayed these from the advisor's read (`claude/side-grip-read` 015ff42f). They are added where cheap.
Tests only, and the arms are diagnostics, not candidates.

**What had been read before this entry:** U.1's registered bins and a post hoc per-step version, both on the `p12`
rows. They show seven groups: the fins, the rails, the pressure, added mass, radiation, suction, and "rest" (buoyancy,
friction, bed and froth together). Nothing below had been read.

**(1) The hull split.** In the bins (U.1) and on the rig (U.2) the water's entries are given one by one:
- the fins, the rails, the pressure (the bottom), added mass and radiation;
- buoyancy, friction, the bed, froth and suction.

Each part gets:
- its side force (the mean on h);
- its lever (as U.1);
- its mean moment about the board's up toward the low side, σ·τ_up (+ turning the nose toward the low side).

Phase 12's "hull" group (pressure, added mass and radiation) is also re-split on `band`'s 1 236 sliding steps (T.2c's
steps and sign), with buoyancy apart, as moments about the board's up.

**(2) The fins by side,** from the fins' tap (`fn` rows; per fin, the immersed share and the force along its normal,
`Fn`).
- **Which fin is which:** by σ, the low-side fin and the high-side fin, and the centre fin.
- **The side force on h** is −σ·`Fn` for every fin. `Fn` is taken along the board's left. The 3° toe is a cos 3° factor
  and is ignored.
- **The check:** the three fins' sum on h against the `b` row's `Ffin`·h (OLS slope and R²).
- **Where it is read:**
  - per U.1 bin (unheld `band`) and per held target;
  - at zero slide, on the unheld steps with |slide| < 1° and on `hisway:slip0`.
- **What it reports:** each fin's immersed share (p50) and its mean side force, + up the face (toward the high side).

**(3) Three arms on the held-slide rig.** Variants of the `slip0`, `slip4` and `slip8` scripts, Big seeds 1–4, 8 s.
Otherwise A0's setup: his address, `PEEL`, `FINTAP`, `PITCH` and fins ×1, with all three variants in one process per
seed (bundle `arm-probe.mjs`).
- **R:** `&hull=rail`, the rail band with its suction (a `RIDER_KEYS` option).
- **B:** `&buoyFrame=hull` (a `RIDER_KEYS` option).
- **T:** the probe's own `&finToe=0`. On each of that variant's sessions, the side fins' spec object on that board alone
  is replaced by a copy with `toe` 0. That is probe-only, and `finForce` reads the toe at each call
  (`finForces.ts:84`); the fins' tap reads the same object.
- **The comparison** is with A0's same scripts on the same seeds and waves (`p13/A0`). The riders do not push the
  water, so every variant rides the same sea.
- **Per arm:**
  - U.1's table by achieved slide: the parts, the levers, and the feet's lever from the measured contact;
  - the held balance slide (U.2's rule);
  - the water's lever against the feet's load centre (the `p` row's `Nz`, less that shape's centre of mass from the
    tail);
  - the falls within 2 s per target.
- **Arm R's board is the rail shape,** so its centre of mass and inertia are printed by `p12-inertia.ts` with
  `hull: 'rail'`, and its levers are about its own centre.
- **Prior attempts (cited, not redone):**
  - `?hull=rail` (3.2u) was refuted in 3.3 under an older balance, and its default was never ruled.
  - 3.6k: TN 4187's leading-edge force trips the board in a 40–50° carve. Here the regime is a 0–10° slide.
  - `?buoyFrame=hull` (3.3d) made the paddle slower and missed some waves.

**Predictions [I]:**
- **(1):**
  - Phase 12's hull group's nose-down moment about the board's up is mostly radiation (50 % or more), and the pressure
    is under 15 % of it in size (0.6).
  - Buoyancy's side force is under 10 % of the water's in every U.1 bin from 2° (0.7).
- **(2):**
  - At zero slide, the two side fins' net side force is down the face (0.6).
  - The low-side fin is more immersed than the high-side fin (p50) on the line (0.75).
  - The tap's fin sum matches the `b` row's `Ffin`: slope 0.95–1.05, R² ≥ 0.95 (0.8).
- **(3):**
  - **R:** the held balance slide is 1° or more under A0's (0.5).
  - **B:** buoyancy's side force changes sign or size by half or more, and the balance slide is within ±1° of A0's
    (0.5).
  - **T:** the side fins' net side force at zero slide moves up the face by half or more of A0's down-face push (0.7),
    and the balance slide is within ±1° of A0's (0.6).

### U.7 (03:24 UTC, before any row of its runs): the hold fixed, and the arms moved onto it

**What was read before this entry.** U.2's own checks on seeds 1–4 (`tools/p13hold.py`, and `tools/p13bins.py`'s
per-target table), plus one ride's `sh` rows. The rig did not hold the slide:
- it saturated on 51–72 % of the held steps;
- the achieved slide p50 was −2.3, 0.1, 3.6, 6.5, 4.8 and 5.2° for the targets 0–10, with p10/p90 about ±13°;
- every held ride fell within 2 s.

**The cause, from the `sh` rows.** The path's turn rate `wp`, taken from the board's own velocity, swung ±5–9 rad/s
with a period of about 0.5 s. When the hand turns the 2.5 kg board, the fins push it sideways at once, so its own
velocity turns too, and the feed-forward returns that turn to the hand. U.5 #8 fails as registered. U.2's held rows are
reported as they are, read by achieved slide. The yaw closure with ω after the hand held (slope 1.003–1.007,
R² ≥ 0.9996).

U.6 (3)'s arms were not run. Their queue was stopped at 03:24 before any job started, because they would have ridden
the same broken hold.

**The fix (probe env `SLIPHOLD=sys`; unset, nothing changes):**
- The slide and the path's turn rate are taken from the system's velocity through the water at the board:
  v_sys = (m_b·v_b + m_r·v_r)/(m_b + m_r) − the flow at the board. This is the 75 kg system, not the 2.5 kg board.
- Gain 4/s; clamp ±1.5 rad/s.
- Otherwise as U.2: after the step's last row, a couple on the board alone, and the `sh` row. The row adds `mode`
  'sys' and `slipB`, the board's own slide before the hand.
- Bundle `sys-probe.mjs` (`build.sh p13c`).

**The runs:** run `p13c`, Big seeds 1–4, 8 s, one process per seed.
- Variants: A0, R (`&hull=rail`), B (`&buoyFrame=hull`) and T (`&finToe=0`).
- Scripts: `hisway:slip0`, `slip2`, `slip4`, `slip6`, `slip8` and `slip10` for every variant. That is more than U.6's
  three, because variants share the script list.
- Env: `PEEL`, `FINTAP`, `PITCH`, fins ×1 and `SLIPHOLD=sys`.

**The read:**
- As U.2 and U.6, binned by the board's own achieved slide. The system's achieved slide is given per target.
- The balance slide per variant.
- The arms against A0 on the same seeds and waves.

**The rig's check (#8b, 0.5):** on A0, the system's achieved slide p50 is within 1° of the target for the targets
0–6, and the hold saturates on under 10 % of the steps.
- If #8b fails, the U.7 rows are still read by achieved slide, and the arms are compared bin by bin.
- U.5 #9–#12 are scored on both rigs.
- U.6 (3)'s predictions are scored on U.7's arms.

## Amendment V (04:10 UTC, phase 14, before any run): the held bank into the face

**The coordinator's brief** (04:06) asks: with the board held banked into the face at a set angle, and its heading held
on its path (U.7, target 0), does the game's water keep the board on the line and keep its speed? And what moment does
holding the bank take? Tests only, with probe changes and no `src`, from f697b256.

**What was read before this entry:**
- the coordinator's bank read on phase 13's rows (`tools/p13bank.py` and `p13bank2.py`), reproduced to the decimal as
  this phase's first control (V.5);
- one diagnostic on it: the closure on s with the rider's water columns swapped. Its missing 2.5 % is the body
  counted twice (`Frw`, the last substep's whole-body force, beside `Fbod`, the step mean) and the hands left out
  (`Fhd`). With `Fbod` + `Fhd` the slope is 1.0000.

### V.1 The axes (the coordinator's)
- n = normalise(−slX, 1, −slZ), from the water's slope at the board.
- s = normalise(ŷ − (ŷ·n)n), straight up the face in its plane.
- t = n × s, along the face.
- **The bank into the face:** β = atan2(bu·s, bu·n). It is + with the downhill rail up, 0 flush, and equal to the
  face's slope when the board is level.

### V.2 The bank hand (probe-only; scripts `hisway:bank<B>`, B = 0, 7.5, 15, 20, 25, 30, 35)
**The rides.** Each is placed as `band`, with the stick at 0 and U.7's yaw hold at target 0 (`SLIPHOLD=sys`). The bank
hand acts after the yaw hand, on the same step, after all the step's rows. It is booked in its own `bk` row.

**The law: a moment, not a rate.** The board's roll is tied to the rider's 73 kg through the ankle (800 N·m/rad, 80
N·m·s/rad), so a rate set on the 0.026 kg·m² board alone would be shared away within the step. The hand's moment about
t is:

τ_β = clamp(K_P (B − β) − K_D β̇ + I, ±T_MAX), with
- K_P = 500 N·m/rad (8.7 N·m per degree);
- K_D = 50 N·m·s/rad;
- β̇ = ω·t, the board's rate after the step;
- I: the integral, I ← I + K_I (B − β) STEP with K_I = 500 N·m/(rad·s). It is clamped to ±300 N·m and frozen while
  saturated;
- T_MAX = 600 N·m.

**How it is applied:**
- It acts as a couple about the board's forward axis f, of size τ_f = τ_β / (f·t). That is impulses ±τ_f·STEP/(2L)
  along the board's up, at the centre ± L along its left, with L = 0.5 m.
- It is skipped and flagged when |f·t| < 0.5 (the board pointing within 60° of the fall line).
- |τ_f| is also clamped at T_MAX.

**The board alone,** not the board and rider. The probe cannot book a hand on the attached rider's own state. On the
board alone, the hand stands for what the board's shape or the rider's feet would have to add. **The rider's coupling
moment about f** (the roll ledger's `qRid`) is reported beside it, so the cost splits into:
- the hull's righting, which is the water's part;
- the rider's ankle;
- the hand.

**What a rider could supply,** as built:
- the sole's bound, m g × 0.13 m (96 N·m at 75 kg);
- the ankle's rest range, ±0.25 rad;
- the ankle's stiffness, 800 N·m/rad.

**The `bk` row** holds: the target; β and β̇; f·t; τ_β, τ_f and the integral; the saturation and the flag; and the
board's ω after both hands (`wbA`). Every row before the hands is unchanged. `hisway:slip0` rides in the same
process as the control.

### V.3 The smoke test and the fallback
**The smoke test:**
- one process: seed 4, `PERIODS=4`;
- scripts `hisway:slip0` and `hisway:bank20`;
- written to a scratch folder of its own (`p14smoke`).

**It fails if any of these happen:**
- `bank20`'s achieved β p50 over tS 0.5–2 s is more than 5° from 20°;
- the board's |ω| passes 20 rad/s on any step;
- a ride ends in a non-finite row.

**If it fails,** a V.1b is registered with the changed law before the main runs. The smoke test's rows are not read
for anything else.

### V.4 The runs
- `p14/A0`: Big seeds 1–4, A0, 8 s, his address, the Canyon with `vb`, one process per seed.
- Flags: `PEEL`, `FINTAP`, `PITCH`, fins ×1, `SLIPHOLD=sys`.
- Scripts: `hisway:slip0`, and `hisway:bank0`, `bank7.5`, `bank15`, `bank20`, `bank25`, `bank30` and `bank35`.
- Bundle `bank-probe.mjs` (`build.sh p14`).

### V.5 The controls
1. **The coordinator's table** (`tools/p13bank.py` on `p13/A0` `band`, seeds 1–8, tS 0.25–3, axis s) is reproduced to
   the decimal. Done before this entry.
2. **`hisway:slip0`'s rows** in `p14/A0` are byte-equal to `p13c/A0`'s, every kind, plus the fins' tap.
3. **The closure on s** with `Fbod` + `Fhd`: slope 0.99–1.01 and R² ≥ 0.99 per target.
4. **The roll ledger** (`qTot` on f·I dω/dt), with ω after both hands: slope 0.95–1.05, R² ≥ 0.95 per target. Read
   from before the hands, it is reported as the confound.
5. **The yaw ledger** as U.7's.

### V.6 The read, per target (standing steps, tS 0.25–3 s, the face's own low side, from the placement)
**Per target:**
- the achieved β: p50 (p10/p90), and the saturation;
- the moments p25/p50/p75:
  - the roll hand's τ_f;
  - the yaw hand's;
  - the coupling's `qRid`;
  - the water's roll moment `qB`…`qSuc`, summed;
- along s, on the face (ff ≥ 0.2):
  - the water by part (fins, rails, pressure, added mass, radiation, buoyancy, friction, the rest);
  - gravity;
  - the body's water;
  - M a·s;
  - the closure;
- at tS 1, 2, 3, 4, 6 and 8 s:
  - the share of rides standing on the face;
  - the distance ahead of the crest (`aoc`), p50;
  - the ground speed, p50;
- the falls: within 2 s, within 4 s, and by 8 s;
- the path's turn toward the face's low side by 2 s (as `tools/p13turns.py`);
- the wave-frame speed up the face and along it (the coordinator's `vws` and `vwalong`);
- the fins: each side fin's attack and side force on s, by target. The sign shows why they push down the face past
  level.

### V.7 "Holds the line": the rule
A target holds the line if both of these are met:
- **(a)** the system's M a·s, p50 over its standing on-face steps in tS 0.25–3 s, is within ±20 N;
- **(b)** at tS 4 s, at least 8 of its rides are standing with ff ≥ 0.2 and a ground speed of 8 m/s or more.

The ride count is that target's rides read, which should be 15, the same waves as U.7.

### V.8 Predictions [I]
1. Control 2 passes (0.9). Control 3 passes on every target (0.85). Control 4 passes on every target (0.75).
2. The hand reaches its target: β p50 within 2° of B for B = 0–25 (0.5), and within 2° for 30 and 35 (0.3).
3. The water along s at B = 20 is 1.5 times its value at B = 0 or more (0.7).
4. Some target meets (a) (0.35). Some target meets (b) (0.3). Some target holds the line (0.2).
5. The fins' side force along s is negative (down the face) at B ≥ 25 (0.7). Where it is, the high-side fin's attack
   has turned toward the high side, that is, it slides up the face (0.5).
6. The roll hand's |τ_f| p50 at B = 20 is 100 N·m or more, beyond the sole's 96 N·m (0.5).
7. The coupling's `qRid` p50 opposes the hand (sign opposite τ_f) at B ≥ 20 (0.6). The rider fights the bank.
8. Falls within 4 s at B = 15–25 are no more than at B = 0 (0.4).
9. Standing and on the face at 4 s, the best target has more rides than `slip0` does (0.5).
10. Ground speed p50 at 4 s, among the rides standing, is higher at the best target than at `slip0` (0.45).
11. The path's turn toward the low side by 2 s is smaller at B ≥ 20 than at `slip0` (0.6).

### V.2b (04:15 UTC, before any run): the hand acts as the substeps run (it replaces V.2's law and its timing)
V.2's hand, one impulse after the rows, fails V.3 on paper:
- The board's roll inertia is 0.0262 kg·m². A 100 N·m hold given as one impulse per step is 1.67 N·m·s, which is
  64 rad/s on the board alone. V.3 bounds the rate at 20 rad/s.
- The ankle's damper (80 N·m·s/rad) would hand that impulse to the rider within I/c = 0.3 ms, inside the next step's
  first substep. So it would push the pair, not hold the board.

**What changes:**
- The hand's moment is applied as the substeps run, through a wrapper of `BoardBody.substep` in the probe. The
  probe already wraps `AttachedRider.finish` the same way. A board without a hand runs the substep unchanged.
- Each substep (h = 1/1920 s while standing), before the board's own solve, the hand gives the couple
  ±τ_f h/(2 × 0.5 m) along the board's up, at its centre ± 0.5 m along its left.
- **The new law:**
  - τ_β = clamp(K_P e + I, ±T_MAX), with e = target − β.
  - K_P = 2000 N·m/rad.
  - The integral: I ← clamp(I + K_I e h, ±1000), with K_I = 20000 N·m/(rad·s), frozen while saturated.
  - T_MAX = 1000 N·m. τ_f = τ_β / (f·t), clamped ±1000.
  - No derivative term. An explicit damper at this h is stable only below 2I/h ≈ 100 N·m·s/rad, and the ankle's own
    damper already damps the board's roll inside the solve.
  - The quasi-static loop: the hull and ankle together are about 1530 N·m/rad, so the integral's time constant is
    (1530 + 2000)/20000 ≈ 0.18 s.
  - **The target** ramps from β at the first held step to B over 0.25 s. The read window starts at 0.25 s.
- **What a step uses:** n, s and t come from the water sampled at the board after the step's rows (as V.1) and are
  held through the next step. β is read at every substep from the board's own up. The hand is skipped while
  |f·t| < 0.5.
- **The booking:**
  - The hand's impulse is given outside the board's own solve, so the roll ledger (`qB`…`qTot`, `qRid` its residual)
    leaves it out.
  - The `bk` row books the step just run:
    - `qH`: the hand's mean moment about f, the roll ledger's datum;
    - `qHb`: the same, about t;
    - the saturated and skipped shares of the step;
    - `qAct`: the board's own f·I·(ω_end − ω_start)/dt over the step, with ω_start read at its first substep, after
      the yaw hand.
  - V.5's control 4 is now: **qAct = qTot + qH**, slope 0.95–1.05 and R² ≥ 0.95 per target. qAct against qTot alone
    is reported as the confound.
- The yaw hand is unchanged: U.7, after the rows. Its roll part (its moment × f_y) is reported beside the bank hand's.

V.3's smoke test and its pass lines are unchanged. Every other part of V stands.

### V.2c (04:24 UTC, after V.3's smoke test failed, before the main runs): the hand turns the board about t
**The smoke test under V.2b failed V.3** (`p14smoke`, seed 4, `bank20` on two rides). Over tS 0.5–2 s:
- β p50 was 2.5° against the target of 20° (p10 1.9°, p90 14.4°).
- The hand was skipped on every step, because |f·t| was about 0.25.
- The largest |ω| was 12.8 rad/s, and no field was non-finite.

**Why it failed: the boards point down the face.** Read on phase 13's own rows after V (`p13c/A0` `slip0`, U.7's 15
rides, standing on the face, tS 0.25–3 s):
- The boards point p50 27° from straight down the fall line (p10 14°, p90 46°). On `p13/A0` `band` it is 34°.
- |f·t| is p50 0.45, and under 0.5 on 58 % of the steps.
- So a moment about the board's long axis turns it mostly about the fall line, tipping its up sideways rather than
  into the face. On this line, β is mostly the board's pitch against the face, its nose lifted off the face; the
  board's roll is the smaller share. This is a reading [I] of a measured heading [M].

**What changes:**
- **The axis.** The hand turns the board about t = n × s directly: the impulses ±J s at the board's centre ± 0.5 m
  along n, with J = τ h/(2 × 0.5 m). Its moment τ is booked whole (`qHb`, about t) and in its two parts:
  - **roll:** τ (f·t) about f, the roll ledger's datum (`qH`);
  - **pitch:** τ (−left·t) about the board's −left, the pitch ledger's datum, + lifting the nose (`mH`).
  - t is level, so the hand has no part about the world's up, and the yaw ledger's check is unchanged.
- **The law:**
  - τ = clamp(K_P e + I, ±2000) N·m, with K_P = 2000 N·m/rad and no derivative term.
  - The integral: I ← clamp(I + K_I e h, ±2000), with K_I = 40000 N·m/(rad·s), frozen while saturated.
  - The ramp and the held axes are as V.2b.
  - **Why the larger numbers:** the board's inertia about t is about 0.34 kg·m², mostly its pitch inertia (0.426),
    and its pitch is held by the hull's planing and the feet, which are stiffer than its roll.
- **Control 4** is now two lines, each with slope 0.95–1.05 and R² ≥ 0.95 per target:
  - qAct = qTot + qH (the roll);
  - mAct = mTot + mH (the pitch ledger's `p` row, with `mAct` the board's own −left·I·Δω/dt in the `bk` row).
  - The ledgers' totals alone are reported as the confounds.
- **V.6 adds the pitch** beside the roll:
  - the hand's pitch part;
  - the coupling's pitch residual `mRid`, and the feet's measured `mFt`;
  - the water's pitch (`mB`…`mSuc`);
  - what the rider's weight could supply in pitch: the feet's load times half the feet's span along the board.
- **V.8 stands as registered.** V.8.6's "roll hand's |τ_f|" is read as the hand's roll part |qH|.

**New predictions, V.8b [I]**, before any main run:
12. The hand's pitch part |mH| p50 exceeds its roll part |qH| p50 at every target of 15° or more (0.85).
13. Ground speed p50 at 4 s, among the rides standing, is lower at B = 25 than at `slip0` (0.6). A bottom held tilted
    up the face on a board heading about 27° off the fall line brakes it.
14. At B = 20 and above, the added push up the face over B = 0 comes mostly from the hull's pressure and friction, not
    the fins (0.7).

**The smoke test is run again** under V.2c, with V.3's pass lines unchanged. If it fails again, the main runs wait and
the failure is reported.

## Amendment W (05:02 UTC, phase 15, before any run): a soft push instead of a lock

**The coordinator's brief** (04:59) asks: with a constant push the rider's feet could supply, in place of phase 14's
lock, does the board stay tilted toward the top of the face without the falls? Does it stay on the face through the
ride, and at what speed? Tests only, probe-only, from 6bef4d73.

**Read before this entry:** the coordinator's split of the tilt (`tools/p13split.py`), reproduced on `p13/A0` `band`
and on `p14/A0`, as W.5's control 5. Phase 14's reading that the tilt is "mostly the nose lifted off the face" is
corrected by it: past β 10°, the rail is 58–86 % of the tilt.

### W.1 The arms (scripts `hisway:rail10`, `rail20`, `rail40`, `hisway:nose20`, `nose40`)
**Each is `hisway:slip0`** (the keep-pace line, the stick 0, U.7's yaw hold at target 0 under `SLIPHOLD=sys`) **with a
constant moment on the board alone:**
- **rail:** M = 10, 20 or 40 N·m about the board's long axis f, rolling its uphill rail into the face. The sign is that
  of f·t at the first held step (with V.1's axes), fixed for the ride. It is flagged in the row if |f·t| < 0.1 there.
- **nose:** M = 20 or 40 N·m about the board's −left, lifting its nose (the rider's weight back).

**How it is applied:**
- The moment acts inside the next step's substeps, through phase 14's wrapper of `BoardBody.substep`.
- It ramps in linearly over 0.25 s from the first held step, and is held after that.
- It is a couple: ±τh/(2 × 0.5 m) along the board's up, at its centre ± 0.5 m along its left (rail) or along f (nose).
- It is on the board alone. The rider's press stands for a weight shift, and its reaction is not put on the body [I].

**The `bp` row**, after the yaw hand's `sh` row:
- the axis, the size, the sign, the flag and the ramp's scale;
- β, f·t and left·t;
- the push's mean moments over the step just run: about f (`qH`, the roll ledger's datum), about −left (`mH`, the
  pitch ledger's datum) and about the world's up (`yH`);
- the board's own `qAct` and `mAct`, as phase 14's.

### W.3 The smoke test
**One process:** seed 4, `PERIODS=4`, `hisway:rail40` and `hisway:nose40`, into `p15smoke`.

**It passes if all of these hold:**
- after the ramp (tS ≥ 0.25 s), on every step whose substeps the push covered whole: `rail40`'s |qH| and `nose40`'s
  mH are 40 ± 0.5 N·m;
- the board's |ω| stays under 20 rad/s;
- no field is non-finite.

If it fails, W.3b is registered before the main runs. The smoke test's rows are not read for anything else.

### W.4 The runs
- `p15/A0`: Big seeds 1–4, A0, 8 s, his address on the Canyon with `vb`, fins ×1, `PEEL`, `FINTAP`, `PITCH`,
  `SLIPHOLD=sys`.
- Scripts: `hisway:slip0`, `rail10`, `rail20`, `rail40`, `nose20` and `nose40`, one process per seed.
- Bundle `push-probe.mjs` (`build.sh p15`).

### W.5 The controls
1. `slip0`'s rows and fins' tap in `p15/A0` are byte-equal to `p14/A0`'s.
2. **Roll:** qAct = qTot + qH, slope 0.95–1.05 and R² ≥ 0.95 per arm. **Pitch:** mAct = mTot + mH, the same lines.
   The ledgers' totals alone are reported as the confounds.
3. **Yaw:** yTot + yH against the board's own I dω/dt (U.7's check), slope 0.95–1.05 and R² ≥ 0.95.
4. **The closure along s,** with `Fbod` + `Fhd`: slope 0.99–1.01 and R² ≥ 0.99 per arm.
5. **The coordinator's split** reproduced on `p13/A0` `band` and `p14/A0`. Done before this entry.

### W.6 The read per arm (U.7's 15 rides, standing; `tools/p15read.py`)
- **The tilt over tS 0.25–3 s:**
  - β p50 (p10/p90);
  - its nose part and rail part, by the coordinator's split (mean, and the rail's share);
  - the heading from straight down, p50;
  - the roll, p50, and the nose up, p50.
- **The falls:** within 2 s, within 4 s, and by 8 s.
- **At tS 1, 2, 3, 4, 6 and 8 s:** the rides standing, those standing on the face (ff ≥ 0.2), the distance ahead of
  the crest (p50), and the ground speed (p50).
- **On the face, over tS 0.25–1 s and 1–3 s:** M a·s p50, and the mean M a along the horizontal ground path.
- **The moments, + into the face, p50 (p25/p75):**
  - the coupling's roll (`qRid` × sign(f·t)) and pitch (`mRid` × sign(−left·t));
  - the push's own roll and pitch, with the same signs.
- **The ankle:** |aT| p50 and p90 over tS 0.25–3 s and over 0–0.5 s, against the sole's 96 N·m.
- **The yaw hand's moment** toward the low side, p50 (p25/p75).
- **V.7's "holds the line" rule,** unchanged.

### W.7 Predictions [I]
1. Controls 1, 2 and 4 pass (0.9, 0.85 and 0.9).
2. `rail40`'s β p50 over tS 0.25–3 s is at most 3° above `slip0`'s (0.6). The balance takes up most of the push.
3. Falls within 4 s are no more than 2 of 15 at `rail10` and `rail20` (0.6), and no more than 4 at `rail40` (0.5).
4. Falls within 4 s are no more than 2 of 15 at `nose20` (0.6) and at `nose40` (0.5).
5. Some arm meets V.7's (a) (0.15). Some arm holds the line (0.05).
6. Ground speed p50 at 4 s, among the rides standing, is within ±1 m/s of `slip0`'s at `rail40` (0.6).
7. The coupling's roll (+ into the face) p50 at `rail40` is at least 30 N·m more negative than `slip0`'s (0.6). The
   rider pushes back most of the push.
8. |aT| p90 over tS 0.25–3 s at `rail40` stays under 96 N·m (0.5).
9. At 3 s, more rides stand on the face at `rail40` than at `slip0` (0.35).
10. M a·s p50 over tS 0.25–1 s at `rail40` is 30 N or more above `slip0`'s (0.4).
11. At `nose40`, M a along the path over tS 0.25–1 s is 20 N or more below `slip0`'s (0.5).

## Amendment X (05:40 UTC, phase 16, before any run): what rolls a railed board further into the face

**The coordinator's brief** (05:32) asks: over tS 0–0.5 s, the roll ledger's added-mass entry rolls the rail-pushed
board into the face by +100 to +172 N·m, while on `slip0` the water rolls it out. Which source does this, and is it the
model's own term or the wave's water? Tests only, probe-only, from e77b6e72. Nothing in `src` changes.

### X.1 The entry's four sites, as built (`src/physics/BoardBody.ts` at e77b6e72)
Each site is a `this.roll.addedMass += …` write. ν is the patch's sampled water-surface normal, r the patch's arm from
the centre of mass, f the board's long axis, and h the substep.

**A. Ruling 3's push of the water's own acceleration** (1707–1720):
- push_k = a_w·ν × m_a,k × h, booked as push_k × ((r × ν)·f).
- a_w is the water's acceleration, smoothed over 3/60 s and capped at 5 g (`WATER_INERTIA`, 211), from `waterAccel`
  (the library's `flowAccel`), `wallFollowing` or `wallInertia`.
- It acts only where the sample has wall water or the library's acceleration.

**B. `plateWall`** (`plateInertia`, 2508–2514; booked at 1758): the submerged plate's share of A, along the board's
normal. Booked once a substep when `wallAny`.

**C. The settle loop** (1910–1968), one write per patch that passes its skip test (1916):
- inertia_k = −m_a,k·Δv_ν,k − e_k·(v_ν,k + Δv_ν,k), booked as inertia_k × ((r × ν)·f).
- m_a,k = ρ·(π/8)·b_k·(A_wet + A_deck)·|n·ν| (730, 1670), the strip's one-sided added mass. b_k is the strip's beam
  and n the patch's normal.
- e_k = max(0, m_a,k − m_a,k(last substep)) (1680), the added mass gained this substep: the water entry.
- v_ν,k is the patch's velocity relative to the water along ν at the substep's start (`surfaceSpeed`, 1675).
- Δv_ν,k is its change over the substep from the implicit solve (1935).
- **The implicit added mass** is −m_a·Δv_ν. **The water entry** is −e·(v_ν + Δv_ν): its explicit half −e·v_ν (the
  assembly's push, 1686, which the ledger books here) and its implicit half −e·Δv_ν.

**D. `settlePlate`** (2619–2636), one write per station with heave:
- inertia_i = −heave_i·Δv_n,i, along the board's normal, booked as inertia_i × ((r_i × n)·f).
- heave_i = share·ρ·(π/8)·beam²·length (2498): the submerged plate's other side.

### X.2 The tap (`am-tap.ts`; `AMTAP=on` in `sline-probe.ts`)
**How it reads:**
- It turns `roll.addedMass` into an accessor. The same double is stored and returned, so every write gives the same
  value.
- It tells the sites apart by when each write comes:
  - before `plateInertia` → A, with the patch named by the last wall-method call;
  - after it → B (the first write, when `wallAny`), then C;
  - inside `settlePlate` → D.
- C and D's patches are found by replaying their own loops' skip tests on the board's arrays.

**At C, Δv_ν is recovered from the write itself:**
- inertia = write / ((r × ν)·f);
- Δv_ν = −(inertia + e·v_ν) / (m_a + e).
- So implicit + entry equals the write exactly.

**Sides:** by the sign of the patch's (or station's) arm along the board's left.

**The `am` row** follows the `sh` row on every held step. As mean moments over the step, per side:
- A, B, C's implicit added mass, C's explicit entry, C's implicit entry, D, and the writes outside the sites;
- the counts per site, and the substeps;
- per side, mass-weighted: m_a, the patches' acceleration along ν (Δv_ν/h; + out of the water), v_ν, and e;
- the most patches in a substep whose sample had wall water, and the most that had the library's acceleration.

### X.3 The runs
1. **Wave, `p16/A0`:** `hisway:slip0`, `hisway:rail10`, and `hisway:rail20` (a dose check), with `AMTAP=on`.
   Otherwise as `p15/A0`: Big seeds 1–4, A0, 8 s, `PEEL`, `FINTAP`, `PITCH`, fins ×1, `SLIPHOLD=sys`; one process per
   seed. The bundle is `am-probe.mjs` (`build.sh p16`).
2. **Flat water, `p16cap`:** `am-captive.ts`, the roll-plant lab as phase 4 used it.
   - The setup: the 73 kg rigid point rider; speed held at 8 and 9 m/s; slip 0 and yaw rate 0 held; pitch and heave
     free; 2.5 s settled level.
   - The rail: the roll ramped linearly to 0, 10, 20, 30 or −20° over 0.25 s, with the matching roll rate, then held
     for 2 s. One process per speed.
   - The bundle is `am-captive.mjs`.

### X.4 The smoke test
**One wave process:** seed 4, `PERIODS=4`, `hisway:rail10`, into `p16smoke`. **One captive process:** 9 m/s, 20°,
into `p16smoke/cap`.

**It passes if all of these hold:**
- On every row, A + B + C + D + the outside writes equals the row's total within 0.01 N·m, and that total equals the
  ledger's own added-mass entry within 0.002 N·m (the wave's `w` row `qAm`, the captive row's `qAm`).
- The count of C or D writes with no patch left is 0 on every row.
- No field is non-finite.

If it fails, X.4b is registered before the main runs. The smoke test's rows are read for nothing else.

### X.5 The controls
1. On the three scripts, `p16/A0`'s rows of every kind in `p15/A0`, and the fins' tap, are byte-equal to `p15/A0`'s.
2. **The split closes:** on every `am` row and captive row, the sites' sum equals the total and the ledger's entry (as
   X.4), with no unmatched writes.
3. **The level board is symmetric:** at captive rail 0, the steady entry (the last 1 s mean) is within ±1 N·m.
4. **The mirror:** at 9 m/s, rail 20 against −20, each part's steady roll (+ further onto the low rail) agrees within
   5 % or 0.5 N·m.

### X.6 The reads (`tools/p16read.py`)
**Wave**, U.7's 15 rides, standing steps over tS 0–0.5 s. + rolls the board into the face (× sign(f·t)). The sides
are the uphill one (whose patches lie up the face from the centre line: the side's sign × left·s > 0) and the downhill
one. Per script:
- each part's mean and p50, on each side and both;
- the slope of the uphill patches' m_a, their acceleration along ν, v_ν and e;
- the rows' wall-water and acceleration counts, and nA and nB.

**Flat water**, per speed and rail. + rolls the board further onto its low rail (× sign(left·ŷ)). The sides are the
low rail's and the high rail's. Each part is read over three windows:
- the ramp, 0–0.25 s;
- the hold's first quarter second, 0.25–0.5 s;
- the steady hold, the last 1 s.

**Question 3:** the most patches per step with wall water, or with the library's acceleration, over every row of
`p16/A0`.

### X.7 The rules
- **A part is responsible** if its rail10-minus-`slip0` difference in mean, over tS 0–0.5 s, is at least half the whole
  entry's difference.
- **It appears on flat water** if the same part at captive rails 10–30° rolls the board further onto its low rail by at
  least a quarter of its rail10 wave mean, in some window at either speed.

### X.8 Predictions [I]
1. Controls 1, 2, 3 and 4 pass (0.85, 0.8, 0.8, 0.75).
2. No patch on the wave has wall water or the library's acceleration, and A and B are 0 (0.85).
3. The responsible part on `rail10` is C's implicit added mass (0.5), C's water entry (0.3), D (0.15), or A or B
   (0.05).
4. At least 70 % of it sits on the uphill side's patches (0.7).
5. The uphill side's patches accelerate out of the water along ν (+) over tS 0–0.5 s on `rail10`, mass-weighted mean
   (0.55).
6. On flat water in the steady hold, |the whole entry| ≤ 5 N·m at every rail and speed (0.75).
7. On flat water during the ramp, the entry rolls the board back off its low rail (the mean is negative) at 20° and
   30° (0.6).
8. The responsible part does not appear on flat water by X.7's rule (0.6).

### X.4b (05:46 UTC, after X.4's smoke test failed on the captive board, before the main runs)
**The wave's smoke passed.** On 59 rows the parts equal the total within 0.002 N·m, the total equals `w`'s `qAm`
within 0.000, and there are no unmatched writes. Its rows were read for nothing else.

**The captive smoke failed** the ledger line by a factor of 60, from two causes.
1. **The script divided the ledger by the step a second time.** `BoardBody.step` already scales the ledgers to mean
   moments (by 1/dt) at the step's end. The tap's own parts equal their total within 0.002 N·m and have no unmatched
   writes. Fixed: the captive script reads the ledger as it is.
2. **The lab's board carries its 73 kg point rider as a payload.** Its body's centre of mass is about 0.9 m above the
   bottom, so its roll ledger books every moment about that point. A vertical force on a railed board's low patches
   then has a lever of about 0.9 m × sin(rail) across. The game's board books about its own centre, a few cm from the
   bottom. I found this while looking at the failing rows' time series, beyond X.4's pass lines.

**Added to the tap, for every run:**
- each part's force along its normal, per side, in N (+ out of the water): A along ν, C's implicit added mass and its
  entry along ν, D along the board's normal;
- each part's roll moment about the board's long axis through the board's own centre of mass (`position`), per side;
- the largest distance between that centre and the body's centre of mass.

**How the comparison changes:**
- On the wave (no payload) the distance is about 0 and the two moments agree.
- X.6's flat-water reads and X.7's "appears on flat water" use the forces per side, and the moments about the board's
  own centre, not the booked moments.
- The booked moments are still reported.

**Both smoke processes are run again** (the first ones kept apart as `p16smoke-v1`). The pass lines are X.4's, plus,
on the wave, the own-centre moments equal the booked ones within 0.01 N·m.

## Amendment Y (05:58 UTC, phase 16 redirected, before any run under it): the probe's hands inside the solve

**The coordinator's redirect** (about 05:56) carries the water-physics advisor's read
(`docs/research/water-physics/rail-roll-moment.md` on `claude/rail-roll-read`). The claim:
- The roll-in is the probe's, not the water's.
- Every probe hand is an `applyImpulse` kick on the bare board before the substep's solve: its moment goes through
  the board's own inertia (about f, I_b ≈ 0.026 kg·m²).
- The water's added mass (I_a ≈ 0.41–0.45 about f) is only in the solve, which never sees the kick and then takes the
  kicked motion out. So the ledger books about P·I_a/I_b, and the board feels the hand about 17 times over.

**The coordinator's addendum:** on the nose arms, in pitch, (Am − `slip0`'s)/push is 12.0 and 9.9, so they were
amplified too.

**X's main runs:**
- X's wave runs (`p16/A0`) were already running and finish as registered.
- The captive sweep (`p16cap`) was queued and runs as registered. It is not read unless Y.1 fails.
- X's split is read only to confirm or refute the advisor (Y.5).

### Y.0 The fix (`sline-probe.ts`, `HANDS=yaw,bank,push`, any of them; unset, every hand kicks as before)
**Where the moment goes:** a hand's angular impulse is added to the solve's right-hand side (rhs[3..5], world) in
`AttachedRider.coupleYaw`. Every attached substep calls it before the solve, after the rider's own yaw coupling, as
the rider's push enters it.
- **push (W):** τh about f (rail) or −left (nose). `PUSHRAMP` sets the ramp (s); the default is W's 0.25.
- **bank (V.2c):** the same PI on β, τh about t.
- **yaw (U.7's `slipHold`, and phase 9's `holdYaw`):** the same rate command about the world's vertical, served inside
  the solve on each substep:
  - J = (cmd − ω_y)·(h/T)/(S⁻¹)_yy, with T = 1/60 s;
  - S is the 6 × 6 system after the rider's yaw coupling, so the water's added mass and the rider's yaw share the
    moment;
  - a command not renewed after the last step lapses.

**The rows:**
- `sh` adds the yaw hand's mean moments over the step just run: about the world's up (`yy`, also its `tau`), about f
  (`yq`) and about −left (`ym`).
- The push and bank rows book as before.

**The ledgers now carry the hands.** Their totals and their rider residuals (qRid, mRid) include every hand inside the
solve, so the reader takes the hands out of the residuals for the coupling:
- roll: qRid − qH − yq;
- pitch: mRid − mH − ym.

### Y.1 The mechanism test [T] (`p16m-imp`, `p16m-sol`)
**The runs:**
- Scripts `hisway:slip0` and `hisway:rail10` with `PUSHRAMP=0`, a constant 10 N·m into the face from the first held
  step.
- `SECONDS=1`, `AMTAP=on`, otherwise as `p15/A0`; Big seeds 1–4.
- Once with `HANDS` unset (the push kicks the bare board) and once with `HANDS=push` (the push in the solve). U.7's yaw
  hand kicks in both.

**Per arm, on U.7's 15 rides:**
- the heel at tS 0.05 s (3 steps), less `slip0`'s: the roll toward the face and β, from tS 0;
- the ledger's added-mass entry over tS 0–0.05 s, with its split;
- (Am − `slip0`'s)/push.

**The advisor holds** if all of these hold:
- the kicked heel is at least 4 times the in-solve heel;
- the kicked (Am − `slip0`'s)/push is 8 or more;
- the in-solve one is under 2.

### Y.2 The reruns (`p16h/A0`)
- `HANDS=yaw,bank,push`, `AMTAP=on`, otherwise as `p15/A0`: Big seeds 1–4, A0, 8 s, `PEEL`, `FINTAP`, `PITCH`, fins ×1,
  `SLIPHOLD=sys`.
- Scripts: `hisway:slip0`; `rail10`, `rail20`, `rail40`; `nose20`, `nose40`; `bank15`, `bank20`, `bank25`.
- The bundle is `hands-probe.mjs` (`build.sh p16y`).

### Y.3 The controls
1. **Unset `HANDS` reproduces phase 15:** `p16m-imp`'s `slip0` rows, of every kind in `p15/A0`, are byte-equal to
   `p15/A0`'s for tS ≤ 1 s.
2. **In the solve, the ledgers close on the board's own turn:**
   - qAct (the board's I·Δω over the step) on qTot: slope 0.95–1.05, R² ≥ 0.95, on every arm with a push or bank row;
   - the yaw ledger: yTot on I·dω/dt as U.7's check, on every arm.
3. **The yaw hand serves its command:** p50 |ω_y − cmd| at the step's end, and the hold's slip p50 against U.7's.
4. **The bank hand reaches its target:** β p50 over tS 0.25–3 s within 1° of B.

### Y.4 The reads (`tools/p16hread.py`)
As W.6, per arm, on U.7's 15 rides:
- the falls within 2 s, within 4 s and by 8 s;
- β p50 (p10 / p90) with its rail/nose split, over tS 0.25–3 s;
- at 1, 2, 3, 4, 6 and 8 s: standing, on the face, ahead of the crest, and ground speed;
- on the face, M a·s and M a along the path over 0.25–1 s and 1–3 s;
- the water's roll moments by part over tS 0–0.5 s and 0.25–3 s (+ into the face);
- the coupling's roll and pitch (Y.0's residuals);
- the hands' own moments;
- the ankle |aT| p50 / p90 against the sole's 96 N·m;
- V.7's rule, unchanged.

The side note: whether his address leaves `?flowW` off, by the source and the probe's address (read only).

### Y.5 X's split, read only for the advisor
On `p16/A0` (kicked) and `p16h/A0` (in the solve), over tS 0–0.5 s: the added-mass entry by site and part, on
`rail10` and `slip0`.

**The advisor holds** if the kicked `rail10`'s excess over `slip0` is mostly C's implicit added mass, and the in-solve
`rail10`'s excess is under a quarter of the kicked one.

### Y.6 Predictions [I]
1. Y.1: the advisor holds (0.85).
2. Control 1 passes (0.9). Control 2 passes (0.8). Control 4 passes at B = 15 and 20 (0.6).
3. `slip0` in the solve stays up: at most 2 of 15 fall within 4 s (0.6). Phase 13's 15 of 15 standing at 4 s survives
   (0.45).
4. `rail10` in the solve: at most 2 of 15 fall within 2 s (0.6). `rail40`: at most 5 (0.4).
5. The water's roll on `rail10` in the solve, over tS 0–0.5 s, rolls the board out of the face (p50 < 0), as on
   `slip0` (0.7).
6. `nose20` in the solve falls no sooner than in phase 15: fall time p50 ≥ 2.8 s (0.6).
7. The held bank in the solve (B15–25): at most 7 of 15 fall within 2 s at B = 15 (0.5).
8. Some arm holds the line by V.7 (0.1).
9. The ankle |aT| p90 over tS 0.25–3 s on `rail10` in the solve is under 96 N·m (0.45).

### Y.7 (06:11 UTC, the coordinator's addendum, before any run under it): phase 9's hold in the solve (`p16q`)
**The addendum** (about 06:05) asks which earlier 3.9q phases used an `applyImpulse` hand, and whether each reading
stands. By the probe's history (`git log -S applyImpulse`), there are four such hands, all in `sline-probe.ts`:
- **`holdYaw`:** phase 9's `hisway:hold`, also phase 11's hold arms (2365a37d);
- **`slipHold`:** phase 13's `hisway:slip<N>`, U.2 and U.7, and the heading under phases 14–15 (7b72fa7b);
- **the bank hand:** phase 14 (b655bc9d);
- **the push:** phase 15 (80f01f6a).

The other hand-like moves are not kicks: phase 8's and phase 10's placements set the board's state once, through
`RideSession.place`. Phase 12 steered with the stick only. No other probe of this round applies an impulse.

**The run:** phase 9's own jobs on Big seeds 1–4: `hisway`, `hisway:band` and `hisway:hold`, `PEEL=on`, A0, 8 s, with
`HANDS=yaw`. The bundle is `hands-probe.mjs`.

**The control:** `hisway`'s and `hisway:band`'s rows are byte-equal to `p9/A0`'s on the same seeds. Neither has a hand,
so this shows the probe has not drifted since phase 9. Then `p9/A0`'s `hisway:hold` rows stand as the kicked arm.

**The read:** `RUN=p16q tools/p9read.py`, beside `p9read.py` on `p9/A0` seeds 1–4: the hold's falls within 2 s and
by 8 s, its validity (|nose − A| p90 ≤ 5°), and on the line at 2 s.

**Prediction [I]:** in the solve, the hold falls within 2 s on fewer of its placed rides than kicked (0.55). Phase 9's
'the turns were not the cause' still stands (0.6).

## Amendment Z (07:13 UTC, phase 17, before any run): the 20° bank's moment made by the rider

**The coordinator's brief** (07:09): phase 16's `bank20` held the line with an outside hand. If the rider's own feet
supply that moment, with its reaction on his body, does the game's balance keep him standing on the face at speed?
Tests only, probe-only, from cf0d6cb9.

### Z.0 The pair (`sline-probe.ts`; scripts `hisway:bank<B>b` and `hisway:bank<B>h`)
**The law is unchanged:** the same PI on β about the face's level axis t (V.2c), inside the solve as Y.0. Each
substep it asks for an angular impulse **M** = τh·t on the board.

**How the standing solve carries the body's lean.** The game's standing solve holds the body's lean in two relative
unknowns, rows 7 and 8 of its 9 × 9 system:
- **row 7, across:** its generalized impulse −hτ/L is the ankle's;
- **row 8, forward:** the same for the standing body's pitch.

A generalized impulse there is an internal pair. The body takes a force across or forward at its mass, and the board
takes the reaction. By the game's own cancellation of the swing's and the hip's couples (`coupleStanding`,
`StandingBody.couple`), that reaction is +τ about `rollAxis` for row 7 and +τ about `across` for row 8. This is how
the rider's ankle and hip already pair the body and the board.

**So a share σ of the bank's moment is put through the rider:**
- τ_r = **M**·`rollAxis` and τ_p = **M**·`across`;
- rows 7 and 8 get −σ τ_r / L and −σ τ_p / L, added after `coupleStanding` (L the leg's length);
- the board's own rows get **M** − σ(τ_r `rollAxis` + τ_p `across`), added in `coupleYaw` as Y.0's hands are. The board
  is meant to feel the whole **M** in either arm.
- **The arms:** σ = 1 for `b` (the body takes the whole reaction) and σ = 0.5 for `h` (the body takes half; the other
  half stays an outside moment on the board).
- **The part along the leg,** **M**·up, has no body unknown, so it stays on the board alone. It is reported.

**When the pair has nowhere to go, it falls back to the outside hand:**
- **A substep solved apart** (`pushBoard`: the feet cannot give the impulse, or the legs' power cap): the body's rows
  are not used. The board gets σ(τ_r `rollAxis` + τ_p `across`) back in `pushBoard`, so it still feels **M**, and the
  reaction on the body is lost for that substep.
- **Not standing or not banking:** the board gets **M**, as phase 16's hand.
- Both are counted.

**The `bk` row of a `b` or `h` arm adds:**
- the step's mean τ_r and τ_p through the rider (`pr`, `pp`, N·m, × σ);
- **M**·up (`pu`);
- the substeps paired (`nP`), solved apart (`nA`) and not standing (`nU`);
- what the board actually feels of the pair, less **M** (`eq`, `em`, `ey`, N·m, about the board's long axis, −left and
  up). Added at 07:18, before any run.

`qH` and `mH` stay the board's nominal **M** about f and −left.

**Why the board's felt moment is not exactly M** (read from `coupleStanding`, added at 07:18):
- **How the solve is built:** its rows 0–5 are the board and the body together. The body's force F (row 7 across, row 8
  forward) at its centre is internal, so the board takes −F there: −**a** × F about its centre, **a** being the rider's
  `arm`.
- **The difference:** −**a** × F equals σ(τ_r `rollAxis` + τ_p `across`) only when **a** is the leg's length along `up`.
  The feet's offset along the board turns some of the moment into yaw and some roll into pitch.
- **What the `bk` row books:** that difference (`eq`, `em`, `ey`), and |F| (`lin`, N), the push across or forward that
  the board takes with it.

**A `bd` row** (with `BODYROW=on`, every standing step of a bank arm) gives the body:
- the rider's centre of mass less the board's centre (`d`);
- the centre of mass less the feet's base (`db`);
- the board's left axis (`lf`) and half its maximum width (`hw`);
- the leg's up (`up`), its length (`L`), the ankle's torque (`aT`) and the body's bank angle (`bank`).

### Z.1 The runs (`p17/A0`, bundle `body-probe.mjs`, `build.sh p17`)
- **The setting:** Big seeds 1–4, A0, 8 s, his address on the Canyon with `vb`.
- **The env:** `PEEL`, `FINTAP`, `PITCH`, fins ×1, `SLIPHOLD=sys`, `AMTAP=on`, `HANDS=yaw+bank+push`, `BODYROW=on`.
  This is `p16h`'s env plus `BODYROW`.
- **The scripts,** one process per seed:
  - `hisway:bank20`, the control, phase 16's outside hand;
  - `hisway:bank20b`, the body takes the whole reaction;
  - `hisway:bank20h`, the body takes half.

U.7's yaw hold stays a test hand in the solve.

### Z.2 The controls
1. **`hisway:bank20`'s rows are byte-equal to `p16h/A0`'s** on every kind `p16h` wrote, on all four seeds.
2. **The pair is used:** on `b` and `h`, at least 90 % of the bank's standing substeps are paired (`nP` over
   `nP + nA + nU`), over tS 0.25–3 s.
3. **The board holds its target:** β p50 within 1° of 20° on `b` and `h`, over tS 0.25–3 s standing.
4. **The roll ledger closes:** qAct on qTot, slope 0.95–1.05 and R² ≥ 0.95, on `b` and `h`.

### Z.3 The smoke (`p17smoke`, before the main runs)
Seed 4, `hisway:bank20b` only, the same env. It must:
- run to its end;
- write `bk` rows with `nP` > 0;
- write `bd` rows;
- close Z.2's control 4 on its rides.

It is not read further.

### Z.4 The reads (`tools/p16hread.py` in `solve` mode, and `tools/p17body.py`)
Per arm, on U.7's 15 rides:
- **The falls:** within 2 s, within 4 s and by 8 s. Each fall is placed 0.25 s before it:
  - **at the crest:** 1 m or less ahead of it;
  - **otherwise down the face or up it,** by the side of the capture point (`cT`) against s, as `p15why.py` places it.
- **V.7,** unchanged.
- **The tilt:** β p50 (p10 / p90) with its rail/nose split.
- **At 1, 2, 3, 4, 6 and 8 s:** standing, on the face, ahead of the crest and ground speed.
- **The moments:**
  - the bank's moment on the board, roll and pitch p50;
  - the share through the rider (τ_r, τ_p) and along the leg;
  - the coupling's roll and pitch, less the nominal hand;
  - the ankle |aT| p90 over tS 0–0.5 s and 0.25–3 s, against the sole's 96 N·m.
- **The reserve:** each ride's lowest balance reserve, the `f` rows' `res` while standing, from the stand to the fall
  or 8 s. Its p50 and the share of rides under 0.3.
- **The body** (`bd`), standing, tS 0.25–3 s, in the face's frame:
  - its centre of mass less the uphill rail (the board's centre + σ_up `lf` `hw`, σ_up the side with `lf`·s > 0),
    along s;
  - the centre of mass less the feet, along s;
  - the leg's lean from the face's normal toward s, and from the vertical toward s's horizontal (°).

  "Leans into the face" means the lean from the vertical toward s is greater than `bank20`'s by 2° or more, p50.

### Z.5 Predictions [I]
1. Control 1 passes (0.9). Control 2 passes on both arms (0.6). Control 3 passes on both arms (0.75). Control 4
   passes (0.85).
2. `bank20b`: at most 3 of 15 fall within 2 s (0.35). `bank20h`: at most 3 (0.55).
3. `bank20b` holds the line by V.7 (0.2). `bank20h` does (0.35).
4. `bank20b`'s lowest reserve p50 is at least 0.1 below `bank20`'s (0.65).
5. `bank20b`'s ankle |aT| p90 over tS 0.25–3 s is over 96 N·m (0.55).
6. The balance leans the body into the face on `bank20b`, by the rule above (0.5).
7. Where `bank20b`'s riders fall within 2 s, most fall down the face (0.6).
8. On `bank20b`, the board's felt roll less **M** (`eq`) has |p50| under 10 % of |qH| p50, over tS 0.25–3 s (0.7).

### Z.3b (07:28 UTC, after the smoke's first rides and before the main runs): the pair's booking on substeps solved apart
**What the smoke's rows showed:**
- **Pairing:** seed 4 `bank20b`'s first four U.7 rides were 1,869 substeps paired and 307 solved apart.
- **The booking was wrong on apart substeps.** The `bk` row booked `pr`, `pp`, `eq`, `em`, `ey` and `lin` there as if
  paired, though nothing went through the rider. So the `pushBoard` wrapper now takes that substep's booking back.
- **Nothing else changed:** this is a change to the row only; the physics and the counts are as before.

**Values read before this entry:**
- **The falls:** those four rides fell at tS 0.40–0.87 s.
- **The hand:** at tS 0.25 s on wave 1 it asked 171 N·m in roll and 635 in pitch, against phase 16's −19 and −60 on
  the same wave.

No prediction changed.

**The smoke's other checks:**
- **Recorded so far:** `nP` > 0 and the `bd` rows are written.
- **Still to come:** control 4 and running to its end need the file's summary rows, which are written at its end. They
  are reported when they come.
- **The timing:** the main runs start while the smoke finishes, three at once, and the fourth when the smoke's
  process ends.

## Amendment AA (07:57 UTC, phase 18, before any run): the lean asked toward the face through his stick

**The coordinator's brief** (07:51) asks two things, with his body asked to lean into the face through the player's own
lean channel:
1. Can the balance then carry the bank's moment, paired on his body?
2. Without a bank hand, does the lean alone bank the board toward 20° and hold the line?

Tests only, probe-only, from b39a2890.

### AA.0 The lean channel (read from the source at b39a2890)
His stick's steer reaches the rider as `rider.steer = input.steer` (`src/physics/RideSession.ts:577`). On his address
(A0: `flows=three` with the shipped, empty plan library, so the movement is today's), the stick's lean then runs:
1. **The ask** (`AttachedRider.ts:4799`): `wantOwn = steer × RAIL_RANGE` (50°, `:645`), plus the hand's bend (0
   here), held within ± `most` (`:4790`). `most` is the lean a turn of TURN_RADIUS (4.5 m) holds at the board's speed
   through the water, and 0 off the plane.
2. **The ease** (`:4828`): `leanAsked` eases toward it at `leanPace` (LEAN_IN_RATE, 1.4 rad/s, `:778`).
3. **The balance's reference** (`:5168`, then `:5197`, or `:5196` with an entry mark): `leanIn = leanAsked`, and
   `predictor.tick(…, −leanIn, …, rail, faceTilt, faceSense, …)`. `rail` is the schedule's rail for that lean
   (`:5131–5152`; the line range was corrected from `:5147–5152` at 07:59, before any run).
4. **What else the stick drives on A0:** past STEER_DEADBAND (0.05), the stick also gates switches A0 does not carry
   (`turnDip`, `edgeLevels`, `boardFirst`, `reverseDip`, `entryPace`, `hipLead`, `upTurn`). With `flows`, it makes the
   planner's choice (`:5951`), which with the empty library chooses nothing.

So this is the channel his stick drives on A0. It moves the board only through what the balance does with the lean:
the ankle and the hips' twist. The twist asked comes from `rotate`, not the stick (`:6108–6114`).

### AA.1 The lean asked (`sline-probe.ts`, scripts `<script>:lean<D>`)
- **The steer each step:** the script sends s_f · (D / 50) · min(1, tS / 0.25). The ramp is the bank hand's
  (V_RAMP).
- **The side s_f:** +1 when the board's left points up the face. It is read once, on the ride's first standing step
  after the placement, from the board's left and the face's s at the board, then held for the ride.
- **The ask that results:** `leanAsked` → s_f · D, eased at 1.4 rad/s, within `most`.
- **The scripts:**
  - `hisway:bank20b:lean<D>` is phase 17's `bank20b` (the bank hand's moment paired on his body) with the lean asked.
  - `hisway:lean<D>` is `hisway:slip0` with it: U.7's yaw hand only, inside the solve, and no bank hand.
- **The env is phase 17's.** `HANDS=yaw+bank+push` acts only on scripts that carry a hand, so on `hisway:lean<D>` only
  the yaw hand acts: this is the brief's `HANDS=yaw`.
- **The rows:**
  - `BODYROW=on` now writes the `bd` row on every held arm, so `hisway:slip0` has it too.
  - The lean arms' `bd` row adds `ss`, the side.
  - Nothing else is written differently. The `o` row already carries `ask` and the rider's `bank`, and the `f` row the
    stick (`st`).

### AA.2 The runs (`p18/A0`, bundle `lean-probe.mjs`, `build.sh p18`)
Big seeds 1–4, A0, 8 s, his address on the Canyon with `vb`, with phase 17's env. One process per seed:
- `hisway:bank20b` (the control);
- `hisway:bank20b:lean10`;
- `hisway:bank20b:lean15`;
- `hisway:slip0` (the lean-only arms' reference);
- `hisway:lean10`;
- `hisway:lean15`.

### AA.3 The controls
1. **The controls are phase 17's and 16's rides.**
   - `hisway:bank20b`'s rows equal `p17/A0`'s byte for byte, on every kind `p17` wrote.
   - `hisway:slip0`'s rows equal `p16h/A0`'s on every kind `p16h` wrote.
2. **The ask is made.** On every lean arm, the `o` row's `ask` signed toward the face is within 1° of D at tS 0.5 s
   on every standing ride. This also checks the side.
3. **The ledgers close:** roll, qAct on qTot, slope 0.95–1.05 and R² ≥ 0.95, on every arm.
4. **The yaw hand holds the heading:** the slide error p50 is under 3° on every arm.

**The side check:** on seed 4's first U.7 ride, if control 2's sign is wrong, the runs are stopped, the side fixed in
a registered entry, and the runs restarted.

### AA.4 The reads (`tools/p16hread.py` in `solve` mode, and `tools/p18body.py`)
As Z.4, per arm, on U.7's 15 rides:
- the falls placed;
- V.7;
- β p50 (p10 / p90) and its split (on the lean-only arms, the bank the lean makes);
- the ride table at 1, 2, 3, 4, 6 and 8 s;
- the bank hand's moment and the rider's own, roll and pitch;
- the ankle;
- the lowest reserve, and each arm against its reference on the same waves (the stability system's rules);
- the body's lean from the vertical toward s and its centre of mass against the uphill rail.

**And, new:**
- the stick, the lean asked and the rider's bank, each signed toward the face, over tS 0.25–3 s and 0.5–3 s;
- the yaw hand's moment, abs p50 / p90 and toward the low side;
- each lean arm's change against its reference in the rider's bank toward the face and in the lean from the vertical.

The references: `hisway:bank20b:lean<D>` against `hisway:bank20b`, and `hisway:lean<D>` against `hisway:slip0`.

### AA.5 Predictions [I]
1. Control 1 passes (0.9). Control 2 passes (0.8). Control 3 passes (0.9). Control 4 passes (0.75).
2. `bank20b:lean10`: at most 3 of 15 fall within 2 s (0.3). `bank20b:lean15` (0.25).
3. `bank20b:lean10` holds V.7 (0.2). `bank20b:lean15` (0.15).
4. `bank20b:lean10`'s ankle |aT| p90 over tS 0.25–3 s is under 96 N·m (0.25).
5. `lean10` alone: β p50 over tS 0.25–3 s is at least 15° (0.3). `lean15` alone (0.4).
6. `lean10` alone holds V.7 (0.2). `lean15` alone (0.2).
7. At most 3 of 15 fall within 2 s on `lean10` alone (0.55), and on `lean15` alone (0.4).
8. The rider's bank toward the face rises against its reference, p50 over tS 0.5–3 s:
   - by at least 7° on `lean10` alone (0.5);
   - by at least 10° on `lean15` alone (0.45).
9. The yaw hand's abs p50 is at least twice its reference's on `lean10` and `lean15` alone (0.5).
10. `bank20b:lean10`'s lowest-reserve p50 is at least 0.1 above `bank20b`'s (0.35).

## Amendment AB (08:32 UTC, phase 19, before any read of the new values and before any run): why the body stops short of the lean asked

**The coordinator's brief** (08:23): asked 10–15° into the face, the body stops 12–15° short. Is that
1. the force line, which the board's path tilts toward the beach;
2. the balance's plan, which trims the ask;
3. or something else?

Tests and reads only, probe-only, from 1a0d4909. **Seen before this entry:** one `o` row and its `lc`, `w` and `bd`
rows (seed 4, wave 1, `hisway:lean10`, tS 1.0167): `rBank` −10 (the ask), `pBank` −2.90, `bank` −1.76, `uA` 0.048,
`aRest` 0.034, `cf` (−16.9, 772.4, 146.5) N. Nothing else of what AB.1 and AB.2 read.

### AB.0 What the source says (read at 1a0d4909, `src` unchanged since b39a2890)
- **The balance's target lean** is its reference's body bank, `reference.x[2]` (the `o` row's `rBank`). On A0 it is
  the lean asked: no `holdLine`, `faceTrim` or `waterHeel`, and the plan library is empty.
- **The reference is a steady turn on flat water** (`steadyTurn`, `predictiveBalance.ts:1707`, called at `:2296`):
  the board's roll, yaw rate, slip, twist and the ankle's rest that hold that bank in a coordinated turn.
- **The ankle's command** (`:2331–2344`) is u₀ = ref.u₀ − b₀ − Σⱼ K₀ⱼ (x̂ⱼ − refⱼ): the reference's rest, less the
  filter's bias, less the feedback on every state's error. It is clamped to `limits.ankle` (`:2361`).
- **Its states** (`:183`): φ the board's roll, φ̇, θ the body's bank, θ̇, r the yaw rate, β the slip, θ_t the twist,
  ω_u, δ the ankle's rest (the lagged command), τ_a the twist's command, and the heave block if carried.

**Line numbers corrected** (08:33, before any read or run): the steady turn is called at `:2302`, the command's loop
is `:2338–2349`, the clamp `:2362`, and the state order `:179–180`.

### AB.1 The reads on the rows already written (`tools/p19line.py`)
On `p18/A0`'s `hisway:slip0`, `hisway:lean10` and `hisway:lean15`, and `p17/A0`'s `hisway:bank20` (the outside hand,
the board banked 20° and carving up the face). U.7's rides, standing steps. Windows by tS: 0–0.5, 0.5–1, 1–2 and
2–3 s, each p50 (p10 / p90).

**Two planes, both signed + toward the face:**
- **A, across the heading** (the axis `ss` · (the heading's horizontal left)): the plane of the stick's lean, the
  balance's bank and the rider's `bank`;
- **B, about the face's level axis** (h, the horizontal part of s): the tilt toward the top of the face.

**In each plane:**
1. the lean asked, the balance's target (`rBank`), its reference roll (`rRoll`) and its estimate (`pBank`) (plane A
   only);
2. the body's lean from the vertical: the leg line (the `bd` row's `db`, the centre of mass less the feet), and the
   game's own `bank` (plane A);
3. **the force line:**
   - the rider's own: the contact force on him (the `lc` row's `cf`);
   - the system's: f = a − g, with a the mass-weighted change of `vb` and `vr` over the step (p16hread's).
   - The system's a is split into the part along the system's velocity (the path's speed-up) and the part across it
     (the turn's centripetal part). Each part's tilt is atan(part · axis / f_y).
4. the body less each force line;
5. **the centre of mass across the deck** (the board's left, toward the face rail): less the feet (`db`), and less the
   board's centre (`d`), with the half width `hw`;
6. **the rider's roll moment on the board** (`w.qRid`, less the hands inside the solve as p16hread books them), + toward
   the top of the face, and its lever: the moment over |cf|;
7. **the ankle:** |aT| p50 / p90 against 96 N·m, and the leg line's angle off the rider's force line that the sole
   allows, asin(96 / (|cf| L)).

### AB.2 The tap: the ankle command's terms (`LQTAP=on`, run `p19/A0`, bundle `lq-probe.mjs`, `build.sh p19`)
**What the rows lack:** the reference's rest and its other states, the gains, the estimate's other states and the
bias.

**The tap:**
- It sets the predictor's `keepDesign` (a copy of each tick's model, gains and clamps; reads only, `:2365`).
- Every standing step of a held arm, it writes an `lq` row: `ref.x`, `ref.u`, x̂ (`predicted`), K₀ (`kept.k[0]`), b₀,
  the raw and sent commands, the clamps and the tick count.

**The runs:** Big seeds 1–4, A0, 8 s, phase 17's env with `LQTAP=on`; `hisway:slip0`, `hisway:lean10`,
`hisway:lean15` and `hisway:bank20`.

**The reads (`tools/p19lq.py`), in the same windows, toward the face:**
- ref.u₀;
- −b₀;
- each state group's feedback, −K₀ⱼ (x̂ⱼ − refⱼ), grouped: roll (φ, φ̇), bank (θ, θ̇), yaw (r, β), twist (θ_t, ω_u),
  lags (δ, τ_a), heave;
- the raw and sent commands, and how often the clamp binds;
- the reference's roll, yaw rate and slip against the estimate's.

### AB.3 The controls
1. **The tap changes nothing.** Every row of every kind `p18/A0` wrote for `slip0`, `lean10` and `lean15`, and every
   row `p17/A0` wrote for `bank20`, is equal byte for byte in `p19/A0`.
2. **The split closes.** ref.u₀ − b₀ + Σ terms equals the raw command within 1e-6 rad on at least 99 % of the rows.
3. **The force line is the contact's.** |cf| p50 over tS 0.5–3 s is within 10 % of m |a_r − g| from `vr`'s change, on
   every arm.

### AB.4 The verdict rule (registered now)
On `lean10` and `lean15` over tS 0.5–3 s:
- **(1) the force line** stops the lean if the ankle's |aT| p90 is at least 90 N·m, or the leg line sits within 3° of
  the most the sole allows off its own force line.
- **(2) the plan** stops it if neither holds, and the sent rest falls short of the reference's by at least half of the
  shortfall (the ask less the body's `bank`). The groups of AB.2 say which errors drive the trim.
- **(3) something else** otherwise, named from the reads.

### AB.5 Predictions [I]
1. Control 1 passes (0.85). Control 2 passes (0.8). Control 3 passes (0.7).
2. `rBank` equals the ask within 0.1° on at least 95 % of standing steps over tS 0.5–3 s, on `lean10` and `lean15`
   (0.85).
3. On `lean10`, the sent rest toward the face p50 over tS 0.5–3 s is under half of ref.u₀ (0.55).
4. On `lean10` over tS 0.5–3 s, the largest group against the lean is:
   - the roll (the board does not roll as the steady turn asks) (0.4);
   - the yaw (the board does not turn) (0.35);
   - another group (0.25).
5. On `lean10` and `lean15`, the leg line in plane A sits within ±4° of the rider's own force line, p50 over tS
   0.5–3 s (0.6).
6. On `slip0` over tS 1–3 s, the system's force line is at least 6° from the vertical away from the face in plane A
   (0.55), and toward the beach in plane B (0.7).
7. On `lean10`, the system's force line in plane A moves at least 3° toward the face against `slip0`, p50 over tS
   0.5–3 s (0.3).
8. On `bank20`, the system's force line in plane A is at least 3° toward the face, p50 over tS 1–3 s (0.5).
9. The verdict is (2) the plan (0.6), (1) the force line (0.2), (3) something else (0.2).

## Amendment AC (09:08 UTC, phase 20, before any run): the board's roll aim held at the balance's own estimate

**The coordinator's brief** (09:03). Hold the balance's aim for the board's roll each tick at its own estimate, so
that the roll term is zero and the rest of the command is unchanged. Then:
- Does the lean asked stand the body about 10° off its line?
- Does it make about 70 N·m?
- Does the board bank toward 15–20° and hold the line?

**The route.** Tests only, by the probe-only route: rewrite the command and the filter's copy of it after the tick.
No `src` switch. From b5810feb, on the same 15 waves, with U.7's heading hold in the solve.

**Seen before this entry:** nothing of any run with the rewrite. A trial build of the probe was compiled (not run) and
deleted.

### AC.0 What the source says (read at b5810feb; `src` last changed at f1f70d90)
- **The command.** `tick` (`predictiveBalance.ts:2176`) forms the ankle's command u₀ = ref.u₀ − b₀ − Σⱼ K₀ⱼ (x̂ⱼ − refⱼ)
  (`:2338–2349`).
  - It keeps the raw value (`raw`, `:2360`) and clamps u₀ (`:2362`).
  - It pushes the clamped pair onto `commands` (`:2366`), copies it to `sent` (`:2368`) and returns `sent` (`:2371`).
- **The filter reads only `commands`:** its one-step model reads the command N ticks back (`:2226`), and the
  prediction over the delay reads the last N (`:2260`). Nothing else in `src` reads `commands`.
- **The rider's ankle reads the raw command,** `heldAnkleRaw = −predictor.raw[0]` (`AttachedRider.ts:5204`), before its
  own limits (`:5208` on). The twist (`sent[1]`) is read from the returned pair.
- **On A0** no `CommandTuning`, `boardFirst` hold or plan is on. The plain loop forms u₀, and the `lq` rows' closure
  (phase 19) confirms it.
- **The model's states:** 0 the board's roll, 1 its rate, 4 the yaw rate.

### AC.1 The rewrite (`sline-probe.ts`, `AIMHOLD=roll | roll+yaw`)
- **Where:** inside the probe's tick wrapper (3.8h's, on `PredictiveController.prototype`; `PROBE` on, as in every
  phase-19 run). So it acts from the first tick of every balance in the process.
- **What it does, after the original tick:**
  - It takes T = −Σ_{j∈S} K₀ⱼ (x̂ⱼ − refⱼ) over the held states S, with the tick's own gains (`kept.k[0]`, kept on
    every tick by the wrapper as before), estimate (`predicted`) and reference (`reference.x`). S is {0, 1} for `roll`
    and {0, 1, 4} for `roll+yaw`.
  - raw₁ = raw₀ − T, and sent₁ = clamp(raw₁) within the tick's own clamps (`kept.least`, `kept.most`).
  - It writes raw₁ to `raw[0]`, and sent₁ to `sent[0]` (the returned pair) and to the last entry of `commands` (the
    filter's copy).
  - The twist command is untouched.
- **The `lq` row** (`LQTAP=on`) gains an `am` field, only with `AIMHOLD`:
  - the rewrite's tick, raw₀, sent₀, T, raw₁, sent₁, to 9 decimals;
  - the filter's last entry after the rewrite (`fc`) and before this tick (`fp`);
  - the rider's `heldAnkleRaw` (`ar`).
- **Holding the aim at the estimate is the same as zeroing T.** Each held state's error x̂ⱼ − refⱼ becomes 0, and
  nothing else in u₀ changes. The reference itself (`reference.x`, the `o` row's `rRoll`) is left as the tick made it,
  so the rows still show what the balance aimed at.

### AC.2 The runs (`p20`, bundle `aim-probe.mjs`, `build.sh p20`)
- **The setup:** Big seeds 1–4, A0 (`@1,8`), 8 s, phase 19's env:
  `PEEL=on, FINTAP=on, PITCH=on, KNOBS=fins=1, SLIPHOLD=sys, AMTAP=on, HANDS=yaw+bank+push, BODYROW=on, LQTAP=on`.
- **The arms:**

  | run | arms | `AIMHOLD` |
  |---|---|---|
  | `p20/C` (the control) | `hisway:lean10` | unset |
  | `p20/R` | `hisway:slip0`, `hisway:lean10`, `hisway:lean15` | `roll` |
  | `p20/RY` | `hisway:lean10`, `hisway:lean15` | `roll+yaw` |

- **The order:** `R` runs first, then `RY`, then `C`. There are 12 game processes in all, at most 4 at a time.

### AC.3 The controls
1. **The control is byte-equal.** `p20/C`'s `hisway:lean10` rows equal `p19/A0`'s on every kind `p19` wrote, `lq`
   included (`tools/p17ctl.py`).
2. **The rewrite is the original less the term.** On every `lq` row of `R` and `RY` (`tools/p20aim.py`):
   - raw₁ = raw₀ − T within 2e-9 rad;
   - T, recomputed from the row's own k0, xh and rx, within phase 19's rounding bound;
   - sent₁ = clamp(raw₁) within 1e-9 rad;
   - the row's `raw` and `sent` equal raw₁ and sent₁ within 1e-7;
   - raw₀ closes with all the terms, as phase 19's control 2: within its rounding bound.
3. **The filter's copy is the command sent.** On every such row:
   - `fc` = sent₁ within 1e-9;
   - on consecutive ticks, the next row's `fp` = this row's sent₁ within 1e-9;
   - `ar` = −raw₁ within 1e-9.
4. **The heading is held and the ask is made**, as AA.3's controls 2–4 (`tools/p16hread.py`, `solve`; and the `o`
   rows):
   - the yaw hand's slide error p50 is under 3°;
   - the `o` row's `ask`, signed toward the face, is within 1° of D at tS 0.5 s on every standing ride;
   - the roll ledger closes (qAct on qTot, slope 0.95–1.05, R² ≥ 0.95).

### AC.4 The reads, per arm (U.7's 15 rides; references `p19/A0` and `p18/A0`, the same arm without the rewrite)
- **Phase 19's reads** (`tools/p19line.py`), over 0–0.5, 0.5–1, 1–2, 2–3 and 0.5–3 s, plane A:
  - the lean asked, `rBank`, the body's `bank`;
  - the force lines (the rider's and the system's), with the turn's and the slide's parts;
  - the body off its line, and the shortfall;
  - the centre of mass against the feet;
  - the rider's roll moment and its lever;
  - the ankle against 96, and the sole's allowance.
- **The command** (`tools/p20aim.py`, and `tools/p19lq.py` for the terms by group): T, sent₀ and sent₁ by window, and
  the remaining groups.
- **As AA.4** (`tools/p16hread.py` in `solve` mode, `tools/p18body.py`):
  - falls within 2 s, within 4 s and by 8 s, and where each comes (across the face, below it, at the crest) with the
    capture point's side;
  - V.7 (a) and (b);
  - β p50 (p10 / p90) and its rail and nose split;
  - the ride table at 1, 2, 3, 4, 6 and 8 s: standing, on the face, distance ahead of the crest, ground speed;
  - the rider's own roll and pitch moments, the water's roll, and the yaw hand;
  - the lowest reserve, and each arm against its reference on the same waves (the stability system's rules);
  - the body's lean from the vertical toward s, and the centre of mass against the uphill rail.
- **`RY` against `R`** on the same lean.

### AC.5 The verdict rule (registered now)
The cause named in phase 19 is the roll term, holding the body near its line.

**Confirmed** if, on both of `R`'s lean arms, p50 over tS 0.5–3 s standing:
- (i) the body off the system's force line (plane A) rises by at least 4° against the same arm in `p19`: `lean10` from
  +1.8° to at least +5.8°, and `lean15` from +2.9° to at least +6.9°;
- and (ii) the rider's roll moment on the board rises by at least 20 N·m: from 13 to at least 33, and from 21 to at
  least 41.

**Partly** if (i) and (ii) both hold on one lean arm only, or only one of them holds on both.

**Not confirmed** otherwise.

**When riders fall early:** if fewer than 8 of 15 riders stand through tS 1 s on an arm, that arm is read over tS
0.5–1 s against `p19`'s same window, and the verdict says so.

**The brief's full answer** is reported alongside, but not as the verdict:
- the body at least 8° off its line;
- a moment of at least 55 N·m;
- β p50 at least 15°;
- V.7.

**"Unstable"** means at least 5 of 15 fall within 2 s on an arm, or within 4 s, against 0–1 on its reference. The
lowest reserve cannot carry this test, because the references' p50 is already 0.02–0.05.

### AC.6 Predictions [I]
1. **The controls:** 1 passes (0.85); 2 (0.9); 3 (0.9); 4, the heading (0.7), the ask (0.85) and the ledger (0.85).
2. On `R` `lean10`, the sent rest toward the face is at least +3°, p50 over tS 0.5–3 s (0.6).
3. **The body off its line** on `R` `lean10`: at least +5.8° (0.5); at least +9° (0.15). On `R` `lean15`: at least
   +6.9° (0.5).
4. **The rider's roll moment** on `R` `lean10`: at least 33 N·m (0.45); at least 60 N·m (0.15).
5. **β p50 over tS 0.25–3 s:**
   - `R` `lean10`: at least 8° (0.35); at least 15° (0.1);
   - `R` `lean15`: at least 8° (0.4).
6. **V.7:** some `R` or `RY` arm meets (a) (0.15); some holds the line (0.1).
7. **Unstable:** `R` `lean10` (0.3); `R` `lean15` (0.35); `R` `slip0` (0.2).
8. On `R` `slip0`, the body off its line moves at least 2° toward the face against `p19` (0.5).
9. On `lean10`, `RY` and `R` differ by at most 1° in the body off its line (0.65).
10. **The verdict:** confirmed (0.45), partly (0.3), not confirmed (0.25).

## Amendment AD (10:02 UTC, phase 21, before any run): the ankle aimed at the body's offset from its own force line

**The coordinator's brief** (09:55). Hold the roll aim as in `p20/R`. Then aim the ankle at the body's offset from its
own force line, not at a lean from the vertical. Two questions:
- Can the body hold about 10° off its line, about 70 N·m, and stay up?
- Does the board then bank toward 15–20° against the water and hold the line?

**The route.** Tests only, by the probe-only post-tick rewrite of phase 20. No `src` switch. From b031db32, on the same
15 waves, with U.7's heading hold in the solve.

**Seen before this entry:**
- nothing of any run with the aim. A trial build of the probe was compiled (not run) and deleted;
- one read of `p20/R`'s rows, already published, for the ankle torque's sign: side × `aT` rises with the offset toward
  the face. On `lean10`, the mean is +27.7 N·m at a mean offset of +3.7°.

### AD.0 What the source says (unchanged from AC.0; `src` last changed at f1f70d90)
- The tick, the clamps, the filter's copy and the rider's read of the raw command are as AC.0.
- **The signals the aim reads**, all at a standing step's end:
  - the rider's mean contact force over the step (`contact.force`, as the `lc` row);
  - the centre of mass (`position`) and the feet (`baseWorld`), as the `bd` row's `db`;
  - the board's heading (local +z) and left (local +x);
  - the ankle's torque (`ankleTorque`, the `bd` row's `aT`).
- **The ankle's rest range** ±0.25 rad (`ANKLE_REST_RANGE`, `AttachedRider.ts:569`) is the nominal sole:
  - `footReach` 0.13 m × m g = 95.7 N·m at 75 kg, over a series stiffness of about 382 N·m/rad (the ankle's 800 in
    series with the hull's 730);
  - so 1° of rest is about 6.7 N·m at that stiffness.

### AD.1 The aim (`sline-probe.ts`, `OFFAIM=<D>` with `AIMHOLD=roll`)
- **The signal, θ.** At each standing held step's end, θ = tilt_A(the centre of mass less the feet) − tilt_A(the
  rider's mean contact force over the last 12 steps, 0.2 s), in degrees, + toward the face.
  - tilt_A(v) = atan2(v · e_A, v_y). e_A = side × the heading's horizontal left: plane A, as `p19line.py`.
  - The side is the lean stick's (the board's left on the face's s at the board). On the lean arms it is the stick's
    own side; otherwise it is read by the same rule when the aim's state is made, on the ride's first standing step.
- **The integral, I** (degrees of the ankle's rest, + toward the face):
  - I is 0 until tS 0.5 s.
  - From then on, each step: dI = clamp(K_I (D − θ) Δt, ±R Δt), and I = clamp(I + dI, ±C).
  - **The gains:** K_I = 1.0 s⁻¹; R = 4°/s; C = 10°; Δt = 1/60 s.
- **Anti-windup and the sole:**
  - **Freeze:** there is no growth toward a side (the step's dI is 0) while either holds:
    - the ankle's torque toward that side (side × `ankleTorque`, at the step's end) is 86 N·m or more;
    - the last tick's rewritten raw command is past the balance's clamp toward that side.
  - **Bleed:** while the ankle's torque toward I's side is past 96 N·m, I bleeds back toward 0 at R.
  - **The cap's reach:** C = 10° of rest is about 67 N·m at the nominal series stiffness. So the integral alone cannot
    reach the sole. The freeze and the bleed hold the total, and the balance's own clamp of ±0.25 rad still bounds the
    sum sent.
- **The command.** Each tick, after the roll term's removal (AC.1, unchanged), raw₁ = raw₀ − T + u_I.
  - u_I = −side × I × π/180 is I toward the face, in the model's sign. Toward the face is −side × the model's value.
  - sent₁ = clamp(raw₁). raw₁ and sent₁ are written to `raw`, `sent` and the filter's copy, as AC.1.
  - A tick uses the I that the previous step's end left.
- **Why these gains** [I]:
  - On `p20/R` `lean10`, the offset is 4.2° and the moment 30 N·m, so about 7 N·m per degree off the line. The
    10° asked is therefore about 70 N·m.
  - If the balance lets half to all of a degree of I through into offset, K_I = 1 s⁻¹ settles the aim over 1–2 s,
    inside the 0.5–3 s that V.7 reads.
  - R keeps the push under 4° of rest (about 27 N·m) a second.
  - The gains are fixed here and are not tuned after any run.
- **The rows:**
  - an `oa` row on each standing held step: side, the mean's count, the force line's mean tilt, the leg line, θ, the
    error, dI, I, the mode (0 integrating or idle, 1 frozen, 2 bleeding), the ankle's torque toward the face, the
    clamp flag and the tick;
  - the `lq` row's `am` gains `off` (u_I, in rad).
  - Unset, `OFFAIM` reads and writes nothing.

### AD.2 The runs (`p21`, bundle `offset-probe.mjs`, `build.sh p21`)
- **The setup:** Big seeds 1–4, A0 (`@1,8`), 8 s, `p20/R`'s env:
  `PEEL=on, FINTAP=on, PITCH=on, KNOBS=fins=1, SLIPHOLD=sys, AMTAP=on, HANDS=yaw+bank+push, BODYROW=on, LQTAP=on,
  AIMHOLD=roll`.
- **The arms:**

  | run | arms | `OFFAIM` |
  |---|---|---|
  | `p21/C` (the control) | `hisway:lean10` | unset |
  | `p21/T10` | `hisway:slip0`, `hisway:lean10` | 10 |
  | `p21/T6` (the dose) | `hisway:lean10` | 6 |

- **The order:** `C`, then `T10`, then `T6`. There are 12 game processes in all, at most 4 at a time.

### AD.3 The controls
1. **The control is byte-equal.** `p21/C`'s `hisway:lean10` rows equal `p20/R`'s on every kind `p20` wrote, `lq`
   included (`tools/p17ctl.py`).
2. **The rewrite is the original, less the term, plus the aim.** On every `lq` row of `T10` and `T6`
   (`tools/p21off.py`):
   - raw₁ = raw₀ − T + `off` within 2e-9 rad;
   - T, recomputed, within phase 19's rounding bound;
   - sent₁ = clamp(raw₁);
   - the row's `raw` and `sent` equal raw₁ and sent₁;
   - raw₀ closes with all the terms;
   - `fc` = sent₁, the next tick's `fp` = sent₁, and `ar` = −raw₁.

   All are as AC.3's 2–3.
3. **The integral follows its law.** On every `oa` row (`tools/p21off.py`):
   - I and dI are 0 before tS 0.5 s;
   - |dI| ≤ R Δt;
   - I = clamp(the previous row's I + dI, ±C), within the rows' rounding;
   - mode 1 only with the freeze's condition on the growth's side; mode 2 only with the ankle past 96 N·m on I's side;
   - the next tick's `off` = −side × I × π/180, within the rounding (3e-8 rad);
   - on the lean arms, the row's side equals the `bd` row's `ss`.
4. **The heading is held and the ask is made**, as AC.3's 4.

### AD.4 The reads, per arm (U.7's 15 rides)
**The references:** `p21/C`, which is `p20/R`'s `lean10`, and `p20/R`'s `slip0` for `slip0`.
- **The aim itself** (`tools/p21off.py`), by window: 0–0.5, 0.5–1, 1–2, 2–3, 3–4 s and 0.5–3 s pooled.
  - θ, the error, I, and the share of steps frozen, bleeding and at the cap;
  - the ankle's torque toward the face (p50, p90 and the largest), and the steps past 86 and past 96 N·m;
  - the command by window: T, u_I, sent₀, sent₁ and the terms by group.
- **Phase 19's reads** (`tools/p19line.py`), plane A:
  - the leg line less the rider's own force line, and less the system's;
  - the rider's roll moment and its lever;
  - the ankle against 96;
  - the sole's allowance.
- **Phase 16's reads** (`tools/p16hread.py`, `solve`):
  - β p50 with its rail and nose split;
  - the moments on the board and the water's roll;
  - the ride table and M a·s;
  - V.7.
- **Phase 18's reads** (`tools/p18body.py`, `tools/p18roll.py`): falls placed, where they happen and which way; the
  reserve; the body in the face's frame; the roll ledger.
- **Against the references** (`tools/p20cmp.py`): falls at 2, 4 and 8 s, the fall times, the lowest reserve and the
  stability system's rules ride by ride.

### AD.5 The verdict rule (registered now)
**Part 1: does the body hold about 10° off its own line, about 70 N·m, and stay up?** Read on `T10` `lean10`, p50 over
tS 0.5–3 s standing (`p19line.py`'s pooled window), with three conditions:
- (i) the leg line less the rider's own force line (plane A) is at least 8°;
- (ii) the rider's roll moment on the board is at least 55 N·m;
- (iii) it stays up: at most 2 more riders fall by 4 s than on `p21/C`, and the arm is not "unstable" (AC.5's
  definition).

The answer:
- **Yes** if (i), (ii) and (iii) all hold.
- **Partly** if (i) and (ii) hold without (iii), or (iii) holds with one of (i) and (ii).
- **No** otherwise.

`T10` `slip0` is read by the same rule against `p20/R` `slip0` and reported beside it, not as the verdict.

**Part 2: does the board bank toward 15–20° against the water and hold the line?** Read on `T10` `lean10`.
- **Yes** if β p50 over tS 0.25–3 s (`p16hread.py`) is at least 15° and V.7 holds.
- **Partly** if β p50 is at least 10°, or V.7's (a) holds.
- **No** otherwise.

**The dose** (`T6`) is reported beside the verdict: its θ, moment, β and falls between `C`'s and `T10`'s.

**When riders fall early:** as AC.5. If fewer than 8 of 15 stand through tS 1 s on an arm, that arm is read over tS
0.5–1 s, and the verdict says so.

### AD.6 Predictions [I]
1. **The controls:** 1 passes (0.95); 2 (0.9); 3 (0.85); 4 (0.8).
2. **The body off its own line** on `T10` `lean10` (C's is 4.2°): at least 6° (0.65); at least 8° (0.4).
3. **The rider's roll moment** on `T10` `lean10` (C's is 30 N·m): at least 40 N·m (0.6); at least 55 N·m (0.35).
4. **β p50 over tS 0.25–3 s** on `T10` `lean10`: at least 10° (0.2); at least 15° (0.07).
5. **V.7:** some arm meets (a) (0.1); some arm holds the line (0.05).
6. **Unstable:** `T10` `lean10` (0.35); `T10` `slip0` (0.3); `T6` (0.2).
7. **The ankle:**
   - its |aT| p90 over tS 0.5–3 s is 96 N·m or less on every arm (0.85);
   - on `T10` `lean10`, I is at its cap on at least a quarter of the steps from tS 1 s (0.35);
   - it is frozen on at least a tenth (0.3).
8. **The dose:** on `T6` `lean10`, θ p50 lies between `C`'s and `T10`'s (0.7).
9. **`T10` `slip0`:** θ is at least 6° (0.45).
10. **The verdict:**
    - Part 1: yes (0.3), partly (0.35), no (0.35);
    - Part 2: yes (0.05), partly (0.2), no (0.75).

## Amendment AE (11:17 UTC, phase 22, before any run): P2, the board on the face in the balance's picture

**The brief** (the coordinator, 11:05, with his scope update of 11:06). His ruling, "P2 on the bench", chose P2 over the
climb-back, so the ankle tests are closed. P2 is phase 6's design: P1 (the face's righting) plus the face's grip, the
slip's side force ×0.55 near flat with the slip's yaw moment. As put to him, it is tested on the bench first (falls, turn
speed, the stability report), then put behind a switch for his ride. The scope update makes it an off-by-default `src`
option now, so the benches run through the game's own switch and his switch is the same code. Two questions:
1. With the face's righting and grip in the picture, does the lean asked through the stick stand his body off its line?
   Does it bank the board into the face and hold the line (V.7)? The balance runs unmodified apart from the picture: no
   roll-aim hold, no offset aim.
2. What does it do to the first up turn and to the 8 s ride: falls, stalls and turn speed?

**Seen before this entry:**
- phase 6's fit and design (README, phase 6) and phase 5's and amendment O's lines;
- the source of the picture's route (below);
- the rail table below, computed from tables already in the README (`PLANT_SPEEDS`, `RAIL_PLANT` and phase 4's cells;
  `tools/p22scales.py`, read only).

No run with the picture, and no design built on it, has been read. The option's unit tests (`facePicture.test.ts`)
check its arithmetic and that the designs below 9 m/s are bit for bit today's; they read no ride.

### AE.0 What the source says (`src` last changed at f1f70d90)
- **The design at a knot:** `scheduledDesign(speed, depth, rail, weights)` builds `plantAt(…)` and caches the design by
  a key that carries the weights' JSON (`predictiveBalance.ts`). The blend reads the speed knots 4–12 m/s every 0.5
  (held at 12 above), the depth knots 0, 0.195, 0.30 and 0.45 m, and the rail knots 0, 10, 15, 20, 30 and 40°.
- **The rail the schedule reads is capped at 12°** (`SCHEDULE_RAIL_CAP`, `AttachedRider.ts`). So every design reads the
  0, 10 and 15° knots only, the 15° knot with at most 0.4 of the weight (rails 10–12°).
- **`plantAt`'s `scales`** multiply each of the water's twelve derivatives (the straight row plus the rail's correction)
  term by term, before `boardDerivatives` moves them to the composite point. It is the route by which
  `multipliedPlantAt` passes 3.6m's and 3.6t's water multipliers. `multipliedPlantAt` also scales the inertias and drops
  the shipped call's `sink`, `tableSpeed`, `twist` and `lever` options; so P2 passes its `scales` to the shipped call
  itself, every other option unchanged.
- **The weights route:** `AttachedRider` builds `{ ...DEFAULT_WEIGHTS, …switches, ...balance.weights }`, and the turn,
  free and plan weights derive from it. So a `picture` there reaches every design the balance uses.

### AE.1 The option (off by default)
- **`DesignWeights.picture`** gains two values, `'face'` (P2) and `'faceRighting'` (P1), beside `'measured'` and
  `'deep'`.
- **`AttachedRiderOptions.facePicture: 'on' | 'righting'`**, through `RideSessionOptions`, `SurfZoneConfig` and
  `SurfZoneRunner`. **The URL switch is `?facePicture=on`** (P2) or **`?facePicture=righting`** (P1)
  (`PhysicalMode.facePictureSwitch`). Anything else is off. Online rooms pin it off (`main.ts`). With `?deepPicture=on`
  the deep picture is the one built.
- **Unset, every default path is byte-unchanged:** the weights object is built as before (the new spread is
  `undefined`), and the shipped `plantAt` call gets no `scales`. The probe's and the stability script's `RIDER_KEYS`
  gain `facePicture`, which reads nothing when it is unset.

### AE.2 The scales (`src/physics/facePicture.ts`, `facePictureScales(speed, rail, kind)`)
- **The speed:** the full scale at 9 m/s and above, held above 12 (the schedule's own clamp); 1 at 8.5 m/s and below;
  linear between. On the 0.5 m/s knots, every knot from 9 m/s carries it, and none below does.
- **The righting** (`rollK`, the roll moment per roll), P1 and P2:
  - ×0.85 at rails up to 10° (phase 6: 0.79–0.87 of today's under 12°);
  - at 15° and above, phase 6's "a third of the way from today's 9 m/s rail rows to phase 4's flat rows" at the 15°
    knot: ×0.8892, 0.8709, 0.9077, 0.7729, 0.7422, 0.7219 and 0.7025 at 9, 9.5, … 12 m/s (`tools/p22scales.py`);
  - linear between 10 and 15°.
  - **Above 15° the 15° value is held.** At 20°, today's righting passes through zero near 10 m/s, so the rule's ratio
    there (−0.15 to 1.29) is not a scale. Under the 12° cap no design reads a knot above 15°.
- **The grip**, P2 only: the side force per slip (`slipY`) ×0.55 and the yaw moment per slip (`slipN`) ×0.535, at
  every rail. The grip was compared only under 12° (phase 6), so on the rail the one scale is carried: phase 6's [I],
  one slip force at half strength at an unchanged lever.
- **Everything else ×1:** the roll moment per slip (not read on the face), the roll's side force and yaw moment, the
  yaw-rate and roll-rate rows, the inertias and the twist. Every stance alike: the water's rows have no stance.
- **A consequence of the arithmetic, not a choice:** the composite's yaw damping carries the slip's sweep over `ahead`
  (`boardDerivatives`), so it moves with the grip, as under 3.6e's and 3.6m's multipliers.

### AE.3 Prior attempts, and how P2 differs
- **3.6m `picture: 'measured'`** built every design on 3.6e's fitted *response* multipliers (all twelve, with the
  inertias, every stance). Its side force per slip went ×1.00, ×11.2 and ×13.4, the other way. Gate: 0 of 12.
  **P2** moves two physical terms read from the forces on the face, at 9 m/s and above, and nothing else.
- **3.6t `?deepPicture=on`** (3.6n's R1) carried a refit in the deep stances only, fading out by 12°, with the grip at
  ×2.1–3.0. It failed the gate (0 of 12) and was never served. **P2** lowers the grip (×0.55) in every stance, at
  speed.
- **3.6q's Q** had the grip near half (×0.67 and ×0.55), but as one of twelve response multipliers with the righting at
  its 0.25 floor, at 12° only. It failed 0 of 12, its steady turn had the wrong slip sign, and its grip was never tested
  alone. **P2** tests the grip with only the righting beside it, near its measured value (×0.85), not at a floor.
- **3.3p and 3.5q `?waterHeel`** changed the datum: the heel read against the water, an input to the prediction and
  (with `both` or `ref`) the reference. It traded direction for size, and on his water no arm gave a trim across the
  face (3.5q; every datum arm reversed the fall's side). It is closed. **P2** changes neither the datum, nor the
  inputs, nor the reference's form. It changes the size of two derivatives in the plant the designs are built on (the
  steady turn the reference solves follows from that plant).
- **Phase 5's F11 and F13** put phase 4's flat-water rows on the rail. F13 took the righting far below the face's.
  **P2** moves the rail's righting only a third of the way, and lowers it near flat as well.

### AE.4 The runs (bundle `face-probe.mjs`, `build.sh p22`, from the commit carrying the option)
Every job runs through the game's own switch (`&facePicture=…` in the variant's address). At most 2 game processes of
this round at once, and at most 8 on the machine, counted before each batch.
1. **The controls, first** (the option off, the new bundle):
   - `p22/sl/F0`: 1a, Big seed 1, `@1,8`, no env, against phase 2's `sl/A0` `big_s1`;
   - `p22/L0`: the line bench, Big seed 1, `slip0`, `lean10`, `lean15` and `bank20`, phase 19's env, against `p19/A0`
     `big_s1`.
2. **P2 on the line bench** (`p22/P2`): `&facePicture=on`, Big seeds 1–4, `@1,8`, 8 s, `hisway:slip0`, `lean10` and
   `lean15`; phase 19's env (`PEEL=on, FINTAP=on, PITCH=on, KNOBS=fins=1, SLIPHOLD=sys, AMTAP=on,
   HANDS=yaw+bank+push, BODYROW=on, LQTAP=on`), with U.7's heading hold in the solve; no `AIMHOLD`, no `OFFAIM`.
   Controls: `p19/A0` for each arm, and `p17`'s `bank20` as the target.
3. **P2 on the first-turn bench** (`p22/sl/P2`, `p22/hw/P2`): `&facePicture=on`, 1a on Big seeds 1–5 (`hisway:sline`,
   `sline1` and `hisway`) and hw on Big seeds 1–3 (`hisway`, `left`, `right`, `rev`, `revR`, `twin`), `@1,8`, 8 s, no
   env. Control: phase 2's `A0`.
4. **P1, only if P2 moves something** (AE.7), on the bench or benches where it moved: the same jobs with
   `&facePicture=righting`.
5. **The stability report** (`npm run report:stability`'s two bundles, `--jobs 2`, counted in the 2):
   - **quick, the option off,** after the change: every ride's every field equal to `baseline-quick.json`'s;
   - **full, the option off:** every ride equal to `baseline-full.json`'s. The full run's 27 test-wave processes are
     the quick's own (the same environment: the full baseline's test-wave rides equal the quick baseline's, 26 of 26,
     every field), so the full run re-reads the quick's files and runs the 6 sea processes (`--only big`, `--only
     med`, then `--reuse`). The README says so;
   - **full, the option on** (`--extra '&cueLater=on&plantFloor=6&legTwist=braced&facePicture=on'`), all 33 processes,
     against `baseline-full.json`: each CLAUDE.md regression listed and explained. The quick table with it on is
     re-read from the same files (`--mode quick --reuse`).
   - Every run's `weights` rows are read for the picture: `face` with it on, absent with it off.

### AE.5 The controls
1. **Byte-equal:** `p22/sl/F0` equals phase 2's `sl/A0` `big_s1` at zero tolerance on every row and key
   (`tools/p22ctl.py equal`, `p5lines.py`'s rule: `variant`, `variants`, `seconds`, `spinUp` left out). `p22/L0` equals
   `p19/A0` `big_s1` on every kind `p19` wrote, `lq` included, script by script (`p17ctl.py`).
2. **The option reached the balance:** on every P2 (and P1) file, every `weights` row has `picture` `face`
   (`faceRighting`) and the `built` row's `facePicture` was asked and built `on` (`righting`); on the controls, no
   `picture` and no `facePicture` (`tools/p22ctl.py reach`).
3. **The dose, without a sea** (`face-dose.ts`, run after this entry): at the knots 8.5–12 m/s, depths 0 and 0.30 m,
   rails 0, 10 and 15°, the plant's righting, grip and yaw moment per slip as the designs read them, and the steady turn
   each design asks for a lean of 10° (its slip, yaw rate, board roll, body bank and ankle rest). It must show 8.5 m/s
   unchanged and the registered scales from 9 m/s.
4. **The heading is held and the ask is made** on the line bench, as AC.3's 4.

### AE.6 The reads, each arm against its control
- **The line bench** (`p19line.py`, `p16hread.py solve`, `p18body.py`, `p18roll.py`, `p20cmp.py`, `p21late.py`;
  `p19/A0` per arm, `p17` `bank20` beside):
  - the body off its force line (plane A, the rider's own and the system's) and the rider's roll moment, p50 over tS
    0.5–3 s, and by window to 4 s;
  - β p50 over tS 0.25–3 s with its rail and nose split, and the water's roll;
  - V.7 (a) and (b);
  - falls within 2 s, within 4 s and by 8 s, and where each comes (across the face, below it, near the foot, at the
    crest), with the side the capture point leaves by;
  - the ankle against 96 N·m; the lowest reserve; the stability system's rules ride by ride.
- **The first-turn bench** (phase 5's readers `p5lines.py lines`, `p2up.py`, `p3turn.py`, `hwlines.py`, `aheadrail.py`,
  `sline.py`, `regress.py`; `nextfall.py`; `stallread.py`):
  - N.4's six lines (L1–L6) and their verdict;
  - the first up turn's falls, its lean rate at ≥ 11 m/s (L5), its heading at 1.2 s (L6) and hw's at 2.5 s (G1);
  - falls by 8 s at ≥ 6 m/s (O1) and stalls (O2), and the time from the stand to the first drop under 6 m/s (O3);
  - where the falls come (`nextfall.py`), the forward run's miss (`aheadrail.py`);
  - CLAUDE.md's three rules on hw (`regress.py`), each regression explained.
- Stability and agility are reported side by side; any trade is stated with both numbers.

### AE.7 The verdict rules (registered now)
**Question 1, the line bench**, on P2 `lean10` against `p19/A0` `lean10` (`lean15` and `slip0` reported beside):
- **Part 1, the body off its line** (AD.5's rule): **yes** if (i) the body stands at least 8° off the rider's own force
  line, (ii) the rider's roll moment is at least 55 N·m (both p50, tS 0.5–3 s), and (iii) it stays up (at most 2 more
  falls by 4 s than A0, and not unstable by AC.5). **Partly** if (i) and (ii) hold without (iii), or (iii) with one of
  (i) and (ii). **No** otherwise.
- **Part 2, the bank and the line:** **yes** if β p50 over tS 0.25–3 s is at least 15° and V.7 holds; **partly** if β
  is at least 10° or V.7's (a) holds; **no** otherwise.

**Question 2, the first-turn bench:** N.4's rule (all six lines) gives pass or fail. O1–O3 and G1 are reported beside
it.

**"P2 moves something"** (the trigger for P1), on a bench, if any of these holds against its control:
- the line bench: on some arm, the body off its line or β moves by 1° or more, the moment by 10 N·m or more, or the
  falls by 4 s or by 8 s by 3 or more;
- the first-turn bench: L1 by 3 or more, L5 by 5 °/s or more, L6 or G1 by 2° or more (median, paired), O1 or O2 by 5 or
  more on a bench, or O3's p50 by 0.3 s or more.

### AE.8 Predictions [I]
**Phase 6's, carried over** (P1's apply to P1 if it runs; P2's are against P1's):
1. P1: the forward run's miss at 10.5–13 m/s moves 1–5° below A0's (0.5); the lean at ≥ 11 m/s runs at 38–50 °/s
   (0.4); 12–18 of 42 first up turns fall (0.4); the heading at 1.2 s is 1–3° less (0.4); the 8 s falls are within 2
   of A0's on both benches (0.6); the time to 6 m/s is within ±0.3 s (0.7).
2. P2 against P1: the steady turn's slip asked grows by about half, 1.3–1.7 times (0.5; read by the dose, AE.5 3);
   hw's heading at 2.5 s within ±4° of P1's (0.6); the first up turn's falls within ±3 of P1's (0.6).
3. Neither passes L1 and L6 together (0.7).

**Added for P2 against A0, the first-turn bench:**
4. L1: 12–21 of 42 first up turns fall (A0 20) (0.6); L1 passes, a drop of 3 or more (0.45).
5. L5: the lean at ≥ 11 m/s runs at 38–54 °/s (0.55). L6: the heading at 1.2 s drops by at most 2° (0.5).
6. The 8 s balance falls within ±3 of A0's on each bench (1a 72, hw 83) (0.65); O1 within ±5 and O2 within ±5 (0.5);
   O3's p50 within ±0.3 s (0.7).
7. N.4's verdict: pass (0.2).

**Added for P2 on the line bench** (`p19/A0`: `lean10` off its line +1.8° with 14 N·m, β 3.5°, falls 0 / 0 / 9;
`lean15` +2.9° with 22 N·m, β 4.1°, 1 / 1 / 11; `slip0` −2.7°, β 2.1°, 0 / 0 / 8):
8. On `lean10`, the body off its line moves by less than 1° (0.6); it reaches 8° (0.03).
9. β p50 on `lean10` moves by less than 1° (0.6); it reaches 10° (0.05).
10. V.7: some arm meets (a) (0.08); some arm holds the line (0.03).
11. Falls by 4 s within ±2 of A0's on every arm (0.7); unstable on some arm (0.15).
12. The verdict: Part 1 no (0.9); Part 2 no (0.9).
13. P2 moves something (AE.7) on the first-turn bench (0.65), on the line bench (0.45).

**The stability report:**
14. Quick and full with the option off equal the baselines exactly (0.97).
15. Full with it on: at least one CLAUDE.md regression (0.8); the sea rides (`big`, `med`) carry most of them, since
    the test wave's rides mostly run under 9 m/s (0.5).

### AE.9 Addendum (11:38 UTC, while the controls ran, before their final read): control 1 on phase 2's kinds
A read of `p22/sl/F0`'s first rows (its job still running) showed rows of a kind phase 2's file does not have: the
probe has written an `lc` row (the rider's contact) on every standing held step since phase 13 (amendment U), with or
without an env. Phase 2's `sl/A0` predates it. So control 1 compares the rows of the kinds phase 2's file holds,
row for row and key for key at zero tolerance (`tools/p22ctl.py equal … oldkinds`), and counts the `lc` rows apart.
On the first 9,589 such rows the two files were equal. Control 1's `L0` half (`p17ctl.py`, on the kinds `p19` wrote) is
unchanged. Nothing else in AE changes.

### AE.10 Addendum (12:20 UTC, after P2's line-bench read, before any P1 run or stability run): P1 on the line bench, the order
- **P2 moved something on the line bench by AE.7's rule,** on one arm only: `slip0`'s body off the rider's own force
  line, p50 over tS 0.5–3 s, −1.2° against `p19/A0`'s −2.8° (+1.6°, the rule's 1°). On `lean10` and `lean15` no
  measure of the rule moved (body off its line +0.1° and 0.0°, β +0.1° and 0.0°, the moment 0 N·m, falls by 4 s and
  8 s unchanged). So P1 runs on the line bench (AE.4 4), with P2's jobs and `&facePicture=righting`.
- **The first-turn bench's trigger** is read when P2's first-turn jobs end; P1's first-turn jobs wait behind a gate
  (`jobs-p22b.txt`) until that read writes `run` or `skip`.
- **The order** (`jobs-p22b.txt`, one queue after `jobs-p22.txt`, at most 2 of this round's game processes): the quick
  report with the option off; P1 on the line bench; the full report off (its sea processes, then the quick's
  test-wave files re-read, AE.4 5); the full report on, and its quick table re-read; then the gate. Each report runs
  alone.
- Nothing else in AE changes.

### AE.11 Addendum (13:34 UTC, after P2's first-turn read, before any P1 first-turn run): the gate opens
P2 moved something on the first-turn bench by AE.7's rule: L1 21 → 13 of 43 (a drop of 8; the rule's 3), and beside
it L5 (54 → 38 °/s), L6 (−2.84°), G1 (−5.56°), O1 and O2 (hw: 27 → 5 and 56 → 76). So the gate of `jobs-p22b.txt` is
written `run`, and P1's first-turn jobs follow the stability runs. One correction to the read script, not to a reader:
`p3turn.py` pairs only arms it is given, so it is called with `--arms A0,P2` (as phase 5 gave it its base among the
arms); the first call, with `--arms P2`, printed no pairs.

### AE.12 Addendum (13:52 UTC, before the full reports and P1's line jobs s3–s4): the cap raised to 4
The coordinator raised this round's cap to 4 game processes at once (the machine total still at most 8), to be used at the
next queue boundary without restarting a job. So `jobs-p22b.txt`'s queue is stopped between jobs (its two running P1
line jobs are left running and adopted), and its remaining items run from `jobs-p22c.txt` at 4: P1's line jobs s3–s4
beside s1–s2; the full report off's two sea halves together (`--only big` and `--only med`, 2 rides each); the full
report on with `--jobs 4`; P1's first-turn jobs 4 at once. How many rides run at once changes no ride: each is its own
process on its own sea, and the report reads each ride's file alone. Nothing else in AE changes.
