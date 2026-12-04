# 3.9c: the deck dry, and the deck dry with the support on the hull, measured in the game

*The builder (Claude Opus 5.5), surfer track, 2026-12-03/04 (times UTC). Branch `claude/deck-pair` from `claude/speed-read`
`63d3d1e1`; the brief `0ccdb2d2`; the registration `88f57991` (pushed 23:58:16, before any game process), the readers
`510b6caf` (pushed 00:01, before any row was read). A measurement: no game code changed (`git diff 472bfeeb -- src scripts`
empty). Bundles built from `0ccdb2d2` at 23:54:50 (3.9a's `speed-probe.ts` unchanged; the report's two bundles).*

Every claim is marked [M] measured or [I] inferred. km/h = m/s × 3.6. tS = seconds since the stand. REL = the release
(b1 tS 2.0, b2 tS 3.0).

**Arms** (his address with the braced legs, `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`):
**A0** today; **D** `&deckHollow=dry` (3.8j's dry legs); **DH** `&deckHollow=dry&buoyFrame=hull` (D plus 3.3d's support on
the hull's normal).

## 0. The answers

1. **The forces.**
   - **Friction on the bottom only: D and DH land in the band** [M]. friction ÷ ITTC on the bottom's wetted area, straight
     rides after tS 2: A0 1.41 / 1.55 (b1 / m8), **D 1.08 / 1.12, DH 1.09 / 1.11** (band 1.00–1.15). After the Compress
     turn on b1: A0 1.51, D 1.11, DH 1.10. After his-way turns on Medium: A0 1.86, D and DH 1.18 (just over). So the
     advisor's diagnosis holds in the game: the excess was the deck counted wet. About a quarter of the deck under the
     line stays wet with D (the hollow shut or sealing), which is where the last few percent come from [M for the share,
     I for the link].
   - **Pressure plus buoyancy: no arm reaches 0.95–1.05 of load × tan(attack)** [M]. Straight after tS 2: A0 0.82 / 0.72,
     D 0.83 / 0.76, **DH 0.88 / 0.76**. After the b1 turn: 0.77, 0.79, **0.87**. DH lifts it by 0.04–0.09 on Big and not at
     all on Medium.
     - Why DH falls short [M]: of the missing B × tan(attack) (10–41 N), DH realises only 30–51 % (Db +5.6 to +11.5 N),
       because its `(1 − deck)` gate and the planing share keep much of the support vertical while part of the deck is
       still wet. And the pressure itself is short on the wave: Dp is 0.68–0.92 of L × tan(attack) in every arm, where in
       the advisor's flat-water lab it was 1.00 [I: the wave's own flow under the board, not traced].
   - Through the turn (tS 1–2) both ratios are far off in every arm (P 0.45–0.65), a phase the lab does not model [M].
