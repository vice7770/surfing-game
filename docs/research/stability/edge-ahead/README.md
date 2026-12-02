# 3.8g: the edge keyed on the balance's own loop run forward

*Builder: Claude Opus 5.5, high effort, 2026-12-02 02:29 – 06:31 UTC (an interim hand-back at 02:58; resumed on the coordinator's word at 03:57) (times below are UTC). Branch `claude/edge-ahead`,
from the brief `2282a79f` (on `claude/roll-edge` `7ef99e1a`). Brief: `BRIEF.md`. Registration: `REGISTRATION.md` (the
levels' rule `a8afd762`, pushed before the read-out runs ended; the registration `ff742d8c`, before any arm's row;
addendum 1 `1e8b0caf`, the chosen arm, before any long turn or full report was read).*

**The answer, in seven lines.**
- **Ahead, the edge comes in time.** Keyed on the balance's own loop run 0.25 s forward, it first acts at tS 1.52
  (Compress, H's lean) against 3.8e's 1.70; the cut reaches the board by the release (the roll 7.7° lower, the moment
  15.6 N·m lower at tS 2.0, against 3.8e's 0.8° and +0.3) (§4.5).
- **It empties the edge cell, and the cell is a cause.** With H's lean, 18 of E-H-keep's 20 cell rides end the steer below
  it; they fall after the release 4 times against 11. With M's lean 9 → 1; at 0.40 s 11 → 0. The rides left in the cell
  still fall (§5).
- **A-H, the chosen arm, meets rule 9's lines 1–3 on the bench:** Compress 7 balance falls (all after the release) against
  braced's 9 and E-H-keep's 11, +3.2° against braced and +3.2° against today, none lost (§4.1).
- **But it pays in turn, the first trap on the fast rides.** A-H turns −3.3° (median; −5.6° mean) less than E-H-keep, and
  its five fastest Compress turns no further than braced's (26.6° against 27.3°; E-H-keep 41.7°). The key is not
  selective: it flags about half the rides that would have lasted (§2.3, §4.3).
- **On the long turn (2 s of stick) both arms are the first trap:** A-H 17 Compress falls against braced-long's 20, but
  −4.9° of turn; 3.8e's E-H-keep-long had +4.9° at 19 falls (§6).
- **The other arms:** A-M has E-M-keep's 9 Compress falls and less turn (+1.1° against braced) and Crouch 6 against 14 by
  turning less; A-H-40 has the fewest falls (6, 4) by turning less than braced (−5.9°); A-braced changes nothing (§4).
- **No arm passes rule 9.** A-H's full report misses line 3 on every ride (braced's three and two of its own Crouch slow-end
  rides) and line 4 on Medium (braced's his way); against braced it meets line 4 and misses line 3 by those two; 20
  regression lines on 19 rides, 15 of them braced's (§7).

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

## 7. The full report and its regressions

*`npm run report:stability`'s two bundles built from `ff742d8c`'s src (the final code; `38g/rep/`), `--mode full --jobs 3
--extra '&cueLater=on&plantFloor=6&legTwist=braced&leanMetres=height&rollEdge=ahead'`, against `baseline-full.json`;
04:14–04:56 UTC, 42.3 min; the report's own last line "Exit 1" (regressions). Braced is 3.8a's switch-on full report
(`<old scratch>/38a/full-on/`). Readers `tools/full4.py` (lines 3 and 4, against today and against braced), `tools/regs.py`;
outputs `out/full4-A-H.out`, `out/regs-A-H.out`. Its 72 Big deep turns equal the bench's A-H labels ride for ride (72 of
72: standing, fall, cause and time).*

### 7.1 Line 4: balance falls by group

| group | today | braced | A-H | A-H less braced's own losses (today on the same rides) | against today / against braced |
| --- | --- | --- | --- | --- | --- |
| tw-catch | 11 | 11 | 11 | 11 (11) | ✓ / ✓ |
| tw-ride | 13 | 13 | 13 | 13 (13) | ✓ / ✓ |
| **med** | **14** | 16 | **16** (his way 2) | 14 (14) | **✗** / ✓ |
| big | 77 | 52 | **53** | 52 (77) | ✓ / ✓ |
| … tall / Compress / Crouch / Snap / his way | 15 / 19 / 20 / 22 / 1 | 13 / 9 / 6 / 23 / 1 | 13 / **7** / 9 / 23 / 1 | | |

- **Against today, line 4 misses on Medium by braced's own two his-way rides** (`med:s1:w6:hisway`,
  `med:s2:w11:hisway`): his way rides Compress straight, the stick asks no lean, the edge never acts.
- **Against braced** (counting only the losses beyond braced's own), **line 4 is met** in every group.

### 7.2 Line 3 on every ride

- **Today lasts 37 rides; A-H loses 5:** braced's own three (`big:s3:w6:none:left` at 2.82 s, `med:s1:w6:hisway` at
  4.63, `med:s2:w11:hisway` at 4.78) and **two of its own**, both Crouch turns: `big:s1:w11:crouch:left` (balance, 4.58 s:
  3.8d's M slow end, the pair going over at the end of the wave) and `big:s3:w3:crouch:left` (whitewater, 4.38 s: the slow
  ride from foam, 3.8d's Mb loss).
- **Against braced, line 3 misses by those two.** On the 36 Compress turns, 0 lost.

### 7.3 The regressions

**20 regression lines on 19 rides** (braced 16 on 16). A-H keeps 15 of braced's 16 and loses one of them
(`big:s2:w16:crouch:left`'s reserve). **No ride falls exactly 0.25 s sooner** than the baseline.

| ride | today | braced | A-H | why |
| --- | --- | --- | --- | --- |
| 15 of braced's 16 (the test wave's placed start 4, Snap 3, `big:s3:w6:none:left`, `big:s1:w9:none:right`, `big:s2:w12:crouch:left`, Medium his way 4, `med:s3:w6:none:left`) | | | the same | **Braced's** (3.8a §5, 3.8f): tall, Snap, straight and slow rides, where the edge never acts |
| `big:s1:w11:crouch:left` | lasts | lasts | falls +4.58 s | **The arm's own, the slow end** (3.8d's M had it at 4.82 s): a Crouch turn ridden on, then over at the end of the wave |
| `big:s3:w3:crouch:left` | lasts (reserve 0.236) | lasts | falls +4.38 s (whitewater), reserve 0.008 | **The arm's own, the slow end** (3.8c's s3 w3, the ride from foam; 3.8d's Mb had it) |
| `big:s3:w3:compress:left` | reserve 0.350 | — | reserve 0.136 (−0.215) | **The arm's own**, the same slow wave in Compress: it lasts, with less reserve |
| `tw-catch:crouch:right` | falls +3.30 s | — | falls +3.02 s (−0.28 s) | **The arm's own**, the test wave's Crouch turn: 0.03 s past the report's 0.25 s line. Not traced (the report's ride bundle prints no edge rows) |

