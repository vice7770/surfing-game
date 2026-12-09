# Round 3.9l, the hip's throw at the turn's onset (E1, `&hipLead=compress`): results

Registered in [REGISTRATION.md](REGISTRATION.md) (`82093f10`, before any sweep row). Brief: [BRIEF.md](BRIEF.md). Tags:
**[M]** measured from the rows, **[I]** inferred. Water: Canyon B, Big, `barBreak=vb`, his address (BASE, REGISTRATION
header), `PERIODS=12`. Times are s after the stick (tS 1.0). Values toward the steer. Raw rows stay in `<scratch>/39l/`;
the reader outputs quoted here are in [`runs/`](runs/).

## 1. The answer in short

**Part 2 (§10, E1g = 100 N·m × 0.10 s, a feel-ride candidate):**
- **Both arms fail S1 (a) on every bench**, so both stop: no held-out seeds and no full report.
  - E1g against A0: b1 21/18, b2 29/28, rb1 21/18, rb2 29/28, hw 60/52.
  - A1E1g against A1: b1 21/18, b2 29/28, rb1 21/17, rb2 29/28, hw 60/54.
- **G1, G3 and V1 are missed.**
- **The flick:** 3.1° deeper and 61 deg/s faster, but the heading is back 0.22 s sooner.
- **The regressions:** about a dozen balance falls into the turn at tS 1.5–2.0, repeated on every bench. The quick
  report has 3 regressions with either arm on (two tw-catch Compress turns fall at 1.58 s).
- **On the held line (G4):** every Compress line falls by about 1 s from the stand (held 3 s 25–34 → 0 per cell).

Part 1:

- **The sign holds** [M]: the throw rolls the deck **into** the turn with the body (at +0.1 s, the swing's roll
  acceleration on the deck +4.2 rad/s², its moment on the board +115 N·m, the rail +6.7°, paired, 12 of 12). The stop
  rule does not fire. E1 is not a second ankle.
- **No cell gains by G0** [M], so the round stops after the sweep, as registered (§5.5): no benches, no pick, no held-out
  seeds. In every cell with a usable sample the board first yaws **further the wrong way** (wrong-way minimum through
  +0.5 s deeper by 1.4–7.2°, paired), which fails G0's second clause. H(+0.5) does rise in three cells (+2.2°, +8.2°,
  +2.2°), the turn comes sooner after the swing (H(+0.3) +3.8 to +6.4°, 12 of 12; M passes 60 N·m at +0.12–0.54 s against
  +0.71 s), but the lowest reserve through +0.5 s falls (−0.02 to −0.37) and the 200 N·m cells of 0.10 s and more throw
  him over into the turn (8 against 5 balance falls, 3 lasting rides lost on seed 1, all before the release).
- **One literal departure, reported, not acted on:** by the registered rule's letter, the 200 N·m × 0.14 s cell "gains"
  (H(+0.5) +13.2°, 1 of 1 up), because 11 of its 12 turns are no longer standing at +0.5 s (8 fall by +0.42 s). A cell
  that removes the sample is not a gain; the rule set no minimum sample. I read it as no gain and stopped (§4).
- **Part 0's right-water half is skipped**: the placed standing start is not a small port (REGISTRATION §7).

## 2. Controls [M]

| control | what | result |
| --- | --- | --- |
| tests | `tsc`; `hipLead.test.ts` (6) and the `PhysicalMode`, `RideSession`, `entryPace`, `reverseDip`, `exitEarly` suites | clean; 191 passed (6 files) |
| K1 | this build's A0 (switch off) against 3.9j's `b1/A0/big_s1.jsonl`, `compress:left/right` | 10712 of 10712 rows equal |
| K2 (control) | E1 against A0 before the stick (tS < 1.0) | every f, o, w, b, r, tw, stand row equal |
| K2 (sweep) | each of the 6 cells against 3.9j's A0 on the 11 scripts E1 does not act on (straights, tall, crouch, Snap, twin) | 58964 of 58964 rows equal, in every cell |
| knobs | each cell's `control` row | `hipLeadTorque` and `hipLeadTime` as the job asked |
| labels | `label_py.py` against the report's own labels on 3.9j's A0 seed 1 | 72 of 72 equal |
| reader | `g0.py` on 3.9j's A2 − A0 (seeds 1–3) against the study's and the coordinator's numbers | H(+0.5) +1.45 (33/34), body +8.46, M ≥ 60 at +0.49 / +0.64 s, S1 19 / 18: all equal |

