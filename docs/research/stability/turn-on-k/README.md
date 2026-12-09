# Round 3.9n, the turn on the right water from today's catch (the hand-over): results

*The builder, surfer track, 2026-12-09, written from 19:23 UTC. Registered in [REGISTRATION.md](REGISTRATION.md)
(`c496a73f`, before any game process). Brief: [BRIEF.md](BRIEF.md). Water: Canyon B, Big, `barBreak=vb`, his address
(BASE), seeds 1–3, `PERIODS` 12. T is today's water; K is `&flowW=kinematic`. Times are s after the first standing frame
(tS); the stick goes on at tS 1.0. Tags: **[M]** measured from the rows, **[I]** inferred. Raw rows stay in
`<scratch>/39n/`; the reader outputs quoted here are in [`runs/`](runs/).*

**Every verdict here is about riding on K from T's catch**: T's place on the face, T's speed and heading at the stand,
with the water switched to K 0.47 s before the stand. It says nothing about the catch on K.

## 1. The answer in short

- **The controls hold** [M]. On seeds 1–3, the in-process T equals 3.9j's A0 row for row (262,571 of 262,571 rows). The
  identity hand-over TT equals T. Native K (Ks) stands on exactly K0's three waves at K0's times, and falls at K0's times.
  So the second water is K, and it disturbs nothing else.
- **C-K2 fails** [M]. The moment of the hand-over drives the first second:
  - handed at the landing (KA0) against handed at the stand (Kt), at tS 1.0: vW is 1.33 m/s lower, ff is 0.076 higher
    and the lowest reserve from the stand is 0.087 higher. There are 18 falls before tS 1.0 against 6;
  - so, as registered, **K is read only from tS ≥ 2**. G0 and the +0.5 s reads are not reported on K.
- **Agility, riding on K from T's catch: not faster** [M].
  - G1 is missed on every single-steer bench: Compress H(2.5) is −3.6° on b1 and −0.3° on b2. Kt, the other hand-over,
    gives the same −3.5° on b1.
  - While the stick is held, K turns a little further: H(2.0) is +2.1° (20 of 26 up). After the release it runs on less
    (−4.9°).
  - G3, the turn back, is faster on rb1: −0.27 s for KA0 and −0.10 s for KA1, with more rides reaching it (11 against
    18 not reached). On rb2 it is −0.10 s for KA0 and +0.02 s for KA1.
- **Speed: a little after tS 3, not the wave's gift he asks for** [M].
  - V1 is missed on every bench, mostly on crouch and snap at tS 3.
  - Compress and none gain +0.2 to +0.7 m/s by tS 4–5 on b1 and hw (n 8–14 a cell). The Kt hand-over gives about half
    of that.
  - The board does not keep the face: the share is higher on K at tS 1–2 (+0.15, +0.12) and lower at tS 3–5 (−0.02 to
    −0.06).
- **Stability: a trade, not a gain** [M].
  - S1 (a) is met on b1, b2 and rb1 (Compress balance falls 11 against 18 on b1, 26 against 28 on b2) and on rb2. It is
    not met on hw (57 against 52).
  - S2 fails everywhere. On b1, 51 lasting rides are lost and 38 gained. By CLAUDE.md's rule, 82 b1 rides regress, each
    counted once.
  - On K, balance falls move earlier: tS 1–2 holds 38 against 6 on b1, and tS ≥ 2 holds 56 against 77.
- **So K, the right water, is not the answer to his complaints from today's catch.** It turns back sooner on the
  reversal bench and gains a few tenths of a m/s late in the ride. It turns no further by tS 2.5, keeps less of the face
  after 2 s and loses as many rides as it gains.

## 2. The checks (REGISTRATION.md §3) [M]

Reader outputs: [`runs/checks-b1.md`](runs/checks-b1.md).

