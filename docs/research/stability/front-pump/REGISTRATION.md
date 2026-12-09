# Round 3.9o registration: the front pump on a button (`?frontPump=on`)

*Surfer-track builder, Claude Opus 5.5, high effort. Written from 19:50 to 20:05 UTC on 2026-12-09, before any game
process of this round, on `claude/front-pump` from the brief's commit `9b9933f3` (`src` is `claude/hip-lead`
`d8013089`'s, `?hipLead` off). The brief is `BRIEF.md` beside this file; the coordinator's dispatch adds the film's
handling (no server, no browser), the step's cost, his way through the stand, the machine's caps and the gate.*

Tags: [M] measured, [C] read in the code, [I] inferred.

## 1. His words and the button

- The brief's §1 quotes him. The move is the front pump, "a fast move up and down on straight line" mapped to a button,
  its push from the stance held, "not related to pumping mechanics". Pumping through turns stays passive physics.
- **The button.** The wave track asked him whether the left-stick click is a good button; he answered **"Yes, L3"**
  (relayed by the coordinator at about 19:45 UTC). So the binding is the brief's: **pad L3 standing** (it still
  duck-dives lying down) **and key F**, both rebindable. X stays as it is: it pops the rider up lying down and lies him
  back down standing (`RideSession.step`, unchanged).

## 2. The build (behind `?frontPump=on`, off by default, pinned off online)

