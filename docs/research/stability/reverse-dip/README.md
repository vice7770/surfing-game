# 3.8r: the reverse turn through the body (a quick sink at the reversal)

*The builder (Claude Opus 5.5), surfer track, 2026-12-03. Branch `claude/reverse-dip` from `claude/board-first`
`e1d8c603`. Brief: `BRIEF.md` (`5eb6ce45`). Registration: `REGISTRATION.md`, pushed at 04:50 UTC (`75f2fd3b`, with the
switch), before any Canyon row. Every claim is marked **[M]** measured or **[I]** inferred.*

> **Status:** done, 06:56 UTC. Measured. On the braced legs (rule 9's normal) no arm meets the four lines in Compress on
> both turns: V1 (the sink) meets them on the 1 s turn and misses the 2 s turn's lines 3 and 4 by one ride each; V2 (the
> sink and the doubled pace) turns 16° further but loses W1's lasting rides. On the dry legs V2 meets all four on both
> turns. Rule 9 by identity on the standard benches (b1, b2, m8 row for row; the quick report 26 of 26 off and with each
> arm). Controls all met (§7). Nothing served; the switch is off by default and pinned off online.

## 0. The answer

1. **V1, the sink alone, meets all four lines in Compress on the 1 s turn, but not on the 2 s turn.** [M] b1 (36 Compress
   reversal rides, paired with braced): heading at +1.0 s +1.7° (20 pairs; 19 up, 1 down), the old-way gain 0.9° smaller,
   balance falls 9 → 8, lasting 15 → 16 (none lost, one gained). b2: heading +2.2° (11; 9 up), old-way gain 2.3° smaller,
   but balance falls 19 → 20 and one lasting ride lost (it falls 1.6 s after the reversal). Tall meets all four on both
   turns; Crouch, the tuck, has no rung below and is braced's row for row. The gain is small: the body and the rail cross
   0.02 s sooner (§3).
2. **V2, the sink with the doubled pace, turns the board far more, but loses lasting rides.** [M] Compress heading at
   +1.0 s +16.4° (b1, 19 of 19 up) and +16.5° (b2, 11 of 11 up); the bank and the rail cross 0.24–0.35 s sooner. But
   balance falls 9 → 10 on b1 and 19 → 19 on b2, and 3 lasting rides lost on b1 (2 gained), 1 on b2 (2 gained). It misses
   line 4 on both turns and line 3 on b1.
3. **The sink makes the doubled pace better, not worse.** [M] Against 3.8o's W1 (the pace alone, its rows; a read not
   registered): V2 − W1 at +1.0 s +1.8° (b1) and +4.7° (b2), balance falls 12 → 10 and 20 → 19, two lasting rides gained
   on each turn and none lost. V2's three lost b1 rides are exactly W1's three (§4).
4. **V3, unloading upward (a diagnostic), is the wrong lever.** [M] The let-go first pushes him up and loads the legs
   (+400 N at 0.1–0.25 s), then unloads them (−300 N at 0.25–0.5 s); the board turns 7.4° further the old way by +0.5 s,
   and Compress falls 9 → 16 with 10 lasting rides lost on b1. Unloading down is the lever, not up (§3, §5).
5. **The unloading is real but small** [M]: the half-rung sink lowers the legs 4 cm by 0.25 s and 7 cm by 0.5 s and takes
   85–117 N (about 10–14 %) off the leg's force in 0.1–0.25 s after the reversal, then loads 50–60 N more in 0.25–0.5 s.
   [I] That is a short, light unweighting; the lean asked's pace, not the body's weight, still sets when the body comes
   over (V1's crossings move 0.02 s).
6. **On the dry legs (`&deckHollow=dry`), V2 meets all four lines in Compress on both turns.** [M] b1: heading at +1.0 s
   +15.1° (19 of 19 up), balance falls 9 → 6, lasting 15 → 18, none lost; b2: +20.7° (14 of 14 up), 19 → 19, none lost.
   V1 dry meets all four on b2 and misses line 4 on b1 by one ride. The pace alone on the dry legs (amendment A1) misses
   line 2 on both turns and line 4 on b1; the sink is what makes the pass (V2 − W1 dry: +2.8° and +4.8° at +1.0 s, falls
   8 → 6 on b1, two lasting rides gained, none lost). [I] The braced legs are rule 9's normal, so this pass depends on his
   ruling on the dry legs (3.8j), which is his (§6, §13).

## 1. The design (REGISTRATION.md §2)

- **`?reverseDip=sink|sink-pace|up-pace`**, off by default, pinned off online, carried by `scripts/stability-ride.ts`.
  `AttachedRiderOptions.reverseDip`; the trigger and clocks `AttachedRider.reverseDipStick` (3.8p's trigger, its own
  state); the sink in `prepareLeg` (3.8n's and 3.8q's lines, fired by the reversal); the let-go in `compressAsked`; the
  read-out `reverseDipProbe`.
- **V1 `sink`:** at the reversal the legs' target sinks toward half the gap to the next rung (tall 0 → 0.15 m, Compress
  0.30 → 0.375 m; the tuck has none), holds 0.7 s or until the stick leaves the new side, returns over 0.6 s, never above
  the stance held. **V2 `sink-pace`:** V1 and the lean asked's pace × 2 for the reversal. **V3 `up-pace`** (a diagnostic,
  rule 12): Compress let go 0.25 s from the reversal, then pressed again, with the pace × 2; standing tall or in the tuck it
  is the pace alone.
