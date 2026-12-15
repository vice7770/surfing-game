# Round T, checkpoint 1: why the turn starts late

*The builder (Claude Fable 5.2), 2026-12-15, written by 20:08 UTC. Phase 1 of [the work order](BRIEF.md): the diagnosis. Nothing in `src` changed
and no design is built. Marks: **[M]** measured from rows, **[C]** computed from measured numbers, **[I]** inferred,
**[L]** from a source. The frame, the pairing and every reading were fixed in [REGISTRATION.md](REGISTRATION.md) before the
rows they read; its two amendments say what had been seen by then.*

## 0. The answers

**The bench:** Vicente's address with `fastRail=on`, Big on the Canyon, full stick from 1.0 s after the stand. Every number
is a left and a right ride of the same wave, halved, so what both share cancels. Times are after the stick's first step.

### 0.1 Where the first 0.8 s go (Compress, Vicente's way, 27 pairs on seeds 1 to 5) [M]

| Link | What it does | When |
| --- | --- | --- |
| the stick | full lock on one step | 0 |
| the lean asked | a ramp of 80°/s | 10° at 0.11 s, 25° at 0.30 s, 45° at 0.54 s |
| the body's lean | follows the ask about 0.4 s behind | 5° at 0.27 s, 10° at 0.48 s, 15° at 0.58 s |
| the rider's roll moment on the board | comes with the body's lean, with no delay | 25 N·m at 0.27 s, 55 N·m at 0.59 s |
| the deck's roll | follows the moment with no delay, 1° for each 4 to 7 N·m | rail 5° at 0.37 s, 10° at 0.59 s, 15° at 0.70 s |
| the turn the rail holds | g·tan(rail)/V, summed over time | 1.1° at 0.5 s, 1.9° at 0.6 s, 4.5° at 0.8 s |
| the nose's swing | out and back, twice | 1.9° the wrong way at 0.27 s; 2.3° behind the rail's turn at 0.6 s; level with it at 0.8 s |
| the heading | the rail's turn and the swing together | back at 0 for good at 0.62 s; **5° at 0.80 s** |

- **In words:** 0.3 s is the stick's own ramp. Another 0.4 s is the body leaning behind it. The moment and the deck then
  follow at once, but the deck gets only 0.6 to 0.75 of the body's lean. After that the heading is two sums behind the
  rail: from 10° of rail to 5° of heading takes another 0.2 s.
- **It is the same at every speed.** The 5° mark comes at 0.82, 0.80 and 0.79 s for the slowest, middle and fastest thirds
  of the pairs (4.9, 8.6 and 10.2 m/s through the water at the stick) [M]. So the rider's own pace sets it, not the water.
- **At 0.8 s the heading equals the turn the rail holds** (5.0° against 4.5°) [M]. By then the swing has been given back.

### 0.2 Every stance (12 pairs each, seeds 1 and 2) [M]

| | Standing tall | Compress | Crouch, full pull | Snap |
| --- | --- | --- | --- | --- |
| body's lean at 10° | 0.40 s | 0.44 s | 0.42 s | 0.41 s |
| rider's moment at 55 N·m | 0.60 s | 0.61 s | 0.72 s | 0.65 s |
| rail at 10° | 0.45 s | 0.57 s | 0.66 s | 0.50 s |
| deepest wrong-way heading, and when | 3.5° at 0.30 s | 1.9° at 0.27 s | 1.2° at 0.27 s | 2.7° at 0.28 s |
| the twist's torque on the board, first 0.2 s | −3.5, −6.5 N·m | −2.4, −3.4 | −1.1, −0.5 | −7.1, −7.3 |
| heading at 0.4 / 0.6 / 1.0 s | −2.2° / 0.6° / 15.9° | −0.7° / 0.1° / 9.4° | −0.7° / 1.0° / 8.6° | −1.2° / 1.5° / 14.7° |
| **heading at 5°** | **0.81 s** | **0.79 s** | **0.87 s** | **0.77 s** |

- **Every stance waits the same 0.8 s.** The stances part only after it: standing tall and Snap then run to 15° at 1.0 s,
  the two low stances to 9°.