## 3. The first control (REGISTRATION §2) [M]

b1, Big seed 1, `compress:left,compress:right`, A0 and E1 at 200 N·m × 0.10 s in one process; 12 turns. At +0.1 s, paired
E1 − A0: `r.dk.swing` +4.23 rad/s² (12/12), `r.brd.swing` +115.4 N·m (12/12), `o.rail` +6.74° (12/12), `o.bank` +9.70°
(12/12), H −4.12° (2/12 up). The deck goes in. The rotor gives the couple back from about +0.17 s (`brd.swing` −74 N·m
at +0.2 s). `runs/control.out`.

## 4. The sweep (b1, Big seed 1, his water; each cell against 3.9j's A0) [M]

12 matched Compress turns a cell (6 waves × 2 sides). Paired medians (arm − A0), with pairs up / n where the item is
paired. A0's own: H(+0.5) +0.03°, wrong-way minimum −2.05°, M first ≥ 60 N·m at +0.71 s (4 never), lowest reserve through
+0.5 s 0.40, 5 balance falls on these 12 turns, all after the release. `runs/sweep.out`.

| cell (τ, T_b) | H(+0.3) | **H(+0.5)** | H(+0.75) | **wrong-way min** | body +0.5 | rail +0.5 | M(+0.3) N·m | M ≥ 60 at (s) | lowest reserve | balance falls (A0 5) | lasting lost | ≥ 0.25 s sooner | G0 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 100, 0.06 | +3.8 (12/12) | −0.2 (5/10) | +1.7 (9/9) | −1.4 (2/10) | −0.5 | −4.5 | −13.4 | 0.54 | −0.02 | 5 | 0 | 0 | no |
| 100, 0.10 | +4.6 (12/12) | **+2.2 (9/10)** | +5.1 (8/8) | **−3.1** (2/10) | +0.8 | −3.5 | +4.8 | 0.17 | −0.06 | 5 | 0 | 2 | no |
| 100, 0.14 | +3.8 (12/12) | **+8.2 (9/10)** | +7.8 (5/5) | **−4.2** (2/10) | +2.5 | +0.2 | +26.7 | 0.15 | −0.24 | 5 | 0 | 4 | no |
| 200, 0.06 | +6.4 (12/12) | **+2.2 (8/9)** | +9.2 (6/6) | **−4.3** (1/9) | +3.7 | −1.2 | +0.7 | 0.12 | −0.19 | 5 | 0 | 4 | no |
| 200, 0.10 | +5.9 (7/7) | +20.7 (4/4) | (1/1) | −7.2 (1/4) | +25.7 | +19.7 | −8.9 | 0.08 | −0.37 | **8** | **3** | 5 | no |
| 200, 0.14 | −1.3 (4/9) | +13.2 (1/1) | (1/1) | (1/1) | — | — | −26.7 | 0.08 | −0.47 (1) | **8** | **3** | 5 | (1 pair) |

- **The wrong-way swing** [M]: every cell deepens it. The yaw rate toward the steer at +0.05–0.10 s is −34 deg/s
  (100, 0.10) and −50 deg/s (200, 0.06) against A0's −5 (`runs/yawled.out`). The board-alone yaw ledger nets only −3.6 and
  −2.4 N·m there (the rider's term +30 and +32 toward the steer, the fins −25 and −24, the pressure −8 and −15), so most of
  that wrong-way yaw does not come from a yaw moment on the hull [M]; [I] it comes with the fast roll itself: the pair rolls
  about the rider's roll axis while the board sits pitched and on a tilted face, and the fins then resist the slip. After
  +0.15 s the yaw toward the steer is far larger than A0's (+72 to +103 deg/s at +0.20–0.30 s against A0's −6 to +6), which is where
  H(+0.3) and H(+0.75) gain.