| check | result |
|---|---|
| C-T1, `b1/T` = 3.9j's `b1/A0` | **pass**: seeds 1, 2, 3: 73225, 99954, 89392 rows, all equal, no ride in one only; labels byte-identical |
| C-T2, `b1/TT` = `b1/T` | **pass**: the same counts, all equal (`--drop kFrom,kAt`); labels byte-identical |
| C-K1, Ks = K0 | **pass**: stands on s2 w11 at 19.3833, s2 w12 at 8.0833 and s3 w10 at 7.95 (all 12 scripts each). none:straight falls at 0.8667, 0.75 and 0.70 s, balance. No other stand in 42 waves |
| C-K2, KA0 against Kt | **fail** (table below) |
| C-K3, the pop-up survives | **pass**: 0 separations between the hand-over and the stand on TT, Kp, KA0 and Kt; every handed arm stands on every one of T's 228 stands at T's sea time |
| C-K4, the stand on K (none:straight, n 19, against T) | KA0: vW −0.09 m/s, ff +0.008, reserve −0.127, pitch **+14.9°** (nose up). Kp: vW **−2.67** (3.20 against 5.85 m/s), ff +0.117, reserve −0.077, pitch +24.1°. The hand-over leads the stand by 0.4667 s (landing), 1.1833 s (pop) and −0.0167 s (stand) |
| C-K5, KA0's slow stands (< 4.2 m/s) | s1 w13 (4.10 m/s) and s2 w9 (3.44): all 12 scripts fall before tS 2.0, none:straight at 0.93 and 0.77 s. T's same waves fall at 1.58 and 0.82 s |
| C-K6, side by side | s2 w12: Ks stands at 3.33 m/s and every script falls by 1.08 s. KA0 stands at 6.65 m/s, 0.88 s earlier, and 9 of 12 scripts last. s3 w10: Ks 3.62 m/s, all fall by 1.03 s; KA0 6.73 m/s, 1.15 s earlier, 8 of 12 last. s2 w11: Ks only (T does not stand there) |
| Kp beside them | K's push and landing lose the wave: stand at 3.2 m/s, 126 of 240 rides fall before tS 1.0 and 7 last. Kp also stands on s3 w12, where T does not |

**C-K2** (KA0 − Kt, A0, 38 matched Compress turns; paired medians):

| item | paired (n) | limit | within |
|---|---|---|---|
| H(+0.5) | +0.09° (30) | 1.5° | yes |
| M's first pass of 60 N·m | +0.08 s (10; never 22 against 18) | 0.10 s | yes |
| M at +0.1 / +0.2 / +0.3 / +0.4 / +0.5 s | +0.1 / −3.5 / −3.0 / +5.6 / −3.1 N·m | 10 | yes |
| vW at tS 1.0 | **−1.33 m/s** (34) | 0.3 | **no** |
| ff at tS 1.0 | **+0.076** (34) | 0.05 | **no** |
| lowest reserve, tS 0 to 1.5 (registered) | **+0.087** (30) | 0.05 | **no** |
| lowest reserve, tS 1.0 to 1.5 (`g0.py`'s, reported) | +0.066 (30) | – | – |
| falls before tS 1.0, all rides | **18 against 6** of 228 | ±2 | **no** |

What the failure shows [M, I]:
- The turn's onset (H, M) does not depend on the moment.
- The board's state at the stick does. Landing on K tips the nose up 14.9° at the stand. It loses about 1.3 m/s by the
  stick and sits higher on the face.
- The 12 extra early falls are on three slow waves, all labelled 'wave' (today's twin is slow there): s2 w9 (all 12
  scripts), s1 w13 (the 3 none scripts) and s1 w8 (the 3 Compress scripts). On K they fall 0.05–0.8 s sooner than on T.

## 3. The lines, K against T, from tS ≥ 2 (C-K2 failed)

Matched rides: every handed arm matches every one of T's rides at the same `standSea` on every bench (b1 228, b2 228,
rb1 152, rb2 152, hw 95; stand moved 0). KA1 against A1 gives the same numbers as KA0 against A0 on b1 and b2 (A1 acts
only at a reversal). Reader outputs: `runs/lines-*.out`, `runs/turnback-*.out`, `runs/ksum-*.out`, `runs/face-b1-*.out`.

