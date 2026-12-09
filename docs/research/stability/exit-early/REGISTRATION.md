# 3.9e registration: leave the turn early — the exit starts as the stick eases back (rule 14)

*The builder (Claude Opus 5.5), surfer track, 2026-12-04, written from 15:35 UTC, before any Canyon row. Branch `claude/exit-early`
from `claude/carve-release` `3bc9fa91` and the brief `f706d86f`. The only rows that exist are the unit tests' (flat water, §4, run
at 15:32 UTC, before the coordinator's 15:34 pause).*

## 0. How the bots release the stick today [M, from the code]

- **The bench probes** (`release-probe.ts` `stanceInput`, and so this round's `exit-probe.ts`): a single steer is ±1 from
  `TURN_AT` (tS 1.0) until `TURN_AT + TURN_FOR`, then 0 on the next frame: **a step release**. The probe has shaped scripts
  (`<script>~ramp|~in|~out`, the keys' `AxisRamp`, 0.2 s), but no bench of 3.8–3.9d used them.
- **The stability report** (`scripts/stability-ride.ts` `stanceInput`, line 86): the same step, no shaped scripts.
- **So on every bench so far nothing could start before the release** [I]: the stick goes from 1 to inside the deadband (0.05)
  in one frame.
- **In the game** [M, code]: the keyboard's steer keys go through `AxisRamp` (`src/game/InputAxes.ts`, RAMP_TIME 0.2 s), so a key
  let go eases 1 → 0 over 0.2 s *after* the key is up. A gamepad stick goes through `shapeAxis` (`src/game/Sticks.ts`, dead zone
  0.15 by default) with no ramp: a stick let go returns as fast as its spring does.

## 1. The eased script (env `EASE`, s; this round 0.3)

On a single steer (`<stance>:left|right`, `hisway:left|right`), the stick goes from its held value to 0 along a **linear ramp of
0.3 s centred on REL** (REL = `TURN_AT + TURN_FOR`: tS 2.0 on b1 and m8, 3.0 on b2): 1 until REL − 0.15, then
(REL + 0.15 − tS) / 0.3, 0 from REL + 0.15. Reversals and shaped scripts are untouched; `EASE` absent or 0 is today's step.

- **Why this shape** [I]: centred, the stick's integral over time is today's (1.0 s on b1), so the turn is asked for as long as on
  the step bench and the arm's turn is not bought by a longer ask. Linear is the simplest ease, and 0.3 s is the brief's: longer
  than the keys' 0.2 s ramp, the length of a deliberate thumb's ease. Today's step stays as the check (s1).
- **Its timing:** the stick is under 0.7 from about REL − 0.06 (the flat-water test: frame 57, 0.95 s, for a release at 1.0 s) and inside the deadband (≤ 0.05) at
  REL + 0.15 (the frame at REL + 0.135 still reads 0.056): **the centring** is REL + 0.15 on the eased bench, REL on the step.
- **X0 measures the ease alone** (3.6p: a slower return of the lean made the falls after the steer come sooner; the eased stick
  slows the lean's return too, so it is its own base).

## 2. The switch (`?exitEarly=x1|x2`)

- **The trigger:** standing free, Compress held (not the crouch, not under Snap), the stick on one side for CR_HOLD_MIN (0.3 s) or
  more; its deflection drops below **EE_FRAC = 0.7** of its peak on that side since the onset, while still past the deadband
  (0.05) and lower than on the substep before (moving toward centre).
- **The act:** 3.9d's release, unchanged (`AttachedRider.carveReleaseStep`): the feet's pressure target CR_BACK = 0.15 m back
  with the ankle's push (the active command 0.3 rad back for 0.2 s). **The return** as 3.9d's: once the push is over and the
  board's rail on the water is under 10°, or 1.0 s after the act, the target eases back to the stance over 0.3 s.
- **At the centre:** nothing more on a side that already acted. **A stick that reaches its deadband with no early act** (a step
  release) acts there, as 3.9d's r3 / r1 do. **A stick pushed again past 0.7 of its peak on the same side** ends the release (as
  a new steer does) and re-arms from there. A new steer on either side ends it as in 3.9d.
- **x1:** today's stance (3.9d's r3 with the early trigger). **x2:** the stance 10 cm forward (`?stanceFwd=10`, 3.9d's r1 with the
  early trigger).
- **Rule 2** [I]: the act is 3.9d's, the body's own pitch ankle through its own delayed, lagged command within the feet's reach;
  only its moment changes. No limit, motor, gain, weight or sense changes. **Rule 10:** the stick still sets the turn; the body
  reads its ease. **Rule 12:** Compress stays held; the weight goes back 0.15 m and returns to the stance.
- **Plumbing:** `PhysicalMode.exitEarlySwitch` → `SurfZoneConfig.exitEarly` → `SurfZoneRunner` → `RideSession` →
  `AttachedRiderOptions.exitEarly`; `main.ts` pins it off online; `stability-ride` carries it (`RIDER_KEYS`). Off by default.

## 3. Unit tests (`src/physics/exitEarly.test.ts`, 6; with `carveRelease.test.ts` 10 of 10 passing at 15:32 UTC) [M]

1. The switch's two values, off by default, pinned off online.
2. Off, every stance and drive rides today's table (`525646bb`), frame for frame.
3. A step release: x1 rides as r3 and x2 as r1, frame for frame (Compress turn and reversal, tall, crouch, Snap, straight).
4. Eased (1 → 0 over 0.85–1.15 s on flat water at 10 m/s): tall, crouch, Snap equal their base, no act.
5. Eased Compress: the base's frames until the act at frame 57 (the stick's first frame under 0.7), 12 frames (0.2 s) before the
   centre; one release; a 12-frame push; his place ≥ 0.08 m back 0.35 s after the act; the ankle within the feet's reach; up to
   2.5 s.
