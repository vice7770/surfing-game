# 3.8f: the slow end with the braced legs (a measurement)

*Builder: Claude Opus 5.5, high effort, 2026-12-02, about 00:18–02:15 UTC. Branch `claude/slow-end`, from `ed4762c1` (the
brief) on `claude/lean-metres` `a5f71279`. Brief: `BRIEF.md`. Registration: `REGISTRATION.md` (`80aa73ac`, committed and
pushed before any of this round's rows existed). No `src` change: the probe and the readers live in this folder.*

**The answer, in five lines.**
- **It is real, not luck.** `med:s1:w6:hisway` and `big:s3:w6:none:left` split under every nudge (**real**);
  `med:s2:w11:hisway` splits under 3 of 4 (**mixed**: braced lasts it when his press comes one frame earlier). Of the
  two reserve drops, `med:s1:w10:hisway` is **real** and `med:s2:w2:hisway` **mixed**.
- **Medium balance falls are 16 against 14 under the base and both `ankleGain` nudges** (his way 2 against 0). Pooled
  over the base and the four nudges, his way has 9 balance falls with braced against 0 today, of 65 ride-runs each.
- **What carries him over at the slow end is the same in both.** Every his-way ride that lasts 5 s today goes over
  between 5.1 and 6.5 s once the board is down to about 1–3 m/s through the water: the body and the board roll over
  together. Braced starts that roll-over 0.27 s sooner (median, 44 of 45 pairs) at 0.69 m/s more speed, carrying 1.17×
  the lean into it, and its balance pushes 2.35× the active twist torque for the same twist angle. The 5 s hold sits
  inside the topple's window, so a quarter-second shift moves rides across the line.
- **The Big edge ride is a different thing:** a tall turn at 6–7 m/s that goes over after the release. Today's knees are
  nearly spent there too (reserve 0.025–0.042 under the nudges). Braced spends them and does not get the board back off
  its rail.
- **The damping's size does not move it.** With `?legTwistDamp=0.5` and `=1`, Medium is 16 (his way 2), the same rides
  as braced, and the edge ride still falls. So the conditional Big run was not due and was not ridden.

## 1. The question

Is braced's loss at the slow end of his way a real weakness of the braced legs, or luck at the edge? If it is real,
what carries the surfer over there, and does the damping's size (an existing switch) move it? (`BRIEF.md`.)

## 2. The runs and their registration

*All Canyon B, his address `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on` +
`&cueLater=on&plantFloor=6&flows=three`, organic seeds, `PERIODS=12`, the stability report's drive, cue, trim and 5 s
hold. Medium is `physicalSettingsFor('canyon', { swell: 'medium' … })` (Hs 1.4 m, Tp 11 s); Big is the Surf screen's
Big (Hs 2.4 m, Tp 14 s). Frames are 1/60 s; tS is s after the first standing frame. 12 processes, at most 2 at once,
00:33–02:06 UTC (`out/queue.log`).*

- **The probe** (`slow-probe.ts`) is `scripts/stability-ride.ts`'s organic mode with five changes, all read-only or on
  the input side (REGISTRATION §2.2):
  1. several rider variants in one process, each with the rider options its own address builds through
     `surfZoneConfigFor`;
  2. the `ankleGain` knob;
  3. his Compress press one frame earlier (`~e`) or later (`~l`) than the reference's own frame for that wave
     (`out/press.json`: frame 12 or 13 after the stand, the same for today and braced);
  4. an 8 s hold on his-way riders, with a marker on the frame the 5 s hold ends, so the 5 s labels are the report's;
  5. read-only trace rows on the his-way riders and on Big's `none:left`.
- **The variants:**
  - `today`;
  - `braced` (`&legTwist=braced`);
  - `bd05` (`&legTwist=braced&legTwistDamp=0.5`);
  - `bd1` (`&legTwist=braced&legTwistDamp=1`).
- **The groups:**
  - **G1** (`ankleGain` 1): Medium s1–s3 with every variant, and today's and braced's press nudges; Big s3
    `none:left` with every variant.
  - **G2 and G3** (`ankleGain` 0.99 and 1.01): Medium s1–s3 and Big s3 `none:left`, today and braced.
- **Labels** come from the stability report's own code (`stability-report.mjs --mode full --only … --reuse`, bundled at
  this branch's `80aa73ac`), on each variant's rows split into the report's layout (`tools/split.py`,
  `tools/label.sh`).
- **Every process printed** its address, every variant's address with the switches it built (all asked = built), the
  knobs (G1 `wobbleOff()` true; G2 and G3 `ankleGain` 0.99 and 1.01), the press table and its scripts.