- **The pull** [M]: the faster lean is not held. The lowest reserve through +0.5 s falls by 0.19–0.47 in 100 × 0.14 and every
  200 N·m cell (by 0.02 and 0.06 in the two gentlest), and in the 200 N·m cells of 0.10 s and more the body is banked 40–62° (median) by +0.3 s and 8 of 12
  turns fall, at tS 1.25–1.73 (200 × 0.10) and 1.25–1.42 (200 × 0.14), every one banked into the turn; in 100 × 0.14 and
  200 × 0.06, 4 of the 5 falls come at tS 1.6–1.9 (A0's 5 at tS 2.13–4.83). This is A2's failure (falls into the held turn, the study's §1.4),
  sooner.
- **The fall side** [M] (Compress single steers, balance falls, cause from the labels): every fall in every arm has the
  body banked more than 10° toward the steer. Before the release: A0 0 of 5; 100 × 0.06 0 of 5; 100 × 0.10 1 of 5;
  100 × 0.14 4 of 5; 200 × 0.06 4 of 5; 200 × 0.10 8 of 8; 200 × 0.14 8 of 8.
- **The pick** (REGISTRATION §5): no cell is a candidate by G0 on a usable sample, so none is picked. The two gentlest
  cells (100 N·m × 0.06 and 0.10 s) meet S1 (a) and S2 on seed 1, but the first gains nothing at +0.5 s and the second
  deepens the wrong-way swing by 3.1°.

## 5. Predictions (DESIGN.md §6; REGISTRATION §4)

| | prediction | p | outcome |
|---|---|---|---|
| P2 | the best cell gains H(+0.5) ≥ +1.5° | 0.45 | H alone: yes in three cells (+2.2, +8.2, +2.2°) [M]; but none gains by G0 |
| P3 | H(+1.0) ≥ +3°, two thirds up | 0.5 | no in every cell (−1.4 to +2.3°, on 4–8 pairs: turns fall or leave the window) [M] |
| P4 | the wrong-way minimum no deeper than A0's | 0.65 | **no**: deeper by 1.4–7.2° in every cell [M] |
| P5 | S1 (a) on b1 | 0.4 | seed 1 only: met by the four cells up to 200 × 0.06, not by 200 × 0.10 or 0.14 [M]; seeds 2–3 not run |
| P6 | S2 on every bench | 0.3 | not run (seed 1 b1: 0 lost in four cells, 3 in two) |
| P7 | V1 | 0.45 | not run |

## 6. Reports

- **The quick stability report** [M] (10:39–10:50 UTC, alone, 4 jobs), the project's default build
  (`&cueLater=on&plantFloor=6&legTwist=braced`) with the switch off, the only state this round ships, against
  `baseline-quick.json`: tw-catch 11 / 11 balance falls, tw-ride 13 / 13; **regressions 0, improvements 0**. Its
  `rides.jsonl` is byte-identical to 3.9j's K2 run on the base (`runs/report-quick-off.md`).
- **No report with the switch on:** no cell was picked (§4), so the registered quick report with the picked cell (§6 of
  the registration) has no cell to run.
- **The full stability report** [M] (10:50–11:23 UTC, alone, 4 jobs), the default build with the switch off, against
  `baseline-full.json`: tw-catch 11 / 11, tw-ride 13 / 13, med 16 / 16, big 52 / 52 balance falls (wave, whitewater and
  lasted equal in every group); **regressions 0, improvements 0** (`runs/report-full-off.md`). No Big `vb` report with E1
  on was run (no cell picked).

## 7. Part 0

Skipped (REGISTRATION §7, read before any row): C2b's placement lives in the bot probe, inside W1's face analysis, and
writes samples, not the bench probe's `o`, `w`, `b` and `r` rows the study's readers and G0 need. Joining it to the stick
scripts needs one probe's instrumentation moved into the other. A12 (A1 + A2) was to ride beside E1 on the benches; with no
benches run, it was not run.

## 8. What the numbers call for next [I]

- **The onset's throw turns the board sooner but first swings it further the wrong way, and spends the reserve.** The
  wrong-way swing is the board's response to a fast roll, not a missing moment, so a pure roll lead cannot avoid it.
- A smaller dose sits between the useful and the harmful cells: 100 N·m × 0.10 s gains H(+0.5) +2.2° (9 of 10) and H(+0.75)
  +5.1° (8 of 8) with no extra falls on seed 1, at a wrong-way cost of −3.1° and 2 falls sooner. Whether that trade is worth
  it is the G0 rule's question (registered: no) or his feel (not offered: the lines are not met).
- Nothing here asks to change a bound. Spending the hip's credit at the onset lowers the reserve the fall test reads, as
  the study's risk (3) said.

## 9. Departures from the registration

- **The 200 × 0.14 cell's literal "gain"** on 1 pair (§1, §4) is read as no gain; the stop follows. The coordinator may
  overrule.
- **The study's hip range**: Compress's 0.4 rad (DESIGN §4) is 1.2 rad on his address (`stanceReach=keep`); the throw was
  built within the code's range, which the window, not the range, binds (REGISTRATION §0).
- **The queue** started the fifth and sixth cells while two finished processes were still being reaped (10:21:53–10:22:19
  UTC, machine count 7 by its own reading); never above 8.

## 10. Part 2: E1g (100 N·m × 0.10 s) through the remaining lines (REGISTRATION §8)

Registered at 11:28 UTC, before any part-2 row (`ea0434bd`). It is a candidate for his feel ride, not a cell that passed G0:
**G0's wrong-way clause failed**. The coordinator reads the flick as the fins, not the board rolling out first.
E1g is the switch's built-in cell. Arms: **E1g** against A0, and **A1E1g** (A1 + E1g, his current feel ride plus the
throw) against A1. Both run on his water, Big `vb`, seeds 1–3, on all five benches. A0 and A1 are 3.9j's rows. Readers:
`tools/lines.py`, `turnback.py`, `g0.py` (with the two-thirds rule), `flick.py` and `regress.py`, plus 3.9j's
`turn-round/tools/bots.py` for G4. Outputs are in [`runs/part2/`](runs/part2/).

### 10.1 Controls [M]

- `tsc` is clean, and the touched tests pass (6 files, 192 tests). The new test pins the built-in cell at 100 N·m and 0.10 s.
- **K1:** this build's A0 and A1, with the switch off, on b1 seed 1 equal 3.9j's rows, 73225 of 73225 rows each.
- **K2:** on every bench and seed, the rides E1g does not act on equal the base arm's rows, for both arms. That covers
  the none, crouch and snap scripts, `compress:straight`, `hisway` and `twin`. Example: b1 has 58964, 79871 and 73415
  rows on seeds 1, 2 and 3.
- **A1E1g equals E1g on b1 and b2** (one steer, no reversal), as A1 equals A0 there (3.9j).

### 10.2 The lines, seeds 1–3 [M]

Matched rides only (same `standSea`). The stand moved on 0 rides on every bench. Compress balance falls are on the
bench's Compress turns: the single steers on b1/b2, `compress:rev|revR` on rb1/rb2, his way's four steers on hw.

| bench | arm | S1 (a) Compress balance falls, arm / base | S2 lasting lost / gained | sooner ≥ 0.25 s | reserve −0.10 | G1 Compress H(2.5) paired (up / n) | G3 Compress turn-back paired | V1 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| b1 | E1g | 21 / 18, **not met** | 6 / 3 | 6 | 9 | −1.11° (2/14), missed | – | missed (Compress steer vW −0.09 / −0.05 / −0.02 m/s at tS 3/4/5) |
| b1 | A1E1g | 21 / 18, **not met** | 6 / 3 | 6 | 9 | −1.11° (2/14), missed | – | missed (the same) |
| b2 | E1g | 29 / 28, **not met** | 1 / 0 | 10 | 4 | −0.97° (2/13), missed; H(3.5) +4.6° (6/10) | – | missed (vW −0.28 at tS 4) |
| b2 | A1E1g | 29 / 28, **not met** | 1 / 0 | 10 | 4 | the same | – | missed (the same) |
| rb1 | E1g | 21 / 18, **not met** | 7 / 3 | 6 | 10 | – | −0.02 s (n 13), not faster | missed (vW −0.07 / −0.10 at tS 3/4) |
| rb1 | A1E1g | 21 / 17, **not met** | 6 / 2 | 6 | 9 | – | −0.04 s (n 12), not faster | missed (vW −0.10 / −0.14 at tS 3) |
| rb2 | E1g | 29 / 28, **not met** | 2 / 0 | 10 | 5 | – | −0.12 s (n 7), faster on 7 pairs | missed (vW −0.44 at tS 4, −0.76 at tS 5) |
| rb2 | A1E1g | 29 / 28, **not met** | 1 / 0 | 9 | 4 | – | +0.01 s (n 6), not faster | missed (vW −0.53 / −0.44 at tS 4) |
| hw | E1g | 60 / 52, **not met** | 8 / 0 | 17 | 8 | – | −0.02 s (n 13), not faster | missed (vW −0.10 at tS 3) |
| hw | A1E1g | 60 / 54, **not met** | 6 / 0 | 18 | 9 | – | −0.04 s (n 12), not faster | missed (vW −0.14 at tS 3) |

- **S1 (b) ≤ 9:** not met by either arm on any bench (it was not met by A0 either).
- **S4:** every new or sooner Compress balance fall comes at 6.0–12.3 m/s through the water, 0.25 s before the fall.
- **G1** is missed on both single-steer benches: the board is ahead at +0.5 s but behind by tS 2.5. **G2** on b1: H(1.5)
  +1.66° (24/32 up) and H(2.0) −0.28° (10/22); the course C(1.5) −1.76° (5/32) and C(2.0) +1.36° (18/22).
- **G0** is reported, not gated. b1 and b2 give the same numbers, since they share the turn's first second. H(+0.5)
  is +1.66° (24/32 up), with 32 of 38 turns standing at +0.5 s, so it is a read. The wrong-way minimum is −3.09° (2/32).
  It is not a gain. H(+0.3) is +4.64° (36/36), H(+0.75) +5.55° (25/25), the bank at +0.3 s +8.3° (36/36), and the rail at
  +0.5 s −3.84° (7/32). M passes 60 N·m 0.46 s sooner (28/28). The lowest reserve through +0.5 s is −0.13 (1/32 up).
- **Stop rule:** both arms fail S1 (a) on seeds 1–3, so neither gets held-out seeds 4–5 or a full report (REGISTRATION §8).

### 10.3 The flick, per bench [M] (`flick.py`, each arm against its base, paired)

The flick is identical on every bench for both arms: 32 pairs standing through +0.5 s on b1, b2, rb1 and rb2, and 68 on
hw. The turn's first second is the same script on each.

- **Extra wrong-way depth:** the minimum of H through +0.5 s is −5.14° against −2.00°, paired −3.09° (30 of 32 deeper);
  hw is −3.07° (60 of 68 deeper).
- **Peak wrong-way yaw rate:** paired −60.6 deg/s (32 of 32; hw 68 of 68).
- **Time the heading stays wrong-way:** it is not longer. The heading is back to ≥ 0 at +0.28 s against +0.50 s, paired
  −0.22 s (1 of 34 longer; hw 2 of 68). Not back by +1.0 s, or fallen first: 4 against 4 (hw 6 against 8).
- The flick is **deeper and faster but shorter**: the board snaps the wrong way, then comes through sooner.

### 10.4 Every regression by CLAUDE.md's fall rules (`regress.py`, [`runs/part2/regressions.md`](runs/part2/regressions.md)) [M]

**Counts.** Each line gives E1g against A0, then A1E1g against A1; each figure counts lasted→falls plus balance falls
0.25 s or more sooner:
- b1: 12 and 12;
- b2: 11 and 11;
- rb1: 13 and 12;
- rb2: 12 and 10;
- hw: 25 and 24.

The rides whose lowest reserve drops by more than 0.10 are counted in §10.2 and listed in the reader outputs.

**They are a dozen falls, repeated.** The turn's first second is the same script on b1, rb1 and hw, and on b2 and rb2.
So the same seed and wave fall at the same time on every bench that shares it. The distinct falls are below; the times
are E1g's, with the base's fall on each bench in brackets:

| seed:wave, side | E1g falls at tS (cause) | bank toward the first turn | the base on the benches |
| --- | --- | --- | --- |
| s1:w5 right | 1.70 (balance) | +33.8° in | 2.13 balance, every bench: sooner |
| s1:w9 left | 2.02 (balance) | +43.7° in | 2.72–3.02 balance on b1, rb1, hw: sooner |
| s2:w10 left | 2.02 (balance) | +47.2° in | 2.27–2.32 balance on b1, rb1, hw: sooner |
| s2:w15 right | 1.97 (balance) | +32.2° in | lasted on b1/b2/rb1/rb2 (lost); hw 7.72–7.98 balance (sooner) |
| s3:w6 left | 1.55 (balance) | +43.0° in | 2.27–2.37 balance, every bench: sooner |
| s3:w6 right | 1.97 (balance) | +40.0° in | lasted on b1, rb1 (E1g) and 3 of 4 hw rides (lost); 2.53–2.73 balance on b2, rb2, rb1 (A1), hw (1 ride) (sooner) |
| s3:w7 left | 1.48 (balance) | +18.3° in | lasted on b1, rb1, hw (lost); 3.00 balance on b2, rb2, 6.03 on 1 hw ride (sooner) |
| s3:w7 right | 1.50 (balance) | +23.6° in | lasted on b1, rb1 (lost); 3.17–3.18 balance on b2, rb2, 5.70–5.97 on hw (sooner) |
| s3:w9 left | 1.58 (balance) | +29.8° in | lasted on b1, rb1, hw (lost); 3.72–5.48 balance on b2, rb2 (sooner) |
| s3:w9 right | 1.57 (balance) | +29.1° in | lasted on b1, rb1, hw (lost); 4.62–4.92 balance on b2, rb2 (sooner) |
| s3:w10 right | 1.60 (balance) | +16.2° in | 1.87 balance, every bench: sooner |
| s3:w13 left | 2.03 (balance) | +45.3° in | 2.28–2.60 balance, every bench (one hw A1 ride 6.48; lasted on rb1 A1): sooner or lost |

Rows on reversal rides that fall at 2.02–2.03 s read *out* against the new stick, which reversed at tS 2.0. They are
banked into the first turn, as above.

**Five knock-on regressions come late, after the release.** They differ by bench and arm, and the base's fall is close:
- rb1 E1g s2:w5 `compress:rev`: lasted → wave fall at 5.02;
- rb2 E1g s2:w5 `compress:rev`: lasted → wave fall at 5.42;
- rb2 E1g s2:w6 `compress:revR`: balance 4.58 against 4.88;
- b2 s2:w6 `compress:left`: balance 4.22 against 4.50 (both arms);
- hw E1g s1:w6 `hisway:rev`: balance 5.08 against 5.52.

E1g acted 3–4 s before each of these, and the line had diverged since. [I]

**Explanation** [M for the numbers, I for the chain]:
- **Every early regression is a balance fall banked into the turn,** +16° to +47° on the last attached row. It comes at
  tS 1.48–2.03, 0.3–0.9 s after the throw's window ends (0.10 s plus the rotor's 0.05 s lag).
