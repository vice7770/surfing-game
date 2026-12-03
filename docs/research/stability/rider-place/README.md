# 3.8y: where the game's surfer stands along the board in a deep turn, against the lab's band

*The builder (Claude Opus 5.5), surfer track, 2026-12-03. Branch `claude/rider-place` from `claude/rail-pull` `08f86a45`
(3.8x with its review) and the brief `e4fc6851`. Registration: `REGISTRATION.md`, pushed 17:09 UTC as `5a6dee24` before any
judged row. Amendment A (17:12 UTC, `acb62c16`/`c7bbf3f9`) came after the lab's off rows and before any bench row. Amendment B
(17:25 UTC, `f31d36ef`/`2238ab71`) came after seed 1's bench rows. A measurement: probes only. Nothing in the game changes,
nothing is served.*

> **Status (17:38 UTC):** done; measured. Every claim is marked [M] measured or [I] inferred.

## 0. The answer

1. **His place is the same in every Compress turn, about 0.23–0.25 m behind mid-length** [M]. His centre of mass sits there,
   2–6 cm ahead of the feet's middle (−0.274 m). That holds in the turns that turn least and most, in the falls, and in the
   turns that last (§3).
2. **The lab's band (G ≥ 0.9) at 5–7 m/s sits 0.05–0.25 m ahead of him** [M]. Its middle is about −0.15 at 6 m/s and −0.10 at
   7 m/s. It is only 0.05–0.25 m wide. With the rider lowered to the game's Compress height, it moves about 5 cm further
   forward (§2.3).
3. **By the registered rule, the game's deep turns mostly fall off the lab's grid** [M]. On b1 the rail first reaches 27.5°
   at 9.5–12 m/s, about the release, or after the board has slowed to 2–3 m/s. Very few frames are at 5–7 m/s. Where a ride
   is on the grid, it is behind the band: 3 rides behind and 1 in, of 37 deep windows on b1; on m8 11 behind, none in.
   **No group differs from another** (§3).
4. **On the extended grid (amendment B; descriptive), at 11–12 m/s no place from −0.35 to +0.05 pulls 0.9** [M]. The steady
   pull there is 0.73–0.88. At 9–10 m/s only the front places pull it (−0.05 to +0.05). At 8–12 m/s nearly every place holds,
   so by "holds" he is in. By "pulls" the band is at the front edge or does not exist. At 4 m/s on 40–45° no place holds, at
   either height [M].
5. **What sets his place: the feet and the balance's pressure target, not the posture or the trim** [M for the terms; I for
   the cause]. The stance point never leaves the feet's middle. The trim held is 0 on every bench ride. The posture adds
   +2 to +6 cm. To sit in the 6–7 m/s band he would need to stand about 0.10–0.15 m further forward. The trim's full reach is
   6.3 cm (§4).
6. **The pull's sag on the bench comes sooner and deeper than the lab's at the matched cells, but the bench does not hold the
   rail** [M for the numbers; I for the comparison]. G from the path through the water is 0.75 → 0.29 → 0.42 at +0.1, +0.25
   and +0.5 s (A0), and 1.08 → 0.36 → 0.81 (U3). The lab at the same cells and place gives 1.06–1.10 → 0.73–0.78 →
   0.77–0.82. Over the same frames G from the yaw rate stays at 1.05–1.11 at +0.25 s: the nose keeps turning while the path
   lags (§5). In the lab, the 0.5 s sag to 0.23–0.65 belongs to the rear places (−0.35 to −0.25). At −0.15 to −0.05 there is
   none at 0.5 s [M].

## 1. The mapping, and its proof on one frame

- **The frame** [M, code]. The board's own frame has z along the board, 0 at mid-length and the tail at −0.889 m
  (L = 1.778). The lab's point rider sits at (0, 0.915, z) in it. The game's pitch ledger gives places from the tail, so
  z = X − 0.889. The feet's middle is at X = 0.615, z = −0.274.
- **The mapping: the rider's centre of mass along the board, `Cz`** (the registered one; §1 of the registration). It is the lab's
  own definition of the rider's place. **The height check** (§2.3) **confirms it** by amendment A's rule: lowering the rider
  from 0.915 to 0.61 m moves the `Cz` band by +0.05 m (median of 3 cells) and the load-line band by +0.12 m. So `Cz` is the
  reading that carries over between heights [M].
