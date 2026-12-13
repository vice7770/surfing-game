# 3.9u, phase 1: where the speed goes through and after a turn (the checkpoint)

**Claude (Fable 5.2, xhigh), the round's designer. 2026-12-13, 13:53 UTC.**

Probes and readers only. Nothing under `src/` or `scripts/` changed. No browser, no server, no GPU. The work order is
[BRIEF.md](BRIEF.md). This is the phase 1 hand-back: the diagnosis and its tables. No option is designed here.

**How to read the numbers.**
- **[M]** measured from this round's rows. **[C]** computed from them or from the game's constants. **[I]** inferred.
- **The input:** his address of today (the brief's), the Canyon, Big waves on `vb`, seeds 1–5, 12 periods a seed, 8 s a
  ride. Every rider rides his way: Compress from 0.2 s after the stand, the trim forward from the stand (released at
  4.4 m/s through the water), the stick centred whenever the script lets go.
- **tS** is seconds since the first standing step. Speeds are horizontal and through the water, m/s, unless "over the
  ground" is said (that is the HUD's speed). km/h = m/s × 3.6.
- **Ahead of the crest** is the level distance from the crest toward the beach, along the wave's travel. **The band** is
  2–6 m ahead of the crest.
- **The budget** is the energy of board and rider over the ground, read as m/s² of their speed (`tools/rows.py`):
  gravity (+ when they go down), the wave's push (the moving water's work on the board: its rise and its flow), and each
  drag (the work through the water).
- Medians with their counts, unless a mean is said. A ride that falls drops out of the later moments.

## 0. The diagnosis

1. **After a turn he loses the speed where the turn leaves him, far more than in the turn itself** [M].
   - With no stick, the board is at 10.6 m/s at tS 2, 8.1 at 4 s and 4.6 at 6 s. Over the ground, the HUD's speed, that
     is 38, 28 and 15 km/h.
   - A 1 s turn (22–25° of nose) is 0.15–0.26 m/s slower than the straight ride on the same wave 1 s after the
     release, and no slower 4 s after.
   - A 2 s turn (60–76° of nose) is 1.0–1.4 m/s slower 1 s after the release. Between tS 2 and tS 4 it loses
     3.7–4.8 m/s. The straight ride loses 2.5 of that on the same waves. So about a third of what a full turn loses
     is the turn's own price, and two thirds is the place.
2. **The place: he is on the part of the wave that drives him for 1.25 s of the ride** [M].
   - He stands 2.7 m ahead of the crest, leaves the band 1.25 s later, and is 9 m ahead at 2 s, 12.5 m at 3 s and 14 m
     at 4 s.
   - In the band the wave gives 2.2–2.5 m/s² and the drag takes 1.2–1.3.
   - Past 9 m the wave gives 0.2–0.4 and the drag takes 2.0–2.3. He loses 1.8 m/s every second there.
   - The board outruns the crest until about tS 4.7. Then the crest closes from 14 m away, and he is at 4.6 m/s by
     6 s.
3. **No term in the board's ledger is new** [M]. Hull pressure, friction and the fins are as 3.9f found them. The slide's
   drag is 0.00–0.02 m/s² straight and at most 0.2 in the deepest carves. The body in the water is 0.00 straight and up
   to 0.2 in carves. The rider's own work takes 0.1–0.2 m/s² while the board carves and nothing otherwise.
4. **The turn's own price is the hull on its rail** [M]. On 35° of rail or more the drag is 2.8–3.3 m/s² at 8–11 m/s,
   against 1.6–1.8 with the board flat. The water meets the bottom at 9–11° there, against 4–5.6°, under 1.3–1.5 times
   the load.
   - The most the wave gives anywhere is 2.2–2.5 m/s². So a deep carve loses speed everywhere on this wave, and a carve
     on 20–35° of rail (2.1–2.3 m/s²) only breaks even inside the band [C from M].
5. **The turn is slow, as the record says** [M]. From the stick at full lock the nose has turned 45° after 1.9–2.2 s, and
   the course keeps pace with the crest after 1.9–2.1 s. A measured real bottom turn is 99° in 0.96 s.
6. **Coming back, the board is too slow to ride** [M] ([out/p1-back.md](out/p1-back.md)).
   - Of 30 S-line rides, 21 run 9 m or more ahead. 4 come back within 6 m of the crest, at 2.8 m/s, and all 4 fall
     within 2 s.
   - The 2 s turn brings 11 of 60 back, at 4.4–4.5 m/s; all 11 fall within 2 s. The climb drive brings 9 of 30 back, at
     4.9 m/s; 8 fall within 2 s.
   - At 4 s and at 6 s, no ride on any drive is within 6 m of the crest at 8 m/s or more.
7. **Against real surfers he is not slow in the turn. He is slow after it** (§7). He enters his turn at 8.4–10.4 m/s,
   where the measured real bottom turn is made at 7.3. One second after a 2 s turn he is at 5.6–6.7 m/s; the real
   rider makes his next turn at 6.7, and keeps doing so.
8. **The gap sits in closed levers and in the wave** (§7).
   - Where the turn is made and where it ends: the first turn's timing. Closed.
   - Staying on the band once there: the held line. Closed.
   - What the face pays back for a carve: its steepness, 17–19° against a pocket of 35° or more. The wave.
9. **No fresh lever of the size of his complaint** (§8). The one rider-side term outside the closed list, the heading
   at the stand, was measured: an angled start falls twice as often in its first 2 s and keeps no speed near the wave.
   The other levers outside the closed list are worth 0.1–0.5 m/s each, or were tried.

**What I ask of you is in §9.**

## 1. What was run

- **The probe** is [turn-probe.ts](turn-probe.ts): 3.9h's climb probe (itself 3.9q's `sline-probe.ts` of `claude/held-line`
  31718979), copied, with `frontPump` and `climbUnder` added to the keys it passes to the rider, so that his address of
  today reaches the rider whole. A second commit adds the angled start of §8.1. Every other script and row is the
  original's.
- **The drives** (the test riders' sticks; nothing holds, pushes or turns the board but the game's own rider):
  - `hisway`: no stick. The straight ride.
  - `hisway:left`, `hisway:right`: the stick at full lock from 1 s after the stand, for 1 s (run T1) and for 2 s (T2),
    then centred. Each is read as "open" (toward the side the S-line calls open on that wave) or "shut".
  - `hisway:rev`, `hisway:revR`: 1 s one way, then 1 s the other. The second turn is read ("rev2").
  - `hisway:sline`: 3.9q's S-line. The stick toward the open side from 0.5 s, the turn down 1.2 s after the board
    passes below a fifth of the face, then centred until it is low again.
  - `hisway:climb`: 3.9h's climb drive.
- **The rides:** 30 stand on each script of T1 and 30 on each of T2. The turn's moments are its start (the stick), its apex
  (the deepest rail toward the stick, up to 0.5 s after the release), its exit (the release, or the stick's reversal on
  the S-line) and 1, 2 and 4 s after the exit.
- **The sea is not the older benches'.** `canyonMiddle=shifted` moved it (3.9t's gate A). Against 3.9h on the older sea:
  the stand is at 4.9 m/s through the water and 2.7 m ahead of the crest (5.7 and 2.8); tS 2 is at 10.6 m/s and 9.1 m
  ahead (10.7 and 9.7); the band still rises 2.0–2.2 m/s on 17–19° (2.2 on 18–19°) [M].
- **The stability "before"** is the orchestration's, not mine: a quick `npm run report:stability` on his build 8f7c26f4
  at 12:33–12:43 UTC found 0 regressions and 0 improvements against `baseline-quick`. tw-catch: 11 of 11 balance falls,
  with `compress:straight` and `hisway` lasting 5 s. tw-ride: 13 of 13 balance falls, none lasting 5 s.
- **Wall time and processes:** 15 game processes of 12–15 min each, from 12:51 to 13:49 UTC. At most 4 at once, all
  under `nice -n 15`. 450 rides stood: 210 on T1, 60 on T2 and 180 on the angled start (TA, §8.1).

## 2. The controls

[out/p1-controls.md](out/p1-controls.md), [out/p1-control-sline.txt](out/p1-control-sline.txt).