- **The throw leans the body in early** (bank +8.3° at +0.3 s, 36 of 36). The board's rail lags (−3.8° at +0.5 s), and
  the fins first swing the board the wrong way (§10.3).
- **The reserve goes:** the lowest reserve through +0.5 s drops 0.13 (1 of 32 up).
- **So the body ends up over the inside rail without the carve under it, and the fall test trips into the turn.** This
  is the sweep's mechanism at half the dose (§4), on every seed.
- **Balance falls before the release:** 2 → 10 on b1. Every one is *in* (b1: 21 in, 0 out; A0: 17 in, 1 out).

### 10.5 G4, the held line (the bot probe, `--rule vb --size big --gain 2.5 --periods 12`, seeds 1–3) [M]

**The throw throws the bot's Compress lines from the stand.** The bot steers from its first frame, so E1g fires just
after the stand, with the board not yet carving.

| water | ψ | Compress lines held 3 s, base → arm | Compress balance falls, base → arm |
| --- | --- | --- | --- |
| today | 50° | 29 → 0 (E1g), 29 → 0 (A1E1g) | 14 → 39, 14 → 39 |
| today | 60° | 25 → 0, 27 → 0 | 18 → 40, 16 → 40 |
| kin | 50° | 32 → 0, 32 → 0 | 10 → 43, 10 → 44 |
| kin | 60° | 34 → 0, 33 → 0 | 7 → 43, 9 → 43 |