- **Rules:** no force, motor or bound added (rule 2); his stick fires it (rule 10); V1 and V2 only deepen (rule 12, checked
  on every frame by the unit test); rule 13's entry dip is not on these benches.
- **The read-out on the bench** [M] (`o.rv`): a reversal was seen on every ride up at t_rev (28 of 28 per stance on b1,
  15–17 on b2); the sink ran on every tall and Compress ride with V1 and V2 (lows 0.15 and 0.375 m) and on no Crouch ride;
  Compress was let go on every Compress ride with V3 (15 frames, 0.25 s); the pace was doubled on 26–28 of 28 rides (60
  frames median on b1).

## 2. The benches and the read

- **The reversal bench** [M]: his address with the braced legs, Canyon Big (Hs 2.4 m, Tp 14 s), seeds 1–3, `PERIODS=12`;
  `<stance>:rev` and `:revR` for tall, Compress and Crouch (36 rides per stance and arm); b1 (the stick 1 s one way, then
  1 s the other, hold 5 s) and b2 (2 s and 2 s, hold 6 s). Probe `dip-probe.ts` (bundle `38r/bin/dip-probe.mjs` from
  `75f2fd3b`), one process per seed, the three arms as variants on the same water; run 04:50–05:20 UTC.
- **Braced** is 3.8o's rows: control C1 shows this round's switch-off rows equal to them, every row (§7).
- **The read** (`tools/design.py`; outputs `out/design-<bench>-<arm>.out`): 3.8o's per-ride events and signs (t_rev the last
  frame with the first stick; + the new way); paired arm − braced on the same seed, wave and script; balance falls are the
  report's own `balance` labels within the hold (3.8p's count; every cause is in the outputs too); falls by side (the body's
  bank at the last standing frame); the legs (the leg's depth `−lr` and force `lf`) in windows from t_rev. Fall times:
  `out/falltimes.out`; the rides an arm changes: `tools/lost.py`.
- **Read with care** [M]: the heading at +1.0 s is over the rides still up in both (n beside it); on b2 most Compress rides
  have fallen by then (11 pairs).

## 3. Each arm against braced, per stance

*Paired medians, arm − braced (pairs; up, down). Balance falls within the hold of the 36 reversal rides; lasting to the
hold (lost, gained). Side: balance falls from t_rev on, old side / new side. Lines: 1 heading +1.0 s > 0; 2 old-way gain
smaller; 3 balance falls ≤ braced; 4 no lasting ride lost.*

### 3.1 b1, the 1 s turn

| stance | arm | balance falls | lasting (lost, gained) | side | bank 0 | H +0.5 | H +1.0 | old-way gain | lines 1 2 3 4 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Compress** | braced | 9 | 15 | 8 / 1 | 0.87 s | −13.0° | −16.2° | −17.5° | |
| | **V1 sink** | **8** | **16 (0, 1)** | 7 / 1 | −0.02 s | +1.3° (23; 15, 8) | **+1.7°** (20; 19, 1) | +0.9° | **✓ ✓ ✓ ✓** |
| | V2 sink-pace | 10 | 14 (3, 2) | 4 / 6 | −0.35 s | +0.8° (23) | **+16.4°** (19; 19, 0) | +1.5° | ✓ ✓ ✗ ✗ |
| | V3 up-pace | 16 | 6 (10, 1) | 6 / 10 | −0.30 s | −7.4° (20; 0, 20) | +15.9° (17) | −6.1° | ✓ ✗ ✗ ✗ |
| tall | braced | 14 | 8 | 11 / 3 | 0.89 s | −22.1° | −35.1° | −28.6° | |
| | V1 | 12 | 10 (0, 2) | 9 / 3 | | +2.4° | +5.5° (19; 17, 2) | +2.7° | ✓ ✓ ✓ ✓ |
| | V2 | 13 | 9 (3, 4) | 6 / 7 | | +0.9° | +23.5° (18; 18, 0) | +3.3° | ✓ ✓ ✓ ✗ |
| | V3 (the pace alone) | 17 | 5 (5, 2) | 4 / 13 | | −1.3° | +20.0° (13) | +0.5° | ✓ ✓ ✗ ✗ |
| Crouch | braced | 5 | 19 | 5 / 0 | | −11.7° | −12.2° | −14.5° | |
| | V1 (no rung: braced's rows) | 5 | 19 (0, 0) | 5 / 0 | | 0.0° | 0.0° | 0.0° | ✗ ✗ ✓ ✓ |
| | V2 = V3 (the pace alone) | 8 | 15 (4, 0) | 4 / 4 | | −0.8° | +8.7° (22; 20, 2) | +0.3° | ✓ ✓ ✗ ✗ |

### 3.2 b2, the 2 s turn

| stance | arm | balance falls | lasting (lost, gained) | side | bank 0 | H +0.5 | H +1.0 | old-way gain | lines 1 2 3 4 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Compress** | braced | 19 | 3 | 7 / 3 | 0.76 s | −31.7° | −20.5° | −33.2° | |
| | **V1 sink** | **20** | 2 (1, 0) | 5 / 6 | −0.02 s | +2.1° (12; 11, 1) | **+2.2°** (11; 9, 2) | +2.3° | ✓ ✓ ✗ ✗ |
| | V2 sink-pace | 19 | 4 (1, 2) | 4 / 6 | −0.24 s | +1.1° (12) | **+16.5°** (11; 11, 0) | +2.1° | ✓ ✓ ✓ ✗ |
| | V3 up-pace | 20 | 2 (1, 0) | 5 / 6 | | −6.8° (13; 1, 12) | −0.3° (10; 5, 5) | −8.7° | ✗ ✗ ✗ ✗ |
| tall | braced | 21 | 1 | 10 / 2 | | −29.0° | −36.7° | −27.0° | |
| | V1 | 20 | 2 (0, 1) | 10 / 1 | | +0.7° | +3.6° (6; 6, 0) | +1.6° | ✓ ✓ ✓ ✓ |
| | V2 | 21 | 1 (0, 0) | 7 / 5 | | −1.5° | +26.6° (4; 4, 0) | +0.3° | ✓ ✓ ✓ ✓ |
| | V3 (the pace alone) | 22 | 0 (1, 0) | 7 / 6 | | −3.5° | +19.4° (3) | −0.1° | ✓ ✗ ✗ ✗ |
| Crouch | braced | 19 | 3 | 9 / 2 | | −16.2° | −10.6° | −10.6° | |
| | V1 (braced's rows) | 19 | 3 (0, 0) | 9 / 2 | | 0.0° | 0.0° | 0.0° | ✗ ✗ ✓ ✓ |
| | V2 = V3 (the pace alone) | 19 | 3 (0, 0) | 8 / 3 | | −0.6° | +7.6° (10; 8, 2) | −0.1° | ✓ ✗ ✓ ✓ |

- **Compress, first** [M]: no arm meets all four lines on both turns. V1 meets them on b1 and misses lines 3 and 4 on b2 by
  one ride each; V2 misses line 4 on both (and 3 on b1).
- **What V1 changes in Compress** [M] (`tools/lost.py`): on b1 three rides change: one balance fall becomes lasting (s3 w6
  `:rev`), one balance fall comes 0.30 s sooner, one wave fall 0.32 s sooner. On b2 four: the lost ride (s3 w9 `:rev`) falls
  1.60 s after the reversal, after the sink has returned (0.7 + 0.6 s); two balance falls come 0.50–0.58 s sooner, one 0.33 s
  later. [I] With one ride as the null-change floor (3.6h), V1's b2 misses are at that floor; its b1 pass is one ride above it.
- **The crossings** [M] (Compress, paired): V1 moves the yaw rate's zero, the bank's and the rail's by −0.02 s on both turns;
  V2 moves the bank by −0.35 s (b1) and −0.24 s (b2), the rail by −0.32 and −0.23 s, the yaw rate's 20°/s the new way by
  −0.28 s on b1, as 3.8o's W1 did. V2 turns 1.0–1.6° further the old way by +0.25 s (W1's "wrong way first").
- **Fall sides** [M]: braced falls are mostly to the old side (Compress 8 / 1 on b1); V2 and V3 shift them to the new side
  (4 / 6, 6 / 10): with the faster pace he goes over into the new turn more often than off the old one.

## 4. V2 against the pace alone (3.8o's W1; a supplementary read, not registered)

*`out/design-b1-w1.out`, `out/design-b1-sink-pace-vs-w1.out` and the b2 pair; W1 is 3.8o's what-if (the lean pace × 2
while the stick is reversed, its rows `38o/runs/w1/`). Compress.* [M]

| bench | W1 − braced: falls, lasting (lost), H +1.0 | V2 − braced: falls, lasting (lost), H +1.0 | V2 − W1 paired: H +0.5, H +1.0, falls, lasting (lost, gained) |
| --- | --- | --- | --- |
| b1 | 9 → 12, 15 → 12 (3), +13.2° (20) | 9 → 10, 15 → 14 (3), +16.4° (19) | +1.4° (23; 19 up), +1.8° (20; 15 up), 12 → 10, 12 → 14 (0, 2) |
| b2 | 19 → 20, 3 → 2 (1), +8.8° (9) | 19 → 19, 3 → 4 (1), +16.5° (11) | +3.0° (12; 12 up), +4.7° (10; 9 up), 20 → 19, 2 → 4 (0, 2) |

- [M] The rides V2 loses against braced are the rides W1 loses (b1: s3 w6 `:revR`, s3 w7 `:rev` and `:revR`; b2: s3 w9
  `:rev`, which V1 loses too). The sink adds no loss of its own to the pace and saves two rides on each turn.
- [I] So the sink helps the faster lean: lowered and briefly unloaded, the body comes over with less cost. What is left is
  the doubled pace's own cost on three or four waves.

## 5. The legs through the reversal (the unloading)

*Compress, the leg's depth below the riding stance and the leg's force on the body (the feet's load through the leg), each
ride's window mean, then the median; paired arm − braced. Windows from t_rev.* [M]

| arm | bench | A [0, 0.1) | B [0.1, 0.25) | C [0.25, 0.5) | D [0.5, 1.0) | lowest force in [0, 0.5) |
| --- | --- | --- | --- | --- | --- | --- |
| braced | b1 | 0.307 m, 832 N | 0.307 m, 828 N | 0.304 m, 755 N | 0.303 m, 704 N | 715 N |
| V1 | b1 | +0.007 m, −55 N | +0.040 m, **−107 N** | +0.066 m, +61 N | +0.071 m, +10 N | −43 N |
| V2 | b1 | +0.007 m, −51 N | +0.040 m, −84 N | +0.066 m, +48 N | +0.073 m, +7 N | −25 N |
| V3 | b1 | −0.018 m, +157 N | −0.126 m, **+397 N** | −0.186 m, **−302 N** | −0.039 m, −52 N | −422 N |
| V1 | b2 | +0.007 m, −47 N | +0.041 m, −117 N | +0.067 m, +51 N | +0.065 m, +12 N | −6 N |
| V3 | b2 | −0.019 m, +131 N | −0.146 m, +470 N | −0.213 m, −224 N | −0.073 m, −75 N | −461 N |

- The sink unloads the feet by 10–14 % for about 0.15 s, then loads them as the legs stop (C). The let-go does the opposite
  first: the legs push him up (+400 N, the board pressed into the water as he rises) and only then unload, 0.25–0.5 s in,
  after the lean asked has started to come over.
- [I] The up-unloading lands at the wrong time and is bought with a push that loads the board's old rail; that, not the
  unloading, is the most plausible reason the board turns 7° further the old way by +0.5 s.

## 6. The dry bench (`&deckHollow=dry`, against 3.8o's dry rows)

*`out/design-b1|b2-dry-<arm>.out`; run 05:45–06:16 UTC; braced is 3.8o's dry rows (C2 shows every arm's dry prefixes and
`compress:left` equal to them).* [M]

| Compress, dry | balance falls | lasting (lost, gained) | side | bank 0 | H +0.5 | H +1.0 | old-way gain | lines 1 2 3 4 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| b1 dry braced | 9 | 15 | 7 / 2 | 0.85 s | −12.4° | −15.2° | −17.0° | |
| b1 V1 sink | 8 | 16 (1, 2) | 6 / 2 | −0.02 s | +1.0° | +1.5° (19; 18, 1) | +0.6° | ✓ ✓ ✓ ✗ |
| **b1 V2 sink-pace** | **6** | **18 (0, 3)** | 4 / 2 | −0.34 s | +0.7° | **+15.1°** (19; 19, 0) | +0.9° | **✓ ✓ ✓ ✓** |
| b1 V3 up-pace | 12 | 10 (8, 3) | | | | +14.7° (17) | −3.4° | ✓ ✗ ✗ ✗ |
| b2 dry braced | 19 | 3 | 4 / 6 | 0.72 s | −29.8° | −18.6° | −32.0° | |
| b2 V1 sink | 19 | 3 (0, 0) | 4 / 6 | −0.01 s | +1.3° | +2.2° (14; 13, 1) | +1.1° | ✓ ✓ ✓ ✓ |
| **b2 V2 sink-pace** | **19** | **3 (0, 0)** | 3 / 7 | −0.23 s | +1.1° | **+20.7°** (14; 14, 0) | +2.2° | **✓ ✓ ✓ ✓** |
| b2 V3 up-pace | 20 | 2 (2, 1) | | | | −0.3° (13; 6, 7) | −6.7° | ✗ ✗ ✗ ✗ |

- **On the dry legs, V2 meets all four lines in Compress on both turns** [M]: b1 balance falls 9 → 6 and lasting 15 → 18
  with none lost; b2 19 → 19 with none lost (its falls come sooner: 10 during the reversed stick and 0 after, against 6
  and 4). The heading at +1.0 s gains 15–21° on every ride up in both (19 of 19, 14 of 14).
- **V1 on the dry legs** [M]: meets all four on b2 and misses line 4 on b1 by one ride (s2 w10 `:revR` lost, two gained).
- **Tall and Crouch, dry** [M]: V1 tall b1 misses line 4 by one ride (s3 w6 `:rev`), meets all four on b2; V2 tall b1 loses
  6 lasting rides (9 → 14 balance falls), b2 one. Crouch: V1 braced's rows; V2 = the pace alone, b1 2 lost and 2 gained.
- [I] So the same arm reads differently on the two legs: on the braced legs (today's normal by rule 9) V2's three b1 losses
  are W1's; on the dry legs it loses none in Compress and gains three. The dry legs are not his normal yet (3.8j: his feel
  ride and the default are his), so the dry pass is conditional on that ruling.

### 6.1 Amendment A1: the pace alone on the dry legs (REGISTRATION.md §8, registered 06:21 UTC before its rows)

*3.8o's W1 (the lean pace × 2 while the stick is reversed, the probe's what-if knob) with `&deckHollow=dry`, seeds 1–3, run
06:21–06:54 UTC; `out/design-b1|b2-dry-w1.out` (W1 dry − braced dry) and `out/design-b1|b2-dry-sink-pace-vs-w1.out`
(V2 dry − W1 dry). Compress.* [M]

