# Round 3.9p registration: the leg-driven front pump (`?frontPump=legs`)

*Surfer-track builder, Claude Opus 5.5, high effort. Written from 00:41 to about 01:20 UTC on 2026-12-10, before any game
process of this round, on `claude/front-pump-legs` from the brief's commit `b47bcb59` (`src` is `claude/front-pump`
`770b174b`'s). The brief is `BRIEF.md` beside this file. Part 1 reads only the rows round 3.9o wrote on 2026-12-09
(`<scratch>/39o/runs/{P,L,D}`, `<scratch>/39o-fix/runs/{F05,F08}`); its readers are `tools/anat.py`, `tools/pumps.py`,
`tools/speed.py` and the model `tools/model.py` beside this file.*

Tags: [M] measured from the rows, [C] read in the code, [I] inferred, [Mo] from the model in §2.4 (not the game).
Everything about D and T is **not final**: his answers on depth, tempo, the board and timing are still to come.

## 1. Part 1: tonight's falls taken apart (from the rows; no game process)

**The rows.** Canyon, Big, `vb`, his address, his way through the stand (Compress from 0.2 s, let go at 0.6 s), seeds
1–3, presses at tS 1.0, 1.5, …, 3.5 s (tS: s after the stand). Frame rows at 60 Hz. Pairs as 3.9o's: `pump:X` and
`hold:X` on the same seed, wave and `standSea`; "lost" is a pump ride whose hold lasted 5 s. Reference frame: the leg's
values are along the rider's leg (the deck's normal, up +); `lr` the leg's rest (m, 0 the riding stance, down −), `lrr`
its rate, `le` the body's centre of mass along the leg from its stance point (the hips' height on the deck, m), `lv` its
rate relative to the deck (+ rising), `lf` the leg's force on the body (N, here over the body weight, BW = 716 N). The
board's pitch is its nose's angle above the horizontal (deg, nose up +); `sy` the water's surface above the board's
centre (m, + deeper). "Pump k" starts at the k-th press; "c" is s into it (0.25 s down, 0.25 s up).

### 1.1 The square step reaches about half its depth [M]

| Drop asked | Rest's drop reached, lost rides (normal) | Lasted pump rides, median |
| --- | --- | --- |
| 0.15 m (P) | 0.064–0.080 m | 0.069 m |
| 0.08 m (F08) | 0.033–0.051 m | 0.034 m |
| 0.05 m (F05) | 0.000–0.032 m | 0.017 m |

The legs go down at most 6 m/s² and only as fast as the body falls onto them (`prepareLeg`'s slack rule, the feet only
push) [C], and the target goes back up after 0.25 s. The extension then rises at up to 0.32–0.47 m/s (0.15 m) [M].

### 1.2 Every ride is lost in a pump's down half, with the feet unloaded [M]

All 21 lost rides (P normal 8, P crouch72 3, F08 normal 8, F05 normal 2) end in a pump's down half or just after it,
0.12–0.42 s into that pump. In **every one of the 21 ending pumps** the leg's force fell below 0.2 BW in the down half
(P normal: median −0.62 BW; the pumps that did not end a ride: +0.19). 0.2 BW is the capture point's load floor
(`humanBalance.ts` `CAPTURE_LOAD`): below it the balance reads "the last valid answer" and the ankles can steer nothing
[C]. The balance falls (13) are the capture point's margin running out with the state frozen; the lost-board falls (6,
all at 0.15 or 0.08 m) are the feet leaving the deck, the leg's rest pinned at 0 and the body 0.12–0.15 m above it [M].

| Arm, stance | Pumps | Ending | Leg force < 0.2 BW in the down half | of which ended |
| --- | --- | --- | --- | --- |
| P (0.15) normal | 58 | 8 | 35 | 8 |
| P crouch72 | 80 | 3 | 46 | 3 |
| P compress | 90 | 0 | 3 | 0 |
| F08 normal | 60 | 8 | 24 | 8 |
| F05 normal | 81 | 2 | 5 | 2 |
| F05 crouch72, compress; D (push alone), all | 90 each | 0 | 0 | 0 |

### 1.3 Why the feet unload: the drop starts while the body is still rising [M]

The body's rise relative to the deck at the press (`lv`, m/s) predicts the unloading. P normal, every pump:

| Rise at the press | Pumps | Leg force < 0.2 BW | Ended the ride |
| --- | --- | --- | --- |
| < 0.2 m/s | 13 | 3 | 0 |
| 0.2–0.4 | 7 | 2 | 1 |
| 0.4–0.55 | 21 | 14 | 3 |
| ≥ 0.55 | 17 | 16 | 4 |

Two ways in:

- **A. The first press during the Compress exit's rise** (1 ride, seed 2 wave 5, lost at 0.15, 0.08 and 0.05 alike, at
  0.18–0.20 s into pump 0): at tS 1.0 the legs still rise out of Compress (body +0.69 m/s; the rider's weight already
  near the nose, margin 0.40). The press stops the rise (rest rate +0.22 → −0.09 m/s; the hold's goes on at +0.26), the
  leg's force drops from 0.5 to 0 BW within 0.1 s, the capture point freezes at 0.455 and the margin goes to 0 at
  0.13 s. The hold's legs push on (0.45–0.6 BW) and its ankles pull the weight back (margin 0.65 by 1.13 s).
  On the holds the body's rise falls under 0.2 m/s 0.05–0.17 s after tS 1.0 (normal stance; none in crouch72 or
  Compress).