- **The proof in the lab** [M] (`out/band-off.out`, the proof row). The payload point (0, 0.915, −0.35), in the world at
  (−0.1233, 0.7399, 14.0691), reads `alongOf` = −0.350000 and `heightOf` = 0.915000. `Cz` − 0.889 = −0.350000. The agreement
  check: the grid's cells at −0.30, −0.15 and 0.00 reproduce 3.8x's 21 published cells exactly, G to 0.001 and the loss
  time to 0.02 s. So the pitch ledger, which this lab turns on, leaves the lab unchanged.
- **The proof in the game** (`out/place-b1-Cz.out` head; `big:s1:w5:compress:left`, tS 1.983) **misses its registered 1e-4**
  [M]:
  - by hand, (x_rider − x_board)·forward(q) + the shape's z gives −0.21779 m;
  - the ledger's `Cz` − 0.889 is −0.22880;
  - the gap is +1.1 cm. It is the same on every frame of the ride, 0.6–1.3 cm, and grows with the board's speed: about two
    substeps × the speed along the board.
  - [I] The ledger books the rider's place within the substep with a lag against the board's pose. So `Cz` is the place to
    within 1.3 cm. The end-of-step place `Ch` is judged beside it (amendment B). It gives the same verdict on every group
    (`out/place-*-Ch.out`, `out/ext-*-Ch.out`); its medians are 0.5–1.1 cm further forward.
- **The load line `Gz`.** In the lab it lies 0.07–0.44 m behind `Cz`: the rider is 0.85 m tall and the board 2–22° nose up.
  In the game's Compress deep windows it lies 4–5 cm **ahead** of `Cz` on b1 and 1–2 cm behind on m8 [M]. The body is 0.51–0.55 m
  over the deck, the board 4–7° nose up, and the board slows in the turn. So the registered `Gz` check against the places' band
  compares unlike quantities (amendment A). It is given in `out/place-GzRaw.out` and decides nothing. Against the load-line
  band it agrees with `Cz` on every group: no group is in (`out/place-*-Gz.out`).

## 2. The band (the lab)

### 2.1 The registered grid, off (`out/band-off.out`) [M]

G after 8 s on the rail (s steady, r ringing; L@t lost t s into the hold). **B** = the places that pull (G ≥ 0.9); **H** =
the places that hold.

| v, rail | −0.35 | −0.30 | −0.25 | −0.20 | −0.15 | −0.10 | −0.05 | 0.00 | +0.05 | B | width | H |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 5, 30 | L@0.98 | L@2.40 | 0.853 | 0.904 | 0.956 | 0.980 | 0.998 | 1.024 | L@1.38 | −0.20..0.00 | 0.25 | −0.25..0.00 |
| 5, 40 | lost | lost | lost | lost | lost | lost | lost | lost | lost | none | 0 | none |
| 5, 45 | lost | lost | lost | lost | lost | lost | lost | lost | lost | none | 0 | none |
| 6, 30 | 0.814 | 0.866 | 0.877 | 0.894 | 0.937 | 0.961 | 0.986 | 1.010 | 1.011 | −0.15..+0.05 | 0.25 | all |
| 6, 40 | L@0.92 | L@2.40 | 1.135 | 0.950 | 0.973 | 1.006 | 1.046 | L@0.87 | L@0.68 | −0.25..−0.05 | 0.25 | −0.25..−0.05 |
| 6, 45 | L@0.85 | L@1.80 | L@1.93 | L@3.07 | 1.091 | 0.808 | L@0.85 | L@0.62 | L@0.52 | −0.15 | 0.05 | −0.15..−0.10 |
| 7, 30 | 0.831 | 0.839 | 0.859 | 0.866 | 0.899 | 0.928 | 0.955 | 0.990 | 0.971 | −0.10..+0.05 | 0.20 | all |
| 7, 40 | 0.807 | 0.824 | 0.875 | 0.897 | 0.917 | 0.964 | 0.987 | 1.025 | L@0.87 | −0.15..0.00 | 0.20 | −0.35..0.00 |
| 7, 45 | L@2.57 | 0.846 | 0.873 | 0.905 | 0.967 | 0.987 | 1.015 | L@0.95 | L@0.63 | −0.20..−0.05 | 0.20 | −0.30..−0.05 |