- **The swing's depth goes with the twist's kick,** stance by stance (the last two rows of the upper half).
- Compress here rides without the forward trim; Vicente's way (0.1) has it. The two agree within 0.04 s on every mark of
  this table.

### 0.3 The stick thrown across

| | Compress, Vicente's way (22 pairs, seeds 1 to 5) | Standing tall (11 pairs, seeds 1 and 2) |
| --- | --- | --- |
| the lean asked is upright | 0.29 s (the reverse dip doubles its pace) | 0.61 s |
| the deck is level | 0.47 s | 0.92 s |
| the body is upright | 0.50 s | 0.91 s |
| the board starts back (deepest old-way heading) | 0.41 s, 12.5° on | 0.90 s, 31° on |
| the heading is back where it was at the reversal | 0.98 s | not within 1.2 s |

- **Of Compress's 12° the old way, about half is the old rail's own turn** (the deck stays on the old rail for 0.47 s:
  6.5° by 0.4 s) **and half is a swing** (5.6° at 0.3 s) [M]. The yaw rate jumps from 20 to 47°/s the old way within
  0.15 s of the throw.
- **Standing tall has no reverse dip,** so its lean asked comes back at the plain pace. Its board goes on the old way for
  0.9 s and 31° [M]. The pump of clip 43 turns standing tall.

### 0.4 The wrong-way swing: what makes it, and what it costs

- **It is the lean's own first move.** To lean in, the body needs its feet to go out from under it. The fins hold the
  tail, the feet stand 0.39 m ahead of the fins, so when the feet go out the nose swings out [M for the geometry and the
  terms, I for the reading].
