# 3.8k: let the hips go at the release (Compress and Crouch)

*Builder: Claude Opus 5.5, high effort, 2026-12-02 (times UTC). Branch `claude/hips-release`, from the brief `070d4034`.
Registration: `REGISTRATION.md`, pushed with the code at 14:54 (`fb670f6e`) before any game process started. Its header says
"about 15:00"; it was written 14:50–14:54. The runs started at 14:54. **Every process of the round was stopped from outside
this session at 15:37:18 and resumed with SIGCONT at 19:01:35** (the orchestration session, on Vicente's word; the pause lasted
3 h 24 min). **Every wall-clock duration in this round's logs that spans 15:37–19:01 includes that pause.** No ride's physics
depends on wall time: the riders step on the sea's fixed 1/60 s clock.*

**Status: done. No arm passes rule 9; the switch is dropped as a design; nothing is served.** No default, motor, gain,
weight, sense or bound changed. The switch stays in this branch's code, off by default and pinned off online.
**Reviewed** by the coordinator (§14): reproduced with its own readers; the verdict accepted.

**The answer, in eight lines.**
- **The switch is E-twist-drop on the deep turns and nothing else.** On every Compress and Crouch turn its rows equal 3.8i's
  `exitTwist=2` rows; on every other ride they equal braced's, on the benches and in the full report (227 of 227 rides) (§5, §6).
- **It keeps 3.8i's gains and drops its Snap cost.** 1 s turn: Compress balance falls 9 → 7 of 36, no lasting ride lost.
  Full report: Big balance falls 50 against 52, lines 3 and 4 met, 6 regression lines, none of them Snap or tall (3.8i had 13
  Snap lines). 2 s turn: Compress falls after the release 11 → 9 (§3, §5.1).
- **It cuts the run-on**, the board's turn in the half second after the stick comes back: Compress −1.9° on the 1 s turn,
  −3.5° on the 2 s turn. One second after the release the gap is nearly closed (−0.4° and −0.1°) (§3).
- **Vicente ruled (about 19:30 UTC) that the run-on counts as turn in line 2** ("Yes, it counts"; the handoff's rule 9 on
  `claude/ride-everything` `49c26ebd`). So line 2 stays as written, the paired heading by tS 2.5, and **A1 misses it: −1.88°**
  (23 pairs, 2 up, 21 down) (§4).
- **With the dry legs (A2) it misses line 2 (−3.87°) and line 3** (three rides lost: dry's two Crouch rides of `s3:w13`, and
  `s3:w6:compress:right`, which lasts with braced, with A1 and with dry alone). Its full report: Big 47 against 52, 26
  regression lines, 20 of them dry's own (§4, §5.2).
- **No window length passes:** 0.2 s and 0.4 s save the same Compress falls (7 and 6 of 36) and miss line 2 (−1.02°, −1.68°)
  (§3.4).
- **Medium his way never presses the stick**, so the switch never acts there: A1 is braced and A2 is dry, row for row (§3.3).
- **The mechanism:** after the release the balance swings the hips' command to its ±100 N·m limit; that kick turns the board on
  and winds the twist up. Letting it go for 0.3 s takes the kick away (`out/trace-b1-s3w6cl.out`): the falls it saves and the
  turn it costs are the same run-on.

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