| bench | W1 dry − braced dry: falls, lasting (lost, gained), H +1.0, old-way gain, lines | V2 dry − W1 dry: H +0.5, H +1.0, old-way gain, falls, lasting (lost, gained) |
| --- | --- | --- |
| b1 | 9 → 8, 15 → 16 (1, 2), +11.9° (19; 18 up), 0.0°, ✓ ✗ ✓ ✗ | +1.6° (24; 19 up), +2.8° (21; 16 up), +0.9°, 8 → 6, 16 → 18 (0, 2) |
| b2 | 19 → 19, 3 → 3 (0, 0), +15.6° (13; 13 up), −0.7°, ✓ ✗ ✓ ✓ | +2.2° (15; 14 up), +4.8° (14; 11 up), +1.9°, 19 → 19, 3 → 3 (0, 0) |

- [M] On the dry legs the pace alone already turns the board 12–16° further by +1.0 s with no more falls, but it turns the
  board further the old way first (H +0.5 −1.2° and −1.9°), so line 2 misses on both turns, and it loses one lasting ride
  on b1. Adding the sink takes the old-way swing back (+0.9°, +1.9°), turns 3–5° more, and saves two more rides on b1.
- [M] Controls: every W1 dry reversal ride equals 3.8o's dry ride to t_rev (51,130 b1 and 44,190 b2 rows), and
  `compress:left` whole (19,499 and 17,491) (`out/controls-a1.out`). The doubled pace of this round's switch is 3.8o's W1
  row for row where it acts alone (`up-pace` standing tall and in the tuck, seed 1, b1: 9,996 of 9,996 rows,
  `out/pace-equals-w1.out`).