### 2.1 The controls (Q4; `out/controls.out`)

| control | result |
| --- | --- |
| 1. Today's rows (G1) against 3.8d's switch-off full report (`38d/full-off/`, whose 227 ride lines equal `baseline-full.json`) | Medium: **39 of 39 rides and 7,356 of 7,356 `f` rows identical** in every field the report writes (the `ps`/`fl` fields of `flows=three` aside); labels (fell, time, cause, lowest, cut, stood) 39 of 39 equal. Big s3 `none:left`: 6 of 6 rides, 1,376 of 1,376 rows, 6 of 6 labels |
| 2. Braced's rows (G1) against 3.8a's switch-on full report (`38a/full-on/`) | Medium: **39 of 39 rides, 7,302 of 7,302 rows, 39 of 39 labels**; Big s3 `none:left`: 6 of 6, 1,265 of 1,265, 6 of 6 |
| 3. The twin | today's and braced's prone twins identical in every row in all 12 processes |
| 4. The knob | G1 prints `ankleGain` 1 and `wobbleOff()` true; G2 and G3 print 0.99 and 1.01 |
| 5. The press table | every his-way rider of every process first presses on its tabled frame (base) or one frame either side (`~e`, `~l`); no nudged rider stood on a wave missing from the table |

So the probe rides today's and braced's physics exactly. Rows with `flows=three` are frame-identical to the report's
plain address on Medium, as 3.6z and 3.8a found on Big.

## 3. The per-ride table (Q3; `out/verdict.out`)

*Each cell: lasts or falls (tS of the fall, s, and the report's cause), and the lowest `balanceReserve` over the standing
frames to the fall or to 5 s. "Splits" is the registered pair test (REGISTRATION §4.1).*

| ride | nudge | today | braced | splits |
| --- | --- | --- | --- | --- |
| `med:s1:w6:hisway` | base | lasts, 0.000 | falls +4.63 (balance), 0.000 | yes |
| | `ankleGain` 0.99 | lasts, 0.000 | falls +4.63 (balance) | yes |
| | `ankleGain` 1.01 | lasts, 0.000 | falls +4.65 (balance) | yes |
| | press 1 frame earlier | lasts, 0.000 | falls +4.68 (balance) | yes |
| | press 1 frame later | lasts, 0.000 | falls +4.62 (balance) | yes |
| `med:s2:w11:hisway` | base | lasts, 0.000 | falls +4.78 (balance), 0.000 | yes |
| | 0.99 | lasts, 0.000 | falls +4.78 (balance) | yes |
| | 1.01 | lasts, 0.000 | falls +4.78 (balance) | yes |
| | earlier | lasts, 0.000 | **lasts, 0.000** | **no** |
| | later | lasts, 0.000 | falls +4.75 (balance) | yes |
| `med:s1:w10:hisway` | base | lasts, 0.377 | lasts, 0.130 | yes (−0.25) |
| | 0.99 | lasts, 0.377 | lasts, 0.123 | yes |
| | 1.01 | lasts, 0.377 | lasts, 0.136 | yes |
| | earlier | lasts, 0.396 | lasts, 0.081 | yes |
| | later | lasts, 0.357 | lasts, 0.061 | yes |
| `med:s2:w2:hisway` | base | lasts, 0.149 | lasts, 0.034 | yes (−0.12) |
| | 0.99 | lasts, 0.149 | lasts, 0.032 | yes |
| | 1.01 | lasts, 0.150 | lasts, 0.037 | yes |
| | earlier | lasts, 0.180 | lasts, 0.000 | yes |
| | later | lasts, 0.119 | lasts, 0.045 | **no** (−0.074) |
| `big:s3:w6:none:left` | base | lasts, 0.038 | falls +2.82 (balance), 0.000 | yes |
| | 0.99 | lasts, 0.042 | falls +2.88 (balance) | yes |
| | 1.01 | lasts, 0.025 | falls +2.80 (balance) | yes |

The press nudge does not apply to `big:s3:w6:none:left` (standing tall, no stance), so it has two nudges.

## 4. The verdicts (by the registered rule)

| ride | verdict | why |
| --- | --- | --- |
| `med:s1:w6:hisway` | **real** | splits under the base and all 4 nudges; braced's fall moves by 0.06 s at most |
| `med:s2:w11:hisway` | **mixed** | splits under 3 of 4; with his press one frame earlier, braced lasts (falls at 5.42 s in the long hold) |
| `med:s1:w10:hisway` | **real** | braced's lowest reserve 0.22–0.32 below today's under every nudge |
| `med:s2:w2:hisway` | **mixed** | 0.11–0.18 below under 4; 0.074 below under the late press |
| `big:s3:w6:none:left` | **real** | falls at 2.80–2.88 s under both gain nudges; today lasts at 0.025–0.042 |

### 4.1 Each run's Medium falls (against today's 14 and 0)

| run | today: balance falls (his way) / lasting | braced | `bd05` | `bd1` |
| --- | --- | --- | --- | --- |
| base | 14 (0) / 8 | **16 (2)** / 6 | 16 (2) / 6 | 16 (2) / 6 |
| `ankleGain` 0.99 | 14 (0) / 8 | **16 (2)** / 6 | — | — |
| `ankleGain` 1.01 | 14 (0) / 8 | **16 (2)** / 6 | — | — |
| press earlier (his way only) | his way 0 / 8 | his way 1 / 7 | — | — |
| press later (his way only) | his way 0 / 8 | his way 2 / 6 | — | — |

The wave and whitewater falls are the same in every run (14 and 3).

### 4.2 The pooled reading (REGISTRATION §4.2)

- **(a) The 5 s lasts:** over the base and the four nudges, his way on Medium has **0 balance falls today and 9 with
  braced**, of 65 ride-runs each; 40 against 31 last 5 s. Holds (≥ 5).
- **(b) The long hold (8 s):** all 65 pairs have a fall by 8 s in both (none lasts 8 s). Braced falls sooner on 46 and
  later on 14, with 5 the same. **The median difference is −0.22 s, which misses the registered −0.25 s.** On the 45
  pairs up at tS 3 in both (the slow end, the wave-thrown falls left out; not registered), it is 31 sooner, 14 later,
  median −0.23 s.
- **By the registered rule the reading is "partly":** (a) holds and (b) misses narrowly. The topple's onset (§5.2, added
  after the first rows and not registered) is sharper: 44 of 45 pairs sooner.