### 3.1 Agility [M]

| bench | arm | G1: Compress H(2.5) paired (n, up) | other stances H(2.5) | H(2.0), Compress | G3: the board turns back, Compress paired |
|---|---|---|---|---|---|
| b1 | KA0 (= KA1) | **−3.60°** (19, 8 up): missed | none +1.0, crouch −6.9, snap +34.7 (n 5) | +2.15° (26, 20 up) | – |
| b1 | Kt (reported) | −3.53° (21, 7 up) | none −3.6, crouch −2.9, snap +4.5 | +2.08° (30, 20 up) | – |
| b2 | KA0 (= KA1) | **−0.28°** (16, 8 up): missed | none +0.2, crouch −3.1, snap +32.9 (n 5) | +2.15° | – |
| rb1 | KA0 | – | – | – | **−0.27 s** (15); not reached 18 → 11: faster; snap slower (+0.20, n 3) |
| rb1 | KA1 | – | – | – | **−0.10 s** (17); not reached 17 → 10: faster (at the line); snap slower |
| rb2 | KA0 | – | – | – | −0.10 s (7); not reached 28 → 22: faster |
| rb2 | KA1 | – | – | – | +0.02 s (7): not faster |
| hw | KA0 / KA1 | – | – | – | his way's reversal, read from the reader's 'compress (his way)' row: −0.27 s (15) / −0.10 s (17). Its rows equal rb1's `compress:rev` frame for frame except on the slow waves, where the trim is still held |

- The run-on after the release (b1, Compress) is −4.9° (19, 6 up). K turns slightly further under the held stick, then
  stops turning sooner.
- The b1 peak yaw rate toward the steer is higher on K (Compress 47 against 33 deg/s, crouch 51 against 36, snap 105
  against 55). The heading by tS 2.5 does not follow.
- G0 and G2 at +0.5 s are not reported on K (C-K2).

### 3.2 Speed (V1) [M]

