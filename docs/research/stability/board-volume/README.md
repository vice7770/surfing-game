# 3.9m: a bigger board for the right water's catch (probe-only volume knobs): the result

*The builder (Claude Opus 5.5), surfer track, 2026-12-09, written from 15:52 UTC. Branch `claude/board-volume` from
`claude/one-physics` `68d9ab0c`. Brief `42064753`; knobs and tools `04394899`; registration `a0b0c111` (pushed 13:59 UTC,
before the first dosed row at 14:20). Bundles built from `04394899`. Outputs in `out/` (copied from `<scratch>/39m/out/`).*

[M] measured from rows or code, [I] inferred. Speeds through the water at the stand are the ride's first `f` row, km/h.

## 0. The result

- **No board passes C1** (at least 12 of 42 stands on K, the median stand speed in 15–19 km/h).
  - V32 4, W32 2, V30 3, W30 2 (K0: 3). Median stand speeds 13.2–15.1 km/h.
  - **P (V32 lying 4.17 cm further forward) stands 10 of 42**, the most of any arm, but at a median of 13.2 km/h (9.2–16.0),
    2 of 10 in 15–19. It fails C1 on both counts.
- **The volume alone does almost nothing for the catch on the right water.** The stands are the same few waves as K0's. The
  angle to the face over the windows stays at 11.0–11.2° (K0 11.0°). The hull's moment gap against T's window is 40–46 N·m
  before and 119–131 N·m over it (K0 47 and 134).
- **The place does more than the volume:** P's 4 cm forward place on the bigger board adds 6 stands over V32 alone. The angle
  to the face over the windows falls to 9.3° and K's window opens 0.38 s after T's.
- **On today's water (T) the two shapes part:**
  - **V32 loses 5 of 19 stands, a cost.** Four are pops that lose the board in the push-up to a roll swing, 0.68–0.72 s
    after the pop. The fifth, s3 w13, is a balance fall 0.77 s after the pop, early in the landing. The median roll range in
    the push is 32° against today's 20°.
  - **W32 gains 3 (22 of 19).** Its roll range in the push is 8°.
  - So, on this model, thickening a board at today's width costs the pop-up, and widening it steadies it [M].
- **The standing cost (P, the only arm with 7 or more K stands):**
  - the quick stability report with P has **11 regressions** (all balance falls coming 0.3–1.7 s sooner) and 5 improvements
    (§6);
  - the turn check on b1 and rb1 (§7): the turn is unchanged (H within ±0.3°). The speed over the ground is about 0.3 m/s
    lower at +1 and +2 s. More rides last (+19 and +16), and 30 paired rides regress (15 on b1, 15 on rb1).
- **The full stability report with the knobs off** (§6.1): 227 rides from 33 processes, **regressions 0, improvements 0**
  against `baseline-full.json`; every ride's log shows the knobs off.
- **Against the predictions** (§8): the coordinator's and mine both said no board passes, which holds. Both said P gains a
  little at most, and that is wrong: +6 stands. My nose prediction is wrong: the nose is lower, not higher, in the second
  before the window. And I did not predict V's cost on T.

## 1. The controls [M]

| control | result |
| --- | --- |
| C-off: K seed 1, knobs off, against K0's `big_s1.jsonl` | 4,846 rows; 4,845 equal with the control row's `knobs` and `spinUp` and the `q` rows' new `bB`, `bBp`, `bO` set aside. The one other difference is the `done` row's `seconds` (wall time) (`out/ctl-off.out`) |
| C-25.75: `boardVolume=25.75` against C-off | 4,845 of 4,846 equal (`knobs` aside); the one other difference is `done.seconds` (`out/ctl-v2575.out`). Its control row shows `boardVolume: 25.75`, `off: false` |
| C-quick: the quick report, knobs off, through `stability-ride-knobs.ts` | 26 rides from 27 processes; **regressions 0, improvements 0** against `baseline-quick.json`; `rides.jsonl` **byte-identical** to 3.9j's K2 (`285206e0`); every ride's log prints `knobs-env: boardVolume -1 boardSplit 0 proneShift 0 off true` |
| flat water, knobs off, against 3.9i's `flat.jsonl` | 260 of 260 `q` rows equal (new fields aside); only the control row's `shift` differs (`out/flat-ctl.out`) |