## 5. The trace (Q2 item 3)

*G1's base riders, today against braced, from the `f` rows (speed through the water vW, m/s, horizontal, |v_board −
flow|; the reserve and its terms) and the read-only trace rows. The trace rows give the body's lean across (bank), the
board's roll and its rail (roll less the water's slope), deg, in the rider's frame (+ toward the board's +x side; the
heading, world). They also give the twist (`twA`, the hips' twist angle, deg; `twAct`, the balance's active twist torque,
N·m; `twT`, the joint's torque, N·m; `chain`, the braced legs' added twist stiffness, N·m/rad), the ankle torque (`aT`,
N·m) and the capture point across (`cPA`, m; `cSA`, its speed, m/s; the feet's half-width `cHalf` 0.13 m). Readers:
`tools/trace.py`, `tools/window.py`; outputs `out/trace-*.out` and `out/window-*.out`.*

### 5.1 The four Medium his-way rides

| ride | rows part (`f`) | first angle apart > 1° | the lowest frame to 5 s: today | braced | the fall (long hold): today | braced |
| --- | --- | --- | --- | --- | --- | --- |
| s1 w6 | the stand frame (yaw, course, 3rd decimal); vW from 0.22 s, > 0.05 m/s from 1.07 s | twist 0.55 s, roll 0.63, bank 0.65, heading 1.03 | 0.000 at 4.80 s: **grip** 0 (margin 0.22, knees 0.89) | 0.000 at 4.60 s: **margin** 0 (the capture point) | 5.73 s, posture backstop, lost board | 4.63 s, capture |
| s2 w11 | the stand frame (yaw); vW from 0.30 s, > 0.05 m/s from 4.17 s | twist 0.98 s, roll 3.47, bank 3.48 | 0.000 at 4.65 s: **grip** (margin 0.10) | 0.000 at 4.43 s: **margin** | 5.50 s, posture | 4.78 s, posture (margin 0) |
| s1 w10 | the stand frame; vW from 0.12 s | twist 0.22 s, heading 0.27, bank 0.28 | 0.377 at 0.20 s: knees (the stand) | 0.130 at 5.00 s: **margin** | 6.20 s, posture, lost board | 5.10 s, capture |
| s2 w2 | the stand frame; vW from 0.22 s, > 0.05 m/s from 3.55 s | twist 0.98 s, heading 4.45, bank 4.62 | 0.149 at 5.02 s: margin | 0.034 at 5.02 s: **margin** | 5.10 s, capture | 5.08 s, capture |

**The twist's state.** The braced legs add 33–36 N·m/rad of twist stiffness once Compress is held (`chain`, from about
tS 1). On s2 w11 and s2 w2 the two rides keep the same speed (within 0.05 m/s) until tS 3.5–4.2 and lean within 1°
until 3.5–4.6 s; on s1 w6 and s1 w10 they part earlier, but within a few degrees. The twist angles stay within a few
degrees: on s1 w6 at tS 1.0, 11.5° today and 6.5° braced; by 2.5–3.5 s, 4–5° both.