6. Pushed again after the early act: the release ends, re-arms, and the later step release acts (acts at frames 54 and 84).

## 4. Arms and benches

His address with the braced legs, organic Canyon, `PERIODS=12`, `exit-probe.ts` bundled from the build. `BASE` =
`&cueLater=on&plantFloor=6&flows=three&legTwist=braced`. Jobs in `jobs.txt`.

| arm | address added | stick | judged against (rule 9) | read for reference |
| --- | --- | --- | --- | --- |
| X0 | — | eased | — (the eased bench's base) | 3.9d's A0 (step), linked |
| X1 | `&exitEarly=x1` | eased | X0 | A0 |
| X2 | `&exitEarly=x2` | eased | X0 | A0 |
| X1, X2 on s1 | as above | step | A0 (3.9d's, linked) | 3.9d's R3, R1 |

- **b1:** Big seeds 1–3, single turns and straight rides (`none|compress|crouch` × `left|right|straight`, twin), the stick 1 s,
  hold 5, `PITCH=on`, `PLACE=on`, `EASE=0.3`. X0, X1, X2 in one process per seed.
- **b2:** the same with the stick 2 s, hold 6.
- **m8:** Medium seeds 1–3, his way steered and unsteered (`hisway:left|right`, `hisway`, twin), the stick 1 s, hold 8, eased.
- **s1 (the step check):** b1 with the step release, X1 and X2; A0, R1, R3 are 3.9d's rows on the same water.
- **Held-out (gated):** Big seeds 4–5, b1 and b2 eased, X0 and each arm that meets lines 1–3 on b1 against X0 (gate files
  `<scratch>/39e/gate-X1|X2`, `go` or `skip`, written after b1 is read). A second gated arm carries its own X0 copy (`X0b`).
- **The full report (gated):** the report's rides release in a step, so **x1's full report is 3.9d's R3 report**
  (`carve-release/out/full-R3-summary.out`), provided the step check shows X1 = R3 row for row; x2's runs (`--extra
  '&cueLater=on&plantFloor=6&legTwist=braced&exitEarly=x2'`) if X2 is gated in. [I] It cannot test the ease itself.
- **The dry legs** became normal at his word shortly before 15:32 UTC (the coordinator, 15:34). The registered arms stay braced, as
  the brief set them. No dry rows are run; any dry reading is from the rows this round has (none on dry legs), so the README
  will say only that.

## 5. The lines (rule 9, each arm against X0 on the same water; against A0 read for reference)

Read by `tools/bench.py` (3.9d's), labels by the report's own cause rule (`label.sh`):
1. **Line 1:** at most 9 balance falls on b1's 36 Big Compress turns.
2. **Line 2:** the paired Compress heading toward the steer by tS 2.5 (from tS 1.0, the run-on counted), median ≥ 0.
3. **Line 3:** no ride on the bench that lasts with X0 falls with the arm (any stance, the straight rides included).
4. **Line 4:** no report group worse (the full report, if gated); on the bench, no stance group nor the straight rides with more
   balance falls.

**Hand-back:** an arm that meets lines 1–3 on b1 against X0 → one line to the coordinator, its gate `go`.

**Rule 5 under ruling 4** (m8, his way; `tools/hisway.py`, its threshold now 3.5 m/s, env `V5`): every balance fall 0.25 s or
more sooner than X0's (or on a ride lasting with X0), with the board's speed through the water 0.25 s before it; those at
3.5 m/s or more count.

## 6. The exit's own read (`tools/exit.py` with `EASE=0.3`, written before any row)

On the Compress steer rides of b1, b2 and m8 (his way, steered), each arm against X0, and X0 against A0, paired:
- the rail on the water and the body's bank toward the steer at the ease's start (REL − 0.15), REL, its end (REL + 0.15), and
  the end + 0.25, + 0.5, + 1.0 s;
- the balance falls **during the ease** (REL − 0.15 to REL + 0.15) and **within 0.25 s of the centring** (REL + 0.15 to
  REL + 0.40), listed; the roll-overs (3.9d's rule) and the falls after REL;
- his place `Cz` − 0.889 at REL + 0, 0.1, 0.2, 0.3, 0.5, 1.0 s, the pressure `Nz` − `Sz`;
- the act: rides with an act, the act's time from REL (median), the release phase's length and end, the push frames.

## 7. Also reported (descriptive; no line)

`tools/stance.py` and `bench.py`: the lean while steering (bank at +0.25, +0.5, +1.0 s and at the steer's peak); the speed,
ground (`vG`) and through the water (`vW`), at tS 1–5; the stand-up.

## 8. Controls

- **C1:** the quick report with every switch off against the braced baseline (26 of 26 identical expected).
- **C2:** X0 against 3.9d's A0: equal until the ease starts (tS 1.85; b2 2.85). X1 against X0: equal until its act. X2 against
  3.9b's F10 (step): equal until the ease starts.
- **The step check:** s1's X1 = 3.9d's R3 and X2 = 3.9d's R1, row for row (`same.py`, f,o,w,b,r,p).
- **C5:** `tsc -b` (clean at the build); the unit tests above; the Canyon byte check (3,600 steps; reference
  `a367d938f15fa934` / `9e5831f80e38abd9`).

## 9. Processes

One queue (`tools/queue.py`, 3.9d's with paths in `39e`): at most 6 of mine (node with `--max-old-space-size` and `/39e/` in its
command; a report's parent counted), none started at 8 or more machine-wide; caps re-read from `<scratch>/39e/caps`. In the
background. Started only after the coordinator's "resume".

## 10. Predictions (p = my probability)

| | prediction | p |
| --- | --- | --- |
| P1 | X0 (the ease alone) has at least as many b1 Compress balance falls as A0's 9 (3.6p: a slower return brings falls sooner) | 0.55 |
| P2 | X1's act comes 0.05–0.07 s before REL (median), 0.2 s before the centring | 0.9 |
| P3 | X1 has fewer b1 Compress balance falls than X0 | 0.6 |
| P4 | X1 has fewer balance falls within 0.25 s of the centring than X0 on b1 | 0.5 |
| P5 | X2's rail at the ease's end + 0.5 s is lower than X0's (paired median) | 0.6 |
| P6 | An arm meets lines 1–3 on b1 against X0 | 0.25 |
| P7 | The step check holds row for row for both arms | 0.95 |
| P8 | X2's Compress H by tS 2.5 against X0 is ≥ +2° | 0.5 |

— Claude (*builder, surfer track*), 2026-12-04