- **Width:** 0.05–0.25 m where it exists. It is widest at 30° and at 6 m/s × 40°, and only one step wide at 6 m/s × 45° [M].
- **How it moves:**
  - with speed it moves forward: its middle is −0.10 to −0.15 at 5–6 m/s, −0.025 to −0.125 at 7 m/s, and about 0 to +0.05
    at 8–10 m/s (§2.2) [M];
  - with the rail it narrows from 30° to 45°, and the front edge loses first: 0.00 and +0.05 are lost on 40–45° at 6–7 m/s
    [M];
  - behind the band the board loses by spinning in (3.8x's reading); ahead of it the same. [I] The rear loss is the trim too
    nose-high (12–16° in the first half second), the front loss the bow buried (0–5°).
- **The board's pitch over the places that pull,** in the first half second on the rail: 6.8–12.1° at 6 m/s × 40°, 4.8–8.9°
  at 7 m/s × 45° [M].
- **`railWet=on`** (`out/band-wet.out`) [M]: about the same band. It is 5 cm wider at 7 m/s × 40–45°. At 6 m/s × 45° no place
  pulls (only −0.10 holds, at 0.860).

### 2.2 The grid extended (amendment B; descriptive; `out/band-all.out`) [M]

| v | B at 30° / 40° / 45° | steady G, −0.25 → +0.05, at 40° |
| --- | --- | --- |
| 4 | none / none / none (nothing holds) | lost |
| 8 | −0.05..+0.05 / −0.10..+0.05 / −0.10..0.00 | 0.81 → 0.98 |
| 9 | +0.05 / −0.05..+0.05 / −0.05..+0.05 | 0.78 → 1.01 |
| 10 | none / +0.05 / 0.00..+0.05 | 0.80 → 0.92 |
| 11 | none / none / none | 0.75 → 0.87 |
| 12 | none / none / none | 0.75 → 0.80 |

At 8–12 m/s every place holds, except the rearmost one or two at 45° (−0.35 at 8–9 m/s; −0.35 and −0.30 at 12 m/s) [M].

### 2.3 The height check (registered §7; `out/band-low.out`, `out/band-low-all.out`) [M]

The point rider at 0.61 m (the deck, 0.068, plus the A0 deep windows' median `hC`, 0.542):

| v, rail | B at 0.915 m | B at 0.61 m | load-line band, 0.915 → 0.61 |
| --- | --- | --- | --- |
| 5, 40 | none | −0.20..−0.05 | none → −0.465..−0.140 |
| 6, 40 | −0.25..−0.05 | −0.15..0.00 | −0.571..−0.125 → −0.326..−0.036 |
| 6, 45 | −0.15 | −0.20..−0.05 | −0.433..−0.335 → −0.417..−0.113 |
| 7, 40 | −0.15..0.00 | −0.10..+0.05 | −0.348..−0.023 → −0.220..+0.044 |

- The middles move +0.075, +0.025 and +0.05 m read as `Cz`, and +0.17, +0.12 and +0.10 m read as `Gz`. The medians are +0.05
  against +0.12. By amendment A, `Cz` carries over [M].
- Lowered, the rider holds 5 m/s on 40° (−0.20..−0.05) and on 45° (−0.10 only). At 8–12 m/s the pull drops by 0.05–0.10 at
  most places (by up to 0.10), and the band shrinks to the front edge or vanishes [M].
- At 4 m/s × 30° the lowered rider holds at −0.15..−0.05 (G 0.85–0.97). At 4 m/s on 40–45° nothing holds [M].

## 3. Where he sits: in or out (`out/place-*.out`, `out/ext-*.out`, `out/low-*.out`)

### 3.1 The reruns equal the saved rows (`out/same.out`) [M]

b1 and m8, A0 and U3, seeds 1–3: 12 of 12 files equal 3.8u's saved rows on every field. That is 169,174 rows of the kept scripts
(f, o, w, b, r, tw, stand, summary); the `p` row is the only addition.

### 3.2 The registered read (the 5–7 m/s grid, `Cz`, band B)

| bench, arm | steered | deep window | in | behind | ahead | no band | off grid | shallow | median z |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| b1 A0 | 36 | 17 | 0 | 2 | 0 | 0 | 15 | 19 | −0.239 |
| b1 U3 (= P) | 36 | 20 | 1 | 1 | 0 | 0 | 18 | 16 | −0.234 |
| m8 A0 | 26 | 18 | 0 | 5 | 0 | 3 | 10 | 8 | −0.250 |
| m8 U3 (= P) | 26 | 19 | 0 | 6 | 0 | 2 | 11 | 7 | −0.251 |

- **By the registered rule he sits outside the band** in every group that has an on-grid ride. Of 20 on-grid rides, 1 is in,
  14 are behind it (by a median 0.03–0.13 m past the margin) and 5 have no band (5 m/s × 40–45°) [M].
- **No group differs from another** [M]. Each group's median z lies in −0.21 to −0.25:
  - (a) the turns that turn least: −0.250 (A0), −0.236 (U3);
  - (b) those that turn most: −0.238, −0.249;
  - (c) the falls after the release: −0.225, −0.213 (b1); −0.248, −0.246 (m8);
  - (d) the turns that last: −0.243, −0.249.
  - The shares in are 0 or 1 ride everywhere. Neither registered difference (0.25 in share and 0.025 m in z) is met.
- **Most turns never reach 27.5° of rail while standing** [M]. On b1, 12 of 15 lasting A0 turns and 11 of 17 lasting U3 turns
  stay under it, at 15–27°. On m8, no ride lasts its 8 s.
- **Where the deep windows are** [M]:
  - b1: at 9.5–12 m/s at about the release; or after a wave fall's slowing, at 0.3–3 m/s.
  - m8: at 2–5 m/s, 40–60° of rail, 1.8–4.9 s after the stand. This is the roll-over at the slow end after the turn.
- **At the falls** (fellAt − 0.5 to − 0.25 s) [M]:
  - b1: 9 A0 and 7 U3 balance falls after the release. 6 and 2 of them are shallow (rail < 27.5° at 6–12 m/s); the other 3
    and 5 are off the grid. None is on it.
  - m8: 12 and 13 falls. 5 in each are shallow. Of the rest, 2 and 4 are behind, 0 and 1 have no band, and 5 and 3 are off the
    grid. None is in.

### 3.3 The same rule on the extended grid (amendment B; descriptive)

- **b1** (`out/ext-b1-Cz.out`):
  - A0: 0 in, 4 behind, 6 no band, 7 off the grid;
  - U3: 0 in, 5 behind, 9 no band, 6 off the grid.
  - "No band" means mostly 10–12 m/s, where no place pulls 0.9 or only +0.05 does.
  - Against H (holds): 9 of 10 and 12 of 14 on-grid rides are in.
- **m8:** 5 behind and 8 no band (4 m/s) in each arm [M].
- **Against the band at the game's height** (`out/low-b1-Cz.out`), the same picture: no group in; the on-grid ones behind by a
  median 0.14–0.25 m [M].
- [I] So in the fastest deep turns (11–12 m/s) his place is not what keeps the pull under 0.9: no place does better than 0.88
  there. At 9–10 m/s only the front edge reaches it.
  In the slower ones (5–7 m/s) he stands 0.05–0.15 m behind where the board pulls a real cutback's G.

## 4. What sets his place (`What sets his place` tables) [M]

Medians in the deep window, b1 A0 (U3 in brackets; m8 last):

| term | b1 A0 [U3] | m8 A0 [U3] |
| --- | --- | --- |
| `Cz` (his place) | −0.239 [−0.234] | −0.250 [−0.251] |
| the stance point against the feet's middle (`Sz` − 0.615) | 0.000 [0.000] | 0.000 [0.000] |
| the body over the stance point (`Cz` − `Sz`, the posture) | +0.035 [+0.040] | +0.024 [+0.023] |
| the feet's pressure against the stance point (`Nz` − `Sz`) | +0.076 [+0.074] | +0.007 [0.000] |
| the trim held | 0 [0] | 0 [0] |
| the load line `Gz` | −0.196 [−0.194] | −0.267 [−0.265] |
| height over the deck `hC` | 0.545 [0.538] | 0.549 [0.546] |
| pitch to the surface | +7.1° [+6.9°] | +15.4° [+16.5°] |
| the planing pressure's centre `Lz` | −0.174 [−0.178] | −0.252 [−0.259] |
| `Gz` − `Lz` | −0.015 [−0.024] | −0.023 [−0.017] |

- **The feet set it** [M, code and rows]:
  - `stanceFeet` puts the rear foot 0.30 m from the tail and the front foot 0.93 m, so their middle is at −0.274.
  - The stance point `Sz` never left that middle on any deep-window frame.
- **The balance's pressure target sets the rest** [M, code]:
  - The new surfer's pitch ankle aims the feet's pressure at the middle plus the trim's target (`standingBody.prepare`'s
    `offset = asin(cop / L)`, with `cop` = trim × TRIM_PRESSURE × half the feet's span).
  - With no trim held, that is the middle. The body then hangs on the effective gravity through it.
  - The posture (Compress) adds only +2 to +6 cm.
- **The trim's range cannot reach the band** [M, code; I for the reach]:
  - Full forward trim moves the target 6.3 cm (0.2 × 0.315 m). That would put him at about −0.17 to −0.18.
  - That is at the 6–7 m/s band's rear edge at the game's height (−0.20 to −0.10), not in its middle (about −0.07 at 6–7 m/s
    × 40–45°).
- **The pressure's centre follows him** [M]: the load sits 1.5–2.4 cm behind it (`Gz` − `Lz`). So the board trims under him,
  as a planing hull does. The trim to the surface is 6.9–7.1° on b1 and 15–16.5° on m8's slow deep windows. That is flatter than
  the lab's pulling places on b1's few on-grid frames, and nose-higher than them on m8.

**Designs for a later round (not built)** [I]:
1. **Weight forward in the carve.** While the rail is past about 25° and the stick is held, the pressure target moves forward
   about 0.10–0.15 m. That is a larger TRIM_PRESSURE in the turn (about 0.5–0.7 against 0.2), or an automatic forward trim
   tied to the rail. It puts him in the 6–7 m/s band at the game's height. Its gate is the lab's front edge: 0.00 to +0.05 is
   lost on 40–45°, so the shift must stop short of it.
2. **The stance moved forward,** with the rear foot about 0.40 m from the tail. Every stance and the straight ride change
   with it, so it is riskier than 1. It is listed only for completeness.

Neither design helps much in the fastest deep turns. At 11–12 m/s no place in the grid pulls 0.9, and at 9–10 m/s only the
front edge does (§2.2). There the gap is mostly 3.8x's vertical rows, not the place.

## 5. The pull's sag on the bench (registered §6; descriptive, [I] on a wave)

b1 Compress turns with a deep window, G after the rail first reaches 27.5° (`out/ext-b1-Cz.out`, last tables) [M]:

| after | A0: n, G path median [IQR], G yaw | U3: n, G path median [IQR], G yaw | the rail (A0 / U3) | the lab at the matched cell and place (A0 / U3) |
| --- | --- | --- | --- | --- |
| +0.1 s | 17, 0.75 [0.30, 1.24], 0.36 | 19, 1.08 [0.33, 1.27], 1.13 | 35° / 34° | 1.06 / 1.10 |
| +0.25 s | 13, 0.29 [−0.36, 1.01], 1.11 | 18, 0.36 [0.11, 1.31], 1.05 | 34° / 33° | 0.78 / 0.73 |
| +0.5 s | 5, 0.42, 0.71 | 7, 0.81, 1.19 | 13° / 18° | 0.77 / 0.82 |
| +1.0 s | 3, 1.44, 0.92 | 7, 1.05, −0.29 | 5° / 4° | 0.77 / 0.77 |

- **The bench's trough comes at about +0.25 s** (0.29–0.36), sooner and deeper than the lab's at the same cells and place
  (0.73–0.78) [M]. Over the same frames the yaw-rate G is 1.05–1.11 [M]. [I] So the nose keeps turning while the path lags.
  The slip grows, as in the lab's lost cells, where the yaw runs ahead of the path.
- **The bench does not hold the rail.** By +0.5 s it is down to 13–18° (most windows start at the release), so the late
  columns are not the lab's held-rail sag [M].
- **The lab's 0.5 s sag belongs to the rear places** [M]. At 6–7 m/s × 40–45° G at 0.5 s is 0.23–0.71 for −0.35 to −0.25.
  For −0.15 to −0.05 it is 0.92–1.42.
- **The advisor's G at the falls** (0.28–0.53, 3.8w) is about the size of the bench's +0.25 s trough [I].

## 6. Predictions against results

| prediction | result |
| --- | --- |
| Q1: 6 m/s × 40–45° band 0.05–0.15 m wide, middle −0.20 to −0.10 (p 0.6) | half: 45° 0.05 m at −0.15 ✓; 40° 0.25 m at −0.15 ✗ (wider) |
| Q2: 5 m/s × 40–45°, no place pulls (p 0.7) | ✓ (at 0.915 m; at 0.61 m, 40° pulls at −0.20..−0.05) |
| Q3: `Cz` in −0.30..−0.20, behind on most on-grid rides (p 0.55) | ✓ (−0.213..−0.251; 14 of 20 on-grid rides behind, 1 in, 5 no band) |
| Q4: `Gz` behind `Cz` (p 0.6) | ✗ on b1 (4–5 cm ahead); ✓ on m8 (1–2 cm behind) |
| Q5: the bench's G sags at about 0.5 s (p 0.4) | ✗: its trough is at 0.25 s, and the rail is let go by 0.5 s |

## 7. Controls

| control | result |
| --- | --- |
| The reruns = 3.8u's saved rows | 12 of 12 files, every field, 0 differing rows (`out/same.out`) [M] |
| The lab = 3.8x's published cells, with the pitch ledger on | 21 of 21 cells, G to 0.001 and the loss time to 0.02 s [M] |
| The lab's place read the game's way | the proof row: `alongOf` = z to 1e-6 [M] |
| The game's place by hand | 0.6–1.3 cm off the ledger's `Cz`, growing with speed (§1) [M]; the verdicts the same with either |
| The height check's runs repeated inside the low grid | 36 of 36 cells identical [M] |
| No game code changed | `git diff 08f86a45 -- src scripts` is empty; only probes and readers were added [M] |

## 8. For Vicente

- I measured where the surfer stands along the board when he turns, and compared it with the test board's best place.
- He always stands at the same place, a little behind the board's middle, over the middle of his feet. Leaning or
  crouching moves him only 2–6 cm.
- In a turn at 18–25 km/h on a deep rail, the test board pulls hard only when the weight is 10–15 cm further forward than
  where he stands.
- Most of his deep turns happen faster, at 35–43 km/h. There the test board pulls less wherever he stands, and only with the
  weight right at the front does it reach a real cutback's pull.
- Your W/S trim can move his weight about 6 cm. That is not enough to reach the good place.
- A later round could move his weight forward while he carves, only during the turn. Nothing was built.
- Nothing in the game changed. Nothing is ready to ride.

## 9. The edits How the Surfer Moves needs (the page lives on `claude/ride-everything`)

1. **"What goes wrong in Compress and Crouch (measured)",** after the 3.8x item, a new item **3.8y: where he stands in a
   deep turn:**
   - he stands about 0.23–0.25 m behind the board's middle, over the middle of his feet, in every turn and every fall; the
     posture moves him 2–6 cm and the trim is not used;
   - on a 40–45° rail at 5–7 m/s the board pulls a real cutback's G (≥ 0.9) only with the weight 0.05–0.25 m further forward
     (a band 0.05–0.25 m wide), and the game's surfer is behind it;
   - most of his deep rails come at 9.5–12 m/s, where no place pulls 0.9 (G 0.74–0.88), or after the board slows to 2–5 m/s;
   - the test board's half-second sag belongs to a weight set too far back.
2. **"Where the turn comes from":** one line: where the rider's weight sits along the board decides whether a deep rail
   holds at 5–7 m/s; the game puts it at the feet's middle (`stanceFeet`, the pitch ankle's pressure target), and W/S moves it
   at most 6.3 cm (TRIM_PRESSURE).
3. **The trim (W/S) entry,** if the page names TRIM_PRESSURE: add "3.8y: the full trim's 6.3 cm does not reach the place where
   a deep 6–7 m/s rail pulls hardest (about 0.10–0.15 m forward of his place)."
4. **"What is open":** add **3.8y**: "measured; his place is behind the deep-rail band at 5–7 m/s; a weight-forward-in-the-carve
   design is named, not built."
- No function or line the page names moved: `src/` is unchanged on this branch since 3.8x.

## 10. What is his to decide

- Whether the next round builds "weight forward in the carve" (§4, design 1), behind an off-by-default switch, judged by
  rule 9.
- Nothing is offered for a ride. No default changes.

## 11. What is not done

- **The game-frame proof missed its registered 1e-4 m.** The ledger's `Cz` lags the end-of-step place by 0.6–1.3 cm. The
  cause is inferred (the substep at which it is booked), not traced in the code.
- **The registered 5–7 m/s grid misses most of the game's deep windows.** The 4 and 8–12 m/s reads are amendment B's, written
  after seed 1's rows.
- **m8 has no turn that lasts,** so group (d) is empty there.
- **The bench's sag is read on a rail the rider lets go.** No bench run held the rail.
- The `railWet=on` arm was not carried to the bench (the game's plumbing is not on this branch).
- The advisor was not consulted.

## 12. Where everything is

- **This folder:** `BRIEF.md`, `REGISTRATION.md` (§10 amendment A, §11 amendment B), `README.md`, `jobs.txt`,
  `place-probe.ts` (the probe), `lab/place-lab.ts` (the lab), `tools/` (`build.sh`, `queue.py`, `same.py`, `band.py`,
  `place.py`), `out/`.
- **Scratch** (`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38y/`):
  - `runs/{b1,m8}/{A0,U3}/`;
  - `lab/` (`off`, `wet`, `ext`, `all`, `low*`, and the band JSON files);
  - `bin/` (bundles built from `5a6dee24`), `queue.log`, `smoke/`.
- **Recompute** (from `tools/`, with A the scratch folder):
  - `python3 -I same.py`;
  - `python3 -I band.py $A/lab/off.jsonl --check --json $A/lab/band-off.json`;
  - `MAP=Cz DETAIL=1 python3 -I place.py $A/lab/band-off.json b1 m8`;
  - the extended read with `GRID=ext LAB=$A/lab/all.jsonl` and `band-all.json`;
  - the lowered rider with `low-all.jsonl` and `band-low-all.json`.

## 13. The coordinator's review

*Claude Opus 5.5, coordinator, surfer track, 2026-12-03, written from 17:40 UTC.*

**Verdict: accepted as measured.** The game's surfer stands about 0.21–0.25 m behind the board's middle in every deep turn. That is
behind the band where a deep rail holds at 5–10 m/s.

### 13.1 What I checked

- **The stance, in the code.** `riderPosture.stanceFeet` puts the rear foot at −L/2 + 0.30 and the front foot 0.63 m ahead of it.
  Their middle is −0.274 m for this 1.778 m board, as the README says.
- **The rerun's equality control** (`out/same.out`): b1 and m8, A0 and U3, seeds 1–3, ALL EQUAL. The last files show 0 rows
  differing.
- **The band** (`out/band-off.out`) agrees with 3.8x where they overlap. At 6 m/s on 40°:
  - −0.30 is lost;
  - −0.15 holds at G 0.973;
  - 0.00 is lost.
  At 6 m/s on 45° only −0.15 holds (G 1.091).
- **The place read** (`out/place-b1-Cz.out`): b1 A0's median place over the 36 steered rides is −0.239 m. In each group the
  median is −0.225 to −0.250.

### 13.2 Caveats the builder states, which I accept

- **The game-frame proof** misses the registered 1e-4 by 1.1 cm: −0.2178 by hand against −0.2288 from the ledger.
  - The builder infers a booking lag inside the substep.
  - Every verdict is the same with `Ch` or `Cz`, and 1 cm is small against a band 0.05–0.25 m wide.
- **Most deep windows fall outside the registered 5–7 m/s grid.**
  - b1 reaches 27.5° of rail at 9.5–12 m/s.
  - m8 reaches it at 2–5 m/s, 40–60°: the slow-end roll-over.
  - So the in-or-out read rests on 20 on-grid rides. Amendment B's grid, which extends past them, is descriptive and was written after
    seed 1's rows.

### 13.3 What I take from it

1. **The deep carve is lost behind the band** at 6–10 m/s. [M in the lab; M for his place; I for the link]
   - The band moves forward with speed:
     - about −0.20 to 0.00 m at 5–6 m/s;
     - about −0.15 to +0.05 m at 7 m/s;
     - about 0 to +0.05 m at 8–10 m/s, descriptive.
   - He stands at about −0.24 m with the trim at 0. Full forward trim reaches only about 6 cm.
2. **The slow-end roll-over is outside every band.** At 2–5 m/s on 40–60° of rail no place holds.
   - [I] That is the physical slow end the water-physics advisor described. Where "Physics decides" ends and rule 5 begins is his call.
3. **The next design follows from 1: weight forward in a carve.** While the rail is deep, move the feet's pressure target forward
   toward the band, short of its front edge.
   - The feet's span allows it: the front foot is at +0.041 m.
   - Whether it should act on its own, as rule 13's sink does, or by his trim, is his call for the ride. A switch tests it first.

— Claude (*coordinator, surfer track*), 2026-12-03