Paired K − T at tS 3 / 4 / 5, vW, m/s (n at tS 3; T's median in brackets):

| bench | drive | tS 3 | tS 4 | tS 5 |
|---|---|---|---|---|
| b1 | compress steer | −0.02 (16) [8.42] | +0.18 | +0.72 (8) |
| b1 | compress straight | +0.10 (14) [9.49] | +0.30 | +0.47 (12) |
| b1 | none steer / straight | +0.06 / −0.10 | +0.48 / +0.32 | +1.49 / +0.67 |
| b1 | crouch steer / straight | −1.09 / −0.69 | −0.20 / +0.20 | +0.03 / +0.45 |
| b1 | snap straight | −0.74 (8) | −0.31 (2) | −0.09 (1) |
| b1, Kt (reported) | compress steer / straight | −0.33 / −0.11 | −0.07 / +0.01 | +0.27 / +0.09 |
| b2 | compress steer | +0.03 (13) | −0.13 (7) | −1.81 (1) |
| rb1 | compress rev / revR (KA1) | +0.16 / +0.13 | +1.00 / +0.26 | +0.96 / +0.49 |
| rb1 | crouch rev | −1.19 | −0.87 | −4.42 (3) |
| rb2 | compress rev / revR (KA0) | – | −1.17 / −0.14 | −1.17 / −0.84 |
| hw | his way, straight / left / right | +0.10 / +0.08 / −0.09 | +0.30 / +0.20 / +0.16 | +0.47 / +0.83 / +0.62 |

- V1 (every median ≥ 0) is **missed on every bench**: b1, b2, rb1, rb2 and hw, for KA0 and KA1. hw misses by
  −0.05 and −0.09 m/s at tS 3 only.
- The gain by tS 5 sits on a third or fewer of the rides (n 4–12), the ones still standing.

### 3.3 The face (b1) [M]

The share of the local wave height, paired on the same ride and stand sea time (KA0 − A0, all drives; Kt beside it):

| tS | pairs | K p50 | T p50 | paired p50 | up | Kt paired |
|---|---|---|---|---|---|---|
| 1 | 210 | 0.58 | 0.38 | +0.15 | 210/210 | +0.07 |
| 2 | 146 | 0.13 | 0.02 | +0.12 | 132/146 | +0.05 |
| 3 | 86 | 0.03 | 0.07 | −0.02 | 36/86 | −0.01 |
| 4 | 69 | 0.05 | 0.11 | −0.04 | 25/69 | −0.03 |
| 5 | 54 | 0.07 | 0.11 | −0.06 | 19/54 | −0.06 |

The tap's own control holds: T against A0 pairs at +0.00 on every cell.

### 3.4 Stability [M]

Falls by time after the stand, all matched rides (balance falls in brackets), and S1's Compress turns:

| bench | T: < 1.0 / 1.0–2.0 / ≥ 2.0 | K (KA0): < 1.0 / 1.0–2.0 / ≥ 2.0 | S1 Compress balance falls, T → K | S2 lost / gained | CLAUDE.md, rides (each once) |
|---|---|---|---|---|---|
| b1 | 6 / 36 (6) / 80 (77) | 18 / 57 (38) / 60 (56) | 18 → 11: (a) met, (b) not (≤ 9) | 51 / 38 | 82 (lasted→falls 51, sooner 24, reserve 40) |
| b1, Kt | 6 / 36 (6) / 80 (77) | 6 / 42 (12) / 73 (69) | 18 → 11 | 28 / 29 | 71 |
| b2 | 6 / 36 (6) / 130 (118) | 18 / 57 (38) / 117 (106) | 28 → 26: met | 25 / 5 | 82 |
| rb1 | 4 / 26 (6) / 79 (75) | 12 / 40 (27) / 47 (43) | 18 → 10 (rev scripts) | 23 / 33 | 53 |
| rb2 | 4 / 26 (6) / 114 (107) | 12 / 40 (27) / 90 (83) | 28 → 23 | 7 / 9 | 58 |
| hw (his way) | 5 / 12 (4) / 67 (60) | 15 / 10 (10) / 66 (61) | 52 → 57: **not met** | 11 / 4 | 24 (all his way) |

KA1 against A1: the same on b1 and b2. rb1: 17 → 12, lost 24, gained 31, 56 rides. rb2: 28 → 25, 56 rides. hw: 54 → 57,
lost 9, gained 4, 25 rides.

- **Falls before tS 1.0 listed apart** (C-K2): every one is on the slow waves (s1 w8, s1 w13, s2 w9 and their kin on the
  other benches), labelled 'wave'. On a handed arm the twin stays on T, so the label asks whether T's wave left.
- **From tS ≥ 2, K falls less**: balance falls at tS ≥ 2 are 56 against 77 on b1, 43 against 75 on rb1 and 83 against
  107 on rb2. Fewer are left standing to fall, because K takes 32 more balance falls in tS 1–2 on b1.
- **The fall side** (b1, Compress single steers, balance): T 17 in and 1 out (16 after the release); K 6 in and 5 out (7
  after the release, 4 before). K's falls are less often into the turn.
- **The rides lost on K** gather on whole waves: s3 w6, w7 and w9 (every stance falls at 1.3–2.0 s) and s2 w15–16 (late
  falls). The rides gained gather on s1 w5, w6, w9, s2 w10, w12 and s3 w3, w10, w13. K changes which waves can be ridden, more than how a
  turn is ridden.
- **Agility and stability together:** on the reversal benches K turns back sooner and keeps more rides to the turn back
  (rb1). On the single steers it turns no further, and it loses as many rides as it gains. No trade buys both.

## 4. The quick stability report [M]

- **Run:** 19:22–19:33 UTC, alone, with its 4 processes. It used the round's build (`src` = `d8013089`, the project's
  default build `&cueLater=on&plantFloor=6&legTwist=braced`) against `baseline-quick.json`
  ([`runs/report-quick.md`](runs/report-quick.md)).