- **Today the hips' twist does it.** The balance turns the upper body toward the stick (16°/s at 0.15 s) and the board and
  legs turn the other way (11°/s) [C from the twist's own rate]. The twist's torque on the board is 2.4 and 3.4 N·m the
  wrong way over the first two tenths, where the water's terms sum to 0.1 and 0.2 N·m [M].
- **With the twist held at nothing for 0.6 s, the swing is still there** (my registered prediction failed): 1.7° at 0.35 s
  against 1.9° at 0.27 s. Now the fins make it, with 5.0 N·m the wrong way at 0.1 to 0.2 s: the ankle pushes the body in,
  the board slides out under the feet, and the tail's fins turn that into a swing of the nose [M, 12 pairs; the reading I].
- **A yaw moment from outside does not cancel it.** 5 and 10 N·m toward the stick for 0.25 s leave the deepest point within
  0.6° and make the heading at 0.4 s 0.8 and 1.6° worse: the balance takes it back [M, 12 pairs].
- **What it costs:** 1.9° at 0.27 s, and the heading is 2.3° behind the rail's turn at 0.6 s. At 0.8 s it costs nothing
  [M]. It does not move the 5° mark by more than 0.04 s in any probe.

### 0.5 One link made immediate at a time (12 pairs, seeds 1 and 2; each arm less the control on the same pairs) [M]

| The hand | 5° of heading | Deepest wrong-way heading | Heading at 0.4 s | Falls within 1.5 s (control 4 of 24) |
| --- | --- | --- | --- | --- |
| the deck rolled: 20 N·m for 0.5 s | 0.10 s sooner (11 of 11) | 0.05° deeper | +1.4° | 5 |
| the deck rolled: 40 N·m | 0.26 s sooner (11 of 11) | 0.6° deeper | +2.6° | 6 |
| the body pushed in: 100 N for 0.15 s | 0.03 s sooner | 0.9° shallower | +1.6° | 3 |
| the body pushed in: 200 N | 0.07 s sooner | 1.35° shallower | +3.2° | 4 |
| the ask's pace × 2 for 0.3 s | 0.16 s sooner (11 of 11) | 1.7° deeper (12 of 12) | −0.1° | 3 |
| the ask at once | 0.35 s sooner (11 of 11) | 4.7° deeper (12 of 12) | +4.4° | 5 |
| the twist held for 0.25 s | no change | 0.35° deeper | −1.5° | 4 |
| the twist held for 0.6 s | 0.04 s later | 0.25° shallower | −0.8° | 4 |
| a yaw moment toward the stick, 5 N·m | no change | 0.2° shallower | −0.8° | 4 |
| a yaw moment, 10 N·m | no change | 0.6° deeper | −1.6° | 4 |

- **The turn follows the ask's pace.** Doubling it brings the body's 10° and the rail's 10° 0.16 and 0.21 s sooner, and the
  5° mark with them. Its price is the first swing: about 1° deeper for each 0.1 s gained.
- **The deck's roll is the one link that buys time with almost no swing.** But the hand is an outside moment on the board
  and rider together, so it tilts the body with the deck. Nothing open in the body makes it (0.7).
- **A push on the body from outside does not make it lean sooner.** The lean is 2.4° ahead at 0.2 s and back to the
  control's by 0.3 to 0.4 s: the balance holds the body to its own ask. What the push does is turn the path itself.
- **The swing is not worth attacking by itself:** holding the twist or pushing the nose moves the 5° mark by nothing.

### 0.6 The pace that comes in late (Amendment A; seeds 1 to 3, 18 pairs) [M]

The pace buys the time and the first swing is its price. So the same pace was brought in only after the swing's bottom
(0.27 s):

| The ask's pace | 5° of heading | Deepest wrong-way heading | Heading at 1.0 s | Falls within 1.5 s (control 6 of 36) |
| --- | --- | --- | --- | --- |
| × 2 from 0.25 to 0.55 s (`late2b`) | 0.07 s sooner (16 of 16) | no deeper (0.00°) | +1.7° | 7 |
| × 4 from 0.25 to 0.45 s (`late4b`) | 0.11 s sooner (15 of 15) | 0.56° deeper (16 of 16) | +3.5° | 7 |
| × 2 from 0.15 to 0.45 s (`late2`) | 0.11 s sooner (16 of 16) | 0.66° deeper (17 of 17) | +2.3° | 8 |
| × 3 from 0.15 to 0.45 s (`late3`) | 0.15 s sooner (16 of 16) | 1.68° deeper (17 of 17) | +4.1° | 9 |
| for scale, × 2 from the stick for 0.3 s (0.5, 12 pairs) | 0.16 s sooner | 1.7° deeper | +5.9° | 3 of 24 (control 4) |

- **The first 0.07 s is free.** The pace doubled from 0.25 s brings the mark sooner on 16 of 16 pairs, and the first swing
  is the control's, because it has bottomed before the boost starts.
- **Past that the swing is the price again, whenever the pace comes.** 0.11 s costs about 0.6° (× 2 from 0.15 s, or × 4
  from 0.25 s). 0.15 s costs 1.7° (× 3 from 0.15 s, or × 2 from the first step).
- **So T1 (0.15 s) and T2 (0.5°) as written cannot both be met by the pace.** Inside T2 the pace gives 0.07 to about
  0.10 s.
- **The late arms add 1 to 3 early falls in 36 rides** (7, 7, 8 and 9 against 6), all of the added ones leaning in. That is
  too few to judge, but it is the side `entryPace` fell on.
- My own prediction of Amendment A (`late2` or `late3` at least 0.10 s sooner inside 0.5°) **fails as written:**
  `late2` is 0.11 s sooner with 0.66° (0.16° over the line), and `late3` 0.15 s sooner with 1.68°.
- **Standing tall falls** (LT, seeds 1 and 2: 12 pairs). The same two arms from 0.25 s bring the mark 0.09 and 0.15 s
  sooner (10 of 10 and 9 of 9), with the swing 0.1 and 1.1° deeper. But 9 and 11 of 24 rides fall within 1.5 s, against
  the control's 5, and the added ones lean in. `entryPace` did the same standing tall (17 falls against 13 of 36, 3.8u).
  So the late pace is for Compress, as `entryPace` was.
- **At the reversal** (LR, seeds 1 and 2: 10 pairs), on top of the reverse dip's own doubled pace: × 2 more from the
  reversal for 0.3 s starts the board back 0.09 s sooner (9 of 9) and has it back at the reversal's heading 0.33 s sooner,
  with the old-way swing 2.3° deeper (10 of 10) and 4 early falls against 2 of 21. The two late windows start it back no
  sooner (0.02 and 0.00 s) and deepen the swing by 3.1 and 2.1°: there the swing peaks at 0.3 to 0.4 s, so a late boost
  lands inside it. So at the reversal the pace is the lever again, and the swing its price again.

### 0.7 The board's step: real, and it is a knee

- **The rider's moment against the rail,** at 10 to 11.5 m/s, 2 s turns in Compress [M, 2,664 steps]: 16 N·m at 1° of
  rail, 28 at 5°, 41 at 7.5°, 55 at 11°, 60 at 14°, 65 at 18°, 75 at 22°, 82 at 27°, 92 at 34°, 106 at 43°.
  So about 5 to 7 N·m a degree up to 10 to 12°, and about 2 N·m a degree past it. That bend is the "step".
- **The hull's pressure makes all of it** (49 of the 55 N·m at 11°; buoyancy 4, the rest under 2) [M]. It is the lift's
  centre moving toward the low rail.
- **A real board does this** [L]. The water-physics advisor's note of 2026-11-17
  ([`board-roll-stiffness.md`](../../water-physics/board-roll-stiffness.md)) has the law, K = C·Δ·b/(τ·λ), from NACA
  TN 4187's flat plate and Brown and Klosinski's hulls: the moment rises nearly straight to a heel of 2·τ·λ, where the high
  rail leaves the water, then levels toward 0.30·Δ·b, about 100 N·m for this rider and board. It gives about
  100 N·m/rad at 5 to 7 m/s and 350 at 12 m/s. Our rows give 290 to 450 N·m/rad up to the knee at 8.5 to 11.5 m/s [C]. The note finds
  the game's hull, if anything, softer than the sources at 5 to 7 m/s. Nobody has measured a surfboard.
- **So the deck is stiff because the board is fast.** The bench turns at 9 to 12 m/s through the water. A real bottom turn
  is made at about 7 m/s (Forsyth 2024, in How the Surfer Moves), where the same board rolls about three times as far for
  the same moment [C from the law].
- **Two things in the body roll the deck ahead of the lean, and neither is open.** The hip's throw did (3.9l: 6.7° at
  0.1 s), and it brought more falls on every bench. The other is the ankle's own hold: while the lean comes in, the
  balance keeps the ankle's rest 1 to 4° toward the turn, which holds the deck that much flatter than the body [M]. The
  ankle is closed by Vicente's ruling of 2026-12-11, so I did not probe it.

