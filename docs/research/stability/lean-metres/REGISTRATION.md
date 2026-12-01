# 3.8d registration: the lean in metres, its return, and the dip

*Builder: Claude Opus 5.5, high effort. Written 2026-12-01, 20:03–20:10 UTC, after the code was built and its unit
tests passed, and **before any bench row of this round was read**. Committed before the first run starts.*

## 0. What was read before this was written

- **No ride of this round.** The only numbers seen are the design's own (no ride): the balance's steady turn per stance
  (`steady-metres.ts`, below) and a flat-water unit test's ride (`src/physics/leanMetres.test.ts`), which slows to
  about 5 m/s and falls by 2.2 s in every arm; it was used to check the code paths only.
- **The balance's steady turn at the stick's full lean (50°)**, `steady-metres.ts`, the design at the knots, rail 0.35
  rad, 9.5 m/s: the ankle torque it holds is 121.8 N·m tall, 108.5 in Compress (0.30 m), 97.0 in the tuck (0.45 m); its
  board roll 42.8 / 38.2 / 34.1°, its yaw rate 54.2 / 48.3 / 43.1 deg/s. **So the balance's own aim already asks the
  deep stances for less moment, less roll and a slower turn for the same stick.** Scaling the deep lean by the moment
  ratio (Compress 1.12, the tuck 1.26 here) gives the deep steady turn tall's board roll and yaw rate within 0.2 %:
  the model, too, answers the same moment with the same board.
- **The moment ratio by speed** (`momentRatio`, Compress / tuck, rail 0.25): 1.00 / 1.00 at 4–5 m/s, 1.05 / 1.10 at
  6–8 m/s, 1.17 / 1.34 at 9, 1.11 / 1.23 at 10, 1.15 / 1.31 at 11, 1.19 / 1.39 at 12. At the slow end it is 1 (nothing
  changes there).

## 1. The design and where it enters

**The lean asked, converted for the deep stances.** `AttachedRider.predictiveBank` hands the balance
(`PredictiveController.tick`) the lean asked; from it the balance builds its whole steady turn (the board's roll, the
body's bank, the yaw rate, the ankle's rest, the commands), and its feedback drives the body toward it. With
`?leanMetres=…`, while Compress or the crouch is held, the lean handed over is the stick's lean × k (blended by the
stance's ask); tall's is unchanged. The schedule's rail stays the stick's (tall's moment, tall's rail).

**Why there.** The chain is aim → commands → e and cPA → M → rail → yaw. The steady turn is the aim; its ankle torque is
the moment it plans to put on the board. 3.8c measured that the deep body leans as far as tall in angle; the steady-turn
table above shows the aim itself asks the deep body for 11–20 % less moment. Entering at the aim changes the reference
and the feed-forward together, so the commands are a coherent turn of the balance's own model, not a bias on top of it.
The other entries were set aside: the design's weights change the gains for every disturbance, not only the turn; a
plan (rule 10) is a further layer whose need this round can show or not.

**The arms (each off by default, pinned off online):**

| arm | switch | k |
| --- | --- | --- |
| **M**, the moment | `leanMetres=moment` | the ankle torque tall's steady turn holds per unit lean over this stance's (`momentRatio`): about 1.06–1.17 in Compress, 1.13–1.35 in the tuck at the bench's 9–10.5 m/s; 1 below 5 m/s |
| **H**, the height | `leanMetres=height` | 0.846 m / the leg's length now: about 1.57 in Compress, 2.2 in the tuck (3.8c's "1.5× and 2.1×"); the total held within the cap the speed allows (64° at 9.5 m/s), so at the bench's speeds the cap binds |
| **M-r**, **H-r**, the return | `leanMetres=moment-stick`, `height-stick` | the same k; the added lean is (k − 1) × the smaller of the lean asked and the stick's own ask now, moved at the lean's own pace (80°/s). Let the stick go and the added lean goes first; the rest comes back as today's |
| **D**, the dip (diagnostic, never served) | `turnDip=on` | Compress let go for 0.25 s as the stick leaves its deadband, then pressed again (Compress only) |

**The return in M and H** follows the lean asked down: the deep ask is k × the stick's lean all the way back. In M-r and
H-r the return is designed apart: the extra lean is withdrawn first, so the deep body is asked to come up sooner than
the lean it was given.

## 2. The runs

*Probe `metres-probe.ts` (3.8c's `lean-probe.ts` with the two switches in `RIDER_KEYS` and four read-only `o` fields),
bundled from this registration's commit. Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3, `PERIODS=12`, his address
`&cueLater=on&plantFloor=6&flows=three&legTwist=braced` plus the arm's switch, the full stick ±1 from tS 1.0 for 1.0 s,
hold to tS 5.0. Rows to `<this scratch>/38d/runs/<run>/big_s<seed>.jsonl`.*

- **The arms' runs ride the deep scripts only** (`compress:left|right|straight`, `crouch:left|right|straight`, `twin`
  for the labels). Tall is unchanged by construction (the factor is 1 unless Compress or the crouch is asked; the unit
  test checks tall frame for frame in every arm). **Check:** M's seed 1 also rides `none:left,none:right`, which must
  equal braced's rows (3.8a `fix-braced`) row for row. The arms' tall is then braced's.