## 7. Controls

| control | result |
| --- | --- |
| C0: `tsc -b` | clean (04:48 UTC) |
| C0: the touched suites by path | `stabilityGains` (the gain lock), `AttachedRider`, `AttachedRider.deepCrouch`, `RideSession`, `predictiveBalance`, `PhysicalMode`, `boardFirst`, `reverseDip`: 8 files, 370 passed, 8 expected fails (`it.fails`, as before) (`38r/vitest-physics.out`); `SurfZoneRunner`, `SurfZoneSimulation`: 2 files, 152 passed (`38r/vitest-wave.out`; 91 min under load, 04:50–06:21 UTC) |
| The unit test `reverseDip.test.ts` | off: 16 flat-water rides (4 stances × straight, a turn, a reversal each side) frame for frame as at `525646bb`; on, each arm: straight, single turn and every Snap ride frame for frame, nothing fires; a reversal is today's to the reversed stick; the sink's low (0.15 m tall, 0.375 m Compress), the legs' target never above the stance held on any frame; the tuck untouched by `sink`; the let-go only in Compress, 0.25 s; the doubled pace only with `sink-pace` and `up-pace`; the sink returns and ends; a press after more than 0.25 s centred is not a reversal |
| C1: the switch off = 3.8o, seed 1, b1 and b2 | every f, o, w, b and r row equal: 36,964 and 32,092 rows (`out/controls-c1.out`) |
| C2: each arm's reversal rides = braced to t_rev, and its `compress:left` whole, every seed | all equal, every arm, both benches: reversal prefixes 50,530 (b1) and 43,290 (b2) rows per arm, `compress:left` 18,735 and 16,657; `rv.n` 0 on every `compress:left` row (`out/controls-c2.out`) |
| C3: the quick report, switch off, against the braced baseline | 26 of 26 rides identical on every baseline field (`tools/quickcmp.py`, `out/quick-cmp.out`); the report: 0 regressions, 0 improvements; run 04:55–05:39 UTC (`38r/rep/quick-off.out`) |
| C4: the Canyon byte check | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: the reference, exactly (`out/byte-check.out`; bundle from `75f2fd3b`) |
| The trigger never fires without a reversal | `rv.n` 0 on every row of `compress:left` (C2) and of the standard benches (§8) |

