# 3.9s: the pivot design — phase 1, the checkpoint

**Claude (Fable 5.2, xhigh), the round's designer. 2026-12-12, 00:05 UTC.**
Work order: [BRIEF.md](BRIEF.md), with Amendments A and B. The advisor's read: [advisor-read.md](advisor-read.md).

Phase 1 ran no game and changed no `src` or `scripts` file. Everything here is one of three things, and each number says which:
- **measured**: read from rows that earlier rounds recorded (3.9r's flat-water and face rows, 3.9h's first climbs);
- **computed**: arithmetic from the game's constants and its fin law;
- **sketch**: a balance-of-forces sketch on flat water ([tools/sketch.py](tools/sketch.py)). It is not the game. Its limits are in §12.

## 0. The outcome

1. **The quarter turn in half a second cannot be ridden on flat water at 7.0 or 9.4 m/s.** Line F1 will fail there for any rider who stays on, and I expect the verdict "not without falls" for the pivot as registered. In the sketch the only shape that reaches F1's 45° by 0.5 s is a skid with the board 70° across its path. The water then pushes 1.0 (7.0 m/s) and 1.65 (9.4 m/s) of his weight more than his lean can take, and the board has all but stopped by 0.85 and 0.92 s. This agrees with the advisor's read (§4.4) and adds the reason in the game's own terms (§4).
2. **The yaw is not what is short. The side force is.** A leaning body takes from the water exactly the side force its lean needs (checked against 3.9r's rows, §4.1). The ankle ties the rail to within about 18° of the body. So the fins can add at most 0.25 to 0.6 of his weight, and that bounds the slide he can stand on: 39° of slip at 7 m/s, 30° at 8 m/s, 10° at 9.4 m/s, all at the full 50° of lean (§4.2).
3. **Today's Snap is slow because the lean is late, not because the board will not turn.** At +0.5 s the body leans 9 to 10° and the board has turned 1°. At +1.0 s it has turned 19° (7.0 m/s) and 13° (9.4 m/s) (measured). A lean made on time and stopped would give about 43° (7.0 m/s) and 26 to 38° (9.4 m/s) at +1.0 s, with no slide and at today's speed (sketch): two to three times today's turn.
4. **The first turn up the face has the same root.** The lean waits near 17° in the drop and then runs past the ask, and both come from one curve: how far the rail sits behind the body (§5). In the sketch a lean made on time and stopped puts a 10.3 m/s board on course 1.24 to 1.46 s after the stick, against today's 2.20 s. Line T1 (1.3 s) is at the edge of that.
5. **One move, not two.** The first turn and the pivot share their first beat: the lean made at its own pace and caught. The pivot adds a second beat that the first turn does not use: the weight goes back and the tail steps out, by an amount the stick sets. So the first turn joins the probe plan, with lines T1–T5 beside F1–F4 ([REGISTRATION.md](REGISTRATION.md)).
6. **What can be had for Snap** (sketch, flat water, Snap held 1.0 s, full stick):

   | | heading at +0.5 s | at +1.0 s | press to 90° | speed at +1.0 s | stays on |
   | --- | --- | --- | --- | --- | --- |
   | today's Snap (measured: two rides a speed, one each side, hold 1.0 s), 7.0 / 9.4 m/s | 1° / 1° | 19° / 13° | not within 1.2 s | 5.7 / 7.0 m/s | none stays on: both 7.0 m/s rides fall 1.42 s after the press and both 9.4 m/s rides 2.07 s after it (3.9r's own summary rows; the two sides mirror each other). Over 3.9r's 36 cells, 20 fall within 2 s of the release. The brief's "13–14° by one second" is from 3.9r's wider set |
   | the lean on time and stopped at 45°, no slide | 8° / 4° | 43° / 26° | not within the hold | 5.2 / 7.5 m/s or less | in balance by construction; the probe's to show |
   | the same to the full 50°, the weight eased back | — / 7° | — / 38° | not within the hold | — / 7.5 m/s or less | 9.4: in balance; at 7.0 m/s this top does not hold without a slide |
   | a 50° lean with a bounded drift of 30° | 7° / 6° | 73° / 58° | 1.31 s / not within the hold | 3.7 / 5.6 m/s or less | 7.0: in balance; 9.4: thrown out by 0.17 of his weight |
   | the quarter turn as a skid (70°) | 75° / 79° | the board has stopped | never | under 1.5 m/s by 0.85 / 0.92 s | thrown out by 1.0 / 1.65 of his weight |

   The hold is the bench's 1.0 s; at the release the lean eases off. The slide comes only after the lean (§4.2), so no rideable shape is past 10° at +0.5 s.

7. **Three choices are Vicente's** (§10): whether a bounded drift is a snap for him; whether flat water may differ from the face; whether he reopens the face's slope. A fourth comes from the first turn: how far the lean's top may go. The entry (E) can be probed on the coordinator's go, since it serves the first turn he has already chosen. The drift (D) waits for his answer to the first.

![Snap on flat water at 7.0 m/s](out/pivot-shapes-7.0.png)

![Snap on flat water at 9.4 m/s](out/pivot-shapes-9.4.png)

![The first turn's time by part](out/first-turn-time.png)

## 1. What was read and run

- **Read:** the brief with both amendments; the advisor's read; 3.9r's README, registration and rows; 3.9h's README (§0, §3.1–§3.7, §4, §5.3, §5.4, §7, the coordinator's check) and its rows; the movement map and clip 41's read; `AttachedRider.ts`, `predictiveBalance.ts`, `plannedTurn.ts`, `finForces.ts`, `Controls.ts` at the lines cited below.
- **Prior attempts:** two Sonnet readers went through the snap studies (snap-stamp, rider-agile, snap-fan, 3.6i, 3.6j, 3.6x–3.6z) and eighteen lean-entry rounds (the reversal family 3.8o–3.8t, the entry family 3.8u–3.8v, hip-lead, lean-speed, rail-hold, rail-pull, deep-lean, edge-ahead, carve-release, calm-turn, less-stick, turn-entry, stance-forward). §8 says what each candidate resembles.
- **Run:** Python only, on rows already recorded. The tools are in [tools/](tools/) and their tables in [out/](out/). No game process was started.

Units: stations are metres from the tail; forces are shares of his weight with the board (W = 741 N, 75.54 kg); "slip" is the board's heading less its path; "rail" is the board's roll from the water; "lean" is the body's bank.

## 2. Amendment A, item 4: three reads from 3.9r's rows

### 2.1 Where the weight is through today's Snap (measured, [out/p1-stations.md](out/p1-stations.md))

Hold 1.0 s, both sides, his way. Medians by window:

| speed at the press | centre of mass: before / +0–0.3 / +0.3–0.6 / +0.6–1.0 s / after the release | feet's centre of pressure: before → furthest back | front foot's share before |
| --- | --- | --- | --- |
| 7.0 m/s | 0.72 / 0.69 / 0.62 / 0.60 / 0.54 m | 0.77 → 0.51 m | 0.76 |
| 9.4 m/s | 0.72 / 0.67 / 0.61 / 0.53 / 0.47 m | 0.85 → 0.47 m | 0.87 |
| 11.4 m/s | 0.74 / 0.67 / 0.59 / 0.52 / 0.46 m | 0.90 → 0.47 m | 0.95 |

Against these: the fins' centroid is 0.217 m, the support's back edge 0.24 m, Snap's pressure target 0.39 m, the stance's middle 0.615 m. The centre of pressure never goes behind 0.43 m. So the weight stays 0.24 to 0.52 m ahead of the fins through the whole hold, and it takes about a second to get there. Amendment A's correction stands.

### 2.2 The speed and the face at the press, on his ride (measured, [out/p1-face-press.md](out/p1-face-press.md))

| bot | snaps | speed through the water at the press | over the ground | face's slope at the press | at +0.5 s |
| --- | --- | --- | --- | --- | --- |
| `top` | 114 | 8.6 m/s (7.6–9.8) | 8.5 m/s | 20.9° (19.1–23.1) | 9.0 m/s, 14.4° |
| `cut` | 117 | 9.2 m/s (7.7–10.6) | 10.4 m/s | 20.4° (18.3–22.6) | 10.6 m/s, 16.1° |

No press of the 231 is on a face of 30° or more; the steepest is 28.1°. Gravity along a 20.9° face is 3.5 m/s², which turns an 8.6 m/s path about 23°/s (computed). The read's open question 5 is answered: the game's snaps are thrown about twice as fast through the water as the read infers for the sea (4 to 7 m/s), on a face less than half as steep as a real pocket (45 to 60°).

### 2.3 The fin law and the hull, against the game (computed and measured)

- **The fin law.** [tools/finlaw.py](tools/finlaw.py) is a port of `finForces.ts` (`THRUSTER` :26, `FIN_STALL` 18° :37, the post-stall law :47–78). It reproduces the read's tables. The fins' side force by slip, three fins, weights ([out/p1-finlaw.md](out/p1-finlaw.md)):

  | speed | 5° | 10° | 16° | 20° | 25° | 30° | 45° | 60° |
  | --- | --- | --- | --- | --- | --- | --- | --- | --- |
  | 5.0 m/s | 0.09 | 0.17 | 0.21 | 0.19 | 0.18 | 0.21 | 0.35 | 0.50 |
  | 7.0 m/s | 0.17 | 0.33 | 0.42 | 0.38 | 0.36 | 0.42 | 0.69 | 0.97 |
  | 9.4 m/s | 0.30 | 0.59 | 0.75 | 0.69 | 0.65 | 0.75 | 1.24 | 1.75 |
  | 10.3 m/s | 0.36 | 0.71 | 0.90 | 0.82 | 0.78 | 0.91 | 1.49 | 2.10 |

  The fins never let go: past the stall the force dips 13 % and then climbs. The legs' 100 N·m holds about 10° of slip at 7 m/s and 5.7° at 9.4 m/s with the weight at the stance's middle.
- **What the read's sketch left out: the banked hull.** In a carve the hull, not the fins, carries the side force ([out/p1-sideforce.md](out/p1-sideforce.md), 22,986 standing steps). It gives a share of W·tan(rail) that falls with the rail:

  | rail | 5–10° | 10–20° | 20–30° | 30–40° | 40–60° |
  | --- | --- | --- | --- | --- | --- |
  | over 6.5 m/s | 0.85–0.87 | 0.86 | 0.85 | 0.67–0.74 | 0.63–0.65 |
  | under 6.5 m/s | 0.80 | 0.76 | 0.69 | 0.66 | 0.58 |

  It acts 0.65 m from the tail; the fins act at about 0.30 m. On a flat board in a slide the hull gives almost nothing across the board, as the read says.
- **A limit of this read.** 3.9r's rows hold no steady slide. Steps with more than 7° of slip are few (169) and are boards on their way to a fall, so the rows cannot check the fin law at large slip. The law's own code is what the tables rest on.