- **The Compress turns** have none of the arm's own regressions; **the straight rides and the test wave's other 25 rides**
  are braced's.

### 7.4 Rule 9, all four lines

| arm | line 1 | line 2 | line 3, every ride: against today / against braced (Compress turns) | line 4: against today / against braced | passes |
| --- | --- | --- | --- | --- | --- |
| E-H-keep (3.8e, bench) | ✗ 11 | ✓ +5.11° | not run (✓ 0) | not run | no |
| **A-H** | ✓ 7 | ✓ +3.19° | ✗ 5 / ✗ 2, both Crouch (✓ 0) | ✗ Medium 16/14 / ✓ | **no** |
| A-M, A-H-40, A-braced (bench only) | ✓ 9, 6, 9 | ✓ +0.61°; ✗ −0.64°, −1.03° | not run (✓ 0) | not run | no |

## 8. Controls

| control | result |
| --- | --- |
| `./node_modules/.bin/tsc -b` | clean (the final code) |
| The gain lock (`stabilityGains.test.ts`) and the touched suites, `vitest run` by path | **16 files, 314 of 314** (05:05–05:07 UTC, each file alone; `out/vitest-files.out`): `edgeAhead` 5, `rollEdge` 7, the gain lock 5, `leanMetres` 8, `twistPicture` 8, `ankleLever` 6, `lowerStance` 4, `threeFlow` 7 and `.timing` 1, `PhysicalMode` 127 and `.barrel` 4, `RideSession` 28, `SurfZoneRunner` 45, `.device` 3, `.tube` 3, `predictiveBalance` 53. **`SurfZoneSimulation.test.ts` (106 tests) did not finish** within 25 or 55 min (its first 15 tests passed in a verbose run); this round changes only a type union in `SurfZoneSimulation.ts` |
| The gain lock's files | unchanged: `git diff 7ef99e1a -- src/physics/stabilityGains.test.ts docs/research/stability/gains.json` is empty |
| `edgeAhead.test.ts` (5 of 5) | τ = 0 is `keep` frame for frame and probe for probe (flat water, every stance, both sides, `moment` and `height`; and with the edge forced); the read-out inert frame for frame; `keepDesign` false by default; one tick ahead is Φ x̂ + Γ (u + b̂) with the command sent; the forward law reproduces the tick's reference (1e-10) and raw command (1e-9); tall untouched with `ahead`; the deep stances the plain arm until the first cut; the cut within the lean |
| **Switch off = braced row for row** (ro-braced, the switch off with the read-out, every script, against 3.8a's `fix-braced`) | **106,189 of 106,189** f, o and w rows equal in order, the new columns left out (`out/samerows-robraced.out`) |
| The read-out inert on the bench | ro-H = 3.8d's H, **65,013 of 65,013**; ro-M = 3.8d's M, **68,129 of 68,129** (`out/samerows-roH.out`, `-roM.out`) |
| **`ahead` at τ = 0 = 3.8e's `keep` row for row** (`KNOBS=edgeAhead=0`; 3.8e's edge columns compared too, `KEEP_EDGE=1`) | A-H-0 = E-H-keep **67,763 of 67,763**; A-M-0 = E-M-keep **68,320 of 68,320** (`out/samerows-AH0.out`, `-AM0.out`) |
| The switch-off full report (`--mode full --jobs 3`, the bundles from the final code) | the report's "Exit 0", 0 regressions, 0 improvements; **227 of 227 ride lines identical to `baseline-full.json`** in every field, and its test-wave rides **26 of 26 identical to `baseline-quick.json`** (`tools/same.py`, `out/same-off.out`); 04:14–04:57 UTC, 42.6 min |
| The switch-off quick report (`--mode quick --jobs 2`, the final code) | the report's "Exit 0", 0 regressions, 0 improvements; **26 of 26 ride lines identical to `baseline-quick.json`** in every field (`out/same-quick-off.out`); 04:57–05:17 UTC, 20.2 min |
| The Canyon byte check (`scripts/m1-cpu-bench.ts`, prelude `?canyonWaves=true`, `--spot canyon --steps 3600`, a fresh state, built from the final code) | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: **at the reference** (04:57–05:02 UTC, from `908d5bd8`, whose src is the final code; `byte-check.txt`) |
| The online pin | `main.ts` carries `rollEdge: undefined` (unchanged); `rollEdgeSwitch` reads `ahead` only from a dev address |
| Every arm's build | every run's `built` row printed `rollEdge` (and `leanMetres`) asked and built as requested; the knobs printed in every `control` row |