**How the fall goes** (s2 w11, tS 3.3–4.8 every 0.1 s, `out/window-s2w11.out`):
- **The two rides at tS 3.3:** both at 5.0 m/s, the reserve 0.52 and limited by the knees, the board flat.
- **Braced leans off first.** Its bank grows from 0.7° to 1.4° (3.5 s), 3.0° (3.8 s), 5.3° (4.0 s), 12.3° (4.2 s),
  36.5° (4.4 s) and 57.7° (4.5 s). The board's roll and rail follow within 1–7° (the pair rolls over together).
  - Meanwhile the speed falls from 4.5 to 1.05 m/s.
  - The capture point's speed across grows from 0.05 to 1.9 m/s.
  - The balance's active twist torque grows from 0.9 to 83 N·m in the same direction.
  - The margin empties at 4.43 s; the fall comes at 4.78 s.
- **Today does the same about 0.4 s later and at lower speed.** Its bank is 0.7° at 4.0 s, 2.0° (4.3 s), 8.7° (4.5 s),
  24.7° (4.6 s) and 51.5° (4.7 s), at 1.5–0.7 m/s. Its reserve reaches 0.000 on the grip term first (4.65 s), then the
  margin; the fall comes at 5.50 s.

The same picture on s1 w6 (to the board's −x side: braced bank −2.8° at 4.0 s, −22° at 4.5, fall 4.63 s; today −2.8° at
4.5 s, −12.5° at 4.7, fall 5.73 s) and on s1 w10 (braced −36.5° at 5.0 s, fall 5.10 s; today goes over the other way
from about 5.3 s, fall 6.20 s). On s2 w2 they go over together (5.08 and 5.10 s).

### 5.2 Every his-way ride (added after the first rows; not registered; `out/onset.out`, `out/twist.out`)

*Medium, his way, the 5 runs (base, `ankleGain` 0.99 and 1.01, press earlier and later), today against braced, paired by
run, seed and wave. The topple's onset is the last upward crossing of |bank| = 5° after tS 2.5 that is followed by the
fall within 8 s.*

| measure | braced against today | pairs |
| --- | --- | --- |
| the topple's onset, tS | **−0.27 s** (median); sooner on 44, later on 1 | 45 with both onsets |
| speed through the water at the onset | **+0.69 m/s** (median): braced goes over faster | 45 |
| \|bank\| rms over tS 2.5–3.5 (the lean carried into the slow end) | **×1.17**; larger on 34 | 45 |
| the balance's active twist torque, rms over tS 3.0–4.0 | **×2.35**; larger on 31 | 40 up at tS 4.0 in both |
| the twist's angle, rms over tS 3.0–4.0 | ×1.04; larger on 21 | 40 |
| the body's bank, rms over tS 3.0–4.0 | ×1.18; larger on 22 | 40 |

**Every his-way ride that lasts its 5 s goes over by 8 s, today and braced alike.** Today's 8 go over at 5.10–6.50 s.
Braced's 6 go over at 5.08–6.63 s.

### 5.3 The Big edge ride, `big:s3:w6:none:left` (`out/trace-big-s3w6.out`, `out/window-big-s3w6.out`)

This is not a slow end. It is a tall left turn (the stick at +1 from tS 1.0 to 2.0) at 5.5–7.3 m/s.
- **The rows part on the stand frame.** The twist is apart by 1° at 0.18 s and the heading at 0.20 s.
- **Both are nearly over at the release.** Both reach the release at 36° of roll and 39° of rail. Both spend the knees at
  tS 2.20: today's knee term is 0.038 (0.025–0.042 under the nudges) and braced's 0.
- **Braced does not recover.**
  - Today's twist swings back to 31–41° by tS 2.5–3.0, and its rail comes back from 35° (2.25 s) to 10° (2.75 s).
  - Braced's twist stays near 0 (7° at 2.5 s, −9° at 2.75), with 66–88 N·m of active twist torque. Its rail stays at
    33–39°.
  - The capture point runs out across at 1.4 m/s, and it falls at 2.82 s (capture).
- **Reading.** This is the return after the release that 3.8d §16.3 tied to the board's roll then. The roll at tS 2.0 is
  the same here (36.2° and 36.3°); braced's is 30.7° against 25.3° at 2.25 s. It is the ride on the edge today in the
  knees. The braced twist, which today's twist swings through freely, holds the board on its rail.