So the knobs are identity when off, and `boardVolume=25.75` is today's board.

## 2. The knobs, the shape's users, and what the knobs leave out

See REGISTRATION.md §1 and §1.1. In short:

- `boardVolume` builds every default `BoardBody` from `volumeBoard(litres, split)`.
- `boardSplit` 0 is thickness only (V); 0.5 is width and thickness each × √r (W).
- `proneShift` moves the prone places and their support.

Every physics user reads the board's own shape. The six users that build a default shape (the page's grab reading, the
mesh, remote boards and dev drawings) are not physics, and no probe row reads them. V's bottom is today's to the bit (unit
test).

**What the knobs leave out** (brief §6):
- the board's **length**, so where the rider and the fins sit on a longer board;
- its **mass**: a real 30–32 L board weighs about 0.3–0.5 kg more, and here every board weighs 2.54 kg;
- its **outline** and **rocker**.

So a longer board's turn cost is not measured. V32 is 8.29 cm thick at the stringer, thicker than real boards of this
length. W32, at 5′10″ × 20.4″ × 2.9″ (51.7 × 7.44 cm), has a groveler's shape.

## 3. The statics (REGISTRATION.md §3, unchanged) [M, static]

- The coordinator's §7 table is reproduced to 0.1° and 0.1 cm. P's place: 4.17 cm (V32), 4.23 cm (W32).
- The board's support moves 3 cm **aft** at today's place, not forward.
- At rest the bigger board carries 49 N more of the body at 32 L (281 against 232 N). The torso (−30 N) and the arms
  (−11 N) leave the water.
