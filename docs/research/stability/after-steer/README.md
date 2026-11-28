# 3.6p: the falls after the steer

*Surfer-track builder, Claude Opus 5.5, high effort, 2026-11-28. Branch `claude/after-steer`, from `51b65848` (the brief,
`BRIEF.md` in this folder, on `claude/lean-speed` `7c1f4198`). Run under Vicente's standing word (handoff rule 8) and his
"plan paralell options to this and test them all" (about 19:50 UTC).*

## 1. Part 1: the diagnosis, from saved rows only (switch off; no game run before this section was committed)

**What was read.** 3.6j's switch-off probe rows (`<scratch>/36j/scr/off`, the brief's `review36j/m/off/big` links to the
same three files, and its `tw/`), whose 252 Big rides 3.6j checked identical to 3.6h's off probe and whose 8 test-wave
rides are identical to `baseline-full.json`; 3.6j's extra drives (`<scratch>/36j/ext/off`, the held turn `:long`);
3.6i's README §1–§4 and `side.py`; 3.6j's README; the consult log's 2026-11-27 Codex entries; the old rider's
`rail-change-study.md` (2026-09; read for prior attempts). His address `&cueLater=on&plantFloor=6`, Canyon Big
(Hs 2.4 m, Tp 14 s) seeds 1–3 and the test wave. The steer is ±1 from tS 1.0 for 1.0 s (2.0 s for `:long`); **E** is the
steer's end (tS 2.0, 3.0 for `:long`); "after the steer" is a balance fall (the report's cause rule) at tS ≥ E.
Reader: `after.py` (this folder, `tools/rows.py`), output `results/part1.md` (all the tables below in full).

