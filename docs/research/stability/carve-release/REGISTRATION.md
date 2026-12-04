# 3.9d registration: the exit — carve forward, release back

*The builder (Claude Opus 5.5), surfer track, 2026-12-04, written from 11:21 UTC, before any Canyon row. Branch
`claude/carve-release` from `claude/stance-forward` `79899c97` and the brief `6623a030`. The only rows that exist are the lab's
(question 1, sloped flat water, `lab/step-lab.ts`; §2) and the unit tests' (flat water, §4).*

## 1. Question 1, as measured before this registration (the lab) [M]

**The lab** (`lab/step-lab.ts`): the game's own rider (his address with the braced legs) on a plane of water sloping down
along the heading (SLOPE 0.15 / 0.20 / 0.25, rise over run), so gravity drives the pair as a face does: about 5.7, 7.0 and
8.4 m/s at the step. Straight, Compress from 0.2 s, the input at tS 2.5 s and held to 4.5 s. Each arm is read against its
stance's no-input arm on the same water, frame by frame (`tools/steps.py`). `Cz` is the body's centre of mass along the
board (the pitch ledger, as 3.8y), the feet's pressure `Nz`, the stance point `Sz`. Tables: `lab/q1*-s*.out` in the scratch.

At 7.0 m/s (SLOPE 0.20), his place against the no-input arm (m, + toward the nose):

| input | stance | +0.2 s | +0.3 s | +0.5 s | +1.0 s | +2.0 s | 5 cm at | 10 cm at |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the pressure target −0.10 m | today | −0.006 | −0.017 | −0.038 | −0.063 | −0.077 | 0.67 s | never |
| the pressure target −0.15 m | today | −0.008 | −0.025 | −0.056 | −0.094 | −0.125 | 0.47 s | 1.63 s |
| the pressure target −0.15 m | F10 | −0.008 | −0.025 | −0.055 | −0.095 | −0.117 | 0.48 s | 1.37 s |
| the hip in pitch, 200 N·m rest to rest (0.12 s each way) | today | −0.066 | −0.001 | +0.037 | +0.004 | −0.008 | 0.25 s | never |
| the hip at twice its torque (lab only) | today | −0.073 | +0.030 | +0.030 | +0.001 | −0.006 | 0.20 s | never |
| −0.15 m with the damping time × 0.5 (from the step; lab only) | today | −0.006 | −0.040 | −0.094 | −0.083 | −0.079 | 0.33 s | 0.53 s |
| −0.15 m with the damping time × 1/3 (lab only) | today | −0.003 | −0.052 | −0.120 | −0.060 | −0.020 | 0.30 s | 0.42 s (rings) |
| −0.15 m with the lean gain × 4 (lab only) | today | −0.023 | −0.071 | −0.139 | −0.076 | −0.050 | 0.27 s | 0.37 s (rings) |
| **−0.15 m with the ankle's push (0.3 rad back for 0.2 s)** | today | −0.093 | −0.126 | −0.134 | −0.094 | −0.109 | **0.23 s** | **0.32 s** |
| **the same** | F10 | −0.091 | −0.126 | −0.136 | −0.117 | −0.123 | **0.23 s** | **0.32 s** |

- **The binding term is the pitch ankle's passive damping** (PITCH_DAMPING_TIME 0.3 s of a stiffness 1.2–2.4 m g L) [M for the
  sensitivities; I for the name]. The active rest reaches its new command in about 0.15 s (PITCH_DELAY + PITCH_MOTOR_LAG), but
  the command for a new place barely moves the rest: it holds the body's weight off the felt vertical there (the stretch
  term), so the rest moves only about 0.16 of the lean change (k ≈ 470 N·m/rad against L·load ≈ 400 N·m). The body is left
  to topple back by gravity, braked by the damping: the ankle's torque stays at −10 to −80 N·m, a fifth of what the feet can
  hold (±270 N·m at the heel's 0.375 m). Halving the damping time halves the time to 5 cm; at a third it rings, and taken
  from the stand it falls at once (0.28–0.37 s): it is the loop's margin against its 0.1 s delay, not a free term.
- **Not binding:** the feet's grip and reach (the pressure reaches 0.10–0.14 m behind the stance point of 0.375); the lean and
  rate gains (× 2: 1–2 cm sooner; rate × 0: nothing); the body's inertia (the hip and the push move him 7–9 cm in 0.2 s).
- **The hip moves him fast but not for long** [M]: a rest-to-rest fold within Compress's range (0.4 rad) gives 6–7 cm back in
  0.2 s, then the ankle's spring, which has not moved its rest, brings him forward again by +0.4 s. A held hip demand reaches
  the range and stays there with no torque; the rotor's clamp drops its rate with no reaction (`hipStep`'s range clamp), so a
  held demand at the range is not used here [I: an unpaired impulse in the model as it ships; reported, not changed].