| control | result |
|---|---|
| One sea: T2's `hisway:left` and `hisway:right` rows equal T1's before the 1 s stick's release (tS < 1.99 s) | HOLDS: 60 rides in both; 25,711 of 25,711 rows equal |
| The new bundle changes no old script: `hisway:sline` in the angled-start run (TA) equals T1's, row for row | EQUAL on all five seeds (5,566–13,664 rows a seed) |
| The pair's momentum closes: \|R\| / (M g) over every standing step of T1 | median 0.0004, q90 0.0087, over 51,485 steps |
| The energy budget's residual, which is the rider's own work and the sampling error | mean +0.003 m/s², mean size 0.20, q90 of the size 0.44, over 51,485 steps. The size is the lean's own exchange (§5) |
| No game code: `git diff 89a64dc0 -- src scripts` | empty |

## 3. The speed and the place at each moment of the turn [M]

[out/p1-turns.md](out/p1-turns.md). Each cell: the turns standing then; the speed through the water and over the
ground, m/s; metres ahead of the crest; the height on the face (0 the trough, 1 the crest); the nose from the wave's
travel toward the stick, deg.

| group | turns | start | apex | exit | +1 s | +2 s | +4 s |
|---|---|---|---|---|---|---|---|
| S-line 1st turn (open) | 28 | 28; 6.44, 8.45; 3.6; 0.71; -1 | 11; 9.63, 9.01; 10.7; 0.02; 48 | 11; 9.63, 9.39; 10.6; 0.02; 38 | 8; 7.75, 7.54; 9.9; 0.04; 43 | 5; 6.26, 6.24; 10.2; 0.06; 34 | 0 |
| S-line later turns up | 9 | 9; 7.55, 7.30; 9.8; 0.03; 30 | 4; 5.77, 6.00; 9.1; 0.12; 60 | 4; 6.26, 6.27; 10.0; 0.08; 45 | 3; 2.63, 3.39; 7.6; 0.22; 61 | 0 | 0 |
| S-line turns down | 15 | 15; 9.29, 8.93; 10.6; 0.07; -40 | 11; 7.99, 7.69; 9.8; 0.12; -37 | 11; 7.60, 7.34; 9.7; 0.09; -32 | 5; 6.33, 6.35; 10.2; 0.07; -39 | 3; 5.39, 5.66; 8.5; 0.17; -64 | 0 |
| T1 1 s turn, open | 27 | 27; 8.64, 10.19; 4.9; 0.50; -1 | 27; 10.09, 10.40; 10.2; 0.08; 14 | 23; 10.37, 10.41; 9.1; 0.10; 8 | 17; 9.13, 9.30; 11.2; 0.05; 21 | 17; 7.93, 7.73; 11.8; 0.03; 25 | 13; 4.59, 4.58; 11.0; 0.04; 20 |
| T1 1 s turn, shut | 27 | 27; 8.64, 10.19; 4.9; 0.50; 1 | 27; 10.44, 10.53; 10.2; 0.08; 16 | 22; 10.51, 10.41; 9.2; 0.08; 8 | 16; 9.04, 8.73; 11.1; 0.03; 26 | 16; 7.51, 7.11; 11.9; 0.04; 26 | 11; 4.48, 4.65; 9.9; 0.04; 22 |
| T2 2 s turn, open | 27 | 27; 8.64, 10.19; 4.9; 0.50; -1 | 27; 8.56, 9.25; 10.7; 0.03; 19 | 13; 9.00, 8.71; 11.3; 0.06; 38 | 12; 6.65, 6.70; 8.8; 0.11; 59 | 5; 7.81, 7.77; 9.9; 0.04; 33 | 3; 5.54, 5.31; 9.4; 0.07; 29 |
| T2 2 s turn, shut | 27 | 27; 8.64, 10.19; 4.9; 0.50; 1 | 27; 8.43, 9.29; 10.3; 0.04; 30 | 11; 8.96, 8.36; 11.6; 0.04; 48 | 9; 5.63, 5.41; 7.5; 0.15; 76 | 5; 4.35, 5.28; 5.1; 0.38; 36 | 1; 2.72, 5.16; 8.1; 0.05; 31 |
| rev2 (2nd turn), open | 22 | 22; 10.51, 10.41; 9.2; 0.08; -8 | 22; 8.98, 8.70; 11.3; 0.01; -12 | 19; 9.01, 8.21; 11.2; 0.01; -10 | 17; 7.40, 6.90; 12.5; 0.02; -5 | 17; 5.41, 5.38; 11.2; 0.01; -6 | 6; 3.27, 4.36; 10.4; 0.04; 12 |
| rev2 (2nd turn), shut | 23 | 23; 10.37, 10.41; 9.1; 0.10; -8 | 23; 9.08, 9.21; 11.5; 0.02; -5 | 16; 9.09, 8.65; 11.4; 0.04; -5 | 14; 7.57, 7.07; 12.7; 0.02; 1 | 12; 5.56, 5.33; 12.6; 0.00; -2 | 4; 5.02, 4.51; 13.2; 0.03; -7 |
| straight (1 s clock) | 30 | 27; 8.64, 10.19; 4.9; 0.50; 1 | 0 | 23; 10.58, 10.45; 9.1; 0.07; -0 | 23; 9.54, 9.57; 12.5; 0.01; 1 | 23; 8.06, 7.72; 14.1; 0.03; 0 | 19; 4.56, 4.10; 13.6; 0.01; 2 |

- **The first turns start on the band and end at the foot.** The stick comes on 3.6–4.9 m ahead of the crest. The
  release finds the board 9–11.6 m ahead, on 0.02–0.10 of the face.
- **The later turns are all made at the foot,** 9–11.5 m ahead, on 0.01–0.12 of the face.
- **Each turn against the straight ride on the same wave** ([out/p1-cost.md](out/p1-cost.md)), the turn less the
  straight ride, through the water:

| group | at the exit: speed through the water, m/s; over the ground; the nose's turn, deg | 1 s after | 2 s after | 4 s after |
|---|---|---|---|---|
| S-line 1st turn (open) | -0.15; 0.00; 38 (11) | -0.51; -0.43; 43 (8) | -0.52; -0.29; 33 (5) | – |
| S-line later turns up | -0.17; -0.20; 14 (4) | -1.37; -0.17; 31 (3) | – | – |
| S-line turns down | -0.42; 0.11; 3 (11) | -0.18; -0.37; -2 (5) | 0.27; 0.49; -28 (3) | – |
| T1 1 s turn, open | 0.09; 0.10; 9 (22) | -0.15; -0.07; 22 (17) | -0.14; -0.02; 26 (17) | 0.06; 0.28; 21 (12) |
| T1 1 s turn, shut | 0.09; 0.09; 8 (22) | -0.26; -0.16; 25 (16) | -0.17; -0.11; 26 (16) | 0.06; 0.07; 26 (11) |
| T2 2 s turn, open | -0.18; -0.04; 40 (13) | -0.96; -0.42; 60 (12) | -0.70; -0.10; 31 (5) | -0.10; 0.71; 27 (3) |
| T2 2 s turn, shut | -0.27; -0.11; 49 (11) | -1.43; -1.11; 76 (9) | -1.57; -0.53; 36 (5) | -1.76; 0.87; 29 (1) |
| rev2 (2nd turn), open | -0.33; -0.31; -7 (19) | -0.42; -0.39; 0 (17) | -0.50; -0.35; -0 (15) | -0.30; -0.14; 20 (5) |
| rev2 (2nd turn), shut | -0.29; -0.24; 1 (16) | -0.25; -0.36; 9 (14) | -0.35; -0.42; 5 (12) | -0.08; -0.07; -0 (4) |

- **Falls** ([out/p1-falls.md](out/p1-falls.md)), within 2 s and 4 s of the stand, and by 8 s:

| variant, script | rides that stood | falls within 2 s of the stand | within 4 s | by 8 s | balance falls by 8 s | under 6 m/s at the fall (stalls) | speed through the water 0.25 s before the fall, m/s (p50) | fall, s after the stand (p50) |
|---|---|---|---|---|---|---|---|---|
| T1 `hisway` | 30 | 7 | 7 | 25 | 23 | 25 | 2.57 | 6.33 |
| T1 `hisway:climb` | 30 | 8 | 21 | 29 | 29 | 17 | 5.58 | 2.43 |
| T1 `hisway:left` | 30 | 8 | 14 | 27 | 27 | 20 | 3.28 | 2.67 |
| T1 `hisway:rev` | 30 | 8 | 13 | 28 | 27 | 22 | 2.99 | 5.11 |
| T1 `hisway:revR` | 30 | 7 | 16 | 28 | 28 | 19 | 3.58 | 3.02 |
| T1 `hisway:right` | 30 | 7 | 13 | 26 | 25 | 20 | 3.19 | 3.53 |
| T1 `hisway:sline` | 30 | 8 | 22 | 30 | 30 | 15 | 6.24 | 2.47 |
| T2 `hisway:left` | 30 | 8 | 21 | 30 | 30 | 16 | 5.48 | 2.35 |
| T2 `hisway:right` | 30 | 7 | 18 | 27 | 27 | 15 | 5.61 | 2.35 |

  The falls within 2 s are nearly all slow stands, with or without a stick: 7 of the 14 rides that stand under 4.8 m/s
  fall by 2.1 s on the straight ride too.

## 4. The turn speed [M]

[out/p1-turns.md](out/p1-turns.md). The nose's turn is toward the stick, from the heading at the stick. t15, t30 and
t45 are the seconds from the stick to that much turn, over the turns that reach it. t_k is the seconds from the stick
to the first step whose shoreward ground speed is the crest's or less.

| group | turns | apex after the stick, s | rail at the apex, deg | body's bank at the apex, deg | peak yaw rate, deg/s | turn by the exit, deg | by exit + 0.5 s | by exit + 1 s | t15 (n) | t30 (n) | t45 (n) | t_k (n) | speed through the water at the stick, m/s |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| S-line 1st turn (open) | 28 | 2.22 | 37.8 | 42.4 | 82.2 | 37.7 | 64.2 | 42.5 | 1.33 (24) | 1.86 (16) | 2.17 (14) | 2.12 (19) | 6.44 |
| T1 1 s turn, open | 27 | 1.20 | 26.2 | 29.3 | 49.0 | 8.2 | 24.4 | 21.6 | 1.19 (22) | 2.11 (12) | 3.38 (9) | 2.65 (21) | 8.64 |
| T1 1 s turn, shut | 27 | 1.20 | 31.8 | 33.1 | 48.7 | 8.0 | 27.3 | 25.2 | 1.18 (22) | 1.47 (14) | 2.77 (7) | 2.50 (19) | 8.64 |
| T2 2 s turn, open | 27 | 1.52 | 37.4 | 41.7 | 56.4 | 39.5 | 68.7 | 60.1 | 1.20 (20) | 1.67 (13) | 1.99 (12) | 1.94 (16) | 8.64 |
| T2 2 s turn, shut | 27 | 1.52 | 41.1 | 49.6 | 62.9 | 48.7 | 81.5 | 76.0 | 1.20 (22) | 1.57 (15) | 1.92 (10) | 1.95 (15) | 8.64 |
| rev2 (2nd turn), open | 22 | 1.05 | 12.8 | 17.9 | 55.2 | -6.9 | 0.0 | 0.2 | 3.54 (12) | 3.52 (6) | 3.03 (3) | 1.75 (19) | 10.51 |
| rev2 (2nd turn), shut | 23 | 1.12 | 22.3 | 26.4 | 50.8 | 1.1 | 14.6 | 8.6 | 1.35 (11) | 2.47 (4) | 1.53 (1) | 1.98 (17) | 10.37 |

- From the stick at full lock, the first 15° take 1.2–1.3 s. The next 30° take 0.75–0.85 s.
- The peak yaw rate, 54–82 °/s, comes late: the deepest rail is 1.4–2.2 s after the stick.
- A 1 s stick turns the nose 8° by its release and 22–25° a second later. The board runs on after the release.

## 5. By term [M]

By the time since the stand, [out/p1-clock.md](out/p1-clock.md); by the turn's windows,
[out/p1-budget.md](out/p1-budget.md). m/s² of the pair's speed over the ground; the mean over the rides of each ride's
window mean; a ride counts in a window only if it still stands 0.25 s after the window's end.

| script | window, s | rides | net | gravity | water's rise | water's flow | hull pressure | friction | fins | rails | water's inertia | buoyancy | body in the water | rider's work | of the drags: the slide | n | V | vW at the end | ahead at the end |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 `hisway` (straight) | 0–1 | 26 | +1.82 | +0.74 | +2.08 | +0.37 | -0.68 | -0.26 | -0.12 | -0.00 | -0.23 | -0.05 | -0.00 | -0.04 | -0.00 | 0.98 | 8.8 | 8.66 | 4.9 |
| T1 `hisway` (straight) | 1–2 | 23 | +0.33 | +0.65 | +1.23 | +0.12 | -0.65 | -0.68 | -0.26 | -0.00 | -0.05 | +0.01 | +0.00 | -0.03 | -0.00 | 1.07 | 10.4 | 10.58 | 9.1 |
| T1 `hisway` (straight) | 2–3 | 23 | -1.17 | +0.17 | +0.37 | +0.09 | -0.72 | -0.78 | -0.28 | -0.00 | -0.01 | +0.01 | +0.00 | -0.01 | -0.00 | 1.04 | 9.8 | 9.54 | 12.5 |
| T1 `hisway` (straight) | 3–4 | 23 | -1.54 | +0.03 | +0.09 | +0.10 | -0.90 | -0.62 | -0.23 | -0.00 | -0.01 | +0.00 | +0.00 | -0.01 | -0.00 | 1.02 | 8.4 | 8.06 | 14.1 |
| T1 `hisway` (straight) | 4–6 | 19 | -1.88 | +0.08 | -0.04 | +0.19 | -1.49 | -0.40 | -0.14 | -0.00 | -0.01 | -0.00 | -0.07 | -0.01 | -0.00 | 1.01 | 6.3 | 4.56 | 13.6 |
| T1 `hisway` (straight) | 6–7.75 | 5 | -1.58 | +0.21 | +0.25 | +0.35 | -1.86 | -0.34 | -0.11 | -0.00 | -0.01 | +0.01 | -0.03 | -0.03 | -0.00 | 1.01 | 5.2 | 4.11 | 12.2 |
| T2 2 s turn (`hisway:left` and `hisway:right`) | 0–1 | 52 | +1.82 | +0.74 | +2.08 | +0.37 | -0.68 | -0.26 | -0.12 | -0.00 | -0.23 | -0.05 | -0.00 | -0.04 | -0.00 | 0.98 | 8.8 | 8.66 | 4.9 |
| T2 2 s turn (`hisway:left` and `hisway:right`) | 1–2 | 41 | +0.35 | +0.70 | +1.24 | +0.11 | -0.75 | -0.58 | -0.24 | -0.00 | -0.06 | -0.00 | -0.01 | -0.07 | -0.00 | 1.06 | 10.1 | 10.37 | 8.8 |
| T2 2 s turn (`hisway:left` and `hisway:right`) | 2–3 | 23 | -1.54 | +0.19 | +0.36 | +0.10 | -1.37 | -0.49 | -0.22 | -0.00 | -0.01 | +0.00 | -0.02 | -0.08 | -0.02 | 1.14 | 9.2 | 8.96 | 11.6 |
| T2 2 s turn (`hisway:left` and `hisway:right`) | 3–4 | 19 | -1.97 | -0.20 | +0.54 | +0.22 | -1.71 | -0.46 | -0.17 | -0.01 | -0.02 | -0.01 | -0.04 | -0.12 | -0.05 | 1.15 | 7.6 | 6.30 | 8.6 |
| T2 2 s turn (`hisway:left` and `hisway:right`) | 4–6 | 7 | -1.13 | -0.11 | +0.79 | +0.08 | -1.22 | -0.48 | -0.17 | -0.00 | -0.01 | +0.01 | -0.00 | -0.02 | -0.00 | 1.04 | 7.6 | 6.98 | 10.3 |
| T2 2 s turn (`hisway:left` and `hisway:right`) | 6–7.75 | 3 | -1.32 | -0.18 | +0.93 | +0.09 | -1.77 | -0.26 | -0.08 | -0.00 | -0.00 | +0.01 | -0.04 | -0.01 | -0.00 | 1.03 | 5.6 | 4.05 | 7.4 |
| T1 `hisway:sline` | 0–1 | 26 | +1.81 | +0.75 | +2.08 | +0.37 | -0.68 | -0.25 | -0.12 | -0.00 | -0.23 | -0.05 | -0.00 | -0.04 | -0.00 | 0.98 | 8.8 | 8.62 | 4.9 |
| T1 `hisway:sline` | 1–2 | 18 | +0.26 | +0.68 | +1.29 | +0.12 | -0.93 | -0.50 | -0.23 | -0.00 | -0.05 | -0.00 | -0.01 | -0.09 | -0.01 | 1.08 | 10.0 | 10.19 | 8.7 |
| T1 `hisway:sline` | 2–3 | 13 | -1.73 | +0.12 | +0.48 | +0.03 | -1.40 | -0.46 | -0.21 | -0.00 | -0.03 | -0.00 | -0.10 | -0.15 | -0.04 | 1.12 | 8.8 | 8.68 | 10.1 |
| T1 `hisway:sline` | 3–4 | 8 | -2.32 | -0.03 | +0.59 | -0.25 | -1.56 | -0.45 | -0.17 | -0.01 | -0.04 | -0.01 | -0.15 | -0.25 | -0.12 | 1.10 | 7.5 | 7.27 | 9.4 |
| T1 `hisway:sline` | 4–6 | 2 | -1.46 | -0.19 | +1.01 | +0.01 | -1.45 | -0.37 | -0.15 | -0.01 | -0.01 | -0.00 | -0.38 | +0.08 | -0.07 | 1.02 | 6.6 | 4.35 | 8.1 |