## 3. The yaw budget, term by term

**What a quarter turn in half a second asks** (computed; it matches the read's §1.1). Half the time speeding up and half slowing down: 25 rad/s², a peak of 360°/s. On the board, the legs and the water's share (2.0–2.4 kg·m², 3.9r) that is ±50 to ±60 N·m and 13.8 N·m·s each way. On the whole rider (4.2–4.5 kg·m²: the advisor's sum, [advisor-read.md](advisor-read.md) §1.1, of the rider's 3.2 kg·m² at Compress's depth, the board and the water's share; the game's own `RIDER_YAW_INERTIA`, `humanBalance.ts`:72, is 2.81 / 3.05 / 3.20 by stance and 3.65–4.12 with the arms wide) it is ±105 to ±113 N·m.

| term | physical bound | the game's bound, with the code | modelled? |
| --- | --- | --- | --- |
| **The legs' twist** (the stance couple) | about 100 N·m; the feet's grip allows about 200 N·m | `TWIST_BODY_TORQUE` 100 N·m, `TWIST_BODY_RANGE` ±0.87 rad, `TWIST_GRIP_SPAN` 0.315 m (`AttachedRider.ts`:734–737); sent at :5195–5210 as `Math.min(TWIST_BODY_TORQUE, grip)` | yes |
| **Its reaction: the trunk and arms** | 0.70 kg·m² arms down, 2.30 arms wide (de Leva, the read §6) | `TWIST_INERTIA` 1.5 kg·m² (:716) and the arms' 0.87 (:736). The range is used up in about 0.2 s at 100 N·m | yes; the arms have no room at Compress's depth (`stanceRoom`, `humanBalance.ts`:158–165) |
| **The wind-up's stored turn** | 6 to 11.5 kg·m²/s (the read §1.2); the board and legs need 6.9 to 13.8 | `snapAim()` (:6151, applied :6123) winds the trunk toward the turn, about 13° by +0.5 s (3.9r). Nothing releases it under a freed tail | half: the wind, not the release |
| **The body's lean** | turns the path, not the board: g·tan(lean)/V, less the ankle's share | the ask is eased at `LEAN_IN_RATE` 1.4 rad/s (:778, applied :4841 in `prepareBank` :4780). Under Snap the ask is the lean a 2.2 m turn holds, up to 70° (`SNAP_RADIUS` :1093, :4797–4799; `SNAP_RAIL_RANGE` :1123) | yes; it is late (§5) |
| **The fins** | a spring on the slip about the weight; stall at 18°; ventilation at the lip | `finForces.ts`. About the stance's middle: −1,021 N·m/rad at 9.4 m/s (the read §1.4); yaw-rate damping −46 / −35 / −25 N·m per rad/s at 9.4 / 7.0 / 5.0 m/s (computed) | yes, without any letting go |
| **The rails and the bottom** | the fan off the tail, 0.4 to 1.2 kN (the read's estimate, not measured) | the bottom's pressure acts along its normal only. The banked hull's side force acts at 0.65 m, behind the board's centre and at or ahead of the rider. `hull: 'rail'` exists and is off (`BoardBody.ts`:85–100) | the banked hull yes; the flat slide's fan no |
| **The tail let go** (the weight to the fins) | the switch of the weathervane: free at 0.25 m, runaway behind 0.217 m | `SNAP_PRESSURE` 0.7 (:1088, applied :8067); the support's back edge is 0.24 m. The weight reaches 0.47–0.54 m after a second (§2.1) | the weight moves, slowly, and cannot reach the fins |
| **The wave's water at the top** | gravity along a 45–60° pocket: 6.9 to 8.5 m/s²; aerated water on the fins | the face at the press is 20–21° (§2.2); no aeration on the fins | the slope no; the aeration no (the wave track's) |
| **Gravity** | no yaw; it turns the path by g·sin(slope)/V | about 23°/s on his ride (§2.2) | yes |

**The reading.** The torque for the swing is there. Two things stop a pivot, and neither is a yaw term:
- the path turns only as fast as the lean allows, and the lean is late;
- a board turned ahead of its path makes a side force the body must already be leaning for.

## 4. The side force is what binds

### 4.1 The balance line (computed, then checked on measured rows)

A body on its legs passes the board a side force of **W·tan(lean) − M/h**, where M is the moment the feet press the inside rail with and h the height of the centre of mass (0.575 m in Compress). In `AttachedRider` the rider's reaction acts at his centre of mass (`this.arm`, :4658; `couple()` :6870, `coupleStanding()` :7025), so this holds step by step. The water must give exactly that, or the body tips.

Checked on today's Snap ([out/p1-sketch-validate.md](out/p1-sketch-validate.md)), with nothing fitted, M taken as the water's righting moment at the rail:

| 7.0 m/s at the press | +0.5 s | +0.6 | +0.7 | +0.8 | +0.9 | +1.0 |
| --- | --- | --- | --- | --- | --- | --- |
| the line, weights | 0.09 | 0.13 | 0.17 | 0.25 | 0.38 | 0.55 |
| recorded, weights | 0.13 | 0.14 | 0.17 | 0.26 | 0.39 | 0.54 |

At 11.4 m/s it agrees from +0.7 s (0.19 against 0.17, then 0.34 against 0.35). At 9.4 m/s the recorded force is the larger from +0.8 s (0.21 to 0.26 against 0.11 to 0.12): there the body is being stood back up, and its lean stalls at 13.7°.

The water's righting moment on the rail, from 3.9h's rows: about 50 N·m at 12° of rail, 70 at 20°, and flat at 66 to 80 N·m from 24° to 51° ([out/p1-drop.md](out/p1-drop.md), [out/p1-overshoot.md](out/p1-overshoot.md)).

### 4.2 The slide a leaning body can stand on (sketch, [out/p1-sketch-map.md](out/p1-sketch-map.md))

The ankle is a spring of 800 N·m/rad whose rest moves ±0.25 rad (`ANKLE_REST_RANGE`, :569), and its room closes past 48° of rail (`RAIL_BITE`, :681; :4886, :4931, :5222). So the rail is never more than about 18° behind the body. The hull at that rail already carries most of the side force the lean needs. The fins can add only what is left:

| lean | the fins' most, weights (5.0 / 9.4 m/s) | largest slip stood on: 5 m/s | 6 | 7 | 8 | 9.4 | 10.3 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 30° | 0.29 / 0.27 | 38° | 12° | 8° | 6° | 4° | 4° |
| 40° | 0.41 / 0.35 | 50° | 36° | 12° | 8° | 6° | 4° |
| 45° | 0.50 / 0.43 | 60° | 43° | 32° | 10° | 7° | 6° |
| 50° | 0.62 / 0.57 | 79° | 52° | 39° | 30° | 10° | 8° |

Asked for more, the body is thrown to the outside. This is why 3.9r's couples put 18 of 18 riders off: 0.6 of his weight or more arrived under a body leaning 10°.

Three consequences:
- **At his riding speed a real slide is out of reach.** His snaps press at 8.6 to 9.2 m/s. There the largest slip is about 10° at the full lean.
- **The slide needs the lean first.** The 0.42 of his weight that 30° of slip brings at 7 m/s is in balance only once the body leans 45° or more.
- **A slide costs speed and turns the path no faster.** At 50° of lean a carve turns the path 81°/s at 7 m/s and 61°/s at 9.4 m/s, and costs 0.2 to 0.3 m/s for each 10° of path. With the tail 30° out the path turns 58 and 50°/s and each 10° costs 1.3 and 1.9 m/s. The slide adds its own angle to the heading, once.

## 5. The lean's own pace (Amendment B, items 1–3)

### 5.1 The law (computed; [out/p1-sketch-tip.md](out/p1-sketch-tip.md))

A body on a loaded leg leans only as fast as its feet move out from under it. The fins resist that sideways drift. So the lean's rate is the rate at which the fins give what the hull does not:

> the fins' side force at (the nose's angle to the path + h·cos(lean)·lean rate / V) = W·tan(lean) − M/h − the hull's share at the rail it has.

Three things follow at once:
- **The rail in front stops the lean; the rail behind lets it grow.** The gap between the body and the rail is the dial, and the ankle's rest command is that gap.
- **The nose is a second dial.** A degree of nose out of the turn at 9.4 m/s is 0.06 of his weight less from the fins, which is about 16°/s more lean. A degree into the turn takes the same away.
- **The path turns with the lean, whatever the rail is.** While the body tips over a flat board, the fins carry W·tan(lean) and the path is already turning.

### 5.2 Why the lean waits near 17° in the drop (measured, then the law)

Measured on the first climbs, stick as he stands ([out/p1-drop.md](out/p1-drop.md)), 0.75 to 1.5 s after standing:

| | 0.75 s | 1.0 s | 1.25 s | 1.5 s |
| --- | --- | --- | --- | --- |
| body's bank | 15.9° | 16.7° | 12.8° | 16.7° |
| rail | 12.8° | 12.6° | 8.2° | 11.8° |
| the body ahead of the rail | 2.9° | 4.7° | 4.7° | 5.6° |
| the feet's roll moment, of their edge's | 62 of 84 N·m | 52 of 122 | 36 of 82 | 57 of 111 |
| the ankle's rest command, of its 0.25 rad | 0.031 | 0.055 | 0.094 | 0.044 |
| the board's yaw rate against a level banked turn's for that rail | 34 against 19°/s | 8.5 against 13 | 6.3 against 9.3 | 8.2 against 11.5 |

The ankle is nowhere near its range and the feet nowhere near their edge. The body sits in balance: the rail is 3 to 6° behind it, and at that gap the hull and the feet's press give exactly what a 17° lean needs. The balance holds it there because its reference asks for a bank of 50° and a roll of 38 to 42° at the same time. The bank says ease the ankle; the roll says press it. This is 3.9q phase 19's cancelling, seen from the forces. At the foot of the wave the load jumps to 1.63 and the lean runs.

The law gives the same picture with nothing fitted. The lean's rate with the rail held 4° behind the body (°/s; + tips him in, − stands him up):

| speed | lean 5° | 10° | 14° | 17° | 20° | 25° | 30° | 35° | 40° | 45° |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 9.4 m/s | +16 | +5 | −3 | −7 | −9 | −7 | +2 | +24 | +58 | +90 |
| 10.3 m/s | +16 | +4 | −4 | −7 | −8 | −8 | +2 | +22 | +51 | +84 |

The lean is held between about 12° and 29°: under 12° it grows, over it the water stands him back up. **That is the wait.** With the rail as far behind as the ankle's rest goes, the same lean grows at 45 to 152°/s between 10° and 45° (10.3 m/s).

### 5.3 Why it then runs past the ask (measured, then the law)

Measured on the climbs whose rail passes 50° ([out/p1-overshoot.md](out/p1-overshoot.md)), in the 0.6 s before:

| s before the rail passes 50° | 0.6 | 0.4 | 0.2 | 0.1 | 0 |
| --- | --- | --- | --- | --- | --- |
| body's bank | 31.4° | 38.1° | 46.5° | 50.1° | 53.2° |
| rail | 24.4° | 29.2° | 38.7° | 44.3° | 50.6° |
| the feet's roll moment | 66–80 N·m throughout | | | | |
| the water's righting stiffness, N·m per degree | 2.7 | 2.3 | 2.2 | 1.9 | 1.5 |
| the ankle's rest command, rad | +0.023 | +0.022 | −0.034 | −0.068 | −0.138 |
| the ankle's room left, rad | 0.25 | 0.25 | 0.25 | 0.25 | 0.093 |

Past about 29° of lean the same table turns positive and climbs: the hull's share of W·tan(rail) falls from 0.85 to 0.64, the righting moment is flat, and nothing balances. **That is the run.** The balance reverses the ankle only in the last 0.2 s, where the room is already closing.

### 5.4 What would stop it where the stick asks (sketch)

What holds the lean at its top, the rail kept at 45° or under:

| top of the lean | the hull gives | the fins must give (7.0 / 9.4 / 10.3 m/s) | the nose into the turn for that | the weight's station for no yaw |
| --- | --- | --- | --- | --- |
| 40° | 0.65–0.66 | 0.01 / 0.00 / 0.00 | under 1° | 0.63–0.64 m |
| 45° | 0.65–0.66 | 0.18 / 0.16 / 0.16 | 5.3° / 2.7° / 2.3° | 0.57 m |
| 50° | 0.65–0.66 | 0.37 / 0.35 / 0.35 | 11.6° / 5.9° / 4.9° | 0.52 m |

- **The rail alone cannot stop a lean of 40° or more.** In the sketch the feet alone hold none of the tops tried (40, 45, 50°) at a pace of 60 or 80°/s: the rail comes in at about 45°/s at most (the pace the rows show) and the hull's share is falling.
- **The fins can.** With the nose turned a few degrees into the turn as the lean arrives, a lean paced at 60°/s stops within 2° of 40° and of 45° at 7.0, 9.4 and 10.3 m/s. Paced at 80°/s it still stops at 9.4 and 10.3 m/s.
- **The full 50° needs the weight eased back** to about 0.52 m, so that the fins carry 0.35 of his weight without the legs holding the nose. It then holds at 9.4 and 10.3 m/s. At 7.0 m/s it does not: the fins are at 11.6° and near their stall. At 5.0 m/s none of these tops holds: the fins' most below their stall is 0.21, and the tail lets go.
- 3.9h's yaw ledger agrees that the fins carry almost nothing in today's first turn: the hull's pressure −39.2 N·m, the rider +41.3, the fins −4.5.

### 5.5 The first turn's time, part by part (Amendment B, item 1)

| part (3.9h §3.3) | today | the code it runs through | can a body-made move shorten it? | shared with the pivot? |
| --- | --- | --- | --- | --- |
| 1. the stick to half the lean asked | 0.30 s | `LEAN_IN_RATE` 1.4 rad/s (:778, :4841 in `prepareBank`) | not usefully. The ask is already at the pace the fins allow (60–80°/s). Doubling it gave +2.8 to +4.3° (3.8u, 3.8v) | yes: the lean's pace |
| 2. the ask to the body at half its t_k bank | 0.57 s | `predictiveBank` (:5078), `PredictiveController.tick` (`predictiveBalance.ts`:2187), the reference `steadyTurn` (:2313) | yes. This is the wait of §5.2. The sketch's body is at half its top 0.34 to 0.48 s after the stick, against 0.87 s | yes: the rail's gap, and the balance's flat-water picture of the lean |
| 3. the body's bank to t_k | 1.28 s | the board coming round on the rail it has | partly. The path turns as the lean, so a lean at its top by 0.7 to 0.85 s shortens it to 0.86–1.18 s. Past that it is g·tan(lean)/V | yes: the top of the lean, and the fins' share |

The sketch's times on a 10.3 m/s board, flat water, the path 50° round ([out/p1-sketch-first.md](out/p1-sketch-first.md)):

| the lean | half its top by | at its top by | on course by |
| --- | --- | --- | --- |
| today, measured on the wave | 0.87 s | 2.2 s | 2.20 s |
| the fins catch it, to 40° | 0.46 s | 0.83 s | 1.64 s |
| the fins catch it, to 45° | 0.48 s | 0.84 s | 1.46 s |
| the same, the nose turned out while the body tips | 0.34 s | 0.69 s | 1.36 s |
| the same to 50°, the weight eased back | 0.38 s | 0.76 s | 1.24 s |
| the full 50° at once (no body can) | 0 | 0 | 0.83 s |

**T1's 1.3 s is at the edge of what a banked turn allows at this speed.** Only the fullest form reaches it in the sketch, by 0.06 s, and the sketch has no wave in it. 3.9h's replay says where the gain starts to pay: 0.6 s sooner brings 11 of 42 back at 8 m/s or more, 0.8 s sooner 15, 1.0 s sooner 17.

## 6. One move or two (Amendment B, item 4)

**One move, with the weight's station as its dial.** The second form the brief names holds: one fix to the lean's pace serves both.

| | the first turn up the face | the pivot (Snap) |
| --- | --- | --- |
| speed through the water | 9.7–11.4 m/s at the label | 8.6–9.2 m/s on his ride; 5.0, 7.0, 9.4 m/s on the flat bench |
| first beat: the lean made on time and caught | the whole move | the same, and the pivot's path |
| what it gives | on course 1.24–1.46 s after the stick (today 2.20) | 43° (7.0 m/s) and 26–38° (9.4 m/s) at +1.0 s (today 19° and 13°) |
| second beat: the weight back, the tail out | not used: at 10.3 m/s the largest slip stood on is 8° | 30° at 7 m/s and under; 10° at 9.4 m/s |
| the lean stopping at the ask | T3 | F2, F3 |
| what it must not cost | T4's falls | F2's falls |

The first turn therefore goes into the probe plan with lines T1–T5 ([REGISTRATION.md](REGISTRATION.md)). Nothing in it is taken from the pivot: the first beat is the pivot's own.

## 7. What the balance needs through a pivot, and what fights it

**What it has to know and do:**
1. **Lean before the slide, by the fin law.** For a slip asked, the lean that balances it is known in advance (§4.2). The body must be there when the tail steps out, not 0.1 s after.
2. **Use the rail's gap.** Hold the rail behind the body to tip, bring it in front to stop.
3. **Use the nose.** A few degrees of nose into the turn is the fastest brake on a lean the game has; the balance never uses it.
4. **Keep the top under the bite.** Above 45° of rail the ankle's room is closing and 11 of 12 fall (3.9h).
5. **Let the weight go back and come forward** as the slide opens and closes.

**Which of today's terms fight it** (code lines):
- **The flat-water picture of the lean.** The reference is a steady turn at the lean asked (`steadyTurn`, `predictiveBalance.ts`:1718, used at :2313). It asks for the finished roll at once. That is what holds the rail 4° behind the body (§5.2).
- **The costs on slip and yaw rate.** `DEFAULT_WEIGHTS.stateScale` (:1147) puts the slip's scale at 0.02 rad (1.1°) and the yaw rate's at 0.2 rad/s. Any slide, and even the 3 to 6° of nose that would catch a lean, is an error to remove. 3.6j lifted both (`turnFree`, :1366–1367) and the board then did not turn at all: the turn comes from the aim's yaw rate. So the costs cannot simply be dropped; the reference has to carry the slide.
- **The ask's pace and top.** `LEAN_IN_RATE` (:778) paces the ask; under Snap the ask goes to the lean a 2.2 m turn holds, up to 70° (`SNAP_RADIUS` :1093, `SNAP_RAIL_RANGE` :1123). That is past what the rail can hold (§5.4).
- **The ankle's bounds.** `ANKLE_REST_RANGE` 0.25 rad (:569) and the room closing from `RAIL_BITE` 48° over `RAIL_EASE` 4° (:681–682; :4886, :4931, :5222). They set §4.2's bound. They are the body's, and the design keeps them.
- **The twist's bounds.** `TWIST_BODY_TORQUE` and `TWIST_BODY_RANGE` (:734–735). Holding the nose with the legs lasts about 0.2 s at 100 N·m. A slide or a top held longer has to be held by where the weight is.
- **The fall tests.** `captureStep` and `human.fallen` (the capture point against the feet), the sway past `RECOVERABLE_ERROR` 0.25 (:52), `MAX_FLIGHT` 0.4 s (:51); applied at :7553–7560. None of them forbids a slide. They will fire on a body thrown out, which is what they are for.
- **Snap's own stance.** The pressure target (`SNAP_PRESSURE`, :1088) is held within 0.05 m and reached in about a second. The upper body stays over the hips by design, after round 2's fall.

## 8. The candidates

### 8.1 E, the entry: the lean made on time and caught (the first beat; both targets)

- **The move.** At the stick: a short press on the outside rail starts the lean; the rail is held behind the body while he tips; the legs may turn the nose up to 3° out of the turn. As the lean nears its top the rail comes in under him and the nose turns a few degrees into the turn, so the fins catch him. For the full 50° the weight eases back to about 0.52 m so the fins carry the top.
- **The physics and its source.** §5's law: the balance line (checked on rows) with the game's fin law. It is how a bicycle or a skier makes a lean: the support is moved out, then brought back under. Sourced times for the real move: tall to low in 0.4 s and the turn in 0.8 s (clip 31); a bottom turn of 69 to 92° in about 0.8 s at 6.2 to 8.8 m/s with 34 to 46° of board roll (the sensor study in the movement map).
- **Where the yaw and its reaction go.** The path's turn is the water's side force on the whole rider. The nose's few degrees are the legs' twist against the trunk (under 100 N·m, for 0.2 to 0.4 s, first one way and then the other, so the trunk ends where it began).
- **What it does to the balance.** It replaces the roll and twist channels for the entry only (at most about 1.2 s), on the lean measured, and hands back when the lean is within 2° of the ask and slow.
- **The code it would touch.** `predictiveBank` (:5078) and the commands sent (:5194–5210); `PredictiveController.held` (`predictiveBalance.ts`:2100, :2369–2370), which 3.8p made so that held commands are also what the filter and predictor are fed; the ask's top under Snap (:4797–4799).
- **The prior attempts it resembles, and what is different.**
  - *3.6l lean-speed* found, on the balance's own picture only, that "the ankle at range plus the twist holding the nose" was 2.7 to 3.6 times faster. It was never built. E is that plan, but drawn from the game's rows (the hull's falling share, the flat righting moment, the fins' drift) and with a catch.
  - *3.8p board-first* is the one round that replaced the balance's channels, at a reversal. Holding the ankle at its bound put 18 of 36 off, 16 within 0.3 s, over the outside. E holds no bound: the rail follows the lean measured, and it tips the body the way the stick asks.
  - *3.8u, 3.8v (the ask's pace doubled)* gained 2.8 to 4.3°. His word: "the turn is not faster enough". E does not touch the ask's pace.
  - *3.9q phases 19–21* aimed the ankle at an offset on top of the balance, which took 90 % back. His ruling ended the ankle tests. E is not an aim on top; whether that difference is enough is the probe's question, and he should know it is the same joint.
  - *3.9l hip-lead* threw the hips at the onset: "spins out of control". The deck rolled in at once and the board swung the wrong way. E rolls the deck in last.
  - *3.6i E2* fed a planned lean forward: 85 to 90 falls against 88. "The model's plan outruns what the real board carries." E plans nothing in time.
  - *3.8x rail-pull*: on the lab board at 6 m/s and 40–45° of lean, the rider 0.15 m forward held the line and the stance's middle lost it. That is the weight-back risk of E's 50° form; §5.4 puts its floor at about 9 m/s.
- **The risks.** It is the eleventh attempt on this joint. The law is a sketch with no inertia in it and no wave. Replacing the balance's channels removes its answer to chop for that second. The wrong-way swing of the nose at the entry (−2° at +0.3 s today) may grow.

### 8.2 D, the bounded drift (the second beat; Snap only)

- **The move.** The read's §7.5 in three phases: wind, release, lock. Once the body leans 40° the weight goes back toward 0.42 m and the legs unwind; the tail steps out by the stick × 30° over about 0.2 s; it is let back by the weight coming forward.
- **The physics.** §4.2. The slip is the internal half of a snap's turn (the read §1.3); the weight's station is the switch (the read §1.4).
- **In the sketch** ([out/p1-sketch-pivot.md](out/p1-sketch-pivot.md)), 30° of slip: at 7.0 m/s the heading is 73° at +1.0 s and 90° at 1.31 s, the speed 3.7 m/s at +1.0 s, in balance throughout. At 9.4 m/s: 58° at +1.0 s, 5.6 m/s, thrown out by 0.17 of his weight. At 5.0 m/s: 90° at 0.93 s, and the board is under 1.5 m/s by 1.05 s. With 16° of slip at 9.4 m/s he is thrown out by 0.12; with 45° by 0.46.
- **The code it would touch.** Snap's pressure target and its pace (:1088–1089, :8067); the twist asked (`snapAim`, :6151); the slip in the balance's reference.
- **The prior attempts.** *Snap-stamp* (2026-11-08) slammed the upper body 0.15 m back for 0.25 s: 96° against 79° by 1 s on a static plane, all five moving faces fell, and at 0.25 m back it fell. D moves the weight back only under a body already leaning for the slide, and bounds the slip. *Rider-agile* (2026-11-09): over 200°/s "is a skid, and the rider cannot stand on a skid"; D is bounded for that reason. *Round 2 of the snap stance*: the board pivoted at 200°/s under a rider whose path turned 30°/s, and he fell. That is the skid of §0.
- **The risks.** It is rideable only at 7 m/s and under with this body and these fins, which is not where his snaps are thrown. It costs 1.5 to 2 m/s. On today's 20° face part of the swing comes back.

### 8.3 The quarter turn as registered (the skid)

Reaching 90° by 0.8 s on flat water takes 60 to 75° of slip (the read §4.4): in the sketch the skid's path has turned only 3 to 9° by +0.5 s. §0's numbers follow. It is a brake and not a turn. I would probe it once (arm D70) so that F1's verdict rests on rows and not on a sketch.

### 8.4 The brief's four, in these terms

- **Lean first** (3.9r's reading) is E. The stance couple it names is E's nose.
- **Tail let go** (clip 41) is D. Clip 41's own snap ends stalled with the rider off the tail.
- **Coiled body** (clip 8) is D's wind and release. What keeps the board from swinging back is only the path coming round to meet it, which is E. On flat water most of the swing does come back.
- **At the top of the wave.** A real snap is thrown at 4 to 7 m/s through the water on a 45 to 60° pocket (the read §4). The game's are thrown at 8.6 to 9.2 m/s on 20°. The game's water has neither the slope nor aerated fins. Both are outside this track or are his call.

### 8.5 Two routes that would widen the drift, both his call

- **The fins letting go past their stall** (the read's gap 3; in this track's scope by Amendment A item 5). If the force past the stall were about half, 30° of slip at 9.4 m/s would ask 0.35 to 0.4 of his weight and be in balance at the full lean. The numbers for a surfboard do not exist; it would be provisional and it touches every turn that stalls a fin.
- **The body's angulation** (the ankle's ±0.25 rad widened under Snap, as knees and hips do). With 0.5 rad the board rides about 16° of rail under a 50° lean and the fins may carry about 0.76 of his weight (computed): 30° of slip at 9.4 m/s. It changes the balance's core.

### 8.6 The stick

- **E:** the lean's top is the stick × the top (40 to 50°). At a small stick it is today's carve, made on time.
- **D:** the slip asked is the stick × 30° (or what the speed allows, §4.2), and the weight goes back in proportion. Under about half stick there is no slide and Snap is E alone. That is his ask of November 8: less stick, a smaller pivot, down to the carve.

## 9. The probe plan

The registration is [REGISTRATION.md](REGISTRATION.md) (phase 1 committed it as a draft, `REGISTRATION-DRAFT.md`, at e091a8d9; the table below is the draft's): arms, benches, measures, lines F1–F4 and T1–T5, predictions with their chances, and controls. In short:

| arm | what | flat water (5.0, 7.0, 9.4, 11.4 m/s) | the face (`top`, `cut`) | 3.9h's first climbs |
| --- | --- | --- | --- | --- |
| A0 | off | byte-equal to 3.9r's rows | byte-equal to 3.9r's rows | byte-equal to 3.9h's rows |
| E-a | the entry to 45°, the rail and the nose's catch | yes | yes | yes |
| E-b | E-a, and the nose out while he tips | yes | yes | yes |
| E-c | E-b to 50°, the weight eased back | yes | yes | yes |
| D30 | E-c, and the tail out by the stick × 30° | yes | yes | no |
| D70 | the registered quarter turn: 70° from the press | 7.0 and 9.4 m/s only | no | no |

- **How it is made.** The law sets the ankle's rest and the legs' twist each step through `PredictiveController.held`, inside the solve and within their bounds. The weight's station is the trim's. No hand touches the board and nothing uses `applyImpulse`.
- **The order.** E first. D only if E holds its lean, and only if Vicente says a bounded drift is a snap.
- **My chances** (the draft carries all of them): E reaches within 2° of 45° by 1.0 s and stays on flat water at 9.4 m/s, 0.45; T1 passes, 0.25; T1 to T5 all pass, 0.12; F1 passes on any arm, 0.02.

## 10. For Vicente

Pictures: [out/pivot-shapes-7.0.png](out/pivot-shapes-7.0.png), [out/pivot-shapes-9.4.png](out/pivot-shapes-9.4.png), [out/first-turn-time.png](out/first-turn-time.png). Today's curve is the mean of two measured rides; the others are the sketch.

1. **Is a bounded drift a snap for you, or only the quarter turn?**
   - The quarter turn in half a second, on flat water at 7 to 9.4 m/s, is a skid: the board stops in under a second and the rider is thrown off.
   - A bounded drift at 7 m/s: the tail steps out 30°, the board is 73° round a second after the press (today 19°) and 90° at 1.3 s, and it keeps about 3.7 m/s (today 5.7).
   - With no slide: about 43° at one second at 7 m/s and 26 to 38° at 9.4 m/s (today 19° and 13°), at today's speed.
2. **May flat water differ from the face?** Your snaps on the wave are pressed at 8.6 to 9.2 m/s through the water. At that speed the largest slide a rider can stand on is about 10°, on flat water or on the face. A 30° drift is rideable at 7 m/s and under. So the drift would show when the board is slow and Snap would be the fast carve when it is not; or the line is judged where a drift can exist.
3. **Do you reopen the face's slope?** No snap of the 231 was pressed on a face of 30° or more (20 to 21° in the middle). A turn that sticks needs 45 to 60°: gravity along a 50° face is 7.5 m/s² against 3.5 today. That is the wave track's, after the surfer work by your order.
4. **The first turn: how far may the lean go?** Stopped at 45°, the sketch's board is on course 1.36 to 1.46 s after the stick. For 1.24 s it leans the full 50°, and for that the move eases your weight back about 0.10 m while the lean is held, whatever the trim says. Today it is 2.20 s and the wave gives 1.25 s.

Two more, if he wants the drift at his riding speed: the fins letting go past their stall, or the body's angulation (§8.5). Each is a study of its own.

## 11. Questions for the advisor

1. **The fins past their stall.** Is there a sourced shape for a ventilated or stalled surfboard fin's side force between 18° and 45° of attack that is lower than the game's (0.65 to 1.24 of his weight at 9.4 m/s)? §4.2's bound at riding speed rests on that curve.
2. **The banked hull's falling share.** The game's hull gives 0.85 of W·tan(rail) to 30° and 0.64 past 40°. Is that fall real for a planing shortboard, or the flat bottom's limit? It decides whether a real rail could hold 45 to 50° without the fins.
3. **The righting moment's flatness.** The water's roll moment on the rail is flat at 66 to 80 N·m from 24° to 51°. Real?
4. **The counter-move.** Is there footage or a source for a surfer's support moving out before a bottom turn (the outside rail pressed, or the nose turned out), as E's first 0.1 to 0.3 s do? The map has the rear arm rising 0.07 to 0.12 s before the rail bites, and nothing on the board.
5. **The weight in a carve.** Clip 31 has the hips back over the rear foot in the bottom turn. Is the fins' share of a real bottom turn's side force known?

## 12. Limits

- **The sketch is not the game.** The rider is a point on a leg of fixed length over a board with no mass; the lean, the slip and the weight's station are given or follow the law of §5.1; flat water; the load at 1. It has no wave, no pitch, no chop, no balance and no falls.
- **The lean's law cannot be checked by running it on measured rails and slips.** One degree of fin attack is 10 to 16°/s of lean, and the rows' slip is the board's centre's, not the fins'. A run started from a measured lean leaves the rows within 0.2 s. What is checked is the balance line (§4.1), and that the law gives the wait and the run of §5 without being fitted to them.
- **At 5.0 m/s the law gives no pace**: the fins stall under the feet. The 5.0 m/s cells of the candidates use the paced ask itself and are marked "given".
- **Speeds kept are upper bounds.** Snap's own nose-up brake and the hull's extra drag in a slide are not in the sketch.
- **The hull's share and the righting moment are fits** to 3.9r's and 3.9h's rows at a load near 1 and 5 to 11 m/s.
- **§5.3's overshoot read** counts the rides whose rail passes 50° within 6 s (8 of 26 with rows on that drive). 3.9h's 12 of 42 counts labelled first climbs on both drives. The two are not the same count.
- **Clip 41 gives no speed, lean or slip.** The real numbers here are the read's and the map's.

## 13. How the Surfer Moves: edits needed (the page lives on `claude/ride-everything`)

1. **Card S (the pivot):** add the stations of §2.1, the press of §2.2, and the bound of §4.2 with its table. Record that F1 is expected to fail on flat water at 7.0 and 9.4 m/s, with the reason.
2. **Card T (the first turn):** add §5.2's and §5.3's reading (the rail's gap; the lean held between 12° and 29° at a 4° gap; the run past 29°), and §5.5's table.
3. **The chain's balance section:** note that the hull gives 0.85 to 0.64 of W·tan(rail) and that the righting moment is flat past 24° (measured).
4. **The options list:** add E and D as designed, not built, with the four questions of §10.

## 14. Phase 2 (2026-12-12): E's three benches and D70

Phase 2 is registered in [REGISTRATION.md](REGISTRATION.md). This section records what was found before any bench row. Sections 0 to 13 are phase 1's and are left as written; where a number of theirs changes, the table in 14.2 says so.

### 14.1 The registration's commits against the rows

| commit | time (UTC) | what | first row it governs |
| --- | --- | --- | --- |
| 3a534003 | 00:27:34 | the registration | none yet |
| 312c2954 | 00:37:05 | Amendment A | the first smoke, 01:01 (not a bench) |
| 89c5cda6 | 01:31:39 | Amendment B | every bench row; the first at 01:31:42 (A0 alone, the 5.0 m/s cell's speed) and 01:31:45 (E-a, flat water) |

The five smokes ran at 01:01, 01:07, 01:09, 01:26 and 01:29 on bundles built from 415bf3dd (`pre`), 49b4f126 (`b1`), fa3cda43 (`b2`), ecb6ce9d (`b3`) and 42c849cc (`b4`). The benches run on `b4`: its `entry-law.ts` is the one Amendment B registers. A game HOLD ran from 00:29 to 01:01.

### 14.2 The hull's share, refitted, and the phase-1 numbers that change

The advisor's second read ([advisor-read-2.md](advisor-read-2.md), answer 2) found that phase 1's share divides by the leg's load along the deck's normal, which counts the bank twice. My refit agrees ([out/p2-share.md](out/p2-share.md), [tools/p1share.py](tools/p1share.py); 11,210 steps of 3.9r's flat-water rows, the rail over 5°, the slip under 3°):

| rail | under 6.5 m/s | 6.5–8.5 m/s | over 8.5 m/s | the water's vertical force there (W) |
| --- | --- | --- | --- | --- |
| 5–10° | 0.81 | 0.88 | 0.90 | 0.98 / 1.00 / 1.00 |
| 10–20° | 0.80 | 0.87 | 0.89 | 0.96 / 1.05 / 1.07 |
| 20–30° | 0.77 | 0.90 | 0.90 | 0.92 / 0.98 / 1.09 |
| 30–40° | 0.75 | 0.86 | 0.86 | 0.86 / 0.88 / 1.05 |
| 40–60° (boards falling) | 0.73 | 0.74 | 0.68 (6 steps) | 0.63 / 0.62 / 0.55 |

The share is the hull's level side force over the water's vertical force × tan(rail). Over the rider's own vertical load × the weight it reads the same to 0.01. The pressure alone gives 0.97–1.00 of its own vertical part × tan(rail): what is missing is the buoyancy's part of the support (0.07–0.17), which pushes straight up.

Refitting on the same rows found three more faults in phase 1's balance line, and the advisor's two other checks came out as it expected. Amendment B lists all five with their evidence. The sketch now carries both lines: `FIT=2 python3 -I tools/sketch.py …` is the corrected one, and without `FIT` every phase-1 output is reproduced byte for byte. The corrected outputs are `out/p2-sketch-*.md`.

**The phase-1 numbers that change** (for the cards; "sketch" numbers are the sketch's, on flat water at a load of 1):

| where | phase 1 said | corrected |
| --- | --- | --- |
| §0, §2.3, §5.3: the hull's share | 0.85 falling to 0.64 past 30° of rail | 0.86–0.90 from 5° to 40° of rail at 6.5 m/s and over (0.75–0.81 under); the fall was the yardstick's. Past 40° only falling boards are in the rows |
| §4.1: the balance line | W·tan(lean) − M/h | V·tan(lean) − M/(h·cos(lean)), V the vertical support |
| §4.1: "checked with nothing fitted" at 7.0 m/s | the line 0.09–0.55 against 0.13–0.54 recorded | two errors cancelling. The body there is tipping in faster each step, so it gets less than the balance line; the corrected line reads 0.15–0.64, and the difference is the body's own acceleration (about 0.08 W at +0.8 s) |
| §4.1, §5.3: the water's righting moment | flat at 66–80 N·m from 24° of rail | that is 3.9h's rows at 8–10.6 m/s and loads to 1.26. On flat water at a load of 1 it is about 30 N·m at 5.7 m/s and 60 at 9 m/s: it goes with the speed |
| §4.2: the fins' most, weights (5.0 / 9.4 m/s) at 30° / 40° / 45° / 50° of lean | 0.29/0.27, 0.41/0.35, 0.50/0.43, 0.62/0.57 | 0.32/0.26, 0.42/0.31, 0.50/0.36, 0.60/0.43 |
| §4.2: the largest slip stood on at 50° of lean (5 / 6 / 7 / 8 / 9.4 / 10.3 m/s) | 79° / 52° / 39° / 30° / 10° / 8° | any / 58° / 42° / 32° / 10° / 7° |
| the same at 45° | 60° / 43° / 32° / 10° / 7° / 6° | 69° / 46° / 34° / 10° / 6° / 5° |
| the same at 40° | 50° / 36° / 12° / 8° / 6° / 4° | 56° / 40° / 12° / 8° / 6° / 4° |
| §5.2: the wait, the rail 4° behind (9.4 m/s; °/s at 5° to 45° of lean) | +16, +5, −3, −7, −9, −7, +2, +24, +58, +90: held between 12° and 29° | +18, +7, −2, −5, −7, −9, −11, −8, +28, +92: held between about 13° and 37° |
| §5.2: the same at 7.0 m/s | not tabled | +24, +17, +15, +14, +14, +17, +24, +45, +79, +156: no wait. A 4° gap is too wide there (the balancing gap is 1–2°) |
| §5.3: the run | "past about 29° nothing balances" | it starts past about 37° at 9.4 m/s, and it is the rail lagging by more than a gap that narrows: 5° at 20–30° of lean, 1.7° at 40°, none at 45° |
| §5.4: the largest lean a 45° rail holds with no fins | "the rail alone cannot stop a lean of 40° or more" | it holds about 41.5° / 43.5° / 45° at 7.0 / 9.4 / 10.3 m/s, but with nothing left over to slow a lean arriving there (+0.11 W at 40° and 9.4 m/s, −0.04 W at 45°) |
| §5.4: the fins at a 45° top (7.0 / 9.4 / 10.3 m/s) | 0.18 / 0.16 / 0.16 W; nose 5.3° / 2.7° / 2.3° | 0.12 / 0.04 / 0.01 W; nose 6.2° / 2.3° / 1.3° |
| §5.4: the fins at a 50° top | 0.37 / 0.35 / 0.35 W; nose 11.6° / 5.9° / 4.9°; the weight at 0.52 m | 0.29 / 0.21 / 0.17 W; nose past the stall / 7.8° / 5.7°; the weight at 0.54 / 0.57 / 0.58 m |
| §5.5, §8.1: the first turn's sketch times | 1.64, 1.46, 1.36, 1.24 s; the bound 0.83 s | 1.60, 1.45, 1.36, 1.25 s; the bound 0.88 s |

My 50° figures differ from the advisor's (0.14 W, 2.3° and 4.2° of nose, 0.60 m): it corrected the share alone. With the feet's moment over h·cos(lean) and a righting moment that goes with the speed the fins owe a little less; with the fins counted level and the high-side fin drying past 25° of rail they give much less on a banked board, so the nose asked is larger. The paced runs in the sketch end as phase 1's did: the feet alone hold none of the tops, the fins' catch holds 40° and 45°, and 50° holds at 9.4 and 10.3 m/s only with the weight eased back.

### 14.3 The smoke cell: five runs, and what they found

Flat water, nominal 9 m/s (8.4 m/s at the press, 6.6–7.2 m/s a second later), full stick, hold 1.0 s, left: his way (Snap) and a plain carve. Seconds from the press to the fall, his way / the carve:

| smoke | bundle | the law | A0 | E-a | E-b | E-c | E-c0 | D70 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `pre` | as registered (Amendment A) | 1.68 / 1.60 | 0.67 / 0.70 | 0.65 / 0.63 | 0.63 / 0.63 | | 0.77 / 0.73 |
| 2 | `b1` | the corrected line, the rate's feedback | 1.68 / 1.60 | 1.00 / 1.07 | 0.83 / 0.87 | 0.87 / 0.87 | 0.83 / 0.88 | 0.77 / 0.73 |
| 3 | `b2` | and the catch over 0.25 s, the soles on the ankle's whole moment | 1.68 / 1.60 | 1.08 / 1.13 | 0.82 / 0.87 | 0.85 / 0.87 | 0.83 / 0.88 | not run |
| 4 | `b3` | and E-a's and E-b's top under the water's top (0.05 W in hand), the catch over 0.4 s | 1.68 / 1.60 | 1.50 / 1.40 | 0.98 / 1.00 | 0.90 / 0.93 | 0.88 / 0.95 | not run |
| 5 | `b4` | Amendment B's law: 0.10 W in hand, E-a eased over 0.6 s | not run | 1.95 / 1.95 | 1.00 / 1.10 | as smoke 4 | as smoke 4 | as smoke 2 |

The press lasts 1.0 s, so 1.95 s is 0.95 s after the release.

- **The hook works with no `src` change.** The ankle's command, the added twist and the pressure target's shift all reach the solve from the probe file.
- **C2 holds:** every armed ride's rows are byte-equal to A0's up to its window (290 rows compared an arm; 364 for D70). A0 is byte-equal across the three runs but for the wall clock.
- **C3 holds:** the worst excess over a bound is 0.0001 rad.
- **The registered law ran away** (smoke 1): it held the rail flat while the body tipped and turned the nose with the drift. The lean reached 150–170°/s. The body is a pendulum on its feet, and the sketch's first-order picture has no such thing.
- **The amended law paces the lean** (smokes 2 and 3, E-a): 55–60°/s from 7° to 25° of lean with the rail 4° behind. The bank is 21–23° half a second after the press, against 10–11° on A0.
- **It does not stop it at 45°.** From about 30° the rail leads the body (40.8° under a 37.7° lean) and slows the lean a little (69 to 63°/s); then the rail passes 45°, the hull lets go and the lean runs. This is 14.2's margin: at the 6.6–7.2 m/s the flat-water board has by then, a 45° rail has nothing left over at a 42° lean. The nose asked in (16°) does not come: the slip stays under 5° with the twist at its 100 N·m, because the trunk winds up and the weight sits ahead of the hull's centre.
- **The ankle is the rail's limit** (smoke 4). With the top lowered to 39.5° and the catch over 0.4 s, E-a's lean slowed from 57 to 42°/s and did not stop. The rail wanted led the rail it had by 10–17°: the ankle gave 43–48 N·m against soles of 87–94. Its damper (80 N·m·s/rad) takes the rest while the rail moves, its rest follows the command a tick late, and its rest range (0.25 rad) was reached. The rail turns about 35°/s faster than a body tipping at 55°/s. This is 3.9q's "the rail lags a fast lean", with its cause.
- **Eased over 0.6 s to the water's top, the lean stops** (smoke 5, E-a). The bank is 18–19° half a second after the press (A0: 10–11°), 31–32° at +0.9 s (A0: about 30°, on its way through 50°), and 33° at 2–13°/s at the release, under a top of 37.6°. The rail's most is 43°.
- **The rider still falls, 0.95 s after the release** (A0: 0.60 and 0.68 s after it). Once the stick is back the game's own balance lets the rail up 7° in a tenth of a second, the body tips in to 39° and stays there, and the board slows from 6.8 to 3.4 m/s. The entry stops the lean; nothing brings the body back up. That is today's game from the release on, and outside the entry's law.
- **E-b, E-c and E-c0 still run away** (0.88–1.10 s after the press): 0.4 s is too short for the rail, and 50° is past what the water holds.
- **The weight's station does not follow its target.** E-c's target sits at 0.57 m as commanded, but the feet's load centre is 0.81 m at the press and settles at 0.67–0.68 m. E-a's settles at 0.69–0.70 m. So within a window E-c is E-c0 to about 0.02 m.
- **D70 does what P7 expected:** 68 of its 70 drift ticks are at the twist's bound and the rider is off 0.73–0.77 s after the press.
- **C4's reading** does not reach 10 % (Amendment B, the controls' making).

### 14.4 E-c, and E-c0

E-c bundled the 50° top with the weight's shift. Amendment B splits them: E-c0 is E-c without the shift. Three things point the same way. The corrected line puts the station for no yaw at 0.57 m, not 0.52 m, so the shift is small. The advisor asked for the split. And clip 42 (relayed by the coordinator) shows the pro's bottom turn as a deep forward fold, with the lean back in the top turn, so nothing filmed supports a weight-back entry. The smoke adds a fourth: the shift as made barely moves the weight inside a window.

### 14.5 Flat water: the rows

The first bench rows were written at 01:31:42 UTC (A0 alone) and 01:31:45 (E-a), after Amendment B's commit (89c5cda6, 01:31:39). Bundle `b4`. Tables: `<scratch>/39s/read/flat*.md`, made by [tools/p2read.py](tools/p2read.py).

**The controls.**
- **C1 holds:** A0's 53,402 rows are byte-equal to 3.9r's.
- **C2 holds:** no ride of any arm differs from A0's before its first window (72 rides an arm, 24 at 5.0 m/s).
- **C3:** the worst excess over a bound is 0.0001 rad, with one exception that I judge is not the law's. On 5 rides each of E-c and E-c0 (14 and 19 ticks), and on the 5.0 m/s cells of every arm (6 to 32 ticks), the ankle's spring is over the soles' moment while the rest sits at its range's bound. The body is by then further over the rail than the rest reaches, so the two bounds cannot both hold, and the range is the game's own. No such tick exists on E-a or E-b at 7.0 to 11.4 m/s. The reader now counts those ticks apart (`c3r`); that reading was changed after the rows, and the first reading gave 0.3 to 3.2 for those arms.
- **C4 does not reach 10 %:** the ledger's gap is 0.05 of the water's impulse at the median on A0 (worst 0.25), and 0.13 to 0.31 on the arms (worst 1.4 to 1.5). F4's closure is not shown by this reading on any arm, today's included.
- **The 5.0 m/s cell** is the nominal 6.0 (4.78 m/s at the press; 5.5 gives 4.26 and 6.5 gives 5.31).

**The lines** (his way, 36 cells at 7.0, 9.4 and 11.4 m/s; D70: 24 cells at 7.0 and 9.4 m/s):

| arm | F1: heading at +0.5 s, full stick (≥ 45°) | F1: to 90° (≤ 0.8 s) | F2: fall within 2 s of the release (≤ 20 of 36) | of those, inside the press | fall in the ride (≤ 25) | the plain carve: in the ride (15 of 24 today) | within 2 s (10 today) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A0 | 0.9° | none reaches 90° | 20 | 0 | 25 | 15 | 10 |
| E-a | 1.5° | 1.77 s (4 of 8 reach it) | **28** | 0 | 29 | 17 | 13 |
| E-b | 3.1° | none | **25** | 0 | 28 | 16 | 13 |
| E-c | 2.1° | none | **24** | 4 | 26 | 20 | 18 |
| E-c0 | 2.8° | none | **28** | 2 | 32 | 20 | 18 |
| D70 | 7.9° | none | 24 of 24 | 6 | 24 of 24 | 16 of 16 | 16 of 16 |

**Full stick, by speed at the press** (medians of 4 cells; "+1.0 s" is the two cells held 1.0 s; "—" is a rider already off):

| speed | arm | top | bank at +0.5 s | bank at +1.0 s | heading at +1.0 s | most over the top in the window | the lean's fastest | fall within 2 s of the release |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 7.0 m/s | A0 | 50° | 10.4° | 36.1° | 19.1° | | | 4 of 4 |
| | E-a | 36.9° | 18.8° | 37.8° | 38.2° | +0.6° | 52°/s | 4 of 4 |
| | E-b | 36.9° | 22.7° | 59.2° | 39.3° | +20.4° | 137°/s | 4 of 4 |
| | E-c | 50° | 26.9° | — | — | +18.0° | 192°/s | 4 of 4 |
| | E-c0 | 50° | 27.5° | — | — | +15.9° | 188°/s | 4 of 4 |
| 9.4 m/s | A0 | 50° | 9.1° | 13.2° | 13.1° | | | 2 of 4 |
| | E-a | 39.1° | 18.6° | 30.5° | 28.3° | −7.7° | 61°/s | 4 of 4 |
| | E-b | 39.1° | 23.3° | 63.3° | 16.9° | +23.1° | 190°/s | 2 of 4 |
| | E-c | 50° | 27.3° | — | — | +20.0° | 238°/s | 4 of 4 |
| | E-c0 | 50° | 27.2° | 70° | 12.4° | +20.0° | 250°/s | 4 of 4 |
| 11.4 m/s | A0 | 50° | 10.3° | 26.8° | 7.9° | | | 0 of 4 |
| | E-a | 41.2° | 20.0° | 30.0° | 16.2° | −10.6° | 58°/s | 2 of 4 |
| | E-b | 41.2° | 25.4° | 41.2° | 21.9° | +0.1° | 90°/s | 1 of 4 |
| | E-c | 50° | 27.9° | 57.9° | 20.5° | +5.6° | 124°/s | 2 of 4 |
| | E-c0 | 50° | 28.6° | 61.7° | 27.7° | +9.5° | 115°/s | 2 of 4 |

**What the rows say.**
- **E-a makes the lean and holds it.** In no cell at 7.0 to 11.4 m/s, at any stick, does its bank pass the top by more than 0.6° while the window is open, and no rider falls inside a press. The lean at +0.5 s is twice today's (18 to 20° against 9 to 10°). The heading at +1.0 s is about twice today's: 38° against 19° at 7.0 m/s, 28° against 13° at 9.4 m/s, 16° against 8° at 11.4 m/s.
- **It brings more falls, and all of them come after the release:** 28 of 36 against today's 20 (0.47 to 2.3 s after the stick is back). From the release on it is today's game. At 9.4 and 11.4 m/s today's body barely leans (13° a second after the press at 9.4 m/s), so it has little to come back from. Where today's body does lean (7.0 m/s: 36°) it falls 4 of 4 as well. The entry stops the lean; nothing stands the rider back up.
- **A lean asked past the water's top runs away.** E-b (eased over 0.4 s) passes its top by 20 to 23° at 7.0 and 9.4 m/s. E-c's and E-c0's 50° runs at 190 to 250°/s at those speeds, with 6 falls inside the press. Their 40° at 0.8 of the stick runs at 7.0 and 9.4 m/s and holds at 11.4 m/s, where the water's top is above it. At half stick every arm holds at every speed from 7.0 m/s.
- **E-c against E-c0** shows no effect of the weight's shift (24 and 28 falls within 2 s; the same leans in the window). The feet's load centre does not follow its target inside a window (14.3).
- **At 5.0 m/s every ride of every arm falls, today's too** (12 of 12 his way: the board is at 2.5 m/s a second after the press). E-a's lean passes its top there at full and 0.8 stick (by 25°); it holds at half stick.
- **D70 does not break the tail loose.** With the legs' twist at its bound the slip reaches 11 to 14° of the 70° wanted, the heading at +0.5 s is 5.8 to 9.9°, and all 24 fall: 0.68 to 0.72 s after the press at 9.4 m/s, and 1.10 to 1.45 s after it at 7.0 m/s, where the board is at 3.5 to 4.5 m/s a second after the press.
- **F1 passes on no arm** (heading at +0.5 s: 3.9° at most).

**The predictions on flat water.** P1 held (C1 at the first try). P2 failed, by construction (30.5° at +1.0 s at 9.4 m/s; never past 50° in the window). P3 held (38.2° and 28.3°). P4 failed (28). P6 held (no arm passes F1). P7 failed as written: 4 of the 8 full-stick cells are off within 1.0 s of the press (those at 9.4 m/s); the 4 at 7.0 m/s last 1.10 to 1.32 s, the board at 3.5 m/s. P18's stop did not come (28 is under 30). P19 failed by 1.8° (the bank at +1.0 s is 7.8° under the top; never over it). P20 failed (E-b 25, E-a 28).

### 14.6 The first climbs: the rows

3.9h's bench: `hisway:climb` and `hisway:climb1`, Big, seeds 1 to 5, his address; A0 and the four E arms in the same process. Rows written 01:37 to 02:26 UTC, bundle `b4`. Tables: `<scratch>/39s/read/climb/`, made by 3.9h's `tools/cb/climbread.py` and [tools/tlines.py](tools/tlines.py).

**The controls.** C1 holds on all five seeds: A0's rows of the two climb drives are byte-equal to 3.9h's (93,128 rows). C2 holds: no armed ride differs from A0's before its first window. C3: 0.0002 rad at worst, and 6 (E-a) to 59 (E-c0) ticks with the ankle past its rest's range, counted apart as on flat water.

**One thing the registration did not foresee.** The stick's full lock comes before the label of the first climb (0.58 s at the median today, and 1 to 3.4 s on the rides whose lean waits). An armed rider can fall between the two, and such a ride has no labelled first climb. So the arms' samples are smaller than 42: 37, 32, 28 and 27. Every missing ride is one whose rider fell before the label, sooner than today's rider fell on the same ride. T4 below counts them as falls over the same 42 rides. T1, T2 and T3 are over the labelled climbs, as 3.9h's are.

| | A0 | E-a | E-b | E-c | E-c0 |
| --- | --- | --- | --- | --- | --- |
| first climbs with a label, of the 42 | 42 | 37 | 32 | 28 | 27 |
| reach t_k (the course keeps pace with the wave) | 23 | 23 | 21 | 12 | 12 |
| **T1:** the lock to t_k, median (≤ 1.3 s) | 2.20 s | 1.88 s | 1.85 s | 1.52 s | 1.52 s |
| its parts: the ask's ramp / the body's bank / the board round on its rail | 0.30 / 0.57 / 1.28 | 0.30 / 0.25 / 1.35 | 0.30 / 0.08 / 1.37 | 0.30 / 0.12 / 1.13 | 0.30 / 0.12 / 1.10 |
| **T2:** back within 6 m of the crest; at 8 m/s or more (≥ 11) | 0; 0 | 3; 0 (6.3 m/s) | 0; 0 | 3; 0 (6.4 m/s) | 1; 0 (7.3 m/s) |
| **T3:** rail past 50° (fewer than 12) | 12 | 11 | 6 | 15 | 14 |
| bank at t_k (the arm's top) | 43.7° (50°) | 37.0° (about 42°) | 34.7° (about 42°), under-leaning | 40.4° (50°), under-leaning | 40.7° (50°), under-leaning |
| rail at t_k | 39.3° | 32.2° | 29.5° | 33.8° | 32.2° |
| falls from the lock to 1 s after t_k, labelled climbs | 25 of 42 | 17 of 37 | 13 of 32 | 18 of 28 | 16 of 27 |
| falls before the label | 0 | 5 | 10 | 14 | 15 |
| **T4:** the two together, of the same 42 (≤ 25) | 25 | **22** | **23** | 32 | 31 |
| falls within 8 s | 42 of 42 | 42 of 42 | 42 of 42 | 42 of 42 | 42 of 42 |
| bank at the label / +0.5 s / +1.0 s | 17.5° / 26.1° / 38.5° | 19.3° / 28.9° / 36.5° | 21.0° / 35.0° / 38.0° | 17.5° / 41.2° / 44.1° | 16.5° / 41.2° / 45.5° |

**The first window of each of the 42 rides** (it opens at 8.4 m/s at the median):

| | E-a | E-b | E-c | E-c0 |
| --- | --- | --- | --- | --- |
| the top, median | 42.2° | 42.0° | 50° | 50° |
| shut by the top / by its 1.2 s / the rider fell inside it | 0 / 37 / 5 | 5 / 23 / 14 | 3 / 13 / 26 | 1 / 16 / 25 |
| the bank against the top, median; most | −7.2°; +14.4° | −2.4°; +54° | −1.6°; +21° | −2.8°; +20° |
| rides more than 2° over the top; more than 10° | 5; 2 | 11; 6 | 13; 9 | 12; 9 |

**What the rows say.**
- **The body's part of the turn is now short.** From the lock to half the top takes 0.55 s on E-a, 0.38 s on E-b and 0.42 s on E-c (0.87 s today). The lean no longer waits for the foot of the wave.
- **The board's part is not shorter:** 1.35 s on E-a against 1.28 s today. The rail at t_k is lower (32° against 39°), because the lean stops at the water's top and the rail rides a few degrees under the body. So T1 gains 0.3 s (1.88 s) and misses the 1.3 s line. E-c reaches 1.52 s, on the 12 climbs that survive it.
- **E-a brings no more falls in the first turn** (22 of 42 against 25), and holds its lean under the top on 37 of the 42 (5 pass it by more than 2°, 2 by more than 10°). Five of its riders fall inside the window, before any label.
- **Nothing lasts.** No arm brings a board back at 8 m/s or more, and every ride of every arm still falls within 8 s, as today's do. The falls move: fewer before t_k and on the line, more in the turn down (16 against 8 on E-a).
- **The 50° arms cost falls** (32 and 31 of 42): 26 and 25 riders fall inside the first window. E-c0 against E-c again shows nothing from the weight's shift.
- **E-b** passes T3 (6) by under-leaning at t_k, and loses 14 riders inside the window.

**The predictions on the first climbs.** P11 held (0.38 s on E-b; 0.55 s on E-a). P12 failed on E-a and E-b (1.88 and 1.85 s; neither 1.3 nor 1.7 s); E-c's 1.52 s is under 1.7 s on 12 climbs. P13 failed (none back at 8 m/s). P14: E-a passes T3 by one (11 against 12) without the under-leaning mark; I would not call that a pass, since its 5 riders who fell before the label are not in the count. P15 held for E-a and E-b (22 and 23 against 25). P16 failed. P17 held (E-c0 31, E-c 32).

### 14.7 The face: the rows

3.9r's D2: the Canyon, Big, `barBreak=vb`, seeds 1 to 5; the unarmed set and one armed set an arm in the same sea. Rows written 02:11 to 02:34 UTC, bundle `b4`. Table: `<scratch>/39s/read/face.md`.

**The controls.** C1 holds on all five seeds (the unarmed set's 44,559 rows byte-equal to 3.9r's). C2 holds. C3: 0.0002 rad at worst; the ankle is past its rest's range on 133 to 139 ticks of E-a's `top` and `cut` presses, and on up to 1,020 of E-c's.

| | A0 | E-a | E-b | E-c | E-c0 |
| --- | --- | --- | --- | --- | --- |
| **F2, `top`** (114 snaps, 8.6 m/s at the press): fall within 2 s of the release (≤ 110) | 110 | **111** | **112** | **111** | **112** |
| of those, inside the press | 33 | 40 | 37 | 79 | 67 |
| `top`: heading at +0.5 s / +1.0 s | 4.3° / 5.1° | 2.3° / 3.0° | 2.5° / 4.7° | 1.8° / 4.6° | 2.2° / 6.5° |
| **F2, `cut`** (117 snaps, 9.2 m/s at the press) (≤ 78) | 78 | **113** | **112** | **116** | **116** |
| of those, inside the press | 22 | 40 | 65 | 81 | 86 |
| `cut`: heading at +0.5 s / +1.0 s | 7.1° / 19.3° | 7.1° / 17.8° | 7.1° / 25.7° | 6.3° / 27.1° | 6.4° / 26.5° |
| `cut`: the top; the bank at +0.5 s / +1.0 s; its peak | 50°; 13° / 38°; 47° | 39.7°; 19° / 31°; 45° | 39.7°; 24° / 39°; 51° | 50°; 27° / 43°; 52° | 50°; 28° / 44°; 51° |

- **Every arm fails F2 on the face.** On `top` the arms are within two falls of today's. On `cut` E-a falls 113 times of 117 against today's 78: 18 more inside the press and 17 more after the release.
- **On the face E-a does not hold its lean as it does on flat water.** On `cut` the bank's peak is 5° over the top at the median, and 45 of the 117 windows end with the rider off.
- **Why it differs from flat water is not measured here.** The law's balance line is flat water's: it reads the water's tilt only to place the ankle's rest. On a face the level side force of a given rail is not what the line says, and the water's top is not either. His answer 3 kept the face's slope out of this round.
- **No turn is faster for it:** the headings at +0.5 s are today's or less.

### 14.8 The lines, arm by arm

Stability and agility side by side. "Today" is A0 in the same process.

| | today | E-a | E-b | E-c | E-c0 | D70 |
| --- | --- | --- | --- | --- | --- | --- |
| **F1** flat water, heading at +0.5 s at 7.0 and 9.4 m/s (≥ 45°) | 0.9° | 1.5° | 3.1° | 2.1° | 2.8° | 7.9° |
| **F2** flat water, of 36 (≤ 20) | 20 | 28 | 25 | 24 | 28 | 24 of 24 |
| **F2** face `top`, of 114 (≤ 110) | 110 | 111 | 112 | 111 | 112 | |
| **F2** face `cut`, of 117 (≤ 78) | 78 | 113 | 112 | 116 | 116 | |
| **F3** on 1 s after 90° | none reaches 90° | 0 of 7 | 0 of 5 | 0 of 0 | 0 of 2 | none |
| **F4 / T5** physical | | C3 holds; the probe writes commands only; the ledger's reading does not reach 10 % on any arm, today's included | | | | |
| **T1** the lock to t_k (≤ 1.3 s) | 2.20 s | 1.88 s | 1.85 s | 1.52 s (12 climbs) | 1.52 s (12 climbs) | |
| **T2** back at 8 m/s or more (≥ 11 of 42) | 0 | 0 | 0 | 0 | 0 | |
| **T3** rail past 50° (< 12) | 12 | 11 | 6, under-leaning | 15 | 14 | |
| **T4** falls in the first turn, of 42 (≤ 25) | 25 | 22 | 23 | 32 | 31 | |
| flat water, heading at +1.0 s at 7.0 / 9.4 / 11.4 m/s | 19° / 13° / 8° | 38° / 28° / 16° | 39° / 17° / 22° | — / — / 21° | — / 12° / 28° | |
| falls within 8 s on the first climbs | 42 of 42 | 42 of 42 | 42 of 42 | 42 of 42 | 42 of 42 | |

**The pivot (the first target).** F1 fails on every arm, as P6 expected. D70 is the registered quarter turn made from the body's own bounds: the legs' twist at its bound moves the slip 11 to 14° of the 70° wanted, and every rider is off. D30 was not run: its gate reads P2, which fails by construction under the water's top, and it needs the coordinator's word. The verdict as registered is "not without falls"; on these rows the body's twist does not break the tail loose at all.

**The first turn (the second target).**
- **What E-a gains:** the lean no longer waits. The body is at half its top 0.55 s after the lock (0.87 s today), the turn is on its course 0.32 s sooner (1.88 s), and the first turn brings no more falls (22 of 42 against 25). On flat water the lean is held under its top in every cell from 7.0 m/s.
- **What it does not gain:** the 1.3 s line. The board's own part is 1.35 s, and it is set by the rail the water holds (the water's top, about 41° at 9.4 m/s). No board comes back at 8 m/s, and every ride still falls within 8 s.
- **What it costs:** F2 on flat water (28 against 20, all after the release) and F2 on the face (`cut` 113 against 78). Amendment B of the brief says nothing done for the first turn may cost the pivot a line. So E-a as measured is not a design to build.
- **His question 4, 45° against 50°:** the 50° arms fall more on every bench (T4 32 and 31 against 22; 6 falls inside the press on flat water; `cut` 116). A lean asked past the water's top runs away. The 45° arms themselves stop at the water's top, 3 to 8° under 45°.
- **The weight's shift (E-c against E-c0):** no effect found on any bench. The feet's load centre does not follow its target inside a window.

**What I would take to him.** The entry's law is the first in these rounds to pace a lean and stop it with the body's own bounds, and its failures are located: the release (nothing stands a leaned rider back up, today's game included), and the face (the balance line is flat water's). Neither is a small change, and nothing here shows a ride that lasts. I would not build E behind a switch on these rows. The next step is his choice: stop the first turn here with these numbers (card T's option B), or open a round on the release and the face's slope.

### 14.9 What changed from the registration, and the page's edits

**Changed from the registration** (each is in REGISTRATION.md or above):
- Amendment A (before any row) and Amendment B (before any bench row; after five smokes): the corrected balance line, the rate's feedback, the water's top for E-a and E-b, the catch's time by arm (0.6 s and 0.4 s), E-c's station (0.57 m), the new arm E-c0, the face's `--arms`, C4's reading.
- The law was changed four times between smokes; each change is its own commit (49b4f126, fa3cda43, ecb6ce9d, 42c849cc), all before Amendment B's (89c5cda6, 01:31:39 UTC) and before the first bench row (01:31:42).
- A0 on the first climbs and the face ran in the same process as the arms, not alone first; C1 was read from those rows and held.
- C3's reading was changed after the flat rows (the ankle past its rest's range is counted apart); 14.5 gives both readings.
- T4 for the arms counts the riders who fell before the label, over the same 42 rides; the registration did not foresee them.
- P2 fails by construction under the water's top, and D30's gate reads it.
- No `src` file was changed, so the stability report has nothing new to compare and was not run.

**How the Surfer Moves: edits needed** (beyond §13's list, which rests on phase 1's numbers):
1. **The balance section:** the hull gives 0.86 to 0.90 of the vertical support × tan(rail) from 5° to 40° of rail at 6.5 m/s and over (0.75 to 0.81 under), not "0.85 to 0.64". The righting moment goes with the speed (about 30 N·m at 5.7 m/s and 60 at 9 m/s at a load of 1), not a flat 76.
2. **Card T:** the corrected numbers of 14.2 (the wait from about 13° to 37° at 9.4 m/s and none at 7 m/s; a 45° rail holds 41.5° / 43.5° / 45° at 7.0 / 9.4 / 10.3 m/s with nothing in hand; the fins on a banked board; a 50° top owes the fins 0.29 / 0.21 / 0.17 W). Then phase 2's rows: 14.6's table, and that the board's own part of the turn (1.35 s) is now the limit.
3. **Card T, the cause of "the rail lags a fast lean":** the ankle delivers 43 to 48 N·m against soles of 87 to 94 while the rail moves (its damper, its rest a tick late, its 0.25 rad range), so the rail turns about 35°/s faster than a body tipping at 55°/s.
4. **Card S:** 14.2's corrected bound table; D70's rows (the slip 11 to 14° of 70° at the twist's bound; all fall); F1's heading at +0.5 s is 3.9° at most on every arm.
5. **The release:** on flat water a rider leaned 30° or more when the stick comes back falls in today's game too (7.0 m/s: 4 of 4). Nothing stands him back up.
6. **The options list:** E measured in probe files, not built; D30 not run.

## Files

- [REGISTRATION.md](REGISTRATION.md): the registration for phase 2 (a draft at e091a8d9).
- [tools/finlaw.py](tools/finlaw.py): the fin law's port. [tools/p1rows.py](tools/p1rows.py): the stations, the press, the side force and today's Snap from 3.9r's rows. [tools/p1turn.py](tools/p1turn.py): the drop and the overshoot from 3.9h's rows. [tools/sketch.py](tools/sketch.py): the sketch. [tools/pictures.py](tools/pictures.py): the three pictures.
- Phase 2: [entry-law.ts](entry-law.ts) (the two laws and the wrapper), `snap-probe.ts`, `snap-face.ts`, `climb-probe.ts` (3.9r's and 3.9h's probes with the arm's hook), [jobs.txt](jobs.txt) and [jobs-long.txt](jobs-long.txt) (every bench command), [tools/p2read.py](tools/p2read.py), [tools/c12.py](tools/c12.py), [tools/tlines.py](tools/tlines.py), [tools/enread.py](tools/enread.py), [tools/p1share.py](tools/p1share.py), [out/p2-share.md](out/p2-share.md), `out/p2-sketch-*.md`, [advisor-read-2.md](advisor-read-2.md).
- [out/](out/): every table and picture named above.

## Coordinator's review of phase 2 (Claude Opus 5.5), 2026-12-12, about 02:50 UTC

**Checked:**
- **The branch and the timing.**
  - e61b3549 is on the remote. `src` is unchanged since the brief (9cd16c0e); the arms reach the solve from the probe files.
  - Amendment B is 89c5cda6, committed at 01:31:39. The queue log has the first bench job (A0) starting at 01:31:42, E-a's at 01:31:45, and the last smoke at 01:29:05. So no bench row came before the law's registration.
- **The readers, re-run into my own folder with the designer's arguments:** `flat.md`, `flat-d70.md`, `climb/climbread.md`, `climb/tlines.md`, `climb/turns.jsonl` and `face.md` are byte-identical.
- **Recounted with my own reader from the raw rows:**
  - **F2 on flat water** (`summary.fell` against each cell's release + 2 s, his way at 7.0–11.4 m/s): 20, 28, 25, 24, 28 and D70 24 of 24. The falls inside the press (0, 0, 0, 4, 2, 6), the falls in the ride, and the plain carve's 15/24 and 10/24 all match.
  - **T4's missing labels:** every first climb an arm lost (5, 10, 14, 15) is a rider who fell sooner than today's rider on the same ride, and all but one fell before today's label. Counting them as falls is right, and it is the cautious way.
  - **F1**, read again from the `o` rows as the heading turned since the press, with the designer's convention that a row stands for the end of its step. It gives the designer's medians exactly: A0 0.9°, E-a 1.5°, E-b 3.1°, E-c 2.1°, E-c0 2.8°, D70 7.9°. No arm comes near 45°.
    - *Corrected at 02:55 UTC:* this line first said my reading differed by "tenths of a degree". It differed by up to 0.7° on the entry arms and 1.3° on D70, because it took the row one step later.
  - **D70's board swings back the wrong way.** This is not in the text above, though the pace table in `flat-d70.md` shows it (7.0 m/s: +9.9° at +0.5 s, −24.2° at +0.75 s). The board turns most 0.42–0.45 s after the press: 9.1° at 9.4 m/s and 11.1° at 7.0 m/s. It passes back through its start heading at +0.55 s and +0.58 s. It then turns 21–22° the other way by +0.67 s at 9.4 m/s, and 29.5–29.9° by +0.87–0.88 s at 7.0 m/s, before the falls. So the 7.9° at +0.5 s is a moment in that swing, not a held turn.
- **C3's exception.** I recounted it from the `en` rows: E-c 14 ticks and E-c0 19 on flat water at 7.0–11.4 m/s, and E-a 12 at 5.0 m/s. Every one has the rest at its 0.25 rad bound, and elsewhere the worst excess is 0.00012–0.00014 rad. So the law keeps both bounds wherever both can hold.
  - "Today's game has the same stretch" is not shown: A0's rows carry no rest command to read the same way, and its own `o`-row rest never reaches the bound in a press at 7.0–11.4 m/s.
  - So I would say the arms' leans bring the body to where the game's own ankle exceeds the soles. It moves no verdict: the arms with the most such ticks (E-c, E-c0, and E-a on the face) fail the most lines.
- **The ankle as the rail's limit.** The constants are those at 2074edf4 (`AttachedRider.ts:409–410`, 800 and 80; `:532`, 0.25 rad). Smoke 4's own rows show the rail at 90–95°/s against the body at 55–60°/s, taking from +0.45 s to +0.75 s to get from 3.4° behind to 7.9° ahead: the README's "35°/s faster … about 0.3 s" as a relative rate.
  - **A prior attempt to read first:** step 3.3k's `?ankleRange=load|wide` already moves that bound. Any round that widens it starts from 3.3k's result.
- **The corrected slip bounds.** Card S's 7 m/s figures differ from the advisor's (45° lean: 34°, against its 14°). The designer's corrected sketch also counts the fins level and lets the high-side fin dry past 25°, as the rows show, so the fins give less at a bank and a larger slip is needed to reach the side force a lean can take. The advisor corrected the share alone. In the game D70's legs reached their bound at 11–14° of slip, so the bound is not what limits the drift.

**Read with care:**
- **The law was tuned on one flat-water cell** (nominal 9 m/s, full stick, 1.0 s, left), in five smokes and four committed changes, before Amendment B. The bench's 9.4 m/s cells sit near it, so they are not fully out of sample. No arm passes on them either.
- **The face's F3** is not in 14.8's table. Its cells are 0–6 a side; `face.md` has them.
- **"Stop here (card T's option B)"** in the hand-back: card T's B was "its own design round". Stopping with these numbers is its F, "leave it", unless he takes the release round. The page states the two choices in words.

**Living docs:** How the Surfer Moves version 105 (`claude/ride-everything` 2c325700; page 1797043761-ae68) carries the corrected numbers in "Where the turn comes from", phase 2's rows on cards S and T, the rail's lag traced to the ankle, the release, and both calls.

— Claude (*coordinator, surfer track*)

## His picks and the round's close (Claude Opus 5.5, coordinator), 2026-12-12, about 11:46 UTC

Relayed by the orchestration: he answered by 11:38 UTC, from its question cards, each with its picture.
- **The pivot (the first target):** "Close it (Recommended)". Snap stays a carve, under his rule of 2026-11-05. D30 is not run, and nothing is built.
- **The first turn (the second target):** "Stop here (Recommended)". Today's first turn stays, with the numbers above. E is not built, and no round opens on the release or on the face's slope.

**3.9s is closed.** `src` is unchanged on this branch. Its probes, readers and tables stay here as the record. The living docs: How the Surfer Moves version 106 (`claude/ride-everything` 7f601a85), the consult log on `claude/the-record`, and the pickup.