| Part | Where | Value |
| --- | --- | --- |
| Action | `Bindings.ts` | `frontPump`, context `standing`, after `duckDive` in `ACTIONS`; keyboard `KeyF`, pad `[10]` (L3, named L3 on both pad layouts). An older save takes them where free (`sanitizeBindings`'s existing path). |
| Press | `Controls.ts` | A press of F or L3 sets a flag; `rideRequest` sends `frontPump: true` once, standing only, and drops a press made lying down. The field is absent otherwise, so every other request is unchanged. |
| Route | `SurfZoneHost`, `WorkerSurfZone`, `SurfZoneRunner.afterWater` | Kept until a step carries it, once per batch, as the pop-up's press. |
| Switch | `PhysicalMode.frontPumpSwitch` → `SurfZoneConfig.frontPump` → `RideSessionOptions` → `AttachedRiderOptions.frontPump` | Read only as `on`. `main.ts`'s online overrides pin it off. The Controls screen lists its rows only with the switch (`settingsModel`'s `context.frontPump`). |
| One pump | `AttachedRider.frontPumpStep` (`frontPump.ts`) | A press standing (attached, upright, phase `standing`) with the board on the water (wetted area > 0) and no pump running starts one; otherwise it is dropped. 0.25 s down, 0.25 s up. |
| The legs | `prepareLeg` | Through the down half the legs' target is `FRONT_PUMP_DROP` = 0.15 m × the share deeper than whatever the stance and the balance ask, never past 0.45 m (the tuck's depth); the drop counts as compressing (the legs may drop as fast as the load allows, as Compress's). Through the up half the target returns, and the legs rise under their own laws (in Compress, `projectionCatch`'s pace). The physical legs, so the drawn knees follow. |
| The push | `BoardBody` after `rider.prepare` → `AttachedRider.addFrontPump` | Over the up half, with the board on the water, a force on the board's centre of mass along its horizontal heading: (board + rider mass) × 0.3 m/s × share × fade / 0.25 s, added to the solve's right-hand side, so the coupled solve shares it with the rider through the feet. Never a set speed. |
| Share | `frontPumpShare` | By the input held at the press: normal 1, Crouch 0.65, Compress 0.35, Snap 0; a trigger part way, part of the step from 1; Snap scales by (1 − snap). |
| Fade | `frontPumpFade` | Speed through the water under the board (`planingStep`'s): 1 below 6 m/s, 0 from 10 m/s, linear between; read each substep. |
| Drawn | `renderPoint` | The hands swing, drawn only: each pump one hand forward by up to 0.25 m and up 0.12 m, the other back by half, on sin(π t / 0.5 s); the arms take turns pump by pump. No HUD label. |
| Probe | `frontPumpProbe` | `n`, `pr`, `ig`, `on`, `ck`, `sh`, `st`, `dp`, `fd`, `f`, `J`, `Jt`, `dv`, `M`, written only with the switch. |
| Knobs | `wobbleKnobs.ts` | `frontPumpPush` (the push's scale) and `frontPumpDrop` (the drop, m): probe-only, identity by default, read by no address, to take the speed apart (§3). |

**A conflict to put to him [C]:** his address has `deepen=on`, so the crouch key held fully asks the tuck, 0.45 m, deeper
than Compress's 0.3 m (`manualCrouchShare`). The brief's table names stances, so Crouch gets 65 % and Compress 35 %, as
written. His words fix only that Compress gives less than the normal stance; the rest of the table, and the idea that a
deeper stance has less room to drop, are the brief's, provisional. Crouch at the tuck has no room: its legs' drop is
capped at 0 (none left below 0.45 m) while its push stays 65 %, so it is reported on its own as **a push with no dip**.
*(Corrected 2026-12-09, at the coordinator's review: an earlier line here said a trigger at 0.6 asks the pumping crouch,
0.195 m; with `deepen=on` 0.6 asks 0.117 m.)* The crouch input that holds the pumping crouch's 0.195 m with `deepen=on`
is 0.7195 by `manualCrouchShare` (0.65 × x plus 0.85 × the tuck's smoothstep above 0.6); the bench drives 0.72, which asks
0.1955 m [C], and the probe's `hd` (`heldDepth`) reports what it holds [M, at the run]. Its push share is
1 − 0.72 × 0.35 = 0.748. The choice between the tuck and this crouch goes to him at review; the build is unchanged.

**Unchanged:** pumping through turns, X's two jobs, the turn, the balance and its fall test, defaults, the baseline and
online.

## 3. The benches (Canyon, Big, `vb`, his address; seeds 1–3, then 4–5 behind the gate in §4)

His address is the queue's: `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on` +
`&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb`.

**The drives** (`pump-probe.ts`): his way through the stand, as the surfer track's benches ride it: Compress 1 from
0.2 s after the stand, the trim at +1 from the stand released once the speed through the water reaches 4.4 m/s. From
0.6 s the stance under test is held to 5 s on a straight line (the stick centred): normal (nothing held), Crouch
at the tuck (crouch 1, 0.45 m with `deepen=on`: a push with no dip), Crouch with room (`crouch72`: crouch 0.72, 0.195 m,
share 0.748) or Compress (Compress 1). `pump:<stance>` presses the front pump on the first frame at or after 1.0, 1.5, …,
3.5 s (every 0.5 s for 3 s from 1.0 s, six presses; the sixth pump ends at 4.0 s). `hold:<stance>` never presses. Each
pair rides the same wave in one process, so the two are the same ride until the first press (C3).

| Bench | Variants | Drives | What it gives |
| --- | --- | --- | --- |
| P | `off` (no switch), `on` (`&frontPump=on`) | `pump:` and `hold:` × 3 stances, twin | the speed, falls and reserve (on); C1, C2 |
| L | `legs` (on, `KNOBS=frontPumpPush=0`) | `pump:` × 3 | the legs' cost to the hull alone |
| D | `push` (on, `KNOBS=frontPumpDrop=0`) | `pump:` × 3 | the push alone, no drop |
| b1 | `off`, `on` | 3.9j's b1 turn drives (`<stance>:left/right/straight`) | A1, the turn with the switch on and no presses |
| tm | `t/off`, `t/on`, `PROBE=off`, `TIMING=on`, seed 1, alone | `pump:` and `hold:` × 3 | T1, the step's cost |

The jobs are `jobs.txt`; the stability reports close it (§6).

## 4. The lines (read by `tools/pump.py`, written before any row)

All paired on the same seed and wave; vW is the speed through the water (the f row's), at the frame nearest the time.

- **C1** (identity): every f row and summary of `hold:X` switch off equals switch on's, less the read-out. Must hold.
- **C2** (identity): switch off, `pump:X` equals `hold:X`: a press does nothing. Must hold.
- **C3**: switch on, `pump:X` equals `hold:X` before tS 1.0. Must hold.
- **A1** (agility): b1 switch on with no presses equals switch off, every ride, so the turn is unchanged. Must hold.
- **V1** (speed): in the normal stance, the net (pump − hold) at tS 4.0 is above 0 on the median with at least two thirds
  of the pairs above 0. Reported for every stance, with tS 1, 2, 3, 4.5 and 5.
- **V2** (the brief's order; his words fix only normal above Compress): the median net at tS 4.0 is normal ≥ Crouch ≥
  Compress, for Crouch with room (`crouch72`) and, apart, Crouch at the tuck (a push with no dip). Reported, not gated.
- **Push and fade:** the applied push (`Jt / M` at tS 4.0, and per pump), the fade on the force frames, vW at each press
  (the Canyon's speeds), and the presses at full fade and at none.
- **Legs and push apart:** L − hold (the legs' cost) and D − hold (the push alone), at the same times.
- **S1** (stability): per stance, the rides lost (lasted 5 s in `hold:`, fall in `pump:`) are at most 10 % of the pairs,
  and the median change of the lowest reserve (tS 1.0–5.0) is at least −0.05. Every regression by CLAUDE.md's rule (a
  lost ride; a balance fall 0.25 s or more sooner; the lowest reserve down by more than 0.10) is listed, each ride once.
- **T1** (cost): `RideSession.step`'s wall time per standing frame, median and p95, switch off, on with no presses, on
  during a pump and between pumps. Read against the 60 fps budget (16.7 ms a frame for everything).
- **The gate for seeds 4–5:** V1 and S1 hold in the normal stance on seeds 1–3; then P and L on seeds 4–5.

A fall here: the ride separates within 5 s of its stand (the summary's `fellAfterStand` ≤ 5.0, so a fall on the hold's
last frame counts, as the stability report's labels count it); a balance fall: the separation's cause `balance`.

## 5. Tools, and what changed in the copies

- `pump-probe.ts`: 3.9l's `hip-probe.ts` with four changes, listed in its first lines: `frontPump` in `RIDER_KEYS`; the
  `pump:` and `hold:` drives; the `fp` read-out in the f row (only with the switch); `ms` with `TIMING=on`. Nothing
  else changed.
- `pump-ride.ts`: 3.9l's `turn-ride.ts` on that probe (W1b's tap loaded first, unchanged).
- `tools/queue.py`: 3.9l's queue with the environment's name (`R39O`), the default bundle (`bin/pump-ride.mjs`) and the
  default drives. Not used: 3.9l's `label.sh` (the lines read the summaries' own cause, §4).
- `tools/pump.py`: new, the lines.
- Built with `./node_modules/.bin/rolldown docs/research/stability/front-pump/pump-ride.ts -o <scratch>/bin/pump-ride.mjs
  --format esm --platform node`; run as `R39O=<scratch> WT=<worktree> python3 -I tools/queue.py jobs.txt 4 8`: at most 4
  of this round's processes, none started at 8 or more on the machine.

## 6. Tests and stability

- **Unit tests** (`src/physics/frontPump.test.ts`, `src/game/frontPumpControls.test.ts`): the switch and its online pin;
  the share, fade, force, drop and swing; **switch off, and switch on with no presses, every stance and drive of
  `hipLead.test.ts`'s flat-water bench rides as today frame for frame** (its digests, recorded at `525646bb`), and off a
  press does nothing; on, the push per stance (0.3 m/s × the share below 6 m/s) over the up half, the 0.5 s cadence and
  a press during a pump ignored (at 10 m/s), the fade from 8 m/s (the push 0.3 m/s × the fade read over the up half)
  and none from 14 m/s (the board still over 10 m/s through the water), nothing lying down or in the air, X still lies
  down and pops up; the binding's context, its labels on both layouts, no clash with another default binding on either device, an
  older save, the Controls rows only with the switch, and the press once per press, standing only.
- **`npm run report:stability`**, quick and full, switch off (default `--extra`) and on (`&frontPump=on` added). Off
  must be identical: against the baseline (0 regressions, 0 improvements) and, ride for ride, against the switch-on run
  (no presses in the report's drives). Every regression is listed and explained.

## 7. Predictions (before any row), with my probabilities

| # | Prediction | P |
| --- | --- | --- |
| B1 | C1, C2, C3 and A1 hold exactly. | 0.93 |
| B2 | The unit tests' frame-for-frame checks (off; on with no presses) pass on the first run. | 0.85 |
| B3 | vW at the presses is mostly 6–10 m/s on the Canyon after his way: the median fade on the force frames is 0.2–0.7 in the normal stance. | 0.65 |
| B4 | The applied push over six pumps (`Jt / M` at tS 4.0) is 0.3–1.0 m/s in the normal stance. | 0.6 |
| B5 | The legs alone cost 0.05–0.5 m/s by tS 4.0 in the normal stance, and less in Compress. | 0.6 |
| B6 | V1 holds: the normal stance's net at tS 4.0 is +0.2 to +0.8 m/s. | 0.6 |
| B7 | Compress's net at tS 4.0 is under +0.2 m/s. | 0.7 |
| B8 | V2's order holds (normal ≥ Crouch ≥ Compress). | 0.5 (Crouch at the tuck pays no legs' cost) |
| B9 | The net at tS 5.0 is smaller than at tS 4.0 but still above 0 in the normal stance. | 0.6 |
| B10 | S1 holds in every stance: lost rides ≤ 10 %, median lowest reserve change ≥ −0.05. | 0.55 |
| B11 | T1: switch on with no presses costs the same as off within 3 % on the median; during a pump within 5 %. | 0.75 |
| B12 | The stability reports: off 0 regressions and 0 improvements; on identical to off. | 0.85 |

## 8. The film (no server, no browser in this round)

For the coordinator to put to Vicente: his address on 5193 with `&frontPump=on`, the Canyon, ridden in the three
stances. The film's steps are in the hand-back (`src/dev/rideRecorder.ts` gained `&fpump=normal|crouch|compress`,
dev only, which drives the bench's ride through the game's own controls path).

## 9. Amended at the coordinator's review of `151d20b1` (before any row)

- **Crouch with room** (`pump:crouch72` / `hold:crouch72`, crouch input 0.72): on P, off and on, seeds 1–3 and 4–5
  behind the gate; on L, D and Pl as well. Reported with its input, its held depth (`hd`) and its share (0.748).
- **The late window `Pl`:** the switch on only, `FP_AT=3`, `FP_N=4` (presses at 3.0, 3.5, 4.0, 4.5 s, the last pump
  ends at 5.0 s), seeds 1–3, the P drives. Reported: the net at tS 5.0 and the fade at each press. Not gated.
- **C4:** every pump ride still standing at its last press made 6 presses (4 on Pl) and started as many pumps, `ig` 0.
  Any ignored press is listed with its time. Presses land on the frame nearest each time (the first at or after it, less
  half a frame), so a 0.5 s cadence never meets a running pump through rounding.
- **Per unit of share (hand-back):** the push alone (D − hold) and the legs' cost alone (L − hold), each over the share
  applied, per stance, at tS 4.0 (tS 5.0 on Pl), with the normal stance's `heldDepth`, so a second share law (the push
  by the room left to dip) can be estimated without a new bench. Nothing in the code for it.
- **The route:** `WorkerSurfZone.test.ts` gains the press's way to the ride: the worker host keeps a press until an
  advance carries it, once; the local host keeps it across an advance of no steps; a batch gives it to
  `RideSession.step` on its first step only, as the pop-up.
- **At the first test run (after the hold):** three test expectations were corrected and one runner bug fixed; none changes the push, the legs, the benches or the lines. The flat-water bench slows
  the board (8 m/s at the start, about 6 at the push, 11 m/s under 10 by the push; at 5 m/s the rider falls near 2.1 s,
  presses or not), so the cadence test rides at 10 m/s and the fade test reads the fade the probe applied, and its
  no-push half starts at 14 m/s. And the runner gave a batch's later steps `frontPump: false` with or without a press,
  so a batched request no longer matched two single ones (the worker core's equivalence test): it now adds the field
  only when the batch carries a press (the bug).
- **The order** (`jobs.txt`): the quick report with the switch off first, alone; then T1 alone, the machine's game
  processes counted before and after; then the benches; then quick on, full off and full on, each alone.


## 10. Post-bench tuning on his "Fix the dip first" (2026-12-09, after the seeds 1–3 benches)

- **The bench that chose it** (`<scratch>/39o-fix`, his address, Big, `vb`, seeds 1–3, his way through the stand, the
  P drives with the switch on and presses from tS 1.0, the probe knob `frontPumpDrop` at 0.05 and 0.08; read with
  `tools/pump.py`'s lines beside P (0.15) and D (0)) [M]. The line, the coordinator's: the larger drop that loses at most
  1 of the 15 rides that lasted their hold in the normal stance, and at most 1 in crouch72.
- **Normal stance, lost of 15 / lowest reserve, median / net at tS 4.0 / at 5.0:**

  | Drop | Lost of 15 | Lowest reserve, median | Net at tS 4.0 | Net at tS 5.0 |
  |---|---|---|---|---|
  | 0.15 (P) | 8 | −0.424 | +0.312 (7 read) | −0.827 |
  | 0.08 | 8 | −0.407 | +0.115 (8 read) | −0.284 |
  | 0.05 | 2 (s2 w5 at 1.20 s, s3 w10 at 1.73 s, balance) | −0.212 | +0.402 | −0.390 |
  | 0 (D) | 0 | 0.000 | +0.189 | +0.213 |

  crouch72 lost 0 at 0.05 and 0.08 (3 at 0.15). Neither 0.05 nor 0.08 meets the line; the push alone (D) loses 0 in every
  stance.
- **Set:** `FRONT_PUMP_DROP = 0` (`frontPump.ts`), pending his ride. The pump is the push alone: the build equals the D
  rows by construction (the drop's only reader is `frontPumpStep`, which reads the knob first), so no rerun. The legs hold
  the stance, so no knees drop with it; the arms' drawn swing stays. `frontPumpDip` and its path stay, so the probe knob
  still asks a drop. A smoother dip, or a drawn-only down-up, is a later round.
- **Tests changed with it:** the dip function's checks pass a drop of 0.15; the legs' test asks the knob at 0.15 and
  checks the shipped pump asks none; X's lie-down test rides from 8 m/s (from 5 m/s on flat water the lie-down ends
  fallen with or without a press, so it passed at 0.15 by chance). The help text no longer says the pump bounces.