## 6. The damping's size (Q2 item 2)

*G1, the same rides. `bd05` and `bd1` move the braced legs' twist damping toward 3.8a's CF8 (12 N·m·s/rad) by 0.5 and 1.
In Compress that is 13.6 → 12.8 → 12 N·m·s/rad, and standing tall 6.5 → 9.2 → 12. The stiffness stays braced's, and the
balance's picture stays today's (no `twistPicture`).*

| | today | braced | `bd05` | `bd1` |
| --- | --- | --- | --- | --- |
| Medium balance falls (his way) | 14 (0) | 16 (2) | 16 (2) | 16 (2) |
| `med:s1:w6:hisway` | lasts, 0.000 | +4.63 | +4.65 | +4.65 |
| `med:s2:w11:hisway` | lasts, 0.000 | +4.78 | +4.80 | +4.80 |
| `med:s1:w10:hisway` (lowest) | 0.377 | 0.130 | 0.137 | 0.145 |
| `med:s2:w2:hisway` (lowest) | 0.149 | 0.034 | 0.037 | 0.039 |
| `big:s3:w6:none:left` | lasts, 0.038 | +2.82 | +2.82 | +2.80 |

**Neither size recovers the Medium rides** (REGISTRATION §4.3), so the conditional run (Big seeds 1–3, the 36 Compress
and Crouch turns) was not due and was not ridden. Every his-way ride keeps braced's outcome within 0.03 s. Of the other
Medium rides, the tall steers' falls move by up to 1.4 s either way (`med:s3:w6:none:right` +4.77 → +3.40 s with `bd1`),
and no outcome flips. On Big s3 `none:left`, `bd05` and `bd1` hold `s3:w13` 0.07–0.40 s longer, and nothing flips.

## 7. For Vicente

- **The question.** With the braced legs, two of your-way rides on Medium fall near the end, and today they last. Is that
  real, or luck?
- **It is real.** I moved the test a little in four ways: the ankle's gain 1 % up and down, and your Compress press one
  frame earlier or later.
  - One ride falls every time with braced and lasts every time today.
  - The other falls in 4 of 5. It lasts with braced only when the press is one frame earlier.
  - The big tall turn that braced tips over also falls every time.
- **What happens.** Near the end of the wave the board slows to 1–3 m/s. The body and the board then roll over together,
  slowly, and the surfer goes over.
  - Today this happens too, but later: every your-way ride that lasts 5 s today goes over between 5.1 and 6.5 s.
  - With braced it starts about a quarter of a second sooner, at a higher speed.
  - The test stops at 5 s, so this small shift moves two rides from "lasts" to "falls".
- **Why braced is sooner.** Braced carries a little more lean into the slow part. Its balance also pushes about twice
  as hard on the hips' twist. The balance still thinks the hips' twist is the old soft one. 3.8b's fix for that (the
  balance taught the braced twist) saved three of these four rides and held the last one past 5 s. So this cost looks
  like the balance not knowing the braced legs, not the legs themselves.
- **The damping.** Changing the braced damping (half way or all the way to 12) changes nothing here.
- **The big tall turn** is different. It goes over after you let go of the stick. Today's knees are almost empty there
  too. With braced, the hips' twist does not swing back, and the board stays on its rail.
- **What it means for rule 9.** Lines 3 and 4 miss for a real reason, not by luck. But the reason is small: a slow-end
  roll-over that happens to everyone, a little sooner.
- **Your decisions are below (§9).** No new decision is needed to continue.

## 8. Findings

1. **The braced loss at the slow end is real, by the registered rule.** `med:s1:w6:hisway` is real (5 of 5),
   `med:s2:w11:hisway` mixed (4 of 5), and `big:s3:w6:none:left` real (3 of 3). Of the reserve drops, `med:s1:w10` is
   real and `med:s2:w2` mixed. The `ankleGain` nudges never flip a target ride for either variant, as the null floor
   found. His press one frame either side flips one ride (s2 w11) and one reserve drop (s2 w2).
2. **Line 4's Medium miss is stable.** It is 16 against 14 balance falls under the base and both gain nudges, and the
   same two his-way rides each time. Pooled over five runs, his way has 9 balance falls against 0.