- **B. A drop right after an extension** (20 rides): pump k's extension throws the body up (`lv` at the pump's end
  +0.45–0.72 m/s in the lost rides; the leg spring's own catch is g√(m/k) = 0.59 m/s at 20 kN/m [C]); pump k+1's drop
  starts at once, the leg's force goes negative, the feet unload, and the ride ends 0.12–0.42 s into it.

**The brief's [I] tested:** "the square step's snap back up, at the 15 m/s² limit, loads the feet at up to about
2.5 g and tips him". Partly. The extension does load the legs hard: 1.9–2.3 BW at its peak in the lost rides'
preceding pumps (lasted rides: median 1.80, max 1.99 BW), and the reserve's minimum in pump 0 is the knee's (0.08–0.24)
[M]. But the knee limit cannot end a ride (`balanceLimits`: only the margin, the flight and the posture do) [C]. What
tips him is the **next** drop, starting while that extension's rise is still going: the feet unload below the capture
load, and the margin or the contact goes [M].

### 1.4 The board under the press [M]

Pump − hold, per pump, all P normal pumps (median of the lasted rides' pump 0 / pump 2):

- **Pitch:** the press tips the **nose up** by +5.3° / +6.2° over the hold; the drop tips it down by −1.5° / −4.2°.
- **Sink:** the board is 0.5–2.0 cm deeper at the press, 1.3–1.8 cm shallower in the drop (up to 6 cm in the lost rides).
- **Drag:** at the press's pitch peak the pressure's force along the course doubles (F05 seed 1, waves 5 and 9, tS 3–5:
  −130 to −214 N against the hold's −56 to −145 N) and the wetted area falls (0.20 against 0.28 m²).

So today's press pushes the tail down and the nose up: the feet press behind the hull's centre of pressure. His
question on the board (nose down, or the whole board sinks) decides which of these the build must change.

### 1.5 The legs' cost to the speed [M]

Net vW (pump − hold, m/s, median of pairs both standing; n in brackets), the legs alone (L, 0.15 m, push 0):

| Stance | tS 1.5 | 2.0 | 3.0 | 4.0 | 5.0 |
| --- | --- | --- | --- | --- | --- |
| normal | −0.03 (14) | −0.08 (8) | −0.46 (7) | +0.32 (7) | −0.84 (7) |
| crouch72 | −0.36 (15) | −0.56 (14) | −0.10 (12) | −0.02 (12) | −0.98 (12) |
| compress | −0.16 (15) | −0.28 (15) | −0.56 (15) | −0.16 (15) | −0.64 (15) |

Inside a pump vW swings ±1 m/s (F05 seed 1 wave 5: 8.36 → 10.11 → 8.36 m/s over one pump). After the last pump the
square-step riders lose 0.4–0.7 m/s against the hold by tS 5.0 (F05 normal: +0.41 at 4.0, −0.39 at 5.0). The legs cost
speed, mostly through the nose-up press [I]; the drive must outrun it for the speed line.

### 1.6 What this asks of Part 2

1. **Keep the feet loaded through the drop:** the body may accelerate down at most (1 − L) g for a load floor L. A
   smooth dip, bounded, not a step.
2. **Don't start a drop while the body is still rising** (A and B): a start gate.
3. **The legs' spring is near resonance at two pumps a second** (§2.4) [Mo]: the body's motion overshoots the rest's.
4. **The board's response is the opposite of his picture** (nose up at the press): measured per pump and put to him.

The smooth profile at tonight's depth and period (the brief's Part 1 bench) runs first when the machine is cleared (§4,
bench R).

## 2. Part 2: the design (behind `?frontPump=legs`)

### 2.1 The switch

`?frontPump=legs` is a new value of 3.9o's switch: `frontPumpSwitch` returns `{ frontPump: 'legs' }`; `on` stays the push
alone, for comparison. The type is `'on' | 'legs'` through `AttachedRiderOptions`, `RideSessionOptions` and
`SurfZoneConfig`; `main.ts`'s online overrides already pin it off (`frontPump: undefined`). The Controls rows show with
either value (`App.ts`'s context). Everything else of 3.9o's (the button, the route, the probe's `fp` object) is shared.

### 2.2 One pump

| Part | Value (provisional; D, T, gate and drive are parameters) |
| --- | --- |
| Start | A press standing on the water, no pump running, starts a pump **once the body's rise relative to the deck (`leg.rate`) is at most `FRONT_PUMP_GATE_RISE` = 0.2 m/s**, waiting at most `FRONT_PUMP_GATE_WAIT` = 0.25 s (then dropped and counted as ignored). A press during a running pump is kept (one, not stacked) and goes through the same gate when the pump ends; a further press while one is kept is ignored. Knob `frontPumpGate` = 0 starts at once (the gate's control). |
| Depth | `D_eff = D × room`, room = (0.45 − the held depth) / 0.45 at the press, 0–1 (the room left above the tuck): normal 1, crouch72 (0.1955 m) 0.566, Compress (0.3 m) 0.333, the tuck 0; Snap held 0. **D = 0.05 m** by default (knob `frontPumpDepth`). |
| Profile | The legs' rest is asked `dip(τ) = D_eff × ½(1 − cos 2πτ/T)` below the stance's target over **T = 0.6 s** by default (knob `frontPumpPeriod`). Its rate and acceleration are fed forward into the legs' follower (`prepareLeg`: the target's rate and acceleration join the critically damped law at `LEG_FREQUENCY`), so the rest tracks the profile instead of lagging it. Every bound of the follower stays: down at most `CROUCH_ACCELERATION` 6 m/s² (or Compress's load rule) and 1.5 m/s, up at most 15 m/s² and 2.5 m/s, the slack rule (the feet only push), and the rise is caught at `projectionCatch` (as the turn's dips are). No bound widened, no motor added. |
| Bound check | The profile's peak acceleration is 2π²·D_eff/T²: 6 m/s² at D = 0.076 m for T = 0.5 s, 0.109 m for 0.6 s, 0.128 m for 0.65 s. Past it the follower clips. |
| Drive | While the pump runs, with the board on the water, a force along the board's horizontal heading: **`FRONT_PUMP_DRIVE` = 0.6 × max(0, N − L) × fade**, where N is the feet's contact normal (the last substep's `project`, N) and L the load the board's own motion puts on them (`legLoad`, N): the press above what riding the board asks. `fade` is 3.9o's (1 below 6 m/s through the water, 0 from 10). One pump's press impulse ∫(N − L) is about m × 2πD_eff/T for a body that tracks the profile (38 N·s at D = 0.05 m, T = 0.6 s), so 0.6 gives about 0.3 m/s of the rider and board together, the push alone's, at the default, before the body's overshoot. Compress presses a third as deep, so it drives about a third; the tuck has no room, no press, no drive. Knob `frontPumpPush` scales it, as in 3.9o. |
| Drawn | 3.9o's hands swing over T. The knees are the physical legs', so the drawn knees bend with the press. |
| Probe | The `fp` object gains `g` (1 while a press waits at the gate), `kp` (a press kept), `nf` the feet's normal (N), `ex` the press N − L (N), `de` D_eff (m), `T` (s), `hh` the hips (`leg.extension`, m). Written only with the switch. |

**Unchanged:** `?frontPump=on` (the push alone), off, online, pumping through turns, X, the balance and its fall test,
the baseline.

### 2.3 Why this shape [I]

- The gate answers §1.3's A and B directly: no drop starts while the body still rises faster than 0.2 m/s (the band in
  which 0 of 13 pumps ended a ride on P normal).
- The raised cosine has zero rate at both ends, so a pump hands the next one a body at rest on its legs (if the body
  tracks), and its peak acceleration is bounded by D and T, not by the follower's clip.
- The drive "comes from the press": no press (no room, feet unloaded, board in the air), no drive.

### 2.4 The model (not the game) [Mo]

`tools/model.py`: a 73 kg body on the leg spring (20 kN/m, damping ratio 0.35 [C]) whose rest follows back-to-back raised
cosines on a still deck. Its natural frequency is 16.6 rad/s (2.6 Hz): two pumps a second (12.6 rad/s) sits near
resonance and the body overshoots the rest.

| T | D | Feet's load low–peak (BW) | Body's drop | Rest's peak accel | Body's rise at a pump's end |
| --- | --- | --- | --- | --- | --- |
| 0.5 s | 0.03 | 0.59–1.41 | 0.040 m | 2.4 m/s² | +0.13 m/s |
| 0.5 | 0.05 | 0.32–1.68 | 0.067 | 3.9 | +0.21 |
| 0.5 | 0.075 | 0.00–2.01 | 0.100 | 5.9 | +0.31 |
| 0.6 | 0.05 | 0.58–1.43 | 0.062 | 2.7 | +0.08 |
| 0.6 | 0.075 | 0.37–1.65 | 0.093 | 4.1 | +0.12 |
| 0.6 | 0.10 | 0.16–1.86 | 0.123 | 5.5 | +0.17 |
| 0.8 | 0.15 | 0.41–1.65 | 0.171 | 4.6 | +0.06 |

So at two a second the feet's load, not the 6 m/s² bound, is the tighter limit: about 4–5 cm keeps the feet over 0.3 BW
at T = 0.5 s, about 7–8 cm at 0.6 s, a deep squat (15 cm) only near 0.8 s. **A deep squat at two a second is outside
both** (it needs 11.8 m/s² at the rest and unloads the feet): if that is his answer, I stop and report (the brief's rule).

## 3. Tests (unit, no game process)

`src/physics/frontPump.test.ts` gains, with 3.9o's tests unchanged:

- The switch: `legs` read (any case), `on` still `on`, others nothing; online pins it off; the Controls rows show with
  either value.
- The profile's functions: dip, rate and acceleration at τ = 0, T/4, T/2, 3T/4, T; the room share per stance; the bound
  helper; the drive's force.
- **Switch `legs` with no presses rides as today**, every stance and drive of the flat-water bench, frame for frame
  (`TODAY`'s digests). Off, a press does nothing.
- One press, normal stance, flat water at 5 m/s: the hips drop at least 0.8 × D; the leg's rest tracks the profile
  within 0.01 m; the feet's normal stays above 0.3 BW; a forward impulse is given (its size recorded); Compress gives
  less than normal, the tuck none; the gate holds a press while the body rises and starts it after; a press during a
  pump is kept once, a third ignored; nothing lying down or in the air; X still lies down and pops up.
- `npx tsc --noEmit -p .` clean.

## 4. The benches (when the coordinator raises the caps; Canyon, Big, `vb`, his address, seeds 1–3)

His address and his way through the stand are 3.9o's (§3 there). Drives: 3.9o's `pump:X` / `hold:X`, X ∈ normal, crouch
(the tuck), crouch72, compress; presses from `FP_AT` every `FP_EVERY` s, `FP_N` of them. The probe is 3.9o's
`pump-probe.ts` copied as `legs-probe.ts` with: `frontPump` read as `on` or `legs`; the `fp` object's new fields (§2.2);
nothing else. One knob cell per process; the variants of a process share one sea.

| Bench | Variants (knobs) | Presses | What it gives |
| --- | --- | --- | --- |
| R (Part 1) | `legs`, push 0, gate 0, T 0.5, D 0.15 and D 0.05 (2 cells) | 1.0 + 0.5k, 6 | the smooth profile at tonight's depth and period, the legs alone, against L (0.15 square) and F05 (0.05 square; the push alone loses nothing) |
| N (nominal) | `off` and `legs` (D 0.05, T 0.6) | 1.0 + 0.6k, 6 | S1, speed, press, board, C1–C3 |
| G (grid) | `legs`, D ∈ {0.03, 0.05, 0.075} × T ∈ {0.5, 0.6}, less N's cell (5 cells) | 1.0 + T·k, 6 | the same lines per cell, for his answers |
| Nx | `legs` at N, gate 0 | as N | the gate's part |
| Nl | `legs` at N, push 0 | as N | the legs' cost alone |
| Nlate | `legs` at N | 3.0 + 0.6k, 4 | late presses |
| b1 | `off`, `legs` (no presses) | none | A1 (3.9j's turn drives) |
| tm | `off`, `legs`, `PROBE=off`, `TIMING=on`, seed 1, alone | as N | T1 |

The order: the quick stability report (switch off) alone; R; N; G; Nx, Nl, Nlate, b1; T1 alone; the quick report with
`&frontPump=legs`; the full reports off and on, each alone. At most 4 of this round's processes, none started at 8 or
more on the machine; the caps file read before every start.

## 5. The pass lines (read by `tools/legs.py`, written before any row)

Pairs as 3.9o's (same seed, wave and `standSea`); "lasted": no fall within 5 s of the stand (`fellAfterStand` ≤ 5.0
counts as a fall). Each cell is judged on its own; his answers pick the cell.

- **S1 (stability).** Early presses (from tS 1.0): of the rides that lasted their hold, at most 1 lost in the normal
  stance, at most 1 in crouch72, none in Compress, none at the tuck. Late presses (Nlate) lose none. Every regression by
  CLAUDE.md's rule (a lost ride; a balance fall 0.25 s or more sooner; the lowest reserve, tS 1.0–5.0, down by more than
  0.10) listed, each ride once, with its anatomy (§1's read-outs).
- **Speed.** Normal stance: the median net vW (pump − hold) at tS 4.0 at least +0.19 m/s **and** at tS 5.0 at least
  +0.21 m/s (the push alone's, 3.9o's D). Compress's median net below normal's at tS 4.0 and at 5.0. Reported for every
  stance at tS 1.5, 2, 3, 4, 4.5, 5, with the mean over tS 3.5–5.0 (reported, not gated).
- **The press.** In each pump that runs its full period on a standing rider: the hips (`le`) drop at least
  0.8 × D_eff below their height at the pump's start (normal, crouch72, Compress). Every pump that misses listed.
- **The board (reported, no line until his eye).** Per pump: the sink (the board's depth `sy`, pump − hold, its maximum,
  cm, and its own change from the press) and the nose-down pitch (pump − hold, its minimum, deg, and its own change).
- **The feet (reported, the mechanism's check).** Per pump: the leg's force and the feet's normal, their low in the
  pump (BW); the gate's wait (s); presses kept and ignored.
- **C1** `hold:X` with `legs` equals `off`, every f row and summary less the `fp` read-out. **C2** `off`: `pump:X`
  equals `hold:X`. **C3** `legs`: `pump:X` equals `hold:X` before tS 1.0. **C4** every press accounted for: a pump
  started, kept or ignored, each ignored one listed with its time and reason. **A1** b1 with `legs` and no presses equals
  `off`, every ride. **T1** `RideSession.step` per standing frame, median and p95: `legs` with no presses within 3 % of
  off, during a pump within 5 %.
- **The stability report.** Quick after each change, full before review, off and `legs`: off identical to the baseline
  (0 regressions, 0 improvements); `legs` identical to off, ride for ride (the report presses nothing). Every regression
  explained.

## 6. Predictions (before any row), with my probabilities

| # | Prediction | P |
| --- | --- | --- |
| Q1 | R: the smooth profile alone at 0.15 m and 0.5 s (clipped at 6 m/s²) still loses rides in the normal stance (≥ 3 of 15); at 0.05 m it loses at most 1. | 0.6 |
| Q2 | N passes S1 in every stance. | 0.6 |
| Q3 | N's feet stay above 0.2 BW in ≥ 90 % of normal-stance pumps. | 0.6 |
| Q4 | N passes the press line (hips ≥ 0.8 × D_eff) in ≥ 90 % of pumps; every pump is optimistic. | 0.65 |
| Q5 | N passes the speed line at tS 4.0. | 0.45 |
| Q6 | N passes the speed line at tS 5.0. | 0.35 (the legs' cost after the last pump, §1.5) |
| Q7 | Compress's net is below normal's at 4.0 and 5.0. | 0.7 |
| Q8 | The grid's cells at T = 0.5 with D = 0.075 lose more than 1 normal ride. | 0.65 |
| Q9 | The gate's control (Nx) loses more rides than N. | 0.55 |
| Q10 | The board's nose still goes up at the press (pump − hold pitch maximum > +1° in the median pump). | 0.75 |
| Q11 | C1–C4, A1 hold exactly; the stability reports are identical. | 0.9 |
| Q12 | T1: within 3 % / 5 %. | 0.75 |

## 7. Stop rules

- His answers need D and T past the follower's bounds (2π²·D/T² > 6 m/s²) or, by the model, a feet's load below 0.2 BW:
  stop and report; widening a bound or adding a motor is his call.
- His answer on the board is "the nose goes down": the press's place on the deck has to move forward (the feet press
  behind the hull's centre of pressure today, §1.4). That is a new piece; I report it and wait.

## 8. The front-foot variant (the coordinator's question, 01:00 UTC): not run

The coordinator asked for one variant, if it is small and stays inside the trim's bounds: the weight goes forward over
the up half (a front-foot press), its nose and sink reported beside the plain press. Tried on flat water, unit bench
only, without committing it: his address's rider at 8 m/s, one press at 0.5 s, D 0.05 m, T 0.6 s. The variant adds a
full W (trim +1, the existing bound) over the up half, 0 → 1 → 0. Pitch, nose up +, pump against hold [M, flat water]:

| tS of the bench | Plain press | With the full W | Hold |
| --- | --- | --- | --- |
| 0.95 s | 14.62° | 14.62° | 11.67° |
| 1.08 s | 17.51° | 17.59° | 11.74° |
| 1.22 s | 13.64° | 13.54° | 11.03° |

The full W moves the pitch by under 0.1°, against the press's +5.8°. The new surfer's trim only moves the pitch ankle's
pressure target by TRIM_PRESSURE (a 0.60/0.40 split) [C], and that is far too weak against the press. **So inside the
existing trim bounds it does not do the job.** It is not built or run, and the code was taken out again. The press tips
the nose up, and that is reported per pump (§5, the board) until his answer. Moving the press forward on the deck
would mean a bigger trim or a new piece, and that is his call (§7).

## 9. Amended before any row, at the build's unit tests (01:00 to 01:25 UTC, 2026-12-10)

Each of these changes the design in §2.2. Each was found on the flat-water unit bench (his address's rider standing on
`PlaneWater`, 5 or 8 m/s, D 0.05 m, T 0.6 s). No game process.

- **The gate reads the legs as well as the body.** It now opens when `max(leg.rate, restRate)` is at most 0.2 m/s. A
  press 0.05 s after Compress was let go (flat water, 8 m/s) found the body still falling (`leg.rate` −0.03 m/s), so the
  body-only gate opened. The legs were already rising at about 0.5 m/s, and the body then rose at up to 1.0 m/s, past the
  spring's catch (0.59 m/s) [M]. With the legs read too, that press waits 0.25 s and is dropped. On flat water the legs
  rise for about 0.5 s after a Compress exit. The bench's C4 counts how often this happens on the Canyon.
- **Every rise during a press is caught** (`projectionCatch`), not only the profile's return. A press clears
  `fromCompress`, the Compress exit's own catch, as 3.9o's did [C]. So an exit under a running press would otherwise rise
  uncaught at up to 15 m/s².
- **The drive is the extension's work, the brief's second option.** It is not the load above the board's own:
  `FRONT_PUMP_DRIVE` (0.6 s/m) × the feet's normal × the legs' rate of extension (each only pushing) × the fade.
  - **Why not the load:** on flat water the load above `legLoad` read the board's own motion, not the press [M]. A board
    stalling at 5 m/s gave a negative press all through the pump. Compress settling from 0.2 s gave a larger press than
    the normal stance (22.9 against 19.6 N·s).
  - **What the work gives:** normal 22.8 N·s, about 0.30 m/s of the pair (3.9o's push alone: 0.3). Compress 3.2 N·s.
    The tuck and Snap give none (no dip, no drive) [M].
  - **Its scale:** the work grows with D and the feet's load, not with T. So the drive per press is the same at any
    tempo, and per second it scales with 1/T.
- **The tuck's room is rounded to 0.** At the tuck the held depth is 0.45 m only to rounding, which left a dip of 6e-18 m.
- **What the unit bench shows [M, flat water, one press, 5 m/s, normal stance]:**
  - the leg's rest tracks the profile within 2 mm (0.5 mm seen);
  - the hips drop 0.054 m for D = 0.05 m;
  - the feet stay between 0.83 and 1.30 BW (the model said 0.58–1.43 at T = 0.6);
  - the gate opens at once on a settled rider.
- **Flat water's warning on speed:** on this stalling bench the press's own cost about matches its drive (the pair ends
  0.014 m/s slower than the hold at the press's end). The press tips the nose up 5.8° there, as on the Canyon in 3.9o
  (§1.4). Q5 and Q6 stand as registered.
- **The tools:** `legs-probe.ts` (3.9o's `pump-probe.ts` with the legs' read-out) and `legs-ride.ts`, bundled as
  `<scratch>/39p/bin/legs-ride.mjs`. `tools/queue.py` (3.9o's with `R39P`), `jobs.txt` (§4's order, 36 bench processes
  and the reports) and `tools/legs.py` (§5's lines). `legs.py` was checked on 3.9o's P rows with N renamed: S1 8 lost of
  15 (−0.424), speed +0.312 / −0.827 and C1–C4 match 3.9o's own reader.

## 10. Amended before any row, at the coordinator's review of `83b83a91` (01:20 to 01:25 UTC, 2026-12-10)

**The finding** [M, the coordinator's flat-water test]. Setup: his rider at 5 m/s with `frontPump: 'legs'` and
Compress from 0.2 s. The impulse is the probe's `Jt / M`, the pair's speed gained from the pump.

| Case | Pump impulse |
| --- | --- |
| A: press at 0.90 s, Compress let go at 1.00 s (0.1 s into the press) | **0.995 m/s** |
| C: the same press, Compress held through | 0.053 |
| D: the normal stance, press at 0.90 s | 0.225 |
| E: the push alone (`on`), as A | 0.105 |

**The cause:** §9's drive counted any extension during a press, not only the press's own. Compress or the crouch let go
under a press rises at the catch speed (0.59 m/s here), and that rise does far more work than the dip's return. So a
press in Compress that is let go drove more than 4× a normal press. That reverses his rule ("if in compress the suffer
wont be able to generate as much forward pump and the normal stance").

**The fix (the coordinator's, taken):** the drive counts only the press's own return.

- The rate is `min(max(0, restRate), max(0, −dipRate))`: the legs' extension, capped at the profile's own rising rate.
- Through the down half the cap is 0. Through the up half it is at most π·D_eff/T, which the stance's room scales.
- So a stance let go under a press adds nothing beyond the dip's own return. The probe's `ex` reads the same capped power.
- Unchanged: `on`, off, online and the no-press digests (the drive is read only while a press runs).

**The new unit test:** the same setup, a press at 0.9 s, the stance held from 0.2 s, let go 0.1 s into the press or
held through [M]. Pump impulse, m/s:

| Stance | Held through | Let go 0.1 s into the press |
| --- | --- | --- |
| Normal | 0.225 | — |
| Compress | 0.054 | 0.058 |
| crouch72 | 0.104 | 0.093 |

Both stances drive less than the normal stance, held or let go. Letting go adds at most 0.05 m/s. §5's pass lines are
unchanged.

## 11. Amended before any row, at the start of the queue (02:12 UTC, 2026-12-10)

The coordinator's rule for T1: start it only when the machine's game-process count reads 0 besides it, and report the
count seen. The queue's `wait` holds only for this round's processes, so `tools/queue.py` gains a line `quiet` that holds
every later job until no game process (node with `--max-old-space-size`) runs machine-wide; `jobs.txt` puts it after the
`wait` before T1. The count at T1's start is in the queue's log (`start ... (mine 1, machine N)`) and in
`<scratch>/out/ps-tm-before.txt`, the count after it in `ps-tm-after.txt`. No pass line, cell, seed or order changes.

## 12. Results (02:13 to 06:27 UTC, 2026-12-10; written 06:35 UTC)

Head `6b02f799` (the build `6bf7b768` plus §11's queue line); readers `tools/legs.py` (§5's lines) and `tools/hb1.py`
(post-hoc, not gated). Canyon, Big, `vb`, his address (the queue's BASE), seeds 1–3, pairs as §5; times are tS (s after
the stand); speeds are vW through the water; pitch and sink pump − hold, the board's own axes. All 36 jobs exited 0; the
coordinator read every line independently and got the same numbers.

### 12.1 The lines [M]

| Cell (D m, T s) | Lost of 15 lasting: normal / crouch72 / Compress / tuck | Lowest reserve change, median (normal) | Speed line |
| --- | --- | --- | --- |
| R/d15 (0.15, 0.5; push 0, no gate) | 9 / 7 / 0 / – | −0.445 | – |
| R/d05 (0.05, 0.5; push 0, no gate) | 9 / 0 / 0 / – | −0.413 | – |
| **N (0.05, 0.6)** | **0 / 0 / 0 / 0** | −0.245 (crouch72 −0.106, Compress −0.062) | FAIL: +0.449 at 4.0, −0.724 at 5.0 |
| G/d03t5 | 0 / 0 / 0 | −0.125 | FAIL |
| G/d03t6 | 0 / 0 / 0 | −0.110 | FAIL |
| G/d05t5 | 0 / 0 / 0 | −0.295 | FAIL |
| G/d075t5 | **4** / 0 / 0 | −0.439 | FAIL |
| G/d075t6 | **3** / 0 / 0 | −0.467 | FAIL |
| Nx (N, no gate) | **2** / 0 / 0 | −0.297 | FAIL |
| Nl (N, push 0) | 0 / 0 / 0 | −0.151 | FAIL |
| Nlate (N from tS 3.0, four presses) | 0 / 0 / 0 / 0 | −0.193 | FAIL: +0.980 at 4.0, −0.995 at 5.0 |

- **S1.** N, G/d03t5, G/d03t6, G/d05t5, Nl and Nlate pass the lost-ride line. Every cell fails CLAUDE.md's reserve rule:
  N has 14 of 15 normal rides, 11 crouch72 and 2 Compress down by more than 0.10 (each listed with its anatomy in 12.3).
- **Speed.** Every cell fails; in none is Compress's net below normal's at both times.
- **The press.** N: 5 of 94 normal pumps miss (hips' drop median 0.066 m, 1.32 × D_eff); crouch72 (0.035 m) and Compress
  (0.020 m) miss none.
- **The feet.** N normal: under 0.2 BW in 2 of 99 pumps.
- **The board.** N normal: the nose up +5.2° (median of the pumps' maxima), the sink +1.0 cm.
- **C1–C3** the same in every ride. **A1** 228 rides, 0 differ. **T1** (the machine's game-process count 0 before and
  after, `quiet` passed 05:01:59): off 1.971 ms median (p95 2.222), `legs` no pump 1.954 (2.173), pumping 1.949 (2.164).
- **The stability reports.** quick-off, quick-legs, full-off, full-legs: 0 regressions, 0 improvements; on and off the
  same ride for ride (the coordinator's diff: only the address, the switch list and each file's `done` seconds differ).
- **C4.** Presses − pumps − ignored leaves 10 presses in the gate-on cells (N 2, G/d03t5 1, G/d03t6 1, G/d05t5 1,
  G/d075t5 3, G/d075t6 1, Nl 1; the gate-off R and Nx 0). Every one is on a ride that fell (s1 w8 in 8 cells, its hold
  falls too; G/d075t5 s1 w5 and s3 w7): 9 are a press **kept** under the running pump when the fall came (at 1.68, 2.05
  or 2.55 s, the press at 1.5–2.5 s); 1 (N s1 w8 `pump:crouch`) was **at the gate**, its press on the fall's own frame
  (1.60 s, the wait 0.001 s). §5 counts started, kept or ignored: the 9 kept ones are accounted for; the one at the gate is
  none of the three, so C4 fails strictly by one press. [C] `frontPumpReset` drops a kept or waiting press on a fall
  without counting it as ignored; a probe count, no effect on the ride.

### 12.2 The predictions

| # | Prediction (P) | Result |
| --- | --- | --- |
| Q1 | R loses ≥ 3 of 15 at 0.15 m, ≤ 1 at 0.05 m (0.6) | **failed**: 9 at 0.15 m (held), 9 at 0.05 m (failed) |
| Q2 | N passes S1 in every stance (0.6) | **held** (lost-ride line); the reserve rule fails, 12.1 |
| Q3 | N's feet above 0.2 BW in ≥ 90 % of normal pumps (0.6) | **held**: 97 of 99 |
| Q4 | N passes the press line in ≥ 90 % of pumps (0.65) | **held**: normal 89 of 94, crouch72 97 of 97, Compress 97 of 97 |
| Q5 | N passes the speed line at 4.0 (0.45) | **held**: +0.449 (≥ 0.19), but 12.4 shows it is the pump's phase |
| Q6 | N passes the speed line at 5.0 (0.35) | **failed**: −0.724 |
| Q7 | Compress below normal at 4.0 and 5.0 (0.7) | **failed**: −0.200 against +0.449 at 4.0, +0.104 against −0.724 at 5.0 |
| Q8 | d075 at T 0.5 loses > 1 normal ride (0.65) | **held**: 4 |
| Q9 | Nx loses more than N (0.55) | **held**: 2 against 0 |
| Q10 | The nose goes up, median pump > +1° (0.75) | **held**: +5.2° |
| Q11 | C1–C4, A1 exact; the reports identical (0.9) | **failed** by C4's one press at the gate (12.1); C1–C3, A1 and the reports held |
| Q12 | T1 within 3 % / 5 % (0.75) | **held**: −0.9 % and −1.1 % |

### 12.3 The regressions' anatomy (N, each ride once) [M]

- **Normal, 14 rides.** 11 lows on the margin term, 3 on the knee; all in pumps 4–6 (tS 3.13–5.00), none in a gate wait.
  10 in the push up (τ 0.65–0.89, τ = the pump's clock / T): the feet at 1.26–2.09 BW, the nose +3.0 to +4.9° (s2 w16
  +9.7°). 4 at the next drop's start (τ 0.08–0.20): the feet 0.26–0.47 BW. The feet's low in the pump holding the low is
  0.26–0.46 BW; the hips at the low 0.045–0.19 m under the hold's. Worst, s2 w16: the hold's low 0.52 at 1.37 s, the
  pump's 0.08 at 5.00 s (the knee), pump 6, τ 0.81, the feet 2.09 BW, the nose +9.7°.
- **It builds pump on pump** (normal, medians by pump): the margin at a pump's start, against the hold, −0.23 to −0.28
  from pump 2; its own fall in the pump −0.02 (pump 2) to −0.40 (pump 6) while the hold's is about 0; the nose at the start
  +0.5° (pump 2) to +7.2° (pump 6); the board's own depth change in the pump (its `sy` from the pump's start, not against the hold) +0.8 to +7.8 cm; pump 6's hips drop 0.100 m
  (2 × D_eff). The presses (every 0.6 s = T) run the pumps back to back: they start at 1.18, 1.81, 2.42, 3.05, 3.68,
  4.30 s, the gate waiting about 0.18 s at the first and 0.03–0.08 s after. [I] The nose-up and the margin's loss do
  not decay between pumps, so they accumulate.
- **Crouch72, 11 rides; Compress, 2.** Every low on the knee term, in the push up (τ 0.58–0.86), the feet 1.4–1.8 BW;
  the hold's knee reserve already 0.44–0.53. [C, `balanceLimits`] The knee term does not end a ride (margin, flight and
  posture do).
- **Why normal costs about 2.3 × crouch72.** D_eff 0.050 against 0.028 (room 0.56; Compress 0.017), the hips' drop
  0.067–0.100 against 0.035–0.039 m; normal's lows on the margin, crouch72's on the knee; crouch72's margin at a pump's
  start −0.05 to −0.09 and its own fall at most −0.23, the nose at the start at most +3.3°.
- **The grid.** Crouch72 and Compress lows on the knee in every cell. G/d075t5's 4 and G/d075t6's 3 lost rides come in
  pump 2–3's drop (τ 0.12–0.51), the feet's low 0.08–0.29 BW, the nose −1 to −5°: [I] 3.9o's mode B, the drop's
  acceleration 2π²D/T² 5.9 and 4.1 m/s² against N's 2.7.
- **R against G/d05t5.** R/d05's lost rides: 7 in pump 1–3's drop (τ 0.23–0.40, 1.13–2.18 s), the feet's low
  0.00–0.12 BW, each pump started on legs still rising at 0.31–0.72 m/s (the gate's line 0.2); on the same rides
  G/d05t5's gate waited 0.12–0.22 s before the first pump and 0.03–0.13 s after, and lost none. [I] The gate, not the
  push: borne out, Nx (no gate, push on) lost 2 and Nl (push 0, gate on) none.

### 12.4 The speed, post-hoc (not gated)

N, pairs standing to 5.0 s, 15 per stance [M]:

| Stance | The push's own impulse by 5.0 s (Jt/M) | Mean net vW, 1.0–5.0 s | Distance by 5.0 s: over ground / along the crest / shoreward |
| --- | --- | --- | --- |
| normal | +0.386 m/s (0.110–0.741) | −0.069 | −0.26 / +0.02 / −0.25 m |
| crouch72 | +0.255 | −0.024 | −0.10 m over ground |
| Compress | +0.146 | 0.000 | 0.00 |

- **Not the path [M].** At each pump's start the pump's height on the face and distance from the crest match the hold's
  (medians within 0.001 and 0.03 m).
- **The single times are the pump's phase [M].** Normal: +0.455 at 4.0 s (mid pump 5), −0.724 at 5.0 s (0.1 s after pump 6
  ends); crouch72 flips: −0.52 at 4.0 s (pump 6's start), +0.31 at 5.0 s.
- **Phase-free, the net averaged over each full pump [M].** N normal +0.05, +0.01, +0.06, +0.04, −0.05, −0.28 (pumps 1–6);
  crouch72 0.00 to +0.02 throughout; every normal cell the same shape (G/d05t5 +0.10 … −0.56; G/d075t6 … −0.38, −0.80;
  R/d05, push 0, +0.12 … −0.31). Nl (push 0): +0.04, +0.01, +0.02, −0.03, −0.13, −0.30; its mean net −0.132 against N's
  −0.069, its nose +3.98° in the push up.
- [I] **The push is real but buried.** It gives +0.39 m/s by 5 s, and the mean net goes from −0.132 (Nl) to −0.069 (N).
  The legs' own cost cancels it, and that cost grows with the late pumps' accumulated nose-up and sink. It is not a coast
  after the last pump.

### 12.5 The nose [M], [I]

- **[M]** Across 96 normal pumps the nose-up comes all in the push up: +4.2° from the pump's start, against the hold,
  and 0.0° in the drop. It peaks at τ 0.86, after the feet's peak load at τ 0.69 (the hips bottom at τ 0.62, the sink peaks
  at τ 0.56). The feet's mean load is 0.77 BW over the drop and 1.32 BW over the push up. The feet stand at board z −0.05
  and −0.52 m (their centroid about −0.29 m). Crouch72 shows +2.1°, Compress +1.1°.
- **[I]** It is the legs' extra load at the feet, aft of the board's centre, tipping the tail down. It is not the fins:
  the push goes through the centre of mass [C, `addFrontPump`]. The deck's own response can't be separated, because the
  rows don't log the pressure's centre.
- **To sink rather than tip [I]**, the press's extra load must pass through the board's centre of lift, about the front
  foot's station, not the stance's centroid. §8 showed the trim channel moves the pitch < 0.1°, so it would need a new route
  for the leg force: a new motor, his call.

### 12.6 For his eye

The switch stays off by default. Part 2 waits for the coordinator's review.

- **What his ride shows [M].** N (5 cm, 0.6 s) loses no lasting ride. Standing tall, its lowest balance falls well below
  the hold's. Against the hold the board sinks only about 1 cm per pump (median of the pumps' maxima) and tips nose up
  about 5°; its own depth change inside a pump grows from +0.8 to +7.8 cm by the sixth, a figure not compared with the
  hold. It is not faster: the push is real, and the legs' cost cancels it.