- **The straight ride.** In the first second the wave's push (2.5) and gravity (0.7) beat the drag (1.3). In the
  second the push is 1.4. From 2 s on the push is 0.5, then 0.2, and the drag is 1.8–2.1.
- **The drag by part** at 8–11 m/s with the board flat ([out/p1-polar.md](out/p1-polar.md)): hull pressure 0.7–0.8,
  friction 0.5–0.8, the fins 0.2–0.3. It is least at 7–9 m/s (1.5–1.6 m/s², 0.16 of the weight) and grows as the board
  slows: 2.1 at 5–6 m/s and 2.8 under 5 m/s, where the water meets the bottom at 12° and 18°.
- **The turn adds hull pressure.** Over tS 2–3 and 3–4 the S-line loses 0.6 and 0.8 m/s² more than the straight
  ride, and the 2 s turn 0.4 and 0.4. Their hull pressure is 0.7 and 0.7, and 0.65 and 0.8, higher: the other terms
  give a little back.
- **The slide's drag** is the share of the drags along the board's own left axis: at most 0.12 m/s² in any window. The
  board slides 0.3–0.6° straight and 1–5° in carves.
- **The rider's work** is the budget's residual. It is −0.07 to −0.18 m/s² while the board carves and through the
  run-on, and −0.01 otherwise ([out/p1-budget.md](out/p1-budget.md)): 0.1–0.3 m/s over a turn. Part of it is geometry
  (leaned in, his centre of mass runs inside the board's arc, and that speed returns when he stands up); the rows do
  not separate that from a true loss in the legs.
- **The HUD loses more than the board does.** The water under the board flows shoreward at 2.4 m/s where he stands and
  seaward at 0.4–0.6 m/s at the foot ([out/p1-line.md](out/p1-line.md)). So from the stand to the foot the speed over
  the ground gives up 2.8–3.0 m/s (about 10 km/h) against the speed through the water.

## 6. By place, and the carve [M]

[out/p1-place.md](out/p1-place.md): every standing step from 0.5 s, unbroken water, none within 0.5 s of a fall, every
script of T1 and T2.

| ahead of the crest, m | steps | the water's rise, m/s | its shoreward flow, m/s | slope, deg | height on the face | speed through the water, m/s | the wave's push | gravity | drag | net | the speed the rise would hold on a flat board, m/s |
|---|---|---|---|---|---|---|---|---|---|---|---|
| behind–0 | 114 | -0.36 | +2.82 | 3.4 | 0.99 | 3.8 | -0.90 | +1.34 | -2.01 | -1.35 | under 2 |
| 0–2 | 1984 | 0.99 | +2.40 | 8.9 | 0.95 | 4.1 | +1.65 | +0.33 | -1.63 | +0.18 | 3.0 |
| 2–4 | 3510 | 2.22 | +2.00 | 19.2 | 0.71 | 6.8 | +2.47 | +0.87 | -1.22 | +2.01 | 11.0 |
| 4–6 | 6004 | 2.00 | +1.35 | 17.3 | 0.47 | 8.7 | +2.23 | +1.08 | -1.29 | +1.89 | 10.5 |
| 6–9 | 9578 | 1.04 | +0.26 | 9.1 | 0.18 | 10.3 | +1.24 | +0.58 | -1.97 | -0.26 | 3.2 |
| 9–12 | 14707 | 0.16 | -0.53 | 1.7 | 0.03 | 9.0 | +0.40 | +0.07 | -2.27 | -1.85 | under 2 |
| 12–16 | 11436 | -0.00 | -0.48 | 0.8 | 0.01 | 7.6 | +0.17 | +0.03 | -1.99 | -1.80 | under 2 |
| 16– | 696 | -0.04 | -0.56 | 1.1 | 0.02 | 7.6 | +0.10 | -0.02 | -1.90 | -1.84 | under 2 |

The carve, [out/p1-polar.md](out/p1-polar.md): the drag through the water by speed and rail, m/s² (means); n is the
hull's load over the weight.

| steps of | speed, m/s | steps | drag | hull pressure | friction | fins | body in the water | n | attack, deg | slide, deg |
|---|---|---|---|---|---|---|---|---|---|---|
| straight (rail under 8, stick 0) | under 5 | 3062 | 2.80 | 2.12 | 0.17 | 0.04 | 0.30 | 0.99 | 17.7 | 2.4 |
| straight (rail under 8, stick 0) | 5–6 | 3049 | 2.08 | 1.69 | 0.25 | 0.08 | 0.00 | 1.00 | 11.6 | 0.8 |
| straight (rail under 8, stick 0) | 6–7 | 3647 | 1.72 | 1.24 | 0.30 | 0.12 | 0.00 | 0.96 | 8.7 | 0.6 |
| straight (rail under 8, stick 0) | 7–8 | 4521 | 1.51 | 0.92 | 0.38 | 0.16 | 0.00 | 0.96 | 6.7 | 0.6 |
| straight (rail under 8, stick 0) | 8–9 | 3844 | 1.57 | 0.80 | 0.52 | 0.20 | 0.00 | 1.02 | 5.6 | 0.4 |
| straight (rail under 8, stick 0) | 9–10 | 3261 | 1.61 | 0.69 | 0.66 | 0.25 | 0.00 | 1.02 | 4.7 | 0.3 |
| straight (rail under 8, stick 0) | 10–11 | 2499 | 1.83 | 0.71 | 0.83 | 0.30 | -0.00 | 1.11 | 4.3 | 0.3 |
| straight (rail under 8, stick 0) | 11 and more | 835 | 2.07 | 0.72 | 0.99 | 0.36 | -0.00 | 1.15 | 4.0 | 0.1 |
| rail 8–20 | under 5 | 1427 | 3.00 | 2.21 | 0.16 | 0.03 | 0.46 | 0.99 | 20.7 | 3.2 |
| rail 8–20 | 5–6 | 467 | 2.13 | 1.69 | 0.23 | 0.07 | 0.03 | 1.02 | 12.7 | 2.9 |
| rail 8–20 | 6–7 | 452 | 1.98 | 1.37 | 0.33 | 0.13 | 0.06 | 0.99 | 9.9 | 3.5 |
| rail 8–20 | 7–8 | 513 | 1.66 | 0.97 | 0.38 | 0.16 | 0.04 | 0.98 | 7.6 | 3.1 |
| rail 8–20 | 8–9 | 809 | 1.80 | 0.97 | 0.53 | 0.20 | 0.07 | 1.03 | 6.4 | 1.9 |
| rail 8–20 | 9–10 | 1717 | 1.81 | 0.93 | 0.59 | 0.24 | 0.05 | 1.08 | 6.0 | 1.2 |
| rail 8–20 | 10–11 | 2618 | 1.93 | 0.93 | 0.68 | 0.29 | 0.03 | 1.13 | 5.5 | 0.8 |
| rail 8–20 | 11 and more | 882 | 1.96 | 0.84 | 0.76 | 0.35 | 0.01 | 1.17 | 5.1 | 0.7 |
| rail 20–35 | under 5 | 257 | 3.91 | 2.33 | 0.14 | 0.03 | 1.23 | 0.90 | 24.9 | 8.4 |
| rail 20–35 | 5–6 | 121 | 2.20 | 1.65 | 0.26 | 0.06 | 0.09 | 1.03 | 12.8 | 4.4 |
| rail 20–35 | 6–7 | 337 | 2.14 | 1.53 | 0.28 | 0.10 | 0.08 | 1.02 | 11.3 | 3.1 |
| rail 20–35 | 7–8 | 225 | 2.32 | 1.57 | 0.42 | 0.15 | 0.12 | 1.18 | 9.5 | 3.5 |
| rail 20–35 | 8–9 | 415 | 2.16 | 1.42 | 0.50 | 0.19 | 0.05 | 1.16 | 8.1 | 2.0 |
| rail 20–35 | 9–10 | 1462 | 2.14 | 1.36 | 0.51 | 0.23 | 0.04 | 1.16 | 7.5 | 1.2 |
| rail 20–35 | 10–11 | 1555 | 2.16 | 1.30 | 0.58 | 0.27 | 0.01 | 1.17 | 6.9 | 0.9 |
| rail 20–35 | 11 and more | 594 | 2.22 | 1.22 | 0.65 | 0.32 | 0.03 | 1.23 | 6.4 | 0.7 |
| rail 35 and more | under 5 | 155 | 2.99 | 1.81 | 0.10 | 0.05 | 0.80 | 0.67 | 34.8 | 38.8 |
| rail 35 and more | 5–6 | 85 | 3.32 | 2.65 | 0.22 | 0.03 | 0.19 | 1.26 | 17.5 | 4.8 |
| rail 35 and more | 6–7 | 120 | 3.25 | 2.48 | 0.35 | 0.09 | 0.17 | 1.27 | 14.2 | 4.8 |
| rail 35 and more | 7–8 | 244 | 3.57 | 2.61 | 0.51 | 0.16 | 0.17 | 1.56 | 11.6 | 4.6 |
| rail 35 and more | 8–9 | 558 | 2.88 | 2.15 | 0.44 | 0.15 | 0.11 | 1.33 | 10.8 | 2.9 |
| rail 35 and more | 9–10 | 272 | 2.78 | 2.05 | 0.46 | 0.19 | 0.09 | 1.28 | 9.9 | 1.7 |
| rail 35 and more | 10–11 | 140 | 3.30 | 2.47 | 0.53 | 0.21 | 0.09 | 1.49 | 9.9 | 1.4 |
| rail 35 and more | 11 and more | 164 | 2.95 | 2.19 | 0.51 | 0.25 | 0.01 | 1.43 | 9.1 | 0.8 |

- **The band can pay for a flat board at 10–11 m/s.** That is 3.9q phase 8's reading, again, on today's sea.
- **It cannot pay for a deep carve.** At 9–10 m/s a rail of 35° or more costs 2.8 m/s², and at 7–8 m/s 3.6. The band
  gives 2.2–2.5.
- **A slow board on its rail is the worst case:** the load is 1.3–1.6 and the water meets the bottom at 12–18°. This is
  where the 2 s turn's last second goes (1 s after the release it is at 5.6–6.7 m/s).
- **A real pocket pays more than twice as much** [C]. The water's rise is the crest's speed times the face's slope (the rows
  give 0.98 of it, 3.9q phase 8). On a 35–45° face at the same crest speed that is 4.7–6.7 m/s, a push of 5.8–8.2 m/s²
  at 8 m/s.