## 8. Rule 9 on the standard benches

- **b1, b2 and m8 with `sink-pace` and with `up-pace`** (between them every part of every arm; before the trigger the
  three arms run the same code, C2) against 3.8l's braced rows, every f, o, w and b row of every script and seed: b1
  141,556 of 141,556 rows equal for each arm, b2 138,578 of 138,578, m8 12,305 of 12,305; read the other way (every
  braced row has its equal), the same counts; `rv.n` 0 on every row (`out/std-identity-b1b2.out`, `out/std-identity-m8.out`).
  Run 05:18–05:54 UTC. [M]
- **The quick report** with each arm: `sink`, `sink-pace` and `up-pace` each 26 of 26 rides identical to the braced baseline on every baseline field, 0 regressions, 0 improvements (`out/quick-cmp-arms.out`; run 05:54–06:55 UTC, one job each). [M]
- So rule 9's four lines are met by identity on the standard benches: none of them reverses the stick, so no ride there
  changes. The design's own lines (§3) are what decide.

## 9. Predictions against results

- P1 (V1): the legs sink 6.6–7.1 cm by 0.25–1.0 s ✓; the lowest leg force in [0, 0.5) s lower than braced's (−43 N b1) ✓;
  the heading at +1.0 s within 3° (+1.7°, +2.2°) ✓; the old-way gain within 2° (+0.9° b1 ✓, +2.3° b2 ✗, just over); falls
  within ±2 (8 vs 9, 20 vs 19) ✓.