- **Above 0.30 rad the push makes no difference to the speed of the first 0.2 s it is meant for, and the push's ankle torque peaks
  at 0.40–0.54 of the feet's reach** (lab, SLOPE 0.15–0.25) [M].

## 2. Question 2: the fast lever (registered)

**The ankle's push:** at the act, the pitch ankle's active command is pushed back by CR_PUSH = 0.30 rad for CR_PUSH_TIME =
0.20 s (one-sided; `StandingBody.restAsk`, added to the command before PITCH_DELAY and PITCH_MOTOR_LAG, as the balance's own
command is), with the feet's pressure target stepped to its new place (`AttachedRider.copShift`). Forward, the same with the
sign changed.

- **Rule 2, stated.** The body's own pitch ankle, through its own delayed, lagged command. The torque is the ankle's spring
  and damper as they ship, with its reaction on the board through the solve; it stays within the feet's reach (0.40–0.54 of it
  in the lab; checked on flat water by the unit test, < 1). No limit, motor, gain, weight or sense changes; the damping time,
  the gains, the hip's torque and range are as they ship.
- **The lab's lab-only knobs** (`PITCH_LAB` in `standingBody.ts`) are identity (1) in the game and written only by the lab.

## 3. The switch (`?carveRelease=r1|r2|r3`)

In Compress only (Compress held, not the crouch), standing free, not under Snap; anything else resets it.
- **The release:** the stick held CR_HOLD_MIN = 0.3 s or more on one side, then inside its deadband. The pressure target goes
  back CR_BACK = 0.15 m from where he steered, with the ankle's push back (§2).
- **The return:** once the push is over and the board's rail on the water (`prepareBank`'s `rail`) is under CR_FLAT = 10°, or
  CR_MAX = 1.0 s after the release, the target eases back to the stance over CR_EASE = 0.3 s (linear; no push). A new steer
  ends the release at once (the target eases back; r2's new onset sets its own).
- **The arms:**
  - **R1** `r1`: the stance 10 cm forward (as `stanceFwd=10`, 3.9b's F10) and the release (target −0.15 from F10's place).
  - **R2** `r2`: today's stance; at the stick's onset from centre with Compress held the target CR_STEER = +0.10 m with the
    push forward (0.30 rad for 0.2 s); at the release −0.15 from there (−0.05 against today's). A release that does not act
    (held under 0.3 s or Compress not held) eases r2's +0.10 back over 0.3 s.
  - **R3** `r3`: today's stance and the release only (−0.15 against today's), a diagnostic.
- **Plumbing:** `PhysicalMode.carveReleaseSwitch` → `SurfZoneConfig` → `RideSession` → `AttachedRiderOptions.carveRelease`;
  `main.ts` pins it off online; `stability-ride` carries it (`RIDER_KEYS`). Off by default.

## 4. Unit tests (`src/physics/carveRelease.test.ts`, 4, passing at the build)

1. The switch's three values, off by default, pinned off online.
2. Off, every stance and drive rides today's table (`525646bb`), frame for frame.
3. On, tall, the crouch, Snap and the straight rides are the base's (R1's base is `stanceFwd=10`), frame for frame, and no act.
4. On, the Compress 0.5 s turn on flat water: the base's frames until the act (r2's onset, else the release), different 10
   frames later; one release; a push of 12 frames; his place 0.35 s after the release at least 0.08 m back against the base
   (r2: from where he steered); the ankle's torque under the feet's reach on every frame; he stays up to 2.5 s.

## 5. Arms and benches