3. **The slow end tips everyone.**
   - Under an 8 s hold, every Medium his-way ride goes over, today too: 65 of 65 pairs, and today's 8 lasting rides at
     5.10–6.50 s.
   - The mechanism is a slow roll-over of the pair as the board slows below about 4 m/s through the water. The body's
     lean and the board's roll grow together; on s2 w11 the lean doubles about every 0.12–0.15 s at 3.4–2.2 m/s (braced)
     and every 0.08 s at 1.5–1 m/s (today) (§5.1). The capture point
     ends it.
   - Today's 0.000 reserves on the two lasting rides are the grip term, about 0.2 s before the margin empties.
4. **Braced topples sooner and faster.**
   - The onset comes 0.27 s sooner (44 of 45 pairs), at 0.69 m/s more speed.
   - It carries 1.17× the lean into the slow end (34 of 45).
   - Its balance's active twist torque is 2.35× today's (31 of 40) for the same twist angle (1.04×).
   - The fall itself comes 0.22 s sooner (median of 65), which narrowly misses the registered −0.25 s, so the
     registered pooled verdict is "partly".
5. **(inference)** The likely lever is the balance's picture of the twist, not the legs' passive numbers. Today's picture
   (20 N·m/rad, 3 N·m·s/rad) drives a joint 33–36 N·m/rad stiffer. 3.8b's D1 (`twistPicture=on`) is the braced legs
   with that picture corrected, and it kept three of these four Medium rides and held `med:s1:w6:hisway` to +5.02 s
   (3.8b §5). The damping's size, by contrast, changes nothing (§6). Not tested here: D1 under these nudges.
6. **The Big edge ride is the return after the release, not the slow end.** The knees are spent at tS 2.2 in both
   (today 0.025–0.042 left). Today's twist swings back through 30–40°, and the board comes off its rail (35° → 10°).
   Braced's twist stays near 0 with 66–88 N·m of active torque, the rail stays at 33–39°, and the capture point ends
   it at 2.80–2.88 s.
7. **The rows part on the stand frame** (yaw and course at the third decimal), not at the press (3.8a's 0.15–0.35 s was
   read on coarser fields). Angles part by 1° at 0.2–1.0 s on three rides and only at 3.5–4.6 s on two, so the outcome
   is set in the last second, at the slow end.

## 9. What is his to decide

Nothing new. These results feed his open rulings:
- **Braced as a default** (3.8a §4.2, ruling 1). The slow-end cost is real but small: a roll-over that today also has,
  0.2–0.3 s sooner. The evidence points at the balance's picture (finding 5) more than the legs.
- **The damping's size** (ruling 2). Over 0.5–1 it does not touch these rides; the rides do not help choose it.
- **Rule 5 and the 5 s hold** (for his attention, not a ruling asked). In this bench every his-way Compress ride goes
  over once the board slows to 1–3 m/s, today too. If rule 5's "lower speed of getting positioning" means this regime,
  today does not meet it either. The 5 s hold hides it on 8 Medium rides.

## 10. Predictions against results (`REGISTRATION.md` §6)

| # | predicted | result | |
| --- | --- | --- | --- |
| 1 | controls hold | all five hold (39/39 and 39/39 rides frame-identical) | held |
| 2 | gain nudges: today lasts, braced falls, both rides | so, under 0.99 and 1.01 | held |
| 3 | a press nudge flips at least one of 8 results | braced lasts s2 w11 with the earlier press | held |
| 4 | s1 w6 and s2 w11 mixed or edge (not both real); Big real; s1 w10 real; s2 w2 edge | real, mixed; Big real; s1 w10 real; s2 w2 **mixed** | held but s2 w2 (mixed, not edge) |
| 5 | pooled "partly"; braced 3–8 more falls of 65; long-hold median −0.6 to 0 s | partly; **9** more; −0.22 s | partly held (the count above the range) |
| 6 | today's two fall before 8 s | 5.73 and 5.50 s | held |
| 7a | the rows part at the press (0.18–0.25 s) | on the stand frame (third decimal); angles 1° apart at 0.2–4.6 s | **refuted** |
| 7b | the braced twist nearer its centre | about the same angle (×1.04) with 2.35× the active torque; larger near the fall | **refuted** |
| 7c | both at 1–3.5 m/s by tS 4; today's 0 the grip term; braced's on the margin; a slow topple together | so | held |
| 8 | neither damping size recovers; Medium 15–17 | neither; 16 and 16 | held |

## 11. The edits How the Surfer Moves needs (for the coordinator; the page lives on `claude/ride-everything`)