- **When the lines end:** the Compress lines' last riding sample is at p50 0.94 s (p10–p90 0.77–1.35) against A0's
  3.00 s (1.23–3.02) on today's water. On kinematic it is 0.89 s against 3.01 s.
- **Single onset:** the stick leaves the deadband once per line (`heldSteer`, e.g. today s1 ψ50), so this is one throw,
  not a repeated one.
- **Tall lines are unchanged** (the switch acts on Compress only). So is the S-line: its turns are short and none comes
  from Compress.

### 10.6 Reports [M]

- **Quick stability report, E1g on** (13:23–13:34 UTC, alone, 4 jobs). The default build plus `&hipLead=compress`,
  against `baseline-quick.json` ([`runs/part2/report-quick-E1g.md`](runs/part2/report-quick-E1g.md)):
  - balance falls: tw-catch 11 / 11, tw-ride 13 / 13;
  - **regressions 3:**
    - tw-catch `compress:left` falls at 1.58 s against 3.67 s (balance);
    - tw-catch `compress:right` at 1.58 s against 4.28 s (balance);
    - tw-ride `compress:right` at 4.28 s against 4.82 s (balance);
  - **improvements 1:** tw-ride `compress:left` falls at 4.00 s against 1.62 s.
- **Quick report, A1E1g on** (13:34–13:44 UTC; [`runs/part2/report-quick-A1E1g.md`](runs/part2/report-quick-A1E1g.md)):
  the same rides, byte for byte (`rides.jsonl` identical; the quick rides have no reversal). So it has the same 3
  regressions and 1 improvement.
