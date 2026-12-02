# 3.8k: let the hips go at the release (Compress and Crouch)

*Builder: Claude Opus 5.5, high effort, 2026-12-02 (times UTC). Branch `claude/hips-release`, from the brief `070d4034`.
Registration: `REGISTRATION.md`, pushed with the code at 14:54 (`fb670f6e`) before any game process started. Its header says
"about 15:00"; it was written 14:50–14:54. The runs started at 14:54. **Every process of the round was stopped from outside
this session at 15:37:18 and resumed with SIGCONT at 19:01:35** (the orchestration session, on Vicente's word; the pause lasted
3 h 24 min). **Every wall-clock duration in this round's logs that spans 15:37–19:01 includes that pause.** No ride's physics
depends on wall time: the riders step on the sea's fixed 1/60 s clock.*

**Status: DRAFT while the queue runs** (the full reports, the duration's sensitivity and the switch-off report are still
running at 19:10; §5, §6's C4 and §3.4 are filled when they end).

**The answer so far, in seven lines.**
- **The switch is E-twist-drop on the deep turns and nothing else.** On every Compress and Crouch turn its rows equal 3.8i's
  `exitTwist=2` rows; on every other ride they equal braced's (§6).
- **It keeps 3.8i's gains and drops its Snap cost.** 1 s turn: Compress balance falls 9 → 7 of 36, no lasting ride lost,
  Snap and tall unchanged to the bit. 2 s turn: Compress falls after the release 11 → 9 (§3).
- **It cuts the run-on**, the board's turn in the half second after the stick comes back: Compress −1.9° on the 1 s turn,
  −3.5° on the 2 s turn. By one second after the release the gap has nearly closed (−0.4° and −0.1°) (§3).
- **Rule 9's line 2 as written (heading by tS 2.5) reads that cut as a slower turn: −1.88°, so A1 misses it.** At the release
  the heading is braced's by construction; Vicente's open question decides which reading counts (§4).
- **With the dry legs (A2) it misses line 2 (−3.87°) and line 3** (three 1 s rides lost: dry's two Crouch rides of
  `s3:w13`, and `s3:w6:compress:right`, which lasts with braced, with A1 and with dry alone) (§4).
- **Medium his way never presses the stick**, so the switch never acts there: A1 is braced and A2 is dry, row for row (§3.3).
- Nothing is served; no default, motor, gain, weight, sense or bound changed.

## 1. The question

As a design for Compress and Crouch only, does letting the hips go at the release pass rule 9 against braced, alone (A1) and
with the dry legs (A2)? (`BRIEF.md`; his rulings "braced is normal", rule 12 and "Physics decides".) Both goals are
reported per arm: the falls and the turn.

## 2. The design and the registration

- **`?hipsRelease=on`** (`AttachedRiderOptions.hipsRelease`, `src/physics/AttachedRider.ts:1758`; the control tick at
  `AttachedRider.ts:4715`; through `RideSessionOptions`, `SurfZoneConfig`, `SurfZoneRunner`, `PhysicalMode.hipsReleaseSwitch`
  (`PhysicalMode.ts:1440`); pinned off online in `main.ts`; carried by `scripts/stability-ride.ts`). Off by default, read only
  as `on`.
- **What it does.** It shares 3.8i's exit clock (0 on the first substep with the stick back inside its deadband after a
  press). On each of the 18 control ticks (0.3 s) from the release's first, **while Compress or the crouch is held and Snap is
  not** (read on that tick), the hips' active twist command is 0 (`PredictiveController.twistHeld`,
  `predictiveBalance.ts:2358`, set before the clamp; the filter and the predictor are fed the command sent). The joint's
  passive spring and damper stay. Tall, Snap, his way (no press) and every tick outside the window are today's. 3.8i's
  `exitTwist` knob, when set, wins.
- **Rules.** Rule 2: no force is added, an active torque is taken away for 0.3 s. Rule 10: the balance may shape the twist.
  Rule 12: the stance stays as he holds it.
- **The sensitivity knob** `releaseFor` (`wobbleKnobs.ts`, probes only, −1 off): the window is round(s × 60) ticks, run at 0.2
  and 0.4 s. Registered before it ran.
- **Read-out for probes:** `AttachedRider.hipsProbe` (`hR` 1 when the switch set the command to 0 on the tick; `hT` the exit's
  ticks), printed in `hips-probe.ts`'s `o` row.