- **The control** `ctl-braced`: this probe, `&legTwist=braced`, no new switch, every script; must equal 3.8a's
  `fix-braced` row for row (the new `o` fields left out).
- **The long turn:** `TURN_FOR=2.0`, `HOLD=6`, braced (every script) and the chosen arm (deep scripts). The falls, H by
  tS 3.0 (tS 1.0 → 3.0), the falls after the release (fellAt > 3.0).
- **The full report** with the chosen arm's switch, and the switch-off full report (controls), before the hand-back.

**Readers** (`tools/`, from 3.8c's, paths moved to this scratch; read-only on the old rows). H is the board's heading
change toward the steer, tS 1.0 → 2.5 (the `o` row's `hdg`), paired over rides up at 2.5 in both. Balance falls by the
report's own cause rule (`stability-report.mjs --mode full --only big --reuse`). **Inside the steer:** fellAt ≤ 2.0
(the 1 s bench), ≤ 3.0 (the long turn); **after the release:** later.

## 3. The lines

**Rule 9, on the 36 Compress turns paired with today (3.6z's switch-on rows):** 1. balance falls ≤ 9; 2. the paired H
median ≥ 0; 3. no ride lasting today falls; 4. no group of the full report with more balance falls than today.

**Reported beside them (registered, not rule 9):** Compress's H against braced and its gap to braced's tall (−13.2°);
Crouch the same; the falls inside and after the steer; the long turn; Medium his way and the slow-end rides
(`big:s3:w3`); the straight rides; the test wave (from the full report).

**The traps:** fewer falls by turning less does not pass; more turn with more falls is a trade, reported as a trade.

**The chosen arm** (for the long turn and the full report), by this rule, fixed now: among M, H, M-r and H-r, the arm
that meets the most of rule 9's lines 1–3 on the bench; ties broken by fewer Compress balance falls *after the release*,
then by the larger Compress H against braced. If none meets line 1, the one with the fewest Compress balance falls.

## 4. Predictions (before any row)

| run | Compress: balance falls (in / after); H vs braced; gap to braced's tall | Crouch: falls; H vs braced | mechanism |
| --- | --- | --- | --- |
| M | 8–12 (0–1 / rest); +1 to +4°; −9 to −12° | 6–11; +2 to +6° | Compress M at tS 1.5–1.75 +5 to +12 %; e +0.5 to +1.5°; the rail by 2.0 +1 to +4° |
| H | 10–16 (0–2 / rest); +4 to +10°; −4 to −10° | 10–20; +5 to +12° | Compress M at 1.5–1.75 +15 to +30 %; the body over its deck 1–4° more; more falls after the release |
| M-r | M's falls after the release −0 to −2; H within 1° of M's | within 2 of M's | the deep ask at tS 2.1 lower than M's by 3–6° |
| H-r | H's falls after the release −1 to −4; H within 2° of H's | within 3 of H's | the deep ask at tS 2.1 lower than H's by 8–15° |
| D (Compress) | 6–12; −1 to +3°; −10 to −14° | — | the feet's load at tS 1.75–2.0 +30 to +120 N against braced |
| `ctl-braced` | equal to 3.8a's `fix-braced`, every f, o, w row (the new fields left out) | | |
| M, seed 1, tall | equal to braced's tall rows | | |
| long turn, braced | Compress 10–18 balance falls, most after the release; tall 12–20 | | |
| long turn, the chosen arm | Compress falls within ±4 of braced's long; H by 3.0 +1 to +8° | | |
| rule 9 | M: line 1 borderline, line 2 met (braced −0.78 against today; +1 to +4 more), line 3 0–1 lost; H: line 1 missed | | |

**Which way I expect it to go:** M turns a little more at about braced's falls; H turns clearly more and falls more after
the release (3.6u's B, 3.6w); the `-stick` return removes some of those. I do not expect any arm to close the gap to tall
fully: 3.8c put about 4° of the 13° in tall's drop, which no arm here reproduces except D.

## Addendum 1, 2026-12-01, about 20:05 UTC (before any bench row was read): the owner's answer

Passed on by the coordinator. Asked "Did the wobble come right after a turn?" about his ride of 3.8b's D1, Vicente
answered "After a turn" (2026-12-01, about 20:00 UTC). It agrees with his recording (the reserve swings from early in the
turn; the wipe-out comes about 1 s after it) and with the bench (braced Compress: 0 balance falls inside the steer, 9
after). **So the return after the release is half of the design.** The `-stick` arms are the return designed with the
lean, and they are judged as arms, not as a guard: the falls after the release are reported separately on the 1 s
bench and on the 2.0 s long turn for every arm.

## Addendum 2, 2026-12-01, about 20:40 UTC: a second return, after M, H, M-r and H-r were read

**Read before this:** the 1 s bench of M, H, M-r and H-r (`out/arms-*.out`, `out/mech-M.out`, `out/mech-H.out`). Not
read: D, `ctl-braced`, M-tall, the long turns.

**What they showed.** M and H turn the deep stances more (Compress +3.7° and +10.6° against braced) and fall more after
the release (Compress 10 and 13, braced 9; Crouch 14 and 14, braced 6). The `-stick` return does not change that
(M-r 11, H-r 13). **The traced cause** (H s2 w6 Compress left; M s1 w6 Crouch left; `tmp/one2.py`): at the release the
lean asked is still 63–68° while the body is at 41–51°; the ask eases down at the lean's pace and stays above the
body's bank until about tS 2.2, so the balance keeps leaning the body in (the ankle's rest toward the turn, +2 to +6°)
for about 0.2 s after the stick is let go; the moment grows to 100–130 N·m, the board goes over its rail (roll 45 → 90°,
yaw rate 50 → 150–270 deg/s) and the pair rolls over together. Taking out the added lean first (`-stick`) lowers the
ask by 3–15°, still above the body. Braced has the same order with a smaller ask (50°, the body at 27–32°).

**The second return, `-body`** (`?leanMetres=moment-body|height-body`, built after that read, before any of its rows):
once the stick itself (before the speed's cap) asks less than the lean asked, and a deep stance is held, the lean sent
to the balance is never more than the body's own lean as the balance predicts it now (`predicted` bank), or the stick's
own ask if larger. So the balance stops pulling the body in at the release, and the lean comes back from where the body
is. While the stick holds the lean it is the plain arm, frame for frame (unit test). Tall is unchanged.

**Runs:** Mb and Hb, the same bench as M and H (the deep scripts and the twin), the probe bundled from this addendum's
commit (`bin/probe2.mjs`).

**Predictions:**

| run | Compress: balance falls (in / after); H vs braced | Crouch: falls; H vs braced |
| --- | --- | --- |
| Mb | 7–10 (0 / rest); within 1° of M's +3.7° | 8–12; within 1.5° of M's +3.4° |
| Hb | 9–12 (0–2 / rest), the after-release falls 2–4 fewer than H's 11; within 2° of H's +10.6° | 9–13; within 2° of H's +6.3° |

**The chosen arm's rule (§3) now reads over M, H, M-r, H-r, Mb and Hb**, unchanged otherwise.

## Addendum 3, written 2026-12-01 20:54 UTC (before D's rows were read): the owner's ride of the dip

Passed on by the coordinator (his ride's time as passed on: about 21:00 UTC). Vicente tried 3.8c's dip by hand (on the braced legs or on D1): he let go of R2 just before
the steer and pressed it again about 0.2 s into the turn. His words: "it does increase but also makes it more unstable
because of the quick stance change". In his hands the dip turns more and costs stability; the bots' CF-D (+1.9°, 7
falls against 9) does not match his feel on stability. **So:** D stays a diagnostic only, never served. Its report
gives its turn and its stability plainly, and lists any fall that starts at the stance change (the 0.25 s rise from the
stick's start, and the press after it: tS 1.0–1.6 on the bench). The main line is the lean in metres with no change of
stance, and the return after the release.

## Addendum 4, written 2026-12-01 21:28 UTC: the chosen arm, and what runs next

**Read before this:** the 1 s bench of every arm (M, H, M-r, H-r, Mb, Hb, D; `out/arms-*.out`), the controls
`ctl-braced` (106,189 of 106,189 rows equal) and M-tall (6,728 of 6,728), and the braced long turn (`out/arms-braced-long.out`).
Not read: any long turn of an arm, any full report.

**The chosen arm by §3's rule** (the most of rule 9's lines 1–3 on the bench; ties by fewer Compress balance falls
after the release, then the larger Compress H against braced): M, M-r, Mb and Hb each meet two lines; the fewest
after-release falls among them is **Mb** (8, against M 10, Hb 10, M-r 11). So Mb rides the long turn and the full
report, as registered. **Mb meets line 1 by turning little more than braced** (+1.0° against braced, −2.9° against
today: line 2 missed), so it is reported against the brief's first trap, not as progress.

**Added, not chosen by the rule:** M (the plain moment arm: lines 2 and 3 met, line 1 missed by one fall, +3.7°
against braced) also rides the long turn, and its full report runs if the time allows, so that the agility arm has its
line 4 too.

**Predictions:**

| run | Compress: balance falls (in / after the 2 s stick, i.e. ≤ / > tS 3.0); H by 3.0 vs braced-long | Crouch: falls; H vs braced-long |
| --- | --- | --- |
| Mb, long | 16–22 (7–10 / rest); +0 to +4° | 16–22; −2 to +3° |
| M, long | 18–26 (8–12 / rest); +3 to +8° | 18–26; +2 to +7° |
| Mb, full report | line 4: Medium his way within 1 of braced's (2); Big Compress 6–10 | |
| M, full report | line 4 missed on Medium as braced; Big Compress 8–12, Crouch 10–16 | |