- **Result:** tw-catch 11 / 11 balance falls and tw-ride 13 / 13; wave, whitewater and lasted are equal. **Regressions 0,
  improvements 0.** Its `rides.jsonl` is byte-identical to 3.9l's quick run on the same `src`.
- **The full report** was not rerun: there is no `src` change, and 3.9l's full run on this `src` had 0 regressions.
- **The arms here are probe-only.** `kFrom` is not an address switch, so the report cannot ride K from today's catch.
  The regressions of K against T on the benches are §3.4's.

## 5. Against the predictions [M]

| prediction | result |
|---|---|
| coordinator: C-T1, C-T2, C-K1 pass | **yes** |
| coordinator: C-K2 even odds; H and vW pass, reserve and M may fail | **fails**; H and M pass, **vW fails** (−1.33), the reserve fails, ff and the early falls fail |
| coordinator: G1 on b1 for A0, K faster (≥ +3°, two thirds up) | **no**: −3.60° (8 of 19 up) |
| coordinator: the face higher on K at tS 2–4 | **at tS 2 only** (+0.12); lower at 3 and 4 |
| coordinator: speed, no prediction | V1 missed on every bench; +0.2 to +0.7 m/s by tS 4–5 on Compress and none |
| coordinator: more Compress balance falls on K in the first second, fewer or equal after | Compress balance falls before tS 1.0: 0 and 0. The early falls are 'wave'-labelled on the slow waves (Compress: 4 against 2). After: fewer (b1 11 against 18) |
| B1 C-T1 and C-T2 pass (0.9) | yes |
| B2 C-K1 passes (0.85) | yes |
| B3 C-K2 passes (0.45) | no; first failures vW and the reserve, not M |
| B4 C-K3 passes (0.8) | yes, 0 separations |
| B5 G1 on b1 ≥ +3° (0.5) | no (−3.60°) |
| B6 G1 Compress ≥ 0 on b1 and b2 for KA0 and KA1 (0.7) | no (−3.60°, −0.28°) |
| B7 face higher on K at tS 2, 3, 4 (0.6) | no (tS 2 only) |
| B8 V1 vW ≥ 0 at tS 3–5 on every bench (0.3) | no |
| B9 b1 tS 3 vW lower on K, gap closes by tS 5 (0.5) | yes for crouch, snap and none straight; Compress is level at tS 3 (−0.02 / +0.10) and ahead by tS 5 |
| B10 S1 (a) fails on b1 for KA0 (0.55) | no: met (11 against 18) |
| B11 G3 Compress ≥ 0.1 s sooner on rb1 for KA1 (0.35) | yes, at the line (−0.10 s, n 17) |
| B12 rides lost on K outnumber the gained on b1 (0.6) | yes (51 against 38) |

## 6. What this start cannot tell (the design's §5)

- Nothing about the catch on K. Native K stands on 3 of 42 waves at 12–15 km/h and falls before the stick (C-K1, C-K6);
  K's own pop-up loses the wave (Kp, 3.2 m/s).
- The first second on K carries the hand-over's step (C-K2 failed): the nose comes up 14.9° and the stick meets a board
  1.3 m/s slower than one handed at the stand. A blended `flowY` over the landing, or (B), would be the next start if the
  first second on K matters.
- On handed arms the 'wave' cause tests T's wave. Nothing here covers a bigger board, a changed body or seeds 4–5.

## 7. Files

- `k-probe.ts`, `turn-ride.ts`, `jobs.txt`, `tools/label.sh`, `tools/kcheck.py` (the checks and the paired face) and
  `tools/ksum.py` (falls by time, CLAUDE.md's rule with each ride once). Added after the registration and reading only:
  `ksum.py`, and in `kcheck.py` Ks's expected non-stands are no longer listed one by one.
- `runs/`: the reader outputs (local paths written as `<scratch>`).