His address with the braced legs, organic Canyon, `PERIODS=12`, the probe `release-probe.ts` (3.9b's `stance-probe.ts` with
`carveRelease` in `RIDER_KEYS` and the `cr` read-out in the `o` row), bundled from the build. `BASE` = `&cueLater=on&plantFloor=6&flows=three&legTwist=braced`.

| arm | address added | judged against (rule 9) | equal to before its first act (control C2) |
| --- | --- | --- | --- |
| A0 | — | — | 3.9b's A0 (C3) |
| R1 | `&carveRelease=r1` | A0 | 3.9b's F10 rows (reused for the F10 columns) |
| R2 | `&carveRelease=r2` | A0 | A0 |
| R3 | `&carveRelease=r3` | A0 | A0 |
| Ad, Bd | `&deckHollow=dry`, the best arm's address `&deckHollow=dry` | A0 (and Bd against Ad) | 3.9b's Ad (C3); Ad |

**The best arm** (for the dry arm Bd): the arm with the fewest b1 Compress balance falls; ties by Compress H by tS 2.5, then by
fewer lasting rides lost. Chosen by `bench.py` on b1 and written to `<scratch>/39d/best` before Bd's job starts.

- **b1:** Big seeds 1–3, the single turns and straight rides (`none|compress|crouch` × `left|right|straight`, twin), the stick
  1 s from tS 1.0, hold 5, `PITCH=on`, `PLACE=on`. Arms A0, R1, R2, R3; then Ad, Bd.
- **b2:** the same with the stick 2 s, hold 6. Arms A0, R1, R2, R3.
- **m8:** Medium seeds 1–3, his way steered and unsteered (`hisway:left`, `hisway:right`, `hisway`, twin), the stick 1 s, hold
  8, `PITCH=on`, `PLACE=on`. Arms A0, R1, R2, R3.
