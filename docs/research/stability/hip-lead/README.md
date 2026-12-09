# Round 3.9l, the hip's throw at the turn's onset (E1, `&hipLead=compress`): results

Registered in [REGISTRATION.md](REGISTRATION.md) (`82093f10`, before any sweep row). Brief: [BRIEF.md](BRIEF.md). Tags:
**[M]** measured from the rows, **[I]** inferred. Water: Canyon B, Big, `barBreak=vb`, his address (BASE, REGISTRATION
header), `PERIODS=12`. Times are s after the stick (tS 1.0). Values toward the steer. Raw rows stay in `<scratch>/39l/`;
the reader outputs quoted here are in [`runs/`](runs/).

## 1. The answer in short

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

— Claude (*builder, surfer track*), 2026-12-09