## 7. Against real surfers, and the gap term by term

**What real surfers keep.** The measured rows are the knowledge base's (`docs/research/water-physics/sources.md`) and
the movement map's.

| | the game today [M] | real surfers | source |
|---|---|---|---|
| speed entering the turn | 8.6 m/s at the stick (10.2 over the ground), 8.4–10.4 at the deepest rail | 7.3 ± 0.2 m/s in the bottom turn | Forsyth et al. 2024, 214 waves, a device in the deck [M by its authors] |
| the turn | 45° of nose 1.9–2.2 s after the stick; 40–49° at the 2 s stick's release; rail 37–41° at the deepest | 99 ± 4° in 0.96 ± 0.04 s, at 1.9 rad/s, on 42 ± 3° of rail; a radius of 3.8 m [C: 7.3 / 1.9] | the same |
| the pull in the turn | the load is 1.3–1.6 at 35° of rail or more (1 / cos rail) | 2.1 | the same, as the knowledge base computes it |
| speed kept to the next turn | 1 s after a 2 s turn: 5.6–6.7 m/s, 0.65–0.77 of the speed at the stick (over the ground 5.4–6.7 of 10.2, 0.53–0.66). The S-line's turn down is made at 8.0 m/s and its next turn up at 5.8 (0.83 and 0.60 of the first turn's 9.6) | the cutback after the bottom turn is made at 6.7 m/s: 0.92 ± 0.02 of the bottom turn's speed | the same ("turn flow"; a ratio between two turns, not within one) |
| speed held along the wave | none held: under 6 m/s about 5 s after the stand, on every drive | skilled surfers average 8.0 m/s; a sustainable top of 6.04 √H, 9.4 m/s on this wave's 2.4 m | Shormann and in het Panhuis 2020, and Dally's formula through Barlow et al. 2014, as the advisor's 2026-11-10 answer gives them |
| where the turn is made | 9–11.6 m ahead of the crest, on 0.01–0.12 of the face, where the water rises 0–0.5 m/s | at the foot of a face 2–3 times as steep | [I]: Forsyth gives no face slope; the footage shows the bottom turn at the base of the wall |
| the turns' rhythm | one turn, then a fall or a stall | a turn every 1.2–1.9 s (clips 15 and 11), or none for 14 s in trim (clip 16) | the movement map, "Trim and drive" |

**The gap, term by term.**

| term | the game today | a real ride | the gap | it belongs to | status |
|---|---|---|---|---|---|
| gravity along the path | +0.7 m/s² for 2 s (a 2 m drop), then 0.0–0.2 [M] | the same drop, then a climb and a new drop with every pair of turns [I] | no second drop | where the first turn ends: the rider's movement | **closed** (the first turn's timing) |
| the water's push | 2.5 m/s² in the first second, 1.4 in the second, 0.2–0.5 after [M] | 2.2–2.5 for as long as he is on the band [M]; 5.8–8.2 in a real pocket [C] | he is on the band 1.25 s; the band pays half a pocket or less | staying on the band: the rider's movement. The steepness: the wave | **closed** (the held line); **the wave** |
| hull pressure, board flat | 0.7–0.8 m/s² at 8–11 m/s [M]; 0.89–0.93 of the lab's at the foot (3.9f) | the same | none | the board | answered (3.9f) |
| hull pressure, on the rail | 1.2–1.6 at 20–35°, 2.1–2.6 at 35° or more, at 7–11 m/s [M] | no measured carve drag in the record; the game wets less of a tilted bottom than real water, and reads 1–2° nose-higher after a hard turn (3.8l, the advisor at 3.8m) | perhaps 10–20 % high in a deep carve [I] | the board | **tried**: wetting more (`railWet`, 3.8m) turned 7–20° further, with more falls and less speed after a long turn |
| friction | 0.5–1.0 m/s² at 8–11 m/s [M]; 1.08–1.12 × ITTC (3.9c) | the same | none | the board | **closed** (answered) |
| the fins | 0.2–0.4 m/s² [M]; 0.90–1.25 of the reference (3.9f) | the same | none | the board | in band |
| the slide's drag | 0.00–0.02 straight, at most 0.2 in the deepest carves [M] | small | none | the board | none |
| the body in the water | 0.00 straight above 5 m/s; up to 0.2 in carves [M] | a hand may touch | at most 0.3 m/s over a long turn [C] | the rider's movement (Compress, leaned in) | open, small |
| the rider's own work | −0.1 to −0.2 m/s² while the board carves; 0.1–0.3 m/s a turn, part of it geometry [M, a residual] | the legs extend through the load (the movement map, bottom turn, step 4; no force is measured): +0.1 to +0.2 m/s a turn on this wave [C: (load − cos lean) × weight × 0.25 m, at a load of 1.3–1.5] | 0.2–0.5 m/s a turn at most | the rider's movement | open, small; rule 12 bounds it |
| the turn's rate | 45° in 1.9–2.2 s [M] | 99° in 0.96 s | 4 times | the rider's movement (the lean is late) and the wave (the load of 2.1 needs a steep foot) | **closed** (the first turn's timing; the pivot; the face's slope) |
| the heading at the stand | within 2° of the wave's travel to tS 1 [M] | the board swings from down the face to along the wave while he rises (the movement map, pop-up step 5; clip 30a [E], clip 6) | he starts every ride pointing at the beach | the rider's movement, before the stand | open: measured in §8.1 |