- **The reversal bench (Compress):** Big seeds 1–3, `compress:rev`, `compress:revR`, twin; b1 (1 s each way, hold 5) and b2
  (2 s each way, hold 6). Arms A0, R1, R2, R3; on dry legs **Adr** = `&deckHollow=dry&reverseDip=sink-pace-compress` (3.8t's)
  and **Bdr** = the best arm's address `&deckHollow=dry&reverseDip=sink-pace-compress`, against Adr.
- **Held-out (gated):** Big seeds 4–5, b1 and b2 single turns, for each arm that meets lines 1–3 on b1, with A0.
- **The full report (gated):** `--mode full --jobs 2 --extra '&cueLater=on&plantFloor=6&legTwist=braced&carveRelease=X'` for each
  arm that meets lines 1–3 on b1, against the braced baseline (`baseline-full.json`, `d5331fba`).
- Gate files `<scratch>/39d/gate-<arm>` hold `go` or `skip`, written after b1 is read.

## 6. The lines (rule 9, against braced A0 on the same water)

Read by `bench.py` (3.9b's), labels by the report's own cause rule (`label.sh`):
1. **Line 1:** at most 9 balance falls on b1's 36 Big Compress turns (any time in the hold).
2. **Line 2:** the paired Compress heading toward the steer by tS 2.5 (from tS 1.0, the run-on counted), median ≥ 0.
3. **Line 3:** no ride on the bench that lasts with A0 falls with the arm (any stance, the straight rides included).
4. **Line 4:** the full report: no group with more balance falls; on the bench, no stance group and not the straight rides with
   more balance falls.

**The hand-back trigger:** an arm that meets lines 1–3 on b1 → one line to the coordinator, its held-out seeds and its full
report.

**Rule 5 under his ruling 4** (handoff `4177bc23`), m8 his way (`hisway.py`): every balance fall 0.25 s or more sooner than the
base's (or on a ride lasting with the base), with the board's speed 0.25 s before it; those at 3.5 m/s or more count.

## 7. The exit's own read (`tools/exit.py`, written before any row)

On the Compress steer rides of b1, b2 and m8 (his way, steered), each arm against A0 and R1 also against 3.9b's F10, paired:
- the board's rail on the water and the body's bank toward the steer at REL + 0.25, + 0.5 and + 1.0 s (REL the release: tS
  2.0 on b1 and m8, tS 3.0 on b2);
- the roll-overs at the release: balance falls between REL and REL + 1.5 s with the bank toward the old steer at the fall
  − 0.25 s;
- his place `Cz` − 0.889 at REL, + 0.1, + 0.2, + 0.3, + 0.5, + 1.0 s, and the pressure `Nz` − `Sz`;
- the act's read-out: releases acted on per ride, the phase's end (flat or the time), the push frames.

## 8. Also reported (descriptive; no line)

By `stance.py` (3.9b's) and `bench.py`: the lean while steering (the body's bank at +0.5 and +1.0 s and at the steer's peak);
the speed, ground (`vG`) and through the water (`vW`), at the stand and tS 1–5; the stand-up (pop → stand); the reverse turn
(`rdesign.py`, the new-way heading 1 s after the reversal), Bdr against Adr.

## 9. Controls

- **C1:** the quick report with every switch off against the braced baseline (26 of 26 identical expected).
- **C2:** each arm against its base before its first act (`firstdiff.py`; R1 against 3.9b's F10 rows): equal to the first act.
- **C3:** A0 equals 3.9b's A0 (b1, m8, b2; the reversal bench) and Ad equals 3.9b's Ad (b1), row for row (`same.py`).
- **C5:** `tsc -b`; the touched suites (`carveRelease`, `stanceFwd`, `standingBody`, `AttachedRider`, `riderPosture`,
  `reverseDip`, `entryPace`, `deckHollow`, `pitchLedger`); the Canyon byte check (3,600 steps; reference `a367d938f15fa934` /
  `9e5831f80e38abd9`).

## 10. Processes

One queue (`tools/queue.py`): at most 6 of mine (node with `--max-old-space-size` and `/39d/` in its command; a report's parent
counted), none started at 8 or more machine-wide; caps re-read from `<scratch>/39d/caps`. Jobs in `jobs.txt`. In the background.

## 11. Predictions (p = my probability)

| | prediction | p |
| --- | --- | --- |
| P1 | On b1, R1's place in the Compress turns moves back at least 0.08 m from REL to REL + 0.3 s (paired against F10) | 0.6 |
| P2 | On b1, R1's rail at REL + 0.5 s is lower than 3.9b's F10's (paired median) | 0.6 |
| P3 | R1 has fewer b1 Compress balance falls than F10's 15 | 0.6 |
| P4 | An arm meets lines 1–3 on b1 | 0.25 |
| P5 | R1's Compress H by tS 2.5 against A0 is ≥ +2° (it keeps part of F10's +5.6°) | 0.5 |
| P6 | R3 has more b1 Compress balance falls than A0 (back from today's place digs the tail) | 0.4 |
| P7 | R2's lean at +1.0 s is higher than A0's by at least 2° (paired median) | 0.4 |
| P8 | No arm changes the number of rides that stand, nor pop → stand | 0.9 |

— Claude (*builder, surfer track*), 2026-12-04

## 12. After b1 (written from 11:52 UTC, after b1's rows were read and before any further row) [M]

- **The gate:** no arm meets lines 1–3 on b1 (`out/bench-b1.out`): R1 13 / +7.20° / 17 lost; R2 15 / +8.09° / 8 lost; R3 7 /
  +0.49° / **1 lost** (`big:s1:w6:compress:left`, A0 lasts with its lowest reserve 0.049 at 5.02 s; R3 falls at 4.90 s, 2.9 s
  after the release and about 2.5 s after its act ended). Gate files `gate-R1|R2|R3` say `skip`; no hand-back line.
- **The best arm** (§5's rule): R3 (7 falls). `best` = `&carveRelease=r3`. Bd = `&carveRelease=r3&deckHollow=dry`, Bdr =
  `&carveRelease=r3&deckHollow=dry&reverseDip=sink-pace-compress`.
- **Amendment A (descriptive; the verdict above stands):** because R3 misses only line 3, by one ride the base barely holds,
  R3 also rides the held-out Big seeds 4–5 (b1 and b2, with A0) and the full report (`--extra
  '&cueLater=on&plantFloor=6&legTwist=braced&carveRelease=r3'`). They are read and reported as descriptive evidence for the
  coordinator; they do not make R3 a candidate. Jobs in `jobs2.txt`, after the dry arms.