2. **The ride** (rule 9 against A0, braced):

   | | line 1 (b1 Compress falls ≤ 9) | line 2 (H by tS 2.5 ≥ 0) | line 3 (no lasting ride lost) | line 4 (no group worse) |
   | --- | --- | --- | --- | --- |
   | **D**, b1 | ✓ 8 of 36 | ✓ +0.09° | ✗ 2 lost (`s3:w13:crouch:left|right`) | bench ✗ (Crouch 6 → 8); full report ✓ (3.8j's, control equal) |
   | **DH**, b1 | ✓ 3 of 30 stood | ✗ −2.42° (7 up, 16 down) | ✗ 4 lost | bench ✓; full report ✓ by count (but 39 rides not caught, 7 lasting lost; §6) |
   | D, b2 | ✗ 19 (A0 20) | ✓ +0.44° | ✗ 1 lost | ✗ (Crouch 18 → 19) |
   | DH, b2 | ✗ 13 of 30 (A0 20) | ✗ −1.02° (by tS 3.0 −6.97°) | ✗ 1 lost | ✓ |

   Neither arm meets lines 1–3 on b1, so no held-out run was made [M].
   - **DH changes the take-off** [M]. Its support turns while he paddles and pops, so the board is about 0.24 m/s slower in
     the pop (12 of 15 Big rides; 0.46 m/s on Medium), he stands 0.02–0.27 s later on most waves, and **the cue never comes
     on 3 of 18 Big waves and 4 of 13 Medium waves** (he does not catch them). D is today's to the frame until the pop's
     landing, and stands on the same frame on every ride.
   - **DH turns less and falls less** [M]. Its board rolls less: the greatest rail in the 1 s turn is 2.1° lower in Compress
     and 3.0° lower standing tall (b1), 6–13° lower in the 2 s turn (b2); after the release 2–7° lower (b1) and 14–32°
     lower (b2). The turn by tS 3.0 is 5.0° smaller in Compress on b1, 7.0° on b2, 11.6° and 24.4° standing tall. With
     that, its balance falls drop (b1 tall 13 → 6, Compress 9 → 3, Crouch 6 → 4) [M]. [I] This is "stable by turning less",
     the trade 3.7b found; it is not the turn he asked for.
   - **Rule 5 under ruling 4** (balance falls 0.25 s or more sooner, board at 3.5 m/s or more): D breaks it twice on b1's
     Compress turns (the 1 s turn's release roll-overs at 10.9–11.1 m/s) and twice on b2's (6.4–7.0 m/s); none on Medium.
     DH none anywhere (one below 3.5 m/s, physics) [M]. The same counts at 4 m/s.
   - **The speed** (through the water, b1 Compress turns, paired with A0): D +0.24 m/s at tS 3, +0.32 at 4, +0.53 at 5; DH
     −0.28 at tS 1 (the later take-off), +0.39 at 3, +0.50 at 4, +0.94 at 5. The loss from tS 2 to 4: A0 3.05 m/s
     (11.0 km/h), D 2.24 (8.1 km/h), DH 2.34 (8.4 km/h) [M]. DH is **not** slower than D after a turn, against the advisor's
     lab and my prediction 4; [I] it turns less, so it bleeds less in the turn, and its rides start at a different moment.
   - **The roll after the release** [M]: on b1 D sends the two `s3:w13` tuck rides over (rail 56–61° against A0's 36–38°),
     as 3.8j found; DH keeps all five of 3.8j's named rides on this bench up but one (rail 20–29°). DH has 3 rides over at
     the release on b1 (2 tall, 1 Compress) against D's 5 (3 tall, 2 tuck) and A0's 4 (tall).
   - **The reversal bench, Compress** [M]: D fails R1 and R3 on both (−0.33° and −3.75° the new way at +1.0 s; 2 and 1
     rides lost). **DH meets R1–R3 on both**: +3.01° (b1) and +6.09° (b2), falls 9 → 3 and 19 → 15, none lost, on the
     30 rides it stood.
3. **DH in place of D, or neither?** By the registered reading (§5 of the registration): **neither**.
   - DH is not physically consistent in the game: its friction is right but its pressure plus buoyancy stays at 0.76–0.88,
     not 0.95–1.05 [M].
   - It does not ride no worse than D: it loses 4 lasting rides on b1 against D's 2 [M] (two of them wave falls on rides
     whose take-off it moved).
   - It changes the take-off, which neither the advisor's lab nor the brief expected, and it turns less [M].
   - D is a clean physics correction to the friction (in band) that leaves the pressure where it was, as before (rule 9
     lines 1, 2 and 4 met, line 3 missed by the two tuck rides, the same as 3.8j) [M].
   - Whether D becomes normal is his call (decision 3). DH is not ready to be offered in its place [I].

## 1. What was run [M]

One queue (`tools/queue.py`, `jobs.txt`; at most 3 of mine; the machine at 8 at most, 3.9b running 5):
- b1: 23:58–00:21 UTC. m8: 00:21–00:36. The reversal bench: 00:35–01:24. b2: 00:51–01:24.
- D's report controls: `big:s1` alone 01:09–01:23; the quick report 01:10–01:50.
- DH's full report (`--jobs 2`): 01:24–02:21.
- Held-out seeds 4–5: **not run.** Neither arm met lines 1–3 on b1, so the gate files say `skip` (written 00:22).
Readers: `tools/` (`forces.py`, `speeds.py`, `roll.py`, `rule5.py`, `bench.py`, `rdesign.py`, `prestand.py`, `paddle.py`,
`buoyshare.py`, `vs_b2.py`, `samerep.py`, `same.py`), all called from `tools/read_all.sh`; outputs in `out/`.
`paddle.py`, `buoyshare.py` and `vs_b2.py` were written after the first rows were read (descriptive).

## 2. Controls (all hold) [M]

| control | result |
| --- | --- |
| C1 A0 = its references (seed 1) | b1: 3.8u's A0 52,503 rows equal, 0 differ (6,818 `hisway` rows have no reference); 3.9a's N 39,216 of 39,216 with the `s` rows. m8: 3.9a's N 19,494 of 19,494 with the `s` rows. b2: 3.8u's A0 50,398 of 50,398. Reversal: 3.8o's braced 15,559 (b1) and 13,908 (b2) of as many |
| C2 D = its references | b1: 3.8u's A0d, every seed, 179,559 equal, 0 differ. m8: 3.8u's A0d 44,024 of 44,024. b2 seed 1: 51,775 of 51,775. Reversal: 3.8o's dry 15,903 and 14,653 of as many |
| C2, D's full report | (a) D's report job `big:s1` = 3.8j's `full-dry/big_s1.jsonl`: 12,899 of 12,899 rows (f, tw, stand, summary, in order); (b) D's quick report = full-dry's 26 test-wave rides on every field. So 3.8j's full report stands for D |
| C3 before the stand | D: the stand on the same frame on all 210 b1 and 175 m8 rides; D differs from the pop's landing on (the hollow opens under an upright rider). DH: differs from the paddle on every ride; stand times differ on 85 of 210 (b1) and 65 of 175 (m8); §3.4 |
| C4 no game code | `git diff 472bfeeb -- src scripts` empty |
| C5 the budget closes | \|R\|/Mg median 0.0006–0.0008, q90 0.0010–0.0015 in every arm and window; per-ride residual median 0.000 m/s, except A0's m8 his-way turns after the release (0.130, 3.9a's bore frames) |

## 3. Q1: the forces (`out/forces.out`, `out/buoyshare.out`)

Per ride the window's mean, then the median over rides [q25–q75]. F = friction ÷ ITTC 1957 on the bottom's wetted area.
P = (hull pressure + buoyancy) along the track ÷ ((L + B) × tan atk). Deck wet = the share of the deck under the surface
line that the water wets (`b` row dW/dA).

| group, window | arm | rides | vW m/s | **F** (band 1.00–1.15) | **P** (band 0.95–1.05) | deck wet | Db N |
| --- | --- | --- | --- | --- | --- | --- | --- |
| b1 straight, tS 2–5 | A0 | 26 | 8.81 | 1.41 [1.34–1.49] | 0.82 [0.78–0.84] | 1.00 | −0.6 |
| | D | 26 | 9.03 | **1.08** [1.05–1.08] | 0.83 [0.79–0.85] | 0.25 | −0.6 |
| | DH | 28 | 8.39 | **1.09** [1.05–1.17] | 0.88 [0.83–0.92] | 0.26 | +5.6 |
| m8 straight, tS 2–5 | A0 | 18 | 4.97 | 1.55 [1.51–2.15] | 0.72 [0.71–0.74] | 1.00 | −1.8 |
| | D | 19 | 5.56 | **1.12** [1.11–1.18] | 0.76 [0.75–0.78] | 0.26 | −1.0 |
| | DH | 15 | 4.88 | **1.11** [1.08–1.13] | 0.76 [0.72–0.80] | 0.48 | +11.3 |
| b1 Compress turns, tS 2–5 | A0 | 24 | 7.93 | 1.51 | 0.77 | 1.00 | −0.8 |
| | D | 25 | 8.18 | **1.11** | 0.79 | 0.26 | −0.6 |
| | DH | 26 | 8.25 | **1.10** | 0.87 | 0.32 | +6.2 |
| m8 his-way turns, tS 2–5 | A0 | 18 | 5.58 | 1.86 | 0.66 | 1.00 | −1.5 |
| | D | 18 | 5.95 | 1.18 | 0.77 | 0.30 | −1.1 |
| | DH | 16 | 5.35 | 1.18 | 0.65 [0.39–0.79] | 0.49 | +10.5 |
| b1 Compress turns, tS 1–2 | A0 / D / DH | 36 / 32 / 27 | 8.7–9.3 | 1.39 / 1.14 / 1.16 | 0.48 / 0.49 / 0.56 | 1.00 / 0.57 / 0.54 | |

- [M] A0 reproduces 3.9a's numbers (1.41 and 0.82 on b1 straight; 1.51 and 0.77 after the turn).
- [M] **Friction:** D and DH bring it into the band wherever the board planes after tS 2 (1.08–1.12), just over on Medium's
  his-way turns (1.18). Through the turn on Medium (tS 1–2) the ratio scatters (1.5–2.0, wide quartiles): the bore water.
- [M] **The support's share** (`buoyshare.py`, tS 2–5): the slab carries B = 78–120 N, 0.10–0.20 of the load. On A0 and D
  its drag is about zero (it points up); with DH it makes +5.6 to +11.5 N, **0.30–0.51 of B × tan(atk)**. So DH turns only
  a third to a half of the support onto the hull: where the deck is still wet the `(1 − deck)` gate keeps it vertical [M
  for the share, I for the cause].
- [M] **The pressure is short too**: Dp ÷ (L × tan atk) is 0.69–0.92 in every arm on the wave (b1 straight A0 71.4 against
  72.9 N, b1 turns 74.8 against 105.8 N, m8 straight 132.7 against 155.7 N); the advisor's flat lab had them equal. [I] On
  the wave the board's attack is taken against the local flow at each patch, and the face's orbital flow turns it; not
  traced to a line. So even a full hull-normal support would leave P under 0.95 on the wave.
- The hull's total ÷ load at 5.5–6.5 m/s stays inside D'Ambrosio's 0.18–0.21 band in every arm after the turn (0.19–0.21)
  [M]; through the turn it is lower (0.14–0.20, few rides).

## 4. Q2: the ride

### 4.1 b1, the 1 s turn (`out/bench-b1.out`, `bench-b1-DH-vs-D.out`, `lost-b1-*.out`, `roll-b1.out`, `rule5-b1.out`) [M]

Balance falls of the steered rides (inside / after REL), lasting of stood:

| arm | tall | Compress | Crouch | straight: balance, lasting |
| --- | --- | --- | --- | --- |
| A0 | 0/13; 9 of 36 | 0/9; 15 of 36 | 0/6; 18 of 36 | 3; 32 of 54 |
| D | 0/10; 13 of 36 | 0/8; 16 of 36 | 0/8; 16 of 36 | 4; 44 of 72 (with `hisway`) |
| DH | 0/6; 16 of 30 | 0/3; 21 of 30 | 0/4; 20 of 30 | 1; 47 of 60 |

The turn, paired with A0 (median; n; up/down):

| | H by tS 2.0 | 2.5 | 3.0 | the run-on | peak rail in the steer | rail at +1.0 s |
| --- | --- | --- | --- | --- | --- | --- |
| D, Compress | −0.02° | +0.09° (23; 12/11) | +0.17° | +0.26° | +0.63° | +0.99° |
| D, tall | +0.11° | −0.28° | −0.64° | −0.31° | +0.05° | −0.08° |
| D, Crouch | +0.04° | +0.32° | +0.08° | +0.58° | +0.70° | +0.98° |
| DH, Compress | −0.84° | **−2.42° (23; 7/16)** | −4.98° | −1.65° | −2.13° | −2.06° |
| DH, tall | −1.24° | −8.85° | −11.55° | −6.61° | −2.97° | −5.46° |
| DH, Crouch | −0.52° | −2.63° | −2.86° | −2.52° | −1.75° | −1.37° |

- **D's lost rides** (2): `big:s3:w13:crouch:left` and `:right`, balance at 2.77 and 2.72 s; the board rolls on to 56° and
  61° after the release where A0's stops at 36–38° and comes back. These are 3.8j's two, identical (C2) [M].
- **DH's lost rides** (4):
  - `big:s2:w10:crouch:right` (balance 2.70 s; an edge ride, A0's lowest reserve 0.06 too);
  - `big:s3:w6:compress:straight` (balance 3.33 s): DH stood later and the board is 1.5–4 m/s slower from tS 1.5 (4.6
    against 6.1 m/s; 5.6 against 9.4 at tS 3) [M]; [I] the moved take-off, not the ride;
  - `big:s3:w7:none:left` and `:right` (wave falls 3.35 and 4.63 s): stood later, 3 m/s slower at tS 1.5 [M].
- **DH gains 22 lasting rides** against A0, D 6 [M].
- **Rule 5** (Compress turns): D 2 sooner balance falls at ≥ 3.5 m/s (`s3:w13:compress:right` 4.57 → 2.88 s at 11.1 m/s;
  `s2:w10:compress:left` 3.77 → 2.62 s at 10.9 m/s), the same at ≥ 4 m/s; DH none, 7 later [M].

### 4.2 b2, the 2 s turn (`out/bench-b2.out`, `roll-b2.out`, `rule5-b2.out`, `vs-b2.out`) [M]

A0 and D are 3.8u's rows on seeds 2–3 (C1, C2 on seed 1).

| arm | tall | Compress | Crouch | straight: balance, lasting |
| --- | --- | --- | --- | --- |
| A0 | 9/11; 2 of 36 | 9/11; 2 of 36 | 8/10; 4 of 36 | 6; 28 of 54 |
| D | 10/10; 2 | 9/10; 5 | 10/9; 5 | 3; 32 of 54 |
| DH | 8/11; 3 of 30 | 4/9; 11 of 30 | 6/6; 12 of 30 | 4; 32 of 45 |

- The turn: D Compress H by tS 2.5 +0.44°, by 3.0 −0.36°; DH −1.02° and −6.97°, the run-on −7.43°, the peak rail −6.3°
  (36.9 → 29.4° median) [M].
- Lost: D `big:s3:w6:crouch:right` (3.8j's); DH `big:s3:w6:compress:straight` (the moved take-off, as on b1) [M].
- Rule 5: D 2 sooner at ≥ 3.5 m/s (`s3:w9:compress:left` 5.23 → 4.72 s at 7.0 m/s; `s3:w7:compress:right` 4.98 → 4.27 s
  at 6.4 m/s); DH none at ≥ 3.5 (one at 2.5 m/s, physics), 16 later [M].
- Speed through the water, Compress turns, paired with A0 (`o.vS`): D +0.21 m/s at tS 3, +0.82 at 4; DH +0.40 and +2.08
  (11 pairs) [M].

### 4.3 m8, his way on Medium (`out/rule5-m8.out`, `bench-m8.out`) [M]

- Steered his-way rides stood: A0 26, D 26, **DH 18** (DH misses 4 of 13 waves). Balance falls 12, 14, 6; lasting to 8 s
  none in any arm.
- **Rule 5 under ruling 4: met by D and DH** (0 sooner balance falls at ≥ 3.5 m/s or at ≥ 4 m/s, 0 below; 6 later each).
  D's two extra balance falls (`med:s2:w6:hisway:left|right`) are A0's whitewater falls at 4.08 and 4.27 s that with D
  come by balance later, at 5.50 and 4.95 s.
- The turn by tS 2.5, paired: D −0.69°, DH −0.72°; by tS 3.0 −3.98° and −3.32°; DH's peak rail −2.9°.

### 4.4 The speed (`out/speeds.out`) [M]

Through the water, km/h (median over rides up), and paired arm − A0 (m/s):

| group | arm | tS 1 | tS 2 | tS 3 | tS 4 | tS 5 | loss tS 2→4 (m/s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| b1 Compress turns | A0 | 27.2 | 36.8 | 30.6 | 26.8 | 19.4 | 3.05 |
| | D | 27.3; +0.06 | 37.0; +0.15 | 32.5; +0.24 | 28.9; +0.32 | 22.6; +0.53 | 2.24 (paired −0.25) |
| | DH | 27.5; −0.28 | 36.3; +0.06 | 32.4; +0.39 | 27.7; +0.50 | 22.2; +0.94 | 2.34 (paired −0.40) |
| b1 straight | A0 | 28.2 | 36.7 | 32.7 | 28.4 | 19.4 | 3.35 |
| | D | +0.06 | +0.08 | +0.21 | +0.35 | +0.48 | paired −0.23 |
| | DH | −0.32 | +0.02 | +0.45 | +0.61 | +0.63 | paired −0.35 |
| m8 his-way turns | A0 | 23.1 | 24.7 | 22.2 | 16.9 | 7.5 | 1.72 |
| | D | +0.15 | +0.33 | +0.52 | +0.68 | +1.16 | paired −0.33 |
| | DH | −0.34 | +0.38 | +0.28 | +0.52 | (2 rides) | paired +0.02 (4 pairs) |

- Over the ground (the HUD) the differences are the same within 0.1 m/s; A0's HUD on b1 Compress turns reads 35.8, 36.7,
  30.2, 27.2, 19.4 km/h at tS 1–5 [M].
- [I] D's gain is the dry deck's friction (about 10 N less after the turn, §3): +0.2–0.5 m/s (1–2 km/h) by tS 3–5, as
  3.9a's 0.3–0.5 m/s estimate. DH's later gain comes with a smaller turn and a different take-off, so it cannot be read
  as the support's own effect.

### 4.5 The reversal bench, Compress (`out/rev-*.out`) [M]

| bench | pair | balance falls in the hold | lasting (lost, gained) | new-way H at +1.0 s (n; up/down) | R1 R2 R3 |
| --- | --- | --- | --- | --- | --- |
| b1 | D − A0 | 9 → 9 | 15 → 15 (2, 2) | −0.33° (19) | ✗ ✓ ✗ |
| b1 | **DH − A0** | 9 → 3 (30 stood) | 15 → 21 (0, 6) | **+3.01°** (20; 16/4) | ✓ ✓ ✓ |
| b1 | DH − D | 9 → 3 | (1, 7) | +3.09° (19) | ✓ ✓ ✗ |
| b2 | D − A0 | 19 → 19 | 3 → 3 (1, 1) | −3.75° (11) | ✗ ✓ ✗ |
| b2 | **DH − A0** | 19 → 15 (30 stood) | 3 → 9 (0, 6) | **+6.09°** (11) | ✓ ✓ ✓ |
| b2 | DH − D | 19 → 15 | (1, 7) | +10.36° (13) | ✓ ✓ ✗ |

[I] DH reverses better because its first turn is shallower (less rail to undo); the old-way gain is +2.7° and +8.5° less.

### 4.6 The roll after the release (`out/roll-*.out`) [M]

| bench | arm | over at the release (tall / Compress / Crouch) | greatest rail after REL, Compress (median) |
| --- | --- | --- | --- |
| b1 | A0 | 4 / 0 / 0 | 23.3° |
| | D | 3 / 0 / 2 | 24.5° (paired +0.58°) |
| | DH | 2 / 1 / 0 | 20.3° (paired −2.05°) |
| b2 | A0 | 6 / 3 / 2 | 43.5° |
| | D | 5 / 0 / 1 | 42.8° |
| | DH | 1 / 0 / 1 | 30.5° (paired −16.0°) |

3.8j's named rides on b1: `s3:w13:crouch:left|right` A0 lasts (36–38°), **D over (56–61°)**, DH lasts (20°);
`s3:w13:compress:right` A0 4.57 s, D 2.88 s (44°), DH lasts (22°); `s2:w10:compress:left` A0 3.77, D 2.62, DH lasts;
`s2:w10:crouch:left` A0 3.70, D 2.62, DH 2.68 s.

## 5. Q3: DH in place of D (the registered reading)

| condition | result |
| --- | --- |
| physically consistent: F and P in band on both straight groups | F ✓ (1.09, 1.11); **P ✗ (0.88, 0.76)** |
| Compress balance falls ≤ D's (b1, b2) | ✓ 3 ≤ 8, 13 ≤ 19 |
| lasting rides lost against A0 ≤ D's | **✗ b1 4 > 2**; b2 1 = 1 |
| m8 rule-5 sooner falls at ≥ 3.5 m/s ≤ D's | ✓ 0 = 0 |
| reversal balance falls ≤ D's | ✓ 3 ≤ 9, 15 ≤ 19 |

**Neither** [M by the rule]. DH is not a candidate in place of D. [I] What DH does in the game is mostly not what the
advisor's lab measured: it is a stiffer roll (smaller turns, fewer falls) and a slower take-off, and it moves only half
the support it was meant to.

## 6. The full stability reports

- **D:** 3.8j's `full-dry` (control C2 equal): balance falls big 49 / 52, med 16 / 16, tw-catch 10 / 11, tw-ride 13 / 13 —
  line 4 met; 22 regression lines, explained in 3.8j's README §5 (11 the faster board reaching its fall sooner, 7 the dry
  deck's roll at the 1 s release, 4 reserve lines) [M].
- **DH** (`--mode full --jobs 2`, 01:24–02:21 UTC, 57.0 min, the report's "Exit 1"; `out/full-DH-against-baseline.out`,
  `out/full-lost.out`) [M]:

  | group | rides with a stand (DH / baseline) | balance falls (DH / baseline) | wave | whitewater | lasted 5 s |
  | --- | --- | --- | --- | --- | --- |
  | tw-catch | 13 / 13 | 9 / 11 | 0 / 0 | 0 / 0 | 4 / 2 |
  | tw-ride | 13 / 13 | 12 / 13 | 0 / 0 | 0 / 0 | 1 / 0 |
  | med | **27 / 39** | 7 / 16 | 11 / 14 | 6 / 3 | 3 / 6 |
  | big | **135 / 162** | 34 / 52 | 31 / 54 | 0 / 3 | 70 / 53 |

  - **Line 4 is met** by the count: no group has more balance falls. But 39 rides have no stand at all (big `s1:w8`,
    `s1:w13`, `s3:w10`; med `s1:w8`, `s2:w5`, `s3:w6`, `s3:w9`): their falls are not counted, so the count flatters DH.
  - **Line 3 against the baseline: 7 lasting rides lost** (`big:s2:w10:crouch:right` balance 2.70 s;
    `big:s3:w7:none:left|right` wave 3.35 and 4.63 s; `med:s1:w10:hisway` whitewater 2.42; `med:s2:w6:hisway` wave 2.35;
    `med:s3:w6:hisway` no stand; `med:s3:w12:hisway` whitewater 2.43), 24 gained. D (3.8j's): 2 lost, 9 gained.
  - **The 24 regression lines, by kind:**
    1. **Snap falls sooner, 6 lines** (`big:s1:w6:snap:left`, `s1:w9:snap:right`, `s3:w6:snap:left`, `s3:w9:snap:right`,
       `s3:w13:snap:left`, `tw-catch:snap:left`; 0.4–1.4 s sooner). [I] Snap's quick roll against the stiffer roll DH
       gives the board; not traced.
    2. **Lasting rides lost, 7 lines, with 3 reserve lines on the same rides** (above). Five are his way on Medium or tall
       on `big:s3:w7`, rides whose take-off DH moved (later stand, 3 m/s slower at tS 1.5 on `s3:w7`, §4.1); one is a Medium
       wave DH does not catch; one (`big:s2:w10:crouch:right`) is an edge ride.
    3. **Falls sooner, 3 lines**: `big:s2:w10:crouch:left` 2.68 against 3.70 s (3.8j's named ride; D 2.62),
       `tw-catch:compress:right` 3.92 against 4.28 (D's too), `tw-ride:crouch:left` 3.23 against 3.57.
    4. **The lowest reserve 0.10 lower, 5 lines**: `big:s2:w16:crouch:right` (a wave fall in both, later with DH),
       `big:s3:w7:compress:left` (lasts in both), and the three `tw-ride` straight rides (fall in both).
  - 83 improvement lines stand against them (most: big rides that now last or fall later, the smaller turns).
  - [I] DH's report is a different take-off with a stiffer, smaller turn; its fewer balance falls come with 39 rides not
    caught and 7 lasting rides lost.

## 7. Predictions against results

| prediction (p) | result |
| --- | --- |
| 1. A0 F 1.4–1.6, P 0.70–0.85 (0.8) | ✓ 1.41/1.55, 0.82/0.72 |
| D F 1.05–1.30, not all in band (0.6) | ✓ 1.08–1.18; in band on straights, 1.18 on Medium turns |
| D P within ±0.05 of A0 (0.7) | ✓ +0.01/+0.04 straight (+0.11 on Medium turns ✗) |
| DH F within ±0.05 of D (0.8) | ✓ |
| DH P up 0.08–0.20, in band on both straights (0.35) | ✗ +0.05 and 0.00; not in band |
| 2. D = 3.8u's A0d, lines 1, 2 met, line 3 missed by the two tuck rides (0.8) | ✓ exactly |
| DH line 1 met (0.6), line 3 missed (0.65) | ✓ ✓ |
| 3. DH sends at least as many over as D (0.55) | ✗ fewer (3 against 5 on b1) |
| 4. D +0.1–0.5 m/s at tS 3 (0.65); DH within ±0.2 of A0 (0.5) and slower than D (0.7) | ✓ +0.24; ✗ +0.39; ✗ not slower |
| 5. D 1–3 sooner on m8 (0.5); DH ≥ D (0.5) | ✗ 0; ✓ 0 = 0 |
| 6. DH differs before the stand (0.6) | ✓ on every ride; 3 + 4 waves not caught |
| 7. DH a candidate in place of D (0.25) | ✗ neither |

## 8. For Vicente

- The skin friction was too high because the game counted the top of the board as wet. With the deck dry (the dry legs),
  the friction is now right, the same as a real board.
- That makes him a little faster after a turn: about 1 to 2 km/h more by 1 to 3 seconds after you let go.
- The dry legs turn the same as today, and fall a little less in Compress (8 instead of 9 of 36). But two fast tuck turns
  on one wave now roll over when you let go, the same as when you tried them. So they still miss your rule 9 by those two
  rides.
- The second change (the water's support along the board's bottom) did not work as the water-physics lab said. It only
  turns about half of that support, and it changes much more:
  - the board rolls less, so he turns less (about 2–5° less in Compress, much less standing tall);
  - he falls much less, but because he turns less;
  - he paddles a little slower and stands up a little later, and he misses some waves he caught before (3 of 18 big,
    4 of 13 medium).
- So my answer is: keep the dry legs as the candidate, not the second change. Whether the dry legs become normal is your
  choice.
- The pressure drag is still a bit low on the wave (about 0.8 of a real board's) with every version. That needs a new look.

## 9. The edits How the Surfer Moves needs (the page lives on `claude/ride-everything`)

1. **The dry legs paragraph** (line ~1006, "The water-physics advisor checked both drags…"): add 3.9c: with
   `?deckHollow=dry` the friction is 1.08–1.12 × ITTC on the bottom (today 1.41–1.55), inside the advisor's 1.00–1.15; the
   pressure plus buoyancy stays 0.76–0.83 of load × tan(attack) as today; rule 9 as 3.8j (lines 1, 2, 4 met, line 3 missed
   by `s3:w13:crouch:left|right`); its full report is 3.8j's (control equal).
2. **The 3.9a speed item** (line ~1084–1088, "The friction runs 1.4–1.9 times the textbook value…"): the advisor traced it
   to the deck counted wet (`hullForces.ts:472`, `(bottom + deck) × faceArea`; `deckWet` 1 unless the hollow is open,
   `BoardBody.ts:1522`); 3.9c confirms it in the game.
3. **The switch list** (line ~368, `?deckHollow=dry`): add the friction result; and a line for `?buoyFrame=hull` with
   `?deckHollow=dry`: tested in 3.9c, turns only 30–51 % of the slab's support, stiffens the roll (2–16° less rail), turns
   less, falls less, slows the paddle and misses 3 of 18 Big and 4 of 13 Medium waves; not offered.
4. **"What is open":** the pressure drag on the wave is 0.69–0.92 of L × tan(attack) in every arm (1.00 on flat water);
   not traced.
- No function or line the page names moved (`src/` unchanged).

## 10. What is his to decide

- **Decision 3: the dry legs (D) as normal, or not yet.** D's evidence is now: friction right, a little faster, the same
  turn, rule 9 lines 1, 2, 4 met and line 3 missed by the two tuck rides on one wave, rule 5 broken twice on each Big bench
  by the 1 s/2 s turn's release at 6–11 m/s, none on Medium.
- DH is not offered (neither, §5).

## 11. What is not done

- Held-out seeds 4–5: not run (no arm met lines 1–3 on b1, as registered).
- D's own full report: not run; 3.8j's stands for it after both controls.
- The pressure's shortfall on the wave (Dp < L tan atk) is not traced to a line.
- DH's take-off change is measured, not traced (the support's direction while paddling, I).
- `paddle.py`, `buoyshare.py`, `vs_b2.py` were written after the first rows were read (descriptive).

## 12. Where everything is

- **This folder:** `BRIEF.md`, `REGISTRATION.md`, `README.md`, `jobs.txt`, `tools/`, `out/`.
- **Scratch** (`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/39c/`):
  `runs/{b1,b2,m8}/{A0,D,DH}/`, `runs/m8/A0ref/` (3.9a's N linked and labelled), `runs/r/{b1,b2}/{A0,D,DH}/`, `read/`,
  `reads/`, `ctl-D-big/`, `quick-D/`, `full-DH/`, `bin/`, `rep/`, `queue.log`, `gate-*`.
- **Recompute:** `zsh tools/read_all.sh ctl-b1 b1 ctl-m8 m8 ctl-r r ctl-b2 b2 forces ctl-full full`, plus
  `python3 -I tools/buoyshare.py`, `tools/paddle.py`, `tools/vs_b2.py` (usage in each).

## 13. The coordinator's review

*Claude Opus 5.5, coordinator, surfer track, 2026-12-04, written from 02:23 UTC. Committed from a scratch worktree, because of the app's*
*worktree guard.*

**Verdict: neither arm passes, and DH is not offered.**
- **D, the deck dry** (the dry legs, `?deckHollow=dry`), is a clean fix of the friction. It brings the friction to 1.08–1.12 × ITTC, and
  leaves the pressure drag as it was.
- **DH, the deck dry with `buoyFrame=hull`,** misses the pressure band. It changes the take-off, and turns less.

### 13.1 What I checked

A short count from the saved labels: 3.9c's D and DH on b1 against 3.8u's braced A0 rows, which this round's control proved equal on
seed 1.
- **D:**
  - falls 10/8/8 against 13/9/6;
  - lasting rides lost: `big:s3:w13:crouch:left` and `:right`, which are 3.8j's two.
- **DH:**
  - 30 of 36 Compress turns stand;
  - falls 6/3/4;
  - 4 lasting rides lost on the 135 rides it shares with A0.
- **Both agree with the README.** I did not re-read the force ratios (F and P), the speeds or the full reports.

### 13.2 What I take from it

1. **The advisor's friction diagnosis holds in the game.** [M] Drying the deck brings friction into the textbook band.
   - D keeps about 0.5 m/s more after a turn (tS 5), and loses 0.8 m/s less over tS 2–4 (2.24 against 3.05 m/s).
   - On rule 9 it misses line 3 by the same two Crouch rides as 3.8j.
2. **The pressure drag is short on the wave in every arm:** 0.69–0.92 of L tan α. [M] This is untraced. It is the next model question,
   for the advisor.
3. **For his decision 3,** D, the dry legs as normal, is now physically the better hull for friction. Its rule 9 cost is the two Crouch
   roll-overs at the release. DH is not a candidate.
4. **Again the release:** D's two lost rides and two of its rule-5 falls are roll-overs at the release, at 10.9–11.1 m/s. That is the same
   exit failure as 3.9b's. [M]

— Claude (*coordinator, surfer track*), 2026-12-04