## 9. For Vicente

- **What I tried.** 3.8e added a limit: when you hold Compress or Crouch and steer, and the board is far over on its rail,
  the balance stops leaning you further in. It came too late. This round lets the balance look a quarter second ahead,
  with its own picture of you and the board, and act then.
- **It comes in time now.** The board is about 8° less far over when you let go of the stick.
- **And that is why the late falls happened.** The turns that the limit kept away from the edge mostly stay up after you
  let go: 4 falls instead of 11 on the same 18 turns. So "too far over when you let go" really causes those falls.
- **The cost is the turn.** The look-ahead is not picky: it also stops about half the turns that would have been fine. On
  a 1 s turn in Compress, with the bigger lean from 3.8d (`height`): 7 falls of 36 instead of 9 with the braced legs
  alone, and about 3° more turn than the braced legs. But the fastest turns now turn only as much as the braced legs.
- **On a 2 s turn, like your recording,** it falls a little less (17 instead of 20) but turns about 5° less than the braced
  legs. That is not progress.
- **Nothing passes your four tests.** Two slow Crouch rides now fall at the end of the wave, and the braced legs' own
  Medium rides still fall.
- **What it teaches:** the falls after a deep turn can be prevented, but only by acting earlier on the turns that need it.
  The balance needs a better way to tell those turns from the good ones.