- P2 (V2): heading at +1.0 s +5 to +15° — measured +16.4° and +16.5°, just above the band ✗; balance falls at least
  braced's on b1 (10 vs 9) ✓.
- P3 (V3): more balance falls than V2 in Compress on b1 (16 vs 10) ✓.
- P4: no arm passes all four lines in Compress on both b1 and b2 ✓ (V1 passes b1 only).
- P5: the standard benches (b1, b2, m8, both arms run) row for row and the four quick reports (off and each arm) 26 of 26 identical; `rv.n` 0 on every standard row ✓.

## 10. Against the footage, and what is left

- [I] The footage (`38o-ref/direction-changes.md`): V10's top turn happens under a body folded low; V31's direction changes
  sit between the lows. A sink at the reversal is the game's nearest move. On these benches it is mildly good on its own
  (V1) and makes the doubled pace cheaper (V2 against W1), but it does not turn the board much by itself: the lean asked's
  pace still sets when the body comes over, and the half rung's unloading lasts about 0.15 s and takes off 10–14 % of the load.
- [M] What is left, from these rows: V2 is the reversal's fastest arm, with braced's fall count on b2 and one more on b1.
  Its b1 losses are W1's: seed 3 wave 6 `:revR` (6.95 m/s at the reversal; falls 0.70 s after it) and wave 7 `:rev` and
  `:revR` (10.2–10.5 m/s; fall 1.22–1.25 s after it); on b2, seed 3 wave 9 `:rev` (8.5 m/s), which V1 and W1 lose too.
  [I] Why those waves fall with the faster lean was not read here; it is the next question if V2 is pursued.
- Not tried (each would be a new value): the sink started later (at the lean asked's crossing), a deeper sink (the full rung,
  3.8q's E1/D2 depth, which cost the moment at turn entry), a pace less than × 2.

## 11. For Vicente

- You said the reverse turn in Compress is far too slow. This round tried it through his body: when you push the stick the
  other way, he sinks a little lower (about 7 cm), which takes some weight off the board for a moment.
- **The sink alone:** the reverse turn gets a little quicker (about 2° more turned after one second) and he falls no more
  on the short turn (8 falls against 9). On the long turn one more ride falls. Small, but in the right direction.
- **The sink with a faster lean:** the board turns much quicker the new way (about 16° more after one second), and it is
  better than the faster lean alone (fewer falls, two more rides that last). But three rides that last today fall on the
  short turn.
- **With your dry legs (the 3.8j switch):** the sink with the faster lean passes every line in Compress on both turns:
  about 15–21° more turned after one second, fewer falls on the short turn (6 against 9), and no ride that lasts today
  falls. With today's legs it does not pass.
- **Letting Compress go (standing up a moment):** worse. He pushes up first, the board turns the old way, and many more
  rides fall. So unloading down is right; unloading up is not.
- Nothing changed in your game. The switch is off.

## 12. The edits How the Surfer Moves needs (the page lives on `claude/ride-everything`)

1. **Step 5c, the stance's depth** (`prepareLeg()`): add "A test switch, off unless asked: `?reverseDip=sink|sink-pace|up-pace`
   (3.8r, on `claude/reverse-dip`; `AttachedRider.reverseDipStick`, read in `prepareLeg` and `compressAsked`). When you
   reverse the stick, the legs sink half a rung below the stance you hold (tall to 0.15 m, Compress to 0.375 m) for 0.7 s
   and come back over 0.6 s; `sink-pace` also doubles the lean's pace for the reversal; `up-pace`, a test only, lets
   Compress go for a quarter second instead."
2. **Add a 3.8r item after 3.8p's:** "3.8r: sink when you reverse (the bots' reversals on the big waves, with the braced
   legs; a test switch, `?reverseDip`). Sinking about 7 cm takes 10–14 % of his weight off the board for about 0.15 s.
   Alone, the reverse turn is about 2° further round one second after you reverse, with no more falls on the 1 s turn (8
   of 36 in Compress against 9) and one more on the 2 s turn. With the lean's pace doubled too, about 16° further round,
   with fewer falls than the faster lean alone, but three rides that last today fall on the 1 s turn. Letting Compress go
   (rising) instead turns the board the old way first and many more rides fall. Unloading down is the lever. With the dry
   legs (3.8j) the sink with the faster lean meets every line in Compress on both turns (about 15–21° further round, 6
   falls of 36 instead of 9 on the 1 s turn); with the braced legs it does not."