1. **Beside the `?legTwist` switch note** (3.8a's item 4), add a line:
   - "3.8f: braced's two extra Medium his-way falls are real (they hold under ±1 % ankle gain and the press ±1 frame),
     and small. At the slow end (1–3 m/s through the water) every his-way ride rolls over by 5.1–6.6 s, today too.
     Braced starts the roll 0.27 s sooner (44 of 45 rides) with twice the active twist torque. The damping's size
     (`?legTwistDamp`) does not move it."
2. **In the measured problems**, a slow-end item: "Held to 8 s, every Medium his-way Compress ride goes over once the
   board slows below about 4 m/s; the 5 s hold ends inside that window (3.8f)."

## 12. What is not done

- **The conditional Big run** (Q3) was not due: no damping size recovered the Medium rides.
- **D1 (`twistPicture=on`) under these nudges** was not run. Finding 5 rests on 3.8b's single run.
- **The steer's timing** was not nudged on the Big edge ride (the brief names only the gain nudges and the press there).
- **The slow-end roll-over's own physics** was not taken apart term by term (the hull's roll answer against the ankle
  and the twist at 1–4 m/s). The traces show what happens, not which force fails first.
- **§5.2's onset, rms and twist readings** were added after the first rows and are not registered.
- **Nothing was served, and no default, bound or motor changed.**

## 13. Where everything is