- **Q4 (Dempster's masses) moves today's rest 4.2° nose-down, more than 32 L moves it up (2.0–2.4°).** On V32 or W32 with
  Dempster's masses the board lies at +5.7 to +6.0° with the nose 5.3–5.5 cm out.
- **Flat water** (`out/flat.out`, 3.9i's `MODE=flat` as it is):

| board | lying: pitch, nose (cm) | cruising: pitch, nose, vW (m/s) | sprinting: pitch, nose, vW |
| --- | --- | --- | --- |
| today | +6.3°, +1.6 | +11.0°, +14.7, 1.56 | +11.5°, +18.7, 2.09 |
| V32 | +8.8°, +7.3 | +11.1°, +15.2, 1.54 | +11.2°, +18.4, 2.13 |
| W32 | +8.4°, +7.3 | +11.1°, +16.6, 1.60 | +11.1°, +19.2, 2.13 |
| P (V32, +4.17 cm) | +5.8°, +1.6 | +9.9°, +12.5, 1.57 | +9.6°, +14.5, 2.17 |

  - Lying, the rows match the statics (V32 +8.75°/+8.0 cm; P +5.81°/+2.3 cm).
  - **Paddling, the bigger board sits at today's attitude** (+11°, the nose 15–19 cm out) and today's speed. The extra rest
    pitch goes once it moves. P is 1.1–1.9° flatter while paddling.

## 4. The catch table (b1, Big, `vb`, seeds 1–3, `none:straight`, `PRONE=on`) [M]

| arm | water | windows of 42 | stands | stand speed through the water, km/h: median (range), in 15–19 | face under the middle / angle to the face over its windows (°) | K's window after T's (matched) |
| --- | --- | --- | --- | --- | --- | --- |
| K0 (today) | K | 12 | 3 | 13.0 (12.0–14.7), 0 | 12.6 / 11.0 | 0.40 s (17) |
| V32 | K | 15 | 4 | 14.0 (12.8–14.5), 0 | 14.4 / 11.1 | 0.28 s (15) |
| W32 | K | 14 | 2 | 15.1 (15.0–15.1), 2 | 13.6 / 11.2 | 0.42 s (17) |
| V30 | K | 15 | 3 | 14.0 (13.5–14.1), 0 | 13.8 / 11.0 | 0.31 s (16) |
| W30 | K | 14 | 2 | 14.3 (14.1–14.6), 0 | 13.7 / 11.2 | 0.40 s (17) |
| **P** (V32, +4.17 cm) | K | 19 | **10** | 13.2 (9.2–16.0), 2 | 17.0 / 9.3 | 0.38 s (10) |
| T (today) | T | 26 | 19 | 21.0 (12.0–27.6), 3 | 16.9 / 7.1 | — |
| V32 | T | 26 | **14 (−5)** | 20.3 (14.4–27.5), 5 | 16.9 / 7.2 | — |
| W32 | T | 27 | **22 (+3)** | 22.1 (14.0–28.6), 3 | 16.7 / 6.4 | — |

- **Which waves:** every K arm stands on s2 w12 and s3 w10, two of K0's three. V32 adds s1 w11 and s2 w5. P adds s1 w5, s1 w6,
  s1 w9, s2 w6, s2 w16 and s3 w12 to V32's four. On T, V32's 14 are all among today's 19, and W32 keeps all 19 and adds
  s2 w4, w8 and w13.
- **C1:** no arm passes. P has the stands closest to 12 but the slowest speeds, and 9.2–16.0 km/h is below the line.

### 4.1 Before the window, on the arm's own windows (`tools/catch.py`; medians of per-window medians) [M]

| arm (K) | nose cN, cm (1 s) | tail cT, cm (1 s) | pitch (1 s) | vW / vG, m/s (3 s) | board buoyancy, N (3 s / 1 s) | body buoyancy (3 s / 1 s) | body's other water (3 s / 1 s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| K0 | +45.3 | −33.8 | +4.4° | 1.82 / 2.85 | 186 / 143 | 473 / 284 (C-off, seed 1) | 85 / 32 (C-off) |
| V32 | +39.8 | −32.1 | +2.7° | 1.84 / 2.74 | 228 / 180 | 437 / 288 | 65 / 29 |
| W32 | +43.7 | −29.3 | +2.2° | 1.84 / 2.85 | 225 / 176 | 436 / 269 | 69 / 28 |
| V30 | +43.0 | −32.3 | +3.8° | 1.84 / 2.76 | 216 / 168 | 449 / 299 | 67 / 33 |
| W30 | +44.4 | −29.5 | +2.9° | 1.83 / 2.85 | 212 / 165 | 447 / 274 | 70 / 31 |
| P | +33.7 | −31.2 | −0.0° | 1.92 / 2.80 | 250 / 203 | 436 / 275 | 62 / 32 |

- K0's body-water total (bWF, the only body field its rows have) is 547 N over the 3 s, against 500–525 on the 32 and 30 L
  boards.
- **The weight split while paddling** [M]:
  - on the 32 L boards the board carries about 40 N more (3 s) and 35 N more (1 s);
  - the body's own buoyancy is about 36 N less (against C-off's seed 1);
  - the water's other forces on the body (drag) are about 20 N less.
  - That is the statics' split, kept under way.
- **By part** (V32, 3 s): pelvis 182, torso 46, head 0, arms 64, legs 159 N, against C-off's 185 / 63 / 0 / 73 / 159.
  The torso and the arms leave the water, as at rest.
- **The paddling speed is unchanged** (vW 1.82–1.84 m/s); P's is 0.09 m/s faster.

### 4.2 The take-off, matched waves, aligned on T's window (`prone.py timeline`; T / K) [M]

| arm | angle to the face −1.0 s | −0.5 s | 0 | over T's window | hull moment before / over T's window, N·m (K, `k0chk`) | gap to T |
| --- | --- | --- | --- | --- | --- | --- |
| K0 | 30.7 / 32.5 | 18.8 / 30.5 | 4.3 / 15.4 | 6.6 / 11.3 | −16.9 / −17.8 | 47 / 134 |
| V32 | 30.7 / 31.6 | 17.0 / 24.9 | 4.6 / 11.3 | 6.6 / 9.7 | −24.1 / −23.7 | 46 / 128 |
| W32 | 30.7 / 28.9 | 18.8 / 29.4 | 4.3 / 14.3 | 6.6 / 10.5 | −24.1 / −32.7 | 40 / 119 |
| V30 | — | — | — | — | −22.5 / −19.5 | 45 / 131 |
| W30 | — | — | — | — | −22.1 / −28.3 | 42 / 124 |
| P | 26.4 / 24.5 | 11.6 / 18.0 | 5.5 / 9.5 | 7.1 / 8.7 | −3.3 / −0.7 | 71 / 147 |

- The bigger board's own buoyancy moment is 10–14 N·m more nose-down (`mB`), and the body's water about 10–20 N·m less
  nose-down (`out/budget-*.out`). Net, the hull closes 7–15 N·m of a 134 N·m gap.
- **V32 turns down the face sooner than K0:** 24.9° to the face against 30.5° at −0.5 s, and 11.3° against 15.4° at the
  window's opening. That is still 8° behind T at −0.5 s.
- **P's gap reads larger, but it is a different budget.** Lying forward, the weight's nose-up moment falls by about 43 N·m
  (`rG` 205 against K0's 248 before the window). The hull then carries about 0 instead of a nose-down share. P's matched set
  (10 waves) is also the hardest 10, because P stands on the rest.

## 5. V32's cost on today's water: the pop-up rolls [M; cause I]

- **The five T stands V32 loses** (s1 w9, s2 w5, s2 w12, s2 w16, s3 w13) have the same window and pop as today's, within
  0.1 s (each run's `summary` rows):
  - four (s1 w9, s2 w5, s2 w12, s2 w16) end "lost board" 0.68–0.72 s after the pop, in the push-up;
  - the fifth, s3 w13, is a balance fall 0.77 s after the pop, early in the landing.
- The table's five lost boards for V32 are the four above and s3 w12 (0.77 s after the pop), which today's board loses too
  (its one).
- **The roll in the push** (pop to stand or fall, every T window with a pop):

| board | pops | lost the board after a pop | roll range in the push: median, q75, max |
| --- | --- | --- | --- |
| today | 20 | 1 | 20°, 28°, 35° |
| V32 | 20 | 5 | 32°, 39°, 78° |
| W32 | 22 | 0 | 8°, 12°, 18° |

- On s1 w9 the roll goes −17° to +33° on V32, against −11° to +8° today and −3° to +0° on W32.
- **The cause** [I]:
  - V raises the deck 1.6 cm and floats the board higher at today's width, so the body pushing up sits higher over an
    unchanged beam;
  - W widens the waterplane by 11 %, and its roll stiffness grows about as the width cubed (1.37×);
  - the rows show the effect, not the stiffness.
- **Not measured:** P on T. P is V32's board, so its pop-up should share this [I].

## 6. The standing cost: the quick stability report with P [M]

- The report runs alone with 4 processes. `KNOBS=boardVolume=32,boardSplit=0,proneShift=0.0417` is read by every ride's
  `knobs-env`.
- Against `baseline-quick.json`: **11 regressions, 5 improvements**. All are balance falls (`<scratch>/39m/rep-quick-P.out`).

| ride | baseline fall (s after the stand) | P | Δ |
| --- | --- | --- | --- |
| tw-catch none:left | 3.82 | 3.43 | −0.39 |
| tw-catch none:right | 3.60 | 3.28 | −0.32 |
| tw-catch crouch:left | 3.43 | 3.17 | −0.26 |
| tw-catch compress:right | 4.28 | 3.68 | −0.60 |
| tw-ride none:straight | 2.57 | 2.13 | −0.44 |
| tw-ride crouch:left | 3.57 | 1.83 | −1.74 |
| tw-ride crouch:right | 2.35 | 1.75 | −0.60 |
| tw-ride compress:straight | 2.57 | 1.70 | −0.87 |
| tw-ride snap:left | 1.50 | 1.18 | −0.32 |
| tw-ride snap:right | 1.47 | 1.18 | −0.29 |
| tw-ride hisway | 2.57 | 1.70 | −0.87 |

**Improvements:**
- falls later: tw-ride none:left (4.03 → 4.75), none:right (2.42 → 4.57) and compress:left (1.62 → 4.60);
- lowest reserve 0 → 0.16: tw-ride snap:left and snap:right.

**Each regression explained** [M where stated, else I]:
- **The tw-catch rides** stand at 5.49 m/s on P against 5.21 [M]: the bigger board catches the test wave faster. Each ride
  then rides a different part of the wave. 7 of 13 fall sooner; the mean change is −0.13 s.
- **The tw-ride rides** start standing at the same speed (7.54 against 7.53 m/s) [M], so they test the standing board
  alone:
  - 9 of 13 fall sooner and 4 later; the mean change is +0.05 s, with a spread of −1.7 to +3.0 s;
  - no ride's median reserve over the ride is lower than the knobs-off run's by more than 0.01 (the changes run from −0.01
    to +0.08);
  - so the falls move both ways by large amounts on a board that is only 1.6 cm thicker, with the same bottom, width and
    fins.
- **My reading** [I]:
  - these are knock-on changes in short, chaotic rides (every tw-ride ride falls within 1.2–4.8 s in both arms), not a
    consistent loss of balance;
  - by CLAUDE.md's rule they count as regressions all the same. A board with them could not ship without his decision;
  - the one physical change the standing board brings is the deck 1.6 cm higher, with more buoyancy and inertia. The
    rows do not separate which one moves the falls.

### 6.1 The full stability report with the knobs off [M]

- `stability-report.mjs --mode full --jobs 4`, alone on the machine, through `stability-ride-knobs.ts` with `KNOBS` empty
  (`out/rep-full-off.out`).
- 227 rides from 33 processes, 31.8 min. **Regressions 0, improvements 0** against `baseline-full.json`.
- All 33 ride logs print `knobs-env: boardVolume -1 boardSplit 0 proneShift 0 off true`.
- So the knobs off leave the full report where the baseline is, as the quick report and the controls of §1 showed. No
  regression needs explaining, and no further run is needed for it.

## 7. The standing cost: the turn check, P against the knobs off (3.9j's b1 and rb1, seeds 1–3, today's water) [M]

- **12 game processes**, 4 at once, 3.9j's `turn-ride.mjs` bundle from this branch, 3.9j's defaults: b1 with the 12 single
  steers and straights plus the twin; rb1 with the reversals. The rows were labelled by the report's own rule
  (`stability-report.mjs --reuse`).
- **The control** [M]: the knobs-off rows equal 3.9j's A0 rows on all six files (b1 and rb1, seeds 1–3; 44,917–99,958
  rows each), with the control row's `knobs`, `spinUp`, `variants` and the `done` row's `seconds` aside (`out/turn-ctl.out`).
- **The bigger board changes every catch**, so no ride stands at the same sea time in both (3.9j's matching finds 0;
  `out/turn.out`).
  - P stands a median of 0.17 s sooner (q25–q75 0.08–0.30 s), at +0.34 m/s through the water (6.25 against 5.85 m/s).
  - Its rides are therefore paired by seed, wave and script where both stood (`MATCH=wave`, `out/turn-wave.out`): 204 on
    b1 and 136 on rb1.
  - P stands on 3 waves today's board misses (s2 w4, w8, w13) and misses 2 it stands on (s2 w16, s3 w3).

**Agility** (all stances, paired; arm − base, with each side's own median):

| bench | H(+0.3) | H(+0.5) | H(+0.75) | wrong-way minimum through +0.5 s | vG at +1 s | vG at +2 s |
| --- | --- | --- | --- | --- | --- | --- |
| b1 | −0.1° (55/128; −1.8 against −1.9) | −0.0° (62/126) | +0.3° (70/114; 2.0 against 2.2) | +0.02° (126) | **−0.28 m/s** (108) | **−0.32 m/s** (63) |
| rb1 | −0.1° | −0.0° | +0.3° | +0.02° | −0.28 m/s | −0.29 m/s |

- By stance, every H difference is within ±0.5° and every wrong-way difference within ±0.12°. **The turn is unchanged.**
- rb1's H values equal b1's to 0.1°, because the reversal comes at +1.0 s.
- **The speed over the ground is 0.2–0.36 m/s lower** at +1 and +2 s in every stance. The board stands 0.17 s sooner and
  faster through the water, then carries less speed over the ground. The rows do not separate where on the face that
  happens [I].

**Stability:**

| bench | stood | lasted 5 s | balance falls | falls to the wave | CLAUDE.md regressions (paired by wave) | lasting rides gained |
| --- | --- | --- | --- | --- | --- | --- |
| b1, off / P | 228 / 240 | 106 / **125** | 83 / 87 | 39 / 28 | **15 rides** (18 conditions) | 32 |
| rb1, off / P | 152 / 160 | 43 / **59** | 81 / 78 | 28 / 23 | **15 rides** (16 conditions) | 25 |

- **Each regression is listed in `out/turn-wave.out`.** `turn.py` lists each condition separately, so the 18 and 16 lines
  are conditions, not rides. Four rides that now fall also lose more than 0.10 of reserve (b1: s1 w6 compress:left,
  s1 w11 snap:straight, s2 w5 snap:straight; rb1: s1 w6 compress:rev). **30 rides regress, 15 on b1 and 15 on rb1:**
  - b1: 5 lasted rides now fall, 4 balance falls come 0.32–0.82 s sooner, 9 rides' lowest reserve drops by more than 0.10
    (3 of them among the 5 that now fall);
  - rb1: 9 lasted rides now fall, 2 balance falls come 0.48 and 1.50 s sooner, 5 lowest reserves drop (1 of them among
    the 9).
- **Explained together** [M for the pattern, I for the cause]:
  - each is a different ride, because the bigger board stands 0.17 s sooner, faster, and sometimes on another part of the
    wave;
  - they cluster on a few waves: b1's 15 rides lie on 8 waves, 4 of them on s1 w6;
  - the same pairing gains 32 and 25 rides that now last, so on balance the bigger board lasts more often (+19 and +16
    lasting rides);
  - by CLAUDE.md's rule they are regressions all the same, and are reported as such.
- **Together:**
  - agility: unchanged;
  - stability: mixed. More rides last, but 30 paired rides regress, and the quick report has 11;
  - speed over the ground: lower by about 0.3 m/s in the 2 s after the stick, which works against his "the wave gives no
    speed";
  - **no trade is proposed here.** P is a probe board, not a candidate.


## 8. Against the predictions

| prediction | who | result |
| --- | --- | --- |
| V and W at today's place catch no better than K0, and may catch worse | coordinator | **holds**: 2–4 against 3 |
| P gains a little at most | coordinator | **wrong**: +6 over V32 (10 against 4), +7 over K0 |
| none passes C1 | both | **holds** |
| 1. V32/W32 1–6 stands, V30/W30 0–5, median stand speed 12–15.5 km/h | me | **holds** (4, 2, 3, 2; 14.0, 15.1, 14.0, 14.3) |
| 2. V and W within 3 stands; if they differ, W more | me | the first part holds (4 against 2); **the direction is wrong**: V stands more |
| 3. P gains 0–3 over its arm | me | **wrong**: +6 |
| 4. the nose 1–6 cm higher than K0's in the second before the window; the tail within ±3 cm; the angle within ±3° | me | **the nose is wrong**: 1.6–5.5 cm lower on every arm (P 11.6 cm lower). The tail holds (−29 to −32 against −34) and the angle holds (11.0–11.2° against 11.0°) |
| 5. board buoyancy +25–60 N, body buoyancy −25–60 N at 32 L (3 s) | me | **holds** (+39–42 N; −36 to −37 N against C-off) |
| 6. paddling speed within ±0.15 m/s of K0's | me | **holds** (+0.02; P +0.09) |
| 7. the hull gap stays at least 30 / 90 N·m | me | **holds** (40–46 / 119–131) |
| 8. T loses 0–3 stands; median stand speed within 1.5 km/h of 21.0 | me | **V32 wrong**: −5, a cost. W32 holds on speed (22.1) but gains +3, outside my range the other way |
| 9. 28 L not run; standing cost skipped | me | 28 L not run (holds). **The standing cost was not skipped**: P reached 10 K stands |

## 9. Where things are

- This folder:
  - `BRIEF.md`, `REGISTRATION.md`, this file;
  - `tools/`: `statics.ts`, `knobs-env.ts`, `stability-ride-knobs.ts`, `build.sh`, `queue.py`, `turn-queue.py`,
    `same.py`, `catch.py`, `turn.py`;
  - `out/`: the reader outputs.
- Scratch `<scratch>/39m/`:
  - `runs/<arm>/b1/{K,T}/`, `runs/ctl-*`, `runs/flat/`, `runs/turn-{off,P}/{b1,rb1}/A0/`;
  - `rep-quick-off/`, `rep-quick-P/`, `rep-full-off/` and their `.out` files;
  - the jobs files, the queue logs and `bin/`.
