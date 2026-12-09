# Round 3.9j, the turn round: results

Registered in [REGISTRATION.md](REGISTRATION.md) (§0–§11 before any row, §12 the amendments before phase 2). Phase 2 ran
from 02:36 UTC on 2026-12-09, on the merge `56ee4672` (bundles built from `4985bc37`; the later commits on this branch
touch docs and tools only). Tags: **[M]** measured from the rows, **[I]** inferred. Every claim names its bench, seeds and
base. Raw rows, logs and bundles stay in the round's scratch; the reader outputs quoted here are in [`runs/`](runs/).

Water: Canyon B, Big, `barBreak=vb`, seeds 1–3 (held-out 4–5 where gated), `PERIODS=12`. His address throughout:
`?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb`
(below: **BASE**). Times are seconds after the first standing frame (tS); the stick goes on at tS 1.0; on the reversal
benches it crosses to the other side at t_rev (tS 2.0 on rb1 and hw, tS 3.0 on rb2).

## 1. The answer in short

- **No arm of parts A or B passes its stability lines on seeds 1–3** [M]. Each fails S2 (a ride lasting with the base
  falls with the arm) on a bench of its own; A2, X2, X2r and X1 also fail S1 (a) on the bench.
- **A1 (`&reverseDip=sink-pace-compress`) is the one agility gain without a broad stability cost** [M]: Compress's board
  turns back 0.30 s sooner after a reversal (rb1, paired median, n 19; 0.20 s on rb2, n 8), the heading the new way 1 s
  after the reversal is +16° (rb1) and +19° (rb2), and the peak yaw the new way doubles (21 → 47 deg/s, rb1). It loses
  3 distinct lasting rides over its benches against 2 gained, and its Compress survivors are 0.2–0.4 m/s slower at tS 5.
- **A2 (`&entryPace=pace-compress`) turns in faster and falls sooner** [M]: H(2.5) +10° on b1 and b2 (16 of 16 pairs
  up on b1), but 19 against 18 balance falls on b1's Compress turns, 7–14 falls 0.25 s or more sooner per bench, and
  Compress steers 0.1–0.8 m/s slower.
- **X2 and X2r (the stance 10 cm forward with the early release) are worse on every stability line** [M]: 17 lasting
  rides lost on e1, 17–18 on the step reversal bench, 26–44 sooner falls per bench. The forward stance holds the rail
  after the release (+14° at REL + 0.4 s on e1, 21 of 21 pairs) and the roll-overs at the release go 10 → 16.
- **X1** (the early release on today's stance) fails S1 (a), S2 and S4 on e1 [M] (19 against 17 balance falls; 3 lasting
  rides lost, 1 gained) and adds no turn (G1 +1.4°); on e2 and ehw it loses none but falls sooner (4 and 6 rides).
- **Part C** (the line on the face): <C>.

## 2. Controls [M]

| control | what | result |
| --- | --- | --- |
| K0 | the report's own `big:s1` ride process on `vb` against W1b's `big_s1.jsonl` (`hold_report.py verify`) | 13511 of 13511 rows identical; W1b's `vb` report stands as A0's (`gate-A0-vb` skip) |
| K1 | entry probe built from the base tree `fc29f773` against the merged build, b1/A0 seed 1 | 69435 of 69435 rows equal (`same.py`); of 73230 lines only `spinUp` and `seconds` (wall clock) differ |
| K3 | the probe without the tap against part A's b1 seed 1 (with the tap) | A0, A1, A2: 69435 / 69435 / 69120 rows, all equal |
| — | A0 alone (K1) against A0 among three variants (b1 s1) | 69435 of 69435 equal: variants on the same water do not disturb each other |
| — | X1's own X0 (`x1e1`) against part B's X0 (`e1`), seeds 1–3 | 254884 of 254884 equal |
| tap | stands at the probe's `standSea`; the tap's speed against `f.vG` (2e-3) | all 21 bench files pass (e.g. b1 s1: 216 stands, 2682 frames) |
| match | rides standing at the same `standSea` in arm and base (§7) | every bench 100% (228/228, 152/152, 95/95, 57/57); no arm moved the stand |