## 10. Findings

1. **The key ahead acts in time.** Run 0.25 s forward, the balance's loop crosses the levels at tS 1.50 (H) and 1.58 (M),
   0.2–0.35 s before 3.8e's key now; the cut lowers the board's roll 7.7° and the moment 15.6 N·m by the release (§4.5).
2. **The edge cell is a cause on this bench.** The rides moved out of it fall after the release far less (A-H 11 → 4 of
   18, A-M 9 → 1 of 9, A-H-40 11 → 0 of 18); the rides left in it still fall (2 of 2); the rides never in it are
   unchanged (§5). This closes 3.8d's open question.
3. **The key ahead is not selective.** It reads the roll +5° high at 0.25 s (+9° late in the steer) and flags 17 of H's
   31 and 21 of M's 36 lasting rides: holding the lean asked, the loop runs every deep turn toward a steady turn past the
   edge (§2.3).
4. **So the stability gain is bought with turn on the fast rides.** A-H's five fastest Compress turns turn 26.6° against
   braced's 27.3° and E-H-keep's 41.7°; its +2.7° median gain against braced sits on the middle rides (§4.3).
5. **The longer horizon is worse.** At 0.40 s the cut reaches 45° by the release, the fewest falls and the slowest turn
   (§4.2, §4.4).
6. **On the long turn the key stays on for most of the turn** (0.78 s, up to four episodes) and gives back the turn
   3.8e's E-H-keep-long had (−4.9° against braced-long at 17 falls) (§6).
7. **A-H's own losses are slow-end Crouch rides** (`big:s1:w11:crouch:left`, `big:s3:w3:crouch:left`) and one test-wave
   Crouch turn 0.28 s sooner; its Compress turns lose none (§7).

## 11. Predictions against results (registered before each run was read)

| run | predicted | result | |
| --- | --- | --- | --- |
| A-H | Compress 5–11 (0–2 / rest); +2 to +8° vs braced; −7 to −1° vs E-H-keep; Crouch 7–13, +2 to +6°; the cell 8–16 rides, 50–90 % falling | 7 (0/7); +3.16°; −3.30°; Crouch 9, +1.21°; the cell 3 rides, 3 falling | falls and turn held; **Crouch's turn and the cell refuted: the cell emptied far more** |
| A-M | 5–9; −1 to +3°; −4 to 0° vs E-M-keep; Crouch 8–14, 0 to +3°; cell 3–10 | 9; +1.13°; −1.98°; Crouch 6, −0.34°; cell 4 | held but **Crouch (fewer falls, less turn)** |
| A-braced | 6–9; −2 to 0°; Crouch 4–7, −2 to 0°; cell 1–4 | 9; −0.22°; 6, −0.17°; 3 | held |
| A-H-40 | 4–11; 0 to +7°; −9 to −1° vs E-H-keep; Crouch 6–13, +1 to +6°; cell 6–15 | 6; −5.86°; −13.57°; 4, −4.28°; 3 | **refuted on the turn: it turns less than braced** |
| A-H-0, A-M-0 | equal to E-H-keep, E-M-keep row for row | 67,763 / 67,763; 68,320 / 68,320 | held |
| A-H, long turn | 14–21 (5–11 inside); 0 to +5° vs braced-long; −5 to 0° vs E-H-keep-long; Crouch 14–20 | 17 (7); −4.88°; −4.78°; 15 | falls held; **the turn refuted (below braced-long)** |
| the chosen arm's full report | line 4 missed on Medium; line 3 on every ride missed (braced's three at least); 16–22 regressions | missed (16 / 14); 5 lost (braced's 3 + 2); 20 lines on 19 rides | held |
| the first trap | A-M and A-braced in it; A-H a trade unless the cell is a cause | A-M's Crouch and A-H-40 in it; A-braced no change; **A-H in it on its fast rides, though the cell is a cause** | partly held |

**The prediction that failed most:** I expected the cell to empty only in part and the turn to fall only on the rides
that would have lasted. The key emptied it almost completely, and the turn fell most on the fast rides, which are the
ones near the edge.

## 12. The edits How the Surfer Moves needs (for the coordinator; the page lives on `claude/ride-everything`)

1. **Under step 8's switch notes, after `?rollEdge`:** "`?rollEdge=ahead` (3.8g, on `claude/edge-ahead`, with
   `?legTwist=braced`, off by default): the same limit as `keep`, but keyed on where the balance's own loop says the
   board will be 0.25 s ahead (27° of roll and 60 N·m of moment toward the steer, the forward run's bias added to 3.8e's
   22° and 65). It acts in time: with `leanMetres=height`, Compress 7 falls of 36 on the 1 s turn against the braced
   legs' 9, and about 3° more turn than them, but the fastest turns turn only as the braced legs do; on the 2 s turn 17
   falls against 20 and about 5° less turn." Described as a switch.
