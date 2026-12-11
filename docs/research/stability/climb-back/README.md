# 3.9h: the climb back up the face after the first turn

*Surfer-track builder, Claude Fable 5.2, xhigh effort, 2026-12-11. Branch `claude/climb-back`, from `claude/held-line`
`31718979`. The work order is [BRIEF.md](BRIEF.md); the registration and its four dated amendments are in
[REGISTRATION.md](REGISTRATION.md). Phase 1 only: measurements and a replay. Nothing in `src` is changed and no switch
is built.*

1. **After the first turn he cannot get back up the face with speed.** From your catch on Big waves I held 42 first
   turns toward the face (your way of riding, the stick kept on). 15 boards came back to the part of the wave that
   drives them, 2–6 m ahead of the crest, at about 5 m/s. None came back at 6 m/s or more. Every ride fell by 8 s.
2. **The turn is over too late.** After he stands, the board stays on that part of the wave for 1.25 s. From the
   stick, the turn needs 2.2 s to bring the board along the wave. By then the board is 11 m ahead of the crest on
   almost flat water. It waits there about a second for the wave and loses about 3 m/s each second.
3. **The turn is slow to start, and then it does not stop.** For half a second after the stick the board does not
   turn at all. His lean then builds by about 20° each second, and the board's rail follows it. Late in the turn the
   lean runs on past what the stick asks: on 12 of the 42 the board ends up on its edge and he falls into the turn.
   Placed across the face at speed it is 20 of 24.
4. **The board and the water are not the limit.** On the rail it has, the board turns as fast as a banked turn should.
   The water's drag is an ordinary board's. Replayed on these rides, a carve at a real surfer's pull brings no board
   back at 8 m/s, and neither does less drag.
5. **By the rule I registered, the limit is the rider's delay.** Replayed with the turn 0.9 s sooner, 12 of the 42 come
   back at 8 m/s or more. The number is soft: if the turn's own loss of speed comes sooner with it, 2 of 42. Either
   way a turn less than 0.6 s sooner brings almost nothing back.
6. **Pressing the stick as he stands does not bring the turn sooner.** I rode the same 26 waves with the stick from his
   first standing step. Where the board still reached the foot, the turn came 0.06 s sooner, and no board came back
   at 6 m/s. More fell early (6 in the first 1.5 s against 1). The lean cannot grow while the board runs down the
   face: it waits at about 17° until the foot. One ride of the 26 came round before the foot, stayed on the wave and
   rode all 8 s at 8–9 m/s (the second picture). So a turn that is over before the foot keeps the speed; he cannot
   yet make that turn on purpose.
7. **Started nearer the wave** (placed across the face) more boards come back, at 6.6 m/s, and all still fall by 8 s.
   On the right water the board comes round twice as fast, and all still fall.
8. **I built nothing.** A faster lean has been built about ten times and none passed. This needs the whole turn about a
   second shorter and a lean that stops where the stick asks. That is a new move, so it is your call: the options and
   their pictures are in §7. P2 (`?facePicture=on`) is not the answer: fewer fall in the turn (11 against 19), more
   stall afterwards (27 against 18), and no board comes back with speed.

![After the first turn the board is ahead of the wave, and slows while it waits](out/climb-back.png)

![On one wave: the turn over a second sooner, and he rides on](out/two-rides.png)

## 1. What was run

- **Your address** on Big waves at the Canyon with `vb`, 12 periods a seed, 8 s a ride, seeds 1–5
  (REGISTRATION §1). Every test rider rides your way: Compress from 0.2 s after standing, the trim forward from the
  stand.
