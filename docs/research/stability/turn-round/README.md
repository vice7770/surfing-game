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
- **Part C** (the line on the face, A0 and A1 by the coordinator's override) [M]: on `vb` and today's water the held
  line holds ψ p50 27.6–37.5° against the 50–60° asked, and passes W1 on 0 and 0 of 44 tall lines and 1 and 11 of 44
  in Compress (ψ 50°, 60°), as W1b found. A1 changes none of the passes and holds ψ 60° Compress at 32.7° (A0 32.2°):
  the quicker turn back does not let the bot hold 50–60°. The S-line (C2) as registered rides nothing: released from the
  placement, 44 of 44 lines end within 1.33 s (28 lose the board, 16 fall), before any turn, so V2 cannot be read.
  From a held line (C2b, the coordinator's follow-up) 38 of 44 reach the up turn, but from ψ 22°, and most fall in it;
  V2 for A1 against A0 is 0.00 on both waters (not met), the time above 0.3 of the face 0.16 (today) and 0.22–0.23 of 8 s.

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

K2 (the quick report on the merged build's default, `&cueLater=on&plantFloor=6&legTwist=braced`, against the project's
`baseline-quick.json`, read only, alone after W1b's pipeline): 26 rides from 27 processes; tw-catch 11 / 11 balance
falls, tw-ride 13 / 13; **regressions 0, improvements 0** [M] (`runs/k2-report.md`).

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
- **V1 missed, mostly at tS 5** [M]: Compress reversals' vW at tS 5 −0.36 (rb1 `rev`, n 7) and −0.19 (`revR`, n 6);
  tS 3–4 within −0.05 on rb1. **On rb2 the tS 5 miss rests on one ride per script** (−0.22 `rev`, −0.28 `revR`, n 1
  each), and at tS 4 A1 is faster there: +0.46 (`rev`, n 3) and +0.45 m/s (`revR`, n 5); rb2's tS 3 "miss" is a
  rounding −0.00 in vG. Survivors' speeds (a ride that falls drops out). The budget behind rb1's loss is in §12.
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

Run as the coordinator's evidence runs (§3), A1 and A0 in one process per bench and seed: b1, b2, rb1, hw (the
registered held-out set; rb2 is not in it). Every ride matched (b1 84, b2 84, rb1 56, hw 35 standing) [M].

- **b1, b2:** A1 equals A0 (no reversal): S1 3 = 3 (b1, 14 Compress turns), 12 = 12 (b2); nothing lost or sooner.
- **rb1:** lost 0, gained 1 (`s5:w15:compress:rev`, balance 4.85 s with A0); 2 balance falls 0.25 s or more sooner
  (`s4:w3:compress:revR` 3.57 → 2.77, `s5:w15:compress:revR` 5.00 → 4.73); Compress reversal balance falls 4 → 3.
- **G3 repeats** [M]: Compress board turn-back −0.31 s paired (n 12), ground track −0.37 s (n 13); heading the new way
  +1.1° / +14.8° at +0.5 / +1.0 s; peak yaw the new way 22 → 48 deg/s; no stance slower.
- **hw:** lost 1 (`s4:w8:hisway:rev`, balance 6.63 s, after the 5 s hold of the other benches); 8 sooner, all but one
  after tS 4.7 (`s4:w3:hisway:revR` 3.57 → 2.77 repeats rb1's ride).
- **V1 missed again** on the Compress reversals: vW −0.14 / −0.18 / −0.28 at tS 3 / 4 / 5 (rb1 `rev`); his way's
  reversals the same.

So on seeds 4–5 the turn-back gain repeats at the same size, the stability cost is one lasting ride lost (hw, late)
against one gained (rb1), and the Compress survivors are again 0.1–0.3 m/s slower after the reversal [M].

## 6. Part C, the line on the face

Bot probe on Big seeds 1–3, `--rule vb`, gain 2.5, 12 periods, his address; today's water and `&flowW=kinematic`.
G4 is the held ψ and the full-lock share; W1's pass is at least 2 s standing with share ≥ 0.3 at ≥ 6 m/s over the
ground. The through-water speed here is the depth-mean flow's (W1b's definition), not the benches' (never compared).

**Controls** [M]: the probe copy with `--sline 0` against W1b's `vb-big-1.json`: 21 of 21 keys equal (3.9j's own keys
`extra`, `heldSteer`, `slines` and the wall clock aside). A0 with the S-line against that control: equal (the S-line
riders do not disturb the held-line bots). A0's held-line files against W1b's `vb-big-1/2/3.json`: equal on all three
seeds.

**C1, the held line (G4)** [M], 44 lines a cell:

| water | ψ | stance | passes A0 → A1 | held ψ p50 A0 → A1 (p10–p90, A0) | full lock (stick) A0 → A1 | ends A0 → A1 |
| --- | --- | --- | --- | --- | --- | --- |
| today | 50 | tall | 0 → 0 | 31.3 → 31.3 (13.8–44.2) | 37 → 37 % | balance 33, held 10 → same |
| today | 60 | tall | 0 → 0 | 37.5 → 37.5 (14.8–46.4) | 49 → 49 % | balance 43, held 1 → same |
| today | 50 | Compress | 1 → 1 | 27.6 → 27.6 (17.5–37.8) | 47 → 47 % | held 29, balance 14 → same |
| today | 60 | Compress | 11 → 11 | 32.2 → 32.7 (19.7–44.1) | 68 → 67 % | held 25, balance 18 → held 27, balance 16 |
| kin | 50 | tall | 13 → 13 | 26.5 → 26.5 (3.0–48.6) | 54 → 54 % | same |
| kin | 60 | tall | 21 → 21 | 26.3 → 26.3 (0.1–42.1) | 76 → 76 % | same |
| kin | 50 | Compress | 18 → 18 | 25.7 → 25.8 (14.9–42.2) | 59 → 58 % | held 32, balance 10 → same |
| kin | 60 | Compress | 29 → 29 | 28.6 → 29.1 (7.5–43.2) | 78 → 78 % | balance 7, lost board 2 → balance 9, lost board 1 |

A1's dip acts in Compress only, so the tall rows are equal by construction; in Compress
the held line's stick crosses only where the controller overshoots, and the dip changes 2–3 ends of 44.

**§4's case (the coordinator's reading: W, with the confound)**: A1 does not let the bot hold 50–60° (32.7° p50 at
ψ 60° Compress), so the case where an arm holds the line and the line still fails (pointing to the face, the wave
track's and his) is not reached in this round [M]. The kinematic flow passes more lines than today's water in every
cell (13–29 against 0–11), the reverse of P7.

**C2, the S-line: a finding about the registered drive** [M]. Placed as C1 (ψ 50°, Compress held, 5 m/s), the rider is
released (stick 0) from the first step. Its share of the face starts at 0.4–0.6, above the up turn's trigger (0.2), so
it rides released until it falls: on today's water 44 of 44 lines end by 1.33 s (p50 0.95 s; lost board 28, balance
16), with one up turn in all; on the kinematic flow 44 of 44 by 1.08 s (balance 29, lost board 15), no turn. The C1 bot
on the same crest, held at ψ 50° by its controller, is held 3 s on 3 of the first 5 crests of seed 1 (where the S-line rider lasts 0.03–1.00 s). A1's S-line rows
equal A0's (no turn is reached), so V2 is 0.00 and not met, uninformative. [I] A released board at ψ 50° on this face
does not hold; the S-line needs to enter its first turn from a held line (C1's controller until the first trigger),
or from a real catch (the work order's C2, not run). Not fixed here: a change to the registered drive is the
coordinator's call.

### C2b, the S-line from a held line (REGISTRATION §13, the coordinator's follow-up)

Run 07:59–08:40 UTC, `bot-probe.ts --sstart held` (`5f52d85d`), A0 and A1, today's water and the kinematic flow, Big
`vb` seeds 1–3, 44 lines each (`runs/c2b-*.out`).

**Controls** [M]: until the first trigger, the held start equals the C1 ψ 50° Compress bot on the same crest on every
dynamic field and the stick: ground, through, reserve, riding, the budget row and `st` against `heldSteer`, 1137–2259
rows a file, all equal, in all 12 files. The share and ψ differ by at most 0.030 and 0.41° against the bot's next row:
the S-line reads the face after its own step but before the water's next step, the bot at that next step (a read-out
timing, not a difference in the ride; the triggers use the bot's own read). The held-line bots of A0's three today files
equal W1b's `vb-big-1/2/3.json` (22 keys, only the new `sstart` differs).

**The lines** [M]:

| water | arm | standing at 1 / 2 / 3 / 4 / 5 s | ends | ground speed p50 at 2 / 3 / 4 / 5 s | time above 0.3: of 8 s; of the time standing | up turns: a line, length, heading change, speed kept (ground) | down turns: a line, length, heading change |
| --- | --- | --- | --- | --- | --- | --- | --- |
| today | A0 | 42 / 31 / 26 / 10 / 2 | balance 43, run ended 1 | 10.33 / 9.48 / 8.14 / 5.48 | 0.16; 0.42 | 1.3, 1.20 s, +23.6°, 0.90 | 0.7, 0.02 s, −0.9° |
| today | A1 | 42 / 31 / 26 / 9 / 3 | balance 42, held 8 s 1, run ended 1 | 10.33 / 9.46 / 8.18 / 6.31 | 0.16; 0.43 | 1.3, 1.20 s, +24.9°, 0.89 | 0.7, 0.02 s, −0.8° |
| kin | A0 | 42 / 42 / 31 / 14 / 9 | balance 43, run ended 1 | 8.38 / 8.76 / 8.28 / 7.37 | 0.23; 0.56 | 1.0, 1.20 s, +41.6°, 0.79 | 0.6, 0.23 s, −1.3° |
| kin | A1 | 42 / 42 / 31 / 15 / 9 | balance 41, held 8 s 2, run ended 1 | 8.38 / 8.76 / 8.12 / 6.99 | 0.22; 0.54 | 1.1, 1.20 s, +40.2°, 0.81 | 0.7, 0.18 s, −1.2° |

- **The held start reaches the turn**: 38 of 44 lines trigger the up turn (share below 0.2) at tS 1.64 s p50 (today;
  2.18 s kinematic). But the held line has decayed by then: ψ at the trigger is 22° p50 (−12° to 25°, p10–p90), not 50°
  (C1's held ψ, above).
- **The up turn runs to its 1.2 s limit** (length p50 1.20 s; the share above 0.6 rarely comes) and turns the board
  +24° (today) or +42° (kinematic) toward the crest, keeping 0.90 (today) and 0.79 (kinematic) of the ground speed.
  ψ at its end: 41° p50 today, 65° kinematic.
- **The down turn is not ridden on today's water**: it ends on its first steps (0.02 s p50) because ψ is already 50° or
  less when it starts (the rule's end), so the rider is released. On the kinematic flow it lasts 0.2 s.
- **Where the lines fall**: 26 (A0) and 28 (A1) of 44 in the up turn on today's water, 12 and 10 in the down turn or
  released after it, 6 in the held start; end time p50 3.27 s (A0), 3.35 s (A1). Only 1–2 lines in 44 reach 8 s, all A1's.
- **V2, A1 against A0 (paired by water, seed and crest)**: ground speed at 5 s 0.00 median on both waters (most lines
  have fallen in both: a fallen line counts 0), +1.00 m/s on the lines standing in both at 5 s today and +0.32
  kinematic; at 8 s no line stands in both; the time above 0.3 0.00. **V2 not met** (the median must be above 0).
  Paired end times: median 0.00 s; A1 later on 13 crests and sooner on 12 (today), later on 10 and sooner on 13
  (kinematic).
- [I] The S-line now measures something, but mostly the held line's own decay and the up turn's fall: the C1 controller
  at gain 2.5 lets ψ fall from 50° to ~22° before the face runs out under the board, and the up turn from there is a
  fall-prone 1.2 s climb. A1's dip acts only at the up turn's end (the stick crossing to −1), which most lines do not
  reach standing, so the S-line cannot separate A1 from A0 on this face.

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
- **C2b's control** compares the share and ψ against the bot's next row (§6): the two read the face at different water
  steps; every dynamic field is equal.
- **C2b's down turn** ends at once on today's water by the registered rule (ψ ≤ 50°); not changed.

## 8. Predictions (REGISTRATION §11)

| | prediction | p | outcome |
| --- | --- | --- | --- |
| P1 | K0 equal | 0.85 | yes [M] |
| P2 | A1 cuts Compress turn-back by ≥ 0.1 s (rb1) | 0.5 | yes, −0.30 s [M] |
| P3 | A2 meets G1 on b1; faster | 0.7; 0.35 | yes; yes (+10.2°) [M] |
| P4 | A1 meets S1 (a) on the report | 0.6 | yes, by construction (equal to A0) [M on the bench rows, the report not run] |
| P5 | X2 meets S2 against X0 | 0.3 | no (17 lost on e1) [M] |
| P6 | C1: A0's held ψ on `vb` below 45° (p50) at ψ 50 and 60 | 0.75 | yes: 27.6–37.5° on today's water, 25.7–28.6° kinematic [M] |
| P7 | C1 kinematic: fewer passes than today's water | 0.7 | no: more in every cell (13–29 against 0–11) [M] |
| P8 | V1 holds for A1 on rb1 | 0.5 | no (tS 5 −0.36) [M] |

## 9. What remains

- The work order's C2 **from a real catch** (the S-line from the rider's own take-off): not in the brief, not run.
- His ride on A1 (the only arm with a turn-back gain): his feel decides whether 0.3 s sooner is worth one lost ride per
  bench and slower survivors at tS 5.
- **The S-line through a whole S**: C2b (§6) rides the up turn but its down turn is cut at once on today's water (ψ is
  already ≤ 50°) and most lines fall in the up turn; V2 is 0.00, so the speed through a turn pair is still unmeasured.
  An S-line that starts its up turn from ψ near 50° (a stiffer hold, or the trigger at the first share below 0.2 only
  while ψ ≥ 45°) and ends the down turn by time, not by ψ, would; or the real catch.
- **S3** was not run for any arm: A1's report equals A0's by construction; A2, X2, X2r and X1 fail the bench lines.
- **rb2 on the held-out seeds** (not in the registered held-out set) and X1 on the reversal bench (seeds 1–3: not
  registered; held-out: gated off).
- **Medium and the test wave on `vb`** (not run, as registered).

## 10. What the numbers call for next

- **His ride on A1** (BASE + `&reverseDip=sink-pace-compress`, his settings' port): the only measured answer to the
  turn back, −0.30 s on seeds 1–3 and −0.31 s on 4–5, at a cost of 3 + 1 distinct lasting rides lost against 2 + 1
  gained and slower Compress survivors after the reversal (V1 at tS 5). His feel decides; the lines say not ready.
- **Why A1's survivors are slower** [I]: the dip and the doubled pace turn the board back sooner and harder (peak yaw
  ×2), and the extra yaw costs speed through the water within 2–3 s; a round could read the tap's budget per 0.25 s on
  rb1's Compress reversals (A0 against A1) to name the term (drag, rail, pump) before changing anything.
- **A2's faster entry** is bought with sooner falls at speed (S4 listing up to 12 m/s): not a candidate as built.
- **The forward stance (X2, X2r)** should not go further: it holds the rail through the release and adds roll-overs;
  the early release on today's stance (X1) adds no turn. Part B's question (exit sooner) is answered no for these arms.
- **The line on the face (G4)** is not reached by a quicker turn back: the bot holds ψ ~28–33° in Compress with or
  without A1. Per the coordinator's reading of §4 (case W, with the confound), the turn's authority, not the face, is
  what this round could test; it did not move. The next movement round on the line needs a held S-line (C1's
  controller into the first turn) to read V2. C2b (§6) did that and found the held line itself decays to ψ ~22° before
  the trigger, so the next S-line needs its up turn to start from ψ near 50°.
- **For A1, from C2b's reads (§12)**: its speed loss after the reversal is the water on the lowered body (~0.1 m/s, in
  the dip's second) plus hull drag and, on a few rides, a flatter line (by tS 5); its falls are either the doubled pace
  carrying the lean across too fast (within 0.5–1.4 s) or, 4 s later, a slow board rolling onto its rail. A variant that
  keeps the dip's turn back but not its speed cost would shorten the sink or keep the body higher [I, not tested].

## 11. Log entries, per arm

Each against its base on the same water, Big `vb`, seeds 1–3 unless stated; Compress is his stance.

| arm, switch | what changed | speed | turn rate | turn back | falls | verdict | address |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A1 `&reverseDip=sink-pace-compress` | at the stick's reversal, in Compress: the legs sink half a rung, the lean's pace ×2 | Compress reversal survivors −0.2 to −0.4 m/s at tS 5 (vW); −0.1 to −0.3 at tS 3–5 on seeds 4–5 | single steers unchanged; peak yaw the new way 21 → 47 deg/s | **−0.30 s** board (n 19), −0.32 s track; −0.31 s on seeds 4–5 | 3 distinct lasting rides lost, 2 gained (4–5: 1 lost, 1 gained); Compress reversal balance falls 18 → 17, 28 → 28, 26 → 28 | fails S2, V1; G3 faster; S1 (a) met by construction | BASE + `&reverseDip=sink-pace-compress` |
| A2 `&entryPace=pace-compress` | at the stick's onset, in Compress: the lean's pace ×2 | Compress steers −0.12 to −0.81 m/s at tS 3–5 | **H(2.5) +10°** (16 of 16) | none (0.00, +0.07 s) | S1 19 against 18; lost 1–2 a bench; 7–14 sooner | fails S1 (a), S2, S4, V1 | BASE + `&entryPace=pace-compress` |
| X2 `&exitEarly=x2` (eased) | stance 10 cm forward; the release starts at 0.7 of the stick's peak | −0.27 m/s at tS 3 (e1), −2.81 at tS 4 (e2) | H(2.5) +7° (e1), Snap below 0 | slower (+0.04 to +0.18 s, step reversal) | e1 17 lost, 26 sooner; e2 S1 30 against 27; rb1 17 lost | fails S1 (a), S2, S4, V1 | BASE + `&exitEarly=x2` |
| X2r (X2 + reverseDip) | as X2, with A1's dip | as X2 | as X2 | Compress −0.25 s, Crouch and None slower | as X2; rb1 18 lost | fails as X2 | BASE + `&exitEarly=x2&reverseDip=sink-pace-compress` |
| X1 `&exitEarly=x1` (eased) | the release starts at 0.7 of the stick's peak, today's stance | −0.20 m/s at tS 3 (e1) | H(2.5) +1.4° | not run | e1 S1 19 against 17, 3 lost, 1 gained | fails S1 (a), S2, S4, V1 | BASE + `&exitEarly=x1` |

## 12. C2b's reads (the coordinator's follow-up, REGISTRATION §13)

### a. Where A1's speed goes after the reversal [M]

rb1, `compress:rev` and `compress:revR`, seeds 1–3, A1 − A0 on the same wave and script, the tap's budget bins
(`tools/budget_rev.py`, `runs/budget-rb1-A1.out`). Cumulative from tS 2.0, median (mean), on the rides standing in
both through the time:

| to tS | n | du (all) | gravity | hull pressure | friction | fins | rails | legs (pump) | water on the body (`Fr`) | the rest |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 3.0 | 17 | −0.02 (+0.10) | −0.00 (−0.00) | +0.02 (+0.09) | +0.00 (−0.00) | −0.00 (−0.01) | −0.00 (−0.00) | +0.08 (+0.11) | −0.08 (−0.09) | +0.00 (+0.01) |
| 4.0 | 15 | −0.02 (−0.11) | −0.02 (−0.07) | −0.05 (+0.02) | +0.02 (+0.04) | +0.00 (−0.00) | −0.00 (−0.00) | −0.01 (−0.02) | −0.09 (−0.10) | +0.01 (+0.03) |
| 5.0 | 13 | **−0.30 (−0.40)** | −0.06 (**−0.17**) | **−0.13 (−0.15)** | +0.04 (+0.07) | +0.01 (+0.01) | −0.00 (−0.00) | −0.02 (−0.03) | **−0.11 (−0.12)** | −0.02 (−0.01) |

- **No single term carries it.** By tS 5 the loss (−0.30 m/s median, −0.40 mean, n 13 of 38) is split between hull
  pressure (−0.13 / −0.15, built from tS 3 on), the water on the rider's body (`Fr`, −0.11 / −0.12, most of it
  already by tS 3, during the dip), and gravity along the line (−0.06 median but −0.17 mean: a few rides, after tS 4).
  Friction gives some back (+0.04 / +0.07). Fins and rails are nil.
- **The legs' pump nets to nothing** (−0.02 / −0.03 by tS 5), though it swings ±0.1–0.2 m/s from bin to bin (A1's legs
  move more in each 0.25 s; the swings cancel).