3. **"What is open"**: replace "**Running: 3.8r,** the reverse turn through the body: when you reverse, a quick, shallow
   sink unloads the board so his lean can cross over sooner." with "**3.8r** tried the reverse turn through the body: a
   shallow sink when you reverse is a little quicker and no less stable on the 1 s turn, one ride short on the 2 s turn;
   with a faster lean it turns about 16° further but loses three rides that last; on the dry legs that pair passes in
   Compress on both turns."
4. **The measured problems** (the 3.8o line): append "A shallow sink at the reversal helps a little and makes a faster
   lean cheaper (3.8r); rising instead makes it worse."
5. **The options:** after the 3.8p option, add "The reverse turn through the body (3.8r, built as `?reverseDip`,
   measured): the sink alone meets the lines on the 1 s turn only; with the doubled pace the board turns far more but
   loses W1's rides on the braced legs; on the dry legs it meets all four lines in Compress on both turns. Next candidates: the pace's own losses (which waves and why), or a pace between × 1 and × 2 with
   the sink."
- Line numbers: the new code is on `claude/reverse-dip` only; no function the page names moves on `claude/ride-everything`.

## 13. What is his to decide

- On the braced legs (rule 9's normal) no arm passes the brief's lines in Compress on both turns. On the dry legs V2
  (`&deckHollow=dry&reverseDip=sink-pace`) does (§6). Whether that is ready for his ride is the coordinator's call, and
  whether the dry legs become normal is his (3.8j). No default, bound, motor or baseline changes here.
- If the coordinator wants his feel of the nearest arm, it is V1, `&reverseDip=sink` on his address: it meets the lines on
  the 1 s turn and misses the 2 s turn's by one ride each (§3). V2 (`&reverseDip=sink-pace`) is the one that turns
  quickly, and it loses three lasting rides on the 1 s turn. Neither is recommended over the other here; that is the
  coordinator's and his call.
- V3 answered its question (unloading up is not the lever), so rule 12 is not put to him.

## 14. What is not done

- His way reversed (`hisway:rev`) was not ridden (3.8o's C4: equal to Compress at the table's digits), as in 3.8p.
- No pace-only arm on the dry legs: 3.8o's W1 has braced rows only, so V2's dry pass is not split into the sink's part and
  the pace's part there (§4 splits it on the braced legs).
- The standard benches and the quick report were run on the braced legs only. With the dry legs they would be the dry
  legs' own rows by the same identity (the trigger never fires without a reversal) [I]; not run.
- The window was not swept (the 0.7 s low and 0.6 s return are 3.8q's E2's), nor the sink's start (a later start, at the
  lean asked's crossing, would be a fourth value), nor the depth (the full rung), nor a pace between × 1 and × 2.
- Why W1's three b1 waves (seed 3, waves 6 and 7) fall with the faster lean on the braced legs and not on the dry legs was
  not read.
- The keyboard's 0.2 s ramp: the benches flick the stick, so the trigger's 0.25 s was never near its limit (as 3.8p).
- The full stability report was not run: every standard bench and the quick reports are identical, so rule 9 needs no
  more (REGISTRATION.md §5).
- The interim commit `76417b2c` said "running (05:49 UTC)" in this README's status, 42 s ahead of the clock at that
  commit (05:48:18); corrected to 05:48 in the next commit. The second interim commit `60fcb66b` said "running (06:21 UTC)",
  14 s ahead (06:20:46); corrected to 06:20.

## 15. Where everything is

- This folder: `BRIEF.md`, `REGISTRATION.md`, `README.md`, `dip-probe.ts`, `jobs.txt`, `explore/flat.test.ts` (with
  `vitest.probe.config.ts`), `tools/` (3.8p's readers; `design.py` rewritten for the legs and the read-out; `lost.py`;
  `queue.py` with command jobs; `build.sh`; `read_all.sh`), `out/` (copies of the reader outputs).
- The code: `src/physics/AttachedRider.ts` (the constants after `BOARD_FIRST_DELAY`; the option after `boardFirst`; the
  state after `boardFirstProbe`; `reverseDipStick` and `reverseDipReset` before `flowRelease`; the lines in
  `compressAsked`, the lean pace in `prepareBank`, `prepareLeg`), the plumbing (`PhysicalMode.ts`, `SurfZoneSimulation.ts`,
  `SurfZoneRunner.ts`, `RideSession.ts`, `main.ts`, `scripts/stability-ride.ts`), the test `src/physics/reverseDip.test.ts`.
- Scratch (`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38r/`):
  `runs/b1|b2/<arm>/big_s1-3.jsonl` (the reversal bench; `braced` seed 1 only, the control), `runs/b1|b2/dry-<arm>/`,
  `runs/std/b1|b2|m8/<arm>/`, `bin/`, `rep/` (the quick reports), `byte/`, `explore/`, `logs/`, `queue.log`, `out/`.

## 15. The coordinator's review

*Claude Opus 5.5, the surfer track's coordinator, 2026-12-03, written from 06:58 UTC. My own reader on the raw rows (`<scratch>/38r/`,
against 3.8o's braced and dry rows), saved with its output in `review/`. I started no game process.*

### 15.1 Reproduced (`review/r38r.py`, `r38r.out`; Compress reversal rides, 36 per arm)

- **How I counted:** balance falls over the whole hold, by the probe's own summary cause. Those counts sit above §3's, which use the
  report's labels; the direction of every change agrees.
- **b1, the 1 s turn:**

  | arm | balance falls | lasting | lost / gained | new way at +0.5 s | new way at +1.0 s |
  | --- | --- | --- | --- | --- | --- |
  | braced | 21 | 15 | — | — | — |
  | V1 `sink` | 20 | 16 | 0 / 1 | +1.4° (23; 15 up) | +1.7° (20; 19 up) |
  | V2 `sink-pace` | 22 | 14 | 3 / 2 | +0.9° | +16.4° (19; 19 up) |
  | V3 `up-pace` | 30 | 6 | 10 / 1 | −7.4° (20; 0 up) | +17.0° |
  | dry | 21 | 15 | — | — | — |
  | dry, the pace alone (A1) | 20 | 16 | 1 / 2 | −0.9° (24; 5 up) | +12.0° |
  | dry V1 | 20 | 16 | 1 / 2 | +1.1° | +1.4° |
  | **dry V2** | **18** | **18** | **0 / 3** | **+1.0°** | **+15.1° (19; 19 up)** |

- **b2, the 2 s turn:**

  | arm | balance falls | lasting | lost / gained | new way at +0.5 s | new way at +1.0 s |
  | --- | --- | --- | --- | --- | --- |
  | braced | 33 | 3 | — | — | — |
  | V1 | 33 | 2 | 1 / 0 | +2.4° | +2.3° |
  | V2 | 32 | 4 | 1 / 2 | +1.1° | +17.4° (11; 11 up) |
  | V3 | 33 | 2 | 1 / 0 | −7.3° | −0.3° |
  | **dry V2** | **32** | **3** | **0 / 0** | **+1.6°** | **+21.2° (14; 14 up)** |

- These agree with §3's figures within about 1°, and with its lost and gained rides.

### 15.2 Not re-run by me

- The legs' depth and the feet's load through the reversal, the identity of the standard benches, the quick reports, the byte
  check and the suites. These are the builder's.

### 15.3 Readings of my own

1. **The first design that makes the reverse turn quick without more falls:** the half-rung sink at the reversal with the doubled
   lean pace (V2). Its +15–21° new-way heading one second after the reversal comes with every ride up gaining. On the dry legs it
   keeps every lasting ride on both turns and loses fewer rides on b1.
2. **The sink is what makes the pace safe.** The pace alone swings the board the old way first (−0.9° at +0.5 s on the dry legs,
   5 of 24 up). With the sink the board starts the new way (+1.0°, 16 of 24 up).
3. **Unloading down, not up,** is the lever. V3's rise loads the legs first, and the board swings 7° the old way. So rule 12 and
   the footage (a body folded low) agree.
4. **On the braced legs V2 is close, not through:** 3 rides lost and 2 gained on b1. On the dry legs it passes. The difference
   follows the dry legs' extra speed, inferred from 3.8j's speed figures.

### 15.4 Verdict

- **Accepted.** V2 on the dry legs (`&deckHollow=dry&reverseDip=sink-pace`) meets the round's four lines in Compress on both turn
  lengths. Rule 9 holds on the standard benches by identity, because the switch acts only at a reversal.
- **It is ready for his feel ride,** labelled as the reverse-turn candidate. It needs his dry legs, whose default is his own call
  (3.8j).
- **Not yet checked:** held-out seeds, his own way reversed, and the entry dip together with it. The next round checks them while he
  rides.