## 8. Levers looked for outside the closed list

### 8.1 The heading at the stand (measured)

- **Why I looked.** It is the one rider-side term in §7's table that no closed item names. Real riders swing the board
  along the wave while they rise. And a slow board turns fast for its lean: the turn's rate is g tan(rail) / speed, and
  he stands at 4.9 m/s against 10.5 at the foot. 3.9q phases 8–10 placed boards on the keep-pace heading (40–43°) and
  held that line with a controller or a test hand. A smaller angle, ridden with his own stick, was not in the record.
- **His pick of 2026-12-12 stands:** "Today's take-off", with no angled take-off round (3.9t's second choice). This is a
  measurement with placed boards, made to close the term. I propose nothing on the take-off from it.
- **The probe.** `hisway:angle<D>` is the S-line ride with the board put D° from the wave's travel toward the open side
  on its first standing step, as `hisway:place` places (its own speed through the water, the rider plumb). D is 0 (the
  placement's own control), 15, 30 and 45. `hisway:angle30:c` is 30° with the stick centred all ride. The waves are
  T1's; 30 rides stand on each script. [out/p1-angle.md](out/p1-angle.md).

| script | rides | falls within 2 s / 4 s / by 8 s | the nose from the wave's travel toward the open side at 0.1, 0.5, 1, 1.5, 2, 3 s, deg | metres ahead of the crest at 1, 2, 3, 4 s | speed through the water at 1, 2, 3, 4, 6 s, m/s | seconds within 2–6 m of the crest in the first 4 s | within 6 m and at 8 m/s or more at 3 s / 4 s / 6 s | lowest reserve 0.75–2 s (p50) |
|---|---|---|---|---|---|---|---|---|
| `hisway:sline` (today's ride) | 30 | 8 / 22 / 30 | -1 (30), -1 (28), -1 (27), 7 (25), 15 (22), 50 (13) | 4.9 (27), 8.9 (22), 10.1 (13), 9.4 (8) | 8.6 (27), 10.2 (22), 8.7 (13), 7.3 (8), 4.3 (2) | 1.14 | 0 / 0 / 0 | 0.33 |
| `hisway:angle0` | 30 | 7 / 21 / 30 | -0 (30), 0 (30), -1 (29), 8 (27), 15 (23), 39 (15) | 4.8 (29), 8.5 (23), 10.2 (15), 9.7 (9) | 7.7 (29), 10.2 (23), 8.6 (15), 7.3 (9), 4.1 (3) | 1.21 | 2 / 0 / 0 | 0.29 |
| `hisway:angle15` | 30 | 15 / 24 / 30 | 14 (30), 16 (30), 11 (29), 18 (18), 24 (15), 38 (12) | 4.7 (29), 6.5 (15), 9.4 (12), 7.8 (6) | 7.5 (29), 9.4 (15), 8.7 (12), 5.5 (6), – (0) | 1.10 | 0 / 0 / 0 | 0.05 |
| `hisway:angle30` | 30 | 14 / 19 / 30 | 28 (30), 31 (30), 23 (29), 26 (18), 27 (16), 35 (11) | 4.0 (29), 6.3 (16), 8.9 (11), 8.5 (11) | 7.5 (29), 9.6 (16), 9.2 (11), 7.2 (11), 2.7 (4) | 1.31 | 3 / 0 / 0 | 0.05 |
| `hisway:angle45` | 30 | 17 / 27 / 30 | 43 (30), 47 (30), 41 (27), 37 (17), 35 (13), 24 (6) | 2.8 (27), 2.9 (13), 7.1 (6), 8.6 (3) | 6.7 (27), 7.2 (13), 10.2 (6), 9.2 (3), 5.5 (2) | 1.15 | 2 / 0 / 0 | 0.00 |
| `hisway:angle30:c` | 30 | 9 / 10 / 25 | 28 (30), 31 (30), 23 (27), 16 (23), 12 (21), 8 (21) | 3.9 (27), 7.4 (21), 11.1 (21), 13.2 (20) | 7.2 (27), 10.4 (21), 10.2 (21), 8.8 (20), 5.6 (17) | 1.38 | 0 / 0 / 0 | 0.35 |

- **The placement itself costs nothing:** at 0° the falls are 7, 21 and 30 of 30, against today's 8, 22 and 30 [M].
- **With his stick, an angled board falls sooner** [M]. Within 2 s, 15, 14 and 17 of 30 fall at 15°, 30° and 45°,
  against 7 at 0°. The lowest reserve in the first 2 s is 0.00–0.05, against 0.29. These are 3.9q phase 9's falls
  across the face.
- **With the stick centred, the angle does not last** [M]. A nose placed at 30° is at 23° after 1 s, 12° after 2 s and
  8° after 3 s: the water turns it back down the face (3.9q phase 12). The board is 13.2 m ahead of the crest at 4 s,
  where the straight ride is 14.1 m. It is 0.7 m/s faster than the straight ride at 4 s and 1.0 at 6 s (8.8 and 5.6
  against 8.1 and 4.6 m/s, over the rides standing), with 9 falls within 2 s against 7.
- **It keeps no speed near the wave** [M]. At 3 s, 2, 0, 3 and 2 of the 30 are within 6 m of the crest at 8 m/s or
  more (0°, 15°, 30°, 45°). At 4 s and at 6 s none is, on any arm. The time within the band in the first 4 s is
  1.1–1.4 s on every arm, against today's 1.1.
- **So the heading at the stand is not a lever by itself.** What an angled board needs is what the closed list holds:
  a rider who stays up on a board across the face.

### 8.2 The others

| lever | what it could return | evidence | why it is not offered |
|---|---|---|---|
| The weight forward while the board is slow | +0.15 to +0.35 m/s on the least speed after a Compress turn on Big; +1.1 to +1.3 on Medium [M, 3.9b] | 3.9a's lab, 3.9b | Tried three ways (3.8z, 3.9b, 3.9d). It keeps the rail after the release: Compress falls 9 → 12, 15 and 20 of 36 at 5, 10 and 15 cm. Rule 12 keeps the weight centred through the way out of a turn |
| The legs extending through the turn's load | 0.2–0.5 m/s a turn at most: +0.1 to +0.2 from the push [C], and up to 0.3 that today's rider takes out [M, a residual] | the movement map; §5 | Small. Rule 12: a design does not stand him up to get out of a turn |
| The body out of the water in a deep carve | at most 0.3 m/s a long turn [C from M] | §6's table | Small |
| More of the tilted bottom wet (`railWet`) | 1–2° less nose-up in a hard turn [M, 3.8l] | 3.8m | Tried: more turn, more falls, less speed after a long turn |
| An earlier or slower stand | nothing | the 14 rides that stand under 4.8 m/s: 7 fall by 2.1 s with or without a stick, and 5 of the S-line's still reach 9 m ahead [M] | It adds falls at the crest, as `cueLater` was made to stop |
| The stick as he stands | the turn 0.06 s sooner, 6 early falls against 1 [M, 3.9h amendment D] | 3.9h | Measured there. It is also the first turn's timing |
| Less stick, a shallower carve | nothing | the carve's price per degree of turn is about the same deep or shallow: 0.02–0.03 m/s a degree [C from §3 and §6]; a shallow turn takes longer at the foot | No gain |

## 9. The verdict, and what I ask of you

**The verdict.** The speed after a turn is decided by where the turn ends. Today it ends 9–11 m ahead of the crest,
where the wave gives a sixth or less of what it gives on the band. About a third of a full turn's loss is the turn's own price.
That price is the hull on its rail, and the record has already tried to change it. What would move the place is on the
closed list (the first turn's timing, the held line) or is the wave (the face's steepness). The one rider-side term
outside that list, the heading at the stand, does not hold up (§8.1). The others are worth 0.1–0.5 m/s each, or were
tried. **So I find no fresh lever, and under his rule of November 5 I would stop here.**

**What I ask.**
1. **Check the diagnosis,** above all items 1, 4 and 9 of §0, and the gap table's "status" column: I read the closed
   list as the brief gives it.
2. **Choose the form of phase 2.** I see two honest forms.
   - **(a) Stop here (my recommendation).** Under his rule of November 5, the close for him is this diagnosis in his
     words, with two or three pictures. Their numbers are in §10.
   - **(b) A short phase 2 that costs the small levers** of §8.2 as "small, safe, not the answer". I do not recommend
     it: together they are about 1 m/s at most, and two of them meet rule 12.
3. **Say whether §8.1 should stay as it is.** He chose "Today's take-off" on 2026-12-12. I measured an angled start as
   a diagnosis, to close the one open term, and it is a no. If you would rather it were not in the record he reads, it
   can move to a note.
4. **One optional outside check:** the advisor on the carve's drag (is a drag of 0.20–0.23 of the load right for a real
   board on 40° of rail at 8–10 m/s and 1.3–1.5 times the load?). It would move the verdict by at most about 0.5 m/s a
   turn [C], and the sourced fix has been ridden on the bench already (3.8m). I would not hold the checkpoint for it.

## 10. Numbers for pictures (if you take the close to him)

- **Picture 1, the ride without a stick.** x: seconds since the stand, 0 to 6. Two lines: the HUD's speed in km/h
  (27.6 at 0, 30.4 at 0.5, 36.7 at 1, 38.1 at 1.5, 37.6 at 2, 34.5 at 3, 27.8 at 4, 21.3 at 5, 14.8 at 6) and the
  metres ahead of the crest (2.7, 3.6, 4.9, 7.1, 9.1, 12.5, 14.1, 14.6, 13.6). A shaded band at 2–6 m. Label: "he
  leaves the part of the wave that pushes him 1.25 s after standing".
- **Picture 2, what the wave gives and what the water takes, by place.** x: metres ahead of the crest in five groups
  (2–4, 4–6, 6–9, 9–12, 12–16). Two bars a group, in km/h per second: the wave's push (8.9, 8.0, 4.5, 1.4, 0.6) and the
  drag (4.4, 4.6, 7.1, 8.2, 7.2). Label: "past 9 m he loses about 6.5 km/h every second".
- **Picture 3, the price of a turn.** x: the board flat, on 20–35° of rail, on 35° or more, at 9–10 m/s. One bar each,
  the drag in km/h per second (5.8, 7.7, 10.0), and a line across at 8.9: "the most this wave gives". A second line at
  21–30: "what a real pocket gives" [C].
- **Picture 4, the same turn, real and game.** Two rows, speeds over the ground. Real (Forsyth 2024): 26 km/h in, 99°
  in 0.96 s, the next turn at 24 km/h. Game: 37 km/h at the stick, 45° after 2 s, 19–24 km/h one second after the
  release.

## 11. Limits

- **The test riders are not him.** They press at full lock and release in one step. His own rides may turn less, or
  later. The straight ride bounds that from one side: with no turn at all the speed is still lost.
- **A ride that falls drops out.** The later moments hold the survivors, so their medians read high. The paired table
  (the turn against the straight ride on the same wave) is the fair one, on fewer rides.
- **Big waves only,** by the brief. 3.9h's option D (Medium on today's wave) is still not measured.
- **The budget's "rider's work"** is a residual. It also holds the sampling error (§2).
- **The real numbers are few.** One sensor study gives the turn; no source in the record gives a real carve's drag or a
  real face's slope under a measured turn. The pocket's push in §6 is computed from the slope, not measured.
- **The angled start is a placement, not a take-off** (§8.1). It answers what an angle at the stand would give, not
  whether a pop-up can make it.

## 12. Edits the living docs need (they live on `claude/ride-everything`)

- **How the Surfer Moves,** the 3.9f and 3.9q entries on where the speed goes: add 3.9u phase 1, on today's sea.
  - The stand is at 4.9 m/s and 2.7 m ahead of the crest; he leaves the band at 1.25 s and is 14 m ahead at 4 s.
  - A 1 s turn costs under 0.3 m/s against the straight ride; a 2 s turn 1.0–1.4 m/s one second after its release.
  - The drag on 35° of rail or more is 2.8–3.3 m/s² at 8–11 m/s, above the most the wave gives (2.2–2.5).
  - A board placed 15–45° toward the open side at the stand falls 14–17 times of 30 within 2 s, against 7 at 0°. With
    the stick centred its nose is back within 12° of the wave's travel by 2 s.
- No function or line it names moved (`src/` is unchanged).
- The pickup and the consult log are the coordinator's.

## 13. Files

- This folder: `BRIEF.md`, `README.md`, `turn-probe.ts` (with `rail-rows.ts`, `rail-rows-data.ts`, `am-tap.ts`,
  `body-measure.ts`, copied from `claude/held-line` 31718979), `jobs-phase1.txt`, `jobs-angle.txt`, `tools/`
  (`build.sh`, `queue.py`, `rows.py`, `p1.py`, `controls.py`, `same.py`, `all.sh`), `out/`.
- The raw rows: `<scratch>/39u/runs/p1/{T1,T2,TA}/big_s<seed>.jsonl`. The bundles: `<scratch>/39u/bin/`, built from
  80d466b4 (T1, T2) and a14b6424 (TA).
- Recompute: `R39U=<scratch>/39u zsh tools/all.sh`.

## 14. The coordinator's review of the checkpoint

**Claude (Opus 5.5), coordinator, surfer track. 2026-12-13, about 14:10 UTC.**

**The diagnosis holds.** I recounted its key numbers from the raw rows with my own reader, not the round's tools
(`<scratch>/coord/39u_check.py`, output `39u_check.txt`). The input is the same: T1, T2 and TA, seeds 1–5, his address of
today, his way. All numbers below are [M].

| claim | the checkpoint | my count |
|---|---|---|
| the straight ride through the water at tS 2, 4, 6 (p50) | 10.6, 8.1, 4.6 m/s | 10.58, 8.06, 4.56 (23, 23, 19 standing) |
| metres ahead of the crest at the stand, tS 2, 3, 4 | 2.7, 9.1, 12.5, 14.1 | 2.74, 9.14, 12.49, 14.12 |
| first step more than 6 m ahead (leaving the band) | 1.25 s | 1.26 s (p50 of 24) |
| the 2 s turn less the straight ride, same seed and wave, 1 s after the release (tS 4) | −0.96 open, −1.43 shut | −1.24 p50, −1.42 mean, open and shut together (21 pairs) |
| the 1 s turn, the same, at tS 3 and tS 6 | −0.15/−0.26; +0.06 | −0.21; +0.06 |
| drag through the water on 35° of rail or more at 8–11 m/s | 2.8–3.3 m/s² | 2.8–3.1 (my sample: `hisway`, `left` and `right` only, no S-line, reversal or climb) |
| the same with the board flat | 1.6–1.8 | 1.5–1.8 |
| the band, 2–4 and 4–6 m: the wave's push; the drag | 2.47, 2.23; 1.22, 1.29 | 2.49, 2.12; 1.13, 1.26 (unbroken water only) |
| past 9 m: push; drag | 0.40, 0.17; 2.27, 1.99 | 0.42, 0.18; 2.10, 1.95 |
| angled start, falls within 2 s at 0°, 15°, 30°, 45°; 30° centred | 7, 15, 14, 17; 9 | the same |
| the straight ride's HUD speed at 0.5, 1, 1.5, 2, 3, 4, 5, 6 s (picture 1) | 30.4 … 14.8 km/h | 30.4, 36.7, 38.1, 37.6, 34.4, 27.8, 21.4, 14.8 |

**Notes and corrections.**
1. **"A third" is the paired reading.** Paired, the 2 s turn costs 1.2–1.4 m/s by tS 4, and the straight ride loses
   2.52 from tS 2 to tS 4: the turn's share is 0.33–0.36. §0 item 1's unpaired "3.7–4.8 m/s" spans a third to a half,
   because survivors differ. Quote the paired figure.
2. **One count differs by a ride.** The 45° start's falls within 4 s are 27 by the checkpoint's "≤ 4 s" and 26 by
   "< 4 s": one fall comes at exactly 4.00 s.
3. **Forsyth's rail angle has no published datum.** The knowledge base notes that the device's rail angle comes from the
   maker's server and its reference is undocumented. So the comparison of 42° real against the game's 37–41° carries
   that caveat. The turn rate (99° in 0.96 s), the speeds and the load of about 2.1 do not.
4. **"The wave" is not an open lever on this water either.** The wave track's W3 (12-11) ran the steepest wave this water
   can make, a test setting that never ships. It gives about 25° of face at the break, against the 35–45° the pocket's
   push needs. When the window opened, the board sat behind and above the steepest chord, and 10 of its 11 stands fell
   within 5 s. So "the wave" in the gap table belongs with the closed items: neither side can move it as things stand.
5. **The closed list is read as his rulings give it.**
   - **His 12-12 picks:**
     - "Stop here" keeps today's first turn (on course 2.20 s after the stick, against 1.25 s) and opens no round on the
       release or on the face's slope.
     - The pivot is closed.
     - The held line is closed for good.
   - **`railWet` (3.8m) was ridden and failed its lines:**
     - The turns went further.
     - Balance falls in Crouch were 13 against 6, and 13 lasting rides were lost.
     - He felt no difference on 12-03.
   - **Rule 12 (12-02):** the way out of a turn keeps Compress low and the weight centred. The two levers it bounds are
     marked rightly.
6. **One reading to add for him: the reverse turn is still slow.** A 1 s stick the other way (`rev2`) turns the nose
   −7° to +1° by its release, and 0–9° a second later. That is his 12-03 complaint, "once he fully turns he cant turn
   to in the other direction", now measured on today's sea. It is the turn's release, closed on 12-12.

7. **Picture 3's pocket is drawn at the bars' speed.** The wave's push is g·w/v, so it falls with speed. At the
   bars' 9–10 m/s, the 35–45° pocket's 4.7–6.7 m/s rise gives about 17–25 km/h per second [C], not §10's 21–30, which
   is at 8 m/s. The picture (`pictures/close.png`, drawn on Sonnet, checked by me against §3–§7) uses 17–25. Its line
   for "the most this wave gives", 8.9, is the band's measured top at lower speeds. That is generous to the game, and
   the reading stands.

**My answers to §9.**
1. **The diagnosis:** checked. It holds with the notes above.
2. **The form of phase 2:** (a). The round's close goes to the orchestration for him with one picture (§10's four panels)
   and one question: close the turn-speed work here, or cost the small levers. The designer is not resumed unless he
   picks the second.