### 0.8 Which link, made quicker, starts the turn sooner without a deeper swing

1. **The stick's ramp, late:** the only open link the body owns that moves the 5° mark. 0.07 to about 0.10 s inside the
   swing line.
2. **The deck's roll:** worth the most (0.10 s for each 20 N·m) and free of swing, but only the water or the ankle's hold
   reach it. Both are outside this round.
3. **The swing itself:** not worth it. **The body pushed from outside:** the balance takes it back.

### 0.9 The designs (nothing is built; section 5 has the table the work order asks for)

- **A, the late pace, in Compress:** from 0.25 s after the stick leaves the middle, the lean asked comes in twice as fast
  until it reaches the stick's own ask (`late2b`'s law). Before that, and when the stick comes back, today's pace. A stronger
  setting (× 4, `late4b`'s) is its second arm.
- **B, the pace that follows the rail:** the same boost, switched on by the deck's roll toward the stick (from 2° to 5°)
  and not by a clock. It then waits for the rail in every stance, at every speed, and at a reversal by itself. At a
  reversal its gate would open only after the board has started back (the deck is level at 0.47 s). No LR arm tried a
  window that late, so B at the reversal is not probed. Standing tall, where A already falls, would be B's hardest test.
- **No third design.** Each other link I weighed is either closed, already tried, or shown here not to pay (section 5).
- **What I expect, said plainly:** A and B should bring the 5° mark 0.07 to 0.11 s sooner, with the swing inside T2 at
  the gentle setting and just past it at the strong one (0.56°). That is **short of T1's 0.15 s.** If 0.15 s is needed,
  the rows say it costs about 1.7° of swing (the pace from the first step, which is `entryPace`'s law; with `fastRail`
  it has never been ridden).

## 1. How it was measured

- **The rows.** 3.9z phase 2's saved Compress turns (`<scratch>/39z/p2/runs/T/on/T1` and `T2`), and this round's own in
  `<scratch>/ts1/runs`: S (the four stances, no hand), Z (the zero doses), P and V (the hands at the press and at the
  reversal), L, LR and LT (the late pace). `jobs-p1.txt`, `jobs-p1b.txt` and `jobs-p1c.txt` have the lines.
- **The probe** is [`turn-probe.ts`](turn-probe.ts): the shared bench with one key, `&tsHand=`. The `roll` and `yaw` hands
  add an angular impulse to the solve's right-hand side; the `body` hand adds a force to the rider's outside force; the
  `twist` hand scales the clamp the balance's tick is given; the `pace` hand scales the lean asked's pace. None uses
  `applyImpulse`.
- **The controls** ([`out/controls.md`](out/controls.md)) [M]:
  - the control's rows equal 3.9z phase 2's as text on every finished seed of Z, P, L, V and LR (between 11,183 and
    24,901 rows a drive);
  - the five zero doses equal the control as text, whole rides (seed 1);
  - every arm equals the control as text before its window starts;
  - every hand has the sign and the size asked (for example `roll` 40 N·m: the deck 2.9° further at +0.1 s, 24 of 24
    rides).
- **Pairs and seeds.** S, P and LT: seeds 1 and 2, 12 pairs. V and LR: seeds 1 and 2, 10 pairs. L: seeds 1 to 3, 18 pairs. Amendment B says why P
  and S stopped at two seeds: every sign was already 11 of 11 or 12 of 12.
- **No stability report:** nothing in `src` changed.

## 2. The budget, table by table

[`out/budget-press.md`](out/budget-press.md) has, for Vicente's way and for each stance: the chain at each 0.05 s, the
marks, the yaw moment by term in six windows, and the heading beside the turn the rail holds.
[`out/budget-reversal.md`](out/budget-reversal.md) has the same from the reversal.

**The chain, Compress, Vicente's way** (27 pairs; medians) [M]:

| s | lean asked ° | body's lean ° | rider's moment N·m | rail ° | yaw rate °/s | heading ° | the rail's turn ° |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0.10 | 9.4 | 0.4 | −1 | −0.2 | −7.9 | −0.29 | 0.0 |
| 0.20 | 17.4 | 2.8 | 14 | 0.6 | −8.0 | −1.48 | 0.0 |
| 0.30 | 25.4 | 5.8 | 27 | 3.2 | 11.6 | −1.69 | 0.15 |
| 0.40 | 33.4 | 7.5 | 25 | 5.6 | 6.9 | −0.63 | 0.57 |
| 0.50 | 41.4 | 11.2 | 36 | 6.3 | 0.5 | −0.50 | 1.13 |
| 0.60 | 48.3 | 15.8 | 55 | 10.2 | 15.6 | −0.17 | 1.89 |
| 0.70 | 49.8 | 19.6 | 57 | 14.5 | 29.5 | 1.74 | 2.98 |
| 0.80 | 50.0 | 21.3 | 55 | 16.1 | 25.5 | 4.98 | 4.45 |
| 1.00 | 48.7 | 24.9 | 66 | 18.6 | 19.8 | 7.73 | 7.19 |

- **The yaw rate rings about 2.5 times a second:** low at 0.15 and 0.50 s, high at 0.35 and 0.75 s. The twist's torque on
  the board leads it by 0.05 to 0.1 s (−4.6 N·m at 0.10 s, +2.5 at 0.25, −7.8 at 0.40, +4.4 at 0.60) [M]. The body's lean
  comes in bursts on the same beat (30°/s at 0.2 s, 18 at 0.35, 47 at 0.55). So the 5° mark falls in the second forward
  swing, at every speed [I].
- **The rider's moment is the ankle's torque.** Early it is mostly the ankle's damper: the body leans 0.2 to 0.45 rad/s
  faster than the deck rolls, which gives 16 to 36 N·m [C].
- **In the held turn the hull carries the whole side force:** 116, 204, 307 and 425 N at 10°, 16°, 24° and 33° of rail,
  against 1 to 5 N from the fins [M, 2,765 steps of the 2 s turns]. The pressure's centre is 0.70 m from the tail; the
  rider's weight line is at 0.66 to 0.68 m and the stance point at 0.61 m.

**The yaw moment on the board by term, Compress, Vicente's way** (N·m about the world's up, toward the stick) [M]:

| Term | 0–0.1 s | 0.1–0.2 | 0.2–0.3 | 0.3–0.5 | 0.5–0.75 | 0.75–1.0 |
| --- | --- | --- | --- | --- | --- | --- |
| fins | −0.4 | 1.2 | 5.0 | 1.6 | 2.7 | −4.0 |
| hull pressure | 0.2 | −0.2 | −3.9 | −8.9 | −19.8 | −24.6 |
| all water terms | −0.1 | −0.2 | −0.7 | −6.9 | −16.0 | −25.1 |
| the rider (the ledger's residual) | −0.4 | −0.3 | 1.9 | 6.7 | 17.1 | 24.6 |
| of it, the twist's torque | −2.4 | −3.4 | 1.7 | −5.0 | 1.5 | −1.6 |

- In the first 0.2 s only the twist is larger than 1 N·m. The legs' own inertia hides most of it in the residual: the
  board and legs slow at about 1.9 rad/s² on 1.9 kg·m² [C].
- From 0.3 s the hull's pressure and the rider's residual grow together and cancel. That pair is the hull's side force
  and the rider's weight meeting a few centimetres apart along the board. On a rolled board the world's up also mixes in
  some of the board's pitch moments (3.9q phase 12's caution), so I read nothing more from those two rows.

## 3. The probes, table by table