*The knob (probes only) sets the window to 12 or 24 control ticks; one process per knob and seed, b1 and b2 as variants on
the same water as §3.1–3.2 (`KNOBS=releaseFor=…`; the A0 rows are the main runs', the same sea). Labels and readers as above;
`out/sens-b1.out`, `out/sens-b2.out`. Run 15:14–19:37, so the wall times include the pause.*

| window | b1 Compress balance falls (of 36) | b1 line 2: H by tS 2.5, Compress | b1 Crouch H by 2.5 | b1 H by 3.0, Compress | b2 Compress run-on | b2 Crouch run-on | lost (b1, b2) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A0 braced | 9 | — | — | — | — | — | — |
| 0.2 s | 7 | −1.02° (23; 6 up, 17 down) | −0.18° | −0.38° | −1.06° (13; 2, 11) | −0.48° | 0, 0 |
| **0.3 s (A1)** | **7** | **−1.88° (23; 2, 21)** | −1.03° | −0.40° | −3.52° (13; 0, 13) | −2.80° | 0, 0 |
| 0.4 s | 6 | −1.68° (23; 4, 19) | −1.02° | −0.60° | −2.86° (13; 0, 13) | −2.74° | 0, 0 |

- **Every window misses line 2** under his ruling; none loses a lasting ride on either bench; all three save the same two
  Compress turns on each bench, and 0.4 s also saves `s2:w10:compress:left` (braced over at 3.77 s; 0.3 s brings that fall to
  2.70 s, 0.2 s leaves it at 3.78 s).
- **The cut is not monotone in the window:** 0.3 s cuts the run-on most on both benches. The tuck's `s2:w10:crouch:left` falls
  sooner with every window (3.40, 3.40, 2.95 s against 3.70 s).
- Falls after the release on b2 are 9 in Compress with every window (braced 11); tall and Snap are untouched by construction.

## 4. Rule 9's lines against braced

*b1, the 36 Big Compress turns; lines 3 and 4 also on the full reports (§5).*

| line | A1 `hipsRelease` | A2 `+ dry` |
| --- | --- | --- |
| 1. Compress balance falls ≤ 9 (braced 9) | ✓ **7** | ✓ 8 |
| 2. as written: paired H by tS 2.5, median ≥ 0 | ✗ **−1.88°** (23; 2 up, 21 down) | ✗ **−3.87°** (22; 3, 19) |
| *information only:* H at the release (its last held frame) | = braced by construction (0 exactly, 56 of 56) | = dry's (57 of 57; dry acts from the stand) |
| *information only:* the run-on, H(REL + 0.5) − H(REL) | −1.89° | −2.94° |
| 3. no ride that lasts with braced falls (b1, every ride) | ✓ 0 | ✗ 3 (`s3:w13:crouch:left`, `:right`, `s3:w6:compress:right`) |
| 3, the full report (none of braced's 61 lasting rides falls) | ✓ 0 | ✗ 3 (the same three rides) |
| 4. no report group with more balance falls than braced (tw-catch, tw-ride, Medium, Big) | ✓ 11 / 11, 13 / 13, 16 / 16, 50 / 52 | ✓ 10 / 11, 13 / 13, 16 / 16, 47 / 52 |

**Line 2, his ruling.** Asked whether the board's turn after he lets go of the stick (the run-on) counts as turn in line 2,
Vicente answered "Yes, it counts" (about 19:30 UTC; the handoff's rule 9, `49c26ebd`). So line 2 is the paired H by tS 2.5 as
written, which on the 1 s turn includes the first half second after the release:
- **A1: −1.88°** (23 pairs; 2 up, 21 down; by seed: s1 −3.99° (4 pairs), s2 −1.63° (9), s3 −3.59° (10)). **Missed.**
- **A2: −3.87°** (22 pairs; 3 up, 19 down; s1 −3.07°, s2 −4.85°, s3 −1.75°). **Missed.**
- *Information only, not the line:* at the release (the last frame with the stick held) the heading is braced's to the bit,
  56 of 56 deep turns. That reading is equal to braced by construction for any change that acts only after the release, so
  it cannot tell such a change from today's turn. The run-on is −1.89° (1 s turn) and −3.52° (2 s turn); it is the whole of
  line 2's difference, and one second after the release the gap is −0.40° (1 s turn) and −0.12° (2 s turn).

**Verdict: neither arm passes rule 9.** A1 misses line 2; A2 misses lines 2 and 3. The switch is dropped as a design and
nothing is served.

## 5. The full reports and their regressions

*`stability-report.mjs --mode full --jobs 2`, this branch's bundles (`rep/`, from `fb670f6e`), `--extra
'&cueLater=on&plantFloor=6&legTwist=braced&hipsRelease=on'` (A1) and `…&hipsRelease=on&deckHollow=dry` (A2), against the braced
baseline (`baseline-full.json`; the old normal `baseline-full-2026-11-25.json` beside). The report's Big rides are the 1 s
turn's drive with Snap and his way added. Run from the queue: A1 14:54–19:31:59, A2 from 15:09:22; **both wall times include
the pause 15:37:18–19:01:35** (A1's printed "Wall time 276.9 min" is about 72.6 min of running). `tools/full.py`,
`tools/pred_check.py`, `tools/regs.py`; `out/full-*-vsbraced.out`, `out/full-*-vsold.out`, `out/pred-check-*.out`,
`out/regs-*.out`.*

### 5.1 A1 (`hipsRelease`): exactly the registered composition

- **Every ride is the prediction:** the 80 Compress and Crouch steer rides (Big 72, test wave 8) are identical in every field to
  3.8i's E-twist-drop's, and the other 147 to the braced baseline's (`out/pred-check-hr.out`). So no tall, Snap, his-way or
  straight ride moves anywhere in the report.
- **Groups (line 4), A1 against braced:** test wave catch 11 / 11, ride 13 / 13, Medium 16 / 16, **Big 50 / 52** (tall 13 / 13,
  **Compress 7 / 9**, Crouch 6 / 6, Snap 23 / 23). **Line 4 met.** Lasting 5 s: Big 55 against 53, the rest equal.
- **Line 3 met:** none of braced's 61 lasting rides falls. Two braced falls now last: `big:s3:w6:compress:left` (2.55 s) and
  `big:s3:w13:compress:right` (4.57 s).
- **The report's verdict:** "Exit 1", **6 regression lines** against braced (the registered six, no other), 7 improvement lines,
  no other change.
- **Against the old normal:** line 3 misses by braced's own three (`big:s3:w6:none:left`, `med:s1:w6:hisway`,
  `med:s2:w11:hisway`) and line 4 on Medium 16 against 14 (braced's own); its 16 regression lines are braced's own against the
  old normal, line for line (`out/braced-vsold.out`); A1 adds two improvements.

**The six regression lines, each explained** (the 1 s bench's rows of the same rides, `runs/b1/hr` and `runs/b1/braced`; the
test-wave ride from the report's rows; vS, H, roll and bank as in §3; `out/regs-hr.out`, `out/trace-b1-*.out`):

1. **`big:s2:w10:compress:left`, falls sooner, 2.70 s against 3.77 s (balance).** A 1 s turn at 11.7 m/s that swings back hard
   after the release in both arms: the board rolls on to 30–32° at tS 2.15–2.25, then whips to the other rail (−8° to −11° by
   tS 2.45–2.55) while the hips' command sits at its +100 N·m limit in both (the window had ended at 2.30). Braced's body comes
   back to 17° of bank and survives that second swing; A1's comes to 21° and goes over at 2.70 at 11.2 m/s (reserve 0.13).
   Braced goes over on the third swing, to the outside (roll −89°) at 3.77 s. A fall at speed in both; the switch moves it one
   swing earlier.
2. **`big:s2:w10:crouch:left`, 3.40 s against 3.70 s (balance).** The same wave and the same pattern in the tuck: both swing to
   the outside after the release and roll over that way at 9–10 m/s; from tS 2.55 A1's outward roll runs 3–10° ahead of
   braced's (−47° against −40° at 3.15) and it goes over 0.30 s sooner.
3. **`tw-catch:compress:right`, 3.65 s against 4.28 s (balance).** On the test wave (the report's own rows; A1's rows equal
   3.8i's E-twist-drop's, 220 of 220), braced's fall is the slow end: the course toward the steer reaches 29° by tS 2.5, settles
   at 20–25° and the board crawls to 1.1 m/s before it rolls over at 4.28 s. A1's turns faster for a quarter second (20°
   against 16° by tS 2.25), swings back (14° by 2.5, yaw −44°/s), then turns on toward the steer again from tS 2.8 at 30–65°/s
   (to 66° by 3.6) and goes over at 3.65 s at 3.5 m/s.
4. **`big:s3:w6:compress:right`, the lowest reserve 0.278 against 0.395; lasts in both.** Braced's lowest is at tS 0.18,
   before the stance. With the hips let go the run-on is cut (H 9.3° by tS 2.5 against 14.3°) and the board comes back toward
   level; the reserve dips to 0.278 at tS 2.58, just after the window, and recovers.
5. **`big:s1:w5:compress:right`, the lowest reserve 0.035 against 0.163.** The same balance fall at the same frame in both (tS
   2.23, 11.7 m/s, 0.23 s after the release); the lower reserve is on the fall's own last frame (tS 2.22).
6. **`big:s2:w16:crouch:right`, the lowest reserve 0 against 0.193.** A wave fall in both (the prone twin below 3.6 m/s), at
   3.43 and 3.42 s, the board rolled to 89°; A1's reserve touches 0 at 3.35, where braced's is 0.035.

So two lines are a fall at speed on one wave that swings hard after the release (lines 1 and 2), one is a test-wave ride whose
board turns on again after the window (3), and three are reserve dips on rides whose fate does not change (4–6). **No Snap or
tall ride has a regression line** (3.8i's 13 Snap lines are gone, by construction and by the rows).

### 5.2 A2 (`hipsRelease` + `deckHollow=dry`): dry's report, with the switch on the deep turns

- **Composition:** the 147 rides that are not Compress or Crouch steer rides are identical in every field to 3.8j's dry
  report (`out/pred-check-hrdry.out`); of the 80 deep steer rides, 54 have dry's fate and fall time.
- **Groups (line 4), A2 against braced:** test wave catch 10 / 11, ride 13 / 13, Medium 16 / 16, **Big 47 / 52** (tall 10 / 13,
  Compress 8 / 9, Crouch 6 / 6, Snap 22 / 23). **Line 4 met.** Lasting 5 s: Big 60 against 53, test wave catch 3 against 2,
  Medium 7 against 6. On the deep steer rides of Big, against dry: balance falls 14 against 16, lasting 34 against 32.
- **Line 3 missed by three rides:** `big:s3:w6:compress:right` (2.47 s), `big:s3:w13:crouch:left` (2.78) and `:right` (2.72).
- **The report's verdict:** "Exit 1", **26 regression lines** (dry alone 22), 61 improvement lines, 8 other changes.
- **Against the old normal:** line 3 misses by braced's own two his-way rides (`med:s1:w6:hisway`, `med:s2:w11:hisway`; dry
  keeps `big:s3:w6:none:left`), line 4 on Medium 16 against 14 (braced's own); Big 47 against 77; 16 regression lines
  (`out/full-hrdry-vsold.out`).

**The 26 regression lines, each explained** (`out/full-hrdry-vsbraced.out`, `out/full-dry-vsbraced.out`, `out/tw-a2.out`,
`out/trace-b1-s3w6cr.out`):

1. **Twelve are dry's own, on rides the switch never touches** (tall, Snap, straight and his way; identical in every field to
   3.8j's dry report, and the same lines there): `big:s1:w6:none:left`, `big:s3:w6:none:right`, `med:s2:w11:none:left`,
   `:right`, `med:s3:w6:none:right`, `big:s1:w9:snap:right`, `big:s3:w7:snap:right` (the faster board reaching its fall
   sooner, 3.8j §5 group 2), `big:s3:w13:snap:left`, `:right` (the dry deck's roll at the 1 s turn's release, 3.8j group 1),
   `tw-ride:none:straight`, `tw-ride:compress:straight`, `tw-ride:hisway` (the test wave's faster board, 3.8j group 3). **These
   are A2's only Snap and tall lines.**
2. **Eight are dry's lines on deep turns that the switch leaves standing** (the same ride and the same line in dry's report,
   the numbers within 0.1 s or 0.04 of reserve): `big:s2:w10:compress:left` (2.62 s, dry's 2.62) and `:crouch:left` (2.63,
   dry 2.62), `big:s3:w13:compress:right` (2.97, dry 2.88), `big:s3:w13:crouch:left` (2.78, dry 2.77) and `:right` (2.72, dry
   2.72), `tw-catch:compress:right` (3.52, dry 3.62, A1 3.65), and two reserve lines on wave falls in every arm
   (`big:s2:w12:crouch:right` 0.017, dry 0.025; `big:s2:w16:crouch:right` 0.039, dry 0). The dry deck's roll at the 1 s
   turn's release (3.8j's group 1) is not tamed by the hips letting go: s3 w13 and s2 w10 still go over 0.6–0.8 s after the
   release.
3. **Six are new with the switch on dry** (five rides; dry has no line on them):
   - `big:s3:w6:compress:right`, lost (2.47 s) and its reserve (0 against 0.395). It lasts with braced, A1 and dry. On the 1 s
     bench at 7 m/s, with the hips let go the dry board comes back off its rail faster and further (roll +6° to +8° at tS
     2.30–2.35, where dry alone stays at −1° to +1°) while the body lags (bank −0.2° to −3.9°); when the window ends the
     balance takes the twist back at its −100 N·m limit, then swings to +84 to +100 N·m, and he goes over at 2.47 s (the reserve
     at 0 from tS 2.40). A1 on braced reaches only +4.8° and recovers.
   - `tw-catch:crouch:left`, 2.25 s against 3.43 s (dry 3.88, A1 3.40): with the dry deck the tuck's board is whipping round at
     the release (yaw +139°/s at tS 2.0, −153°/s at 2.25, in dry too); dry rides through it, A2 goes over in it at 2.25 s at
     6.6 m/s.
   - `tw-catch:compress:left`, 3.40 against 3.67 (dry 3.57, A1 3.45): it falls in all four arms; each change alone moves it
     0.1–0.2 s sooner, together 0.27 s.
   - `tw-ride:crouch:left`, 3.10 against 3.57 (dry 4.30, A1 3.42): as A1's test-wave ride in §5.1, after the window the board
     swings back (yaw −70°/s at tS 2.25) and then turns on toward the steer at up to 84°/s; with dry's speed it goes over at
     6.3 m/s.
   - `tw-ride:compress:right`, 4.23 against 4.82 (dry 4.72, A1 4.82): with dry the board turns on further after the release (64°
     by tS 2.5 against braced's 39°), with the switch faster still (yaw 95°/s at 2.5), and goes over at 4.8 m/s, 0.5 s before
     dry's slow-end fall at 3.3 m/s.

So of A2's 26 lines, 20 are dry's (12 on rides the switch never touches, 8 on deep turns it does not change), and 6 are the
switch on the dry board: the board, faster and drier, comes back or turns on harder after the window, when the balance takes
the twist back.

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
| C2 on the full reports | A1: the 80 Compress and Crouch steer rides identical in every field to 3.8i's E-twist-drop's, the other 147 to the braced baseline's (227 of 227); A2: its 147 untouched rides identical to 3.8j's dry report's (`out/pred-check-*.out`) |
| C3 m8: A1 = A0, A2 = A3 | **12,305 of 12,305** and **12,801 of 12,801** rows; labels 13 of 13 (`out/c3.out`) |
| C4 the switch off, against the braced baseline | the full report (19:23:23–20:27:45, 64.3 min, no pause inside, `--jobs 2`): "Exit 0", 0 regressions, 0 improvements, **227 of 227** ride lines identical in every field to `baseline-full.json`, its test-wave rides **26 of 26** to `baseline-quick.json` (`out/c4-full.out`); the quick report on its own (20:28:11–20:50:33, 22.4 min, `--jobs 2`): "Exit 0", **26 of 26** identical to `baseline-quick.json` (`out/c4-quick.out`) |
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

## 8. For Vicente

- I built a test switch, `?hipsRelease=on`. When you let go of the stick in Compress or Crouch, his hips stop pushing for
  0.3 s. The hips' joint stays as it is, only their push stops. Standing tall and Snap are not changed.
- In the bots' 1 s turns on the big waves, Compress falls go from 9 to 7 of 36. No ride that lasted now falls. Tall and Snap
  are exactly the same as now. In the whole stability report: 50 balance falls against 52.
- After you let go, the board turns a little less: about 2° less in the next half second. One second later the difference is
  almost gone (less than half a degree).
- You said the turn after you let go counts. At 2.5 s the board has turned about 2° less, so the switch does not pass your
  rule 9. With the dry legs too, it does not pass, and three rides that lasted now fall.
- I also tried 0.2 s and 0.4 s instead of 0.3 s. They save the same falls, and the turn is still slower at 2.5 s.
- So the switch is dropped. Nothing is served.
- On Medium, your way, nothing changes: you do not press the stick there.
- Nothing changed in the game you ride.

## 9. Predictions against results

| # | predicted (`REGISTRATION.md` §6) | result | |
| --- | --- | --- | --- |
| A1, the full report = E-twist-drop on the deep turns, braced elsewhere: Big 50, Compress 7, none lost, the six named regression lines, no Snap or tall line; against the old normal braced's own three lost and 16 lines | exact | 227 of 227 rides identical in every field to the composition; every number as predicted | **held exactly** |
| A1 b1 falls | Compress 0 / 7, Crouch 0 / 6, tall 0 / 13 | 0 / 7, 0 / 6, 0 / 13 | held |
| A1 b2 | after REL tall 11, Compress 9, Crouch 10; run-on −3.5° (C), −2.8° (X) | 11, 9, 10; −3.52°, −2.80° | held |
| **A1 line 2 fails** | −2.5° to −0.8° on `hdg` (the course said −1.68°) | **−1.88°** | held |
| A1 m8 | = A0 exactly | 12,305 of 12,305 rows | held |
| A2 b1 Compress falls | 6–9 (line 1 met, 80 %) | 8 | held |
| A2 line 2 | −2.5° to −0.5° (fails, 85 %) | **−3.87°** | fails as predicted; the size **refuted** (more) |
| A2, dry's two `s3:w13` Crouch rides | at least one still falls (60 %), so line 3 missed | both fall; and `s3:w6:compress:right` is lost too | held; the third loss not foreseen |
| A2 b2 | deep falls after REL 16–21; run-on −4° to −1°; vS +0.3 to +1.0, within ±0.2 of A3's | 19; **−4.90°**; +0.65 (A3 +0.64) | the run-on just past its range; the rest held |
| A2 m8 | = A3 exactly | 12,801 of 12,801 rows | held |
| A2 full report | Big 46–51, no group worse (70 %); 12–28 regression lines | Big 47; no group worse; 26 lines | held |
| Sensitivity | 0.2 s: falls 7–9, line 2 −1.5° to 0°; 0.4 s: 6–9, −3.5° to −1°; the heading cut monotone in the window (70 %) | 0.2 s: 7, −1.02°; 0.4 s: 6, −1.68°; 0.3 s cuts most (−1.88°; b2 −3.52° against −1.06° and −2.86°) | the ranges held; **monotone refuted** |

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
   the gap is under half a degree. You ruled that the turn after you let go counts, so at 2.5 s the turn is about 2° behind and
   it does not pass your rule 9. With the dry legs it also loses three rides that lasted. The switch is dropped."
4. **"What is open"**: replace "Running: 3.8k, letting his hips go for a moment when you let go of the stick, in Compress and
   Crouch only (…), alone and with the dry legs." with "3.8k: letting his hips go for a moment when you let go saves two
   Compress falls of 36 and changes nothing in tall or Snap, but the board turns about 2° less in the next half second. You
   ruled that this turn counts (2 December), so it does not pass rule 9 and is dropped. In the stability report: Big balance
   falls 50 against 52, no ride that lasted now falls, and no Snap or tall ride changes.

## 11. What is his to decide

- **Nothing from this round.** His ruling (about 19:30 UTC, "Yes, it counts": the run-on is turn) settled line 2, the one
  question this round raised. Under it neither arm passes rule 9, the switch is dropped as a design, and nothing is served.
- Unchanged and still his: whether `?deckHollow=dry` becomes normal (3.8j), and the open calls in the handoff.

## 12. What is not done

- **No feel ride and nothing served:** his ruling decided line 2 and the switch is dropped. It stays in this branch's code,
  off by default and pinned off online, unmerged.
- **The sensitivity ran A1 only, on the benches:** no window length was run with the dry legs or through a full report.
- **The window's end on a faster, drier board** (A2's new losses, §5.2 group 3) is traced on two rides (`s3:w6:compress:right`
  on the 1 s bench, and the test-wave rides from the report's own rows); no design that eases the hips back in at the window's
  end was built or run (it would be a new design).
- **The reserve-only regression lines** (A1's lines 4–6, A2's two wave-fall reserves) are explained from the rides' own rows;
  they change no ride's fate.
- **The registration's header says "about 15:00 UTC"**; it was written 14:50–14:54 and pushed at 14:54. Nothing in it was
  changed after any game process started.
- **The round was paused 15:37:18–19:01:35** from outside this session; an interim hand-back (`8a00c924`) went to the
  coordinator during it. No run was restarted; every process resumed where it stopped.

## 13. Where everything is

- **The code:** `src/physics/AttachedRider.ts` (`hipsRelease`, `hipsLetGo`, `hipsProbe`, the control tick),
  `src/physics/wobbleKnobs.ts` (`releaseFor`), `src/physics/hipsRelease.test.ts`, the plumbing in `RideSession.ts`,
  `SurfZoneSimulation.ts`, `SurfZoneRunner.ts`, `PhysicalMode.ts`, `main.ts`, `scripts/stability-ride.ts`.
- **This folder:** `BRIEF.md`, `REGISTRATION.md`, this README, `hips-probe.ts`, `tools/` (`queue.py` and `jobs-main.txt` the
  launcher, `label.sh`, `read-all.sh` every reading at once, `bench.py` the benches, `full.py` a full report against a
  baseline, `pred_check.py` a report against its registered composition, `predict.py` the registration's A1 prediction,
  `regs.py` each regression line with its rows, `window.py` the switch's ticks and the heading at the release, `same_deep.py`,
  `samerows.py`, `samelabels.py` the row controls, `trace.py` one ride side by side), `out/` (every reader's output; the
  reports' own outputs as `report-full-*.out`).
- **The raw rows:** `<scratch>/38k/` (`<scratch>` =
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad`):
  `runs/<b1|b2|m8>/<braced|hr|hrdry|dry|hr02|hr04>/`, `full-hr/`, `full-hrdry/`, `full-off/`, `quick-off/`, `pre/` (the
  interim's labels on the finished seeds), `byte/`, `bin/` (`hips-probe.mjs`), `rep/` (the report's bundles), `logs/`,
  `queue-main.log`, `jobs-main.txt`.
- **Recompute:** `zsh docs/research/stability/hips-release/tools/read-all.sh`.

## 14. The coordinator's review

*Claude Opus 5.5, the surfer track's coordinator, 2026-12-02, written from 20:55 UTC. My own readers on the builder's raw
rows (`<scratch>/38k/`), saved with their outputs in `review/`. Vicente was playing, so I started no game process.*

### 14.1 Reproduced

- **The 1 s turn** (`review/r38k.py`, `r38k.out`). Balance falls, tall / Compress / Crouch: braced 13 / 9 / 6, A1 13 / 7 / 6,
  A2 10 / 8 / 6, dry 10 / 8 / 8, the 0.2 s window 13 / 7 / 6, the 0.4 s window 13 / 6 / 6.
  - Line 2 on Compress, paired with braced: A1 −1.88° by tS 2.5 (23 pairs; 2 up, 21 down), +0.00° at the release, −1.89°
    the run-on. A2 −3.87° (22; 3 up, 19 down). Dry alone +0.09°. The 0.2 s window −1.02°, the 0.4 s window −1.68°.
  - Line 3 on the bench: A1 and both other windows lose nothing. A2 loses `s3:w6:compress:right` and both `s3:w13` Crouch
    rides. Dry alone loses the two Crouch rides.
- **The 2 s turn by stance** (`review/r38k_b2.py`, `r38k_b2.out`). A1: Compress falls after the release 11 → 9; run-on
  Compress −3.52° (13 pairs, all down), Crouch −2.80° (12; 2 up, 10 down). A2: Compress run-on −4.90° (13; 2 up, 11 down);
  vS at REL + 0.5 +0.65 m/s (12 up, 1 down).
- **The untouched rides, row for row** (every field but `hT`). On the 1 s bench's tall turns, A1 equals braced (54 of 54
  scripts, 22,426 rows) and A2 equals dry (54 of 54, 23,476 rows). On m8, A1 equals braced (13 of 13, 6,146 rows) and A2
  equals dry (13 of 13, 6,394 rows).
- **The full reports** (`review/rule9_braced.py`, `rule9_k.out`). A1: test-wave catch 11, test-wave ride 13, Medium 16,
  Big 50, against braced's 11, 13, 16 and 52; lines 3 and 4 met. A2: 10, 13, 16 and 47; line 4 met, line 3 missed by the
  same three rides. The switch off equals braced. A1's report prints 6 regression lines and 7 improvements (Exit 1), as §5.1
  says.
- **C4** (`review/basecmp.py`, `basecmp.out`). The switch-off full report's 227 ride lines equal `baseline-full.json`
  (`claude/braced-baseline` `d5331fba`) on all 30 of its fields. The quick report's 26 equal `baseline-quick.json` on all 28.

### 14.2 Not re-run by me

- `tsc` and vitest (C6), the byte check (C5), C2's identity with 3.8i's E-twist-drop rows, and the trace behind the
  mechanism. These are the builder's. The switch stays unmerged and off, and C4 shows the off path unchanged on every report
  ride.

### 14.3 One reading of my own

- On the 2 s turn, the dry board in Crouch keeps turning after the release: its run-on is +5.1° against braced (11 pairs; 9
  up, 2 down), and +5.8° with the switch on top. So the switch does not cut the Crouch run-on on the dry board. The sample is
  small, and nothing in the verdict turns on it. Compress shows no such gain (+0.5°; 7 up, 6 down).

### 14.4 Verdict

- **I accept the builder's verdict.** Under his ruling that the run-on counts, A1 misses line 2 (−1.88°), and A2 misses
  lines 2 and 3. No window length passes. The switch is dropped as a design. It stays unmerged on this branch, off by default
  and pinned off online. Nothing is served.
- **What it settles:** on the deep turns, the falls the hips' release saves and the turn it costs are the same run-on. An exit
  design that saves these falls by cutting the run-on fails line 2. The next exit design must keep the run-on.
- **His to decide from this round:** nothing. The dry legs are served for his feel ride on port 5193 (the pickup's status of
  about 20:52 UTC, `e9fcaaaf`); whether they become normal stays his.
