# 3.8e: the board stopped before the edge while the stick is held

*Builder: Claude Opus 5.5, high effort, 2026-12-01 23:20 UTC – 2026-12-02 (times below are UTC). Branch `claude/roll-edge`,
from the brief `48c8a9e2` (on `claude/lean-metres` `a5f71279`). Brief: `BRIEF.md`. Registration: `REGISTRATION.md`
(`b15a4208`, before any arm's row; addendum 0, the balance's own moment on the control; addendum 1 `5b679cad`, `keep`,
after E-M and E-H were read; addendum 2 `d968bcbd`, the chosen arm, before any long turn or full report).*

**The answer, in seven lines.**
- **The edge acts, but too late to change the board's state at the release.** Keyed on the board's roll and the rider's
  moment as the balance predicts them now, it first acts at tS 1.83 (Compress, M's lean) and 1.70 (H's lean), and its cut
  reaches the board's roll about 0.25 s later. On the 1 s bench the release (tS 2.0) comes first: the release table is
  unchanged with M's lean (11 of 11 rides in the edge cell fall, as M) and barely changed with H's (13–14 of 20 against
  16 of 19) (§3).
- **E-M, the chosen arm, is M with one Compress fall fewer.** Compress 9 balance falls (all after the release) against
  M's 10 and braced's 9, +3.73° against braced (M's own +3.73°); Crouch 14 against braced's 6, unchanged from M. It meets
  rule 9's lines 1–3 on the bench, line 1 by one ride (`big:s1:w6:compress:left` lasts). On his two goals that is M's
  trade with one ride moved, not a measured gain (§2).
- **E-H-keep, the agility arm,** keeps most of H's turn (Compress +8.95° against braced, the gap to tall −3.9° against
  braced's −12.8°) with 11 Compress falls against H's 13 and braced's 9, Crouch 12 against H's 14 and braced's 6: still
  a trade (§2).
- **E-braced changes nothing** (every count braced's) and **the margin arm E-M-low** turns less than E-M (+2.65°) with
  the same falls (§2).
- **`keep` fixes a flaw of mine after the release** (the edge's cut eased out faster than H's lean came down, so the lean
  sent rose again, 50 → 58°); it is `on` frame for frame until the stick is let go (§1.3).
- **On the long turn (2 s of stick) the edge has time:** it holds the board at about 28° and E-M falls 18 times in
  Compress against M-long's 20, but by turning its fast rides no further than braced (the first trap). E-H-keep falls 19
  against braced-long's 20 and turns +4.9° more: the only arm a little better than braced on both goals there (§4).
- **No arm passes rule 9.** E-M's full report misses line 3 read on every ride (M's two Crouch turns, and braced's three)
  and line 4 on Medium (braced's two his-way rides); 19 regressions, braced's 16 and three of M's (§5).

## 1. The design, its key and its chain

### 1.1 The switch

- **`?rollEdge=on|low|tall|keep`** (off by default, pinned off online in `main.ts`). `AttachedRider.edgeLean`, called in
  `predictiveBank` on the balance's own tick after 3.8d's `metresLean` and before `PredictiveController.tick`. It changes
  only the lean handed to the balance: a reference change under rule 10, with `leanMetres` or alone.
- **The key (rule 2): the balance's own prediction of now** (`predictor.predicted`, the model's signs, filled on its
  previous tick):
  - the board's roll toward the steer, −side × φ̂ (x₀);
  - the rider's moment on the board toward the steer, the model's ankle torque −side × [k (θ̂ − φ̂ − δ̂) + c (θ̂̇ − φ̂̇)]
    (k 800 N·m/rad, c 80 N·m·s/rad, the body's own ankle; `rollModel.ts` books the same torque as the ankle's);
  - the body's own lean toward the steer, −side × θ̂ (x₂), which the lean sent is eased toward.
- **When:** a deep stance asked (Compress or the crouch; `tall` adds standing tall, a check only), the stick past its
  deadband, and both the roll and the moment at or past the level. It lets go once either is a band below (2°, 5 N·m).
- **What:** the lean sent is the lean (the stick's, or `leanMetres`' sent) less a cut toward the steer. While the edge is
  on, the cut moves toward the lean less the body's own lean, at the lean's own pace (1.4 rad/s); otherwise back toward
  0 at the same pace. The cut is never negative and never more than the lean: the lean sent is never more than without the
  switch, and never on the other side. `keep` (addendum 1): once the stick is let go, the cut comes out no faster than the
  lean itself comes down, so the lean sent never rises after the release.
- **The levels** (registered from 3.8d's rows, `REGISTRATION.md` §0 and addendum 0): `on` and `keep` 22° and 65 N·m;
  `low` (the margin arm) 20° and 60 N·m.
- **Why not hold the lean sent.** In 3.8d's rows the lean sent reaches 95 % of its top by tS 1.55–1.65 (medians), and the
  board nears the edge at about tS 1.9: a hold at the edge would change almost nothing.
- **No motor, gain, weight, sense or bound changes; no default changes.**

### 1.2 The key on the bench (the switch off: `ctl-M`, `ctl-braced`)

*Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3, his address `&cueLater=on&plantFloor=6&flows=three&legTwist=braced`
(+ `&leanMetres=moment`), the full stick ±1 from tS 1.0 for 1.0 s, held to tS 5.0; the deep turns (Compress and Crouch,
left and right), standing frames. `explore/e5.py`; `explore/e5-ctlM.out`, `e5-ctlbraced.out`.*

- **The balance's predicted roll** tracks the board's (`pRoll − roll` at tS 1.5–2.0: median +0.3°, q10–q90 −2.5 to
  +2.8°, 3.8d's M rows).
- **The balance's predicted moment `pM`** against the rows' M = −side × qRid at tS 1.5–2.0: median −3.2 N·m (M) and −4.1
  (braced), q10–q90 about ±22 N·m; at tS 2.0 the medians agree within 2–3 N·m (61.5 against 63.8 with M).
- **What the key catches** (M's 14 falls after the release; rides that reach roll ≥ 22° with `pM` ≥ 65 N·m in tS 1.0–2.0):
  12 of the 14 falls and 7 of the 36 lasting rides, first at tS 1.93 (median). Braced: 4 of its 6 falls and 1 lasting.

### 1.3 The chain on the bench: the cut, then the board 0.25 s later

*The rides the edge acted on (`edOn` = 1 on any frame), paired with the same ride without the edge (E-M with 3.8d's M,
E-H and E-H-keep with 3.8d's H), median of the arm less the reference at each tS, toward the steer, world frame; in brackets
the arm's own and the reference's. The lean sent (deg) is `mS` less the cut; bank, roll (deg); M = −side × qRid (N·m);
the yaw rate (deg/s); H since tS 1.0 (deg). `tools/chain.py`; `out/E-M-chain.out`, `out/E-H-chain.out`,
`out/E-H-keep-chain.out`.*

| tS | E-H − H: lean sent | bank | roll | M | yaw rate | H | E-M − M: lean sent | roll | M |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1.70 | −1.3 (67.6; 68.6) | 0.0 | 0.0 (22.9) | 0.0 (71.0) | +0.1 | 0.0 | 0.0 (64.2) | 0.0 (13.8) | 0.0 (61.6) |
| 1.80 | −6.4 | −0.1 | 0.0 (23.3) | 0.0 | +1.9 | +0.1 | 0.0 | 0.0 (18.5) | 0.0 |
| 1.90 | −12.7 | −0.5 | −0.0 (26.7) | +0.3 (83.9) | +4.6 | +0.3 | 0.0 | 0.0 (24.1) | 0.0 (74.3) |
| 2.00 (the release) | −17.3 (49.7; 67.8) | −1.8 | −0.8 (30.1; 31.3) | +0.3 (90.3) | +6.0 | +0.7 | −5.2 (57.5; 62.5) | 0.0 (29.8) | +1.0 (83.9) |
| 2.10 | −8.8 (58.1; 67.1) | −5.2 | −3.3 (31.0; 36.7) | −0.1 | −0.9 | +1.0 | 0.0 | −0.2 | −0.1 |
| 2.20 | −8.2 | −11.3 | −10.5 (30.1; 45.4) | −13.4 (71.6; 88.0) | −8.7 | −0.6 | 0.0 | −0.4 | −0.4 |
| 2.30 | −0.4 | −14.0 | −14.1 | −18.8 | −7.0 | −5.5 | 0.0 | −0.4 | −1.6 |
| rides up in both | 28 at tS 1.7, 24 at 2.0, 12 at 2.3 (of 30 acted on) | | | | | | 17 at 1.7, 15 at 2.0, 9 at 2.3 (of 19) | | |

- **The cut acts at once on the lean sent and not on the board for about 0.25 s.** With H's lean the cut is −13° by tS
  1.9; the body's bank falls behind from about 1.95 and the board's roll from 2.0, and the roll is 10° lower only by tS
  2.2. The moment is unchanged through tS 2.1, then 13–19 N·m lower. Through the delay the yaw rate is a little higher
  (+2 to +6 deg/s at tS 1.8–2.0) and H gains up to +1.0° by 2.1; after it the turn is slower (−5.5° by 2.3 on these rides).
- **With M's lean the edge comes on later** (tS 1.83 Compress, 1.92 Crouch, medians) and the cut is only 5° by the
  release; the board's state at the release is unchanged (roll +0.0°, M +1.0 N·m).
- **The board's state at the release is set by the lean asked about 0.25 s before it.** A key on the state now acts after
  that. The balance's own sensing delay is 0.1 s (`PREDICT_DELAY`); the rest is the body's and the board's response.
- **After the release, without `keep`, the lean sent rose again with H's lean** (49.7° at tS 2.0, 58.1° at 2.1; the body
  at 42–44°), because the cut eased out at the lean's pace while H's own lean, held at the speed's cap, came down more
  slowly. With `keep` it stays at 47.4° through tS 2.1 and comes down with the stick (`out/E-H-keep-chain.out`). Until tS
  1.99 E-M-keep's rows equal E-M's (36,569 of 36,569 f, o and w rows); the first difference is the tS 2.0 frame.

## 2. The arms and rule 9's four lines

*The bench of §1.2. Each arm rides the deep scripts and the twin; its tall is braced's by construction (the unit test; and
E-tall, §2.4). Labels by the report's own cause rule (`stability-report.mjs --mode full --only big --reuse`, bundled from
`a59150a8`'s src). H is the board's heading change toward the steer, tS 1.0 → 2.5 (the `o` row's `hdg`, world frame),
paired over the rides up at 2.5 in both. Inside the steer: fellAt ≤ 2.0. Reader `tools/arms.py`; outputs
`out/<arm>-arms.out` (against braced), `out/<arm>-arms-vsM.out` (against 3.8d's M).*

### 2.1 Rule 9, lines 1–3, on the 36 Compress turns paired with today

| arm | line 1: balance falls ≤ 9 (inside / after) | line 2: paired H vs today ≥ 0 (pairs; up/down) | line 3: no Compress turn lasting today lost | lines met |
| --- | --- | --- | --- | --- |
| braced (reference) | ✓ 9 (0 / 9) | ✗ −0.78 (15; 7/8) | ✓ 0 | 1, 3 |
| M (3.8d) | ✗ 10 (0 / 10) | ✓ +1.72 (15; 9/6) | ✓ 0 | 2, 3 |
| **E-M** (chosen) | ✓ 9 (0 / 9) | ✓ +1.72 (15; 9/6) | ✓ 0 | **1, 2, 3** |
| E-M-keep | ✓ 9 (0 / 9) | ✓ +1.72 (15; 9/6) | ✓ 0 | 1, 2, 3 |
| E-M-low (margin) | ✓ 9 (0 / 9) | ✓ +1.72 (15; 9/6) | ✓ 0 | 1, 2, 3 |
| H (3.8d) | ✗ 13 (2 / 11) | ✓ +8.51 (16; 16/0) | ✗ 1 | 2 |
| E-H | ✗ 11 (0 / 11) | ✓ +5.11 (16; 15/1) | ✓ 0 | 2, 3 |
| E-H-keep | ✗ 11 (0 / 11) | ✓ +5.11 (16; 14/2) | ✓ 0 | 2, 3 |
| E-braced | ✓ 9 (0 / 9) | ✗ −0.78 (15; 7/8) | ✓ 0 | 1, 3 |

**The chosen arm** (registered rule: the most of lines 1–3, then the fewest Compress falls after the release, then the
larger Compress H against braced): E-M, E-M-keep and E-M-low tie on lines and falls (9); E-M has the larger H (+3.73°
against +3.72° and +2.65°). **Line 3 on every ride and line 4** need the full report: §5.

### 2.2 Beside the lines: per stance, against braced and M, the gap to tall

| arm | stance | balance falls (in/after) | lost vs braced | H vs braced (pairs; up/down) | H vs M | gap to braced's tall, same rides: arm / braced (n) | H on the rides below the edge (roll < 25° at tS 2.0) vs braced (n; up) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| braced | Compress | 9 (0/9) | — | — | — | −13.2 (22) | — |
| braced | Crouch | 6 (0/6) | — | — | — | −14.5 (22) | — |
| M | Compress | 10 (0/10) | 2 | +3.73 (22; 21/1) | — | −6.1 / −12.8 (21) | +3.0 (35; 32), both stances |
| M | Crouch | 14 (2/12) | 8 | +3.42 (19; 16/3) | — | −8.7 / −14.1 (18) | |
| **E-M** | Compress | **9 (0/9)** | 1 | **+3.73 (22; 21/1)** | 0.0 (22; 0/4) | **−6.1 / −12.8 (21)** | **+3.0 (35; 32)**, both stances; vs M +0.0 |
| E-M | Crouch | 14 (2/12) | 8 | +3.42 (19; 16/3) | 0.0 (19; 0/4) | −8.7 / −14.1 (18) | |
| E-M-keep | Compress | 9 (0/9) | 1 | +3.72 (22; 21/1) | — | −6.1 / −12.8 (21) | +3.0 (35; 32); vs M +0.0 |
| E-M-keep | Crouch | 14 (2/12) | 8 | +3.42 (19; 16/3) | — | −8.7 / −14.1 (18) | |
| E-M-low | Compress | 9 (0/9) | 1 | +2.65 (22; 20/2) | 0.0 (22; 0/8) | −8.9 / −12.8 (21) | +2.65 (36; 32); vs M +0.0 |
| E-M-low | Crouch | 14 (2/12) | 8 | +3.42 (19; 16/3) | 0.0 (19; 0/6) | −8.7 / −14.1 (18) | |
| H | Compress | 13 (2/11) | 5 | +10.56 (19; 19/0) | | +0.1 / −11.8 (18) | +6.3 (26; 26) |
| H | Crouch | 14 (2/12) | 9 | +6.26 (16; 16/0) | | −7.3 / −14.4 (15) | |
| E-H | Compress | 11 (0/11) | 4 | +8.95 (21; 21/0) | +5.05 (20; 18/2) | −2.0 / −12.8 (20) | +6.3 (26; 26) |
| E-H | Crouch | 14 (2/12) | 9 | +6.57 (18; 18/0) | +3.12 (18; 17/1) | −6.6 / −13.8 (17) | |
| E-H-keep | Compress | 11 (0/11) | 4 | +8.95 (21; 21/0) | | −3.9 / −12.8 (20) | +6.3 (26; 26) |
| E-H-keep | Crouch | **12 (2/10)** | 7 | +6.64 (19; 19/0) | | −6.4 / −14.1 (18) | |
| E-braced | Compress | 9 (0/9) | 0 | 0.0 (23; 0/0) | −3.73 (22; 1/21) | −13.2 / −13.2 (22) | 0.0 (45; 0) |
| E-braced | Crouch | 6 (0/6) | 0 | 0.0 (23; 0/0) | −3.42 (19; 3/16) | −14.5 / −14.5 (22) | |

*Straight rides: Compress and Crouch 1 balance fall each in every arm (braced 1 / 1): the stick asks no lean, the edge never
acts. "Below the edge" from the coordinator's `review/p16d.py` (both deep stances pooled, the arm's own roll at tS 2.0);
outputs `out/<arm>-p16d.out` (against braced) and `-p16d-vsM.out`.*

### 2.3 How often the edge acted (`tools/edge.py`, `out/<arm>-edge.out`)

| arm | stance | rides acted on (of 36) | first on, tS median (q10–q90) | time on, s | cut at tS 2.0, deg (largest) | at first on: roll / moment | falls after the release: acted / not |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E-M | Compress | 7 | 1.83 (1.28–1.98) | 0.15 | 9.0 (16.1) | 22.4° / 89 N·m | 2 of 6 / 6 of 22 |
| E-M | Crouch | 12 | 1.92 (1.75–1.98) | 0.08 | 5.3 (10.9) | 22.6° / 102 N·m | 8 of 9 / 2 of 17 |
| E-M-low | Compress | 12 | 1.78 (1.65–1.98) | 0.13 | 6.7 (21.4) | 20.5° / 77 N·m | 4 of 11 / 4 of 17 |
| E-M-low | Crouch | 15 | 1.88 (1.73–1.95) | 0.10 | 6.0 (12.0) | 20.3° / 89 N·m | 8 of 12 / 2 of 14 |
| E-H, E-H-keep | Compress | 15 | 1.70 (1.65–1.97) | 0.30 | 20–21 (26.7) | 22.6° / 87 N·m | 6 (keep 5) of 14 / 2 of 14 |
| E-H, E-H-keep | Crouch | 15 | 1.68 (1.58–1.90) | 0.20 | 11–12 (26.7) | 22.4° / 96 N·m | 11 (keep 9) of 12 / 1 of 14 |
| E-braced | Compress / Crouch | 3 / 4 | 1.95 / 1.90 | 0.07 / 0.12 | 4.0 / 2.8 | 22.4° / 121 N·m | 2 of 2, 2 of 3 |

*Every ride came on once (episodes: one, at most two in E-M-low). On the 1 s bench the edge acts for 0.1–0.3 s before the
stick is let go.*

### 2.4 The tall check (E-tall, never chosen)

*`&leanMetres=moment&rollEdge=tall`, `none:left,none:right` only, seeds 1–3, no twin (so no cause labels: the fall times
are compared with braced's). `out/E-tall-*.out`, `out/samerows-Etall.out`.*

- **Tall's rows change with `tall`**: 8,366 of 21,443 rows equal to braced's. The edge acted on 14 of 36 tall turns (first
  at tS 1.82, cut 13° at 2.0). Of the 26 tall rides up at tS 2.0, 13 fall by any cause in tS 2.0–3.5, as braced's 13
  (the run has no twin, so its falls carry no cause and the release table cannot be read on it). By the fall times, one
  ride lasts (`s1:w6:none:left`, braced falls at 4.78 s), one falls 0.83 s later (`s2:w10:none:right`), the rest within
  0.15 s of braced's; tall's H by 2.5 is −0.28° against braced (23 pairs; 0 up, 12 down).
- So the arms' tall is braced's only because the edge is off in tall (`on`, `low`, `keep`), as the unit test checks frame
  for frame. Tall was not the target and keeps today's design.

## 3. The release table

*As the coordinator's `review/p15d.py` and `p18d.py`, unchanged: the deep turns (Compress and Crouch pooled, left and
right), rides up at tS 2.0, s1 w9 apart; the board's roll (the `o` row) and the rider's moment M = −side × qRid (the `w`
row) at tS 2.0; a fall after the release is a balance fall after tS 2.0 and before 3.5. Falls / rides in the cell.
Outputs `out/<arm>-p15d.out`, `out/<arm>-p18d.out`.*

| arm | M ≥ 70 N·m and roll ≥ 25° (the edge cell) | M < 70 and roll < 25° | M ≥ 70, roll < 25° | M < 70, roll ≥ 25° |
| --- | --- | --- | --- | --- |
| braced | 4 of 4 | 1 of 36 | 1 of 9 | 0 of 3 |
| E-braced | 4 of 4 | 1 of 36 | 1 of 9 | 0 of 3 |
| M | 11 of 11 | 1 of 26 | 2 of 9 | 0 of 4 |
| E-M | 11 of 11 | 1 of 26 | 2 of 9 | 0 of 4 |
| E-M-keep | 11 of 11 | 1 of 26 | 2 of 9 | 0 of 4 |
| E-M-low | 11 of 11 | 1 of 27 | 2 of 9 | 0 of 3 |
| H | 16 of 19 | 0 of 21 | 0 of 6 | 1 of 2 |
| E-H | 14 of 20 | 0 of 21 | 0 of 6 | 2 of 3 |
| E-H-keep | 13 of 20 | 0 of 21 | 0 of 6 | 0 of 3 |

| the board's roll at tS 2.0 | below 15° | 15–20° | 20–25° | 25–30° | 30° or more |
| --- | --- | --- | --- | --- | --- |
| braced, E-braced | 0 of 16 | 2 of 17 | 0 of 12 | 2 of 2 | 2 of 5 |
| M, E-M, E-M-keep | 0 of 12 | 1 of 10 | 2 of 13 | 5 of 6 | 6 of 9 |
| E-M-low | 0 of 12 | 1 of 10 | 2 of 14 | 5 of 5 | 6 of 9 |
| H | 0 of 14 | 0 of 8 | 0 of 5 | 5 of 6 | 12 of 15 |
| E-H | 0 of 14 | 0 of 8 | 0 of 5 | 4 of 9 | 12 of 14 |
| E-H-keep | 0 of 14 | 0 of 8 | 0 of 5 | 3 of 9 | 10 of 14 |

- **No arm moves a ride out of the edge cell.** With M's lean the four cells hold M's counts; E-M-low moves one ride from
  25–30° to 20–25°. With H's lean the cell holds 20 rides against H's 19, and 13–14 of them fall against 16: the edge
  softens what follows the release (later falls, two Compress rides that last) but does not keep the board from the edge.
- **The cell still decides the falls after the release** in every arm (11 of 11 with M's lean), as 3.8d's review found.
  It is still a correlation: this round could not move rides out of the cell to test it as a cause (§1.3).

## 4. The long turn

*The same bench with `TURN_FOR=2.0`, `HOLD=6`: the stick ±1 from tS 1.0 to 3.0. Inside the steer: fellAt ≤ 3.0; after the
release: later. H by tS 3.0 (tS 1.0 → 3.0), paired over the rides up at 3.0 in both. References 3.8d's `braced-long` and
`M-long` (read only). `tools/arms.py` with `END=3.0 HEND=3.0`; outputs `out/E-M-long-arms.out` (against braced-long),
`-arms-vsM.out` (against M-long), `-edge.out`, `-chain.out`.*

| run | stance | balance falls (in / after) | H by 3.0 vs braced-long (pairs; up/down) | H by 3.0 vs M-long | lasts | gap to braced-long's tall, same rides: run / braced-long (n) |
| --- | --- | --- | --- | --- | --- | --- |
| braced-long | Compress | 20 (9 / 11) | — | | 2 | −21.1 (14) |
| braced-long | Crouch | 18 (8 / 10) | — | | 4 | −20.3 (14) |
| M-long | Compress | 20 (12 / 8) | +6.0 (13; 12/1) | — | | +0.2 / −17.2 (11) |
| M-long | Crouch | 20 (13 / 7) | +8.6 (12; 7/5) | — | | +1.8 / −17.4 (9) |
| **E-M-long** | Compress | **18 (9 / 9)** | +0.96 (16; 10/6) | **−0.32 (13; 2/7)** | 4 | −20.9 / −21.1 (14) |
| **E-M-long** | Crouch | 19 (12 / 7) | +8.41 (13; 8/5) | 0.0 (12; 3/4) | 3 | −8.2 / −17.8 (10) |

*Balance-fall times (s), Compress: E-M-long 2.13–2.65 (9), then 3.17–5.25 (9); M-long 2.10–2.98 (12), then 3.17–4.02 (8);
braced-long 2.13–2.68 (9), then 3.17–5.32 (11).*

- **On the long turn the edge holds the board at about 28° while the stick stays held.** On the rides it acted on (44 of
  72 deep turns; first at tS 2.03 in Compress, q10–q90 1.78–2.72; on for 0.37 s; up to 4 times per ride), paired with
  M-long: the cut −10° at tS 2.2; the roll −2° at 2.4, −5° at 2.6, −8° at 2.8, −12° at 3.0 (28.8° against 54.8°); the
  moment 5–9 N·m lower; the yaw rate up to 4.5 deg/s lower; H by 3.0 −1.4° on the rides up in both (`out/E-M-long-chain.out`).
- **It takes M-long's three late-steer Compress falls (tS 2.90–2.98) and moves the falls after the release later**
  (3.17–5.25 s against 3.17–4.02). Compress 18 balance falls against M-long's 20 and braced-long's 20; inside the steer 9,
  braced-long's count, against M-long's 12. Crouch 19 (12 inside) against 20 (13).
- **The early falls stay** (tS 2.10–2.15, 4 in Compress and 6 in Crouch, as M-long's): the board is already past 23° by tS
  2.0, before the edge's cut can reach it (§1.3).
- **On the turn it gives back M's extra turn in Compress** (`tools/three.py`, `out/E-M-long-three.out`; the 13 Compress
  rides up at tS 3.0 in E-M-long, M-long and braced-long). M-long turns them +6.0° (median) and +11.4° (mean) more than
  braced-long; E-M-long turns them +0.8° and +0.3°. The median against M-long (−0.3°) hides it: the edge leaves the slow
  rides alone and cuts the five fast ones back to braced's (`s1:w11` both sides, `s1:w6:right`, `s3:w9` both sides: M-long
  64–83°, E-M-long 38–53°, braced-long 42–60°). The gap to tall on the same rides is braced-long's (−20.9 against −21.1°).
  Crouch: +7.5° (median) and +7.1° (mean) against braced-long, M-long's +8.6° and +12.3°.
- **So on the long turn E-M is the first trap**: two Compress falls fewer than M-long (and than braced-long) by turning
  its fastest rides no further than braced. The three Compress rides it keeps up that M-long loses turn +15.4° against
  braced-long (median), so the survivors are not all slow ones.

### 4.1 E-H-keep's long turn (added, not chosen by the rule)

*The same long turn, `&leanMetres=height&rollEdge=keep`. There is no H long turn from 3.8d to pair it with; it is read
against braced-long and M-long. Outputs `out/E-H-keep-long-*.out`.*

| run | stance | balance falls (in / after) | H by 3.0 vs braced-long (pairs; up/down) | vs M-long | the 13 (Compress) / 11 (Crouch) rides up in all three: vs braced-long, median / mean | gap to braced-long's tall, same rides (n) |
| --- | --- | --- | --- | --- | --- | --- |
| E-H-keep-long | Compress | **19 (9 / 10)** | **+4.86 (14; 10/4)** | −0.46 (13; 6/7) | +4.8 / +3.8 (M-long +6.0 / +11.4) | −15.2 / −19.2 (12) |
| E-H-keep-long | Crouch | 18 (12 / 6) | +6.37 (12; 9/3) | +0.53 (11; 7/4) | +6.6 / +7.4 (M-long +8.8 / +13.5) | −9.8 / −17.8 (10) |

*Balance-fall times (s), Compress: 2.03–2.97 (9), then 3.20–5.75 (10).*

- **On the long turn E-H-keep is the one arm a little better than braced on both goals in Compress**: 19 balance falls
  against braced-long's 20 (9 inside the steer, as braced-long), and +4.9° by tS 3.0 (median over 14 pairs; +3.8° mean
  over the rides up in all three). It turns less than M-long on the fast rides (mean −7.5° against M-long), and Crouch
  falls 18 (12 inside against braced-long's 8), with +6.4°.
- On the 1 s bench the same arm is a trade (11 Compress falls against braced's 9, +8.95°). The two benches disagree; the
  long turn is the one like his recorded ride.

## 5. The full report (line 4) and the regressions

*`npm run report:stability`'s two bundles built from `a59150a8`'s src (`rep/`; `rollEdge=on`'s code is the same in the
final code), `--mode full --jobs 3 --extra '&cueLater=on&plantFloor=6&legTwist=braced&leanMetres=moment&rollEdge=on'`,
against `baseline-full.json`; 01:27–02:11 UTC, 43.2 min; the report's own last line "Exit 1" (regressions). Braced is
3.8a's switch-on full report (`<old scratch>/38a/full-on/`), M 3.8d's `full-M`. Readers `tools/regs.py` and
`tools/line3.py`; outputs `out/regs-E-M.out`, `out/line3-E-M.out`. Its 72 Big deep turns equal the bench's E-M labels
ride for ride.*

### 5.1 Line 4: balance falls by group (today / braced / M / E-M)

| group | today | braced | M | E-M |
| --- | --- | --- | --- | --- |
| tw-catch | 11 | 11 | 11 | 11 |
| tw-ride | 13 | 13 | 13 | 13 |
| **med** | **14** | 16 | 16 | **16** (his way 0 / 2 / 2 / 2) |
| big | 77 | 52 | 61 | **60** |
| … tall / Compress / Crouch / Snap / his way | 15 / 19 / 20 / 22 / 1 | 13 / 9 / 6 / 23 / 1 | 13 / 10 / 14 / 23 / 1 | 13 / **9** / 14 / 23 / 1 |

**Line 4 misses on Medium by braced's own two his-way rides** (`med:s1:w6:hisway`, `med:s2:w11:hisway`): his way rides
Compress straight, the stick asks no lean, and the edge never acts.

### 5.2 Line 3 on every ride, as the handoff words it

- **Today lasts 37 rides; E-M loses 5:** braced's own three (`big:s3:w6:none:left` at 2.82 s, `med:s1:w6:hisway` at 4.63,
  `med:s2:w11:hisway` at 4.78) and two of its own, M's two Crouch turns: `big:s1:w11:crouch:left` (falls at 4.82 s) and
  `big:s2:w6:crouch:right` (2.75 s).
- **The Compress-turn reading:** 0 lost (line 3 met there, as on the bench).

### 5.3 The regressions

**19 regression lines on 19 rides** (braced 16 on 16, M 20 on 20). E-M keeps all 16 of braced's and fixes none of them;
it has three of M's four new ones and not the fourth. **No ride falls exactly 0.25 s sooner** than the baseline.

| ride | today | braced | M | E-M | why |
| --- | --- | --- | --- | --- | --- |
| the 16 of braced's (the test wave's placed start 4, Snap 3, `big:s3:w6:none:left`, `big:s1:w9:none:right`, `big:s2:w12` and `w16:crouch:left`, Medium his way 4, `med:s3:w6:none:left`) | | | the same | the same | **Braced's** (3.8a §5, 3.8c §6.2, 3.8d §7.2): tall, Snap, straight and slow rides, where neither `leanMetres` nor the edge asks anything |
| `big:s1:w6:crouch:left` | +4.87 | lasts | +2.68 | +2.72 | **M's, the return.** The edge came on at tS 1.95 and cut 5°; the board was at 29.8° at the release; it goes over 0.04 s later than M's |
| `big:s2:w6:crouch:right` | lasts | lasts | +2.70 | +2.75 | **M's, the return**, the same wave's other side: the edge from tS 1.90, cut 9°, the board at 33.0° at the release |
| `big:s1:w11:crouch:left` | lasts | lasts | +4.82 | +4.82 | **M's, the slow end** (3.8d §7.2): the edge never came on (the board at 22.9° at the release); the pair goes over at 1.4–1.5 m/s |
| `big:s1:w6:compress:left` | +4.77 | lasts | +4.33 | **lasts** | **M's regression gone**: the edge from tS 1.83, cut up to 14.7°, the board at 26.1° at the release; the one ride that gives E-M line 1 |

- **The slow end** (Big s3 w3, Compress and Crouch): lasts in every arm, with M's lowest reserves (0.351, 0.242). **The
  straight rides** are braced's. **The test wave's 26 rides** are braced's (11 and 13 balance falls).

### 5.4 Rule 9, all four lines

| arm | line 1 | line 2 | line 3 (every ride; Compress turns) | line 4 | passes |
| --- | --- | --- | --- | --- | --- |
| M (3.8d) | ✗ 10 | ✓ +1.72° | ✗ 5 (2 own); ✓ 0 | ✗ Medium 16 / 14 | no |
| **E-M** | ✓ 9 | ✓ +1.72° | ✗ 5 (2 own, M's Crouch turns); ✓ 0 | ✗ Medium 16 / 14 (braced's his way) | **no** |
| the other arms (bench only) | E-M-keep, E-M-low, E-braced ✓ | E-braced ✗ | Compress turns ✓ for all; every ride not run | not run | no |

## 6. Controls

| control | result |
| --- | --- |
| `./node_modules/.bin/tsc -b` | clean |
| The gain lock (`stabilityGains.test.ts`) | 5 of 5; its files unchanged (`git diff a5f71279 -- src/physics/stabilityGains.test.ts docs/research/stability/gains.json` empty) |
| The touched suites on the final code, `vitest run` by path (`ankleLever`, `leanMetres`, `lowerStance`, `rollEdge`, `stabilityGains`, `threeFlow`, `threeFlow.timing`, `twistPicture`, `PhysicalMode`, `PhysicalMode.barrel`, `RideSession`, `SurfZoneRunner`, `.device`, `.tube`) | **14 files, 256 of 256** (`out/vitest.out`, 02:12 UTC); the gain lock 5 of 5, 3.8b's twist-picture lock, `ankleLever.test.ts` and `leanMetres.test.ts` among them; `rollEdge.test.ts` 7 of 7 |
| The switch inert when off (`rollEdge.test.ts`) | absent = undefined frame for frame (Compress, Crouch, tall, with `leanMetres=moment`); tall frame for frame with `on` and `low`, alone and with `moment` and `height`; deep rides are the plain arm until the first cut; the cut never negative nor more than the lean; `keep` is `on` while the stick is held |
| `ctl-braced` (this probe, `&legTwist=braced`, every script) against 3.8a's `fix-braced` | **106,189 of 106,189** f, o and w rows equal in order (the new columns left out), labels identical (`out/samerows-ctlbraced.out`) |
| `ctl-M` (this probe, `&legTwist=braced&leanMetres=moment`) against 3.8d's M | **68,129 of 68,129** rows equal, labels identical (`out/samerows-ctlM.out`) |
| E-M-keep against E-M to tS 1.99 | 36,569 of 36,569 rows equal |
| The online pin | `main.ts` carries `rollEdge: undefined` beside `leanMetres` and `turnDip` |
| The switch-off full report (`--mode full --jobs 3`, the bundles from `a59150a8`'s src) | the report's "Exit 0", 0 regressions, 0 improvements; **227 of 227 ride lines identical to `baseline-full.json` in every field**, and its 26 test-wave rides **26 of 26 identical to `baseline-quick.json`** (`tools/same.py`, `out/same-off.out`); 00:40–01:27 UTC, 46.9 min |
| The switch-off quick report (`--mode quick --jobs 2`, the bundles from the final code, `rep2/`) | the report's "Exit 0", 0 regressions, 0 improvements; **26 of 26 ride lines identical to `baseline-quick.json`** in every field (`out/same-quick-off.out`); 01:36–02:00 UTC, 23.4 min |
| The Canyon byte check (`scripts/m1-cpu-bench.ts`, prelude `?canyonWaves=true`, `--spot canyon --steps 3600`, a fresh state, built from the final code) | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: **at the reference** (01:34–01:40 UTC; `byte-check.txt`) |
| Every arm's build | every run's `built` row printed `rollEdge` asked and built as requested |

## 7. For Vicente

- **What I tried.** When you hold Compress or Crouch and steer, the board rolls far onto its rail late in the turn. 3.8d
  found that the rides that end the turn that far over fall just after you let go. This round adds a limit, behind a
  switch: once the board is that far over while you still hold the stick, the balance stops leaning you further in and
  eases your lean back toward where your body already is.
- **What happened on the 1 s turn.** The limit does act, but too late. Your body and the board answer about a quarter of a
  second after the balance changes its aim, and on a 1 s turn the board only reaches that point about 0.1–0.2 s before
  you let go. So the board is just as far over when you let go, and those rides still fall.
- **The numbers on the 1 s turn.** With 3.8d's extra lean (the chosen version): Compress falls 9 times of 36 instead of
  10, and turns as much as before (about 4° more than the braced legs alone). Crouch is unchanged (14 falls). One ride
  is not a real improvement: it is within the noise of the bots.
- **On a long turn (2 s of stick, like your recorded ride).** Here the limit has time. It holds the board about 28° over
  instead of letting it go to 55°. Compress falls 18 times instead of 20, but it turns the fast rides no further than the
  braced legs alone: the extra turn is given back. That does not count as progress.
- **The bigger extra lean with the limit** (3.8d's `height`, plus a fix of mine so the lean never rises again after you
  let go): on the long turn Compress falls 19 times (the braced legs alone: 20) and turns about 5° more than the braced
  legs. On the 1 s turn it falls 11 times against 9, with about 9° more turn. That is a trade on the short turn and a
  small gain on both on the long one.
- **The limit alone on the braced legs** changes nothing. **A lower limit** turns less with the same falls.
- **Nothing passes your four tests** (§5). Your decisions are in §11.

## 8. Findings

1. **The board's state at the release is set by the lean asked about 0.25 s before it** (§1.3). With H's lean the edge's
   cut is −13° by tS 1.9; the body falls behind from about 1.95 and the board's roll from 2.0; the roll is 10° lower only
   by 2.2. A key on the board's state now acts after the state it should prevent.
2. **On the 1 s bench the edge is too late to empty the edge cell.** With M's lean it first acts at tS 1.83 (Compress) and
   1.92 (Crouch); the release table is M's ride for ride (11 of 11 in the cell fall). With H's lean (first at 1.70) the
   cell holds 20 rides and 13–14 fall, against H's 16 of 19 (§3).
3. **E-M meets rule 9's lines 1–3 on the bench by one ride** (`big:s1:w6:compress:left` lasts; M fell at 4.33 s), with
   M's turn (+3.73° against braced) and M's Crouch (14 falls). It is M, not a measured gain (§2).
4. **`keep` was needed.** Without it the edge's cut eased out after the release faster than H's own lean came down, and
   the lean sent rose again (50 → 58° at tS 2.0–2.1, the body at 42–44°). With it Crouch falls 12 against 14 (E-H) on the
   1 s bench (§1.3, §2.2).
5. **On the long turn the edge holds the board at about 28°** (against M-long's 55° at tS 3.0) and removes the late-steer
   falls (M-long's three at tS 2.90–2.98), but with M's lean it gives back the extra turn on the fast rides (mean +0.3°
   against braced-long, M-long +11.4°): the first trap (§4).
6. **With H's lean and `keep` the long turn is a little better than braced-long on both goals in Compress** (19 falls
   against 20; +4.9° by tS 3.0), and a trade on the 1 s bench (§4.1).
7. **The early falls of the long turn (tS 2.0–2.2) stay**: those boards pass 23° by tS 2.0, before any cut can reach them.
8. **The edge alone on braced does nothing measurable** (every count braced's: it acted on 7 rides, late), and **the
   margin arm** only turns less (+2.65° against +3.73°) (§2).
9. **The balance's own predicted moment is unbiased but noisy** against the rows' moment (median −3 N·m, q10–q90 ±22
   N·m at tS 1.5–2.0), and its predicted roll tracks the board's within ±2.5° (§1.2).

## 9. Predictions against results (registered before each run was read)

| run | predicted | result | |
| --- | --- | --- | --- |
| `ctl-braced`, `ctl-M` | equal to `fix-braced` and 3.8d's M row for row | 106,189 / 106,189 and 68,129 / 68,129 | held |
| E-M | Compress 8–10 (0 / rest); H vs braced +2.0 to +3.7°; vs M −1.5 to 0°; Crouch 10–14, +2 to +3.5°; the edge cell 7–11 | 9 (0/9); +3.73°; 0.0°; 14, +3.42°; 11 | held, each at the edge of its range: **the edge changed almost nothing** |
| E-M-low | 7–10; +1.5 to +3.5°; −2 to 0°; Crouch 9–13, +1.5 to +3°; cell 5–10 | 9; +2.65°; 0.0° (mean −1.1 against braced's pairing); 14, +3.42°; 11 | turn held; **Crouch and the cell refuted (M's)** |
| E-H | 9–13 (0–2 / rest); +6 to +10°; Crouch 10–14, +4 to +6.5°; cell 12–18 | 11 (0/11); +8.95°; 14, +6.57°; 20 | held but **the cell (more rides in it)** |
| E-braced | 7–9; −1 to 0°; Crouch 5–7; cell 2–4 | 9; 0.0°; 6; 4 | held |
| E-tall | tall's rows differ; falls within ±3 of braced's | 8,366 of 21,443 rows equal; 13 of 26 fall after the release (any cause), braced 13 | held |
| E-M-keep (addendum 1) | 8–10; within 0.5° of E-M; Crouch within 1 | 9; +3.72°; 14 | held |
| E-H-keep (addendum 1) | 8–11, after-release 0–3 fewer than E-H's 11; +7 to +9.5°; Crouch 10–14, +5 to +7° | 11 (0 fewer); +8.95°; 12, +6.64° | held (the after-release falls at the edge of the range) |
| E-M, long (addendum 2) | 14–20 (6–11 inside); +2 to +6° vs braced-long; −3 to 0° vs M-long; Crouch 14–20 | 18 (9 inside); +0.96° (median; mean +0.3 on the common rides); −0.32° (median; **mean −11.1°**); 19 | falls held; **the turn refuted by the mean: given back on the fast rides** |
| E-H-keep, long (addendum 2) | 14–22 (5–11 inside); +4 to +10° | 19 (9 inside); +4.86° | held |
| E-M, full report (addendum 2) | line 4 missed on Medium as braced; Big Compress 8–10, Crouch 12–16; regressions braced's 16 plus 2–4 Crouch | missed (16 / 14); 9, 14; 16 + 3 Crouch | held |

**The prediction that failed most** was the registration's premise that the edge, acting on the board's state while the
stick is held, would change that state by the release. It acts 0.1–0.3 s before the release and the board answers about
0.25 s after the cut.

## 10. The edits How the Surfer Moves needs (for the coordinator; the page lives on `claude/ride-everything`)

1. **Under step 8's switch notes, after `?leanMetres`:** "`?rollEdge=on|low|keep` (3.8e, on `claude/roll-edge`, with
   `?legTwist=braced`, off by default): while Compress or Crouch and the stick are held, once the board is 22° onto its
   rail with the surfer pushing 65 N·m (as the balance predicts them), the balance eases its lean back toward the body's.
   On the 1 s turn it acts too late to matter (with `leanMetres=moment`: Compress 9 falls against 10, the same turn). On
   the 2 s turn it holds the board at about 28° and takes two Compress falls off, but gives back the extra turn of the fast
   rides; with `leanMetres=height&rollEdge=keep`, 19 falls against the braced legs' 20 and about 5° more turn." Described
   as a switch.
2. **In "What goes wrong in Compress and Crouch (measured)", the 3.8d item:** add "3.8e: the board's roll when you let go
   is set by the lean asked about a quarter of a second before. A limit that waits until the board is far over acts too
   late on a 1 s turn; on a 2 s turn it holds the board but slows the fast turns."
3. **"What to change", option F (the lean asked in metres):** "the return on the board's state (3.8e): built and tested;
   too late on the short turn, the first trap on the long one with the push's ratio, a small gain on both goals on the
   long turn with the height's and `keep`. The open part is acting about 0.25 s ahead of the board (§11)."

## 11. What is his to decide

1. **Whether to ride E-H-keep for feel** (`?legTwist=braced&leanMetres=height&rollEdge=keep`), labelled as not passing:
   on a long turn like his recording it falls a little less than the braced legs and turns about 5° more; on a 1 s turn it
   turns about 9° more and falls more (11 against 9 in Compress). Serving is the coordinator's.
2. **Whether the next round acts ahead of the board.** The finding says the lean asked about 0.25 s before the release
   decides the board's state then. Two routes, both new controller laws with their own registration: a key on the
   balance's prediction of the board 0.25 s ahead (its own model run forward, rule 2), or a lean asked shaped from the
   turn's start so the board does not reach the edge (rule 10's plan). The look-ahead on the roll's rate alone, checked
   on 3.8d's rows here, catches every fall but 23–28 of M's 36 lasting rides (`REGISTRATION.md` §0.1).
3. **His rulings still open:** the ankle by height, the 0.25 s rule's reading, braced as a default and the damping's size
   (unchanged by this round).

## 12. What is not done

- **No arm passes rule 9** (§5). Nothing is served.
- **The release table could not test the edge cell as a cause**: no arm moved rides out of it on the 1 s bench (§3).
- **E-H-keep has no full report** (only E-M, the chosen arm, has one) and **no H long turn to pair with** (3.8d did not run
  one).
- **E-tall has no cause labels** (it rode without the twin, as 3.8d's M-tall did); its falls are compared by time.
- **The bench probes of E-M, E-H, E-braced, E-M-low, E-tall and the full reports' ride bundle were built from `a59150a8`'s
  src, before `keep`**; `keep` adds lines that run only with `rollEdge=keep`, and E-M-keep's rows equal E-M's to tS 1.99.
  The switch-off quick report and the byte check were built from the final code.
- **The quick report was run once, on the final code with the switch off** (26 of 26 identical), not after each change;
  between changes the controls (`ctl-braced`, `ctl-M`, E-M-keep against E-M) and the unit tests stood in. The chosen arm's
  26 test-wave rides are read in its full report (§5).
- **How the Surfer Moves is not edited here** (§10 lists the edits).
- **The water-physics advisor was not consulted**: no question about the water came up.

## 13. Where everything is

- **This folder** (`docs/research/stability/roll-edge/`): `BRIEF.md`; `REGISTRATION.md` (`b15a4208`; addendum 0 on
  `ctl-M`; addendum 1 `5b679cad`, `keep`; addendum 2 `d968bcbd`, the chosen arm); this README; `edge-probe.ts` (3.8d's
  `metres-probe.ts` with `rollEdge` in `RIDER_KEYS` and the `o` row's `edOn`, `edR`, `edM`, `edC`, `pM`); `tools/`:
  `queue.py`, `full.sh`, `read-arm.sh` (every reader of one arm), `edge.py` (when the edge acted), `chain.py` (the
  edge's chain, paired by ride), `three.py` (H paired over three runs, medians and means), `line3.py` (line 3 on every
  ride), and 3.8d's `arms.py`, `mech.py` (reads the cut), `regs.py`, `same.py`, `samerows.py` (the new columns left out),
  `compare.py`, `load.py`, `falls.py`, `one2.py`, `lines.py`, `paired.py`; `out/`: a copy of every reader's output.
- **The code:** `src/physics/AttachedRider.ts` (`AttachedRiderOptions.rollEdge`; `edgeLean`; `ROLL_EDGE_ON`,
  `ROLL_EDGE_LOW`, `ROLL_EDGE_BAND`; `edgeProbe`), the plumbing (`RideSession.ts`, `SurfZoneSimulation.ts`,
  `SurfZoneRunner.ts`, `PhysicalMode.rollEdgeSwitch`, `main.ts`'s online pin, `scripts/stability-ride.ts`'s
  `RIDER_KEYS`), and `src/physics/rollEdge.test.ts`.
- **The raw rows** (`<scratch>/38e/`, `<scratch>` =
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad`):
  `runs/<run>/big_s{1,2,3}.jsonl` (+ `.log`, `rides.jsonl`, `report.md`) for `ctl-braced`, `ctl-M`, `E-M`, `E-H`,
  `E-braced`, `E-M-low`, `E-M-keep`, `E-H-keep`, `E-tall`, `E-M-long`, `E-H-keep-long`; links to 3.8a's and 3.8d's runs
  (`braced38a`, `today36z`, `M38d`, `H38d`, `Mb38d`, `braced-long38d`, `M-long38d`, `Mb-long38d`; read only);
  `full-off/`, `full-E-M/`, `quick-off/` (the reports' rides, `rides.jsonl`, `report.md`), `*.out`, `full.log`; `bin/`
  (`probe.mjs` from `a59150a8`, `probe2.mjs` from `5b679cad` for the `keep` arms, `stability-report.mjs` for the labels);
  `rep/` (the reports' bundles from `a59150a8`'s src), `rep2/` (from the final code, the quick report); `bench.mjs`,
  `byte.txt`; `jobs-*.txt`, `queue-*.log`; `explore/` (the registration's explorers and outputs); `out/`.
- **Recompute:** `cd <scratch>/38e; <tools>/read-arm.sh E-M '&leanMetres=moment&rollEdge=on'` (each arm with its own
  address); `python3 -I <tools>/chain.py runs/E-H runs/H38d`; `python3 -I <tools>/three.py runs/E-M-long runs/M-long38d
  runs/braced-long38d`; `python3 -I <tools>/line3.py full-E-M <old scratch>/38a/full-on <worktree>/docs/research/stability/baseline-full.json`.

## 14. The coordinator's review

*Claude Opus 5.5, the surfer track's coordinator, 2026-12-02, about 02:30 UTC. I checked the round with my own readers.
They are copied with their outputs to `review/`:*
- *`p7e.py` is 3.8d's `p7d.py` (rule 9's lines 1–3, per stance). It now reads today's `o` rows from
  `<old scratch>/36z/big-three/`, because the `36j` rows it used were cleaned from the scratchpad. Those rows are today
  with `flows=three`, frame-identical on Big (3.6z, 3.8a). Their labels equal the old ones on standing, fall, time and
  cause for 252 of 252 rides; the lowest reserve differs on 7, which this reader does not use.*
- *`p18d.py` is the release table. `lag_e.py` is my own measure of the chain. `three_e.py` checks the long turn's given-back
  turn. `p11e.py` reads the full reports. `p12e.py` compares rows with 3.8a's.*

### 14.1 What I reproduced

- **The bench (§2.1, §2.2).** Every count and paired median reproduces for braced, M, H, E-M, E-M-keep, E-M-low, E-H,
  E-H-keep and E-braced (`review/p7e-bench.out`). Among them:
  - **E-M:** Compress 9 balance falls (0 inside the steer, 9 after); H +1.72° against today (15 pairs, 9 up and 6 down)
    and +3.73° against braced (22; 21/1); Crouch 14, as M.
  - **E-H-keep:** Compress 11 (0/11), +8.95° against braced; Crouch 12, +6.64°.
  - **E-braced:** every count is braced's.
- **The release table (§3)** reproduces cell for cell (`review/p18e.out`). The edge cell holds 11 of 11 falls with E-M,
  as with M; 14 of 20 with E-H; 13 of 20 with E-H-keep (H: 16 of 19).
- **The chain (§1.3), by my own measure** (`review/lag_e.out`). I took the deep turns the edge acted on before the release
  and paired each with the same ride without the edge, reading the board's roll toward the steer (deg).
  - **With H's lean:** the cut passes 5° at tS 1.75 (median of 24 rides). The body's bank is 2° lower 0.20 s later
    (19 rides), and the board's roll 0.24 s later (18).
  - **At the release** the roll is only 1.3° lower (20 rides). At tS 2.2 it is 11.0° lower (13).
  - **With M's lean:** the cut passes 5° only at tS 1.92 (10 rides), and the roll at the release is unchanged (+0.1°,
    8 rides).
  - **So the finding stands:** about 0.2–0.25 s pass between the lean sent and the board's roll.
- **The long turn (§4)** reproduces. Its counts match, and so do its medians against braced-long and M-long
  (`review/p7e-long.out`).
  - **The given-back turn** (`review/three_e.out`): on the 13 Compress rides up at tS 3.0 in all three runs, E-M-long
    turns +0.8° (median) and +0.3° (mean) more than braced-long. M-long turns +6.0° and +11.4° more.
  - **E-H-keep-long** turns +4.8° (median) and +3.8° (mean) more than braced-long on the same rides.
  - **The five fast rides** turn 64–83° with M-long, 38–53° with E-M-long and 42–60° with braced-long.
- **The full report (§5)** reproduces (`review/p11e.out`).
  - The switch-off full report is 227 of 227 lines identical to the baseline, and both switch-off quick reports are 26 of
    26.
  - E-M: Medium 16 balance falls (his way 2), Big 60. M has 61, braced 52 and today 77.
  - By stance: tall 13, Compress 9, Crouch 14, Snap 23.
  - 19 regressions on 19 rides: braced's 16, and M's three Crouch rides. M's `big:s1:w6:compress:left` is gone. The
    "0.25 s or more" reading adds none.
  - Line 3, read on every ride, loses 5.
- **The control `ctl-braced`:** 106,189 of 106,189 rows equal to `fix-braced`, with the probe's new fields left out
  (`review/p12e-ctlbraced.out`).
- **The tests:** `tsc -b` is clean. `vitest run` by path passes 4 files and 28 tests (`rollEdge`, `leanMetres`, the gain
  lock `stabilityGains`, `twistPicture`).
- **The code** obeys rule 2 and rule 10.
  - It reads only the balance's own prediction.
  - It lowers only the lean handed to the balance, never below zero and never to the other side.
  - Off, the lean is untouched, and the switch is pinned off online.
  - One cosmetic slip: `const u =this.turnFirstMode` in `predictiveBank` lost a space on a line the round did not
    otherwise change.

### 14.2 Readings

1. **E-M's line 1 is one ride.** `big:s1:w6:compress:left` falls at 4.33 s with M and lasts with E-M. That is the size of
   the null floor (one ride), so I count it as no change, as the builder does.
2. **E-H-keep on the long turn is a turn gain, not a stability gain.** Its 19 Compress balance falls against braced-long's
   20 are also one ride. So on the long turn it is as stable as the braced legs, and it turns +4.9° (Compress) and
   +6.4° (Crouch) more by tS 3.0.
   - Its Crouch falls equal braced-long's (18 and 18), but more of them come inside the steer (12 against 8).
   - On the 1 s turn the same arm is a trade: Compress 11 against 9, and Crouch 12 against 6.
3. **`keep` came after E-M and E-H were read.** It was registered (addendum 1) before its own rows, and its rows equal
   `on`'s while the stick is held. I accept it.
4. **Prior attempts** (my rule: check what he already rode or rejected). A key on the state ahead has relatives:
   - 3.7a chose an open-loop plan at the stick, using the face ahead: "still not chosen";
   - 3.7b and 3.7c corrected the body's commands with a learned reflex: "not with this reflex" (it rescued early falls
     and slowed good rides);
   - this round's §0.1 checked a look-ahead on the roll's rate alone: it caught every fall, and also 23–28 of 36
     lasting rides.

   None keyed the lean on the balance's own model run forward. The branch name `claude/look-ahead` is 3.7a's.

### 14.3 The verdict

- **No arm passes rule 9. Nothing is served.**
- **The new finding** is that the board's state at the release is set by the lean sent about 0.2–0.25 s before it.
  - A limit keyed on the board's state now comes too late on the 1 s turn.
  - On the 2 s turn it holds the board. With M's lean it gives the turn back (the first trap).
  - With H's lean and `keep`, the 2 s turn is as stable as the braced legs and turns about 5° more.
- **The edge cell is still only a correlation.** No arm moved rides out of it.
- **On his two goals:**
  - On the 1 s turn, nothing gains in stability while keeping the turn: E-M is M.
  - On the 2 s turn, E-H-keep gains agility at equal stability.
- **Lines 3 and 4** also miss for every arm on braced's own rides. 3.8f found those losses real (`claude/slow-end`
  README §14).

### 14.4 What follows

- **3.8g** acts ahead of the board, on the measured lag. It keys the edge on the balance's own model run forward. It
  is built on E-H-keep's lean and read on both benches, with the release table as the causal test of the edge cell.
  The dispatch is in the consult log.
- **His feel ride of E-H-keep** (`&legTwist=braced&leanMetres=height&rollEdge=keep`) stays his to ask for, labelled
  as not passing.
- **His rulings stay open:** the ankle by height, the 0.25 s reading, braced as a default and the damping's size.