- **Two arms:** A0 is your address. P2 is your address with `&facePicture=on` (3.9q's switch, off by default).
- **The drives** (test riders' sticks; nothing holds, pushes or turns the board but the game's own rider):
  - `hisway`: no stick. The straight ride.
  - `hisway:sline`, `hisway:sline1`: 3.9q's S-lines. The stick steers toward the open side from 0.5 s or 1.0 s after
    standing, and turns back 1.2 s after the board passes below a fifth of the face.
  - `hisway:climb`, `hisway:climb1` (new, probe-only): the S-line until its up turn would end, then the stick keeps
    turning until the board lies along the wave (85° from the wave's travel). It turns down when the crest is within
    0.9 s of being 4 m behind the board (T1), or above 0.6 of the face (T2), or after 4 s (T3). Then it holds the line
    that keeps pace with the wave, and climbs again if it ends up low and ahead.
  - `hisway:sline0`, `hisway:climb0` (amendment D, probe-only): the same with the stick from the first standing step.
- **The held start** (3.9j's C2b): each rider is placed at 50° across the face at 5 m/s, in Compress, on today's water
  and on 3.9g's right water (`&flowW=kinematic`), seeds 1–3, both arms, an S-line rider and a climb rider on each crest.
- **How many rides.** From your catch, 26 rides stand on each script and arm over seeds 1–5 (52 on the two climb
  drives). A first turn up the face is labelled on 42 of the 52 (21 on each drive): the first step below a fifth of the
  face. The 42 first climbs of A0 are the main sample. Amendment D's files hold the same 26 rides an arm on
  `hisway:sline`, `hisway:climb`, `hisway:sline0` and `hisway:climb0`.
- **Frames and signs.** tS is seconds from the first standing step; tU is seconds from the up turn's label. vW is the
  board's speed through the water and vG over the ground, horizontal, m/s. θ is the heading from the wave's travel,
  + toward the open side. "Ahead of the crest" is metres along the wave's travel from the crest to the board. "The
  band" is 2–6 m ahead of the crest, where 3.9q phase 8 found the water rising about 2.2 m/s on 17–20°. Medians unless
  said.

## 2. The controls

All in [out/controls.md](out/controls.md).

| control | result |
| --- | --- |
| 1. This round's `hisway`, `hisway:sline` and `hisway:sline1` rows equal 3.9q's (A0 against its phase 2, P2 against its phase 22) | EQUAL on all 10 files (16,564–39,823 rows each) |
| 2. The climb drive is the S-line until the S-line turns back | PASS on all 10 files (104 climb rides paired) |
| 3. The dose: of the climbs standing 1.2 s after the label, at least half reach 62° of heading or fire T1 first; T1–T3 fire only by their own rule | PASS: 21 of 23 (A0). T1 fired 18 times, T2 3, T3 0; no row against the rule. P2: T1 22, T2 7, T3 0 |
| 4. The held start is 3.9j's C2b; each climb rider equals its S-line rider until the climb takes the stick | PASS on all six runs (44 crests a water). The original S-line riders equal C2b's files; A0's new S-line rider equals the original sample for sample; each climb rider equals its S-line rider until the climb takes the stick |
| D.3 In amendment D's files, `hisway:sline` and `hisway:climb` equal phase 1's | EQUAL on all 10 files (9,458–27,092 rows with a script, and the 4 rows without one, each). §9.2 passes on the 10 files for `hisway:climb0` against `hisway:sline0`; no trigger row is against its rule ([out/controls-d.md](out/controls-d.md)). The comparison was corrected once after its first try (§9) |

## 3. What happens after the stand (A0; from your catch)

### 3.1 The drop

With no stick (`hisway`, 26 rides; [out/fromstand.md](out/fromstand.md)):

| tS s | m ahead of the crest | vW | the board's shoreward speed less the crest's |
| --- | --- | --- | --- |
| 0 | 2.8 | 5.7 | 1.1 |
| 0.5 | 3.6 | 6.9 | 2.0 |
| 1.0 | 5.2 | 9.0 | 3.7 |
| 1.25 | 6.0 | 9.9 | 3.9 |
| 1.5 | 7.2 | 10.3 | 4.1 |
| 2.0 | 9.7 | 10.7 | 3.9 |

He stands 2.8 m ahead of the crest, inside the band, and leaves it 1.25 s later. From then the board outruns the crest
by about 4 m/s.

### 3.2 The first turn up the face and the climb

The 42 first climbs ([out/climb-tables.md](out/climb-tables.md)). The label comes 1.47 s after standing: the board is
7.1 m ahead of the crest, at vW 10.7 m/s (9.7–11.4), pointing along the wave's travel (θ 0.2°). The stick has been at
full lock since 0.5 or 1.0 s after standing, so the label marks a turn already asked for.

| tU s | standing | m ahead of the crest | θ ° | vW | rail ° | lean asked ° | body's bank ° |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 42 | 7.1 | 0.2 | 10.7 | 11.4 | 44.1 | 17.5 |
| 0.5 | 41 | 9.5 | 10.7 | 11.0 | 20.0 | 50.0 | 26.1 |
| 1.0 | 26 | 10.5 | 26.6 | 10.2 | 30.7 | 50.0 | 38.5 |
| 1.2 | 23 | 10.7 | 32.6 | 9.7 | 34.2 | 50.0 | 41.0 |
| 2.0 | 20 | 10.0 | 79.4 | 7.7 | 40.8 | 29.8 | 38.6 |
| 3.0 | 14 | 5.9 | 56.8 | 4.9 | −23.3 | −24.9 | −29.3 |

The events:

| event | A0, 42 first climbs |
| --- | --- |
| standing 1.2 s after the label | 23 |
| t_k: the course first keeps pace with the wave (the crest stops losing ground) | 22 of those 23 within 4 s; 1.52 s after the label (1.03–1.84) |
| the farthest point | 10.9 m ahead of the crest, 1.12 s after the label |
| back within 6 m of the crest | 15, at 2.70 s, at vW 5.0 m/s (the fastest 5.97) |
| back within 6 m at 6 m/s or more | 0 |
| "reached" by the registration's measure (0.3 of the face by the share, at 6 m/s or more, within 4 s) | 10. But 8 of them were 6–14 m ahead of the crest, where the share misreads flat water (3.9q phase 8's caution). 2 were within 6 m, at 6.0 m/s |
| the turn down | T1 on 18, T2 on 3, T3 on 0. It starts 2.12 s after the label, at vW 6.7 m/s, 9.4 m ahead, θ 89.5°. The board turns the new way 0.17 s later (14 of 21) |
| how the 42 end | fell before t_k 19; fell between t_k and the band 2; fell in the turn down 8; fell on the line after it 12; fell in a later climb 1; stood 8 s 0 |
| stalls (a balance fall under 6 m/s) | 18 |

- **The 19 falls before t_k** are 3.9q phase 1's falls: all 16 first turns that start at 11 m/s or more fall, 18 of the
  19 to the inside, 0.78 s after the label, still at 11.6 m/s.
- **The 8 falls "in the turn down"** come 0.32 s after its trigger, toward the face. They are mostly the up turn's own
  end: the body's bank is 54° at the trigger and the rail has passed 50° on 7 of the 8 (§4,
  [out/down-moment.md](out/down-moment.md)).
- **The 12 falls on the line:** 10 stalls, 3.6 s after the label, at 5.0 m/s.
- **The lean runs past what the stick asks on 12 of the 42:** the rail passes 50° late in the up turn (the stick's
  full lean is 50°, and the rail runs about 7° under the body's lean), and 11 of those 12 fall then.

![The 42 first climbs: metres ahead of the crest and speed](out/climb-back.png)

### 3.3 Where the time goes (REGISTRATION §5.1)

From the stick's full lock to t_k, on the 23 climbs that reach it:

| part | s | whose |
| --- | --- | --- |
| the stick's full lock to t_k | 2.20 | |
| 1. the stick to the lean asked (half of its 50°) | 0.30 | the rider's: the ask is eased in at `LEAN_IN_RATE`, 1.4 rad/s (`AttachedRider.ts:778`, applied at `:4841` in `prepareBank`) |
| 2. the ask to the body's bank (half of its value at t_k) | 0.57 | the rider's: the balance's lean (`predictiveBank`, `AttachedRider.ts:5078`; `PredictiveController.tick`, `predictiveBalance.ts:2187`) |
| 3. the body's bank to t_k | 1.28 | the board coming round on the rail it has |

The rider's two parts are 0.40 of the time (0.87 s). At t_k the body's bank is 43.7° and the rail 39.3°. On P2:
2.28 s, parts 0.30, 0.57 and 1.49, the rider's share 0.33.

![The wave gives 1.2 s; the turn takes 2.2 s](out/bars-time.png)

### 3.4 What the stick buys, by the time since it was pressed

Each S-line ride against the no-stick ride on the same wave ([out/stick-response.md](out/stick-response.md); a reading
added after the rows were read). A0, `hisway:sline`, 26 pairs:

| s since the stick | pairs still in the up turn | heading gained ° | lean asked ° | body's bank ° | the lean the carve holds ° | rail ° | yaw rate °/s | a level banked turn at that rail and speed °/s | vW |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.25 | 26 | −2.1 | 21.4 | 4.6 | 3.2 | 1.7 | 3.9 | 2.0 | 7.9 |
| 0.5 | 25 | −0.6 | 41.4 | 10.6 | 6.1 | 6.8 | 5.5 | 7.0 | 8.9 |
| 0.75 | 25 | 3.8 | 49.9 | 17.4 | 21.7 | 14.1 | 25.3 | 14.5 | 9.9 |
| 1.0 | 25 | 7.7 | 50.0 | 23.2 | 19.7 | 17.0 | 24.1 | 16.5 | 10.5 |
| 1.5 | 15 | 16.5 | 50.0 | 30.6 | 25.5 | 22.7 | 24.5 | 22.2 | 10.6 |
| 2.0 | 9 | 25.8 | 50.0 | 37.2 | 28.5 | 30.3 | 32.2 | 31.4 | 9.6 |
| 2.5 | 8 | 53.6 | 49.7 | 48.7 | 55.9 | 44.4 | 83.5 | 58.4 | 8.7 |

"The lean the carve holds" is atan(vW × yaw rate / g), the yaw rate averaged over ±0.1 s: the lean at which a body
riding that carve tips neither in nor out.

- For the first half second the board does not turn toward the face: it is 2° the other way at 0.25 s and 0.6° at
  0.5 s.
- The lean asked is full at 0.75 s. The body's bank is 17° then, and grows by about 12–25° each second from there:
  it is 20–30° short of the ask for two seconds.
- With the stick from 1.0 s (`hisway:sline1`) the response is the same from its own start (−1.9°, −0.5°, 2.9°, 9.0° at
  0.25, 0.5, 0.75 and 1.0 s). Between these two starts it is the turn's own build-up, not the place on the wave. The
  stick from the stand is different: its lean stalls while the board is still on the face (§5.3).
- From 1.0 s to 2.25 s the body's bank is 4–9° ahead of the lean the carve holds, and the rail runs about 7° under the
  body's bank. The body leans a little further than the carve holds, the rail follows the body, the carve tightens, and
  the body leans further. That loop sets the pace: slow while the rail is small, fast once it is steep, and it does not
  stop at the 50° asked (§3.2's last point, §4).
- A body tipping on its own, its feet pressing at their edge from the first instant (the game's numbers from
  `LEAN_IN_RATE`'s note: 0.68 m to the centre of mass, 0.13 m half-width), would pass 26° at 0.5 s. He is at 11°.

### 3.5 The board's carve (the registration's "radius by the rail")

Every second standing frame of the first up turns, by the rail on the water:

| rail ° | frames | vW | yaw rate °/s | radius m | a level banked turn at each frame's rail and speed, g tan(rail) / vW °/s |
| --- | --- | --- | --- | --- | --- |
| 10–20 | 787 | 10.6 | 18.4 | 31.2 | 15.9 |
| 20–25 | 476 | 10.6 | 23.5 | 25.7 | 21.9 |
| 25–30 | 420 | 10.3 | 29.2 | 19.5 | 27.8 |
| 30–35 | 358 | 10.2 | 36.7 | 15.6 | 35.2 |
| 35–40 | 247 | 9.6 | 49.9 | 11.2 | 45.1 |
| 40 or more | 373 | 9.2 | 77.6 | 6.9 | 64.2 |

In every bin the board turns as fast as a level banked turn at its rail and speed, or up to a fifth faster. The board's
grip is not what is late; the rail is small for long.

**The weathervane** (the board's yaw ledger, N·m about the vertical, + toward the open side; means over the label to
t_k): the hull's pressure −39.2, the fins −4.5, friction +1.6, the rider's coupling +41.3 (the ledger's residual: his
feet's push and his own yaw inertia), the board's own change +0.2. The water does work against the turn, as 3.9q
phase 12's weathervane, and the rider carries it. The turn that results is still the banked turn's for the rail.

### 3.6 The metres and the speed (REGISTRATION §5.2)

| stretch | n | metres | vW change | the board's speed over the ground, m/s² by term |
| --- | --- | --- | --- | --- |
| the label to t_k | 23 | runs 4.4 m further ahead | −1.03 m/s | measured −1.24: gravity +0.18, the hull's pressure −0.76, friction −0.57, the fins −0.24 (sum −1.38) |
| t_k to the band | 15 | wins 5.1 m back | −3.98 m/s | measured −2.57: gravity −0.59, the hull's pressure −0.99, buoyancy +0.17, friction −0.35, the fins −0.11, the body's own motion −0.22 (sum −2.12). vW falls by 3.19 a second |
| the turn down's first second | 21 | | | measured −2.04: gravity −1.28, the hull's pressure −0.83, buoyancy +0.38, friction −0.27, the fins −0.09, the body −0.40 |

- Until t_k the turn itself costs little: about 1.2 m/s each second, less than a straight board's loss at the foot
  (3.9q phase 7: 1.6–1.9 m/s² at 6–13 m/s).
- The speed goes between t_k and the band. The board lies along the wave 10–11 m ahead of the crest, on almost flat
  water (0.02–0.03 m up the face), and waits about 1.2 s for the wave. Nothing drives it there. Then the face arrives
  and it climbs with what is left.

### 3.7 The replay and the rule (REGISTRATION §5.3; inferred, not measured)

A point on the wave's travel line, each first climb's own start, yaw rate and change of speed
([out/replay.md](out/replay.md); `tools/replay.py`). With nothing changed it calls 40 of the 42 rides right (95 %;
two thirds were needed). A caution on that check: 21 of the 42 are falls, which the replay calls "neither" by
construction, so the check is mostly on the 21 that stood.

| one thing changed | arrive back within 6 m | … at 8 m/s or more | whose side |
| --- | --- | --- | --- |
| nothing | 2 | 0 | |
| **the rider's delay removed** (the measured heading 0.87 s sooner) | 16 | **12 (29 %)** | the rider's |
| a real carve (a 4.0 m circle from a 30° rail: 153°/s and 2.9 g at 10.7 m/s) | 11 | 1 | the board's |
| the real pull (1.41 g from a 30° rail; amendment C) | 2 | 0 | the board's |
| no fall | 15 | 1 | the rider's |
| a straight board's drag | 8 | 0 | the board's |
| the delay and no fall (the best pair) | 34 | 30 (71 %) | |
| the carve and the delay | 20 | 17 | |

**The rule's answer, as registered: "the rider's delay removed"** (12 of 42; a quarter is 10.5). No other single
change brings more than 1. The best pair is the delay with no fall. On P2 the same: the delay 14 of 42, no other more
than 1.

**Two readings added after the rows were read** (labelled post hoc; they do not change the rule's answer):
- **The dose.** The heading sooner by 0.2, 0.4, 0.6, 0.8, 1.0 and 1.2 s brings 0, 2, 11, 15, 17 and 20 of 42 back at
  8 m/s or more (with no fall: 3, 11, 25, 31, 33 and 32). Under 0.6 s it does almost nothing.
- **A check on the delay case.** As registered, the heading moves earlier and the change of speed stays where it was
  in time. If the turn's own loss of speed moves earlier with the turn, 2 of 42 arrive at 8 m/s or more (12 arrive, at
  6.8 m/s), and 8 of 42 with no fall. The truth is between the two: part of the loss is the carve's and part is the
  wait at the foot.

So the rule's answer is on the rider's side, and it is soft. What both versions agree on: only a turn that is over
sooner brings boards back with speed; the carve, the pull, the drag and the falls alone do not.

![What would bring the board back at 8 m/s or more](out/bars-replay.png)

![How much sooner the turn must come](out/bars-dose.png)

### 3.8 The bins

By the speed and the height at the label ([out/climb-tables.md](out/climb-tables.md)). Every label is at 0.1–0.2 of the
face but one (by its definition), so the bins differ by speed only.

| arm | vW at the label | share at the label | first climbs | fell before the band | heading by 1.2 s ° | t_k s | back to the band | stood 8 s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A0 | 9–11 | under 0.1 | 1 | 0 | 22.5 | 1.45 | 0 | 0 |
| A0 | 9–11 | 0.1–0.2 | 25 | 5 | 29.6 | 1.52 | 15 | 0 |
| A0 | 11–13 | 0.1–0.2 | 16 | 16 | 18.7 | — | 0 | 0 |
| P2 | 9–11 | under 0.1 | 1 | 0 | 20.3 | 1.60 | 0 | 0 |
| P2 | 9–11 | 0.1–0.2 | 24 | 1 | 23.7 | 1.69 | 17 | 2 |
| P2 | 11–13 | 0.1–0.2 | 17 | 11 | 26.0 | 1.60 | 2 | 0 |

No first climb starts at 7–9 m/s. At 11 m/s or more, no A0 board gets as far as t_k.

### 3.9 A0 against P2 (`&facePicture=on`)

Paired by seed, wave and script ([out/lines-arms.md](out/lines-arms.md)); the climb drives unless said.

| | A0 | P2 |
| --- | --- | --- |
| fell before t_k | 19 | 11 |
| standing 1.2 s after the label | 23 | 33 |
| heading by 1.2 s, paired median (G1) | | −2.84° (n 41): fails G1's 2° |
| t_k after the label | 1.52 s | 1.68 s; +0.21 s paired where both reach it (n 22) |
| the farthest point | 10.9 m | 11.6 m |
| back within 6 m | 15, at 2.70 s, 5.0 m/s | 19, at 2.98 s, 4.5 m/s |
| back within 6 m at 6 m/s or more | 0 | 0 |
| stalls | 18 | 27 |
| stood 8 s | 0 | 2 |
| at the turn down, the board turns the new way after (G2) | 0.17 s | 0.42 s; +0.13 s paired (n 9) |
| balance falls by 8 s (S1; of 52 rides) | 52 | 50 |
| seconds in the band over tS 2–8, mean (C1) | 0.21 | 0.19; paired median 0.00 |
| vW at tS 5, mean with a fall as 0 (V1) | 0.80 (8 standing) | 1.40 (14 standing); paired median 0.00 |

P2 gets more riders through the first turn, as 3.9q phase 22 found. They come round later, run further out, come back
slower and stall more. It does not bring a board back with speed. Its two rides that stand 8 s both start at 9–11 m/s.

### 3.10 The climb drive against the S-line (A0, the same waves)

[out/lines-drive-A0.md](out/lines-drive-A0.md). Holding the turn instead of turning back at 1.2 s changes little:
balance falls by 8 s 50 → 52 of 52; seconds in the band over tS 2–8, mean 0.16 → 0.21 (paired median 0.00); standing
at tS 5: 13 → 8; stalls 24 → 26. The S-line's rider turns back at the foot and stalls there; the climb's rider waits
at the foot and stalls coming back.

## 4. The held start, on both waters (seeds 1–3, 44 crests a water)

Each rider is placed at 50° across the face at 5 m/s, in Compress, as 3.9j's C2b placed him. The first step below a
fifth of the face is the label, and the same climb drive follows. At the label he is 6.1 m ahead of the crest at
9.5 m/s on today's water, and 6.2 m ahead at 7.9 m/s on the right water. [out/held.md](out/held.md),
[out/down-moment.md](out/down-moment.md).

| A0, the climb riders | today's water | the right water (`&flowW=kinematic`) |
| --- | --- | --- |
| with a label | 38 of 44 | 38 of 44 |
| heading by 1.2 s | 22.6° (n 27) | 39.3° (n 21); +18.9° paired |
| t_k after the label | 1.30 s (27 reach it) | 0.67 s (33) |
| the farthest point | 9.2 m ahead of the crest | 7.3 m |
| back within 6 m of the crest | 13, at 1.85 s, at 6.6 m/s | 24, at 1.16 s, at 6.9 m/s |
| climbs reached (the share's measure) | 6 | 10 |
| seconds in the band over 2–8 s, mean | 0.08 | 0.90 |
| reach the turn down's trigger | 24 | 20 |
| … and fall within 0.5 s of it | 20 | 12 |
| stalls | 12 | 26 |
| fall by 8 s | 44 of 44 | 44 of 44 |

- **Started nearer the wave and slower, the boards come back sooner and faster** than from your catch (6.6 against
  5.0 m/s), and still under the round's 8 m/s. Every ride falls by 8 s on both waters.
- **Most fall at the end of the up turn, to its inside: the lean does not stop at what the stick asks.** On today's
  water, at the turn down's trigger (1.77 s after the label, 8.8 m/s, 8 m ahead of the crest) the lean asked is 31° and
  coming off, the body's bank is 67°, the rail 68°, and the board turns at 140°/s. 20 of the 24 that get there fall
  0.14 s later, with the board on its edge (rail 88°). The reader files them under "fell in the turn down" by their
  time. They are the up turn's own end, not the turn back.
- **The same end shows from your catch, smaller.** The rail passes 50° on 12 of the 42 first climbs, and 11 of those
  fall then: 7 of the 8 "in the turn down" (0.32 s after its trigger, the body's bank 54° at the trigger), both
  "between t_k and the band", and 2 before t_k.
- **On the right water the board comes round twice as fast** (0.67 s) and runs less far, and the riders are in the
  band for 0.9 s instead of 0.1 s. More then stall (26 against 12). Prediction 17 holds: 6 → 10 climbs reached.
- **P2 on today's water:** falls in the first up turn 17 → 11; 23 back to the band at 6.5 m/s; stalls 12 → 18; all
  fall by 8 s.

![The held start: the speed back on the band](out/bars-held.png)

## 5. Amendment D: the stick pressed as he stands (seeds 1–5)

Registered with its predictions before its rows (`06e990c8`). Two probe drives, `hisway:sline0` and `hisway:climb0`:
the S-line and the climb with the stick from the first standing step, 0.5 s sooner than `hisway:sline` and
`hisway:climb`, ridden on the same waves in the same process. It is a dose of the stick's timing, not an arm: it shows
what the earliest possible stick buys. Control D.3 passes (§2).

### 5.1 The registered measures: the first climbs labelled on both drives

A0, `hisway:climb` → `hisway:climb0` ([out/lines-start-A0.md](out/lines-start-A0.md); P2 in
[out/lines-start-P2.md](out/lines-start-P2.md)):

| measure (the 17 first climbs labelled on both drives, unless said) | `hisway:climb` → `hisway:climb0` |
| --- | --- |
| tS at t_k, paired median | −0.06 s (n 8; 9 → 8 reach t_k) |
| the farthest point ahead of the crest, paired median | −0.43 m (n 8) |
| back within 6 m of the crest | 6 → 4 |
| … at 6 m/s or more | 0 → 0 |
| vW back at the band | 5.16 → 4.32 m/s |
| falls before the band | 8 → 10 |
| the first up turn's heading by 1.2 s after the label, paired median (G1) | +1.49° (n 17) |
| balance falls by tS 8, all 26 rides (S1) | 26 → 25 |
| seconds 2–6 m ahead of the crest over tS 2–8, paired median, all 26 (C1 by the band) | 0.00 s (means 0.29 → 0.11) |
| vW at tS 5, paired median, a fallen ride counting 0, all 26 (V1) | 0.00 m/s (standing then 2 → 2) |
| stalls (balance falls under 6 m/s), all 26 | 12 → 13 |

Where the stick from the stand still takes the board to the lower face, the label comes at tS 1.40 against 1.47, 7.1 m
ahead of the crest against 7.2, and the board's course keeps pace 0.06 s sooner (8 pairs). Nothing comes back at 6 m/s
or more. P2 says the same: t_k 0.15 s sooner (n 9), 7 → 6 back within 6 m, none at 6 m/s or more.

### 5.2 Every ride that stood, labelled or not

With the stick from the stand some boards never reach the lower face, so they carry no label and §5.1 leaves them out.
[out/start-rides.md](out/start-rides.md) lists every ride (a reading added after seeds 1–3 were seen):

| what became of the ride (A0, 26 rides on each drive) | stick from tS 0.5 (`hisway:climb`) | stick from the stand (`hisway:climb0`) |
| --- | --- | --- |
| reached the lower face (a first turn is labelled), then fell | 21 | 17 |
| no label: fell in the first second | 1 | 2 |
| no label: fell at the top of the face within 3 s | 2 | 3 |
| no label: fell on the face within 3 s | 1 | 2 |
| no label: rode the face, fell after 3 s | 1 (at 4.7 s) | 1 (at 6.3 s) |
| no label: stood 8 s | 0 | 1 |
| fell within 1.5 s of standing | 1 | 6 |
| fell within 2.5 s of standing | 13 | 15 |
| standing at tS 5 (at 6 m/s or more) | 2 (1) | 2 (1) |
| standing at tS 7.9 (at 6 m/s or more) | 0 | 1 (1) |

The early stick keeps four more boards off the lower face. Three of them fall sooner instead: at 0.57 s, at 1.28 s on
the face, and at 2.2 s at the top, where the board has swung to θ 103° with the rail at 80°. The fourth is the ride of
§5.4. P2: 20 → 16 reach the lower face, 1 → 5 fall within 1.5 s, and no `hisway:climb0` ride stands 8 s.

Across A0's seven drives in this round, the ride of §5.4 is the only one standing at 8 s at 6 m/s or more (it is the
same ride on `hisway:sline0` and `hisway:climb0`, which differ only after a label). The four
no-stick rides that stand 8 s end at 1–4 m/s ([out/start-rides-p1.md](out/start-rides-p1.md)). On P2 one ride with
the stick from 1.0 s also stays on the face (seed 3, wave 9: 6.2 m/s at tS 5, 10 m/s as it reaches the foot at 7.9 s).

### 5.3 The lean during the drop

[out/drop-lean.md](out/drop-lean.md) (a reading added after seeds 1–3 were seen; A0, medians of the rides still in the
up turn's stick, toward the open side):

| tS s | stick from the stand: rides | body's bank ° | rail ° | vW | share of the face | stick from tS 0.5: rides | body's bank ° | rail ° |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.5 | 26 | 10.0 | 7.4 | 6.7 | 0.63 | 26 | 0.2 | 0.0 |
| 0.75 | 25 | 15.9 | 12.8 | 7.9 | 0.56 | 26 | 4.6 | 1.7 |
| 1.0 | 24 | 16.7 | 12.6 | 8.8 | 0.43 | 25 | 10.6 | 6.8 |
| 1.25 | 24 | 12.8 | 8.2 | 9.6 | 0.31 | 25 | 17.4 | 14.1 |
| 1.5 | 20 | 16.7 | 11.8 | 10.4 | 0.19 | 25 | 23.2 | 17.0 |
| 1.75 | 18 | 33.2 | 29.7 | 10.3 | 0.11 | 21 | 26.9 | 20.5 |
| 2.0 | 14 | 46.5 | 35.7 | 10.6 | 0.06 | 16 | 30.8 | 23.7 |
| 2.5 | 8 | 33.9 | 30.2 | 9.2 | 0.06 | 9 | 37.2 | 30.3 |

The lean asked is 50° from tS 0.75 with the stick from the stand, and from tS 1.25 with the later stick.

- **The early lean stalls on the face.** With the stick from the stand the body is at 16–17° by tS 0.75–1.0, falls back
  to 13° at tS 1.25, and is still at 17° at tS 1.5, while the board runs down the lower face from 8 to 10.4 m/s. The
  later stick's lean has caught it up by tS 1.25 (17°).
- **The board stops turning there.** Its yaw rate toward the stick is 19 °/s over tS 0.5–1.0, 0.2 °/s over tS 1.0–1.5,
  and 40 °/s over tS 1.5–2.0. Against the no-stick ride the heading gained is 7.9° at tS 1.0 and 9.4° at tS 1.75
  ([out/stick-response-d.md](out/stick-response-d.md)). Which term holds it was not measured: the ledger's half-second
  means are in the output, and 3.9q phase 12's weathervane (the water turning the nose down the face) fits.
- **At the foot the lean runs.** From tS 1.5 to 2.0 it goes from 17° to 47°, where the later stick's goes from 23° to
  31°, and the heading gained is 25° at tS 2.0 against the later stick's 16.5°. These are medians of the rides still
  in the turn: 14 of the 26 at tS 2.0, and 15 of the 26 have fallen by tS 2.5.
- **So the stick's start is not the lever.** The lean it starts cannot grow on the face, and what it gains at the foot
  it loses in falls.

### 5.4 One wave, two rides

![On one wave: the turn over a second sooner, and he rides on](out/two-rides.png)

Seed 2, wave 15, A0 (`tools/tworides.py` prints the rows by the half second).

| tS s | stick as he stands: m ahead of the crest | vW | θ ° | body's bank ° | stick 0.5 s later: m ahead of the crest | vW | θ ° | body's bank ° |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1.0 | 5.2 | 7.9 | 7.7 | 9.5 | 5.2 | 8.1 | −3.3 | 9.3 |
| 1.5 | 6.6 | 9.4 | 1.3 | 15.2 | 6.8 | 9.8 | 3.5 | 17.7 |
| 2.0 | 8.4 | 9.9 | 33.2 | 46.5 | 8.5 | 10.2 | 9.4 | 21.9 |
| 2.5 | 8.8 | 8.4 | 53.0 | 29.1 | 10.1 | 10.5 | 16.4 | 27.5 |
| 3.0 | 8.1 | 8.5 | 42.7 | −5.3 | 11.4 | 10.4 | 25.9 | 32.5 |
| 4.0 | 7.6 | 7.9 | 37.7 | −1.9 | 12.3 | 9.3 | 37.8 | 28.2 |
| 5.0 | 7.4 | 8.1 | 35.1 | −2.6 | fell at 4.47 s | | | |
| 8.0 | 8.1 | 9.4 | 32.4 | −26.5 | | | | |

With the stick from the stand the lean runs from 15° to 47° between tS 1.5 and 2.0 and the board is round to 53° by
tS 2.5, before it has passed below a fifth of the face. The stick then eases (before a label the S-line's stick steers
for a heading 50° from the wave's fall line, and comes off as the board nears it), and he holds a line 28–54° across the wave, 7.3–8.1 m ahead of the crest at 0.20–0.36
of the face, at 7.7–9.4 m/s, to the end of the 8 s. With the stick 0.5 s later the lean creeps (22° at tS 2.0, 33° at
3.0), the board reaches the lower face, runs to 12.3 m ahead of the crest and he falls at tS 4.47.

Two cautions. It is one ride. And it holds its speed a little ahead of the 2–6 m band this round measures against, so
the band's 6 m edge is a strict mark on a wave of this size.

## 6. The predictions, scored

Written before any row (REGISTRATION §6). A0, seeds 1–5.

| # | prediction (probability) | result |
| --- | --- | --- |
| 1 | controls 1 and 2 pass at the first try (0.75) | yes |
| 2 | 19–22 of about 42 fall in the first 1.2 s as the S-lines do (0.9) | yes: 19 |
| 3 | 28–38 first climbs end in a fall before t_band (0.55) | no: 21 |
| 4 | of the climbs standing at 1.2 s, 60 % or more pass keep-pace within 4 s (0.6) | yes: 22 of 23 |
| 5 | t_k is 1.6–2.6 s after the label (0.5) | no: 1.52 s |
| 6 | 6–8.5 m ahead at the label, 9–13 m at the farthest point (0.6) | yes: 7.1 and 10.9 m |
| 7 | climbs reached: 2–10 (0.45) | yes by the share: 10. By the band 2 |
| 8 | those that reach the band arrive at 5.5–7.5 m/s (0.55) | no: 5.0 m/s |
| 9 | T3 ends more climbs than T1 (0.4) | no: T1 18, T3 0 |
| 10 | more than half of those reaching the turn down standing fall in it, most toward the face (0.55) | no: 8 of 21. Toward the face: yes, 7 of 7 known |
| 11 | no climb ride stays at 6 m/s or more through tS 8 (0.7) | yes |
| 12 | C1, climb against S-line: median difference 0.00 (0.6) | yes |
| 13 | V1, the same: median difference 0.00 (0.6) | yes |
| 14 | P2: 5–12 fewer fall before t_band (0.5) | yes: 9 fewer (21 → 12) |
| 15 | P2: t_k 0.1–0.4 s later (0.5) | yes: +0.21 s |
| 16 | P2: at least 3 more climbs reached (0.4) | no: 10 → 11 |
| 17 | the held start on the right water reaches more climbs than on today's (0.65) | yes: 6 → 10 (A0, the climb riders) |
| 18 | the replay calls two thirds or more right (0.6) | yes: 40 of 42 |
| 19 | the rule names "a real carve" (0.4) | no |
| 19a | … "the rider's delay removed" (0.2) | yes |
| 20 | phase 1 ends in a stop with options (0.7) | yes |
| 21 | a rider-side switch is built and passes (0.1) | no: none built |

Amendment D's predictions (written before its rows; A0, `hisway:climb0` against `hisway:climb`, seeds 1–5):

| # | prediction (probability) | result |
| --- | --- | --- |
| D1 | t_k comes 0.2–0.45 s sooner in tS (0.6) | no: 0.06 s (n 8) |
| D2 | the farthest point is 0.5–1.5 m nearer the crest (0.55) | no: 0.43 m (n 8) |
| D3 | boards back within 6 m arrive at 5.8–7.2 m/s (0.5) | no: 4.3 m/s |
| D4 | at least 3 come back within 6 m at 6 m/s or more (0.5) | no: 0 |
| D4a | … at least 1 at 8 m/s or more (0.15) | no: 0 |
| D5 | falls before the band are no more than `hisway:climb`'s (0.6) | no: 8 → 10 |
| D6 | no `hisway:climb0` ride stands 8 s (0.75) | no: 1 does (§5.4) |
| D7 | C1 by the band and V1 at tS 5 keep a paired median of 0.00 (0.7) | yes |

I expected the earliest stick to bring the turn a quarter to half a second sooner. It brings it 0.06 s sooner.

I expected the board's carve to be the limit and gave the rider's delay 0.2. The carve was wrong twice over: the board
turns as a banked turn should for its rail, and the 4 m circle I took from the real surfers' turn is 2.9 g at the
game's speed.

## 7. Why phase 2 is not opened, and the options

REGISTRATION §8 opens phase 2 only if the limit is the rider's own movement and a physical change follows, and stops
it if the fix needs a design choice. The rule's answer is on the rider's side. I stop, because no physical change
follows that is not a rebuild, and the size of what is needed makes it a new move:

1. **Every direct way to take the delay away has been built.** The delay is the ask's ramp (0.30 s) and the body's
   lean behind it (0.57 s).
   - A faster ask (`?entryPace`, `?leanPace`, `?boardFirst=pace`, A2): the ask is not what is late. It is full 0.75 s
     after the stick, when the body is at 17°.
   - A body that follows the ask sooner (3.6l's designs, 3.9l's hip throw, 3.9q's `?upTurn`, its rail cap and its
     measured rows): each turned the board the wrong way first, or traded first-turn falls for turn.
   - The rail ahead of the body (3.6j's turn first, 3.8p's board first): neither passed.
   All of these are on REGISTRATION §8's list. What they gained is on record as a few degrees by half a second
   (`?entryPace`: about 8° more lean; `?leanPace=stance`: 1.1°), or about 0.3 s on a reversal (A1).
2. **The size needed is of another order.** A turn less than 0.6 s sooner brings almost nothing back (§3.7's dose).
   A turn 0.6–0.9 s sooner is a turn of about 1.3–1.6 s from the stick to a course along the wave, at 9–11 m/s. The
   real surfers' bottom turn is 0.96 s for 100° at 7.3 m/s. That is a move to design, not a pace to raise.
3. **The lean has no stop.** At 11 m/s or more the body already leans in faster than the rail follows (3.9q phase 1;
   the 19 falls before t_k here, all 16 of the fast starts). Late in the turn the lean runs past what the stick asks
   (12 of 42 from the catch; 20 of 24 on the held start). A quicker lean alone makes more of both.
4. **The rule's answer is soft** (§3.7's check): if the turn's loss of speed comes sooner with the turn, a turn 0.9 s
   sooner brings 2 of 42 back at 8 m/s, and most come back at about 7 m/s.
5. **The player's own lever does not do it** (§5). The stick pressed as he stands brings the turn 0.06 s sooner: the
   lean it starts waits at about 17° while the board runs down the face. One ride of 26 shows what the target is
   worth: round before the foot, it rides 8 s at 8–9 m/s.

A1 (`&reverseDip=sink-pace-compress`) for the turn back down is not proposed either (amendment D.6): no board reaches
the turn down with speed to keep.

### The options (your call)

| | option | what it is | cost | what this round says |
| --- | --- | --- | --- | --- |
| A | **Give the first turn to the pivot's designer** (3.9s, already approved) | 3.9s designs how the board swings round fast under a rider who stays on. The first turn up the face needs the same thing at a smaller size. One design carries both targets: Snap's pivot, and a first turn that is on a course along the wave about 1.3 s after the stick (today 2.2 s) at 9–11 m/s, whose lean stops where the stick asks, with no more falls. | No new round: one more target in a brief that is already written. Builds only after you approve the design. | Pictures 2 and 4 are the target. The risk is the one 3.9s already carries: ten faster leans failed. |
| B | **A design round for the first turn alone** | The same target, designed by itself after the pivot. | One more design round (Fable, xhigh), then builds. | As A. |
| C | **Press the stick as he stands** (no build) | The earliest a player can start the turn. Measured in amendment D on the same 26 waves (§5): the turn comes 0.06 s sooner; 6 fall in the first 1.5 s against 1; none comes back at 6 m/s or more; 1 ride of 26 stays on the wave for 8 s at 8–9 m/s. | Nothing to build. It is how you could ride it today. | It is not a fix: it trades the foot's stall for early falls. It is the one way to see today what a turn finished before the foot is worth (pictures 7 and 8). |
| D | **Measure Medium waves** (no build) | This round is Big waves only. At the same lean a slower board turns faster (picture 5), and it runs less far ahead. Medium has not been measured on today's wave. | One measuring round, about an hour of runs. | Not measured. The law it rests on is: the board turns as a banked turn in every bin (§3.5). |
| E | **The wave's side** | The part of the wave that drives the board reaches 6 m ahead of the crest, and he is past it 1.25 s after standing. Started nearer the wave, more boards come back and faster; on the right water the board comes round twice as fast and is in the band 0.9 s instead of 0.1 s (§4). A taller or steeper face would give the turn more room. | Wave-track work. The right water breaks the catch (3.9g, 3.9k), and you put the reef's wall last. | Better, and all still fall by 8 s (picture 6). The wave alone does not answer it. |
| F | **Leave the first turn as it is** | The stall at the foot stays: 18 of 42 first climbs in A0. | Nothing. | |

**Measured and not offered:** a tighter carve (the board already turns as a banked turn does; a real surfer's pull
brings 0 back); less drag (0 back, and the advisor's ruling stands that it would be a fake); P2 as an improvement;
anything that holds the board on the face.

**My recommendation, for what it is worth:** A. The first turn and the pivot fail at the same place, the body getting
onto the rail fast and stopping there without a fall, so one design should answer both. Three things from this round
belong in its brief: the lean cannot grow while the board runs down the face (§5.3); once it grows it does not stop
at what the stick asks (§3.2, §4); and a board that is round before the foot keeps 8–9 m/s (§5.4). C is not a fix.

### The pictures

1. [out/climb-back.png](out/climb-back.png): the 42 first climbs, metres ahead of the crest and speed (the question).
2. [out/bars-time.png](out/bars-time.png): the wave gives 1.25 s, the turn takes 2.2 s (options A and B).
3. [out/bars-replay.png](out/bars-replay.png): what would bring the board back at 8 m/s or more.
4. [out/bars-dose.png](out/bars-dose.png): how much sooner the turn must come (options A and B).
5. [out/bars-speed.png](out/bars-speed.png): the same lean turns a slower board faster (option D).
6. [out/bars-held.png](out/bars-held.png): started nearer the wave, the speed back on the band (option E).
7. [out/two-rides.png](out/two-rides.png): one wave, two rides; the stick pressed as he stands against 0.5 s later
   (option C, and the target of options A and B).
8. [out/bars-start.png](out/bars-start.png): the stick as he stands against 0.5 s later, counts of 26 rides (option C).

## 8. The registration's timing

Every time is UTC on 2026-12-11. Commit times are the committer's; run times are the queue's log.

| commit | time | what | the first run or read it governs |
| --- | --- | --- | --- |
| `666c4ddd` | 16:51:20 | the registration | written under the HOLD; nothing ran |
| `16e294a6` | 19:07:37 | amendment A | before any build |
| `a4565b28` | 19:11:30 | the probes, tools and jobs | bundles built 19:11:33; the smoke run (seed 8, 4 periods; disclosed in amendment B, not scored) 19:11:38–19:18:36 |
| `b5b78881` | 19:20:17 | amendment B and the readers | phase 1's first run started 19:20:25 |
| `438558df` | 19:22:54 | the replay and the held start's reader | 3.9q's S-line rows first read with the committed reader about 19:25 (disclosed in amendment C) |
| `2d29062e` | 19:27:19 | the picture's script | |
| `de54de58` | 19:28:59 | one reader column corrected | |
| `81a0d7fc` | 19:31:37 | amendment C (the replay's delay case; "the real pull") | seed 1's files were complete at 19:35:44; the first registered rows were read about 19:36 |
| `737f8efe` | 19:36:32 | the bar picture's script | |
| `e3c63d67` | 19:39:36 | the cut by the stick's start | a reading added after seed 1's rows were seen |
| `4f8fcacc` | 19:40:17 | the drop from the stand | a reading added after seed 1's rows were seen |
| `6b52de8a` | 20:18:14 | phase 1's outputs; the replay's dose | the catch runs ended 20:07:12; the full read was about 20:11 |
| `06e990c8` | 20:23:09 | amendment D (the stick from the stand) with its predictions | its bundle was built 20:23:13; its first run started 20:39:03 (a first start at 20:38:00 failed at once on all five jobs; §9) |
| `7ea792d0` | 20:24:55 | the stick-response reading | a reading added after the rows were read |
| `f693e4da` | 20:30:46 | the pictures' labels | |
| `28ed80e7` | 20:38:54 | amendment D's job file: the bundle's path | the failed start was 20:38:00–20:38:25 (no row written); the real first run started 20:39:03 |
| `94ff97d3` | 20:56:45 | the held start's outputs; the turn-down reading; control D.3's comparison corrected | the held runs ended 20:51:59; D.3's first try was about 20:55; D's seed 1 was first read 20:56:28 |
| `d45ba92b` | 21:11:46 | the lean during the drop (`dropread.py`) | readings added after D's seeds 1–3 were read (seed 3 ended 21:08:06; read 21:08–21:11), before seeds 4–5 |
| `63122b01` | 21:17:03 | the cut by the stick's start gains tS at t_k | the same |
| `68fbcafa` | 21:49:40 | every ride that stood (`startrides.py`); two rides on one wave (`tworides.py`); the held start's bar picture | the same |
| `abaf0cef` | 21:50:31 | the drop reading's yaw table | the same |
| this README's commit | | amendment D's outputs and this README | D's runs ended 21:57:01 (they were paused 21:15:24–21:49 by the coordinator's frame-rate window); the full read of seeds 1–5 was 21:57:13–21:58 |

The held start's runs went 19:53:01–20:51:59, under the registration and amendments A and B; its reader was committed in
`438558df`, before its first run.

## 9. What was changed after rows were seen (disclosed)

- **The readers committed before any registered row:** `climbread.py`, `lines.py`, `controls.py`, `replay.py`,
  `heldread.py`.
- **Corrected before any registered row** (amendment C): the radius table's reference column; the replay's delay case.
- **Added after rows were seen, and labelled so where quoted:** the cut by the stick's start (`bystart.py`), the drop
  from the stand (`fromstand.py`), the replay's dose and its check on the delay case, the stick-response reading
  (`stickresponse.py`), the moment the turn down is asked (`downmoment.py`), the pictures' titles, and amendment D's
  two drives (registered with predictions before their rows).
- **Added between amendment D's seeds 1–3 and its seeds 4–5** (seeds 1–3 were read while 4–5 ran): the lean during the
  drop (`dropread.py`), `bystart.py`'s tS at t_k, every ride that stood (`startrides.py`) and the two-ride picture
  (`tworides.py`). None is a registered measure. `startrides.py`'s classes were regrouped once after all five seeds
  were read; it lists every ride, so the classes only group them.
- **Amendment D's first start failed** (20:38:00–20:38:25): the job file named the bundle by a path the queue does not
  resolve, so each of the five launches exited at once (module not found). No game process ran and no row was
  written. The path was corrected (`28ed80e7`) and the queue restarted at 20:39:03. The failed log is kept.
- **Control D.3 was changed after its first try.** It compared all rows in file order and failed on the place of one
  row that carries no script (it is written after the process's first `stand` row, whose script differs between the
  two processes). It now compares the rows with a script and those without apart, each in order (`94ff97d3`).
- **The held start's "fell in the turn down" label misleads.** `heldread.py` counts any fall after the trigger when
  the board never turned the new way. `downmoment.py` reads the moment itself (§4); the label is left as written.
- **Amendment D's last two seeds were paused** from 21:15:24 to 21:49 by the coordinator's frame-rate window (SIGSTOP
  and SIGCONT; the probe steps a fixed dt, so the rows are unchanged) and ended at 21:57:01. I started and resumed
  no game process in that window. Before I had read the pause note I ran short readers on the finished seeds in it
  (single Python processes of a few seconds each, between 21:16 and 21:33).
- **The held start's budget columns** were per step in the first version of `heldread.py`; they are multiplied by 60
  and relabelled. Seen on the smoke run, before any registered row.
- **Nothing was tuned on rows:** the climb drive's numbers (85°, 0.9 s, 4 m, 4.0 s, ±10°, 1.0 s) are the
  registration's.

## 10. Limits

- **One wave size and one way of riding.** Big waves with `vb` at the Canyon, your way. Medium is not measured.
- **Test riders, not you.** The stick is a controller's. Amendment D moves its start; it does not ride as a person
  would.
- **The replay is a point on a line.** It does not move the turn up the face, it holds the crest's speed and the flow
  at their values at the label, and its "delay" case rests on where the speed's change is put (§3.7).
- **The share misreads far ahead of the crest** (3.9q phase 8). Where it matters the metres ahead of the crest are
  used.
- **The band's 6 m edge is a strict mark.** The one ride that keeps its speed for 8 s rides 7.3–8.1 m ahead of the
  crest, at 0.20–0.36 of the face (§5.4). "Back within 6 m" may undercount boards that the wave still carries.
- **One wave of seed 3** (wave 10) shows vW dropping by 3–5 m/s for a step or two in the first half second; the rows
  are the probe's own and are left in.
- **Phase 2's benches (hw, rb1) and the stability report were not run:** nothing in `src` changed, so there is nothing
  for them to judge. `git diff 31718979 HEAD -- src scripts` is empty.

## 11. How the Surfer Moves: the edits this round needs

Anchored on version 98 (`claude/ride-everything` 3a5ee0a5). The brief names version 95; the sentences quoted below
were checked in versions 97 and 98. The page's line numbers are from another build, so the anchors are the function names
and the sentences. This branch's lines are given where a number is new.

1. **Step 5e, `prepareBank()`**, after the sentence "In the first turn after the stand this ramp is about a fifth of
   the 1.27 s it takes to reach a heading of 15° (3.9q's eighth phase).": add "From your catch on Big waves, the stick's
   full lock to a course that keeps pace with the wave takes 2.2 s: 0.30 s for this ramp, 0.57 s for the body's lean
   behind it, and 1.28 s for the board to come round on the rail it has (3.9h)."
2. **Step 5f, the balance** (`humanBank()`, `predictiveBank()`): add "After the stick, the board does not turn toward
   it for half a second (it is 2° the other way at 0.25 s). The body's lean is 11° at 0.5 s, 23° at 1.0 s and 37° at
   2.0 s, against the 50° asked from 0.75 s. It stays 4–9° ahead of the lean the board's carve holds, the rail follows
   about 7° behind the body, and the carve tightens as the rail grows: that loop sets the turn's pace (3.9h, each
   S-line ride against the no-stick ride on the same wave). Late in the turn the lean runs on past the 50° asked: the
   rail passes 50° on 12 of 42 first climbs, and 11 of those fall then. With the stick from the first standing step
   the lean waits at about 17° while the board runs down the face (tS 0.75 to 1.5) and runs to 47° once at the foot
   (3.9h amendment D)."
3. **Where the turn comes from** (or step 6, the water): add "In every bin of the rail from 10° to 40° and more, the
   board turns as fast as a level banked turn at its rail and speed, g·tan(rail)/V, or up to a fifth faster (3.9h, the
   first turns up the face at 9–11 m/s). This agrees with 3.6k and 3.9r."
4. **What goes wrong, the 3.9q block:** replace the paragraph that begins "Next: the climb back up the face (3.9h),
   which you approved to follow the line." with a 3.9h item:
   - title: "3.9h: he cannot climb back with speed, because the turn is over too late."
   - "From your catch on Big waves he stands 2.8 m ahead of the crest and leaves the part of the wave that drives the
     board (2–6 m ahead) 1.25 s later. From the stick, the turn takes 2.2 s to bring the board along the wave. By then
     it is 11 m ahead of the crest on almost flat water, and it loses about 3 m/s each second while the wave catches
     up."
   - "Of 42 first turns up the face held as a climb, 15 boards came back within 6 m of the crest, at 5.0 m/s; none at
     6 m/s or more. 19 fell in the turn (all 16 that started at 11 m/s or more), 8 in the turn back down, 12 on the
     line after it, and none stood 8 s."
   - "Replayed, only a turn that is over sooner brings boards back at 8 m/s or more: 0.6 s sooner 11 of 42, 0.9 s
     sooner 12, and far fewer if the turn's loss of speed comes sooner with it (2 of 42). A carve at a real surfer's
     pull, a straight board's drag and no falls each bring 0 or 1."
   - "With `?facePicture=on` (P2) fewer fall in the turn (11 against 19), but the board comes round 0.2 s later and
     more stall (27 against 18)."
   - "Pressing the stick as he stands brings the turn 0.06 s sooner and more early falls (6 of 26 in the first 1.5 s
     against 1). One ride of 26 came round before the foot and rode 8 s at 8–9 m/s."
   - "Placed across the face nearer the wave, more boards come back, at 6.6 m/s, and all still fall by 8 s."
   - picture: `docs/research/stability/climb-back/out/two-rides.png` (or `out/climb-back.png`).
   - "Nothing was built. The options are your call (the card below)."
5. **What goes wrong, 3.9q's seventh phase** ("The board runs at the beach: from the stand its course stays within
   about 3° of the wave's own travel …"): add "3.9h's rows from the stand: 2.8 m ahead of the crest at the stand,
   6.0 m at 1.25 s, 9.7 m at 2 s (no stick)." The paragraph's "its heading has moved about 4° by 1.5 s and 15° by 2 s"
   stands beside 3.9h's 7.7° and 16.5° at 1.0 s and 1.5 s after a stick at 0.5 s, measured against the no-stick ride.
6. **The 3.9f block**, after "so reaching it in time, the movement lever, comes first": add "3.9h measured the reach:
   the wave gives the first turn 1.25 s and the turn takes 2.2 s."
7. **The sentence "P2 stays a switch for you to ride if you want to feel the first fast turn; neither the builder nor
   the coordinator recommends it as an improvement."**: keep, and add "On the climb it brings no board back with speed
   (3.9h)."
8. **What to change:** a new option card after S, "T. The first turn's pace", with what 3.9h found (item 4) and the
   options of this README's §7, as his call. Card S (the pivot, 3.9s) gains one line if he picks option A: "The
   designer also carries the first turn's target: a course that keeps pace within about 1.3 s of the stick at
   9–11 m/s, with no more falls."
9. **The header's update line:** add "Updated 2026-12-11 with 3.9h (`claude/climb-back`, phase 1; nothing built)."

## Coordinator's check (Claude, Opus 5.5, 2026-12-11)

The builder's text above is unchanged.

- **Recounted independently from the raw rows** (A0, the two climb drives, seeds 1–5; my own reader on `b`, `f` and `c` rows and the summaries, not this branch's tools):
  - 52 rides stand; all 52 fall by tS 8;
  - 42 first climbs are labelled;
  - 15 come back within 6 m of the crest after the farthest point, at a median 5.04 m/s (fastest 5.97);
  - 0 come back at 6 m/s or more.

  These match §3.2.
- **§5.4's ride** (seed 2, wave 15, `hisway:climb0`):
  - over tS 3–8 it rides 7.3–8.1 m ahead of the crest, at 7.4–9.4 m/s;
  - its slowest frame is 7.36 m/s at tS 4.65;
  - so "7.7–9.4 m/s" in §5.4 and §10 is the half-second table's range, not the ride's.
  - The same wave with the stick 0.5 s later falls at tS 4.47, as stated.
- **§3.7's "arrive back within 6 m"** is the registration's "arrived" (§5.3): back within 6 m of the crest before the speed falls under 6 m/s, within 4 s of the label. So "nothing changed: 2" does not contradict §3.2's 15, which came back slower, after first falling under 6 m/s.
- **Three readings to quote with care:**
  - **§3.3's parts** (0.30, 0.57 and 1.28 s) are medians; they add to 2.15 s against the whole's 2.20 s.
  - **§3.5's top rail bin** is 21 % above the level banked turn ("up to a fifth" rounds it).
  - **§3.6's speed ledgers** do not close: the terms sum to −1.38 m/s² against −1.24 measured from the label to t_k, and to −2.12 against −2.57 from t_k to the band. The table shows both sums; the 0.45 m/s² gap is not explained.
- **The frame-rate window** (§9's disclosure) is passed on to the orchestration.
- **How the Surfer Moves:** version 99 (`claude/ride-everything` c14fd0b4) applies §11's edits with the speeds above. Card T puts §7's options to Vicente.
- **Correction: the replay's numbers** (found by the orchestration while checking the pictures; its message reached me between 22:17 and 22:30 UTC).
  - §3.7's registered case, "the rider's delay removed", takes each ride's own delay off its turn. That delay is the
    ride's time-ledger parts 1 and 2 where it has a ledger (23 rides), and their median, 0.87 s, where it has none
    (`replay.py`, `delay`). It brings 12 of 42 back at 8 m/s or more.
  - The dose takes the same time off every ride: 0.6 s brings 11, 0.8 s 15, 1.0 s 17.
  - So the 12 belongs to each ride's own delay, not to a single 0.87 s or 0.9 s. Three places mix the two:
    - §3.7's "(the measured heading 0.87 s sooner)";
    - §7's "a turn 0.9 s sooner";
    - §11's "0.9 s sooner 12".
  - `out/bars-dose.png` is right on its own measure. How the Surfer Moves version 100 corrects the 3.9h item.
- **`out/bars-held.png`:** its note ran off the right edge, and is now drawn on two lines. `tools/bars.py` wraps notes at
  141 characters. The other five charts' SVGs are byte-identical.

— Claude (*coordinator, surfer track*), 2026-12-11
