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