- [I] The dip lowers the body half a rung for the reversal, and the water on the body costs ~0.1 m/s in that second;
  the harder turn back then leaves the board with more hull drag and, on a few rides, a flatter line on the face. The
  recorded rows carry every named term, so no run is needed for this read.

### b. The anatomy of A1's lost rides [M]

`tools/anatomy.py`, A0 against A1 from t_rev to the fall, every 0.05 s (`runs/anatomy-*.out`); signs toward the new
side. Thresholds for "diverges": 2° (ask, bank, rail), 5 deg/s (yaw), 1 cm (legs' depth), 0.05 (reserve), 0.1 m/s (vW),
held 0.1 s.

| ride | A0 → A1 | diverge first (s after t_rev) | how A1 falls |
| --- | --- | --- | --- |
| rb1 `s3:w6:compress:revR` | lasts → balance 2.53 s | depth +0.017 (the dip, 0.30 → 0.375 m), ask +0.033, yaw +0.083, bank +0.17, rail +0.22, vW +0.28, reserve +0.30 | the asked lean crosses twice as fast (+30° the new way at +0.5 s, A0 −10°); the yaw swing is larger (−164 against −145 deg/s at +0.45 s); the reserve goes 0.16 → 0 at +0.5 s where A0's dips to 0.05 and recovers |
| rb1 `s4:w3:compress:revR` (seeds 4–5; sooner) | balance 3.57 → 2.77 s | depth +0.017, ask +0.033, yaw +0.12, bank and reserve +0.25, rail +0.27, vW +0.32 | the same: the reserve 0.07 at +0.3 s (A0 0.28); then the board rolls the new way from −49° to +6° of bank in 0.3 s and A1 goes over first |
| rb2 `s2:w5:compress:rev` | lasts → 4.48 s (balance in the probe's summary, wave in the report's label) | depth +0.017, ask +0.033, reserve +0.067, yaw +0.12, bank +0.18, rail +0.22, vW +0.35 | the new turn over-rails: bank and rail reach +67° / +68° at +1.4 s (A0 +13° / +7°) with the ask held at +29–39°; the reserve hits 0 at +1.4 s |
| hw `s3:w7:hisway:rev` | lasts → balance 6.03 s | depth +0.017, ask +0.033, reserve +0.067, yaw +0.10, bank +0.18, rail +0.23, vW +0.45 | late, with the stick released (ask 0 in both): A1 is ~1 m/s slower from tS 5.2 (4.9 against 5.9 m/s, falling to 2.9) and the board rolls onto the new rail by itself (bank +10° → +54°, rail +8° → +53° over 0.7 s) while A0 stays flat |
| hw `s4:w8:hisway:rev` (seeds 4–5) | lasts → balance 6.63 s | depth +0.017, ask +0.033, yaw +0.083, bank +0.20, rail +0.22, reserve +0.27, vW +0.42 | the same late roll: A1 0.8–2.0 m/s slower from tS 5.8 (4.3 → 1.9 against 5.1 → 3.9), bank +3° → +39° and rail +3° → +44° in 0.7 s with no lean asked |

- **The first channel after the switch's own** (the legs' depth at +0.017 s and the asked lean's doubled pace at
  +0.033 s) is the **yaw rate, at +0.08 to +0.12 s**, in all five; then the body's bank and the rail (+0.17 to +0.27 s),
  then the speed (+0.28 to +0.45 s). The reserve diverges early (+0.07 s) on two rides and late (+0.25 to +0.30) on three.
- **Two ways to fall** [I]: (1) within 0.5–1.4 s of the reversal (rb1 s3 w6, rb1 s4 w3, rb2 s2 w5), the doubled pace
  carries the lean across too fast and the reserve runs out in the crossing or the new turn over-rails; (2) 4 s after it
  (both hw rides), the speed lost in the turn back leaves the board below ~4.5 m/s, where it rolls onto its rail with no
  lean asked: a slow board's roll-over, the speed cost of §12a turned into a fall.

— Claude (*builder, surfer track*), 2026-12-09