- **This folder** (`docs/research/stability/slow-end/`):
  - `BRIEF.md`, `REGISTRATION.md` and this README;
  - `slow-probe.ts` (the probe);
  - `tools/`:
    - `press.py` (the press table);
    - `queue.py` (the 12 processes);
    - `split.py` and `label.sh` (the report's labels);
    - `same.py` (controls 1–2);
    - `verdict.py` (§3, §4);
    - `trace.py` and `window.py` (§5.1, §5.3);
    - `onset.py` and `twist.py` (§5.2);
  - `out/` (every reader's output, the press table and the queue log).
- **The raw rows:**
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38f/`:
  - `runs/g1/`, `runs/g099/` and `runs/g101/` (`med_s{1,2,3}.jsonl`, `big_s3.jsonl` and their logs; one file per
    process, every variant's rows in it);
  - `split/<group>-<variant>[-e|-l]/` (the report's layout, `rides.jsonl` its labels);
  - `bin/` (`slow-probe.mjs` and `stability-report.mjs`, bundled from `80aa73ac` plus the probe at `2c5459ee`; `src` is
    `a5f71279`'s);
  - `press.json`, `queue.log` and `out/`.
- **Recompute:**
  - `python3 -I tools/split.py runs/<g> split` for each group, then `zsh tools/label.sh split`;
  - `python3 -I tools/verdict.py split runs`;
  - `python3 -I tools/same.py split/g1-today <38d>/full-off med`;
  - `python3 -I tools/onset.py runs`.

## 14. The coordinator's review

*Claude Opus 5.5, the surfer track's coordinator, 2026-12-02, about 02:25 UTC. I checked the round with my own readers,
which read only the raw rows and none of the builder's tools. They are copied with their outputs to `review/`
(`r38f.py`, `r38f2.py`, `r38f4.py`; `r38f3.out` is the Big edge trace and the base run's 8 s ranges).*

### 14.1 What I reproduced

- **The controls (§2.1).** My reader compares the probe's base rows with the reference reports. The 5 s window includes
  the frame of the `h5` marker, as the report's own window does.
  - Today's rows against 3.8d's `full-off`: 45 of 45 rides (Medium 39, Big s3 `none:left` 6) and 8,732 of 8,732 `f` rows
    are identical.
  - Braced's rows against 3.8a's `full-on`: 45 of 45 rides and 8,567 of 8,567 rows.
- **The labels.** I compared all 412 labels the report's code wrote in `split/` with my own, read from the raw rows.
  Standing, falling, the fall's time and the lowest reserve all agree. The cause is the report's own (it uses the twin),
  so I did not recompute it.
- **The per-ride table (§3) and the verdicts (§4)** reproduce cell for cell.
- **The Medium falls (§4.1)** reproduce:
  - **The base run:** today 14 (his way 0); braced, `bd05` and `bd1` 16 (2) each.
  - **Each `ankleGain` nudge:** 14 against 16.
  - **His way with the press moved:** 0 against 1 (one frame earlier) and 0 against 2 (one frame later).
- **The pooled reading (§4.2)** reproduces.
  - His way has 0 balance falls today against 9 with braced, of 65 ride-runs each. 40 against 31 last 5 s.
  - All 65 pairs fall by 8 s. Braced falls 0.217 s sooner (median), sooner on 46 pairs, later on 14, at the same time
    on 5. The registered −0.25 s line is missed, so "partly" stands.
- **The slow end (§5.2)** reproduces.
  - The onset of the topple: braced −0.267 s against today (sooner on 44 of 45 pairs), at +0.69 m/s more speed.
  - **The reading does not hang on its 5° threshold.** At 10° it is −0.217 s, sooner on 45 of 45, at +0.64 m/s.
  - The lean carried, |bank| rms over tS 2.5–3.5: ×1.17 (larger on 34 of 45).
  - The active twist torque (`twAct`), rms over tS 3.0–4.0: ×2.35 (31 of 40). The twist's angle: ×1.04 (21 of 40).
- **The traces.** The s2 w11 window (§5.1) and the Big edge ride (§5.3) reproduce. The raw rows carry `twA` in radians;
  the README quotes degrees (0.53–0.71 rad is 31–41°).
- **Finding 5's citation of 3.8b** matches `agile-compress/README.md` at `63f2979a` (lines 210–213).
  - D1 holds `med:s1:w6:hisway` to +5.02 s (the report counts that as a fall).
  - D1 lasts `med:s2:w11:hisway` and fixes both reserve drops.
  - D1's `big:s3:w6:none:left` still falls (+2.65 s).

### 14.2 Corrections and context

1. **The 8 s fall ranges in §5.2 are the base run's.** Today's 8 go over at 5.10–6.50 s, braced's 6 at 5.08–6.63 s. Over
   all five runs the ranges are 5.08–6.50 s (40 rides) and 5.08–6.67 s (31).
2. **The twist torque is not settled by these rows.** Finding 5 reads braced's ×2.35 torque "for the same twist angle"
   as the balance working against a stiffer twist than it pictures. Part of the ×2.35 goes with braced's larger lean in
   that window: the torque grows with the bank in both (on s2 w11, braced 7 N·m at 5° of bank and 51 at 36°; today 10
   at 9° and 59 at 52°). Part of it does not:
   - per pair, braced's torque per unit of lean (rms over rms) is ×1.77 (larger on 29 of 40);
   - the pooled slope of torque on bank points the other way (today 1.81, braced 0.88 N·m per degree).

   So the torque is not a simple function of the lean, and these rows cannot say what it means for the picture.
   Finding 5 stays an inference. Its one piece of support is 3.8b's single D1 run.
3. **Context the README does not give.** The slow end lies where the balance's picture of the board is known to be out of
   its range:
   - his address carries `plantFloor=6` (3.5v: the balance's loop ran unstable below a 4.5 m/s schedule after a slow
     stand), so at 1–3 m/s the balance designs for the board at 6 m/s;
   - below `PLANING_DROP` (3 m/s) the board leaves the plane, and the stick's lean cap is exactly 0 (the consult log's
     early entries on the planing latch);
   - 3.6a part 2 (2026-11-25) identified no picture of the slow board from the game's own ticks that passed its own
     controls, so the gain lock stays at 5–8 m/s. Its dispatch already named this fall: after the stick is released,
     the board drops below about 4 m/s and rolls out, with the ankle range unused.

   So the slow-end roll-over is today's as well as braced's. It belongs to that known gap, not to the braced legs alone.
4. **Rule 5.** His bar reads "In compress the surfer should not fall in the lower speed of getting positioning in a wave"
   (100 %, not fewer). §5.2 shows that every his-way Compress ride on Medium goes over at 1–3 m/s once the wave leaves
   it, today too. That regime is the end of the ride, not the start. Whether his bar covers it is his reading. I tell
   him; I ask nothing.

### 14.3 The verdict

- **The round answers its question.**
  - Braced's losses on these rides are real, not luck. `med:s1:w6:hisway` and `big:s3:w6:none:left` fall under every
    nudge, and `med:s2:w11:hisway` under 4 of 5.
  - The damping's size (0.5 and 1) does not move them.
- **Every design built on the braced legs therefore misses rule 9's lines 3 and 4 on these rides** until something
  changes them, or until Vicente makes braced the default and the baseline moves with it. That is his open ruling,
  which this round informs.
- **Two mechanisms, both small.**
  - On Medium: the slow-end roll-over that today also has, started about a quarter second sooner.
  - On Big: tall's return after the release, with the braced twist holding the board on its rail where today's swings
    free.
- **Nothing was served.** No default, bound, motor or baseline changed.

### 14.4 What follows

- **His ruling on braced as a default** now has its evidence for the slow rides. I put it to him in the morning as one
  question, with this round's numbers beside the Big gains (Big balance falls 52 against today's 77; Compress 9 against
  19; Crouch 6 against 20, from 3.8a's full report).
- **No new round on the slow end now.** D1 under these nudges and a slow-board picture stay open. A slow-board picture
  would meet 3.6a part 2's finding first.
