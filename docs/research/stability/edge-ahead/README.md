# 3.8g: the edge keyed on the balance's own loop run forward

*Builder: Claude Opus 5.5, high effort, 2026-12-02 02:29 – __END__ UTC (times below are UTC). Branch `claude/edge-ahead`,
from the brief `2282a79f` (on `claude/roll-edge` `7ef99e1a`). Brief: `BRIEF.md`. Registration: `REGISTRATION.md` (the
levels' rule `a8afd762`, pushed before the read-out runs ended; the registration `ff742d8c`, before any arm's row;
addendum 1 `1e8b0caf`, the chosen arm, before any long turn or full report was read).*

__ANSWER__

## 1. The question

If the balance sees the board's state about a quarter second ahead, by running its own model forward, can it keep the
board out of the edge cell at the release while the stick is held? If it can, do those rides then last (the cell as a
cause), and what does it cost in turn?

## 2. The design, the key and its read-out stage

### 2.1 The switch

- **`?rollEdge=ahead`** (a new value of 3.8e's switch; off by default; `main.ts` pins `rollEdge: undefined` online, as
  before). It is 3.8e's `keep` with one change: the key.
- **The key** is the board's roll and the rider's moment toward the steer where the balance's own loop says they will be
  τ ahead (`PredictiveController.ahead`), not where its prediction says they are now (`predicted`, 3.8e):
  - from `predicted` (the state the last tick predicted for its own time), with the model Φ, Γ, the gains K and the
    clamps that tick used (kept by `keepDesign`, off by default);
  - the first tick with the command already sent, then each tick the balance's own law: the reference the steady turn for
    the lean and twist asked now, held ('tan' space, as `tick`'s default path), u = ref.u − b̂ − K (x − ref.x) within the
    clamps, x ← Φ x + Γ (u + b̂);
  - the lean asked is the lean before the edge's cut (the stick's, or `leanMetres`' sent), so the key does not switch
    itself off as its own cut takes hold;
  - rule 2: only the balance's own model, estimate and law.
- **The action is `keep`'s**: a deep stance asked and the stick past its deadband, the key at or past the levels (let go a
  band below, 2° and 5 N·m); the cut grows toward the lean less the body's own lean (`predicted`'s, now) at the lean's
  pace (1.4 rad/s); never negative, never more than the lean; after the release the lean sent never rises. Tall is
  untouched.
- **τ = 0.25 s** (`EDGE_AHEAD_TAU`, 15 ticks), from 3.8e's measured lag (the board's roll answers the lean sent 0.24 s
  later). **The levels** (`EDGE_AHEAD_LEVELS`) by the registered rule: 3.8e's 22° and 65 N·m plus the key's own median
  bias at τ: **27° and 60 N·m at 0.25 s**, 30° and 60 N·m at 0.40 s (§3).
- **Two knobs, probes only** (`wobbleKnobs.ts`): `edgeAhead` (s) sets another horizon (0 is 3.8e's key: `ahead` is then
  `keep` row for row); `edgeReadout=1` logs the key at six horizons without acting (`AttachedRider.aheadProbe`).
- **No motor, gain, weight, sense, bound or default changes.** `tick` gains one guarded copy of its own design.

### 2.2 What this does differently from the prior attempts

- **3.7a** picked an open-loop plan at the stick from the face ahead ("still not chosen"): one choice, no correction.
- **3.7b and 3.7c** added a learned reflex on the body's commands ("not with this reflex").
- **3.8e §0.1's rate look-ahead** extrapolated the predicted roll on its rate: it caught every fall and 23–28 of M's 36
  lasting rides.
- **This round** changes neither the commands nor a plan: it keeps 3.8e's action on the lean asked (rule 10) and replaces
  only the key by the balance's own closed loop run forward from its own estimate.

### 2.3 The read-out stage (the switch off, `KNOBS=edgeReadout=1`; registration §0.1)

*Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3, his address with the braced legs and `&leanMetres=height` (ro-H) or
`moment` (ro-M); the full stick ±1 from tS 1.0 for 1.0 s, held to tS 5.0; the deep turns, toward the steer; the board's
roll in the world frame (`o` row), the rider's moment M = −side × qRid (`w` row). `explore/r1.py`, `r2.py`; outputs
`explore/r1-roH.out`, `r1-roM.out`, `r1-levels.out`, `r2.out`.*