**Frames and signs.** Every across quantity is multiplied by the steer (+1 left), so + is toward the inside of the turn
just made. Angles the rider's, deg: bank the body's lean from the world's vertical about the heading; roll the board's;
rail the board's roll from the water's surface under it; tR = roll − bank; the face's tilt = roll − rail. Yaw the board's
rate about the world's up, deg/s; course the ground track's change since tS 1.0, world x–z, deg; vW the board's speed
through the water, m/s; pfX / pfZ the pair's felt specific force on the deck's axes (across, along), m/s²; cA the capture
point across (board x, m), cSA the body's sideways speed relative to the feet (m/s), headroom = half-width + reach − |cA|
(m); lL the leg's load (N); aRest the ankle's delivered rest (rad; − = the feet rolling the board further onto the
turn's rail than the body, the counter-steer that stands a body up); uT / twAct the twist sent and delivered (N·m).
The side: 3.6i's rule (`side.py --convention geometric`; on these rows not flipped): cA × steer > 0 on the classing
frame (the first beyond-recovery frame of the final escape, else the last capture row) is "into" the turn.

### 1.1 How many, where and when (`results/part1.md` §1.1)

Rides that stood and caught (a missed catch, the report's `wave` cause, left out as the report does).

| set (Big seeds 1–3; bench + the test wave) | rides | balance falls | during the steer | **after the steer** | after: dt from E (s) |
| --- | --- | --- | --- | --- | --- |
| bench, Compress | 28 | 23 | 14 | **9** | 0.55, 0.65, 0.65, 1.10, 1.65, 1.77, 2.28, 2.65, 2.77 |
| bench, Crouch | 28 | 24 | 15 | **9** | 0.02, 0.13, 0.15, 0.22, 0.28, 0.53, 1.30, 2.68, 2.87 |
| **bench (the 80 less 24 missed catches)** | 56 | 47 | 29 | **18** | |
| hisway:left\|right | 24 | 19 | 12 | **7** | 0.55, 0.65, 0.65, 1.77, 2.28, 2.65, 2.77 |
| release0:left\|right | 24 | 22 | 15 | **7** | 0.88, 1.45, 1.57, 1.95, 2.18, 2.22, 2.72 |
| **pooled (the line's three places)** | | | | **32** | 12 under 0.75 s, 20 later |
| held turn `:long`, Compress / Crouch / tall | 12 / 12 / 12 | 11 / 11 / 9 | 10 / 10 / 5 | 1 / 1 / 4 (E = 3.0) | 0.27; 0.60; 0.22, 0.67, 0.97, 1.53 |
| controls: tall turns `none:left\|right` | 24 | 15 | 1 | 14 | 0.17–2.32 |
| controls: Snap `snap:left\|right` | 24 | 22 | 5 | 17 | 0.00–1.68 (14 within 0.4 s) |
| controls: straight twins `compress\|crouch:straight` | 24 | 2 | – | (2, both at tS 4.65–4.70, s1:w6) | |

- **On Big his way is the Compress turn**: `hisway:left|right` is identical to `compress:left|right` in every frame field
  on 24 of 24 rides, so the pooled line counts the Compress turns twice (the brief's three places as set).
- **The straight twins last**: 22 of 24 deep straight rides last 5 s. The two that fall are both on `big:s1:w6`, at
  tS 4.65 and 4.70, where every stance falls at 4.65–4.87 s whatever it steered: that wave runs out under the rider
  (the straight ride's vW falls from 10.4 to 3.0 m/s by tS 4.5 and it rolls over at low speed).
- The held turn falls **during** its 2 s steer (25 of 36), not after it: holding the lean longer is worse, not better.

### 1.2 Codex's sequence, per fall (`results/part1.md` §1.2, §1.6)

For each of the 32 pooled falls (and the held turn's 6), compared successively: (1) the outgoing speed and course at E;
(2) the wave position (the face's tilt under the board, the along-deck felt force, the straight twin's fate on the same
wave); (3) renewed lateral acceleration and turning after the lean asked is back; (4) the loaded capture (least headroom,
its time, the leg load). Added: the lean asked's return, the reference bank's, the rail's least value after E, the body
against the board, the side. The per-fall rows are in `results/part1.md` §1.2 and §1.6. The falls sort into four kinds:

| kind (rule in `after.py`) | bench | hisway | release0 | held | what the frames show |
| --- | --- | --- | --- | --- | --- |
| **the wave's**: the straight twin falls within 0.25 s | 3 | 2 | 0 | 0 | all on `big:s1:w6` at tS 4.65–4.87: that wave leaves every rider; outside the balance |
| **escape began in the steer** (`escapeAt` < E) | 2 | 0 | 0 | 0 | the during-steer fall (3.6i §1) finishing after E |
| **early** (dt < 0.75 s) | 7 | 3 | 0 | 4 | the swing carried past the release (below) |
| **carried on** (dt ≥ 0.75 s; stalled = under 4 m/s on the classing frame, else "late, other") | 5 + 1 | 2 | 4 + 3 | 1 + 1 | the run-on and stall (below) |

**The carried-on falls** (pooled 15 of 32; the bench's 6, his way's 2, the release's 7). Medians, pooled three places,
dt ≥ 0.75 s (20 falls including the wave's 5), against the bench rides that last 5 s (9):
1. **The outgoing speed and course at E are not what differs.** vW 10.4 against 9.5 m/s, course +13° against +10°
   (bench fallers +6.2°); on the five mirror pairs (§1.3) speed and course at E agree within 0.4 m/s and 5°.
2. **The wave position is the same at E and becomes the climb only after the run-on.** The face's tilt at E is within
   1° of level on both; by the classing frame the board is on a face tilted −13° under it (toward the turn's outside),
   decelerating along the deck (pfZ −2 to −3 m/s² on the named fall's last 0.3 s). The straight twin lasts on
   `s1:w11`, `s2:w6` and `s2:w15`, and the mirror ride lasts on the same wave.
3. **Renewed turning comes from the balance's catch, not the water.** In E..E+0.6 s the body's bank runs **ahead of the
   falling reference** by +24° (bench, dt ≥ 0.75 s) to +37° (release0), against +7° on the rides that last; the body
   leans further in after the stick is centred (peak +44° bench, +49° release0, at E+0.3–0.4 s, against +26°); the feet
   counter-steer (aRest least −0.11 to −0.18 rad against −0.06); the board's roll rises +19 to +23° (against 0) and it yaws
   at 126–155 deg/s (against 30); the course runs on to +35 to +46° by E+0.5 s (against +14°) and the speed is 5.4–7.0
   m/s by E+1.0 s (against 7.4).
4. **The loaded capture comes last.** The headroom first drops under 0.10 m 0.7–2.7 s after E, with the feet loaded
   (lL 600–930 N, about 0.85–1.3 body weights), as board and body roll over together into the turn at low speed (on the
   classing frame bank +53.5°, roll +54.3°, tR ≈ +3°, vW 2.1 m/s; on the Big rides the ankle at its limit on 2–22 % of
   the frames after E, on the test wave's 24–67 %).
   Side: into the turn on 19 of 20 late falls (§1.4).

**The early falls** (pooled 10 of 32, plus the 2 that began in the steer). Medians: at E the body is at +37° and moving
in (cSA +0.14 m/s); in the next 0.5 s the board's yaw swings over a 166 deg/s range and its roll falls to 7.9° (rail
least 4.7°) while the body is still at +23° with 9.6° of lean asked left (tR −18.7°): the board rolls flat under a body
still leant and the body goes over the inside rail (bench 6 of 9 into, 3 outward: `big:s3:w6`'s swing throwing it the
other way; the ankle at its limit on 0.3–0.9 of those frames on `s3:w6`). This is 3.6i's during-steer mechanism (the
2.5 Hz swing) continuing past the release.

### 1.3 The mirror pairs and the named pair (`results/part1.md` §1.8)

Five bench Big falls after the steer have a mirror (same seed, wave and stance, the other steer) that lasts 5 s, so the
wave, the stand and the stand speed are shared:

| fall (dt) → mirror | at E: vW; course; bank; cSA; yaw range E−0.5..E | body ahead of the reference, E..E+0.6 | body's peak bank | yaw max | aRest least | course E+0.5 | vW E+1.0 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `big:s1:w11:compress:left` (1.77) | 9.8; +12; 33.8; +0.23; 149 | +36.0 | 50.6 | 155 | −0.160 | +48 | 5.1 |
| → `…compress:right` (lasts) | 10.0; +14; 30.7; −0.12; 114 | +8.6 | 30.7 | 33 | −0.005 | +24 | 7.4 |
| `big:s1:w11:crouch:right` (2.68) | 9.5; +7; 28.1; +0.50; 106 | +16.4 | 43.8 | 126 | −0.084 | +33 | 7.4 |
| → `…crouch:left` (lasts) | 9.5; +8; 26.5; +0.29; 80 | +20.1 | 37.9 | 98 | −0.083 | +23 | 7.8 |
| `big:s2:w15:compress:left` (0.55) | 10.0; +5; 27.5; +0.31; 196 | +34.2 | 41.2 | 102 | −0.216 | +10 | – |
| → `…compress:right` (lasts) | 9.8; +10; 26.2; −0.27; 165 | +6.4 | 26.2 | 30 | −0.097 | +10 | 9.9 |
| `big:s2:w6:compress:left` (2.28) | 10.5; +10; 31.9; +0.33; 111 | +32.1 | 51.4 | 157 | −0.109 | +45 | 7.1 |
| → `…compress:right` (lasts) | 10.5; +11; 29.9; +0.07; 98 | +13.1 | 30.8 | 37 | −0.005 | +22 | 8.4 |
| `big:s2:w6:crouch:left` (0.15) | 10.1; +5; 37.8; +1.01; 166 | +16.7 | 57.1 | 111 | −0.103 | – | – |
| → `…crouch:right` (lasts) | 10.5; +12; 33.2; −0.09; 99 | +18.1 | 44.1 | 118 | −0.046 | +30 | 8.7 |

In four of five the fall's body is already moving in at E (cSA +0.23 to +1.01 m/s against −0.27 to +0.29) on a larger
swing (yaw range 106–196 against 80–165 deg/s). The Crouch pair on `s1:w11` shows the run-on is not certain death: its
survivor also runs ahead by 20° and turns to +23°.

**The named pair** (rule: of the five, the fall whose dt is nearest their median, 1.77 s): the fall
`big:s1:w11:compress:left` (balance, tS 3.77) and the survivor `big:s1:w11:compress:right` (lasts 5 s), both standing
at 5.85 m/s on the same wave. Step by step (`results/part1.md` §1.8, every 0.05 s):
- **At E (tS 2.00)** both at vW 9.8 / 10.0 m/s, course +12° / +14°, bank 33.8° / 30.7°, rail 24° / 22°. The fall's
  yaw has just swung down from +101 deg/s (tS 1.80) to −8 deg/s; the survivor's is at +30. The fall's body is moving in
  (cSA +0.23 m/s); the survivor's out (−0.12).
- **tS 2.05–2.20, the lean asked coming back at 1.4 rad/s (44.7 → 32.6°).** The fall's body goes on in: bank 35.7 →
  44.9°, cSA +0.41 → +0.60 m/s. The ankle's command turns to the counter-steer (uA +0.08 → −0.13 rad, delivered rest
  +0.12 → −0.10 rad) and the twist to the inside (uT −10 → +33 N·m, delivered +14 to +31). The board rolls 23.4 → 40.5°.
  The survivor's body follows the reference down (bank 30.7 → 27.3°), its ankle rest +0.13 → +0.04, its twist −26 → −6.
- **tS 2.25–2.45, the catch.** The fall's board yaws +87 → +149 deg/s with the rail at 45–48°, and the body peaks at
  50.5° (tS 2.35, the reference at 21.8°: 29° ahead) then comes back as cSA turns outward (−0.24 → −0.50 m/s). The
  course runs from +23° to +42°. The survivor's yaw stays 13–25 deg/s, its course stops at +28°.
- **tS 2.50–2.95, the body up and the board up the face.** The fall's body comes back to 11.4° by tS 2.90, but the board
  has turned +56–64° and slowed to 5.0 m/s. The survivor is at 2.7°, +27°, 7.6 m/s.
- **tS 3.00–3.75, the stall.** The fall's board climbs (pfZ −0.2 → −2.7 m/s²), slows 5.1 → 2.5 m/s, the face's tilt under
  it grows −2.4 → −12.4°, and board and body roll over together into the turn (bank 13.0 → 53.9°, roll 8.0 → 53.8°),
  the ankle command within ±0.14 rad, the twist rising to +100 N·m (its limit) on the last two frames. The capture point
  runs over the inside rail with the feet loaded (lL 1000 → 930 N), headroom 0.02 m at tS 3.75. The survivor shows the
  same slow roll-over beginning only at tS 4.6–4.9, once it too is under 4 m/s.

### 1.4 The cause, and what rules out the others

**The cause (within the balance).** As the stick centres, the lean asked comes back at `LEAN_IN_RATE` (1.4 rad/s, 80°/s),
from 50° to nothing in 0.63 s, and the reference bank with it. On the falling rides the body is still travelling in at E,
carried by the swing. So within 0.3 s it is 20–35° **ahead of the falling reference**. The balance does what a body
ahead of its aim needs: the feet roll the board onto its rail under the body (the counter-steer that stands a rider up,
as a bicycle steers into its lean). That catch turns the board hard (126–155 deg/s) just when no turn is asked. Then one
of two things happens:
- **The board runs on up the face** (course +35 to +48° by E+0.5 s against +14 to +24°). It climbs, loses its speed and
  rolls over with the rider at 2–5 m/s, 0.75–2.9 s later. These are 15 of the 32 pooled falls.
- **The board rolls flat first**, if the swing's next half-swing comes before the catch, and the body goes over the
  inside rail within 0.75 s. These are 10 of the 32, plus 2 that began in the steer.

The old rider's rail-change study (2026-09) found the same mechanism in its rail changes and top turns: "a bank reference
far ahead of the body drives the saturated ankle into a counter-steer that digs the rail". It found a reference held near
the body ("within 10° of the body", or a slower reference) kept those turns on. That was a different balance, and nothing
from it shipped for the new rider.

**What rules out the others** (on the carried-on falls; the early ones are the during-steer swing):
- **The outgoing speed and course:** equal at E on every mirror pair (within 0.4 m/s and 5°). They diverge only after E.
- **The wave:** the straight twin lasts on every wave with a carried-on fall except `s1:w6`. The mirror lasts on the same
  wave. The climb and the face's tilt come after the run-on, not before it. On `s1:w6` (5 of the 32), the wave is the
  cause, and nothing in the balance can be expected to change them.
- **The whitewater:** froth is nil on every classing frame (the report's cause rule already excludes it).
- **A bound:** on the Big carried-on falls the ankle sits at its limit on 2–22 % of frames after E, and the twist
  reaches its 100 N·m only in the last 0.1–0.2 s. Neither binds before the catch. (The test wave's paddle-ins sit at their
  limits more, 24–67 % and 0–41 %, all after the catch.)
- **A new external lateral push:** the renewed yaw follows the feet's counter-steer (aRest −0.10 rad, roll +17°) and the
  body's inward speed, 0.05–0.15 s after them.

**What Part 1 cannot settle.**
- The swing's phase at E is the trigger (3.6i's mechanism), and this round's lever does not reach it.
- The final roll-over at 2–5 m/s is the balance's slow-board regime. 3.6a found no valid slow-board plant, so the lock
  stays 5–8 m/s. That is outside this round's levers.
- The rows carry no direct wave-position field (height on the face, distance ahead of the crest). The face's tilt and the
  along-deck force stand in for it. I do not rerun a probe for it, because the mirror pairs already hold the wave fixed.

## 2. Pre-registration (written and committed before any game run of this round)

**What had been read.** Part 1 (§1, committed `ccfa6c29` at 20:16 UTC) and its rows; nothing of either arm. No game
process of this round has run. The only runs before this commit are `npx tsc -b` (clean) and the readers on the saved
switch-off rows (`screen.py` on 3.6j's off against itself: 260 of 260 rides identical, 0 regressions against
`baseline-full.json`, the counts of §1.1).

### 2.1 The candidates (`?afterSteer=<arm>`; `src` frozen from this commit unless a dated amendment fixes a bug)

The cause (§1.4): the lean asked returns at `LEAN_IN_RATE` (1.4 rad/s) while the body is still travelling in. The body
ends 20–35° ahead of the reference, and the balance's catch (the counter-steer) runs the board on up the face. Both arms
change only **the shape over time of the lean asked's return**, the balance's own reference. Neither changes a weight,
a gain, the filter, the predictor, a clamp, a bound, a motor, the lean-in or the size of the stick's ask.

- **Where they act.** In `AttachedRider.prepareBank`'s predictive branch (`afterSteerLean`), on a substep on which all of
  these hold:
  - the stick is centred (|steer| ≤ STEER_DEADBAND, 0.05);
  - Snap is not held;
  - the lean asked is not 0;
  - the shipped easing's next value is smaller in size and on the same side.

  So nothing changes during a steer (the lean-in and any cap-driven fall while steering are the shipped ones), a reversal
  is untouched, and a straight ride never asks a lean.
- **`body`, the aim waits for the body.** The lean asked is let fall no further than AFTER_STEER_LEAD = 10° below the
  balance's own predicted bank on its side: `predicted[2]`, the bank the predictor expects now. It never rises.
  - **Sign:** while the body leads the falling reference by more than 10°, the lean asked holds at body − 10°. The body's
    lead over the reference is capped at 10° (off: 20–35° on the carried-on falls). The feet's counter-steer is driven by
    a 10° error at most.
  - **The 10°** is the old rider's rail-change study's value, which kept its top turns and rail changes on. It is
    registered here and not tuned.
- **`pace`, half the pace back.** On the same substeps the lean asked returns at 0.5 × `leanPace` (0.7 rad/s; 50° in
  1.25 s against 0.63 s). The lean-in is unchanged.
  - **Sign:** the reference falls half as fast, so the body's lead builds half as fast.
  - It differs from `body` in being open-loop: it slows every return, the survivors' too.
- **The probe field** (`after-probe.ts`, 3.6j's `first-probe.ts` plus this switch in `RIDER_KEYS` and one read-only field):
  `asOn`, 1 on a frame on which the arm changed the lean asked.
- **The switch**: `PhysicalMode.ts` `afterSteerSwitch` → `SurfZoneConfig.afterSteer` → `SurfZoneRunner` →
  `RideSessionOptions.afterSteer` → `AttachedRiderOptions.afterSteer`, through `devParam`. It is pinned off online
  (`main.ts`'s overrides: `afterSteer: undefined`), off by default, and acts on the new rider only.
  `scripts/stability-ride.ts`'s `RIDER_KEYS` carries it. With it unset, `prepareBank` runs the shipped expression
  (`this.leanAsked += …`, unchanged), so the switch-off build rides as the shipped one; §2.6 checks it.

### 2.2 The readers (committed with this section, before any arm's ride)

- `screen.py` reads lines 2 and 3, the screening's regression count (the benchmark's rule against `baseline-full.json` over
  the rides the screen carries), the tall and Snap counts beside, whether each ride's frames before tS 2.0 are
  identical to off's, and the frames the arm acted on.
- `after.py`'s kinds (§1.2) are re-read per arm by `after.py --dir` (added below, the same rules).
- 3.6j's `line4.py` reads line 4, unchanged, against this round's off.
- The report's own `measure` (`measure.sh` = 3.6j's) labels every ride.

### 2.3 The pass lines (switch off is the control: 3.6j's off rows, which §2.6 checks this build reproduces)

1. **At most 1 regression** by the standing rule, in the full report at his address with the switch, each explained;
   `big:s2:w16:crouch:left` named as on the edge if it appears (the null floor).
2. **Balance falls after the steer (tS ≥ 2.0) at least a third fewer, pooled:** the bench's 80, `hisway:left|right` and
   `release0:left|right` on Big. Off: 18 + 7 + 7 = 32, so the line is ≤ 21, with none of the three above off's
   (18, 7, 7).
3. **Falls during the steer no worse** in each of the three (off 29, 12, 15), and `compress|crouch:straight` at most 2
   of 36 (off 2).
4. **3.6j's no-slower and no-nudge lines** (`line4.py`, per stance, tall, Compress and Crouch): the paired heading change
   from tS 1.0 to 2.5 ≥ 0, and the largest change in 1.0–3.0 ≥ 0, on rides standing in both. Also `course05` and
   `course10` paired means ≥ 0 over the 80. These two are inside the steer, so both arms leave them at 0 by
   construction.
5. His ride (port 5180), served by the coordinator after review.

**Reported beside, deciding nothing:**
- the held turn and the release offsets (3.6j's extra set: `release0.2|0.4|0.6`, `:long`, `:rev`);
- Snap, the tall turns and the test wave;
- the kinds of the remaining falls.

### 2.4 The runs

- **Bundles** from this commit:
  - `after-probe.mjs`, `stability-report.mjs` and `stability-ride.mjs` in `<scratch>/36p/bin`.
  - Each built with `npx rolldown <file>.ts -o <out>.mjs --format esm --platform node`.
- **Screening** (`run.py --set screen --tw`, 3.6j's set): Canyon Big seeds 1–3, `PERIODS=12`.
  - Scripts: `compress|crouch:left|right`, `hisway:left|right`, `release0:left|right`, `compress|crouch:straight`,
    `none:left|right`, `snap:left|right`, `twin`.
  - Plus the test wave's eight deep turns.
  - Run for `body` and `pace`, each at his address with `&cueLater=on&plantFloor=6&afterSteer=<arm>`.
  - Measured by `measure.sh` (the report's `--reuse`) and read by `screen.py`, `after.py --dir` and `line4.py`.
- **Off is not re-run for the screening.** It is 3.6j's off rows, whose `src` rode identically to the shipped build. This
  build's switch-off identity is checked by the quick and full reports (§2.6). If either differs, off is re-run and this
  is amended.
- **The extra set** (`run.py --set extra`) runs for each arm if the machine and usage allow, beside.
- **The full report** (`npm run report:stability`'s bundles, `--mode full --jobs 2 --ride-bundle after-probe.mjs
  --extra '&cueLater=on&plantFloor=6&afterSteer=<arm>'`) runs for an arm that meets lines 2–4 in the screening with at
  most 3 screening regressions.
  - If neither does, the arm with the fewest pooled falls after the steer among those meeting line 3 gets a full report,
    labelled "closest, not passing". That happens only if usage is under 60 % of the window when it would start.
  - The full report also runs once with no switch (§2.6). The quick report runs with no switch after this `src` change.
- **Machine:** at most 2 game processes of mine at once. A new one starts only while fewer than 8 run machine-wide
  (`run.py`'s check). Reports run as `--jobs 2`.

### 2.5 Predictions (before any game run; low confidence)

1. **Both arms leave every ride identical to off before tS 2.0** (lines 3 and 4's course means at exactly 0; the frames
   before tS 2.0 260 of 260 identical). The straight rides are identical throughout.
2. **`body`** cuts the carried-on falls (pooled 15) by a third to a half. The catch is weaker, so 1–3 rides that were
   carried on fall early instead (over the inside rail). The 5 wave's falls stay (they are the wave). Pooled 32 → 23–27:
   **line 2 not met**. Line 4's heading at tS 2.5 is lower in Compress and Crouch, by 1–5° on the rides that stand,
   because the run-on is the turn: **line 4 at risk**.
3. **`pace`** keeps the lean asked up for 1.25 s after E. The swing that grows through a held turn (the held turn falls
   25 of 36 during its 2 s steer) brings early falls up: pooled 30–36, **line 2 not met**, more falls among the tall turns.
   Line 4 is met (more heading).
4. **Nothing passes all lines.** `body` comes closest. Screening regressions: `body` 1–4, `pace` 3–8.

### 2.6 Controls

- **Switch off.** This branch's `src` and scripts with no switch:
  - the quick report identical to `baseline-quick.json` (26 of 26);
  - the full report's 227 ride lines identical to `baseline-full.json`.
- **Type check and tests:**
  - `npx tsc -b` clean;
  - the gain lock `npx vitest run src/physics/stabilityGains` passes with its file untouched;
  - the switch's unit test (`npx vitest run src/game/PhysicalMode.test.ts -t afterSteer`).
- **Every switch printed back** in every process's `built` row.

### 2.7 Guards

- Usage is checked at each milestone. At 80 % of the 5-hour window, stop at a clean pushed commit and hand back.
- Later changes to §2 go in only as dated amendments that fix a bug, each committed before the numbers it governs are read.

## 3. The screening (Big seeds 1–3 + the test wave's eight; his address; off = 3.6j's off rows)

### 3.1 `body`, read 21:05 UTC (`results/screen.md`, `results/line4.md`, `results/body-kinds.md`)

| line | off | `body` | |
| --- | --- | --- | --- |
| 2. falls after the steer: bench / hisway / release0 / pooled (≤ 21, none worse) | 18 / 7 / 7 / 32 | **20 / 7 / 7 / 34** | **fails** (bench worse) |
| 3. falls during the steer (29 / 12 / 15), straight (≤ 2 of 36) | 29 / 12 / 15; 2 | 29 / 12 / 15; 2 | meets (identical by construction) |
| screening regressions (the benchmark's rule, 260 rides) | 0 | **4**, all Crouch | `big:s1:w6:crouch:left` (sooner 4.87 → 3.23), `big:s1:w11:crouch:left` (lasted → 3.47), `big:s1:w11:crouch:right` (sooner 4.68 → 2.88), `big:s2:w6:crouch:right` (lasted → 4.28) |
| 4. heading tS 1.0 → 2.5, paired (tall / Compress / Crouch) | | −1.00° / −0.30° / −1.11° | **fails** (a) in all three; (b) the largest in 1.0–3.0 +3.48° / +1.66° / +4.00° |
| beside: tall after (during); Snap after (during) | 14 (1); 17 (5) | 14 (1); 17 (5) | |
| rides identical to off before tS 2.0; frames the arm acted on | 260 of 260 | 260 of 260; 2900 frames on 72 rides | prediction 1 held |

**What it did.** It halved the body's lead over the reference on the carried-on rides (named fall 36 → 18°). It held the
lean asked at 33° from tS 2.20 to 2.65 on the named fall. It left the run-on as it was: the body's peak bank 50.6 →
51.2°, the yaw 149 → 134 deg/s, the course at E+0.5 s +48 → +45°. Across the carried-on rides the medians moved by 0–3°
and 0–25 deg/s. Holding the reference up kept the body in the lean longer (named fall: bank 41° against 28° at
tS 2.65), so the Crouch turns that had lasted fell on the climb.

**What this corrects in Part 1.** §1.4 read the run-on as the feet's catch of a body 20–35° ahead of a reference
coming back too fast. On the named fall the two runs are identical to tS 2.15: the body goes from 33.8° to 41.7° while
the reference is still above it. On the carried-on falls (bench + release0, 16) the body first passes the falling
reference at E+0.13 s (median; on the rides that last, E+0.27 s), having already climbed 5° of its 12°. So the body is
already headed in at E, and the lead is a consequence, not the cause. The body's inward speed at E (cSA +0.18 to
+0.35 m/s against −0.09) and the larger swing over the steer's last half-second (yaw range 140 against 80 deg/s)
remain, and they belong to the steer: 3.6i's 2.5 Hz swing, carried through the release.

### 3.2 `pace`, read 21:44 UTC; both arms side by side

| line | off | `body` | `pace` |
| --- | --- | --- | --- |
| 2. after the steer: bench / hisway / release0 / pooled (≤ 21, none worse) | 18 / 7 / 7 / 32 | 20 / 7 / 7 / **34: fails** | 20 / 7 / 7 / **34: fails** |
| 3. during (29 / 12 / 15); straight (≤ 2 of 36) | 29 / 12 / 15; 2 | identical: meets | identical: meets |
| screening regressions | 0 | 4 (all Crouch) | **12** (Compress, Crouch, tall, the test wave; `big:s2:w16:crouch:left`, the null floor's edge ride, among them) |
| 4(a). heading 1.0 → 2.5 s, paired: tall / Compress / Crouch | | −1.00 / −0.30 / −1.11: fails | **−1.42** / +0.47 / +0.34: fails (tall) |
| 4(b). largest 1.0–3.0 s, paired | | +3.48 / +1.66 / +4.00 | +9.80 / +7.02 / +10.07 |
| on the 16 carried-on falls (bench + release0): the body's lead / peak bank / yaw max / course E+0.5 / vW E+1.0, off → arm (medians) | 29.9° / 47.0° / 152 / +43.5° / 5.4 | 15.4° / 47.1° / 128 / +40.4° / 6.4 | 24.2° / 51.1° / 145 / +39.0° / 5.7 |
| those 16: fall time, median change (later / sooner) | | −0.09 s (3 / 10) | **−0.69 s** (1 / 15) |
| beside: tall after (during); Snap after (during) | 14 (1); 17 (5) | 14 (1); 17 (5) | 14 (1); 17 (5) |
| frames before tS 2.0 identical to off; frames acted on | 260 of 260 | 260 of 260; 2900 (72 rides) | 260 of 260; 4224 (87 rides) |

`pace`'s regressions: `big:s1:w6:crouch:left` (4.87 → 3.22), `big:s1:w6:compress:left` (4.77 → 4.05),
`big:s1:w11:crouch:left` (lasted → 3.00), `big:s1:w11:crouch:right` (4.68 → 2.88), `big:s1:w11:compress:left`
(3.77 → 3.02), `big:s2:w6:none:right` (3.67 → 3.35), `big:s2:w6:crouch:right` (lasted → 3.72),
`big:s2:w6:compress:left` (4.28 → 2.82), `big:s2:w16:crouch:left` (reserve 0.160 → 0.000, a wave fall either way; the
null floor's edge ride), `big:s3:w3:compress:left` (lasted → 4.58, whitewater), `tw-catch:compress:left`
(3.65 → 2.82), `tw-catch:compress:right` (3.10 → 2.68). Each is a ride that carries the lean asked longer after the
stick is centred, keeps turning (4(b) +7 to +10°), and falls on the climb sooner. The whitewater one is the ride reaching
the broken wave sooner on its longer turn.

**Read by §2.4.** Neither arm meets line 2, so neither is a finalist. The "closest" rule names the arm with the fewest
pooled falls after the steer among those meeting line 3. The two tie at 34, and the rule registered no tie-break, so it
names neither. No arm's full report was run. The extra set (the held turn, `release0.2|0.4|0.6`, the reversal) was not
run for either arm: it decides nothing, and the machine (8–11 game processes from other builders through 20:20–21:45)
and the usage (53 % at 21:44) went to the required switch-off reports (§4).

**What both arms show, together.** Holding the lean asked up after the stick is centred, closed-loop or open-loop,
makes the falls after the steer come sooner, never later. Halving the body's lead over the reference does not stop the
body leaning on, nor the board's run-on (peak bank and course unchanged within 4°). Slowing the return keeps the turn
going (+7 to +10° more heading by tS 3.0) and brings the climb and the fall 0.69 s sooner. So the lean asked's return is
not too fast. A quicker return is untested here; the shipped 1.4 rad/s is `LEAN_IN_RATE`'s own derivation from the
feet's torque bound, and a faster one would be a change to that derivation, not a shape within it. The falls after the steer are set by the state the steer leaves the
body in at E (moving in, on a larger swing), not by what the reference does after E.

## 4. The switch-off controls (no switch; `CLAUDE.md`'s stability rule)

- **The quick report:** `npm run report:stability -- --mode quick --jobs 2`, 21:44–22:05 UTC, 20.6 min, exit 0.
  - 26 of 26 ride lines identical to `baseline-quick.json`, in every field.
  - 0 regressions, 0 improvements.
- **The full report:** `npm run report:stability -- --mode full --jobs 2`, 22:05–23:04 UTC, 58.3 min, exit 0.
  - 227 of 227 ride lines identical to `baseline-full.json`, in every field.
  - 0 regressions, 0 improvements. Balance / wave / whitewater falls: Big 77 / 54 / 4, Medium 14 / 14 / 3, the test wave 11 + 13 balance.
- **The Canyon byte check** (`m1-cpu-bench.ts`, prelude `?canyonWaves=true`, `--spot canyon --steps 3600`, fresh
  state), 23:04–23:09 UTC: hashes: snapshots a367d938f15fa934, state 9e5831f80e38abd9; identical to the reference (snapshots a367d938f15fa934, state 9e5831f80e38abd9) (`results/byte-check.txt`).
- **Type check and tests:**
  - `npx tsc -b` clean.
  - The switch's unit test passes: 1 of 1 (`npx vitest run src/game/PhysicalMode.test.ts -t afterSteer`).
  - The gain lock passes: `npx vitest run src/physics/stabilityGains`, 5 of 5, its file untouched.
- **Every probe process printed `afterSteer` back** as asked (`built` rows: `"afterSteer":{"asked":"body","built":"body"}`,
  and likewise `pace`).
- **The arms leave every ride identical to off before tS 2.0:** 260 of 260 rides, both arms, in the fields `screen.py`
  compares.

## 5. The predictions (§2.5) against the result

| prediction | result |
| --- | --- |
| 1. Both arms identical to off before tS 2.0; lines 3 and 4's course means 0 | **Held**: 260 of 260 for both; the falls during the steer identical (29 / 12 / 15); the straight rides identical |
| 2. `body`: carried-on falls cut by a third to a half, 1–3 turned early; pooled 23–27; line 2 not met; line 4 at risk | **Wrong in direction.** Pooled 34 (worse). The carried-on falls came 0.09 s sooner (median; 10 of 16 sooner), not fewer. Line 2 not met, and line 4(a) failed (−0.3 to −1.1°), as at risk |
| 3. `pace`: pooled 30–36; more early falls and tall falls; line 4 met | Pooled 34, in range. But the falls did not turn early: the carried-on falls came 0.69 s sooner (15 of 16). Tall falls after the steer unchanged (14), with one tall regression. Line 4 failed standing tall (−1.42°) and held in Compress and Crouch |
| 4. Nothing passes; `body` closest; regressions `body` 1–4, `pace` 3–8 | Nothing passes. The closest rule ties (34 / 34). Regressions 4 and **12** (`pace` above its range) |

**What I could not settle.**
- **The release state.** The rows say the body is headed in at the release, on a larger swing. They do not say which
  lever inside this round's scope could change that state without changing the steer. The weights and the feed-forward
  act during the steer too, where the lines forbid harm.
- **The held turn and the release offsets** with either arm were not run.
- **The test wave's paddle-in falls after the steer** (Codex's C8, two of them with no sampled crossing) are not
  explained further. Under `pace` two come sooner (3.65 → 2.82 s, 3.10 → 2.68 s). Under `body` two come later and one
  sooner (3.10 → 3.32, 3.30 → 3.58, 3.65 → 3.52 s).
- **No direct wave-position field.** The rows have no height on the face or distance ahead of the crest.

## 6. For Vicente

- **What throws you after the steer.** The trouble starts before you let go. In the deep turns that fall after the
  steer, when you centre the stick your body is still falling into the turn, because of the board's wobble during the
  turn. To catch you the board turns harder up the face. You run out of speed on the face, and you and the board tip
  over together, slowly, into the turn. A few of these falls are just a wave that runs out under everyone, even going
  straight.
- **What I tried.** Two ways of letting the lean come back more gently when you centre the stick:
  - the lean waits for your body;
  - the lean comes back at half speed.

  Both made it worse. You fell sooner after the turn, about as often or more, and some turns that used to last fell
  (4 with the first, 12 with the second).
- **What it means.** How fast the lean comes back is not the problem. The fall after the turn is set during the turn,
  by the same wobble that throws you as you steer. Fixing that wobble is what the other rounds (the measured board and
  the rail) are about.
- **Nothing changed in the game.** Both tries sit behind a switch that is off. There is nothing new to ride from this
  round.

## 7. Findings for the coordinator

1. **The falls after the steer are the steer's swing, finished later** (§1, §3).
   - Pooled over the line's three places, the 32 falls are:
     - 5 the wave's (`big:s1:w6`, where the straight twins fall too);
     - 2 escapes that began in the steer;
     - 10 early (the swing carried past the release, the board rolling flat under a leant body);
     - 15 carried on (a run-on up the face, then a slow, loaded roll-over at 2–5 m/s with bank ≈ roll ≈ 50–55°).
   - On the carried-on falls the body is already moving in at E (cSA +0.18 to +0.35 m/s against −0.09), on a larger swing
     (yaw range over the steer's last 0.5 s 140 against 80 deg/s).
   - It passes the falling reference only at E+0.13 s.
   - This fits 3.6i's `c3`, which took the falls during the steer from 29 to 1 and moved the falls after it from 18 to 25.
     A fix that keeps him up through a swinging steer leaves him moving in at E.
2. **Part 1's causal reading is corrected by the `body` arm** (§3.1).
   - I wrote that the reference's 1.4 rad/s return outruns the body and the feet's catch drives the run-on.
   - Capping the lead left the peak bank and the course unchanged (47.0 → 47.1°, +43.5 → +40.4°).
   - The lead is a consequence. §1.4's paragraph stands as first written, with this section's correction after it.
3. **The lean asked's return is not a lever.** Slower in either form, every fall after the steer that changed came
   sooner (§3.2). A faster return would change `LEAN_IN_RATE`'s derivation, which is outside this round's scope.
4. **The final roll-over is the slow-board regime.** Board and body roll together with the ankle within ±0.14 rad and
   `tR` ≈ 0. The shipped design has no plant below 5 m/s (3.6a). Survivors begin the same roll-over once under 4 m/s
   (the named survivor at tS 4.6–4.9).
5. **The pooled line counts Compress twice.** On Big `hisway:left|right` is identical to `compress:left|right` in every
   frame (24 of 24 caught rides, off), so the pooled 32 holds 7 duplicated falls. A future line could drop `hisway` on
   Big or count it once.
6. **Next, if this track continues here:** the release state is set by the swing during the steer, so the falls after
   the steer belong with the swing's rounds (3.6m/n/o/q's picture, or 3.6i's N2 notch), measured with this round's
   kinds. Fixing the release on its own is not supported by these rows.

### The edits How the Surfer Moves needs (for the coordinator, on `claude/ride-everything`; not made here)

- **The `prepareBank()` row** ("It is eased in at no more than 1.4 rad/s (LEAN_IN_RATE), giving leanAsked"):
  - Add that it comes back out at the same 1.4 rad/s once the stick is centred.
  - The off switch `?afterSteer=body|pace` (branch `claude/after-steer`, not merged) is described only as a switch tested
    and failed. Neither form is accepted, so the main description does not change.
- **The function line:** `prepareBank()` is cited as `AttachedRider.ts:3864` (from `a1f22e33`). It is at 3898 on
  `claude/lean-speed` `7c1f4198`. On this branch it is at **3944**: 46 lines land above it (the option's note, the
  AFTER_STEER_LEAD constant, two fields and `afterSteerLean`). The line moves only if the branch merges.
- **The options paragraph** ("…3.6q now measures the board on the rail, and 3.6p tests a fix for the falls after the
  steer"): replace the 3.6p clause with its result. The falls after the steer are the steer's swing finished later.
  Holding the lean back after the steer, either way, made them come sooner; nothing changed in the game.
- **The measured problems:** add the falls after the steer, switch off, by kind. On the bench, 18 of 47 balance falls,
  of 32 pooled with his way and the release: 5 the wave's, 2 begun in the steer, 10 early, 15 carried on up the face
  and over at low speed. Add the release state that sets them (the body moving in at E on a larger swing).
- **Any published copy of the page** is republished from the file after these edits.

## 8. Where everything is

- **The work order:** `BRIEF.md`.
- **Part 1's reader:** `after.py` (with `tools/rows.py`); its tables are `results/part1.md`.
- **The per-arm kinds:** `results/body-kinds.md` and `results/pace-kinds.md` (`after.py --dir`).
- **The screening:** `screen.py` → `results/screen.md`; line 4 is 3.6j's `line4.py` → `results/line4.md`.
- **The probe and the harness:** `after-probe.ts`, `run.py` and `measure.sh`.
- **Raw runs** (session scratchpad `36p/`):
  - `scr/body`, `scr/pace` (the screening);
  - `quick/`, `full/` (the switch-off reports);
  - `byte/`;
  - `bin/` (the bundles: `after-probe.mjs` sha1 `3d875153…`, `stability-report.mjs` `5cfc032e…`,
    `stability-ride.mjs` `1a77a2cb…`).
- **The switch:** `src/game/PhysicalMode.ts` `afterSteerSwitch`, `src/physics/AttachedRider.ts` `afterSteerLean` and
  `AFTER_STEER_LEAD`, `src/main.ts`'s pin, `scripts/stability-ride.ts`'s `RIDER_KEYS`.

### The order of the round (UTC, 2026-11-28)

| time | what | commit |
| --- | --- | --- |
| 19:52–20:15 | the brief and the prior work read; Part 1 from saved rows | — |
| 20:16 | **Part 1 committed and pushed** before any game run | `ccfa6c29` |
| 20:16–20:21 | the switch built; the readers; tsc and the named tests | — |
| 20:21 | **the pre-registration, the switch and the readers** | `2b3614d4` |
| 20:25–21:43 | the screening, `body` then `pace` (2 processes at a time; the machine was at 8–11 game processes from other builders) | — |
| 21:05 | `body` read | `3aa4b75e` (21:09) |
| 21:44 | `pace` read | `018ec92f` (21:45) |
| 21:44–22:05 | the quick report with no switch | — |
| 22:05–23:04 | the full report with no switch: 227 of 227 identical, 0 regressions | — |
| 23:04–23:09 | the Canyon byte check | this commit |

## 9. The coordinator's review (Claude Opus 5.5, 2026-11-28, about 23:11 UTC)

### Confirmed

- **The branch and the order.**
  - `4151f598` is on the remote.
  - Part 1 (`ccfa6c29`) was committed from saved rows before any game run.
  - The pre-registration (`2b3614d4`) came before both arms' screening.
- **The switch-off identity, by the coordinator's run of 3.6m's comparer** on this round's full report (`<scratch>/36p/full/`):
  - 227 of 227 ride lines are identical to `baseline-full.json`, and 26 of 26 to `baseline-quick.json`;
  - 0 regressions;
  - the byte check is identical (`a367d938f15fa934` / `9e5831f80e38abd9`).
- **The screening table** (`results/screen.md`) matches the hand-back:
  - off: 18 / 7 / 7, pooled 32;
  - both arms: 20 / 7 / 7, pooled 34;
  - 4 and 12 regressions;
  - every ride identical to off before tS 2.0, on 260 of 260 rides.

### Added by the coordinator

1. **The corrected cause joins the swing.**
   - The body is already headed in when the stick centres, carried by a larger yaw swing over the steer's last 0.5 s: 140 deg/s of range against 80 on the survivors.
   - This is 3.6c's and 3.6i's mechanism (the swing carries him over), finishing after the steer.
   - So the falls after the steer cannot be fixed after the steer by the lean's return. Both arms made the carried-on falls come sooner. They are fixed where the swing is: in the loop, and on the rail.
2. **The pooled line counted Compress twice.** `hisway` is frame-identical to `compress` on Big (24 of 24). Future pooled lines should count distinct rides.
3. **The verdict:** nothing passes and nothing is built or served. `?afterSteer` stays on this branch, off by default and unmerged.

— Claude (*coordinator, surfer track*), 2026-11-28
