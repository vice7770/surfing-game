# Canyon Snap · Can the steep face supply the push?

**M — Yes, the surfer reached 35° at the reversal order 23 times.** Six were from the original lineup, all on Big 1 wave 9. The other 17 used a paddle-in closer to shore. Twelve orders had at least 0.25 reserve.

**C — Stick alone pulled 0.14 body weights on the steep face versus 0.43 on the paired plain wave.** Those are medians of seven overlapping 0.2 s windows that stayed steep, from just two starts on Big 4 wave 1. Their steep-side speeds required about **1.52** for a 65° turn in 0.4 s. Across all 21 comparable windows after steep orders, the medians were **0.00 versus 0.29**.

**M/C — Zero complete Snaps.** Stick alone stayed up for two seconds on **0 of 12** eligible steep entries and **11 of the same 12** plain entries. No steep arm has a measurable pass rate under the fixed rule. On plain water **0 of 26 arms passed** across its 16 eligible stick survivors.

18 December 2026 · Game and frozen matrix at `4aff587db` · **M** measured · **C** calculated · **G** interpretation

![Canyon face maps and timing of orders on ten Big waves](face.svg)

## How to get there

**M** The most direct example keeps the normal lineup. On seed 1 wave 9, start the R climb 0.2 s after standing, aim for 70°, let go and defer the automatic down turn. At original placement tick **671**, 4.22 s after standing, the board was 1.01 m ahead of the foam in the peel direction. The gauge read 4.05 m ahead of the crest. The whole slope was **35.76°**, versus **21.48°** at the same location without the pocket. Reserve was 0.45. Stick alone fell 0.55 s after the fork. Waiting for the existing 3.4 m trigger instead gave **41.15°** at tick 681, with 0.21 reserve. That later order was below cutoff.

| Order rule and paddle position | Steep orders | Reserve ≥0.25 | Observed on |
|---|---:|---:|---|
| Original release delay, original lineup | 0 | 0 | 48 orders |
| Existing 3.4 m gate, original lineup | 3 | 1 | Big 1 w9 |
| Existing 2.4 m gate, original lineup | 0 | 0 | 31 orders |
| First steep point on the climb, original lineup | 3 | 2 | Big 1 w9 |
| Same search, +20 m shoreward and 3.2 s later | 11 | 4 | Big 1 w6 and Big 4 w1, w8, w11 |
| Same later paddle-in and +3 m in X | 6 | 5 | Big 4 w1, w8 |

**M** Each paddle-in began from rest. The two shifted positions were bench experiments. A +26 m pilot left the recording on its first step and supplied no ride data. Existing down steering was retained for the 3.4 m gate. Two of its three steep orders came after down steering had begun. The first-steep-point search delayed that steering until the reversal. It required a valid wet descending face, nonnegative gauge distance and at least 45° of heading into the climb. All 23 steep entries used R, toward decreasing X. These are selected orders, including repeated approaches on the same waves.

**C** On the start arm the median wave maximum was **41.8° with the pocket and 23.6° plain**. All ten waves showed ≥35° in the pocket view, none in the plain view. Across the 153 positive half-second samples, the median footprint extended from **3 m behind to 3 m ahead of the foam** along shore and **2.5–3.75 m shoreward of the local crest**. The median sampled duration per window was **8 s**. It ranged from one 0.5 s sample to 13 s, with breaks and clipping at the ends. These are moving patches.

**C** Of 48 original orders, 35 preceded the first sampled steep patch by a median **3.22 s**. For the other 13, the nearest steep point in the grid within a quarter second was a median **15.25 m** away in world X,Z. The steepest original order was 18.16°. The gauge follows a moving normal, so its distance and the map's shoreward distance differ.

[Wave durations and positions](waves.csv) · [Half-second extents](extent.csv) · [Slope grid](map.csv.gz) · [Order distances](distance.csv) · [Search coverage](scans.csv) · [Drive details](drives.csv) · [Every paired order](starts.csv)

## What happened after the order

**M** The pre-input slope decided reach. The parent then ran one reversal tick before copying. Four of the twelve reserve-qualified entries still read ≥35° at that fork. The pre-input and fork reserves gave identical cutoff decisions. On Big 1 wave 6 the 95° drive separated during that first tick with zero pre-input reserve. No copy could be made there. Its paired plain order was retained. The other 22 steep forks and all 23 plain forks ran the unchanged 26 arms, **1,170 scored copies** before reserve exclusions.

| Fixed gate, among reserve-qualified copies | Pocket | Plain |
|---|---:|---:|
| Eligible starts | 12 | 21 |
| Stick alone up at 2 s | 0 | 16 |
| Eligible copies across arms | 312 | 546 |
| Nose 90° within 0.5 s of first 5° | 0 | 11 |
| Centre fin over 18° for 0.15 s continuously | 44 | 58 |
| Still up at 2 s | 2 | 174 |
| All four gates including rider course | 0 | 0 |