- **The key ahead reads the roll high**, more the longer it looks: +5.4° (H) and +4.5° (M) at 0.25 s over tS 1.0–2.0
  (q90 about +20°), +9° late in the steer; the moment 4–6 N·m low. 3.8e's key now is unbiased (−0.1°, −4 N·m).
- **It is early and it catches every fall,** but it is not selective. At 0.25 s and 27° / 60 N·m it catches H's 17 of 17
  falls after the release and M's 13 of 14, every edge-cell ride by tS 1.75, first at tS 1.50 (H) and 1.58 (M), and flags
  17 of H's 31 lasting rides and 21 of M's 36 (3.8e's key now: 6 and 6; the rate look-ahead: 15 and 17).
- **Why:** held at the lean asked, the balance's loop runs every deep turn toward the steady turn of that lean, which lies
  past the edge. What separates the rides that fall is how fast the board gets there.

## 3. The registration and its addenda

- **`REGISTRATION.md`** (`ff742d8c`, before any arm's row): the design, τ = 0.25 s from 3.8e's lag and 0.40 s as the
  sensitivity (both before the read-out), the levels' rule (`a8afd762`, pushed at 02:43 before the read-out runs ended:
  3.8e's levels plus the key's median bias at τ; I had seen only a partial accuracy read of 8 H turns while testing the
  reader), the read-out stage, the arms, the chosen arm's rule, the diagnostic's condition and the predictions.
- **Addendum 1** (`1e8b0caf`, 04:00, after the bench and before any long turn or full report was read): the controls
  hold; the cell moved, so the diagnostic D-H is not run; the chosen arm by the rule is A-H.

## 4. The arms and rule 9's four lines

*The bench: Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3, his address with the braced legs
(`&cueLater=on&plantFloor=6&flows=three&legTwist=braced` + the arm's switches), the full stick ±1 from tS 1.0 for 1.0 s,
held to tS 5.0; the deep scripts and the twin; 02:57–03:57 UTC, the probe bundled from `ff742d8c`. Labels by the report's
own cause rule (`stability-report.mjs --mode full --only big --reuse`). H is the board's heading change toward the steer,
tS 1.0 → 2.5 (the `o` row's `hdg`, world frame), paired over the rides up at 2.5 in both. Inside the steer: fellAt ≤ 2.0.
Readers `tools/read-arm.sh` (3.8e's `arms.py`, `edge.py`, `chain.py`, `three.py`, 3.8d's review `p15d`, `p16d`, `p18d`),
`tools/fast.py`, `tools/cell.py`; outputs `out/<arm>-*.out`.*

### 4.1 Rule 9, lines 1–3, on the 36 Compress turns paired with today

| arm | line 1: balance falls ≤ 9 (inside / after) | line 2: paired H vs today ≥ 0 (pairs; up/down) | line 3: no Compress turn lasting today lost | lines met |
| --- | --- | --- | --- | --- |
| braced (reference) | ✓ 9 (0 / 9) | ✗ −0.78 (15; 7/8) | ✓ 0 | 1, 3 |
| E-H-keep (3.8e) | ✗ 11 (0 / 11) | ✓ +5.11 (16; 14/2) | ✓ 0 | 2, 3 |
| E-M-keep (3.8e) | ✓ 9 (0 / 9) | ✓ +1.72 (15; 9/6) | ✓ 0 | 1, 2, 3 |
| **A-H** (chosen) | ✓ **7** (0 / 7) | ✓ +3.19 (16; 11/5) | ✓ 0 | **1, 2, 3** |
| A-M | ✓ 9 (0 / 9) | ✓ +0.61 (15; 8/7) | ✓ 0 | 1, 2, 3 |
| A-H-40 (τ 0.40 s) | ✓ 6 (0 / 6) | ✗ −0.64 (16; 8/8) | ✓ 0 | 1, 3 |
| A-braced | ✓ 9 (0 / 9) | ✗ −1.03 (15; 6/9) | ✓ 0 | 1, 3 |

**The chosen arm** (registered rule: the most of lines 1–3; then the fewest Compress balance falls after the release;
then the larger Compress H against braced): A-H and A-M meet lines 1–3; A-H has 7 Compress falls after the release against
A-M's 9. **A-H.** Lines 3 (every ride) and 4 need the full report: §7.

### 4.2 Both goals per stance, against braced and against the same lean without the key

| arm | stance | balance falls (in / after) | lost vs braced | H vs braced, paired median (pairs; up/down) | H vs the same lean without the key (E-H-keep / E-M-keep; pairs; up/down) | gap to braced's tall, same rides: arm / braced |
| --- | --- | --- | --- | --- | --- | --- |
| braced | Compress | 9 (0/9) | — | — | — | −13.2 |
| braced | Crouch | 6 (0/6) | — | — | — | −14.5 |
| E-H-keep | Compress | 11 (0/11) | 4 | +8.95 (21; 21/0) | — | −3.9 / −12.8 |
| E-H-keep | Crouch | 12 (2/10) | 7 | +6.64 (19; 19/0) | — | −6.4 / −14.1 |
| **A-H** | Compress | **7 (0/7)** | 1 (`s3:w13:compress:left`) | **+3.16 (23; 18/5)** | −3.30 (22; 1/13) | −10.4 / −13.2 |
| **A-H** | Crouch | 9 (1/8) | 5 | +1.21 (23; 17/6) | −4.96 (19; 0/12) | −13.4 / −14.5 |
| A-M | Compress | 9 (0/9) | 1 (`s3:w13:compress:left`) | +1.13 (23; 19/4) | −1.98 (22; 0/15) | −10.3 / −13.2 |
| A-M | Crouch | **6 (0/6)** | 1 (`s1:w6:crouch:left`) | −0.34 (23; 9/14) | −3.86 (19; 0/12) | −18.8 / −14.5 |
| A-H-40 | Compress | 6 (0/6) | 1 (`s1:w6:compress:left`) | −5.86 (23; 7/16) | −13.57 (22; 0/14) | −20.1 / −13.2 |
| A-H-40 | Crouch | 4 (1/3) | 2 | −4.28 (23; 8/15) | −10.35 (19; 0/12) | −22.7 / −14.5 |
| A-braced | Compress | 9 (0/9) | 1 (`s1:w6:compress:left`) | −0.22 (23; 3/12) | −0.22 against E-braced | −14.8 / −13.2 |
| A-braced | Crouch | 6 (0/6) | 0 | −0.17 (23; 0/12) | −0.17 against E-braced | −15.7 / −14.5 |

*Straight rides: Compress and Crouch 1 balance fall each in every arm (braced 1 / 1): the stick asks no lean. A-H against
3.8d's H (no edge): Compress 7 against 13, −3.15° (20; 1/11); Crouch 9 against 14, −2.29° (16; 0/9). A-H's Crouch loses two
Crouch turns that last today (`s1:w11:crouch:left`, `s3:w3:crouch:left`), and four of its Crouch falls come late (tS
3.5–5.0, against E-H-keep's none).*

### 4.3 The turn: medians, means, the fast rides and the first trap

*`three.py` (H by tS 2.5 on the rides up at 2.5 in all three runs) and `fast.py` (the five fastest by the same lean
without the key, by name; `out/<arm>-fast-vs*.out`).*

| arm | stance | vs the same lean without the key: median / mean (n) | vs braced: median / mean | the 5 fastest: arm / without the key / braced (mean deg; arm further than braced) |
| --- | --- | --- | --- | --- |
| A-H (vs E-H-keep) | Compress | −3.60 / −5.58 (21) | +2.69 / +3.48 | 26.6 / 41.7 / 27.3 (1 of 5) |
| A-H (vs E-H-keep) | Crouch | −4.96 / −11.25 (19) | +2.08 / +2.32 | 24.6 / 60.3 / 25.1 (2 of 5) |
| A-H (vs H) | Compress | −3.60 / −11.09 (19) | +2.69 / +3.78 | 26.6 / 61.1 / 27.3 (1 of 5) |
| A-M (vs E-M-keep) | Compress | −1.98 / −3.51 (22) | +0.87 / +1.55 | 28.4 / 37.3 / 26.4 (4 of 5) |
| A-M (vs E-M-keep) | Crouch | −3.86 / −10.12 (19) | −0.18 / −1.34 | 19.9 / 51.4 / 25.1 (1 of 5) |
| A-H-40 (vs E-H-keep) | Compress | −14.48 / −11.66 (21) | −5.34 / −2.60 | 18.3 / 41.7 / 27.3 (0 of 5) |
| A-H-40 (vs E-H-keep) | Crouch | −10.35 / −15.79 (19) | −3.63 / −2.22 | 16.2 / 60.3 / 25.1 (0 of 5) |
| A-braced (vs braced) | Compress | −0.22 / −0.97 (23) | the same | — |

The five fastest A-H Compress rides by name (deg by tS 2.5; A-H / E-H-keep / braced): `s1:w6:left` 32.0 / 55.7 / 33.5;
`s2:w6:left` 28.4 / 48.1 / 26.4; `s1:w11:left` 25.7 / 39.4 / 25.7; `s2:w6:right` 23.1 / 33.1 / 26.1; `s1:w11:right`
23.8 / 32.1 / 24.7.

**The first trap, per arm** (registered: fewer falls than the same lean without the key while the mean turn drops more
than the median, or the fast rides turn no further than braced's):
- **A-H is in it on its fast rides.** It falls 7 against E-H-keep's 11 (Compress) and turns its five fastest Compress
  rides as braced does (26.6° against 27.3°); the mean drops more than the median against E-H-keep (−5.6 against −3.6)
  and far more against H (−11.1). Its gain against braced (+2.7° median, +3.5° mean; +2.1° on the 46 rides below the
  edge, 35 up, `out/A-H-p16d.out`) sits on the middle rides, not the fast ones.
- **A-M** has E-M-keep's 9 Compress falls (no stability gain there) and gives back turn (−2.0° median, −3.5° mean); its
  fast Compress rides still turn further than braced (4 of 5). Its Crouch is in the trap: 6 falls against 14 by turning
  its fast Crouch rides less than braced (19.9° against 25.1°).
- **A-H-40 is deep in it:** the fewest falls (6, 4) by turning less than braced (−5.9°, −4.3°), its fast rides 0 of 5.
- **A-braced** changes nothing measurable: braced's falls, −0.2° (the edge acted on 18 Compress rides, late, cut 2.5° at
  the release).

### 4.4 When the edge acted (`tools/edge.py`, `out/<arm>-edge.out`)

| arm | stance | rides acted on (of 36) | first on, tS median (q10–q90) | time on, s | cut at tS 2.0, deg (largest) | key at first on: roll / moment | falls after the release: acted / not |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A-H | Compress | 22 | 1.52 (1.47–1.58) | 0.38 | 17.8 (37.5) | 27.6° / 88 N·m | 6 of 21 / 0 of 7 |
| A-H | Crouch | 22 | 1.42 (1.35–1.75) | 0.40 | 16.7 (34.0) | 27.8° / 68 N·m | 4 of 20 / 0 of 7 |
| A-M | Compress | 19 | 1.60 (1.55–1.65) | 0.25 | 6.8 (25.4) | 28.1° / 88 N·m | 5 of 18 / 3 of 10 |
| A-M | Crouch | 19 | 1.58 (1.53–1.67) | 0.37 | 22.5 (34.3) | 27.5° / 78 N·m | 2 of 18 / 2 of 10 |
| A-H-40 | Compress | 20 | 1.38 (1.35–1.53) | 0.63 | 45.0 (54.2) | 30.4° / 69 N·m | 4 of 20 / 0 of 8 |
| A-H-40 | Crouch | 20 | 1.33 (1.30–1.60) | 0.66 | 44.8 (57.5) | 31.4° / 71 N·m | 2 of 19 / 0 of 8 |
| A-braced | Compress / Crouch | 18 / 15 | 1.63 / 1.82 | 0.18 / 0.15 | 2.5 / 9.3 | 27.8° / 83 N·m | 4 of 17, 2 of 14 / 3 of 11, 2 of 14 |

*3.8e's E-H-keep first acted at tS 1.70 (Compress) and 1.68 (Crouch); A-H acts 0.18–0.26 s sooner.*

### 4.5 The chain (A-H against E-H-keep, `tools/chain.py`, `out/A-H-chain-vsE-H-keep.out`)

*The 44 deep turns the edge acted on, paired with E-H-keep's same ride; median of A-H less E-H-keep, toward the steer,
world frame; in brackets A-H's own and E-H-keep's.*

| tS | lean sent | bank | roll | M (N·m) | yaw rate (deg/s) | H since 1.0 |
| --- | --- | --- | --- | --- | --- | --- |
| 1.70 | −14.7 (50.1; 64.2) | −1.4 | −0.8 (17.9; 20.5) | −0.8 | +4.2 | +0.7 |
| 1.80 | −14.6 | −3.9 | −2.7 | −8.9 | +0.4 | +0.8 |
| 1.90 | −12.6 | −6.7 | −5.1 | −16.7 | −3.4 | −0.1 |
| 2.00 (the release) | −9.9 (49.9; 61.3) | −9.6 | **−7.7 (16.4; 26.9)** | **−15.6 (65.5; 80.0)** | −3.5 | −1.4 |
| 2.20 | −9.5 | −8.0 | −6.0 | −10.8 | −9.8 | −6.2 |
| 2.50 | −0.1 | −7.6 | −6.3 (12.4; 28.5) | −14.3 | −11.3 | −6.9 |

- **This time the cut reaches the board by the release.** The lean sent is 15° lower by tS 1.70; the body's bank is 1.4°
  lower then and 3.9° at 1.80, the board's roll 2.7° lower at 1.80; at the release the roll is 7.7° lower and the moment 15.6 N·m lower (3.8e's E-H: 0.8°
  and +0.3 N·m).
- **The turn pays after the release:** the yaw rate is 3–11 deg/s lower from tS 1.9, and H is 6.9° lower by 2.5 on these
  rides. While the cut acts before the board answers (tS 1.6–1.8) the turn is a little faster (+4 deg/s), as in 3.8e.

## 5. The release table (the causal reading)

*As 3.8d's and 3.8e's: the coordinator's `p15d.py` and `p18d.py` unchanged; the deep turns (Compress and Crouch pooled),
rides up at tS 2.0, s1 w9 apart; the board's roll (`o` row) and M = −side × qRid (`w` row) at tS 2.0; a fall after the
release is a balance fall in tS 2.0–3.5. Falls / rides in each cell. `out/<arm>-p15d.out`, `-p18d.out`; ride by ride
`tools/cell.py`, `out/<arm>-cell-vs*.out`.*

| run | M ≥ 70 and roll ≥ 25° (the edge cell) | M < 70 and roll < 25° | M ≥ 70, roll < 25° | M < 70, roll ≥ 25° |
| --- | --- | --- | --- | --- |
| braced | 4 of 4 | 1 of 36 | 1 of 9 | 0 of 3 |
| H (3.8d) | 16 of 19 | 0 of 21 | 0 of 6 | 1 of 2 |
| E-H-keep (3.8e) | 13 of 20 | 0 of 21 | 0 of 6 | 0 of 3 |
| **A-H** | **3 of 3** | 1 of 39 | **3 of 8** | 0 of 1 |
| A-H-40 | 3 of 3 | 0 of 47 | — | 0 of 1 |
| M, E-M-keep | 11 of 11 | 1 of 26 | 2 of 9 | 0 of 4 |
| A-M | 4 of 4 | 2 of 35 | 2 of 10 | 0 of 3 |
| A-braced | 3 of 3 | 1 of 35 | 3 of 11 | 0 of 3 |

**Ride by ride: the rides the key moved out of the cell, and whether they then last** (`cell.py`; the same seed, wave and
side; up at tS 2.0 in both):

| run against reference | the reference's cell rides | left in the cell (falls: ref → run) | moved out (falls after the release: ref → run) | the reference's other rides (falls: ref → run) |
| --- | --- | --- | --- | --- |
| A-H vs E-H-keep | 20 | 2 (2 → 2) | **18 (11 → 4)** | 30 (0 → 0) |
| A-H vs H | 19 | 0 | **19 (16 → 4)** | 29 (1 → 0) |
| A-M vs E-M-keep | 11 | 2 (2 → 2) | **9 (9 → 1)** | 39 (3 → 3) |
| A-H-40 vs E-H-keep | 20 | 2 (2 → 2) | **18 (11 → 0)** | 30 (0 → 0) |
| A-braced vs braced | 4 | 3 (3 → 3) | 1 (1 → 1) | 48 (2 → 3) |

- **The key ahead empties the cell.** With H's lean, 18 of E-H-keep's 20 cell rides end the steer below it (roll 14–23°
  against 26–39°, the moment 25–85 against 71–107 N·m).
- **The rides moved out then mostly last.** Of the 18, E-H-keep loses 11 after the release and A-H 4; with M's lean 9 → 1;
  at 0.40 s 11 → 0. The rides left in the cell still fall (2 of 2 in each arm), and the rides that were never in it are
  unchanged (A-H 0 → 0).
- **So the edge cell is a cause, not only a correlation,** within this bench: moving a ride out of it by lowering the lean
  asked about 0.4 s before the release removes most of its falls after the release. The four A-H rides that still fall
  were moved to M ≥ 70 N·m with the roll below 25° (`s2:w10:compress:right` 75 N·m, `s3:w13:compress:left` 71,
  `s3:w13:crouch:left` 77, `s3:w13:crouch:right` 66): the moment's half of the cell moved less.
- **The cost is the turn on the same rides** (§4.3): the moved rides include the fast ones, and they turn as braced's.

## 6. The long turn

*The same bench with `TURN_FOR=2.0`, `HOLD=6` (the stick ±1 from tS 1.0 to 3.0), 03:57–04:14 UTC. Inside the steer:
fellAt ≤ 3.0; after: later. H by tS 3.0 (tS 1.0 → 3.0). References 3.8d's `braced-long` and `M-long`, 3.8e's
`E-H-keep-long` and `E-M-long` (read only). `out/A-H-long-*.out`, `out/A-M-long-*.out`.*

| run | stance | balance falls (in / after) | H by 3.0 vs braced-long (pairs; up/down) | vs the same lean (E-H-keep-long; M-long) | three runs: vs braced-long median / mean | gap to braced-long's tall: run / braced-long |
| --- | --- | --- | --- | --- | --- | --- |
| braced-long | Compress | 20 (9 / 11) | — | — | — | −21.1 |
| braced-long | Crouch | 18 (8 / 10) | — | — | — | −21.9 |
| E-H-keep-long | Compress | 19 (9 / 10) | +4.86 (14; 10/4) | — | — | −15.2 / −19.2 |
| **A-H-long** | Compress | **17 (7 / 10)** | **−4.88 (16; 6/10)** | −4.78 (16; 2/10) | −1.54 / −4.17 (14) | −30.0 / −21.1 |
| A-H-long | Crouch | 15 (8 / 7) | −12.25 (15; 3/12) | −12.71 (11; 2/7) | −1.49 / −5.43 (11) | −36.5 / −21.9 |
| A-M-long | Compress | 18 (9 / 9) | −4.64 (16; 3/13) | −7.18 vs M-long (13; 1/9) | −1.42 / −6.06 (13) | −29.4 / −21.1 |
| A-M-long | Crouch | 17 (8 / 9) | −3.08 (17; 2/15) | −11.31 vs M-long (12; 1/7) | −1.30 / −4.64 (12) | −35.2 / −20.3 |

- **On the long turn both arms are in the first trap.** A-H-long falls 17 in Compress against braced-long's 20 and
  E-H-keep-long's 19, but turns −4.9° less than braced-long (median), and its five fastest Compress rides turn 36.5°
  against braced-long's 48.2° and E-H-keep-long's 51.8° (0 of 5 further than braced; `out/A-H-long-fast.out`).
- **Why:** with 2 s of stick the key stays on (the edge acted on 25 Compress rides, from tS 1.52, for 0.78 s, up to 4
  times a ride; `out/A-H-long-edge.out`), so the lean sent is held near the body's own for most of the turn.
- 3.8e's E-H-keep-long was the one arm a little better than braced on both goals on the long turn (19 falls, +4.9°);
  keying the same action earlier gives that turn back.

__FULL__