- **The registration** (`REGISTRATION.md`, 14:54): the arms A0 braced, A1 `+hipsRelease`, A2 `+hipsRelease+deckHollow=dry`,
  A3 `+deckHollow=dry`; the benches b1, b2, m8; the measures; rule 9's reading; the controls; the predictions (A1's exact
  where 3.8i's rows decide it, `tools/predict.py`).

## 3. Each arm on each bench

*His address with the braced legs, `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`,
and the arm's switches. Canyon Big (Hs 2.4 m, Tp 14 s) and Canyon B Medium (Hs 1.4 m, Tp 11 s), organic seeds 1–3,
`PERIODS=12`; one process per sea and seed, every arm a variant on the same water (`hips-probe.ts`, bundled from `fb670f6e`).
Labels by the report's own cause rule. H: the heading change toward the steer from tS 1.0 (the `o` row's `hdg`, world, deg).
vS: the `o` row's speed through the water along the heading (m/s). Paired: the arm less braced on the same ride, both up at the
time read; median (n; up, down). `tools/bench.py`; `out/bench-b1.out`, `out/bench-b2.out`, `out/bench-m8.out`.*

### 3.1 b1, the 1 s turn (the stick from tS 1.0 for 1.0 s, REL = 2.0, held to 5 s)

**Falls, 36 turns per stance** (balance inside the steer / after REL; lasting). Wave falls are 12 per stance in every arm.

| arm | tall | Compress | Crouch | straight rides (54): balance, lasting |
| --- | --- | --- | --- | --- |
| A0 braced | 0 / 13; 9 | 0 / 9; 15 | 0 / 6; 18 | 3; 32 |
| A1 `hipsRelease` | 0 / 13; 9 | **0 / 7; 17** | 0 / 6; 18 | 3; 32 |
| A2 `+ dry` | 0 / 10; 13 | 0 / 8; 16 | 0 / 6; 18 | 3; 33 |
| A3 dry | 0 / 10; 13 | 0 / 8; 16 | 0 / 8; 16 | 3; 33 |

- **A1** saves `s3:w6:compress:left` (braced over at 2.55 s) and `s3:w13:compress:right` (4.57 s); it loses none. Two
  balance falls come 0.3 and 1.1 s sooner (`s2:w10:crouch:left` 3.70 → 3.40, `s2:w10:compress:left` 3.77 → 2.70), one
  later (`s1:w9:crouch:right` 2.25 → 2.58). Tall's 36 turns are braced's to the bit.
- **A2** saves `s1:w9:compress:left`, `:crouch:left` and `:crouch:right` (all fall with braced, A1 and dry) and loses three:
  `s3:w13:crouch:left` (2.78 s) and `:right` (2.72; both dry's own losses) and `s3:w6:compress:right` (2.47 s), which lasts
  with braced, with A1 and with dry. A1's save of `s3:w13:compress:right` does not survive with dry (dry 2.88, A2 2.97 s).

**The turn, the run-on and the speed** (paired with braced; deg and m/s):

| | Compress A1 | Compress A2 | Compress A3 | Crouch A1 | Crouch A2 | Crouch A3 | tall A2 = A3 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| H at the release (last frame with the stick held) | **0 exactly** (56 of 56 deep turns, both stances) | = dry's (57 of 57) | — | (with Compress) | (with Compress) | — | — |
| H by tS 2.0 | +0.00 (28; 15, 4) | −0.01 | −0.02 | +0.00 (28; 15, 4) | +0.05 | +0.04 | +0.11 |
| **H by tS 2.5** | **−1.88 (23; 2, 21)** | **−3.87 (22; 3, 19)** | +0.09 (23; 12, 11) | −1.03 (23; 6, 17) | −1.26 (23; 9, 14) | +0.32 | −0.28 |
| H by tS 3.0 | −0.40 (20; 8, 12) | +0.13 (18; 10, 8) | +0.17 | −0.54 (23; 5, 18) | −0.09 | +0.08 | −0.64 |
| the run-on H(2.5) − H(2.0) | −1.89 (23; 2, 21) | −2.94 (22; 3, 19) | +0.26 | −1.03 (23; 6, 17) | −0.68 | +0.58 | −0.31 |
| vS at tS 2.5 | +0.00 (23; 12, 11) | +0.27 (22; 22, 0) | +0.18 | +0.02 | +0.32 | +0.34 | +0.28 |
| vS at tS 3.5 | −0.00 (19) | +0.34 (16) | +0.26 | +0.00 | +0.26 | +0.27 | +0.43 |

- On 40 of the 56 deep turns the drive's frame grid puts the release's first frame at tS 2.0 (on 16 at 2.017), so the
  switch's first tick is inside the frame tS 2.0 and H by tS 2.0 differs by at most 0.037°. On the last frame with the stick
  held it is identical on 56 of 56 (A2 against dry 57 of 57; on b2 33 of 33 and 35 of 35) (`tools/window.py`,
  `out/window.out`).
- **The switch acted exactly as built:** on every deep turn up through the window, `hR` = 1 on 18 consecutive control ticks
  from the release's first (b1: 49 turns with A1, 52 with A2; b2: 27 and 29), fewer only on the turns that fell inside it (7,
  5, 6, 6), and on no frame of any other ride.

