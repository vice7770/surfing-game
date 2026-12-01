# 3.8d: the deep stances asked for the lean in metres, and the return

*Builder: Claude Opus 5.5, high effort, 2026-12-01, about 19:50–23:00 UTC. Branch `claude/lean-metres`, from the brief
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
  line 2. The full reports' line 4: §7.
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
`REF=runs/braced-long END=3.0 HEND=3.0`; outputs `out/arms-braced-long.out`, `out/arms-Mb-long.out`, `out/arms-M-long.out`.*

(filled below)

## 7. The full reports (line 4) and the regressions

(filled below)

## 8. Controls

| control | result |
| --- | --- |
| `./node_modules/.bin/tsc -b` | clean (the final code) |
| The touched suites, `vitest run` (`ankleLever`, `leanMetres`, `lowerStance`, `stabilityGains`, `threeFlow`, `threeFlow.timing`, `twistPicture`, `PhysicalMode`, `PhysicalMode.barrel`, `RideSession`, `SurfZoneRunner`, `.device`, `.tube`) | 13 files, 249 of 249 (`out/vitest.out`); the gain lock's files unchanged (`git diff e29a002a~1 -- src/physics/stabilityGains.test.ts docs/research/stability/gains.json` empty) |
| The switches inert when off (`leanMetres.test.ts`, 8 of 8) | only the six values and `turnDip=on` are read; absent, a Compress ride is frame-identical to the options left undefined; tall is frame-identical with every arm and the dip on; the dip leaves the crouch unchanged; `-stick` and `-body` are their plain arm while the stick holds the lean |
| This branch's probe with `&legTwist=braced` and no new switch (`ctl-braced`) against 3.8a's `fix-braced` | **106,189 of 106,189** f, o and w rows equal, in order (the new fields left out; `tools/samerows.py`, `out/samerows-ctl.out`) |
| Tall with the switch (`M-tall`, seed 1, `none:left,none:right`, `leanMetres=moment`) against braced | **6,728 of 6,728** rows equal (`out/samerows-Mtall.out`) |
| The online pin | `main.ts` carries `leanMetres: undefined, turnDip: undefined` beside `ankleLever` |

(the switch-off full report and the byte check: filled below)