3. **§8.1 stays as it is.** It is a measurement within the brief's probe scope, it proposes nothing, and it supports his
   "Today's take-off". For him it is one line, with no question.
4. **The advisor on the carve's drag:** not now. At most about 0.5 m/s a turn, and its sourced fix was ridden and failed
   on falls. It stays in the record as an open, small question.

**Living docs.** I apply §12's edits to How the Surfer Moves on `claude/ride-everything`, and note the version in the
consult log.

— Claude (*coordinator, surfer track*), 2026-12-13

## 15. The orchestration's review

**Claude (Opus 5.5), orchestration coordinator. 2026-12-13, about 14:18 UTC.**

**A third count.** My own reader reads the raw rows only, with none of the round's tools and not §14's
(`<scratch>/review-39u/recount.py`). It ran on T1 and T2, seeds 1–5, his address of today, his way. All numbers below
are [M].

| claim | the checkpoint and §14 | my count |
|---|---|---|
| the straight ride through the water at tS 2, 4, 6 (p50) | 10.6, 8.1, 4.6 m/s | 10.58, 8.06, 4.56 (23, 23, 19 standing) |
| metres ahead of the crest at the stand, tS 2, 3, 4 (the `b` rows' `aoc`) | 2.74, 9.14, 12.49, 14.12 | 2.72, 9.14, 12.49, 14.12 |
| first step more than 6 m ahead | 1.26 s | 1.26 s (p50 of 24) |
| the 2 s turn less the straight ride, same seed and wave, at tS 4 | −1.24 p50, −1.42 mean (21 pairs) | the same |
| the straight ride's falls: within 2 s; by 8 s; speed through the water 0.25 s before the fall | 7; 25; 2.57 m/s | 7; 25 (balance, and lost board); 2.57 m/s, all 25 under 6 m/s. The 18 after 2 s come at a median 6.54 s |

**The record checked against the closed list.**
- **His 12-12 picks** (pickup, about 11:45 UTC and 16:58 UTC):
  - 3.9s, the pivot: "Close it";
  - 3.9s, the first turn: "Stop here";
  - 3.9t: "Today's take-off".
  - 3.9t's gate A then failed by one ride, and the round stopped for good (19:37 UTC).
- **W3** (2026-12-11, `claude/steep-takeoff` ddb5d456): the steepest test setting breaks with the face at about 25°,
  against 20°. 10 of its 11 stands fell within 5 s, and it never ships.
- **Rule 12** (2026-12-02): the way out of a turn keeps him low, compressed and centred.
- **Forsyth et al. 2024** (Sci. Rep. 14:8734), in the knowledge base:
  - the bottom turn is 99 ± 4° in 0.96 ± 0.04 s at 7.3 m/s and 1.9 rad/s;
  - no face slope is published;
  - the rail angle's datum is undocumented.
- **His 12-03 complaint** on the reverse turn.
- **The picture's numbers:** each panel recomputed from §6 and §10 (m/s² × 3.6 for km/h per second). They match.

**Notes.**
1. **"Closed, in any form" is the brief's reading** of picks he made on specific designs: 3.9s's entry and pivot, and
   3.9t's held line. I agree with the reading for this round. Reopening any of them is his word only, and the question to
   him does not offer it.
2. **The wave is the one large term that is out of reach rather than ruled out.** On this water a face cannot reach a
   pocket's 35–45° (W3). So the close holds for today's Canyon wave. A steeper wave would be the time to re-run this
   round's probe, which now lives on this branch. Codex's pool wave is one; the reef is the last stage. This is a note
   for the record, not an offer.
3. **"Four times slower" is the time to turn,** 45° in 1.9–2.2 s against the real 99° in 0.96 s.
   - The peak yaw rate is 1.3–2.2 times lower: 49–82 °/s against the real 109 °/s.
   - The gap is the late start: the game's first 15° take 1.2–1.3 s.
   - In his words, quote the time, not the peak.
4. **Panel 4 can read as close to real.** It sets the game's 19–24 km/h one second after the turn beside the real 24 km/h
   at the next turn. The difference is what follows. The real rider keeps turning at that speed. The game's board slows
   to a stall: 25 of 30 straight rides fall by 8 s, all under 6 m/s. I say that in words beside the picture.

**Verdict.** The diagnosis holds on a third count, and I agree with §14's answers.
- **The close goes to him as §14 proposes:** one picture (`pictures/close.png`) and one question, "Close the turn-speed
  work here?".
- **The options:** "Close it (Recommended)", or "Cost the small levers".
- **Nothing is built,** whichever he picks, until he answers.

— Claude (*orchestration coordinator*), 2026-12-13

## 16. Closed by his word

**Claude (Opus 5.5), coordinator, surfer track. 2026-12-13, about 17:56 UTC.**

**His answer** (about 17:54 UTC, relayed by the orchestration) was "Close it". It answered "Close the turn-speed work here?",
after he had seen `pictures/close.png`.

- **The turn-speed work is closed.** Nothing is built, the designer is not resumed, and his build stays as it is.
  `src` and `scripts` are unchanged on this branch.
- **What stays in the record:**
  - this README's diagnosis (§0–§8);
  - the reviews (§14, §15);
  - the probe and its readers (`turn-probe.ts`, `tools/`);
  - the picture (`pictures/`).
- **§15's note 2 stands.** The wave is the one large term out of reach rather than ruled out: this water cannot make a
  pocket's 35–45° (W3, about 25° at most). A steeper wave, such as Codex's pool wave or the reef at the last stage, is
  when to run this round's probe again. That is a note for the record, not an offer.
- **Left open and small,** with nothing planned:
  - the small levers of §8.2;
  - the advisor's question on the carve's drag (§9, item 4).

— Claude (*coordinator, surfer track*), 2026-12-13