[`out/probes-summary.md`](out/probes-summary.md) has one line an arm; `out/probes-press.md`, `probes-reversal.md`,
`probes-late-press.md`, `probes-late-reversal.md` and `probes-late-tall.md` have every mark and the chain's differences.

**What the hands did to the chain** (arm less control, 12 pairs) [M]:

| Hand | body's lean at 0.2 / 0.3 / 0.5 s | rail at 0.3 / 0.5 s | heading at 0.2 / 0.4 / 0.6 s |
| --- | --- | --- | --- |
| deck rolled, 40 N·m | +5.5° / +7.4° / +10.0° | +10.4° / +10.4° | −1.1° / +2.6° / +6.9° |
| body pushed, 200 N | +2.4° / +0.7° / −0.3° | +2.2° / −1.1° | +1.0° / +3.2° / +1.6° |
| pace × 2 from the stick | +2.7° / +5.8° / +7.9° | +3.4° / +6.6° | −1.5° / −0.1° / +3.5° |
| twist held 0.6 s | −1.0° / −1.2° / −0.2° | −1.6° / +0.4° | +0.8° / −0.8° / +0.2° |

- **The deck rolled** first swings the nose a little further out (the fins meet the roll), then turns: with 10° more rail
  from 0.3 s the heading gains about 2° each tenth.
- **The roll hands add early falls leaning in** (5 and 6 of 24, against 4), so even an outside roll is not free.

**At the reversal** (10 pairs, seeds 1 and 2; each arm less the control) [M]:

| The hand, from the reversal | The board starts back | Deepest old-way heading | Back at the reversal's heading | Falls within 1.5 s (control 2 of 21) |
| --- | --- | --- | --- | --- |
| the new rail pushed: 40 N·m for 0.4 s | 0.17 s sooner (10 of 10) | 4.9° shallower | 0.23 s sooner | 5 |
| the body pushed toward the new side: 200 N for 0.15 s | 0.06 s sooner | 6.1° shallower | 0.09 s sooner | 3 |
| the ask at once | 0.22 s sooner (10 of 10) | 3.0° deeper | too few rides stand | 15 |
| the old rail pressed first: 40 N·m for 0.12 s | 0.05 s later | 6.4° deeper | 0.07 s later | 5 |
| the twist held for 0.25 s | no change | no change | no change | 2 |
| a yaw moment toward the new side, 10 N·m | 0.05 s later | 4.0° deeper | 0.05 s later | 2 |

