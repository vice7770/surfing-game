# 3.8k registration: the hips let go at the release (Compress and Crouch)

*Builder: Claude Opus 5.5, high effort, 2026-12-02, about 15:00 UTC. Branch `claude/hips-release`, from the brief `070d4034`.
Written and pushed with the code before any game process of this round started. Every prediction below was written before
any of this round's rows existed; the A1 predictions are computed from 3.8i's and the braced baseline's saved rows
(`tools/predict.py`, `out/predict.out`), which is said where it applies.*

## 1. The switch as built

- **`?hipsRelease=on`** (`AttachedRiderOptions.hipsRelease`, through `RideSessionOptions`, `SurfZoneConfig`,
  `SurfZoneRunner`, `PhysicalMode.hipsReleaseSwitch`; `main.ts` pins it off online; `scripts/stability-ride.ts` carries it).
  Off by default. Read only as `on`.
- **What it does.** It shares 3.8i's exit clock (`exitClock`: 0 on the first substep with the stick back inside
  STEER_DEADBAND after a press; `exitTicks`: the control ticks since the release's first). On each control tick with
  `exitTicks` in [0, 18) (0.3 s), **while Compress or the crouch is held and Snap is not** (`snapping` ≤ 0 and
  `crouchAsked` > 0 or `compressAsked` > 0, read on that tick), the hips' active twist command is 0 (`twistHeld = 0`, set
  before the clamp; the filter and the predictor are fed the command sent). Every other tick, and every tick of a ride with
  no press, is today's. The joint's passive spring and damper are untouched.
- **The gate is read per tick** (my reading of "only while Compress or Crouch is held"): a stance let go inside the window
  ends the drop there; a stance taken inside it starts it there. On every bench ride the stance is held from tS 0.2 to the
  end, so the two readings agree on every ride below.
- **3.8i's `exitTwist` knob, when set, wins** (probes only; the switch then does nothing).
- **The sensitivity knob `releaseFor`** (`wobbleKnobs.ts`, probes only, −1 off): the window is round(s × 60) ticks in place
  of 18. Run at 0.2 s (12 ticks) and 0.4 s (24 ticks), A1 only.