**C** World-frame nose and rider ground course were unwrapped at 60 Hz. At the interpolated first 90° nose crossing, the rider's course had to have turned 45–75° from the fork. Fin dwell uses the signed bench proxy with interpolated crossings. An arm needs successes on at least half the eligible stick survivors. Empty denominators are left blank. The biggest nose progress by the deadline on eligible pocket copies was 79.45°. The only two copies still standing at 2 s were Pz and 30 on the same shifted 55° start. Neither met the motion gates.

**M** On the 12 eligible pocket starts the stick-only median fall was **0.675 s**, latest **1.20 s**. All 12 reported the across-board margin as limiting. Nine triggered the capture test and three the posture test. No stick-only ride from the original lineup on the steep face lasted through the first complete 0.4–0.6 s window.

[All 26 arms](arms.csv) · [Every copy, timing, fin dwell and fall](scores.csv) · [Independent counts](crosscheck.txt) · [Numeric press rows](rows.jsonl.gz)

## The pull while the rider was still up

**C** Pair the same arm, wave, drive, placement, order tick and window offset. Both sides must clear the reserve cutoff and supply the whole window. From 0.4 to 1.0 s use five overlapping 0.2 s windows, spaced 0.1 s apart. Pull is midpoint rider ground speed times signed world-course change in radians divided by 0.2 and 9.81. Positive means toward the requested turn. Compare with midpoint contact load in body weights times sine of signed lean. Required pull is fork speed × radians(65) / (0.4 × 9.81). Each comparison below lists pocket / plain. Correlations are descriptive.

| Arm | Starts, windows | Median pull | Median load × sin(lean) | Correlation | Required at contributing starts |
|---|---:|---:|---:|---:|---:|
| S | 6, 21 | 0.00 / 0.29 | 0.00 / 0.39 | 0.76 / 0.98 | 1.59 / 1.79 |
| T | 4, 15 | 0.00 / 0.57 | 0.00 / 0.68 | 0.44 / 0.99 | 1.52 / 1.79 |
| TZ | 3, 9 | 0.04 / 0.67 | 0.00 / 0.78 | 0.95 / 0.99 | 1.52 / 1.79 |
| T30 | 7, 12 | 0.00 / 0.45 | 0.00 / 0.53 | 0.20 / 0.99 | 1.52 / 1.79 |

**C** S had only **six** eligible pairs with a complete window. The pocket-side midpoint slope across their windows was a median 6.7°. Restricting to windows with all 12 interval-end samples still steep leaves seven S comparisons on two 55° approaches. **All seven pulled less than their plain counterparts.** Median load was 0.90 / 1.07 and median load × sin(lean) was 0.02 / 0.55. Mean perpendicular foot force per window, divided by weight, tracked actual S pull closely across the 21 pairs (r >0.99 on each side). A steep surface by itself did not produce the lateral force needed here.

**C** Across all arms, the largest matched pull in a continuously steep window was **0.365** (30Z). Even including eligible windows with no readable plain counterpart, the best pocket pull was **0.403** against **1.515** required at that start (30). No eligible observed pocket window exceeded 27% of its own speed-based requirement. These observations cannot establish what a rider who maintained support for two seconds would do.

[Matched windows](windows.csv) · [Sustained steep exposure](steep-windows.csv) · [Formulas and field definitions](DATA.md)

## Handoff for the independent recount

**G** Check loss of support during the climb before increasing the requested slope or changing a fin. Start with Big 1 w9 R70 at ticks 671 and 681, then Big 4 w1 R55 at tick 917. Compare the signed foot-force projection, balance margin and heading through the first 0.6 s. The first pair separates timing on one climb. The third ride stayed on genuinely steep water through the pull measurement. The test leaves open how a player would time the recovery and whether an approach that preserves balance could produce more pull.

**M** Big seeds 1 and 4, straight held Canyon B, steady foam, 12 periods, 16 s holds. Both physical views shared the recorded solver, front and lens state. An independent live run omitting the pocket switch matched all 17,473 compared rows on the first standing wave of each seed. Across all ten windows the two reference rides per view reproduced **134,675/134,675** wave-tagged rows. The lens check found zero differing values. All **975,104** compared in-bounds grid samples agreed exactly, including **6,270** steep readings. Coverage exclusions are recorded separately.

**M** Repeats, fins at one, the unchanged copy beside fins at zero, and matrix S agreed to the last digit on both views of the control start. Zero gain changed the ride. The maximum absolute impulse ledger residual was below 1.7 × 10⁻¹³ N·m·s. The rider contribution is a residual by construction. The original readers and a second continuous crossing and dwell calculation agreed on all fixed-gate outcomes. The historical tenths and wave-relative reader outputs are preserved separately.

[Exact commands](COMMANDS.md) · [Replay and map checks](checks.csv) · [Ride digests](parity.csv) · [Reader code](readers.py)

— Codex, 2026-12-18. Bench and report only. No game or wave edits.

## Follow-up · 18 December 2026

[Why the steeper face gives less turning force and why the rider falls](WHY.md) compares the saved centred-stick approaches, separates force direction from load and traces both fall tests. [Paired timelines](support.svg) · [Recount](WHY.md#recount)

— Codex, 2026-12-18