K2 (the quick report on the default build against `baseline-quick.json`): <K2>.

## 3. Part A (step stick, against A0)

### A1 `&reverseDip=sink-pace-compress`

**What changed and its switch:** at the stick's reversal only, with Compress held, the legs sink half a rung and the
lean's pace doubles for the reversal (3.8t; `PhysicalMode.ts`, `reverseDipSwitch`); off by default, pinned off online.

- **Rides with no reversal are unchanged** [M]: on b1 and b2, and on hw's `hisway`, `hisway:left`, `hisway:right` and
  `twin`, every f, w, b and r row, the stand and the summary equal A0's (b1 250157 of 250157 rows; hw 80330 of 80330);
  the o rows differ only in the new `rv` read-out, all zeros, present only with the switch on.
- **S1:** on the bench (b1) 18 = 18 (15 = 15 at ≥ 3.5 m/s). The report's Big group has no reversal script (its
  `hisway` is steer 0, `stability-ride.ts:75`), so A1's report equals A0's by construction [M, from the rows above and
  the script]: S1 (a) is met (18 ≤ 18) and (b) is not (18 > 9) — "no worse than `vb`". S3 was not run for that reason
  (`gate-S3-A1`, `gate-dry-A1` skip).
- **S2 fails** [M]: rb1 loses `s3:w6:compress:revR` (balance, 2.53 s, vW 8.0 m/s 0.25 s before) and gains 2
  (`s2:w12:compress:rev`, `s3:w13:compress:rev`); rb2 loses `s2:w5:compress:rev` (to the wave, 4.48 s); hw loses
  `s3:w6:hisway:revR` (2.53 s) and `s3:w7:hisway:rev` (6.03 s). hw's reversal rides largely repeat rb1's Compress
  reversals (the coordinator's check: through tS 5, seed 3 has 6 of 6 identical, seed 1 4 of 6), so `s3:w6 revR` is one
  ride lost on two benches: **3 distinct rides lost, 2 gained**.
- **CLAUDE.md's rules** (matched rides): balance falls 0.25 s or more sooner 4 (rb1), 5 (rb2), 7 (hw); lowest reserve
  down by more than 0.10 on 1 ride per bench. Compress reversal balance falls 18 → 17 (rb1), 28 → 28 (rb2), 26 → 28 (hw).
- **G3, faster** [M]: Compress board turn-back, paired median −0.30 s (rb1, n 19), −0.20 s (rb2, n 8), −0.30 s (hw,
  n 19); ground track −0.32 s (rb1, n 29), −0.22 s (rb2, n 11); no stance slower (None, Crouch, Snap 0).
  hw's G3 summary line prints `- s` because `turnback.py` keys the verdict on the stance `compress` while his way's group
  is labelled `compress (his way)` (a reader label, left as registered; the group line holds the number).
- **G2 after the reversal:** the board's heading the new way, from `o.hdg` (H(t_rev + x) − H(t_rev)), paired: +0.7° at
  +0.5 s and +16.2° at +1.0 s (rb1); +1.9° / +18.6° (rb2). The coordinator's yaw integral gives −0.5° / +15.7° (rb1),
  +1.5° / +14.5° (rb2). Either way the gain comes after the first half second. Old-way run-on 20 → 16° (rb1).
- **V1 missed at tS 5 only** [M]: Compress reversals' vW −0.36 (rb1 `rev`), −0.22 / −0.28 (rb2); tS 3–4 within
  −0.06. Survivors' speeds (a ride that falls drops out).
- **Peak yaw the new way** (reported): 21 → 47 deg/s (rb1), 35 → 61 (rb2).
- **Gates:** `gate-C-A1` and `gate-H-A1` were written **skip by me** (fails S2) and **opened by the coordinator**
  (05:39 UTC) as evidence runs, not as a pass: do the loss and the gain repeat on seeds 4–5, and does the quicker turn
  back keep speed and the line on the face. Results in §5 and §6.
- **Address to ride:** BASE + `&reverseDip=sink-pace-compress`.

### A2 `&entryPace=pace-compress`

**What changed and its switch:** at the stick's onset from centre, Compress only, the lean's pace doubles for the entry
(3.8v; `entryPaceSwitch`); off by default, pinned off online.

- **G1 faster** [M]: Compress H(2.5) +10.2° (b1, 16 of 16 up), +10.3° (b2, 14 of 16); H(1.5) +1.5°, H(2.0) +4.6° (b1);
  peak yaw toward 33 → 42 deg/s. Other stances unchanged (0.00).
- **S1 (a) fails on the bench** [M]: b1 19 against 18 balance falls (17 against 15 at ≥ 3.5 m/s; 17 against 15 at 4.0);
  b2 27 against 28.
- **S2 fails:** lost b1 1 (`s3:w6:compress:right`, 2.48 s), rb1 2, rb2 1, hw 2; gained b2 1.
- **S4 / CLAUDE.md:** balance falls 0.25 s or more sooner: 7 (b1), 7 (rb1), 7 (rb2), 14 (hw), 8 (b2); on b1 they come
  0.3–2.2 s sooner at vW 2.5–12 m/s; reserve drops 1–2 per bench.
- **G3 not faster:** 0.00 (rb1), +0.07 s (rb2).
- **V1 missed:** Compress steer vW −0.12 / −0.16 / −0.15 at tS 3 / 4 / 5 (b1); −0.16 / −0.81 at tS 3 / 4 (b2).
- **Address:** BASE + `&entryPace=pace-compress`.

## 4. Part B (eased stick, EASE 0.3, against X0)

**The ease's own effect** (e1/X0 against b1/A0, same water) [M]: equal through tS 1.5 (H(1.5) 0.00 on every stance);
H(2.5) −3.8° on Compress (21 of 21 down) and −3.3° on None; S1 17 against 18 (17 against 15 at ≥ 3.5 m/s); 2 lasting
rides lost, 5 gained; 3 sooner (Snap).

### X2 `&exitEarly=x2` and X2r (X2 + `&reverseDip=sink-pace-compress`)

**What changed and its switch:** the stance 10 cm forward from the stand on every ride, and, with Compress held, 3.9d's
release back starting once the stick drops below 0.7 of its held peak (3.9e; `exitEarlySwitch`); off by default, pinned
off online. X2r adds A1's reversal dip.

- **X2r equals X2 on single steers** (e1, e2, ehw: the same counts to the ride) [M].
- **e1:** S1 18 against 17 (18 against 17 at ≥ 3.5); S2 17 lost (None 9, Compress 4, Crouch 3, and one Snap straight ride to the wave), 11 gained (mostly Snap); 26
  sooner; 22 reserve drops; G1 +7.0° (18 of 18 up), "faster", but Snap's median below 0; V1 Compress steer vW −0.27 at
  tS 3, straight Compress −0.19.
- **e2:** S1 30 against 27; lost 7; 43 sooner; V1 −2.81 at tS 4.
- **ehw:** lost 0, gained 3; 16 sooner; V1 −0.1 to −0.26 at tS 3–4.
- **Step reversal against A0:** rb1 lost 17 (X2r 18), 17–18 sooner; G3 slower (Compress +0.04, Crouch +0.07, None
  +0.18 s); X2r's Compress −0.25 s with Crouch and None slower. rb2: lost 6, 44 sooner; Compress reaches the turn back
  on 0 of 38 rides (A0 10).
- **The exit read** (e1, Compress steers, X2 against X0) [M]: the rail toward the steer +4.6° at REL, +14.2° at
  REL + 0.4 s (21 of 21 up); the bank +12.7° at REL + 0.4; the feet's pressure moves back (N − S −0.07 at REL + 0.2, −0.13 at REL + 0.3);
  roll-overs at the release (balance falls REL … REL + 1.5 still banked ≥ 10° toward the old steer) 10 → 16; the act
  starts 0.05 s before REL (median) on 33 of 38 rides. [I] The forward stance keeps the board on its rail through and
  after the release.
- **Gates:** C, H, S3, dry skip; X1 go (X2 fails S2).
- **Addresses:** BASE + `&exitEarly=x2`; BASE + `&exitEarly=x2&reverseDip=sink-pace-compress`.

### X1 `&exitEarly=x1` (gated: X2 failed S2)

**What changed and its switch:** the early release on today's stance (no forward move); `exitEarlySwitch`.

- **e1** [M]: S1 19 against 17 (18 against 17 at ≥ 3.5); S2 lost 3 (`s1:w6:compress:left` 5.02 s, `s2:w12:compress:left`
  3.63, `s2:w12:compress:right` 4.82), gained 1; 4 sooner; 3 reserve drops; G1 +1.4° (22 of 26 up), not faster; V1
  Compress steer −0.20 at tS 3.
- **e2:** S1 27 = 27 (25 against 26 at ≥ 3.5); lost 0, gained 0; 4 sooner; G1 0.00 (the release comes after tS 2.5 on
  a 2 s stick); V1 Compress steer −0.16 at tS 4.
- **ehw:** lost 0, gained 1 (`s3:w6:hisway:right`); 6 sooner; V1 his way left −0.18 at tS 3.
- **Gates:** C, H, S3, dry skip (fails S1 (a), S2, S4 on e1).
- **Address:** BASE + `&exitEarly=x1`.

## 5. The held-out seeds 4–5 (A1, the coordinator's override)

<H>

## 6. Part C, the line on the face

<C detail>

## 7. Departures from the registration (findings, none fixed quietly)

- **The job order** changed at phase 2's start (the coordinator's fourth message): REGISTRATION §12.
- **The held-out gates were moved before part C** in `jobs.txt` (mine), so a part-C gate written later does not hold them.
- **K0 ran as the report's own ride process**, not as a report (one game process within the cap of 2).
- **S1's count is 38 Compress turns** on the bench (19 waves stood), as on W1b's report; the brief's 36 is today's wave.
- **`turnback.py`'s G3 summary line on hw** prints `- s` (the label `compress (his way)`); the per-group line holds it.
- **The coordinator's override of A1's C and H gates** (05:39 UTC): recorded as theirs; my skip texts are kept beside
  their reader.