- **Read-out** (probes only): `AttachedRider.hipsProbe` (`on` 1 when the switch set the command to 0 on the last tick,
  `ticks` the exit's ticks), printed by `hips-probe.ts` as `hR`, `hT` in the `o` row.
- **Unit tests** (`src/physics/hipsRelease.test.ts`, 7): off, every stance's turn and straight ride equals digests recorded at
  `070d4034` before any line of this code; on, tall and Snap equal them too, and every straight ride; on, Compress and the
  crouch are today's until the release, then the twist's command (raw and sent) is 0 on the release's tick and the 17
  after, the ankle's command on the first of them today's, then the loop's own; Compress let go at the release rides as today;
  `releaseFor` 0.2 and 0.4 give 12 and 24 ticks; `exitTwist` wins.

## 2. The arms, the benches, the processes

- **A0 braced** (his address with the braced legs, the normal): `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`.
- **A1** = A0 `&hipsRelease=on`. **A2** = A0 `&hipsRelease=on&deckHollow=dry`. **A3** = A0 `&deckHollow=dry` (3.8j's arm, run
  fresh; 3.8j's rows stand in only if equal).
- **The benches** (the probe `hips-probe.ts` = 3.8j's `dry-probe.ts` + the switch's key and read-out; one process per sea and
  seed, every arm a variant on the same water, 3.8j's design; Canyon organic seeds 1–3, `PERIODS=12`):
  - **b1, the 1 s turn** (3.8h's `b1`): Big (Hs 2.4 m, Tp 14 s), the stance from tS 0.2, the full stick ±1 from tS 1.0 for
    1.0 s, REL = 2.0, held to 5 s; scripts none, Compress, Crouch × left, right, straight, and the twin.
  - **b2, the 2 s turn** (`bl`): the same with the stick for 2.0 s, REL = 3.0, held to 6 s.
  - **m8, Medium his way held to 8 s** (3.8j's): Canyon B Medium (Hs 1.4 m, Tp 11 s), `hisway,twin`. His way has no press, so
    the switch cannot act there: A1 ≡ A0 and A2 ≡ A3 by construction (control C3).
- **The full stability report** (`stability-report.mjs --mode full`, this branch's bundles) for A1
  (`--extra '&cueLater=on&plantFloor=6&legTwist=braced&hipsRelease=on'`) and A2 (`…&hipsRelease=on&deckHollow=dry`), against
  the braced baseline (`baseline-full.json`), the old normal (`baseline-full-2026-11-25.json`) read beside; and the switch off
  (the control).
- **The sensitivity:** A1 with `releaseFor` 0.2 and 0.4 on b1 and b2 (Big seeds 1–3, one process per knob and seed).
- **Logistics:** `tools/queue.py` (`<scratch>/38k/jobs-main.txt`), at most 8 game processes machine-wide.

## 3. The measures (both goals, per arm and bench)

*Labels by the report's own cause rule (`stability-report.mjs --mode full --only big|med --reuse`, each arm's folder with
its own `--extra`). H: the `o` row's `hdg`, the heading change toward the steer since tS 1.0 (world). vS: the `o` row's speed
through the water along the heading. Paired: the arm less A0 on the same ride, both up at the time read.*

- Falls by stance (tall, Compress, Crouch): balance falls inside the steer (before REL) and after it; wave and whitewater
  falls; lasting rides.
- The turn: H by tS 2.5 and 3.0 (b1), by 3.0 and 3.5 (b2), paired medians with counts up and down.
- The run-on: H(REL + 0.5) − H(REL), paired median.
- The speed: vS at REL + 0.5 and REL + 1.5, paired medians.
- The switch's own window: the share of ticks with `hR` = 1 in [REL, REL + 0.3) on the deep turns up then (expected 1).

## 4. Rule 9 against A0, and how it is read

On **b1**: line 1, the 36 Big Compress turns' balance falls ≤ 9 (A0 has 9); line 2, the paired H by tS 2.5 on the Compress
turns up at 2.5 in both, median ≥ 0; line 3, no b1 ride (every script) that lasts with A0 falls, and none of the braced
baseline's lasting rides falls in the arm's full report; line 4, no group of the arm's full report has more balance falls than
the braced baseline. **An arm passes when all four are met.** Each regression line of the full reports (the report's rule) is
explained, the Snap turns first.

## 5. Controls

- **C1** the A0 variants equal 3.8h's `b1` and `bl` row for row (f, o, w, b on the reference's fields, labels 162 of 162 each),
  and 3.8j's braced and dry variants on b1, b2 and m8 (A3 then stands in for 3.8j's dry, as the brief allows only if equal).
- **C2** A1's Compress and Crouch steer rides on b2 equal 3.8i's `twdrop` rides (`exitTwist=2`) on every shared f, o and w
  field, and A1's tall rides equal A0's: the switch is the knob on the deep turns and nothing elsewhere.
- **C3** m8: A1 = A0 and A2 = A3 row for row.
- **C4** the switch-off full report: 227 of 227 ride lines identical to `baseline-full.json`, its 26 test-wave rides to
  `baseline-quick.json` (the quick report's rides run inside it, as 3.8j's control did).
- **C5** the Canyon byte check at the reference. **C6** `tsc -b`; vitest by path: `hipsRelease`, `exitKnobs`, `deckHollow`,
  the gain lock, `bodyWater`, `edgeAhead`, `PhysicalMode`. **C7** every ride's printed build is the asked one.

## 6. Predictions

**A1, exact where 3.8i's rows decide it.** On a Compress or Crouch steer ride the switch's path is the knob's tick for tick;
elsewhere it does nothing. So:
- **A1's full report** = 3.8i's E-twist-drop full report on `*:compress:left|right` and `*:crouch:left|right`, the braced
  baseline elsewhere (`out/predict.out`): balance falls tw-catch 11, tw-ride 13, Medium 16, **Big 50** (braced 11, 13, 16,
  52); Big tall 13, **Compress 7**, Crouch 6, Snap 23; **none of braced's lasting rides lost**; two now last
  (`big:s3:w6:compress:left`, `big:s3:w13:compress:right`); **6 regression lines**: `big:s2:w10:compress:left` (3.77 → 2.70 s)
  and `big:s2:w10:crouch:left` (3.70 → 3.40) and `tw-catch:compress:right` (4.28 → 3.65) sooner, and three lowest reserves
  more than 0.10 lower (`big:s1:w5:compress:right`, `big:s2:w16:crouch:right`, `big:s3:w6:compress:right`); **no Snap or
  tall line**. Against the old normal: braced's own three lasting rides lost and 16 regression lines, none of them A1's.
- **b1** = the report's Big rides: Compress 0 / 7 balance falls (inside / after), Crouch 0 / 6, tall 0 / 13 (A0's).
- **b2** = 3.8i's `twdrop` on the deep stances, `bl` on tall: balance falls after REL tall 11, Compress 9, Crouch 10 (A0 11,
  11, 10); the run-on −3.5° (Compress) and −2.8° (Crouch).
- **Rule 9's line 2 fails for A1** (my main prediction). The run-on it cuts is inside the 1 s turn's heading by tS 2.5: on the
  report's rows the ground course toward the steer from tS 1.0 to 2.5 is a median −1.68° against braced (23 Compress turns, 3
  up, 20 down). Predicted on `hdg`: median −2.5° to −0.8°. Lines 1 (7), 3 (none lost) and 4 met. **So A1 does not pass.**
- m8: A1 = A0 exactly.

**A2 (ranges):**
- b1 Compress balance falls 6–9 (line 1 met, 80 %); line 2 median −2.5° to −0.5° (fails, 85 %).
- The two Crouch rides `dry` loses (`big:s3:w13:crouch:left`, `:right`): at least one still falls (60 %), so line 3 missed
  (60 %).
- The full report: Big balance falls 46–51, no group worse than braced (70 %); 12–28 regression lines.
- b2: deep balance falls after REL 16–21; the run-on −4° to −1° (Compress); vS at REL + 0.5 +0.3 to +1.0 m/s against A0
  (paired median), within ±0.2 m/s of A3's.
- m8: A2 = A3 exactly.

**The sensitivity (A1):** 0.2 s: b1 Compress balance falls 7–9, line 2 median −1.5° to 0°; 0.4 s: 6–9, −3.5° to −1°. The
heading cut by tS 2.5 grows with the window (monotone in the three windows, 70 %).

**A3** = 3.8j's dry on every bench (C1).

## 7. What would change the reading

- If C2 fails (A1's deep rides differ from 3.8i's knob rides), the switch is not E-twist-drop: stop and trace before reading
  any arm.
- If line 2 fails only by the run-on (H by tS 2.0 equal, by 2.5 lower), the answer is a trade the lines cannot pass: the
  falls the switch saves come from the run-on it cuts. That is reported as such, with the heading by 3.0 beside it.