### 3.2 b2, the 2 s turn (the stick from tS 1.0 for 2.0 s, REL = 3.0, held to 6 s)

| arm | tall | Compress | Crouch | straight: balance, lasting |
| --- | --- | --- | --- | --- |
| A0 braced | 9 / 11; 2 | 9 / 11; 2 | 8 / 10; 4 | 6; 28 |
| A1 | 9 / 11; 2 | **9 / 9; 4** | 8 / 10; 4 | 6; 28 |
| A2 | 10 / 10; 2 | 9 / 10; 5 | 10 / 9; 5 | 3; 32 |
| A3 | 10 / 10; 2 | 9 / 10; 5 | 10 / 9; 5 | 3; 32 |

- **A1 is 3.8i's E-twist-drop here, row for row on the deep turns (C2):** `s3:w6:compress:right` and `s3:w9:compress:left`
  last (braced over at 3.72 and 5.23 s); `s3:w7:crouch:left` later (3.23 → 5.12 s). The run-on: Compress **−3.52°** (13 pairs, all
  down), Crouch −2.80° (12; 2 up, 10 down); H by tS 4.0 Compress −0.12°, Crouch +0.11°; vS at tS 3.5 +0.00 and +0.01 m/s.
- **A2:** Compress run-on −4.90° (13; 2, 11) where A3's is +0.50°; vS at tS 3.5 +0.65 m/s (A3 +0.64). Falls as A3's in
  count; A2 loses `s3:w6:crouch:right` (dry's own, 2.85 s, inside the steer) and `s3:w6:compress:right` falls at 3.52 s where
  dry lasts.

### 3.3 m8, Medium his way held to 8 s

His way never presses the stick, so the switch never starts its clock: **A1 = A0 and A2 = A3, row for row** (C3, 12,305 and
12,801 rows). Balance falls by 5 s / 8 s: A0 and A1 2 / 6, A2 and A3 2 / 7; none lasts 8 s. A2's (and dry's) vS at tS 4 and
5 is +0.67 and +1.25 m/s (paired medians, 8 and 6 pairs).

### 3.4 The duration's sensitivity (A1 with `releaseFor` 0.2 and 0.4 s)

*Pending: running at 19:10.*

## 4. Rule 9's lines against braced

*b1, the 36 Big Compress turns; lines 3 and 4 also on the full reports (§5).*

| line | A1 `hipsRelease` | A2 `+ dry` |
| --- | --- | --- |
| 1. Compress balance falls ≤ 9 (braced 9) | ✓ **7** | ✓ 8 |
| 2. as written: paired H by tS 2.5, median ≥ 0 | ✗ **−1.88°** (23; 2 up, 21 down) | ✗ **−3.87°** (22; 3, 19) |
| 2'. at the release: H by REL (its last held frame) | = braced by construction (0 exactly, 56 of 56) | = dry's (57 of 57; dry acts from the stand) |
| the run-on beside both: H(REL + 0.5) − H(REL) | −1.89° | −2.94° |
| 3. no ride that lasts with braced falls (b1, every ride) | ✓ 0 | ✗ 3 (`s3:w13:crouch:left`, `:right`, `s3:w6:compress:right`) |
| 3, the full report | *pending* (the Big rides: ✓ 0) | *pending* |
| 4. no report group with more balance falls than braced | *pending* (Big ✓ 50 against 52) | *pending* |