- **X1 on the reversal bench** is in the held-out block (registered) but not in seeds 1–3 (registered); not run, since
  X1's held-out gate is skip.
- **The report's S3 for A1** is skipped by construction (§3), not by a failed line.

## 8. Predictions (REGISTRATION §11)

| | prediction | p | outcome |
| --- | --- | --- | --- |
| P1 | K0 equal | 0.85 | yes [M] |
| P2 | A1 cuts Compress turn-back by ≥ 0.1 s (rb1) | 0.5 | yes, −0.30 s [M] |
| P3 | A2 meets G1 on b1; faster | 0.7; 0.35 | yes; yes (+10.2°) [M] |
| P4 | A1 meets S1 (a) on the report | 0.6 | yes, by construction (equal to A0) [M on the bench rows, the report not run] |
| P5 | X2 meets S2 against X0 | 0.3 | no (17 lost on e1) [M] |
| P6 | C1: A0's held ψ on `vb` below 45° (p50) at ψ 50 and 60 | 0.75 | <P6> |
| P7 | C1 kinematic: fewer passes than today's water | 0.7 | <P7> |
| P8 | V1 holds for A1 on rb1 | 0.5 | no (tS 5 −0.36) [M] |

## 9. What remains

- The work order's C2 **from a real catch** (the S-line from the rider's own take-off): not in the brief, not run.
- His ride on A1 (the only arm with a turn-back gain): his feel decides whether 0.3 s sooner is worth one lost ride per
  bench and slower survivors at tS 5.
- <more>

## 10. What the numbers call for next

<next>

— Claude (*builder, surfer track*), 2026-12-09