- **The deck's roll pays at the reversal too,** and the body pushed over makes the old-way swing 6° shallower.
- **The ask at once throws the rider:** 15 of 21 fall within 1.5 s. 3.8o found the same.
- **Pressing the old rail first,** to let the old turn's pull carry the body over, makes it worse on every pair.
- **Holding the twist changes nothing here.** So the reversal's swing is not the hips' active twist. I did not find which
  term makes it: the ledger's two large rows there are the old carve's own pair (section 2's caution).

## 4. What the two registered readings and the two predictions came to

| Written before the rows | Result |
| --- | --- |
| if the wait is the rail's, `roll` brings the 5° mark sooner by about as much as it brings the rail sooner | held: 0.10 and 0.26 s for the mark, 0.16 and 0.33 s for the rail's 10° |
| `yaw` and `twist` change the deepest swing but not the 5° mark by more than 0.05 s | half held: the mark stays (within 0.04 s), and the swing hardly changes either (within 0.6°) |
| the twist held for 0.25 s takes at least half of the deepest wrong-way heading away | **failed:** 0.35° deeper |
| `late2` or `late3` brings the mark 0.10 s sooner with at most 0.5° more swing | **failed as written** (0.6): `late2` 0.11 s with 0.66°, `late3` 0.15 s with 1.68°. Only `late2b` stays inside the line, at 0.07 s |

## 5. The designs against what was tried

| | A, the late pace | B, the pace that follows the rail |
| --- | --- | --- |
| **Its link** | the stick's ramp: the pace of the lean asked | the same |
| **The nearest earlier arm** | `entryPace=pace-compress` (3.8u, 3.8v): the pace doubled from the stick's first tick for about 0.3 s | the same; and 3.9s's entry E-a, which paced the lean to what the water holds (closed) |
| **What differs** | when: the boost starts once the first swing has bottomed, 0.25 s after the stick, so that swing cannot deepen. `entryPace`'s extra ask arrives while the nose swings out and deepens it by 1.7° | the gate is the deck's own roll toward the stick, as the balance already predicts it, from 2° (no boost) to 5° (whole). It does not take over the balance's lean or twist as E did: it only changes the stick's ramp |
| **Wrong-way swing I predict** | none deeper at × 2, about 0.6° at × 4 [M: `late2b`, `late4b`, 18 pairs] | the same or less: the roll passes 2° at about 0.25 s and 5° at 0.37 s today [M] |
| **The 5° mark I predict** | 0.07 to 0.11 s sooner | the same at the press |
| **Where it acts** | `AttachedRider.prepareBank`, beside `rdPace` and `epPace`, on the onset clock `entryPace` already has | the same line, read from the predictor's roll |
| **From the body, inside today's limits** | yes: the lean asked's own pace law with a factor; no new motor and no new limit | yes |
| **Its main risk** | the lean ahead of the rail: standing tall it already falls (9 and 11 of 24 against 5, 0.6), and in Compress `entryPace` fell 0.5 to 1 s into the held turn on `vb`, before `fastRail` | a loop (the pace feeds the lean, the lean the rail, the rail the pace); it ends at the stick's own ask |

**Searched before proposing:** the consult log and the `*-study.md` files have no pace that starts late and none gated by
the rail. The nearest reading is September's lean-in study on the old rider (`docs/research/lean-in-study.md`): a body that
leans faster than its turn pulls falls in, no shape of the ask beat that, and the body allowed 20 to 40 % at most. The
small free gain here (0.07 s) and the early falls that come with more are the same bound, measured on today's rider.

**Weighed and left out:**
- **The twist held at the entry** ("the shoulders wait"): new as a link at the entry, and the probe says it does nothing for
  the 5° mark and leaves the swing (0.4).
- **A yaw from the hips timed with the roll:** the outside yaw hand, which is that yaw at its cleanest, moved nothing and
  made the heading at 0.4 s worse. 3.9r had the same from inside the body: no yaw moment over 10 N·m from the rider or
  the water, and couples large enough to swing the board threw the rider. The designed pivot is closed besides.
- **The weight on the back foot:** in the held turn the hull's side force already acts ahead of the rider (0.70 m against
  0.61 to 0.68 m from the tail), and the fins carry 1 to 5 N. Weight further back is the spin 3.8x measured. How fast the
  weight can move was 3.9d's and 3.9s's finding (about a second by the pressure target). Not probed here.