**Line 2, his open question.** Vicente has been asked whether the board's turn after the stick comes back (the run-on) counts
as turn in line 2. He has not answered, and this round decides neither reading:
- **As written** (H by tS 2.5, which on the 1 s turn includes the first half second after the release), A1 misses line 2 by
  −1.88°.
- **At the release** (H by tS 2.0), A1 equals braced. **That reading is equal to braced by construction for any change that
  acts only after the release**, so it cannot tell such a change from today's turn; it says only that the turn while the stick
  is held is untouched.
- **The run-on beside both:** −1.89° (1 s turn), −3.52° (2 s turn). It is the whole of line 2's difference, and by one second
  after the release the heading gap is −0.40° (1 s turn) and −0.12° (2 s turn).

## 5. The full reports and their regressions

*Pending (A1's and A2's full reports were stopped with the round and are finishing). Already read: A1's 162 Big rides equal
the registered composition in every field (the 72 Compress and Crouch steer rides 3.8i's E-twist-drop's, the 90 others the
braced baseline's; `out/pre-full-hr-big.out`): Big balance falls 50 against 52 (tall 13 and 13, Compress 7 and 9, Crouch 6
and 6, Snap 23 and 23), no Big ride that lasts with braced lost, and so no Snap or tall regression on Big.*

## 6. The controls