2. **In "What goes wrong in Compress and Crouch (measured)", the 3.8d/3.8e item:** add "3.8g: the board's state when you let
   go is a cause of the late falls, not only a sign: the turns kept off the edge by acting a quarter second ahead fall
   after the release 4 times in 18 instead of 11. Acting that early on every deep turn costs the fast turns their extra
   turn."
3. **"What to change", option F (the lean asked in metres):** "acting ahead of the board (3.8g): built and tested; in time
   and causal, but the look-ahead with the lean held cannot tell the turns that will fall from the fast good ones, so it
   is the first trap on the fast rides. The open part is a key that separates them."

## 13. What is his to decide

1. **Whether to ride A-H for feel** (`&legTwist=braced&leanMetres=height&rollEdge=ahead`), labelled as not passing: on the
   1 s turn it falls less than the braced legs (7 against 9) with about 3° more turn, but its fastest turns are no faster
   than the braced legs'; on a 2 s turn it falls a little less and turns about 5° less. Serving is the coordinator's.
2. **His rulings still open:** braced as a default (3.8f), the ankle by height, the 0.25 s rule's reading and the damping's
   size. This round changes none of them; against braced, A-H meets line 4 and misses line 3 by two slow-end Crouch rides.

## 14. What is not done

- **No arm passes rule 9.** Nothing is served.
- **The key's selectivity was not improved.** The registration fixed the levels by the bias rule; a key that separates
  the rides that fall (for example by how fast the board nears the edge, or a smaller, graded cut) is a next round's
  question, with its own registration.
- **A-M, A-H-40 and A-braced have no full report** (only A-H, the chosen arm, has one). A-M's long turn was run; A-H-40's
  was not.
- **The test wave's `tw-catch:crouch:right` regression (0.28 s sooner) is not traced:** the report's ride bundle prints no
  edge rows.
- **The diagnostic D-H was not run:** A-H moved 18 of 20 rides out of the cell, so it was not needed (addendum 1).
- **The quick report was run once, on the final code with the switch off**, not after each change; between changes the
  unit tests and the bench controls stood in.
- **`SurfZoneSimulation.test.ts` did not finish** in the sweep (§8); the round's only change to that file's subject is the
  type of `SurfZoneConfig.rollEdge`.
- **How the Surfer Moves is not edited here** (§12 lists the edits). **The water-physics advisor was not consulted**: no
  question about the water came up.

## 15. Where everything is