- **The hip's throw** (`hipLead`): tried, and Vicente rode it. The `body` hand shows the other half of why it failed: a
  lean that is pushed in is taken back by the balance within 0.2 s.
- **The old turn's pull at a reversal:** pressing the old rail for 0.12 s first made the board go 6.4° further the old way
  and start back 0.05 s later (10 of 10 pairs deeper) [M].
- **The deck's roll through the ankle's hold:** closed (0.7). It is the one I would ask about, because it is the only
  swing-free link.

**For Vicente, through the coordinator, if 0.1 s is not enough:**
1. a deeper first swing for a sooner turn (the pace from the first step: 0.16 s for 1.7°);
2. the ankle's hold of the deck while the lean comes in (closed since 2026-12-11);
3. nothing in the water: the hull's roll law is sourced, and stiff because the board is fast.

**What A or B would do to the first turn** (closed twice): the same 0.1 s, on a turn that takes 2.20 s from the stick to
its course (3.9h) [I]. Phase 2 would report it measured.

## 6. What I did not check

- **Seeds.** The stances and the first hands have two seeds (12 pairs), the reversal's hands fewer pairs still. Every count
  is in the tables.
- **Falls.** A probe's falls are 24 rides an arm. They say nothing a pass line could use.
- **A second reader.** Phase 1 has no pass line. Phase 2's lines get one.
- **Medium waves, the pool wave, the climbs.** Only the 1 s full-stick turn and its reversal, Big on the Canyon.
- **The roll hand is on the pair, not on the board alone.** It tilts the body with the deck. A moment on the board alone
  would need the rider's reaction modelled, as 3.9q phase 17 did.
- **Whether the 2.5-a-second ring is the balance's twist loop.** The timing says so; no probe isolates it.
- **The yaw terms on a rolled board** (the world's up mixes in pitch), past 0.5 s.
- **Standing tall's and the other stances' answer to the hands.** Every hand rode Vicente's way in Compress. Only the late
  pace also rode standing tall. The crouch and Snap rode no hand.
- **Seeds 4 and 5 of L, and a third seed of V and LR.** My share of the machine went from two processes to one at about
  19:40 UTC, so they did not run.
- **The ankle's part** in the deck's roll, and the fore and aft place of the weight: read, not probed.

## 7. Edits How the Surfer Moves will need (listed, not made)

1. **Step 5e (the lean asked):** the body follows the ask about 0.4 s behind; the 5° mark is at 0.80 s at every speed from
   5 to 10.7 m/s and in every stance (0.77 to 0.87 s); the pace probes (0.5, 0.6).
2. **Step 5f, "The game turns the wrong way first too":** the cause. It is the lean's own first move: the twist today, the
   ankle and the fins when the twist is held. Its sizes by stance (0.2), and that it costs nothing at 0.8 s.
3. **"Where the turn comes from":** the heading at 0.8 s equals the sum of g·tan(rail)/V; in the held turn the hull carries
   116 to 425 N of side force and the fins 1 to 5 N; the pressure's centre is 0.70 m from the tail, ahead of the rider.
4. **The 3.8c item ("the board has a step"):** it is a knee in the hull's righting moment (the numbers of 0.7), made by
   the hull's pressure, at the heel the advisor's law gives; it is stiffer the faster the board goes.
5. **The 3.8o item (the reverse turn):** of the 12° the old way, half is the old rail and half a swing; standing tall, with
   no reverse dip, goes on for 0.9 s and 31°.
6. **A new item, round T,** under "What goes wrong", and after phase 2 a card under "What to change" for the late pace.
7. **The clip-43 page's table** stands: my stance rows give 0.77 to 0.87 s for 5° and 8.6 to 15.9° at 1.0 s.

## 8. Files

- [REGISTRATION.md](REGISTRATION.md), with Amendments A and B; `jobs-p1.txt`, `jobs-p1b.txt`, `jobs-p1c.txt`.
- [`turn-probe.ts`](turn-probe.ts), built by `tools/build.sh` at ab8ddbf7.
- `tools/`: `load.py`, `pairs.py`, `budget.py`, `step.py`, `controls.py`, `probes.py`, `summary.py`, `all.sh`.
- `out/`: every table, made by `tools/all.sh` from the raw rows in `<scratch>/ts1/runs`.