- **Why** [M, I]:
  - The two tw-catch rides fall 0.58 s after the stick (stick at tS 1.0 after the stand), the same delay as the benches'
    early falls (§10.4).
  - Their course at +0.5 s is −15.6° and −14.9°, the wrong way, with a peak yaw toward the steer of +108 and +126 deg/s.
    That is the flick, then the fall.
  - The stability ride's rows carry no bank, so the side of these three falls is not measured here.
  - tw-ride `compress:right` falls 0.54 s sooner, 3.3 s after the throw. Its pair `compress:left` falls 2.38 s later.
    Both are knock-ons of a changed line [I].
- **No full report and no Big `vb` report:** neither arm meets S1 (a) on seeds 1–3 (the stop rule, REGISTRATION §8).

### 10.7 What part 2 says [I]

- **Neither arm meets S1 (a) on any bench,** so both stop (no held-out seeds, no full report). G1, G3 (except rb2 E1g's
  7 pairs) and V1 are missed too.
- **E1g buys a sooner start (H +4.6° at +0.3 s, M sooner by 0.46 s) and pays for it** in two ways:
  - a deeper, faster but shorter flick;
  - about a dozen balance falls into the turn per three seeds, the same rides on every bench.
- **On the held line from the stand, every Compress line falls by about 1 s.**
- **For his feel ride:**
  - E1g on his address (`&hipLead=compress`) will make most Compress turns fall into the turn within about a second
    of a steer.
  - It will throw him at once if he steers right after the stand.
  - A1E1g (`&reverseDip=sink-pace-compress&hipLead=compress`) is the same on the first turn.
- Nothing here asks to widen a bound.

— Claude (*builder, surfer track*), 2026-12-09