- **This folder** (`docs/research/stability/edge-ahead/`): `BRIEF.md`; `REGISTRATION.md` (`a8afd762` the levels' rule;
  `ff742d8c` the registration; addendum 1 `1e8b0caf`); this README; `ahead-probe.ts` (3.8e's `edge-probe.ts` with the
  read-out columns `aOn`, `aR10`–`aR40`, `aM10`–`aM40`); `explore/` (`r1.py` the read-out reader, `r2.py` the levels' rule,
  their outputs); `tools/` (3.8e's readers with paths moved; `read-arm.sh` every reader of one arm; `cell.py` the edge cell
  ride by ride; `fast.py` the fast rides by name; `full4.py` lines 3 and 4 against today and against braced; `samerows.py`
  with `KEEP_EDGE`); `out/` (a copy of every reader's output).
- **The code:** `src/physics/AttachedRider.ts` (`rollEdge: 'ahead'`, `EDGE_AHEAD_TAU`, `EDGE_AHEAD_LEVELS`,
  `EDGE_AHEAD_READ`, `edgeLean`, `aheadRead`, `aheadProbe`), `src/physics/predictiveBalance.ts`
  (`PredictiveController.ahead`, `keepDesign`), `src/physics/wobbleKnobs.ts` (`edgeAhead`, `edgeReadout`), the plumbing
  (`RideSession.ts`, `SurfZoneSimulation.ts`, `PhysicalMode.rollEdgeSwitch`), `src/physics/edgeAhead.test.ts`.
- **The raw rows** (`<scratch>/38g/`, `<scratch>` =
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad`):
  `runs/<run>/big_s{1,2,3}.jsonl` (+ `.log`, `rides.jsonl`, `report.md`) for `ro-H`, `ro-M`, `ro-braced`, `A-H`, `A-M`,
  `A-braced`, `A-H-40`, `A-H-0`, `A-M-0`, `A-H-long`, `A-M-long`, and links to the reference runs (`braced38a`, `H38d`,
  `M38d`, `today36z`, `braced-long38d`, `M-long38d`, 3.8e's `E-*`); `full-A-H/`, `full-off/`, `quick-off/` (the reports'
  rides, `rides.jsonl`, `report.md`), `full-*.out`, `full.log`; `bin/` (`probe.mjs` from `ff742d8c`, `probe-ro.mjs` from
  `8c8a6731` for the read-out, `stability-report.mjs` for the labels); `rep/` (the reports' bundles from `ff742d8c`);
  `bench.mjs`, `byte.txt`; `jobs-*.txt`, `queue-*.log`; `out/`.
- **Recompute:** `cd <scratch>/38g; <tools>/read-arm.sh A-H '&leanMetres=height&rollEdge=ahead' H38d '&leanMetres=height'
  E-H-keep '&leanMetres=height&rollEdge=keep'`; `python3 -I <tools>/cell.py runs/A-H runs/E-H-keep`;
  `python3 -I <tools>/full4.py full-A-H <old scratch>/38a/full-on <worktree>/docs/research/stability/baseline-full.json`.

## 16. The coordinator's review

*Claude Opus 5.5, the surfer track's coordinator, 2026-12-02, 06:32–06:45 UTC (3.8h dispatched at about 06:47 from `46c2e0c7`). Every number here is from my own readers
(`review/`, run from `<scratch>/review38g/`) on the builder's raw rows (`<scratch>/38g/`) and the reference runs. The bench:
Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3, his address with the braced legs, the full stick from tS 1.0 for 1.0 s
(the long turn: 2.0 s). The board's roll and heading in the world frame (`o` rows), toward the steer; M = −side × qRid
(`w` rows), N·m.*

### 16.1 What I reproduced

- **The controls, row for row on every field the reference row has** (`rowcmp_g.py`): A-H-0 = E-H-keep, 67,763 of
  67,763, and A-M-0 = E-M-keep, 68,320 of 68,320, the edge columns included; ro-braced = 3.8a's braced, 106,189 of
  106,189; ro-H = 3.8d's H, 65,013 of 65,013; ro-M = 3.8d's M, 68,129 of 68,129.
- **Rule 9's lines 1–3 per arm** (`p7e.py`, the reference 3.8a's braced): every cell of §4.1 and §4.2. A-H: Compress 7
  balance falls, none inside the steer; the paired H by tS 2.5 +3.19° against today (16 pairs; 11 up, 5 down) and +3.16°
  against braced (23; 18/5); no Compress turn that lasts today lost. Crouch 9 (one at tS 2.0), two lost against today.
- **The release table, cell for cell** (`p18d.py`, §5), and the registered window of the ride-by-ride table
  (`cell_g.py`): 18 of E-H-keep's 20 cell rides moved out, and their falls in tS 2.0–3.5 go 11 → 4; with M's lean 9 → 1; at
  0.40 s 11 → 0.
- **The chain** (`lag_g.py`; the 44 deep turns the key acted on before tS 2.0, paired with E-H-keep's same ride): first on
  at tS 1.50 (median; q10–q90 1.35–1.62), the cut past 5° at 1.55; the body's bank 2° lower 0.17 s later, the board's roll
  0.23 s later; at the release the roll 7.7° lower and M 15.6 N·m lower. 3.8e's E-H-keep against H on the same measure:
  first on at 1.70, the roll 0.75° lower at the release.
- **The turn** (`three_g.py`, §4.3, §6): A-H against E-H-keep −3.60° median, −5.58° mean (21 rides up in all three);
  against braced +2.69 / +3.48; the five fastest 26.6 / 41.7 / 27.3°. A-H-long against braced-long −1.54 / −4.17 (14 rides);
  its five fastest 36.5 / 51.8 / 48.2°.
- **The long turn's lines** (`p7e.py`, END = HEND = 3.0, the reference braced-long): A-H-long Compress 17 balance falls
  (7 inside), −4.88° against braced-long (16; 6/10); A-M-long 18, −4.64°; E-H-keep-long 19, +4.86°; braced-long 20.
- **The full report** (`p11g.py`, §7): the switch-off full report 227 of 227 ride lines identical to `baseline-full.json`,
  its test-wave rides 26 of 26 to `baseline-quick.json`, the switch-off quick report 26 of 26. A-H: Medium 16 balance falls
  (his way 2), Big 53 (Compress 7, Crouch 9); line 3 on every ride 5 lost, 2 of them beyond braced's own; line 4 against
  braced met in every group (Medium 14 against 14); 19 regression rides on 20 lines, 15 of braced's 16 kept and
  `big:s2:w16:crouch:left` fixed; reading "0.25 s or more" adds none. A-H's 72 Big deep turns equal the bench's labels,
  72 of 72.
- **`tsc -b`** clean. **Vitest by path**, `edgeAhead`, `rollEdge`, the gain lock and `leanMetres`: 25 of 25 (06:38 UTC).
- **The code, against rules 2 and 10.**
  - `ahead` reads only the balance's own `predicted`, the last tick's Φ, Γ, K, clamps and bias, and the command already
    sent. No other source and no oracle.
  - On his address, `tick`'s reference is the plain 'tan' steady turn: none of `waterHeel`, `faceTrim`, `holdLine`,
    `turnGains`, the entry, the calm turn, the slip aim or the tuning is on. That is the loop `ahead` runs.
  - The action only lowers the lean asked, never past the lean or to the other side. The stick still sets the turn.
  - `keepDesign` is false unless `ahead` or the read-out knob is on. With the switch off, the rows are braced's.
  - The forward run holds this tick's design (its speed, depth and rail) for the whole 0.25 s. This is a simplification;
    the read-out's bias measures its cost.

### 16.2 Corrections and additions

1. **The cell as a cause, over the whole ride.** The registered window stops at tS 3.5. Over the whole ride, the 18 moved
   rides' balance falls after the release go **15 → 7** (E-H-keep → A-H). Three of A-H's seven come after 3.5 (3.63, 4.62
   and 4.67 s), as four of E-H-keep's fifteen did. On all 20 of E-H-keep's cell rides: 13 → 6 in the window, 17 → 9 over
   the ride. With M's lean: 9 → 1 and 9 → 3. At 0.40 s: 11 → 0 and 15 → 3. **The finding holds, at about half the falls
   rather than two thirds.**
2. **What "a cause" means here.** The intervention is the lean sent from about tS 1.5. It changes the board's state at the
   release and the turn on the same rides, together. The 12 moved rides up at tS 2.5 in both turn 16.6° less by 2.5
   (median; mean 22.0°; none turns more), from a median of 43.7°. So the round shows two things. The late falls depend on
   the lean in the steer's last half second, not on the wave alone. And the edge cell marks that lean. It cannot separate
   the board's state at the release from the turn, because one cut sets both. The cell's edge is not sharp either: A-H's
   rides with M ≥ 70 N·m and the roll below 25° fall 3 of 8 (E-H-keep's, 0 of 6).
3. **The fast rides, read with their fates.** By the registered rule, A-H is the first trap on its fast rides. Its five
   fastest Compress turns (fastest with E-H-keep) turn 26.6°, against braced's 27.3°; "further than braced" is 1 or 2 of 5,
   with one tie at 25.7°. But three of those five fall after the release without the key (E-H-keep at 3.58, 3.77 and
   4.98 s; four of five with 3.8d's H). All five last with A-H, as with braced. Against braced on the 1 s bench, A-H is
   better on both goals by the median: 7 against 9 Compress falls (two rides, just past the null floor of one), and +2.7°
   median, +3.5° mean of turn. On the fast rides it equals braced. **On the 1 s bench, the turn it gives back mostly ended in
   a fall.**
4. **On the 2 s turn the trade is real.** A-H-long falls 17 times against braced-long's 20, and turns less: −4.88° paired
   (16 pairs; 6 up, 10 down), and −1.5° median, −4.2° mean on the 14 rides up in all three. Its five fastest turn 36.5°
   against 48.2°. Braced-long's five fastest all fall (3.88–5.23 s) and two of A-H-long's last, so part of this is again turn
   into a fall. But the median and the mean both drop. The 2 s turn is the one nearer his own riding (his recording: a 90°
   Compress turn in 1.8 s). **There, the key ahead gives fewer falls by turning less.**
5. **On the 2 s turn, the edge cell is not what decides the late falls** (`rel_long.py`, `speed_long.py`, `slow_seq.py`;
   the release at tS 3.0; falls after it within 1.5 s, and over the ride).
   - **The cell does not separate them there.** A-H-long has 27 of its 33 rides up at the release below both levels, and
     8 of those 27 still fall within 1.5 s (12 over the ride). Braced-long's rides below both levels fall 4 of 13. On the
     1 s bench the same cell falls 1 of 39 (A-H) and 1 of 36 (braced).
   - **Most of them come after the board slows.** Of A-H-long's 16 balance falls after the release, 12 come after the
     board's speed through the water drops below 4 m/s (median 0.48 s before the fall) and 10 below 3 m/s, the planing
     drop. Braced-long: 12 of 21 and 11 of 21. The speed is about 8 m/s at the release in falls and in rides that last;
     the rides that last still have 7–9 m/s 1.5 s later. Left and right turns alike (braced-long 10 of 15 and 11 of 18).
     *Corrected by 3.8h (`claude/after-turn` README §8 and §16.2 item 8): the rides that keep their speed were faster at
     the release (vS 10.0 against 8.1 m/s) because they turned less; "about 8 m/s" compared the falls with all the rest.*
   - **On the 1 s bench the late falls come at speed:** 9–11 m/s a quarter second before the fall (braced, A-H,
     E-H-keep).
   - **So two kinds of late fall.** After a 1 s turn, the board goes over at speed from the edge, and acting ahead helps.
     After a 2 s turn, the board mostly slows toward the planing drop first: the slow end, rule 5's ground and 3.8f's.
     Keeping the board off the edge does not reach those. I have not measured why the board slows.
6. **`SurfZoneSimulation.test.ts`** did not finish for the builder, and I did not run it. The round changes only a type in
   its subject, and the switch-off full report and the byte check show the runtime unchanged. It stays a gap.

### 16.3 Verdict

- **No arm passes rule 9.** A-H misses line 3 on every ride (two slow-end Crouch rides of its own, and braced's three) and
  line 4 on Medium (braced's own his-way rides). Nothing is served.
- **The question is answered.** Acting a quarter second ahead comes in time: the board's roll is 7.7° lower at the
  release. The late falls depend on the steer's last half second: the same waves, kept off the edge, fall after the
  release about half as often (15 → 7 of 18).
- **The key cannot tell which turns need it.** It flags about half of the turns that would have lasted. On the 1 s turn
  that costs little, because most of the turn it gives back ended in a fall. On the 2 s turn it gives fewer falls by
  turning less.
- **Both goals, A-H in Compress:** on the 1 s turn, against braced, 7 falls against 9 and +2.7° of turn (median); on the
  2 s turn, 17 falls against 20 and −4.9° of turn.
- **On the 2 s turn the late falls are mostly the slow end** (§16.2 item 5). The edge is the wrong target there.

### 16.4 His to decide

- **His rulings, unchanged by this round:** braced as a default (3.8f), the ankle by height, the reading of the 0.25 s rule
  and the damping's size.
- **A-H's feel ride** (`&legTwist=braced&leanMetres=height&rollEdge=ahead`) is his to ask for. I do not offer it now: on
  the 2 s turn, the one he rides, it turns less than the braced legs.
