# 3.8d: the deep stances asked for the lean in metres, and the return

*Builder: Claude Opus 5.5, high effort, 2026-12-01, about 19:50–23:10 UTC. Branch `claude/lean-metres`, from the brief
`555799cc` (on `claude/deep-lean` `66a0da05`). Brief: `BRIEF.md`. Registration: `REGISTRATION.md` (`e29a002a`, with the
build, before any bench row; addendum 1 the owner's "After a turn"; addendum 2 `3718d3cb`, the return from the body,
after the first four arms were read; addendum 3 his ride of the dip; addendum 4 `f235fd1e`, the chosen arm).*

**The answer, in six lines.**
- **The balance's own aim asks the deep stances for less moment.** For the same stick its steady turn plans 11 %
  (Compress) and 20 % (the tuck) less ankle torque than tall's, so less roll and a slower turn (§1.1). Asking the deep
  stance for k × the lean, k the ratio of those torques, gives its aim tall's roll and tall's yaw rate: the moment and the
  metres are one target.
- **It works on the turn.** With the moment's k (`?leanMetres=moment`, about 1.12 in Compress, 1.23 in the tuck at the
  bench's speeds) the deep moment rises 4–8 N·m through the steer, the rail 1–4°, and Compress turns +3.7° against braced
  (21 of 22 rides up); its gap to braced's tall on the same rides goes from −12.8° to −6.1°. With the height's k
  (`height`, the brief's "1.5× and 2.1×", held by the speed's cap) Compress turns +10.6° (19 of 19 up) and the gap closes
  (+0.1° against −11.8°).
- **It costs the return.** Every arm that turns more falls more after the release: Compress 10 (M) and 13 (H) against
  braced's 9, Crouch 14 and 14 against 6. At the release the lean asked is still far above the body (63–68° against
  41–51° with H), so the balance keeps leaning the body in for about 0.2 s; the moment reaches 100–130 N·m, the board
  goes over its rail and the pair rolls over together (§4).
- **Neither return designed here fixes that without giving the turn back.** Taking the added lean out first (`-stick`)
  changes nothing (11, 13). Holding the lean asked to the body's own lean once the stick is let go (`-body`) brings
  Compress to 8 falls with the moment's k, but it turns +1.0° against braced and −2.9° against today: the first trap.
- **No arm passes rule 9.** M meets lines 2 and 3 and misses line 1 by one fall (10); Mb meets lines 1 and 3 and misses
  line 2; both miss line 4 on Medium by braced's own two his-way rides (16 against 14; §7).
- **The dip built in (diagnostic, never served)** turns Compress +2.0° against braced with 5 balance falls, and loses one
  slow ride in the foam at tS 1.5, inside the stance change; he felt the hand-made dip as less stable (§5).

## 1. The design and its chain

### 1.1 What the balance asks today

*The balance's own steady turn (its aim), read with `steady-metres.ts` from the design table: plant floor 6, rail 0.35
rad, the stick's full lean 50°, 9.5 m/s, no ride. `node <scratch>/38d/explore/steady.mjs` (bundle of `steady-metres.ts`).*

| the aim at 9.5 m/s, rail 0.35 rad, lean 50° | tall (0 m) | Compress (0.30 m) | tuck (0.45 m) |
| --- | --- | --- | --- |
| the ankle torque the aim holds, k (θ − φ − δ), N·m | 121.8 | 108.5 | 97.0 |
| the board's roll in the aim, deg | 42.8 | 38.2 | 34.1 |
| the yaw rate in the aim, deg/s | 54.2 | 48.3 | 43.1 |
| the lean inside the felt vertical in the aim, θ − atan(v r / g), deg | 7.5 | 10.8 | 13.9 |

- **The aim already asks the deep stances for less.** For the same stick the balance plans 11 % (Compress) and 20 % (the
  tuck) less ankle torque, which is the rider's moment on the board (3.8c §1.3: M = the load × cPA; on the bench M and
  the ankle torque agree within 1–3 N·m in every window, `tmp/peek.py`), so less roll and a slower turn.
- **Asking the deep stance for k × the lean, k the ratio of those torques per unit of lean** (here 1.12 and 1.26), gives
  its aim tall's board roll and tall's yaw rate within 0.2 %. The balance's model, too, answers the same moment with the
  same board. In the aim, the lean in metres and the moment are one target: the deep aim's lean inside the felt vertical
  becomes 12.1° in Compress, against 7.5° × 0.846 / 0.54 = 11.8° for tall's metres.
- **k by speed** (`momentRatio`, Compress / tuck, rail 0.25 rad): 1.00 / 1.00 at 4–5 m/s, 1.05–1.08 / 1.10–1.12 at 6–8,
  1.17 / 1.34 at 9, 1.11 / 1.23 at 10, 1.15 / 1.31 at 11, 1.19 / 1.39 at 12. At the slow end nothing changes.

### 1.2 Where it enters, and why

- **The switch `?leanMetres=…`** (off by default, pinned off online in `main.ts`). In `AttachedRider.predictiveBank`,
  just before `PredictiveController.tick`, the lean handed to the balance is the stick's lean × k while Compress or the
  crouch is held (k blended by min(1, crouch + Compress)); tall's is untouched (the factor is 1 unless a deep stance is
  asked). `AttachedRider.metresLean` does it; `PredictiveController.momentRatio` gives the moment's k.
- **The lean sent stays within** the larger of the turn the speed can hold (`leanProbe.cap`, the shipped cap) and the
  stick's own lean, so no bound widens. The schedule's rail stays the stick's: tall's moment, tall's rail.
- **Why the aim.** The chain is aim → commands → e and cPA → M → rail → yaw. The steady turn is the aim, and its ankle
  torque is the moment the balance plans to put on the board. Entering there changes the reference and the feed-forward
  together, so the commands are a coherent turn of the balance's own model, not a bias added to it. The design's weights
  would change the gains for every disturbance, not only the turn; a plan would be a further layer.
- **The arms:**