| control | result |
| --- | --- |
| Unit tests (`src/physics/hipsRelease.test.ts`, 7) | pass: off, every stance's turn and straight ride equals digests recorded at `070d4034` before any line of this code (`out/digests-base.json`); on, tall and Snap equal them, and every straight ride; Compress and the crouch are today's until the release, then the twist's command (raw and sent) is 0 on 18 ticks, the ankle's command on the first of them today's; Compress let go at the release rides as today; `releaseFor` 0.2 and 0.4 give 12 and 24 ticks; `exitTwist` wins |
| C6 `tsc -b`; vitest by path (`hipsRelease`, `exitKnobs`, `deckHollow`, the gain lock, `bodyWater`, `edgeAhead`, `PhysicalMode`) | clean; **164 of 164** in 7 files (14:54, `out/vitest-1.out`) |
| C5 the Canyon byte check (`scripts/m1-cpu-bench.ts`, `?canyonWaves=true`, `--steps 3600`, a fresh state, this branch's bundle) | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: **at the reference** (15:08–15:14, before the pause; `out/byte-check.out`) |
| C1 the switch off: A0 against 3.8h's and 3.8j's rows (f, o, w, b on the reference's fields) and labels | b1 **141,556 of 141,556** (= 3.8h's `b1` and 3.8j's braced), b2 **138,578 of 138,578** (= 3.8h's `bl` and 3.8j's), m8 **12,305 of 12,305**; labels 162, 162 and 13 identical in every field (`out/c1-*.out`) |
| C1 A3 = 3.8j's dry (so 3.8j's rows stand in) | b1 **143,664**, b2 **142,766**, m8 **12,801** rows, all equal; labels identical |
| C2 A1's Compress and Crouch turns on b2 = 3.8i's `twdrop` (`exitTwist=2`) | **41,944 of 41,944** f, o and w rows on the common fields (left out as one probe's only: 3.8i's `cpT`, `cpZ`, `fHalf`, `fMid`, `fSh`, `xC`, `xT`; this probe's `hR`, `hT`) (`out/c2.out`) |
| C2 A1's other rides = A0, A2's other rides = A3 | b2 **83,804** and **85,748**, b1 **79,285** and **81,804** rows (f, o, w, b), all equal; the switch's own tick counter `hT` left out (it counts after any release with the switch on) |
| C2 on the report: A1's Big rides | the 72 Compress and Crouch steer rides identical in every field to 3.8i's E-twist-drop's; the 90 others to the braced baseline's |
| C3 m8: A1 = A0, A2 = A3 | **12,305 of 12,305** and **12,801 of 12,801** rows; labels 13 of 13 (`out/c3.out`) |
| C4 the switch-off full report (227 of 227) and quick report (26 of 26) against the braced baseline | *pending* |
| C7 the printed builds | every variant and every report ride printed the asked switches; the labelling accepted every folder |

## 7. Prior attempts, and what is new here

- **3.8i's E-twist-drop** (`exitTwist=2`, a probe knob, every stance): the same action after every release. On the 2 s turn
  it cut the run-on 3.5° and saved two Compress falls at speed; on the full report it gave Big Compress 7 against 9, but 13
  Snap turns fell 0.3–1.7 s sooner (20 regression lines). It was a diagnostic, never served. Its siblings E-twist-hold (the
  command held) and E-twist-ref (the twist aimed at the body's own) did not cut the run-on.
- **The lean's return after the release** (3.6p's `?afterSteer`, 3.8d's `-body` and `-stick`, 3.8e's `keep`, 3.8i's
  E-pace): all act on the lean asked, not the hips' twist.
- **3.6h's `?pushTwist`**: the twist row's feedback scaled in Compress and deeper, on every tick of the ride; not tied to the
  release.
- **3.8f**: after a tall turn's release the braced twist holds the board on its rail (`big:s3:w6:none:left`); today's swings
  free. Tall is left alone here.
- **3.8j's dry legs**: the two `s3:w13` Crouch rides lost at the 1 s turn's release, because the dry deck no longer catches the
  roll. The brief hoped this switch might tame that roll.
- **New here:** the drop gated by stance (Compress and Crouch only, Snap excluded), checked to be E-twist-drop on the deep turns
  and nothing elsewhere; its rule 9 read on the 1 s bench (3.8i ran no 1 s bench); the heading by REL + 1.0 (the run-on is
  delayed more than lost); the switch with the dry legs (it does not save dry's two Crouch rides and loses one more ride); line
  2 read three ways; the duration's sensitivity.

## 8. For Vicente (draft)

- I built a test switch, `?hipsRelease=on`. When you let go of the stick in Compress or Crouch, his hips stop pushing for
  0.3 s. The hips' joint stays as it is, only their push stops. Standing tall and Snap are not changed.
- In the bots' 1 s turns on the big waves, Compress falls go from 9 to 7 of 36. No ride that lasted now falls. Tall and Snap
  are exactly the same as now.
- After you let go, the board turns a little less: about 2° less in the next half second. One second later the difference is
  almost gone (less than half a degree).
- Your rule 9 asks that the turn is not slower at 2.5 s. At 2.5 s it is about 2° slower, so the switch does not pass that line.
  At the moment you let go, the turn is exactly the same as now. You were asked which one counts; I did not decide it.
- With the dry legs too, it does not pass: three rides that lasted now fall.
- On Medium, your way, nothing changes: you do not press the stick there.
- Nothing changed in the game you ride. To try it: add `&hipsRelease=on` to your address.

## 9. Predictions against results

| # | predicted (`REGISTRATION.md` §6) | result | |
| --- | --- | --- | --- |
| A1, the full report = E-twist-drop on the deep turns, braced elsewhere | exact | the Big rides: 162 of 162 identical in every field; the rest *pending* | held so far |
| A1 b1 falls | Compress 0 / 7, Crouch 0 / 6, tall 0 / 13 | 0 / 7, 0 / 6, 0 / 13 | held |
| A1 b2 | after REL tall 11, Compress 9, Crouch 10; run-on −3.5° (C), −2.8° (X) | 11, 9, 10; −3.52°, −2.80° | held |
| **A1 line 2 fails** | −2.5° to −0.8° on `hdg` (the course said −1.68°) | **−1.88°** | held |
| A1 m8 | = A0 exactly | 12,305 of 12,305 rows | held |
| A2 b1 Compress falls | 6–9 (line 1 met, 80 %) | 8 | held |
| A2 line 2 | −2.5° to −0.5° (fails, 85 %) | **−3.87°** | fails as predicted; the size **refuted** (more) |
| A2, dry's two `s3:w13` Crouch rides | at least one still falls (60 %), so line 3 missed | both fall; and `s3:w6:compress:right` is lost too | held; the third loss not foreseen |
| A2 b2 | deep falls after REL 16–21; run-on −4° to −1°; vS +0.3 to +1.0, within ±0.2 of A3's | 19; **−4.90°**; +0.65 (A3 +0.64) | the run-on just past its range; the rest held |
| A2 m8 | = A3 exactly | 12,801 of 12,801 rows | held |
| A2 full report | Big 46–51, no group worse (70 %); 12–28 regression lines | *pending* | |
| Sensitivity | 0.2 s: falls 7–9, line 2 −1.5° to 0°; 0.4 s: 6–9, −3.5° to −1°; monotone (70 %) | *pending* | |

## 10. The edits How the Surfer Moves needs (for the coordinator; the page lives on `claude/ride-everything`)

1. **Step 6, the balance controller** (`PredictiveController.tick()`): after the 3.6x test-hook note, add "A test switch, off
   unless asked: `?hipsRelease=on` (3.8k, on `claude/hips-release`; `AttachedRider.ts:4715`, through
   `PredictiveController.twistHeld`, `predictiveBalance.ts:2358`). For 0.3 s after you let go of the stick, while Compress or
   Crouch is held (not Snap), the hips' twist command is 0; the hips' joint stays."
2. **The 3.8i item, the hips bullet** ("His hips: letting them go at the release …"): add "3.8k made it a switch for
   Compress and Crouch only (`?hipsRelease=on`): the same two Compress falls saved, and tall and Snap exactly as now."
3. **Add a 3.8k item after 3.8i's:** "3.8k: let the hips go when you let go, in Compress and Crouch only. (The bots' 1 s and
   2 s turns on the big waves, with the braced legs.) Compress falls 9 → 7 of 36 on the 1 s turns, no ride that lasted now
   falls, tall and Snap exactly as now. The board turns about 2° less in the half second after you let go; one second later
   the gap is under half a degree. It does not pass your rule 9 as written: at 2.5 s the turn is about 2° behind. At the moment
   you let go it is exactly today's. With the dry legs it also loses three rides that lasted."
4. **"What is open"**: replace "Running: 3.8k, letting his hips go for a moment when you let go of the stick, in Compress and
   Crouch only (…), alone and with the dry legs." with "3.8k: letting his hips go for a moment when you let go saves two
   Compress falls of 36 and changes nothing in tall or Snap, but the board turns about 2° less in the next half second, so it
   misses rule 9's line 2 as written. Yours: whether the turn after you let go counts in that line." *(The full report's
   numbers are added when it ends.)*

## 11. What is his to decide

1. **Line 2's reading** (asked by the coordinator, not answered): does the board's turn after the stick comes back count as
   turn? As written (tS 2.5), A1 misses line 2 by −1.88°; at the release it is braced's by construction.
2. **A feel ride of `&hipsRelease=on`** on his address with the braced legs, if he wants one (rule 3): the board stops turning
   a little sooner after he lets go in Compress and Crouch.
3. Unchanged and still his: whether `?deckHollow=dry` becomes normal (3.8j), and the open calls in the handoff.

## 12. What is not done

*Pending at 19:10: the full reports (§5), C4, the sensitivity (§3.4) and each regression line explained.*

## 13. Where everything is

- **The code:** `src/physics/AttachedRider.ts` (`hipsRelease`, `hipsLetGo`, `hipsProbe`, the control tick),
  `src/physics/wobbleKnobs.ts` (`releaseFor`), `src/physics/hipsRelease.test.ts`, the plumbing in `RideSession.ts`,
  `SurfZoneSimulation.ts`, `SurfZoneRunner.ts`, `PhysicalMode.ts`, `main.ts`, `scripts/stability-ride.ts`.
- **This folder:** `BRIEF.md`, `REGISTRATION.md`, this README, `hips-probe.ts`, `tools/` (`queue.py` and `jobs-main.txt` the
  launcher, `label.sh`, `read-all.sh` every reading at once, `bench.py` the benches, `full.py` a full report against a
  baseline, `pred_check.py` a report against its registered composition, `predict.py` the registration's A1 prediction,
  `same_deep.py`, `samerows.py`, `samelabels.py` the row controls, `trace.py` one ride side by side), `out/`.
- **The raw rows:** `<scratch>/38k/` (`<scratch>` =
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad`):
  `runs/<b1|b2|m8>/<braced|hr|hrdry|dry|hr02|hr04>/`, `full-hr/`, `full-hrdry/`, `full-off/`, `pre/`, `byte/`, `bin/`
  (`hips-probe.mjs`), `rep/` (the report's bundles), `logs/`, `queue-main.log`.
- **Recompute:** `zsh docs/research/stability/hips-release/tools/read-all.sh`.