| arm | `leanMetres=` | k (Compress / tuck at the bench) | the return after the release |
| --- | --- | --- | --- |
| M | `moment` | 1.12 / 1.23 (the moment's ratio) | the lean sent follows the lean asked down |
| H | `height` | 1.57 / 2.2 (0.846 m / the leg), held by the cap: the lean sent reaches 64–69° | the same |
| M-r, H-r | `moment-stick`, `height-stick` | the same | the added lean goes first, at the lean's pace |
| Mb, Hb | `moment-body`, `height-body` | the same | once the stick asks less than the lean asked, the lean sent is at most the body's own lean as the balance predicts it |
| D (diagnostic) | — (`?turnDip=on`) | 1 | Compress let go for 0.25 s as the stick leaves its deadband, then pressed again |

### 1.3 The chain on the bench (M and H against braced)

*Canyon Big seeds 1–3, his address `&cueLater=on&plantFloor=6&flows=three&legTwist=braced` plus the switch, the full stick
±1 from tS 1.0 for 1.0 s. Compress, paired by ride with braced (3.8a's `fix-braced`, same seed, wave and script), the
0.25 s window's median per ride, then the median over the pairs up through the window's end; in brackets the arm's own
value and braced's tall on the same wave. Toward the steer; the lean sent, the bank and the rail in deg, M in N·m.
Reader `tools/mech.py`; outputs `out/mech-M.out`, `out/mech-H.out` (and every arm's).*

| Compress, arm − braced | 1.25–1.5 | 1.5–1.75 | 1.75–2.0 | 2.0–2.25 | 2.25–2.5 | 2.5–2.75 |
| --- | --- | --- | --- | --- | --- | --- |
| M: the lean sent | +1.8 (31.7) | +5.1 (53.8) | +6.3 (56.3) | +6.9 (46.5) | +3.9 (23.6) | +0.6 |
| M: e, deg / cPA, m | +0.3 / +0.003 | +0.5 / +0.005 | +0.8 / +0.007 | +0.9 / +0.008 | +0.9 / +0.008 | +0.8 / +0.007 |
| M: the rider's moment M | +2.4 (26.0; tall 34.5) | +4.0 (54.0; 57.3) | +5.5 (61.1; 69.1) | +8.3 (67.1; 78.7) | +7.5 (48.9; 58.3) | +2.4 |
| M: the rail | +0.3 | +1.1 (11.9; 10.9) | +2.5 (17.9; 25.6) | +3.6 (23.4; 28.6) | +4.7 (20.8; 26.3) | +1.1 |
| M: the heading since tS 1.0 | −0.1 | −0.0 | +0.8 | +1.3 | +3.1 (20.0; tall 28.7) | +3.2 |
| H: the lean sent | +14.1 (43.5) | +15.1 (63.6) | +14.8 (64.8) | +24.1 (63.4) | +13.1 (32.4) | +1.3 |
| H: the rider's moment M | +11.7 (36.6) | +14.9 (67.0; tall 57.3) | +12.3 (68.9; 68.5) | +13.0 (72.9; 77.8) | +30.4 (76.2; 58.3) | +11.0 |
| H: the rail | +2.5 | +6.3 (17.4) | +4.8 (20.8) | +6.3 (24.6) | +10.8 (19.4) | +5.7 |
| H: the heading | −0.5 | +0.5 | +3.8 | +4.0 | +6.8 (22.1; tall 28.2) | +10.1 |
| pairs (M / H) | 28 / 28 | 28 / 28 | 28 / 26 | 24 / 20 | 22 / 19 | 18 / 16 |

- **Each link moves as designed.** M asks Compress about 6° more (k ≈ 1.12); the body leans 0.5–0.9° more inside the felt
  vertical, its centre of mass 5–8 mm further in; the moment rises 4–8 N·m; the rail 1–5°; the heading +3.1° by 2.5.
  H asks 14–24° more; the moment reaches tall's at tS 1.5–2.0 (67–69 against 57–69 N·m); the rail and the turn follow.
- **No turn the wrong way first.** The heading at tS 1.25–1.5 is within −0.1° (M) and −0.5° (H) of braced's.
- **After the release the added moment stays.** At tS 2.25–2.5, after the stick is let go, M's moment is +7.5 N·m and
  H's +30 N·m above braced's: the lean asked comes down at the lean's pace from a higher lean (H's 63° at tS 2.0–2.25).

## 2. The arms and rule 9's four lines

*The same bench (§1.3). The arms ride the deep scripts and the twin; their tall is braced's by construction, checked
row for row (§8). Labels by the report's own cause rule (`stability-report.mjs --mode full --only big --reuse`, bundle
`bin/stability-report.mjs` from `e29a002a`). H is the board's heading change toward the steer, tS 1.0 → 2.5 (the `o`
row's `hdg`), paired over the rides up at 2.5 in both. Inside the steer: fellAt ≤ 2.0. Reader `tools/arms.py`
(`EXTRA=<the arm's address> python3 -I tools/arms.py runs/<arm>`); outputs `out/arms-<arm>.out`.*

### 2.1 Rule 9, lines 1–3, on the 36 Compress turns paired with today

| arm | line 1: balance falls ≤ 9 (inside / after) | line 2: paired H vs today ≥ 0 (pairs; up/down) | line 3: no ride lasting today lost | lines met |
| --- | --- | --- | --- | --- |
| braced (reference) | ✓ 9 (0 / 9) | ✗ −0.78 (15; 7/8) | ✓ 0 | 1, 3 |
| M | ✗ 10 (0 / 10) | ✓ +1.72 (15; 9/6) | ✓ 0 | 2, 3 |
| H | ✗ 13 (2 / 11) | ✓ +8.51 (16; 16/0) | ✗ 1: s1 w11 right | 2 |
| M-r | ✗ 11 (0 / 11) | ✓ +1.28 (15; 9/6) | ✓ 0 | 2, 3 |
| H-r | ✗ 13 (2 / 11) | ✓ +7.26 (15; 14/1) | ✗ 1: s1 w11 right | 2 |
| Mb | ✓ 8 (0 / 8) | ✗ −2.93 (15; 6/9) | ✓ 0 | 1, 3 |
| Hb | ✗ 12 (2 / 10) | ✓ +3.83 (16; 12/4) | ✓ 0 | 2, 3 |
| D (diagnostic) | ✓ 5 (0 / 5) | ✗ −2.53 (13; 5/8) | ✗ 1: s3 w3 right, whitewater at 1.50 s | 1 |

**Line 4** (no report group worse than today) needs the full report: §7.

### 2.2 Beside the lines: per stance, against braced, the gap to tall

| arm | stance | balance falls (in/after) | lasts | lost vs braced | H vs braced (pairs; up/down) | gap to braced's tall, same rides: arm / braced (n) | H, all rides up: arm / braced |
| --- | --- | --- | --- | --- | --- | --- | --- |
| braced | Compress | 9 (0/9) | 15 | — | — | −13.2 (22) | 17.4 |
| braced | Crouch | 6 (0/6) | 18 | — | — | −14.5 (22) | 15.1 |
| M | Compress | 10 (0/10) | 14 | 2 | **+3.73** (22; 21/1) | **−6.1 / −12.8** (21) | 20.2 |
| M | Crouch | 14 (2/12) | 10 | 8 | +3.42 (19; 16/3) | −8.7 / −14.1 (18) | 14.3 |
| H | Compress | 13 (2/11) | 11 | 5 | **+10.56** (19; 19/0) | **+0.1 / −11.8** (18) | 25.4 |
| H | Crouch | 14 (2/12) | 9 | 9 | +6.26 (16; 16/0) | −7.3 / −14.4 (15) | 15.7 |
| M-r | Compress | 11 (0/11) | 13 | 2 | +3.62 (23; 23/0) | −7.2 / −13.2 (22) | 22.1 |
| M-r | Crouch | 12 (2/10) | 12 | 6 | +2.70 (19; 17/2) | −9.4 / −14.1 (18) | 14.3 |
| H-r | Compress | 13 (2/11) | 11 | 5 | +11.49 (19; 19/0) | +0.5 / −11.8 (18) | 22.6 |
| H-r | Crouch | 14 (2/12) | 9 | 9 | +6.32 (16; 16/0) | −7.2 / −14.4 (15) | 15.7 |
| Mb | Compress | **8** (0/8) | 16 | 2 | +1.03 (23; 14/9) | −10.8 / −13.2 (22) | 17.9 |
| Mb | Crouch | 10 (2/8) | 13 | 7 | +0.11 (19; 10/9) | −12.9 / −14.1 (18) | 11.1 |
| Hb | Compress | 12 (2/10) | 12 | 4 | +3.48 (19; 19/0) | −6.2 / −11.8 (18) | 20.6 |
| Hb | Crouch | 14 (2/12) | 9 | 9 | +1.24 (16; 12/4) | −13.2 / −14.4 (15) | 12.3 |
| D | Compress | **5** (0/5) | 18 | 1 | +2.00 (21; 11/10) | −9.1 / −12.8 (21) | 19.3 |

*Straight rides: Compress and Crouch 1 balance fall each in every arm (braced 1 / 1). "Gap, same rides": the arm's deep
turn less braced's tall on the same seed, wave and side, beside braced's own deep turn less the same tall, over the rides
up in all three; the README's other gaps are the arm's own sample and are in `out/arms-*.out`.*

### 2.3 Each arm, plainly: faster, steadier, or both?

| arm | Compress: faster? | Compress: steadier? | Crouch | plainly |
| --- | --- | --- | --- | --- |
| M | +3.7° (21 of 22 up); half the gap to tall | 10 falls against 9 | +3.4°, 14 falls against 6 | **a trade**, small in Compress, large in the tuck |
| H | +10.6°; the gap closed | 13 against 9 | +6.3°, 14 against 6 | **a trade**: the turn he asked for, with more falls after it |
| M-r, H-r | as M, H | as M, H (11, 13) | as M, H | the added lean taken out first changes nothing |
| Mb | +1.0° | 8 against 9 | +0.1°, 10 against 6 | **steadier by turning little more**: the first trap |
| Hb | +3.5° | 12 against 9 | +1.2°, 14 against 6 | worse than M on both |
| D | +2.0° (11 of 21 up) | 5 against 9 | — | steadier and a little faster on the bench; his hands felt it less stable |

## 3. The slow end and the straight rides on the bench

- **The slow-end wave 3.8c traced (Big s3 w3, from foam, 1–2 m/s after tS 3.25)** lasts in Compress and Crouch with M and
  M-r, with their lowest reserves braced's (0.351 / 0.242): the moment's k is 1 below 5 m/s. With H, H-r, Mb and Hb the
  Crouch-left ride falls in the foam at 4.33–4.82 s (whitewater by the report's rule). With D the Compress-right ride
  falls at 1.50 s (below).
- **The straight rides** are braced's in every arm (one balance fall each in Compress and Crouch): the stick asks no lean.
- **Medium his way** is in the full reports (§7).

## 4. The return after the release

*His words (addendum 1): the wobble came "After a turn". The deep stances' balance falls all come after the steer with
braced (0 inside, 9 after in Compress), and every turning arm adds to them.*

### 4.1 What goes wrong at the release

*Traced in the rows (`tmp/one2.py <run>/big_s<seed>.jsonl <script> <wave>`): H s2 w6 Compress left (braced lasts) and
M s1 w6 Crouch left (braced lasts). World frame, toward the steer; the lean sent and the bank in deg.*

| tS | H: lean sent / body bank / board roll / M (N·m) / yaw rate (deg/s) | braced, same ride |
| --- | --- | --- |
| 2.00 (the stick let go) | 68.3 / 45.0 / 32.9 / 94 / 24 | 50.0 / 27.2 / 18.6 / 62 / 18 |
| 2.10 | 68.4 / 51.7 / 40.7 / 98 / 51 | 42.0 / 29.9 / 21.9 / 72 / 23 |
| 2.20 | 56.5 / 59.7 / 50.3 / 104 / 74 | 34.0 / 31.7 / 25.2 / 75 / 37 |
| 2.30 | 43.5 / 68.1 / 59.6 / 115 / 91 | 25.9 / 31.3 / 25.6 / 70 / 45 |
| 2.40 | 31.0 / 70.0 / 68.3 / 127 / 151 | 17.9 / 28.5 / 23.2 / 59 / 40; H's ride falls at 2.57 s, the board at 90° |

- **The lean asked comes down at the lean's own pace (80°/s) from 68°, above the body's 45–60° until about tS 2.2.** For
  that 0.2 s the balance still leans the body in: the ankle's rest stays toward the turn (+1 to +5°, tS 2.0–2.2), the moment grows
  to 100–130 N·m, the board goes over its rail (roll 41 → 90°), the yaw rate runs to 150–270 deg/s, and the body and the
  board roll over together. M's Crouch shows the same at a smaller scale (the lean sent 55° at tS 2.1 against the body's
  50°; the moment 79 → 132 N·m by 2.35).
- **Braced does the same with a smaller ask**: 50° asked against a body at 27–32°; its moment peaks at 75 N·m.
- **His recording** (the brief) shows the same order: on its rail by 5.25 s, the reserve's swing from 4.5 s, red at
  5.4–6.3 s, the board rolled far with its underside showing, wiped out about 1 s after the turn.

### 4.2 The two returns

- **`-stick` (the added lean out first)** lowers the lean sent by 3–15° just after the release; still above the body.
  Compress 11 (M-r) and 13 (H-r): no change.
- **`-body` (at most the body's own lean once the stick asks less)** stops the pull at the release: the lean sent at tS
  2.0–2.25 is 27.5° with Mb against M's 46.5°. The moment then falls below braced's (−4.3 N·m at 2.25–2.5) and the rail
  with it (−2.9°): Compress falls 8, but the turn after the release is lost (H +1.0° against braced, against M's +3.7°).
  With H's lean, Hb still falls 12: much of H's over-lean is already done at the release (two of H's Compress falls come
  inside the steer, at 1.98–2.0 s on the fast wave s1 w5).
- **What this says.** The turn the deep stances gain is made after the release as much as during the steer (M's
  heading gain: +0.8° by tS 2.0, +3.1° by 2.5). A return that takes the moment off at the release takes that turn off
  too. The return the deep turn needs keeps the moment until the board is on its rail and then takes it off before the
  pair goes over, which is a decision on the board's state, not on the stick's. That is not built here (§12).

## 5. The dip built in (diagnostic, never served)

*`?turnDip=on`: as the stick leaves its deadband with Compress held, Compress is let go for 0.25 s and then pressed
again. Compress only; the same bench (§2). `out/arms-D.out`, `out/mech-D.out`.*

- **Turn:** +2.0° against braced by tS 2.5 (21 pairs; 11 up, 10 down); −2.5° against today (13 pairs). The chain: the
  legs rise from tS 1.0 and the drop is caught at tS 1.75–2.0, with 99 N more on the feet than braced, the moment +7.0 N·m
  and the rail +6.7° (paired); then it fades (the heading +5.1° at 2.0–2.25, +1.9° by 2.75).
- **Stability:** 5 balance falls (0 inside, 5 after) against braced's 9. **One ride lost against both today and braced:
  `big:s3:w3:compress:right`, which falls at tS 1.50, inside the stance change** (separation by the balance; labelled
  whitewater because it rode from foam; its lowest reserve 0; braced lasts it with 0.349). No other fall starts in tS
  1.0–1.6.
- **His ride** (addendum 3): "it does increase but also makes it more unstable because of the quick stance change". The
  bots press on an exact clock; his fall and the bench's one slow-wave fall agree that the stance change is a risk the
  bench undercounts. Not offered.

## 6. The long turn (the full stick for 2.0 s, like his recorded ride)

*The same bench with `TURN_FOR=2.0`, `HOLD=6`: the stick ±1 from tS 1.0 to 3.0. Inside the steer: fellAt ≤ 3.0; after
the release: later. H by tS 3.0. Reference `braced-long` (every script, this round's probe). Reader `tools/arms.py` with
`REF=runs/braced-long END=3.0 HEND=3.0`; outputs `out/arms-braced-long.out`, `out/arms-Mb-long.out`, `out/arms-M-long.out`.
Mb rode it as the chosen arm (addendum 4), M beside it. Until tS 3.0 the two are the same ride (the `-body` part acts
only once the stick is let go), so their H by 3.0 is the same.*

| run | stance | balance falls (in / after) | H by 3.0 vs braced-long (pairs; up/down) | H by 3.0, all up: run / braced-long (n) | gap to braced-long's tall, same rides: run / braced-long (n) |
| --- | --- | --- | --- | --- | --- |
| braced-long | tall | 20 (9 / 11) | — | 58.9 (15) | — |
| braced-long | Compress | 20 (9 / 11) | — | 35.0 (16) | −21.1 (14) |
| braced-long | Crouch | 18 (8 / 10) | — | 21.7 (17) | −20.3 (14) |
| M-long | Compress | 20 (**12** / 8) | **+6.0** (13; 12/1) | 33.0 (13) | +0.2 / −17.2 (11) |
| M-long | Crouch | 20 (**13** / 7) | +8.6 (12; 7/5) | 25.0 (12) | +1.8 / −17.4 (9) |
| Mb-long | Compress | 19 (**12** / 7) | +6.0 (13; 12/1) | 33.0 (13) | +0.2 / −17.2 (11) |
| Mb-long | Crouch | 20 (**13** / 7) | +8.7 (12; 7/5) | 25.1 (12) | +1.8 / −17.4 (9) |

*Balance-fall times (s), Compress: braced-long 2.13–2.68 (9), then 3.17–5.32 (11); M-long 2.10–2.98 (12), then
3.17–3.38 (7) and 4.02; Mb-long the same 12, then 3.22–3.38 (6) and 4.20.*

- **The long turn falls more for every stance, braced included**: tall 20 of 36, Compress 20, Crouch 18 (the 1 s bench:
  13, 9, 6). Almost half of them (9 of 20 tall, 9 of 20 Compress, 8 of 18 Crouch) come between tS 2.1 and 2.7, while the
  stick is still held, where the 1 s bench has none: on the long turn the steer itself goes over too. His recorded turn
  was about 1.8 s long and wiped out about 1 s after it.
- **The moment's k turns the long turn more** (Compress +6.0° by 3.0, 12 of 13 rides up; Crouch +8.6°) and moves the
  falls into the steer: Compress 12 inside against 9, 8 after against 11. The gap to tall on the rides still up closes
  (+0.2° against −17.2°), but on 11 rides of 36: the survivors.
- **`-body` takes one fall off after the release** (Compress 7 against M's 8) on the long turn. It does not touch the
  falls inside a long steer.

## 7. The full reports (line 4) and the regressions

*`npm run report:stability`'s two bundles built at `67dc79f1` (its `src` is the final code's, `3718d3cb`), `--mode full
--jobs 2 --extra '&cueLater=on&plantFloor=6&legTwist=braced&leanMetres=<arm>'`, against `baseline-full.json`. Mb (the
chosen arm) 21:49–22:51 UTC, 61.4 min; M 22:01–23:01 UTC, 59.9 min; the report's own last line "Exit 1" (regressions) for
both; every one of each report's 33 ride processes printed `leanMetres` asked and built as the arm's. Braced is 3.8a's
switch-on full report (`<old scratch>/38a/full-on/`). Reader `tools/regs.py <arm> <braced> baseline-full.json`; outputs
`out/regs-Mb.out`, `out/regs-M.out`. (`full.log` records "exit 0" for every report: `tools/full.sh` printed the exit of
its own time stamp; fixed after the round. The reports' own last lines are the exits.)*

### 7.1 Line 4: balance falls by group (today / braced / the arm)

| group | Mb | M |
| --- | --- | --- |
| tw-catch | 11 / 11 / 11 | 11 / 11 / 11 |
| tw-ride | 13 / 13 / **12** | 13 / 13 / 13 |
| **med** | **14 / 16 / 16** (his way 0 / 2 / 2) | **14 / 16 / 16** (his way 0 / 2 / 2) |
| big | 77 / 52 / 55 | 77 / 52 / 61 |
| … tall / Compress / Crouch / Snap / his way | 15 / 19 / 20 / 22 / 1 → 13 / 8 / 10 / 23 / 1 | → 13 / 10 / 14 / 23 / 1 |

**Line 4 misses on Medium in both, by braced's own two his-way rides** (`med:s1:w6:hisway`, `med:s2:w11:hisway`): every
Medium ride of both arms is braced's to the field (his way rides Compress straight at the slow end, where the stick asks
no lean and k is 1). Mb's tw-ride is one fall better than today's: `tw-ride:compress:right` lasts (braced falls at 4.82 s).

### 7.2 The regressions

**Mb: 19 regression lines on 19 rides; M: 20 on 20.** Braced has 16 on 16, and both arms keep all of braced's (none
fixed). No ride falls exactly 0.25 s sooner than the baseline in either.

| ride | today | braced | Mb | M | why |
| --- | --- | --- | --- | --- | --- |
| the 16 of braced's: the test wave's placed start (4), Snap (3), the edge ride `big:s3:w6:none:left`, `big:s1:w9:none:right`, `big:s2:w12` and `w16:crouch:left`, the Medium his-way slow end (4), the Medium tall steer `med:s3:w6:none:left` | | | the same | the same | **Braced's** (3.8a §5, 3.8c §6.2): tall, Snap, straight and slow rides, where k is 1; the arms leave them as braced has them |
| `big:s1:w6:crouch:left` | +4.87 | lasts | +2.83 | +2.68 | **New, the return.** A Crouch turn that goes over after the release (§4.1: M's lean sent 55° at tS 2.1 against the body's 50°; the moment 79 → 132 N·m by 2.35) |
| `big:s2:w6:crouch:right` | lasts | lasts | +2.77 | +2.70 | **New, the return**, the same wave's other side |
| `big:s1:w11:crouch:left` | lasts | lasts | lasts | +4.82 | **New (M only)**: the turn ridden on, then the pair goes over at the slow end, 4.6–4.8 s at 1.4–1.5 m/s (`tools/falls.py runs/M`) |
| `big:s1:w6:compress:left` | +4.77 | lasts | lasts | +4.33 | **New (M only)**: 0.44 s sooner than today; braced lasted it. Not traced |
| `big:s3:w3:crouch:left` | lasts | lasts | +4.82 (whitewater) | lasts | **New (Mb only), the slow end**: the ride from foam (3.8c's s3 w3); the lean held to the body's at the release leaves it lower at 1–2 m/s; labelled whitewater by the report's rule |

- **What the new ones share:** two Crouch turns at speed that go over after the release, in both arms (the cost §4
  traces). Mb's return removes M's other two (`s1 w11` Crouch, `s1 w6` Compress) and adds one slow-end Crouch ride.

### 7.3 Rule 9, all four lines

| arm | line 1 | line 2 | line 3 | line 4 | passes |
| --- | --- | --- | --- | --- | --- |
| M | ✗ 10 | ✓ +1.72° | ✓ 0 | ✗ Medium 16 / 14 (braced's his way) | **no** |
| Mb | ✓ 8 | ✗ −2.93° | ✓ 0 | ✗ Medium 16 / 14 (braced's his way) | **no** |
| the others (bench only) | ✗ | H, M-r, H-r, Hb ✓ | M-r, Hb ✓ | not run | **no** |

## 8. Controls

| control | result |
| --- | --- |
| `./node_modules/.bin/tsc -b` | clean (the final code) |
| The touched suites, `vitest run` (`ankleLever`, `leanMetres`, `lowerStance`, `stabilityGains`, `threeFlow`, `threeFlow.timing`, `twistPicture`, `PhysicalMode`, `PhysicalMode.barrel`, `RideSession`, `SurfZoneRunner`, `.device`, `.tube`) | 13 files, 249 of 249 (`out/vitest.out`); the gain lock's files unchanged (`git diff e29a002a~1 -- src/physics/stabilityGains.test.ts docs/research/stability/gains.json` empty) |
| The switches inert when off (`leanMetres.test.ts`, 8 of 8) | only the six values and `turnDip=on` are read; absent, a Compress ride is frame-identical to the options left undefined; tall is frame-identical with every arm and the dip on; the dip leaves the crouch unchanged; `-stick` and `-body` are their plain arm while the stick holds the lean |
| This branch's probe with `&legTwist=braced` and no new switch (`ctl-braced`) against 3.8a's `fix-braced` | **106,189 of 106,189** f, o and w rows equal, in order (the new fields left out; `tools/samerows.py`, `out/samerows-ctl.out`) |
| Tall with the switch (`M-tall`, seed 1, `none:left,none:right`, `leanMetres=moment`) against braced | **6,728 of 6,728** rows equal (`out/samerows-Mtall.out`) |
| The online pin | `main.ts` carries `leanMetres: undefined, turnDip: undefined` beside `ankleLever` |

| The switches off: the full report (`--mode full --jobs 2`, the bundles at `67dc79f1`, src the final code's) | the report's "Exit 0", 0 regressions, 0 improvements; **227 of 227 ride lines identical to `baseline-full.json` in every field** (`tools/same.py`, `out/same-off.out`); 21:20–22:24 UTC, 63.0 min |
| … its test-wave rides against `baseline-quick.json` (the quick report's 26) | **26 of 26 identical** in every field |
| The Canyon byte check (`scripts/m1-cpu-bench.ts`, prelude `?canyonWaves=true`, `--spot canyon --steps 3600`, a fresh state, built at `7a2268ef`, src the final code's) | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: **at the reference** (22:24–22:29 UTC; `byte-check.txt`) |
| The arms' builds | every arm's run printed `leanMetres` (or `turnDip`) asked and built as requested (the `built` rows) |

## 9. For Vicente

- **What I changed.** When you hold Compress or Crouch and steer, the balance now asks for more lean (only behind a
  switch). The amount is set so the low body pushes the board as hard as standing tall does for the same stick.
- **Why.** I found that the balance itself plans a weaker turn for the low stances: about 11 % less push on the board in
  Compress and 20 % less in Crouch, for the same stick. Asking about 12 % (Compress) or 23 % (Crouch) more lean fixes
  that plan.
- **What it does to the turn.** It works. Compress turns about 4° more by 2.5 s, on 21 of 22 rides, and half of its gap
  to standing tall goes away. Asking even more lean (about 1.5 times, as 3.8c suggested) turns Compress about 11° more
  and closes the gap to tall completely.
- **What it costs.** More falls just after the turn, when you let go of the stick: Compress 10 instead of 9 with the
  small ask, 13 with the big one; Crouch 14 instead of 6. This is the same place where your wobble and your fall came.
- **Why it falls there.** When you let go of the stick, the balance's lean target comes down slowly, and for about a
  fifth of a second it is still above the body. So the balance keeps pushing the body into the turn. The board goes
  over its rail and the surfer and the board roll over together.
- **What I tried for that.** (1) Take the extra lean away first: no change. (2) Never ask for more lean than the body
  already has once you let go: Compress falls 8 instead of 9, but then it turns only 1° more than now. The turn after
  you let go is lost with it.
- **The long turn, like your ride (2 s of stick).** Every version falls more on a long turn, including the one you ride
  now (20 of 36 in Compress). With the extra lean, Compress turns 6° more by 3 s and falls the same number of times, but
  more of the falls come while still turning.
- **The dip built into Compress** (let go for a quarter of a second when you start to steer): on the bench it turns 2°
  more and falls less (5 instead of 9), but one slow ride in the foam fell during the stance change. You felt the same
  thing by hand. It is only a test; I do not offer it.
- **Nothing passes your four tests.** Two of the designs come close in different ways: one turns more and falls once more
  (line 1 missed by one); one falls less but does not turn more (line 2 missed).
- **Your decisions** are in §11.

## 10. Findings

1. **The balance's aim plans less moment for the deep stances.** At the stick's full lean its steady turn holds 11 %
   (Compress) and 20 % (the tuck) less ankle torque than tall's, so less roll and a slower turn (§1.1). Scaling the deep
   lean by the torque ratio gives the deep aim tall's roll and yaw rate within 0.2 %: in the aim, the moment and the
   metres are one target.
2. **The moment's k works through the chain.** Compress: the lean asked +5–7°, e +0.5–0.9°, cPA +5–8 mm, M +4–8 N·m,
   the rail +1–5°, H +3.7° (21 of 22 up), the gap to tall on the same rides −12.8 → −6.1° (§1.3, §2.2). No turn the
   wrong way first (the heading at tS 1.25–1.5 within 0.1°).
3. **The height's k closes the gap** (Compress +10.6°, gap +0.1° on the same rides), its lean held by the speed's cap at
   64–69° (§2.2).
4. **The cost is after the release.** Every arm that turns more falls more after the stick is let go, and the tuck most
   (Crouch 14 against 6 in M and H). The lean asked eases down from above the body for about 0.2 s; the balance keeps
   leaning the body in; the moment reaches 100–130 N·m and the board goes over its rail with the body (§4.1).
5. **Taking the added lean out first does not help** (M-r 11, H-r 13). **Holding the lean to the body's at the release
   does, by giving back the turn** (Mb: 8 falls, +1.0°); with the height's lean it does not (Hb 12) (§4.2).
6. **Half of the deep turn's gain comes after the release** (M: +0.8° by tS 2.0, +3.1° by 2.5), so a return that takes
   the moment off at the release takes the gain off too.
7. **On the long turn (2.0 s of stick) every stance falls more, braced included** (20 / 20 / 18 of 36), almost
   half of them while the stick is still held (9 of 20 in Compress); the moment's k turns Compress +6.0° by tS 3.0 and
   moves falls from after the release into the steer (12 / 8 against 9 / 11) (§6).
8. **The dip built in** steadies Compress on the bench (5 falls) and turns it +2.0°, but loses one slow ride inside the
   stance change, which agrees with his ride (§5).
9. **The moment's k is 1 at the slow end** (below 5 m/s), so M and M-r keep braced's slow-end rides on the bench
   (Big s3 w3); H, H-r, Mb and Hb lose its Crouch-left ride in the foam (§3).

## 11. What is his to decide

1. **Whether the deep stances should be asked for the lean in metres at all** (rule 10: the balance may shape the lean).
   The moment's k (`?leanMetres=moment`) is a turn he could feel: +3.7° in Compress, half the gap to tall. It is a trade
   (10 falls against 9, Crouch 14 against 6) and does not pass rule 9.
2. **Whether to ride an arm for feel**, each labelled as not passing: `?legTwist=braced&leanMetres=moment` (a sharper
   Compress, a less steady Crouch), or `…&leanMetres=height` (the gap to tall closed, falls after the turn). Serving is
   the coordinator's; nothing was served.
3. **Whether the next round designs the return on the board's state** (keep the moment until the board is on its rail,
   then take it off before the pair goes over), §4.2. That is a controller round under rule 10, with the falls inside a
   long steer (§6) beside it.
4. **The dip**: Ruling C keeps Compress held; the built-in dip stays a diagnostic.
5. **The 0.25 s rule's reading** (open since 3.8b): the rides at exactly 0.25 s are listed in §7.

## 12. Predictions against results (registered before each run was read)

| run | predicted | result | |
| --- | --- | --- | --- |
| `ctl-braced` | equal to 3.8a's `fix-braced` | 106,189 of 106,189 rows equal | held |
| M, seed 1, tall | equal to braced's tall rows | 6,728 of 6,728 | held |
| M, Compress | falls 8–12 (0–1 inside); H vs braced +1 to +4°; gap −9 to −12° | 10 (0); +3.73°; −6.1° (same rides) | held; **the gap closed further than predicted** |
| M, Crouch | falls 6–11; H +2 to +6° | 14; +3.42° | turn held; **falls worse** |
| M, mechanism | Compress M at tS 1.5–1.75 +5 to +12 %; e +0.5 to +1.5°; rail by 2.0 +1 to +4° | +4.0 N·m on braced's 50 (+8 %); +0.54°; +2.5° | held |
| H, Compress | falls 10–16 (0–2 inside); H +4 to +10°; gap −4 to −10° | 13 (2); +10.56°; +0.1° | falls held; turn just over; **the gap closed** |
| H, Crouch | falls 10–20; H +5 to +12° | 14; +6.26° | held |
| H, mechanism | M at 1.5–1.75 +15 to +30 %; the body over its deck 1–4° more | +14.9 N·m (+30 %); +1.1 to +2.1° | held |
| M-r | after-release falls 0–2 fewer than M; H within 1°; Crouch within 2; the ask at tS 2.1 3–6° lower | 1 more (11); +3.62°; 12; 5.7° lower at 2.0–2.25 | **falls refuted**; the rest held |
| H-r | after-release falls 1–4 fewer than H; H within 2°; Crouch within 3; the ask 8–15° lower | the same (11); +11.49°; 14; 3° lower at 2.0–2.25, 12° at 2.25–2.5 | **falls refuted**; the ask partly |
| Mb (addendum 2) | Compress 7–10; H within 1° of M's; Crouch 8–12, within 1.5° | 8; +1.03°; 10, +0.11° | falls held; **the turn refuted (given back)** |
| Hb (addendum 2) | Compress 9–12, after-release 2–4 fewer than H; H within 2° of H's; Crouch 9–13, within 2° | 12, 1 fewer; +3.48°; 14, +1.24° | **refuted** but the total |
| D | Compress 6–12; H −1 to +3°; gap −10 to −14°; the feet's load at 1.75–2.0 +30 to +120 N | 5; +2.0°; −9.1°; +99 N | falls better; the rest held |
| braced-long | Compress 10–18, most after; tall 12–20 | 20 (9 / 11); 20 | **Compress refuted** (more falls, many inside a long steer) |
| Mb-long (addendum 4) | Compress 16–22 (7–10 inside); H by 3.0 +0 to +4°; Crouch 16–22, −2 to +3° | 19 (12 inside); +6.0°; 20, +8.7° | totals held; **more inside, more turn** |
| M-long (addendum 4) | Compress 18–26 (8–12 inside); H +3 to +8°; Crouch 18–26, +2 to +7° | 20 (12); +6.0°; 20, +8.6° | held but the Crouch turn |
| Mb, full report (addendum 4) | line 4: Medium his way within 1 of braced's (2); Big Compress 6–10 | his way 2; Compress 8 | held |
| M, full report (addendum 4) | line 4 missed on Medium as braced; Big Compress 8–12, Crouch 10–16 | missed (16 / 14); 10, 14 | held |

**The prediction that failed most** was that taking the added lean out at the release (`-stick`) would remove some of the
falls after it: it removed none. The lean asked is above the body for most of the 0.2 s whichever way the added part
leaves.

## 13. The edits How the Surfer Moves needs (for the coordinator; the page lives on `claude/ride-everything`)

1. **6d (the aim), a new note (3.8d):** for the same stick the balance's steady turn plans 11 % (Compress) and 20 % (the
   tuck) less ankle torque than tall's, so less roll (38.2 / 34.1° against 42.8°) and a slower turn (48.3 / 43.1 against
   54.2 deg/s) at 9.5 m/s, rail 0.35 rad, the full stick. Scaling the deep lean by the torque ratio gives the deep aim
   tall's roll and yaw rate within 0.2 %.
2. **A switch note beside it:** "`?leanMetres=moment|height|…-stick|…-body` (3.8d, off by default): while Compress or the
   crouch is held, the lean asked × k so the deep body puts tall's moment on the board. `moment` (k 1.06–1.17 Compress,
   1.13–1.35 tuck at 9–10.5 m/s; 1 below 5 m/s): Compress +3.7° by 2.5 s against braced, half the gap to tall, 10 balance
   falls against 9, Crouch 14 against 6. `height` (the leg's ratio, held by the cap): Compress +10.6°, the gap closed, 13
   falls. `-body` (the lean held to the body's at the release): Compress 8 falls, +1.0°." Described as a switch.
3. **"What goes wrong in Compress and Crouch (measured)", a new item (3.8d):** at the release the lean asked eases down
   from above the body for about 0.2 s; the balance keeps leaning the body in; with a larger ask the moment reaches
   100–130 N·m, the board goes over its rail and the pair rolls over: the falls after the turn, his "After a turn".
4. **The long turn (3.8d):** with 2.0 s of stick, braced falls 20 / 20 / 18 of 36 (tall / Compress / Crouch),
   9 / 9 / 8 of them while the stick is still held (tS 2.1–2.7).
5. **"What to change", option F (3.8c's "the lean asked in metres")**: tested; it turns the deep stances and costs the
   return. The open part is the return on the board's state.
6. **The dip (5c)**: built in as a diagnostic (`?turnDip=on`): Compress +2.0°, 5 falls, one slow ride lost inside the
   stance change; his ride: "it does increase but also makes it more unstable because of the quick stance change".

## 14. What is not done

- **No arm passes rule 9.** Nothing is served; serving is the coordinator's.
- **The return the deep turn needs is not built.** The two returns here are on the stick (`-stick`) and on the body's
  lean (`-body`); the one the rows point to is on the board's state (keep the moment until the board is on its rail,
  then take it off before the pair goes over). Not designed here, because it is a new controller law with its own
  registration.
- **The falls inside a long steer** (§6: braced 9 of 36 in Compress before tS 3.0) are measured, not traced.
- **The arms' tall is braced's by construction**, checked on seed 1 only (`M-tall`, 6,728 rows equal) and by the unit
  test on flat water.
- **The quick report was not run on its own after each change.** Its 26 test-wave rides were read from the full reports
  (the switch-off full report's 26 of 26 identical to `baseline-quick.json`), as in 3.8a–3.8c; between changes the braced
  control and the unit tests stood in for it.
- **How the Surfer Moves is not edited here** (§13 lists the edits).
- **The water-physics advisor was not consulted**: no new question about the board in the water came up (the board
  answers the moment as 3.8c measured).

## 15. Where everything is

- **This folder** (`docs/research/stability/lean-metres/`): `BRIEF.md`; `REGISTRATION.md` (`e29a002a` with the build;
  addenda 1–4: his "After a turn", the `-body` return `3718d3cb`, his dip ride, the chosen arm `f235fd1e`); this README;
  `metres-probe.ts` (3.8c's `lean-probe.ts` with the two switches in `RIDER_KEYS` and the `o` row's `mK`, `mX`, `mS`,
  `dC`); `steady-metres.ts` (the aim per stance and the moment ratio by speed); `byte-check.txt`; `tools/`:
  `arms.py` (the lines per stance), `mech.py` (the chain against braced), `regs.py` (a full report's regressions and line
  4), `samerows.py`, `same.py`, `queue.py`, `full.sh`, the trace readers `one2.py`, `falls.py`, `peek.py`, and 3.8c's
  `compare.py`, `load.py` (its cache moved to this scratch), `lines.py`, `chain.py`, `paired.py`, `report_on.py`.
- **The code:** `src/physics/AttachedRider.ts` (`AttachedRiderOptions.leanMetres`, `turnDip`; `metresLean`; the dip in
  `compressAsked` and `prepareBank`; `LEAN_METRES_MAX`, `TURN_DIP_RISE`; `metresProbe`), `src/physics/predictiveBalance.ts`
  (`PredictiveController.momentRatio`), the plumbing (`RideSession.ts`, `SurfZoneSimulation.ts`, `SurfZoneRunner.ts`,
  `PhysicalMode.leanMetresSwitch`, `main.ts`'s online pin, `scripts/stability-ride.ts`'s `RIDER_KEYS`), and
  `src/physics/leanMetres.test.ts`.
- **The raw rows** (`<scratch>/38d/`, `<scratch>` =
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad`):
  - `runs/<run>/big_s{1,2,3}.jsonl` (+ `.log`, `rides.jsonl`, `report.md`) for `M`, `H`, `Mr`, `Hr`, `Mb`, `Hb`, `D`,
    `ctl-braced`, `M-tall` (seed 1), `braced-long`, `Mb-long`, `M-long`; `runs/braced38a` and `runs/today36z` link 3.8a's
    rows (read only);
  - `full-off/`, `full-Mb/`, `full-M/`: the full reports' rides, `rides.jsonl`, `report.md`; `full-*.out`, `full.log`;
  - `bin/` (`probe.mjs` from `e29a002a` for M, H, Mr, Hr, D, the control, M-tall and braced-long; `probe2.mjs` from
    `3718d3cb` for Mb, Hb, Mb-long, M-long; `stability-report.mjs` for the labels); `rep/` (the report's bundles at
    `67dc79f1`); `jobs*.txt`, `queue*.log`; `out/` (every reader's output); `byte.txt`, `byte.log`; `explore/steady.mjs`.
- **Recompute:**
  - `cd <scratch>/38d; EXTRA='&cueLater=on&plantFloor=6&flows=three&legTwist=braced&leanMetres=moment' python3 -I <tools>/arms.py runs/M`
    (each arm with its own switch; the long turns with `REF=<scratch>/38d/runs/braced-long END=3.0 HEND=3.0`);
  - `WINS=1.0,1.25,1.5,1.75,2.0,2.25,2.5,2.75,3.0 python3 -I <tools>/mech.py runs/M runs/braced38a`;
  - `python3 -I <tools>/regs.py full-M <old scratch>/38a/full-on <worktree>/docs/research/stability/baseline-full.json`;
  - `python3 -I <tools>/samerows.py runs/ctl-braced runs/braced38a`;
    `SCRIPTS=none:left,none:right SEEDS=1 python3 -I <tools>/samerows.py runs/M-tall runs/braced38a`;
  - `python3 -I <tools>/same.py full-off <worktree>/docs/research/stability/baseline-full.json <worktree>/docs/research/stability/baseline-quick.json`.
  - `<old scratch>` = `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`.

## 16. The coordinator's review

*Claude Opus 5.5 (coordinator, surfer track), 2026-12-01, about 23:15 UTC. I checked the round with my own readers in
`review/`. I wrote them from the rows, not from `tools/`. They read the builder's raw rows in `<scratch>/38d/`, and 3.8a's
`fix-braced` rows and full report.*

### 16.1 What I reproduced

- **§1.1, the aim.** I bundled `steady-metres.ts` from this branch myself and ran it. At 9.5 m/s, rail 0.35 rad and a
  50° lean (tall / Compress / tuck):
  - the ankle torque is 121.8 / 108.5 / 97.0 N·m;
  - the roll is 42.8 / 38.2 / 34.1°;
  - the yaw rate is 54.2 / 48.3 / 43.1 deg/s.

  Per unit of lean the torques are 139.5 / 124.3 / 111.2 N·m, so k is 1.12 and 1.25. The k by speed at rail 0.25
  matches, except Compress at 6–8 m/s, which is 1.05–1.06 rather than "1.05–1.08".
- **§1.3, the chain** (`review/p10d.py`): every M and H cell matches. So do Mb's: the lean sent is 27.5° at tS 2.0–2.25,
  and at 2.25–2.5 M is −4.3 N·m and the rail −2.9°.
- **§2.1 and §2.2** (`review/p7d.py`): every cell matches. H, H-r and Hb each have one Compress fall at exactly tS 2.0,
  counted inside by the registered rule (fellAt ≤ 2.0).
- **§4.1, the trace** (`review/p13d.py`): every value matches at the times listed.
- **§6, the long turn:** every cell matches. One wording: the falls while the stick is held come at tS 2.13–2.68 in
  Compress, 2.15–2.67 in Crouch and 2.23–2.87 tall, so "between tS 2.1 and 2.9".
- **§7, the full reports** (`review/p11d.py`): line 4 by group, Big by stance and the regressions all match.
  - Mb has 19 regression rides and M 20. Both keep braced's 16 and fix none. The new rides are as listed.
  - Reading the 0.25 s rule as "0.25 s or more" adds no ride.
  - The switch-off report is identical to `baseline-full.json` on 227 of 227 rides, and to `baseline-quick.json` on 26
    of 26.
- **§8, the controls** (`review/p12d.py`):
  - `ctl-braced`: 106,189 of 106,189 rows equal to 3.8a's `fix-braced`.
  - M-tall: 6,728 of 6,728 rows equal (seed 1, the tall scripts, the probe's added fields left out).
  - `tsc -b` is clean.
  - The `leanMetres`, `stabilityGains`, `ankleLever` and `lowerStance` tests pass: 4 files, 23 of 23.
  - The gain lock's files are unchanged.
- **The registration:**
  - Mb was chosen by §3's rule.
  - Addendum 2 (20:38 UTC) came before Mb's and Hb's rows.
  - Addendum 4 (21:28) came before the arms' long turns and full reports.

### 16.2 The code (rule 2)

- **What changes:** only the lean handed to the balance, just before `PredictiveController.tick`. That is a reference
  change, which rule 10 allows.
- **What does not:** no motor, gain, weight or sense. The lean sent stays within the larger of the stick's lean and the
  shipped cap, so no bound widens. `-body` only lowers it.
- **`momentRatio`** reads the design. It writes two scratch blends, and `tick` refills the main one before reading it.
- **The switch** reads only its six values and is pinned off online.
- **`turnDip`** changes the stance's ask: Compress is let go for 0.25 s. It is a diagnostic and is not served (Ruling C).

### 16.3 My corrections

**1. What decides the falls after the release.** This corrects §4.1's "why", the reading in §4.2, finding 4 and the For
Vicente lines on it.

- **The lean asked does stay above the body after the release, but only for 0.1–0.2 s.**
  - On the two traced rides it is below the body's bank from tS 2.13 (M's Crouch) and tS 2.2 (H's Compress).
  - The moment then rises to 136–139 N·m and the board's roll goes from 44–50° to 90°, with the lean asked already below
    the body.
- **With `-body` the lean sent is below the body from tS 2.00–2.02 on all 13 of Mb's falls after the release** (before
  tS 3.5). They still fall (`review/p14d.py`).
- **The board's roll at the release (tS 2.0) is what separates the rides that fall** (`review/p15d.py`). The table pools
  Compress and Crouch, takes the rides up at tS 2.0, and leaves s1 w9 apart:

| the board's roll at tS 2.0 | below 20° | 20–25° | 25° or more |
| --- | --- | --- | --- |
| braced: falls after the release | 2 of 33 | 0 of 12 | 4 of 7 |
| M | 1 of 22 | 2 of 13 | 11 of 15 |
| Mb | 0 of 21 | 3 of 14 | 10 of 15 |
| H | 0 of 22 | 0 of 5 | 17 of 21 |

- **What the table shows:**
  - The arms fall more because they bring more rides past 25° by the release: braced 7, M and Mb 15, H and Hb 21.
  - Once a board is that far over, cutting the ask at the release does not save it: M 11 of 15, Mb 10 of 15.
  - The four s1 w9 rides fall at tS 2.1–2.25 with the board flat in every arm. That is a different failure.
- **The stance matters** (`review/p15e.out`). Braced's tall carries a board at 25° or more through the release and falls
  5 of 14. Braced's deep stances fall 4 of 7 from there, M's 11 of 15 and M's Crouch 8 of 10.
- **The rider's moment at the release sharpens it** (`review/p18d.py`, M = −g qRid at tS 2.0; 3.8c's step is at 55–60
  N·m). In the deep stances:
  - With M at 70 N·m or more and the roll at 25° or more, the ride falls after the release: braced 4 of 4, M 11 of 11,
    Mb 10 of 11, H 16 of 19.
  - With M below 70 N·m and the roll below 25°, it does not: braced 1 of 36, M 1 of 26, Mb 0 of 19, H 0 of 21.
  - Braced's tall: 5 of 8 and 0 of 4.
- **The extra turn does not need those rides** (`review/p16d.py`). On the rides whose board is below 25° at the release,
  by tS 2.5 against braced:
  - M turns +3.0° (35 pairs, 32 up);
  - H turns +6.3° (26 pairs, all up);
  - Mb turns +0.1°.
- **So a return at the release comes too late.** The deep turn needs its limit while the stick is still held, before the
  board passes about 20–25° of roll. §4.2's "a decision on the board's state" stands, with its time moved into the
  steer. This agrees with 3.6p: the falls after the steer are the steer's swing, finished later.
- **The limits of this finding:**
  - It is a correlation in the rows. The roll at the release is itself a result of the turn. So it is the next round's
    hypothesis, not a tested cause.
  - The largest roll at any time separates the rides less well (`review/p17d.out`). Many rides pass 25° during the
    steer and do not fall by tS 3.5: braced's tall 16 of 24, braced's Compress 14 of 16. The roll at the moment of
    release is what separates them.

**2. Line 3's reading.**

- The handoff words rule 9's line 3 as "no ride that lasts today falls". The registration read it on the 36 Compress
  turns, as 3.8a–3.8c did.
- **Read on every ride, both arms miss it:**
  - M loses `big:s1:w11:crouch:left` and `big:s2:w6:crouch:right`.
  - Mb loses `big:s2:w6:crouch:right` and `big:s3:w3:crouch:left` (whitewater).
  - Both also lose braced's own three: `big:s3:w6:none:left`, `med:s1:w6:hisway` and `med:s2:w11:hisway`.
- **No verdict changes.** From the next brief on, line 3 is read on every ride, as worded, with the Compress turns
  beside it.
- **Braced's two Medium his-way losses are knife-edge rides.** Today lasts them with a lowest reserve of 0.000 (3.8c
  §6.2). They cost every braced arm line 4 on Medium, and now line 3 too.

### 16.4 The verdict

- **No arm passes rule 9.** I agree with the builder.
  - M meets line 2 and misses lines 1 (10 falls), 3 (every ride) and 4 (Medium).
  - Mb meets line 1 and misses lines 2 (−2.93°), 3 and 4.
- **On his two goals:**
  - **M is a trade.** For agility, Compress turns +3.7° against braced by tS 2.5, on 21 of 22 rides, and half its gap
    to tall closes. For stability, Compress has 10 balance falls against 9, and Crouch 14 against 6. The Big set has 61
    balance falls, against braced's 52 and today's 77.
  - **H** closes the gap to tall (+10.6°), with 13 and 14 falls.
  - **Mb** is steadier by not turning: the first trap.
- **Nothing is served.**

### 16.5 Next

- **3.8e, my plan under rule 8.** Keep the moment's ask (M) through the steer. While the stick is held, hold the lean
  asked back once the board is far onto its rail: its roll near 20–25° with the rider's moment well past the step.
  Test whether the falls after the release go and the +3° stays.
- **Prior attempts checked:**
  - 3.6w: a shorter stick tamed B's release. That agrees with the finding, but it cost the turn.
  - 3.7c: the reflex rescued early falls and slowed the good rides.
  - 3.6v: the loop on the rail could not be read with twins.
  - 3.6k: "a rail that holds" stopped without a rail law.
  - No round has limited the board's roll during the steer. The schedule's `railCap` caps the design's rail knot, not
    the board.
- **His rulings are unchanged:** the ankle by height, the 0.25 s rule, braced as a default and the damping's size.
- **A feel ride of M** (`?legTwist=braced&leanMetres=moment`, labelled as not passing) is his to ask for.

— Claude (*coordinator, surfer track*), 2026-12-01
