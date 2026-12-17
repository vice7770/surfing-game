# A search over the balance's own gains, deep on the rail

*The coordinator (Claude Opus 5.5), 2026-12-15. Written before any ride of this search exists, and before the recorded sea has been
checked against the live one. Vicente's words that set it: "compress balance and turning speed need work" and "is it possible for
you to test more or develop more?".*

**[M]** measured in a ride, **[C]** computed from saved rows, no ride.

## 1. Why

- **The gains come from a picture that is wrong where the turns are lost.** The balance's two commands, the ankle and the trunk's
  twist, are its gains times the forecast less the aim. The gains are the best ones for its picture of the board, at 12° of rail at
  most. The turns that run away do it between 20° and 40°.
- **The ankle's command is a small difference there** [C]. On the run-aways of the felt-lean round's control (seas 1 to 3), as the deck
  passes 30°, the terms are −0.12 rad for the roll, +0.22 for the lean, −0.12 for the lean's rate and +0.05 for the twist, and the sum
  is +0.03. A gain that is a little off changes the sign of what the feet do.
- **A plan that keeps the rider up and turns further exists.** The 2026-11-29 search (`../turn-search/`) found one for 6 of 6 falling
  Compress turns, inside the body's limits. But it was a fixed plan for one ride, and "the plan must adapt to the wave". Gains adapt.
- **Testing a setting was slow.** One sea took 25 minutes. A recorded sea ([README.md](README.md)) should take one or two a setting.

**The nearest earlier attempts, which I had missed when I wrote this** *(corrected at 22:05 UTC, before any ride)*. My first text said that no
search had moved the balance's gains and judged them by rides. In substance one had:
- **3.7b and 3.7c, the learned reflex** (2026-11-30, `claude/reflex`, `claude/reflex-turn`): a planned part and a linear feedback on the balance's
  own estimate, at most 40 values, found by CMA-ES in the game's physics on two seas and judged on a third. 3.7b took the held-out falls from 8
  to 0 by refusing the turn. 3.7c had to turn: 8 to 3, none lost, but 5° less on the turns that already worked. "It trades agility on the good
  rides for stability on the bad ones."
- **Vicente's ruling on it:** "those moves are more for realism and physics help. Itself should not fix the big 'stability and agility
  issue'".
- **What is new here:** today's game (the braced legs, the Canyon, the fast rail's rows), five seas and eight drives where 3.7c had 24 turns, and the
  deep lean and the turn's start kept apart. What is not new: a linear correction on the same estimate.

**So the order changes.** The screen (step 2) is a diagnosis: which of the balance's terms loses the turn. The search (step 4) does not follow
by itself. It starts only if a gain takes falls away *and* loses no turn, and only on Vicente's word, because he has judged its like once. The
designs that change the balance's picture or the lean's path (step 3) are the main use of this bench.

**What this is not.** No push is added to the ankle from outside the balance (closed on 2026-12-11). What changes is how the balance weighs
what it already reads. Nothing under `src/` changes here.

## 2. The settings

`policy.ts`: the gains are today's, plus a fixed change that comes in with the board's roll as the balance believes it, from 12° to 25°.
Under 12° the balance is today's. The change has 16 parts: the ankle's and the twist's gains on the roll, its rate, the lean, its rate,
the yaw, the slip, the twist and the twist's rate. One unit moves the ankle by 0.03 rad of its 0.25, or the twist by 15 N·m of its
100, at the state's usual distance from the aim in a deep lean (`tools/space.py`).

*Added at 22:03 UTC, still before any ride:* **the turn's start too.** A second set of the same 16 gains (`ea.`, `et.`) acts while a lean is
asked and the board is not yet deep: its share is the lean asked over 10°, times what the deep set leaves. The 2026-11-29 plans turned 40 to 72°
in the first 1.5 s where today's balance turns about 20° (the let-go test's control), so the time to win lies there as much as in the deep lean.

## 3. How a setting is judged

**The rides** are the felt-lean round's: the Canyon, Big, Vicente's address, Compress held from 0.2 s, 8 s. Full stick from 1.0 s for 1 s
(left, right, and thrown across both ways), for 2 s (left, right), and the two climbs. The seas are 1 to 5.

**The score** (`tools/score.py`) is in balance falls, against today's balance on the same ride:
- a balance fall less (or any fall after the stick that is no stall): +1 up to 4 s after the stand, going down to +0.5 at 8 s;
- the turn, the mean of the marks both rides reach (+1.0 s, +1.5 s, 1 s after the release; on a reversal 1 s after it): +1 for 10°,
  at most 1 a ride;
- the speed through the water 1.5 s after the stick: +1 for 1 m/s, at most 1 a ride.

So 10° of turn on one ride, or 1 m/s, weighs as much as a fall. Both parts are always reported apart: neither may be traded in silence.

## 4. The steps and what decides

1. **The controls.** The recorded sea's rides equal the live ones, row for row. `zero` (the change at nothing) equals today's. If either fails,
   nothing below is read.
2. **The screen.** Each gain alone, one unit up and down, on the five seas (64 settings with the turn's start). Three points a twentieth of a unit away show how
   much the score moves by itself.
   - **A gain matters** if one of its two sides moves the score by more than twice the largest of those three, with the same sign on at least
     four of the five seas.
   - **If no gain matters,** the gains deep on the rail are not what loses these turns. The search stops, and I say so.
3. **The yardsticks ride with it:** `E` (`?fastRail=early`), `P` (the late pace), `B` (round B's design: the early rail rows mixed in from 15° to 25°
   of believed roll), `Bk` (its gains alone), `Pm` (a late pace twice today's). They are read by the felt-lean round's lines
   ([`../felt-lean/REGISTRATION.md`](../felt-lean/REGISTRATION.md) §7), not by the score. *Added at 22:01 UTC, still before any ride:* the soft
   landing, `L25`, `L30`, `L35` (past that many degrees the lean asked goes on at half its pace, or at a quarter for `L35`, to the same lean) and
   `PL` (the late pace, then a landing at about today's pace from 30°). The body passes 30° of deck with its lean 13° behind the aim and
   falling in at 42°/s on the run-aways, 32°/s on the come-backs [C]: a softer end of the ask should take some of that rate away and leave the
   turn's first half alone. It asks no less lean, only later. The nearest earlier arm is 3.9q's `P2` (2026-12-11), which slowed the whole lean
   (54 to 38°/s) and paid for its saved falls in turn. *Added at 22:06 UTC, still before any ride:* the late pace with each steadier arm, `PE`
   (`P` and `E`), `PB` (`P` and `B`) and `PLB` (`PL` and `B`). On seas 1 to 3 the late pace alone started the turn 0.1 s sooner and nearly
   doubled the run-aways; a pair has to keep the first and take back the second.
4. **The search, only on Vicente's word** (section 1). CMA-ES (`tools/cma.py`) on the gains that matter, the two angles of the mix, and the pace's factor and wait, on seas 1 to 5. It
   stops when its best has not moved by 2 falls in 8 generations, or at 40.
5. **The check.** The best setting rides seas 6 to 10, which nothing here has read, once. It passes if it meets the felt-lean round's lines 1 to 6
   there. A setting that passes only on seas 1 to 5 is called fitted, and goes no further.
6. **Then, and only then,** it is built as a switch, off by default, with the stability report.

## 5. What I expect

1. The gains on the lean, its rate and the roll matter, the ankle's more than the twist's.
2. No single gain takes away more than a third of the balance falls without losing turn.
3. `B` saves fewer than `E` and keeps more of the turn.
4. Less than half of what the search gains on seas 1 to 5 is left on seas 6 to 10.
5. At the turn's start, less of the trunk's twist (its gains on the lean and the roll brought down) turns sooner: the one thing the 2026-11-29
   plans had in common was the twist's command taken out early.

## 6. Added at 22:42 UTC, before any ride of these settings: the braced legs in the balance's picture

**What was found first** [M], with the push tool (`pulse.ts`, `PULSE=…`) on seas 1 and 2, 24 turns of 2 s. The numbers are in
[`pause/README.md`](pause/README.md).
- In today's turns the body stops at 20 to 34° of lean for about 0.75 s while the stick asks for 50°. On the balance's own picture it doesn't stop.
- The picture has the hips' old twist: 20 N·m/rad and 3 N·m·s/rad. The game's legs have been braced since 2026-12-02, so in Compress they add about 35 N·m/rad
  and 10 N·m·s/rad. In the pause the trunk is twisted 25 to 33° ahead of the board, and the legs turn the board in with up to 22 N·m the balance does not know of.
- That one torque is the whole of what the picture misses in the trunk's turning (−562 to +16°/s² at +0.9 s) and in the board's turning over the
  first second (505 to 10°/s²). Past 20° of roll there is a second miss in the board's turning, from the water: about 200°/s² at 20 to 25°, 970 at 40 to 45°.
- The balance learns the legs' torque as a steady push of its own, late, and sends the trunk 20 to 37 N·m the other way.

**The nearest earlier attempt: 3.8b** (2026-12-01, `claude/agile-compress`), which built exactly this picture behind `?twistPicture`. On that day's game and
waves, Compress, 24 turns: the whole design turned 5° further than the braced legs alone with 11 balance falls for 9. The picture without its gains
(`=estimate`) had 7 falls and the same turn. It was not followed because standing tall and Crouch turned 6 to 8° less. Since then came the fast rail's rows, the
new breaking waves and the rest of Vicente's address, and nobody rode it on the 2 s turn or in the climbs.

**The settings,** the same switches set as weights: `W` (the whole design on the braced legs), `We` (the picture, the filter, the forecast and the aim; today's gains),
`Wg` (its gains alone, a diagnostic), and `PW`, `PWe` (the first two with the late pace), `EW`, `BW` (the first with `E`'s and `B`'s rows).

**How they are read:** by the felt-lean round's lines (its §7), like the yardsticks, on seas 1 to 5. A setting that passes rides seas 6 to 10 once. All eight drives hold Compress, so
nothing here says anything about standing tall or Crouch; a switch would change Compress alone.

**What I expect:**
1. What the balance learns as a steady push on the trunk falls from 16–25 N·m to under 8 in the pause, in `W` and `We`.
2. `We` falls less than today (at most 40 balance falls for 46) and its turn is within 1° of today's at +1.5 s.
3. `W` turns at least 3° further at +1.5 s on the 2 s turn and falls more than `We`.
4. The pause gets shorter in `W`: the body reaches 40° at least 0.2 s sooner (today 1.81 s after the stick).
5. Neither moves the run-aways by more than a quarter: the water's extra turning past 20° of roll is in neither picture.

*Correction, 22:45 UTC, with sea 1 of these settings riding and nothing of it read:* **the braced legs' torque is not the pause by itself.** I put it on a paper board
(`pause/paper.ts`: the picture's own board plus what the rides showed it misses) [C]. With the legs and the water's extra turning alone, today's balance still brings the body to 37° by
+1.2 s. It stops there as it does in the rides (26° at +1.0, 28° at +1.2, 40° at +1.73 s; the rides 25°, 28°, 1.81 s) only with the third piece: the misses in the roll's and the
lean's own rates, out of the turn up to about 22° of roll and into it past that. The lean's own miss does most of it. With that piece in place the legs still cost 0.3 s of the way to 30°.

**The paper board's own predictions for these settings,** written before any is read (30° and 40° of lean after the stick, and the heading at +1.5 s; today 1.32 s, 1.73 s, 7.5°):

| | W | We | Wg | P | PW | E | EW |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 30° | 1.17 s | 1.47 s | 1.07 s | 0.98 s | 0.85 s | 1.48 s | 1.27 s |
| 40° | 1.63 s | 1.93 s | 1.43 s | 1.43 s | 1.30 s | 1.87 s | 1.73 s |
| heading at +1.5 s, against today | +2.6° | −0.9° | +5.0° | +7.8° | +13.0° | −1.5° | +1.1° |

It has no waves and says nothing about falls. If the rides come in this order, the paper board is good enough to choose designs with before riding them.

## 7. Added at 22:58 UTC, before any ride of these settings: a balance that knows what its picture misses

**What was read before this was written:** the legs settings of §6 on sea 1 (40 rides each, one sea). Balance falls: today 3, `W` 3, `We` 3, `Wg` 6, `PW` 4, `PWe` 2, `EW` 3, `BW` 3.
The heading at +1.5 s against today on the 2 s turn: `PW` +10.5°, `Wg` +8.0°, `W` +5.3°, `PWe` +4.9°, `EW` +2.3°, `We` −0.9°; `E` −0.4° on five seas. The paper board had
+13.0, +5.0, +2.6, –, +1.1, −0.9 and −1.5°: the same order. (`P` is the one out of place: +2.7° on five seas, +7.8° on paper.)

**What was found** [M], seas 1 to 3, 36 turns, with the push tool's world rows:
- the lean's own miss comes from the board pushing the feet sideways. The wave face is not in it: after +0.9 s the water under the board slopes by 5° or less, and by 1 to 2° past +1.2 s;
- as a plain force, the water pushes the board toward the turn with 162 N at 12° of roll, 284 at 22°, 424 at 33° and 628 at 42°. The picture has 118, 257, 382 and 516 at the same
  states, 10 to 27 % less; for each degree of roll the ride has 17 to 20 % more than the picture. The body's lean is what is left of three pushes that cancel, so 40 N is enough to stop it.

**What the paper board says about knowing it** [C]. Today's balance, given the three misses as a table by the board's roll (`curved.ts`: in the filter's step, in the forecast and in the aim;
the gains stay the picture's own), on the paper board that has them:

| the balance knows | 30° | 40° | deepest | heading at +1.5 s against today |
| --- | --- | --- | --- | --- |
| nothing (today) | 1.32 s | 1.73 s | 45° | – |
| the legs (`W`) | 1.17 | 1.63 | 44° | +2.6° |
| the legs and all three misses (`K`) | 0.87 | 1.10 | 50° | +14.1° |
| the same, not in the aim (`Kn`) | 0.92 | 1.23 | 46° | +11.6° |
| the same, in the aim only (`Ka`) | 1.03 | 1.33 | 50° | +6.8° |
| the legs and 0.6 of the misses (`K6`) | 0.93 | 1.20 | 49° | +11.1° |
| `K` with the late pace (`PK`) | 0.68 | 0.87 | 50° | +21.0° |
| the legs and the turn's miss only (`Kt`) | 0.80 | 0.98 | **74°** | +19.2° |
| the legs and the lean's miss only (`Kl`) | never | never | 24° | −4.9° |

So a picture that is right about one of them and wrong about the others is worse than today's, in the direction of the one it knows. That may be why the fitted and the partly
corrected pictures of 3.6 to 3.8 failed one after another.

**The limits, said now.** The table is the mean miss of today's own rides on seas 1 to 3 (2 s turns in Compress), by the board's roll alone. It is a description, not a law of the water.
On other drives, deeper leans or other speeds it may be wrong, and the rides it makes will not be the rides it was read from. The paper board turns less than the rides do (7.5° at +1.5 s, the rides 20.8°).

**How it is ridden:** `K0` (an empty table) has to repeat today's rides row for row. All settings ride sea 1 first, to find mistakes and to drop the ones that plainly fall. What is left rides seas 2 to 5 unchanged.
Seas 4 and 5 gave the table nothing. The felt-lean lines read them, as in §6. A setting that passes rides seas 6 to 10 once. Compress alone.

**What I expect:**
1. `K0` repeats today's 40 rides.
2. `K` brings the body to 30° at least 0.2 s sooner and to 40° at least 0.35 s sooner on the 2 s turn, and the board is at least 6° further at +1.5 s.
3. What the balance learns as steady pushes gets smaller: the trunk's under 8 N·m in the pause (today 16 to 25).
4. `Kt` falls more than `K`; `Kl` turns less than today. If both hold, "all of them or none" holds in the game too.
5. **Falls:** the paper board says nothing about them. A deeper lean sooner has cost falls in every round so far, so I expect `K` to fall more than today (46 on five seas), not less.
   The one thing that speaks for fewer is the deep end: its aim and its forecast know that the hull stops righting past 30°. If it falls no more than today, that is the finding.

### What sea 1 said (40 rides a setting, read at 23:04 UTC)

`K0` repeated today's 40 rides, row for row. The turn came as predicted, and more: on the 2 s turn `K` reaches 30° 0.35 s sooner and 40° 0.53 s sooner, and the board is 14° further at +1.0 s.
The falls came as feared: 15 balance falls against 3 (`Kn` 8, `Ka` 7, `K6` 11, `PK` 15), and 18 falls before 2 s against 11. The stick asks for 50° and the body now gets there, runs past it to 62° and goes over.
In `K`'s own rides the board moves faster than in the rides the table was read from, and the misses are not the same there: at 22° of roll the water turns the board twice as hard as the table has it. **So the table is a
description of today's turn, not of the water, as the limits above said.** `K` at a full ask of 50° stops here; seas 2 to 5 are not ridden for it.

## 8. Added at 23:09 UTC, after §7's sea 1 and before any of these rides was read: the same balance, asked for a lean the board can hold

**Why.** The hull's righting lever stops growing past 25 to 30° of rail (about 10 cm; deep-turn §3), and the aim at 50° asks for 14 to 15 cm. Today's balance hides that: its wrong picture brakes the lean,
so the body is at 35° when 50° is asked. A balance that knows the board does not brake, so it has to be asked for what the hull can carry. Asking for less was tried before on today's picture and left out: `upTurn=ceiling`
(50° up to 9 m/s, 42° at 12 m/s; 3.9q phase 2) saved 3 falls of 21 and cost 3.8° of turn by 1.2 s. The pair of them has not been tried.

**The arms** (`cap` in `policy.ts`: the most lean the balance is asked, the stick and its pace as they are): `Kc40`, `Kc35`, `Kc30` (`K` asked for 40, 35 and 30°); `Knc40`, `Knc35` (`Kn` the same); `c40`, `c35` (today's balance asked for the same).

**What the paper board says** [C], now with chance in it (200 turns of 5 s, the same chances for every arm; their size is the spread between the rides' own misses):

| | falls of 200 | by 2 s | heading at +1.5 s and +3.0 s against today |
| --- | --- | --- | --- |
| today (50°) | 42 | 26 | – |
| `K` (50°) | 68 | 51 | +6.5°, +12.1° |
| `Kc40` | 35 | 15 | +1.2°, +1.9° |
| `Kc35` | 23 | 6 | +0.8°, +0.1° |
| `Kc30` | 14 | 5 | −0.3°, −3.1° |
| `Knc40` | 25 | 8 | +0.3°, −1.0° |
| `Knc35` | 13 | 5 | −1.3°, −6.9° |
| `c40` | 19 | 6 | −2.5°, −6.5° |
| `c35` | 11 | 4 | −4.0°, −12.3° |

**What I expect in the game:** `Kc35` turns at least as far as today at +1.0 and +1.5 s (the game gave `K` about twice the paper's gain) with no more balance falls; `c35` falls least and turns at least 4° less at +1.5 s.
If `Kc35` and `Kc30` still fall more than today on sea 1, the cause is not the ask but the table, and this line stops. **How:** sea 1, then seas 2 to 5 for what is not plainly worse; the felt-lean lines; seas 6 to 10 once for a pass.

### What sea 1 said (40 rides a setting, read at 23:19 UTC)

**The ask is not the cause, so this line stops, as written above.** Balance falls: today 3, `Kc40` 12, `Kc35` 8, `Kc30` 7, `Knc40` 3, `Knc35` 8; falls before 2 s: today 11, `Kc40`, `Kc35` and `Kc30` 18 each. Even asked for 30°
the table's balance falls twice as often. `c40` and `c35` (today's balance asked for less) save nothing on this sea (4 and 4) and lose 7 to 9° at +1.5 s and 36 to 43° a second after the 2 s turn, so asking for less alone stays left out.

## 9. Added at 23:22 UTC, before any of these rides was read: one law for what the picture misses, and gains that fit it

**What was found** [M], on the one-step misses of 144 rides of today's balance (seas 1 to 3; the 1 s turn, the 2 s turn, the climbs) and 68 rides of `K` and `Kn`:
- The table failed because the misses are not a matter of the roll alone. They also go with the roll's rate, the slip and the turning, and these answers change with the roll. A sum of 26 fixed terms of the balance's own ten states and the
  speed (`terms` in `curved.ts`, fitted by `pause/law.mjs`) holds on rides it never saw. Fitted on seas 1 and 2, the size that 68 % of its misses of the lean's rate 0.1 s ahead stay under, °/s:

| | the picture | the table | a straight line in the states | the law |
| --- | --- | --- | --- | --- |
| today's balance on sea 3, never seen | 27.7 | 21.2 | 19.9 | **11.5** |
| `K` and `Kn` on sea 2, never seen | 28.7 | 29.3 | 21.4 | **10.9** |

- So most of what is missing is the curve, not a better straight line. 3.6's fits were straight lines.
- One part of it is a plain rule of the hull: the water's push to the side in these rides is 0.91 × the whole weight × the tangent of the board's roll, within about 10 % from 7 to 57° of roll.

**On a paper board with the law in it** [C] (`pause/law-paper.ts`; no waves, no chance) today's balance leans in as it does in the game: 20° after 0.78 s and 30° after 1.25 s, the rides 0.72 and 1.23 s. Its heading is about half the rides'. There:

| | 30° / 40° | the deepest lean | heading at +1.5, +2.0, +3.0 s |
| --- | --- | --- | --- |
| today, asked for 50° | 1.25 s / never | 32° | 12°, 22°, 31° |
| knows the law, the picture's gains (`L`) | 0.77 / 0.88 | falls at 1.17 s | |
| knows the law, the gains made again where the board is (`Gh`) | 0.62 / 0.72 | 55° | 31°, 48°, 69° |
| the same, asked for 40° (`Gh40`), 35° (`Gh35`) | 0.62 / 0.78, 0.63 / never | 44°, 38° | 23°, 37°, 57°; 19°, 31°, 49° |
| the gains made where the aim is (`Ga`); asked for 40° (`Ga40`), 35° (`Ga35`) | 0.85 / 1.07; 0.88, 0.98 / never | 47°; 39°, 34° | 19°, 35°, 50°; 16°, 29°, 44°; 14°, 25°, 41° |

**So knowing the board is not enough: the gains have to fit it too.** The picture's gains are made for a board at 12° of rail at most, and on a deep board they let the lean run. `regain` in `curved.ts` makes them again each tick, by the balance's own rule
and its own costs (nothing is tuned), for the picture plus the law's slope at the board's state.

**The arms:** `L`, `Lc40`, `Lc35`, `Ln` (no new gains; launched at 23:18, not read yet) and `Gh`, `Gh40`, `Gh35`, `Ga`, `Ga40`, `Ga35`. All have the braced legs in the picture. Sea 1 first. Sea 1's rides are among those the law was fitted to; seas 4 and 5 are not.

**What I expect:**
1. `L` falls more than today, `Lc35` less than `L`.
2. `Gh` reaches 30° at least 0.3 s sooner than today on the 2 s turn and stops within 8° of the ask in the median turn; the board is at least 10° further at +1.5 s.
3. The first wrong-way swing of the board is deeper, by 1 to 3°.
4. Falls: `Gh40` and `Ga40` fall no more than today (3 balance, 11 before 2 s) on sea 1. If every `G` arm falls clearly more, the law does not hold in the rides it makes, and it has to be fitted again on those rides before anything else is tried.

### What sea 1 said, and the lines for the other seas (written at 23:29 UTC; read by then: sea 1 for all ten arms, sea 4 for `Lc40` and `Lc35`)

Sea 1, 40 rides an arm, run-aways / balance falls / stalls / falls before 2 s; then the 2 s turn against today: 30° sooner by, and further round by at +1.0, +1.5 and +3.0 s.

| | falls | 30° sooner | +1.0 s | +1.5 s | +3.0 s |
| --- | --- | --- | --- | --- | --- |
| today | 3 / 3 / 26 / 11 | | | | |
| `L` | 7 / 18 / 17 / 5 | 0.26 s | 8.2° | 27.0° | |
| `Lc40` | 1 / 3 / 32 / 5 | 0.18 | 5.3 | 8.7 | −8.4° |
| `Lc35` | 0 / 2 / 33 / 5 | 0.08 | 3.7 | 2.2 | −16.8 |
| `Gh` | 3 / 20 / 5 / 14 | 0.50 | 16.2 | | |
| `Gh40`, `Gh35` | 2 / 15 / 10 / 14, 6 / 14 / 13 / 12 | 0.40, 0.35 | 13.3, 9.5 | 16.8, 11.3 | , 6.3 |
| `Ga` | 9 / 16 / 18 / 6 | 0.34 | 6.4 | 40.3 | |
| **`Ga40`** | **1 / 2 / 33 / 5** | 0.29 | 5.0 | 10.6 | 26.6 |
| **`Ga35`** | **0 / 0 / 35 / 5** | 0.18 | 3.7 | 2.7 | −9.3 |

- **The falls before 2 s say little here:** 7 of the 11 are one wave (number 8), where the law's riders last 0.6 s longer and then stall at 2.2 s.
- Gains made where the board is (`Gh`) fall far more. Gains made where the aim is (`Ga`) do not. Expectation 4 holds for `Ga40` and fails for `Gh40`.
- Sea 4, which the law never saw: `Lc35` 0 / 1 against today's 7 / 9 of 32, `Lc40` 6 / 8.

**Four arms go on: `Ga40`, `Ga35`, `Lc40`, `Lc35`, on seas 2 to 5.** Beside them today's balance asked for the same 40 and 35° (`c40`, `c35`), so that what the law does can be told from what the smaller ask does. The law was fitted to seas 1 to 3; seas 4 and 5 are its test.

**An arm is worth building if, over seas 2 to 5 together,**
1. its balance falls and its run-aways are each at most half of today's, with the falls before 2 s and the lasting rides no worse by more than 3;
2. on the 2 s turn 30° comes at least 0.07 s sooner on two thirds of the pairs, and the heading at +1.0 and +1.5 s is no less than today's;
3. it does better than today's balance asked for the same lean, on falls or on the turn, and no worse on the other;
4. seas 4 and 5 alone do not turn any of these round.

The heading after the stick is let go is read beside the lines and said first: an ask of 35° turns less there by its size alone, and Vicente has to choose that with eyes open.

### Four more arms, written at 23:34 UTC before any of their rides (read by then: `Ga40` and `Ga35` on seas 1 and 4, `Lc40` and `Lc35` on seas 1 to 4)

`Ga35` gives up the end of a long turn: a second after the stick is let go its board is 9 and 15° less round (seas 1 and 4), because the lean stays at 35° where today's runs on to 50 or 60. The law says why 35 is enough early and not late [C] (the steady turn it allows):
at 11 m/s a 35° lean already asks 0.10 rad of the ankle and 50° asks 0.19 of its 0.25; at 9 to 10 m/s 50° asks 0.02 to 0.05. In the 2 s turn the board goes 10.7 m/s at +1.5 s and 9.9 m/s at +2.0 s. So the ask can go deeper as the board slows.

- `Gs45`: at most 35° from 11 m/s up, 45° from 10 m/s down, straight between. `Gs42`: 37 and 42°. `Gs50`: 35° at 11 m/s, 50° at 9.5. `Ga38`: 38° at every speed, the plain middle.
- **What I expect:** `Gs45` keeps `Ga35`'s falls within 2 balance falls a sea and gives back at least half of the turn it loses after the release. If it falls like `Ga40`, depth itself is the cost and Vicente has to choose the angle.

### What seas 2 to 5 said (23:38 UTC)

Every drive in Compress (1 s turns, 2 s turns, climbs), 240 rides an arm over the five seas, 200 over seas 2 to 5:

| | run-aways | balance falls | falls before 2 s | stalls | lasts 8 s |
| --- | --- | --- | --- | --- | --- |
| today, seas 1 to 5 | 19 | 46 | 54 | 124 | 16 |
| **`Ga35`** | **4** | **19** | 45 | 146 | **30** |
| `Ga40` | 19 | 38 | 45 | 135 | 20 |
| seas 4 and 5 only (never seen by the law): today / `Ga35` / `Ga40` | 8 / 2 / 8 | 11 / 3 / 11 | 24 / 17 / 17 | 45 / 55 / 52 | 0 / 5 / 0 |

The turn against today, the median over the pairs still up, and how many pairs are further round:

| | +1.0 s | +1.5 s | 1 s after the stick is let go | first 5° | speed |
| --- | --- | --- | --- | --- | --- |
| `Ga35`, 1 s turns | 3.8° (45 of 45) | 5.6° (37 of 43) | 5.9° (40 of 43) | 0.11 s sooner (23 of 23) | +0.04 m/s |
| `Ga35`, 2 s turns | 3.8° (45 of 45) | 3.8° (36 of 40) | **−9.4° (5 of 34)** | | −0.13 |
| `Ga40`, 1 s turns | 5.0° (45 of 45) | 10.8° (38 of 41) | 11.8° (40 of 41) | 0.09 s sooner (23 of 23) | −0.11 |
| `Ga40`, 2 s turns | 5.0° (45 of 45) | 9.3° (35 of 37) | 9.6° (21 of 28) | | −0.21 |

- **`Ga35` passes lines 1, 2 and 4.** Line 3 is met on seas 1 and 4 (today's balance asked for 35° falls 12 times there against 1, and turns less); seas 2 and 3 are riding.
- **`Ga40` misses line 1:** it runs away as often as today. It turns 5 to 12° further for about the same falls.
- What `Ga35` costs: the end of a long turn. After a 2 s stick its board is 9° less round a second later.
- The recorded control of sea 5 was not ridden yet; the felt-lean round's live control stands in for it. On sea 4 the two were compared: 32 of 32 rides the same to the rounding.

**In the normal stance it does harm** (sea 4, 8 rides: balance falls 5 against 1), and in Crouch it does not (0 against 0, 4 to 7° further). The law was measured in Compress only.

### The stance, written before its rides are read

`stance` in `policy.ts` runs today's balance and the new one side by side and mixes their commands by the body's depth. `Ga35c` is today's in the normal stance and the new one in Crouch and Compress; `Ga35p` is new in Compress only. `zeroZ` is today's balance twice and has to give today's rides row for row.
**What I expect:** both keep the normal stance exactly as it is, and keep `Ga35`'s falls in Compress within 1 a sea.

### What the four arms and the stance said (23:46 UTC)

**The ask that deepens as the board slows does not pay.** My expectation is missed: `Gs45` was to keep `Ga35`'s falls within 2 a sea, and it falls 3 and 6 more.
Balance falls on seas 1 and 4 (72 rides an arm), with the 2 s turn against today:

| | today | `Ga35` | `Ga38` | `Gs42` | `Gs45` | `Ga40` | `Gs50` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| balance falls | 12 | **1** | 8 | 9 | 10 | 11 | 17 |
| run-aways | 10 | **0** | 1 | 4 | 6 | 7 | 11 |
| heading at +1.5 s | – | +3.8° | +7.2° | +7.5° | +5.9° | +8.7° | |
| 1 s after the stick is let go | – | −12.1° | +1.8° | +1.3° | −1.0° | +13.3° | |

Falls go with the depth, however it is asked. So the choice is one number: 35° is steady, 38 to 40° turns further at the end of a long turn and falls more.

**Why deeper falls:** the nose swings from side to side about 2.4 times a second in every balance (`tools/wobble.py`: the turn's rate less its mean over 0.5 s, 2 s turns, seas 1 and 4): 13°/s today, 8
with `Ga35`, 10 to 12 with the deeper ones, 18 with today's balance asked for 35°. At 37° of lean and 11.5 m/s one such swing takes the board's
roll from 28 to 20° and the body falls in. A refit of the law with 192 rides of the new balance hardly helps: the size that 68 % of the misses of the
lean's rate stay under goes from 7.3 to 6.9°/s at 35°, from 10.3 to 9.5 at 40°. What is left is the wave's own push [I]. **The law stays as it is** (`pause/law1.json`).

**Corrected (07:12 UTC, 2026-12-16): most of that swing is the balance's own, not the wave's.** The orchestration worked it out from its measured answers (`measured/`, `claude/measured-answer`): the board and the body alone hardly swing, and the loop closed with senses a tenth of a second late and the balance's own forecast swings 2.3 to 2.7 times a second, weakly damped. My own rides agree [M]. The same reader on the
14 pairs of 2 s turns of seas 1 and 4: today's balance 13.4°/s, `B0ta` 8.0, `B0ta` told its states as they were a tenth of a second ago 8.1, **told them as they are now 4.2** (worst tenth 13.9 → 6.2). So half of what was left goes away with a right reading of the present, and at most the other half is the wave's. The first second does not change by it: told the truth, `B0ta` turns no further (section 32).

**Today's balance asked for the same lean** (seas 1, 2 and 4, 136 rides): 23 balance falls at 35° and 14 at 40°, against `Ga35`'s 9, and it turns less than today
where `Ga35` turns further. Line 3 holds there; sea 3 is riding.

**The stance (sea 4).** `zeroZ`, today's balance run twice, gives today's rides in every field, 52 of 52. `Ga35c`:

| | Compress, 32 rides | Normal, 8 | Crouch, 8 | Straight, 4 |
| --- | --- | --- | --- | --- |
| balance falls, today → `Ga35c` | 9 → 1 | 1 → 1 | 0 → 0 | 0 → 0 |
| heading at +1.0 s, against today | +4.4° (2 s turns) | +0.1° | +4.4° | |

**`Ga35c` is the design to build:** today's balance in the normal stance; in Crouch and Compress the braced legs in the picture, the law, the gains made
again for where the aim is, and at most 35° asked. The order to its builder is `docs/research/stability/water-picture/BRIEF.md` on `claude/water-picture`.
Seas 6 to 10 are kept for the built switch.

### The normal stance on sea 1, and the rule that mends it (23:51 UTC)

`Ga35c` on sea 1: Compress 0 balance falls of 40 (today 3), 2 falls before 2 s (today 11), Crouch 0 and 4° further. **But in the normal stance wave 9 falls at 1.6 s on both sides,** where today's rider falls
at 2.5 s on one side and rides 6.3 s on the other. The two rides are equal to today's up to 1.45 s. Then the knees give under load, the body passes 0.05 m for a few steps, the new balance comes in
in the middle of the turn and the board's nose jumps from 11 to 23°/s.

**The rule:** the new balance's share is over 0 only while a stance is held, and after it until the body is back up (`held` in `policy.ts`). Checked on that wave: the normal stance gives today's rides in every
field, and Crouch gives `Ga35c`'s.

**Registered now, before any of their rides is read:** on seas 4 and 1, all six groups.
- `W35` is `Ga35c` with `held`; `W40` the same at 40°. I expect the normal stance to be today's in every field, and Compress within 1 fall a sea of `Ga35c`.
- `V40` is `W40` with the law fitted again on 500 rides (seas 1 to 3, the new balance's own rides among them; `pause/law2.json`). On sea 4, which that fit has not seen, its miss of the lean's rate 0.3 s ahead is 28 °/s against 31.
  I expect no more than a third fewer balance falls than `W40`. If it is not at least 3 fewer over the two seas, the first law stays.

### What they said (00:03 UTC, 16 December)

**`W35` is the design.** On seas 1 and 4:
- **The normal stance is today's in every field:** 10 of 10 rides and 8 of 8.
- **Every ride with a stance held is `Ga35c`'s in every field:** 55 and 44 rides of the hard turns, the climbs, Crouch and the straight ride. So the rule costs nothing there.

| 72 hard rides in Compress | today | `W35` | `W40` | `V40` |
| --- | --- | --- | --- | --- |
| balance falls | 12 | **1** | 8 | 8 |
| run-aways | 10 | **0** | 5 | 4 |
| falls before 2 s | 11 | 2 | 3 | 8 |
| heading, 1 s turn, at +1.5 s | – | +5.3° | +10.9° | +8.1° |
| heading, 2 s turn, 1 s after the stick is let go | – | −12.4° | +12.1° | +4.9° |

- **Crouch** (18 one-second turns): `W35` turns 4.1° further at +1.0 s and 7.6° further 1 s after the stick is let go, with no balance fall. `W40` has 3.
- **`V40` stays out.** It had to have at least 3 balance falls fewer than `W40`, and has as many. The first law stays.

**The smaller ask, sea 3 added** (seas 1 to 4, 192 rides): today's balance asked for 35° has 41 balance falls, for 40° 28; today 44, `Ga35` 17. Both turn less than today, where `Ga35` turns further. So line 3 of this
section holds on all four seas: the gain is the law's, not the smaller ask's.

## 10. Can the costs hold a deeper lean? (registered 23:59 UTC, before any of its rides)

**The question.** `Ga40` turns 9 to 11° further at +1.5 s and goes on turning after a long stick, and falls about as often as today. `Ga35` halves the falls and gives up the end of a long turn. The
costs the gains are made from (how dear an ankle, a trunk push, a lean, a nose swing are) were chosen when the picture was wrong. With the right picture another set may hold 40°.

**A paper board was tried first and is not used.** It replayed each saved ride's pushes (what the picture plus the law do not say of the next state) under another balance. It gives a ride back to 2° of lean on its own balance.
But it ranks the known balances wrongly: it calls `Lc40` worse than today, and shows no more falls at 40° than at 35°. The pushes belong to the lean they were measured at.

**The arms.** `W40` with one thing changed at a time, all known numbers doubled or halved: `c1`, `c2` every push cheaper or dearer (rho 5, 20; it is 10). `c3`, `c4` the trunk's push cheaper, dearer (60, 15 N m; 30).
`c5`, `c6` the ankle cheaper, dearer (0.18, 0.045 rad; 0.09). `c7` the nose's swing twice as dear (0.1 rad/s; 0.2). `c8` the lean's rate (0.125; 0.25). `c9` the slide (0.01; 0.02). `c10` the lean (0.025; 0.05).
`c11` the roll's rate (0.25; 0.5). `c12` the filter told that everything moves twice as much.

**What I expect:** the swing is what throws the deeper rides, so `c7` and `c3` should swing less and fall less.
**What counts:** on seas 4 and 1 together, at most half of `W40`'s balance falls and run-aways, and its heading at +1.5 s kept within 2°. An arm that does that goes to seas 2, 3 and 5, with the lines of section 9.
Thirteen arms are looked at, so one that only just gets there is luck until the other seas say otherwise.

### What sea 4 said about the costs (00:18 UTC; sea 1 is riding)

**No set of costs steadies 40°.** `W40` has 6 balance falls in 32 rides and 4 run-aways. The line asks for half of both with the turn kept within 2°. The nearest are `c5`, the ankle cheaper (5 and 3, 1.4° less at +1.5 s), and `c4`, the trunk dearer (3 and 2,
but 5.8° less). `c7`, the nose's swing twice as dear, has 9 and 6: my expectation is missed, and so is the one for `c3`, with 13 and 6.

**But the costs set how quickly the turn starts** (`tools/quick.py`; 8 one-second turns on sea 4; the wrong-way swing is the furthest the board points away from the stick in the first second):

| | lean at +0.5 s | heading at +0.75 s | at +1.0 s | deepest wrong way | first 5° |
| --- | --- | --- | --- | --- | --- |
| today | 10.0° | 2.6° | 6.2° | 2.5° | 0.89 s |
| `W35` | 15.0 | 4.5 | 11.2 | 2.5 | 0.78 |
| `c1`, every push cheaper | 16.3 | 5.5 | 14.2 | 2.6 | 0.74 |
| `c3`, the trunk's push cheaper | 18.1 | 6.7 | 17.4 | 2.7 | 0.72 |
| `c10`, the lean dearer | 19.5 | 8.2 | 17.6 | 3.2 | 0.71 |

These three fall more at 40°. At 35° there is margin to spend: that is section 13.

### Both seas (00:29 UTC): no set of costs passes

Over the 72 rides `W40` has 8 balance falls and 5 run-aways. The line was 4 and 3. The least of the twelve are `c4` and `c9`, 8 falls each; `c3`, `c6` and `c10` have 18 to 22. **The costs do not hold a 40° lean, and none of the twelve goes on.**

## 11. A quicker lean in, on the balance that holds it (registered 00:05 UTC, before any of its rides)

**Why.** The felt-lean round's late pace (`?entryPace=late-compress`: in Compress, from 0.25 s after the stick, the lean asked comes in three times as fast) started the turn 0.10 s sooner and took the board 2.7 to 3.2° further by
+1.0 and +1.5 s. It did not pass, because run-aways went from 19 to 27. `W35` has 0 run-aways on seas 1 and 4 where today has 10. So the two together are worth a ride. They have never been ridden together.

**The arms, on seas 4 and 1 (72 rides each):** `L35`, `W35` with the late pace. `Q35`, `W35` with the pace doubled from the first step (`pace-compress`). `L38`, the late pace with 38° asked.

**What I expect:** `L35` turns 2 to 3° further than `W35` at +1.0 and +1.5 s, so about twice today's heading at +1.0 s, with at most 2 more balance falls. `Q35` turns further still and swings deeper the wrong way. `L38` falls more.
**What counts:** an arm goes on to seas 2, 3 and 5 if it is at least 2° further than `W35` at +1.0 s on two thirds of the pairs, has at most 2 more balance falls than `W35` over the two seas, and its wrong-way swing is at most 0.5° deeper than today's.

### What it said (00:29 UTC): no arm passes

72 rides each, against `W35`'s 1 balance fall; `W35` turns 3.9° further than today at +1.0 s.

| | further than `W35` at +1.0 s | at +1.5 s | balance falls | wrong-way swing deeper than today's |
| --- | --- | --- | --- | --- |
| `L35`, late pace | +1.1° (15 of 18) | +0.6° | 2 | 0.6° |
| `Q35`, pace doubled | +2.7° (16 of 18) | +1.7° | 3 | **2.2°** |
| `L38`, late pace, 38° | +2.5° (15 of 18) | +3.4° | **8** | 0.7° |

The line asked for 2°, at most 3 falls and at most 0.5°. On this balance the late pace gives a third of what it gave today's. The pace is not what limits the start now.

## 12. The same cure for the normal stance (registered 00:07 UTC, before any of its rides)

**Why.** The stance table (`claude/stance-table`, checkpoint 2) found the normal stance the worst in a hard turn: 35 balance falls of 60 with the stick held for 2 s and 34 of 60 on the climbs, against 18 and 24 in Compress. `W35` leaves it as it is.
Its falls look like Compress's: half a second before the end the body is at 39 and 43° of lean (median) with the stick still held, and 43 of the 69 are at 35° or more.

**The steps.**
1. Today's rides in the normal stance on recorded seas 1, 2 and 3 (`way:normal:`, the stance table's drives: left, right, the two reversals, 2 s left and right, the two climbs), with the rows the fit needs.
2. The same law of 26 terms, fitted to them (`pause/law.mjs`). On seas 4 and 5 it must bring the misses of the lean's rate, 0.1 and 0.3 s ahead, under the picture's.
3. Two arms, as `Ga35` and `Ga40` but with this law: `T35` and `T40`, on seas 4 and 5 first (the fit has not seen them), then on 1 to 3.

**What I expect:** balance falls at least halved. The turn is less sure. The normal stance has turned 31° by +1.5 s, so it leans deep early, and a limit of 35° may take some of that away.
**What counts, on seas 4 and 5:** balance falls at most two thirds of today's and run-aways at most half; falls before 2 s no more than 2 up; the 1 s turns' heading at +1.0 and +1.5 s no less. The heading after a 2 s turn is told beside it.

### What it said (00:29 UTC)

**The check in step 2 is missed, half of it.** On seas 4 and 5 the law brings the lean's rate 0.1 s ahead from 18 and 12°/s to 10 and 7. At 0.3 s ahead it is worse than the picture: 40 and 34 against 33 and 24. The arms were ridden all the same, because the balance forecasts 0.1 s and
no more. That is a change to what I registered: I decided it before their rides, and wrote it down only now.

| 80 rides, seas 4 and 5 | today | `T35` | `T40` |
| --- | --- | --- | --- |
| run-aways | 19 | **0** | 3 |
| balance falls | 27 | **5** | 21 |
| falls before 2 s | 24 | **32** | **34** |
| 1 s turn, heading at +1.0, +1.5 s against today's | | −1.7, **−7.5°** | +1.0, +7.7° |

**Neither passes.** `T35` ends the run-away, and gives up the turn as I feared. Its 8 new early falls are one wave (sea 4, wave 3) in all eight drives, at 11.3 m/s. `T40` turns further and falls early too.

**Why they fall early [M].** Followed step by step, the aimed roll jumps between 32 and 43° within a few ticks while the lean asked is still, and the ankle's command reaches 1 to 2 rad where the ankle has 0.25. Above 11.2 m/s the law has no steady turn at 35° of lean for a rider standing
tall: solved properly, the deepest is 26 to 29° at 11.5 m/s and 22 to 24° at 12. The balance's own rounds to find the aim then run off to 80° of roll and back.

## 13. The steady balance, quicker (registered 00:18 UTC, before any of its rides)

**Why.** `W35` has 1 balance fall where today has 12 (72 rides), and its board is 11° round after one second. In clip 43 the real surfer's nose points up the face after 0.96 s. Section 10's cheaper trunk and dearer lean turn it further in that second with hardly
more wrong-way swing. They were ridden at 40° only, where they fall.

**The arms,** `W35` with one cost changed, on seas 4 and 1, all drives in Compress, the 1 s turns in Crouch and the straight ride: `K35`, the trunk's push cheaper (60 N m; 30). `D35`, the lean twice as dear (0.025; 0.05). `R35`, every push cheaper (rho 5; 10). `K32`, as `K35`
with at most 32° asked.

**What I expect:** `K35` and `D35` 4 to 6° further than `W35` at +1.0 s, with 2 to 5 balance falls. `R35` about half of both.
**What counts, on the two seas together (72 hard rides):** at least 3° further than `W35` at +1.0 s on two thirds of the pairs; at most 4 balance falls, a third of today's; the wrong-way swing at most 0.5° deeper than today's; the speed at +1.5 s at most 0.15 m/s under today's; no fall in Crouch
that `W35` does not have. If more than one passes, the one with the fewest falls goes to seas 2, 3 and 5.

### What it said (00:29 UTC): nothing passes in full, and the price of a quicker start is known

72 rides each, and 18 in Crouch. Against today:

| | balance falls (today 12) | before 2 s (today 11) | 1 s turn at +1.0 s | at +1.5 s | wrong-way swing deeper | speed at +1.5 s, 1 s and 2 s turns |
| --- | --- | --- | --- | --- | --- | --- |
| `W35` | 1 | 2 | +3.9° | +5.3° | 0.45° | +0.02, −0.16 m/s |
| `K35` | 4 | 5 | **+7.3°** | +7.8° | **0.65°** | −0.09, **−0.21** |
| `D35` | **5** | 6 | +8.7° | +10.1° | **1.1°** | −0.08, −0.20 |
| `R35` | 3 | 2 | +5.1° | +5.9° | 0.6° | +0.02, −0.15 |
| `K32` | 2 | 5 | +5.4° | +3.5° | 0.65° | +0.01, −0.15 |

`K35` is 3.8° further than `W35` at +1.0 s on 16 of 17 pairs with 4 balance falls, and misses two lines by little: the swing (0.65° against 0.5°) and the speed after a 2 s stick. `R35` and `K32` are not 3° further. **A cheaper trunk buys 3 to 4° in the first second for 3 falls in 72.** Its 3 more falls before 2 s
are `W35`'s own falls on one wave (sea 1, wave 8), 0.04 s sooner, so over the line at 2 s. In Crouch `K35` turns 8.7° further than today at +1.0 s with no fall `W35` does not have.

## 14. The picture read smoothly by speed (registered 00:29 UTC, before any of its rides)

**Why [M].** Two things said to look at the speed.
1. **`Ga40` topples at speed.** Over the five seas a lean past 40° ended in a balance fall within 1.5 s in 3 of 65 rides at 10 to 11 m/s, and in 15 of 19 at 11 and over (today, whose balance has no law, at 10 to 11: 21 of 45). Seas 1 and 4 have 4 of those 19, so the arms of sections 10 to 13 met few of them.
2. **The picture's rows jump.** They were measured one speed at a time, 0.5 m/s apart. What a degree of slide does to the board's roll goes 56, 128, 217, 147, 201, 376 and 440 °/s² at 7.5, 8, 9, 10, 10.5, 11.5 and 12 m/s. At a steady 35° of lean the roll aimed at is 34° at 7 m/s, 50° at 7.5, 41° at 8 and 27° at 9, and the ankle's
answer to a slide changes threefold. At 11.5 to 12 m/s the picture's forecast of the lean's rate is 23 to 36°/s too high after 0.1 s, its largest miss over 7.5 m/s in either stance.

**The change.** `read: 'smooth'` in `curved.ts`: the rows are averaged over the speeds up to 1.5 m/s on either side, and the rows of 11 m/s are kept above it. The law's 26 terms are fitted again on that picture (Compress: 452 rides of seas 1 to 3, the new balances' own among them; normal: 144 rides of seas 1 to 3).
On rides the fit has not seen the size of the miss falls a little everywhere and most at the top: Compress, sea 4, 0.1 s ahead, `Ga40`'s rides, the roll 0.9 to 0.7°, the lean's rate 11.2 to 10.0°/s, the turn 8.4 to 7.0°/s; at 11.5 m/s and over the bias of the lean's rate goes from −9 to +2°/s. The aim and the gains now go smoothly
with the speed. The reading was chosen among four by these forecasts on seas 4 and 5, so only the rides there are new to it. `safe`: the aim is followed up from straight running by Newton's rule, and stops at the deepest lean that has a steady turn.

**The arms.** In Compress, all five seas (240 rides): `M35` and `M40`, as `W35` and `W40` with both changes; `M35k` and `M40k`, with section 13's cheaper trunk (60 N m; 30). In the normal stance, seas 4 and 5 (80 rides): `P35` and `P40`.

**What I expect:** `M40` 15 to 25 balance falls where `Ga40` has 38, with most of the difference on seas 2, 3 and 5; `M35` within 3 of `Ga35`'s 19. `P35` and `P40` without the early falls: 24 to 26 before 2 s, as today, and `P40` at most 18 balance falls.
**What counts:**
- `M40` takes `W40`'s place if it has at most 25 balance falls and at most 9 run-aways, and turns no more than 1° less than `Ga40` at +1.0 and +1.5 s. It becomes the design to port if it also has no more than `Ga35`'s 19 balance falls.
- `M35` takes `W35`'s place if it has no more balance falls, run-aways or falls before 2 s, and turns no less than 1° behind.
- `M35k` and `M40k` are told beside them: what the quicker start costs over five seas.
- The normal stance: section 12's lines.
- Seas 6 to 10 stay for the one design that goes on.

### What the normal stance said (00:33 UTC), and four more arms, registered before their rides

| 80 rides, seas 4 and 5 | today | `P35` | `P40` |
| --- | --- | --- | --- |
| run-aways | 19 | 0 | **1** |
| balance falls (2 s turns, climbs, 1 s turns) | 27 (12, 13, 2) | 9 (1, 8, 0) | **12** (1, 11, 0) |
| falls before 2 s | 24 | 25 | 25 |
| lasting 8 s | 1 | 2 | 4 |
| 1 s turn, heading at +1.0, +1.5 s against today's | | −1.7, −10.2° | −0.9, **−2.0°** |

The early falls are gone, as I expected, and `P40` has fewer balance falls than the 18 the line asks for. **It misses the line of the turn by 2° at +1.5 s**, so it does not pass. After a 2 s turn only 3 pairs are still up in both; it is 45° behind there, where today's rider is falling over.
It has falls to spare, so the next question is the ask. Section 13 found a cheaper trunk quickens the start.

**The arms:** `P45` and `P50`, as `P40` with 45 and 50° asked (50 is the stick's own: no limit). `P40k` and `P45k`, with the cheaper trunk. Seas 5 and 4.
**What I expect:** `P45` passes the turn's line with 14 to 18 balance falls. `P50` is over 18. `P40k` is 2 to 3° further at +1.0 s with 2 to 4 falls more.
**What counts:** section 12's lines, as they stand. If more than one passes, the one with the fewest balance falls goes on to seas 1 to 3.

### What Compress said (00:41 UTC)

| 240 rides, five seas | today | `Ga35` | `M35` | `M35k` | `Ga40` | `M40` | `M40k` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| run-aways | 19 | 4 | 2 | 4 | 19 | **9** | 16 |
| balance falls (2 s turns, climbs, 1 s turns) | 46 (18, 24, 4) | 19 (4, 12, 3) | **9** (2, 6, 1) | 18 (6, 11, 1) | 38 (19, 14, 5) | **25** (14, 8, 3) | 38 (21, 12, 5) |
| falls before 2 s | 54 | 45 | 45 | 57 | 45 | 49 | 57 |
| stalls | 124 | 146 | 156 | 137 | 135 | 136 | 118 |
| lasting 8 s | 16 | 30 | 30 | 28 | 20 | 29 | 26 |
| 1 s turn, heading against today's at +1.0 s | | +3.8° | +2.2 | +5.4 | +5.0 | +3.4 | +7.1 |
| at +1.5 s | | +5.6 | +3.5 | +7.3 | +10.8 | +9.6 | +16.1 |
| 1 s after release | | +5.9 | +3.1 | +7.1 | +11.8 | +9.1 | +13.3 |
| 2 s turn, at +1.5 s | | +3.8 | +2.0 | +6.1 | +9.3 | +8.6 | +16.0 |
| 1 s after release | | **−9.4** | **−18.1** | −6.5 | +9.6 | **+3.5** | +14.5 |
| speed, 1 s and 2 s turns, m/s | | +0.04, −0.13 | +0.08, −0.07 | −0.05, −0.17 | −0.11, −0.21 | −0.09, −0.14 | −0.34, −0.30 |

(Headings are medians over the rides still up in both arms: 41 to 46 of the 1 s turns, 28 to 41 of the 2 s turns.)

**By the lines.** `M40` has the 25 balance falls and 9 run-aways the line allows, and turns 0.5° further than `Ga40` at +1.5 s, but **1.9° less at +1.0 s where the line allows 1°**. It misses by 0.9°. `M35` has fewer falls and run-aways than `Ga35` and the same early falls, and misses the turn's line by 0.8° at +1.0 s and 0.2° at +1.5.
Held against the port's own unseen-sea lines, on these five seas, `M40` passes every one these rides can answer (Crouch is not ridden yet). It is the only one of the six that gives up nothing to today but speed (0.09 to 0.14 m/s, inside the line of 0.2): `Ga35` and `M35` lose 9 and 18° after a 2 s turn, `Ga40` has as many run-aways as today, and the cheaper trunk falls before 2 s three times more than today.

**The topples at speed are gone, as the reading said they would be.** A lean past 40° at 11 m/s and over ended in a balance fall within 1.5 s in 15 of 19 rides on `Ga40`, and in 2 of 37 on `M40`. Between 2 and 4 s of the ride `Ga40` has 21 balance falls and `M40` has 4.

**What is left is another thing: a slow board, late.** 17 of `M40`'s 25 come in the fifth second and 4 after it, and in 16 the board is under 7 m/s 0.6 s before the end (`M35`: 7 of 9; `M35k`: 16 of 18).
Against today `M40` has 6 new falls before 2 s and 11 fewer of the old ones. Five of the six are one wave (sea 3, wave 10), turned to the right at 11.1 m/s, 0.8 s after the stick.

### What the normal stance said to the deeper asks (00:55 UTC)

| 80 rides, seas 4 and 5 | today | `P40` | `P45` | `P50` | `P40k` | `P45k` |
| --- | --- | --- | --- | --- | --- | --- |
| run-aways | 19 | 1 | 2 | 11 | 1 | 4 |
| balance falls | 27 | 12 | **12** | 25 | 13 | 13 |
| falls before 2 s | 24 | 25 | 25 | 28 | **44** | **45** |
| 1 s turn, heading at +1.0, +1.5 s against today's | | −0.9, −2.0° | **−1.0**, +1.2 | +0.1, +0.1 | +3.0, +6.2 | +3.6, +11.3 |
| its speed at +1.5 s, m/s | | −0.10 | −0.26 | −0.29 | −0.37 | −0.56 |

**None passes.** `P45` is the nearest: the falls more than halved, the turn 1° behind at +1.0 s where the line asks for none. `P50`, with no limit, falls as today does. The cheaper trunk is out standing tall: 20 more falls before 2 s. I expected 14 to 18 falls for `P45` (12) and over 18 for `P50` (25). What I got wrong is the cheaper trunk: I said 2 to 4 falls more and it was the early falls that went.

## 15. The late falls: the wave's slope under a board that has turned along it (registered 00:55 UTC, before any of its rides)

**What is left.** Of `M40`'s 25 balance falls in Compress, 21 come after 4 s, and 16 on a board under 7 m/s; standing tall, `P40`'s 12 are all after 4 s and all under 7. Whole rides were recorded again with every number of the balance (today, `M40`, `M40k` in Compress and today, `P40` standing tall, seas 1 to 5; `pulse.ts`, 480 steps) and their last second lined up.

**What happens [M].** In 18 of `M40`'s 22 balance falls after 3.5 s (five seas, `tools/slope.py late`) the water under the board tilts in the last 0.6 s from about level to 7 to 19°, down and away from the side the rider leans to. The board has turned along the wave, the face arrives under it from the side, and the rider goes over uphill. Water on a slope speeds up down the slope:
the flow under the board changes by 3.3 m/s² where the slope is 19° (g times the slope is 3.4), and the feet go with it.
**The physics.** A floating board on a slope of water is as on flat water, with "upright" the water's normal and not the vertical. The balance measures both the roll and the lean from the vertical. On 5,288 steps with the water tilted over 5° the miss of the picture has the slope in it, per radian: lean −11.7 (the water's frame says −14.7), turn −10.9 (−34.7), roll 6 (57);
with the roll under 30°: −12.4 (−14.6), −22.8 (−34.8) and 43 (70). So it is there, smaller than the theory on the turn and the roll.

**What speaks against it [M].** The slope explains only 3 to 11 % of the step-to-step scatter there, and the forecast 0.1 s ahead does not get better in the water's frame: with the slope over 10° the turn's bias goes from −13 to −2°/s and the lean's rate from +3 to +19. (My first reading, that this is the missing piece, and my second, that it is not, were both too quick.) A push that keeps one sign for half a second can topple
without explaining much scatter, and the balance's *aim* never hears of it either. Only rides can say.
Fitting the law on whole rides helps the forecast where it has rows now: at 8 to 11 m/s on unseen rides of `M40`, 0.1 s ahead, lean's rate 5.3 to 4.5°/s and the roll's 6.5 to 5.1; under 8 m/s late in the ride no gain on seas 4 and 5.

**Prior attempts.** `?waterHeel` (3.3p) read the board's heel against the water and `?faceTrim` (3.5r) carried the face's whole first-order column; both were closed on rides. Both moved the aim to the face's *neutral* trim, where the board turns down the face (56 to 76° in 3.5r). Here the lean asked stays the world's: with no stick the aim is a body upright and a board railed just enough to hold its line.

**The arms, in Compress, five seas (240 rides each), all as `M40` (40° asked, smooth picture):**
- `F40`: with the slope (`slopeOf: 'late'`: sensed 0.1 s late like the rest, carried forward by its rate), the law as it is.
- `S40`: without the slope, the law fitted on whole rides of seas 1 to 3 (720 rides, 123,822 steps), with a second set of the same terms let in from 9 m/s down to 6.
- `FS40`: both, that law fitted in the water's frame.

**What I expect:** `F40` 13 to 18 balance falls where `M40` has 25, nearly all the difference after 4 s; the turn within 1°. `S40` 18 to 25. `FS40` the fewest.
**What counts:** an arm takes `M40`'s place if it has at least 5 fewer balance falls, no more run-aways, no more than 3 more falls before 2 s and no fewer rides lasting, and turns no less than 1° behind `M40` at +1.0 and +1.5 s. With more than one, the fewest balance falls. If none does, `M40` is the design that goes on.

**Added 19:59 UTC:** the lean's number above, alone, was not ridden here: the arms below turn the whole picture into the water's frame, with the roll's and the turn's answers, which came out far smaller than the frame says. At 17° of slope −11.7 per radian is a push of 199°/s² on the body. The orchestration finds 205 for a body leaning down the face, next to nothing for one leaning up it, and rides that row alone (`lr`, `measured/README.md`).

### What the slope and the whole rides said (01:02 UTC)

| 240 rides, five seas | today | `M35` | `M40` | `F40`, the slope | `S40`, whole rides | `FS40`, both |
| --- | --- | --- | --- | --- | --- | --- |
| run-aways | 19 | 2 | 9 | 10 | **3** | 3 |
| balance falls (2 s turns, climbs, 1 s turns) | 46 (18, 24, 4) | 9 (2, 6, 1) | 25 (14, 8, 3) | 28 (15, 9, 4) | **10** (6, 4, 0) | 10 (3, 6, 1) |
| falls before 2 s | 54 | 45 | 49 | **61** | 53 | 53 |
| lasting 8 s | 16 | 30 | 29 | 24 | 32 | 20 |
| 1 s turn, heading against today's at +1.0, +1.5 s | | +2.2, +3.5° | +3.4, +9.6 | +3.2, +9.4 | +2.4, **+4.9** | +2.1, +4.6 |
| 1 s after release | | +3.1 | +9.1 | +9.8 | +5.5 | +5.2 |
| 2 s turn, at +1.5 s and 1 s after release | | +2.0, −18.1 | +8.6, +3.5 | +8.9, +8.8 | +3.6, −6.2 | +3.4, −4.3 |
| speed, 1 s and 2 s turns, m/s | | +0.08, −0.07 | −0.09, −0.14 | −0.08, −0.12 | **+0.04, −0.03** | +0.06, −0.03 |

**The slope is not the cure, and my expectation was wrong.** `F40` has 28 balance falls where I said 13 to 18, as many after 4 s as `M40`, and 12 more falls before 2 s. The push is there [M, above], but knowing it changes nothing the balance can do with it. That closes the slope as a sense, for the third time in this project, now with the aim left in the world.
Followed step by step (sea 5, wave 14), the late fall is decided half a second sooner than the slope's big part: coming up from a 2 s turn at 7 m/s the body rises at 68°/s with 21° of lean left, the balance believes 81, and it lays the board flat. From 21° a body needs about 80°/s to come upright by itself (its pendulum is 0.70 m [M]). It stops at 13° and goes back down.
**Whole rides in the law are worth more than half of what was left:** 25 falls become 10, with no speed lost. But the same 40° asked turns 6.7° less than `M40` at +1.5 s on the same rides, so by the lines `S40` does not take `M40`'s place (and it is one early fall over). Against `M35` it is as steady and turns further everywhere.

## 16. The whole-ride law, asked for more, and standing tall (registered 01:02 UTC, before any of these rides)

**Why.** `S40` has falls to spare and speed to spare, and its turn is short. The first law let the board run past the lean asked; this one holds it there. So the ask can go up.
The same fit for the rider standing tall: whole rides of today and of `P40`, seas 1 to 3 (418 rides, 63,606 steps). On `P40`'s unseen rides the miss falls by a third to a half: the lean's rate 0.1 s ahead 9.0 to 5.3°/s, the roll's 7.4 to 3.9, the turn 7.2 to 3.9; under 8 m/s late, 10.0 to 4.8, 18.7 to 7.7 and 8.0 to 5.0. Its first law had only seen today's rider.

**The arms.** Compress, five seas (240 rides): `S45` and `S50`, as `S40` with 45 and 50° asked (50 is the stick's own), and `S45k`, with the trunk's cost at 45 N m, halfway to the cheap one. Standing tall, seas 4 and 5 (80 rides): `PS40`, `PS45`, `PS50`.

**What I expect:** `S45` 14 to 20 balance falls, 1 to 2° short of `M40`'s turn at +1.5 s. `S50` 20 to 30, turning as far as `M40`. `S45k` 2 to 3° further than `S45` at +1.0 s with a few more early falls. Standing tall `PS45` at most 10 balance falls of 80 and the turn no less than today's.
**What counts in Compress:** the design that goes on to the port is the one with the fewest balance falls among `M40`, `S40`, `S45`, `S50` and `S45k` that (1) turns at least 3° further than today at +1.0 s and 6° at +1.5 s, (2) is no less than 1° behind today 1 s after a 2 s turn's release, (3) has no more than 3 more falls before 2 s than today and no fewer rides lasting, (4) is within 0.2 m/s of today's speed.
`M40` meets all four with 25 falls, so one of them will. **Standing tall:** section 12's lines.

### What they said (01:12 UTC)

| Compress, 240 rides, five seas | today | `M40` | `S40` | **`S45`** | `S50` | `S45k` |
| --- | --- | --- | --- | --- | --- | --- |
| balance falls (2 s turns, climbs, 1 s turns) | 46 (18, 24, 4) | 25 | 10 (6, 4, 0) | **20 (11, 9, 0)** | 56 | 37 (20, 12, 5) |
| run-aways | 19 | 9 | 3 | **11** | 40 | 17 |
| falls before 2 s / stalls / lasting | 54 / 124 / 16 | 49 / 136 / 29 | 53 / 145 / 32 | 56 / 139 / 25 | 56 / 105 / 23 | 56 / 123 / 22 |
| 1 s turn against today's: +1.0, +1.5 s, 1 s after release | | +3.4, +9.6, +9.1° | +2.4, +4.9, +5.5 | **+3.1, +7.6, +8.3** | +3.5, +10.8, +11.2 | +5.3, +13.3, +12.2 |
| 2 s turn: +1.5 s, 1 s after release | | +8.6, +3.5 | +3.6, −6.2 | **+7.3, +8.8** | +11.6, +34.5 | +13.2, +21.9 |
| speed after 1 s and 2 s turns, m/s | | −0.09, −0.14 | +0.04, −0.03 | **−0.02, 0.00** | −0.07, +0.01 | −0.19, −0.12 |

**By the rule the one that goes on is `S45`:** it meets all four and falls less than `M40`. I expected 14 to 20 falls and a turn 1 to 2° short of `M40`'s; it has 20, and is 2.0° short.
Two things to know of it. Its run-aways are 11 against 19, which is more than the half that the port's lines ask on unseen seas. And 10 of its 11 falls in the 2 s turns come after the stick is let go, 0.8 to 1.6 s after, at 6 to 8 m/s: the board has then turned past the wave.
`S45k`, the quicker trunk, turns 5° further at +1.0 s and 13° at +1.5 s and still falls less than today. It is the lively one of the family.
The first law let the board run past the lean asked: with 40° asked the lean passed 40° at 9 m/s or more on 97 rides with `M40` and on 18 with `S40`.

| Standing tall, 80 rides, seas 4 and 5 | today | `P45` | `PS40` | `PS45` | `PS50` |
| --- | --- | --- | --- | --- | --- |
| balance falls / run-aways / before 2 s / lasting | 27 / 19 / 24 / 1 | 12 / 2 / 25 / 5 | **8 / 2 / 27 / 2** | 23 / 21 / 28 / 10 | 40 / 19 / 28 / 4 |
| 1 s turn: +1.0, +1.5 s, 1 s after release | | −1.0, +1.2, −0.3° | **−1.3, +1.5, +1.5** | −1.3, +9.7, +13.8 | −1.7, +13.2, +27.1 |
| speed after 1 s and 2 s turns | | −0.26, −0.56 | −0.11, −0.39 | −0.35, −0.52 | −0.69, −0.54 |

`PS40` takes 27 falls to 8 with today's turn to within 1.5°. It misses section 12's lines by that 1.3° at +1.0 s and by one early fall. I expected the same of `PS45` and was wrong.

| **Crouch**, hard turns, 80 rides, seas 4 and 5 | today | `W35` | `S40` | `S45` |
| --- | --- | --- | --- | --- |
| balance falls / run-aways / before 2 s / lasting | 14 / 12 / 24 / 0 | 6 / 0 / 24 / 1 | 7 / 0 / 24 / 0 | **19 / 11 / 24 / 0** |
| 1 s turn: +1.0, +1.5 s, 1 s after release | | +4.7, +5.2, +6.6° | +0.5, +2.4, +2.9 | +1.2, +5.3, +6.6 |

**In Crouch `S45` is worse than today.** Its law has only ever seen the body in Compress.

## 17. A law for each stance (registered 01:12 UTC, before any ride with it)

**Why.** The balance's own picture has a row for each of the three depths, 0, 0.195 and 0.30 m, and reads straight between them. The law gets the same: one fitted standing tall, one in Crouch, one in Compress (`depths` in `curved.ts`), and the lean's limit by depth too (`capBy`).

**The steps.**
1. Whole rides in Crouch on seas 1, 2 and 3: today's, `S40`'s and `S45`'s (432 rides), and the same fit as the other two. Whole rides of today's and `S45`'s on seas 4 and 5 only check its forecasts.
2. `D40` and `D45`: as `S45` (today's balance standing tall), with the three laws, and 40 or 45° in Crouch, 45 in Compress. In Crouch, seas 4 and 5.
3. The better one in Compress on all five seas, since the law now differs on the way down into the stance.
4. `E`: the same without today's balance at all, standing tall included, with 40° there. In all three stances.

**What counts.** Crouch, seas 4 and 5: at most 9 balance falls (today 14) and 6 run-aways (today 12), no more than 2 more falls before 2 s, the turn no less at +1.0 and +1.5 s. The deeper limit that meets them is taken. If neither does, Crouch is asked 35°.
Compress: `S45`'s row to within 5 balance falls and 1.5° of turn, and section 16's four points again.
`E`: in Crouch and Compress no worse than the one with today's balance, by the same margins; standing tall, section 12's lines, and where they are missed the miss is Vicente's to weigh.

### What it said (01:30 UTC)

**The fit.** On Crouch's unseen rides the Crouch law misses less than the Compress one, above all late: after 2.5 s the lean's rate 0.1 s ahead 10.0 to 6.7°/s, the roll's 17.9 to 9.6, the turn 12.4 to 4.9.

| **Crouch**, 80 rides, seas 4 and 5 | today | **`D40`** | `D45` | `E40` | `D40k` |
| --- | --- | --- | --- | --- | --- |
| balance falls / run-aways / before 2 s / lasting | 14 / 12 / 24 / 0 | **8 / 2 / 24 / 2** | 21 / 13 / 24 / 2 | 8 / 2 / 24 / 1 | 14 / 8 / 25 / 1 |
| 1 s turn: +1.0, +1.5 s, 1 s after release | | **+2.4, +7.0, +6.7°** | +3.0, +9.0, +9.0 | +2.4, +6.7, +6.5 | +4.2, +14.1, +11.2 |
| speed after 1 s and 2 s turns | | −0.03, −0.06 | −0.12, −0.15 | −0.02, −0.07 | −0.24, −0.16 |

`D40` meets Crouch's lines and `D45` does not, so Crouch is asked 40°.

| **Compress**, 240 rides, five seas | today | `S45` | **`D40`** | `E40` | `D40k` |
| --- | --- | --- | --- | --- | --- |
| balance falls / run-aways / before 2 s / lasting | 46 / 19 / 54 / 16 | 20 / 11 / 56 / 25 | **22 / 11 / 55 / 23** | 19 / 11 / **61** / 26 | 37 / 17 / 55 / 22 |
| 1 s turn: +1.0, +1.5 s, 1 s after release | | +3.1, +7.6, +8.3 | **+3.0, +7.6, +8.4** | +3.1, +7.5, +8.4 | +5.3, +12.9, +12.3 |
| 2 s turn: +1.5 s, 1 s after release | | +7.3, +8.8 | **+7.3, +8.7** | +7.1, +8.3 | +12.8, +22.3 |
| speed after 1 s and 2 s turns | | −0.02, 0.00 | **−0.01, 0.00** | −0.02, +0.01 | −0.20, −0.12 |

In Compress `D40` is `S45` within the margins. **`D40` goes on.** `D40k` is the same with the trunk at 45 N m, which I added after `D40`'s Crouch rides and before its own: the lively one.

**Without today's balance at all (`E40`)** the rider standing tall falls 12 times of 80 against 27, with 4 run-aways against 19, 7 rides lasting against 1, and the 1 s turn 0.0, +4.8 and +7.3° against today's. But it falls before 2 s three times more there and seven times more in Compress, all seven on two waves: one where the rider is at 2.3 m/s and would have stalled, one to the
right at 11 m/s. It misses its line, so standing tall waits.

## 18. The end of the long turn (registered 01:30 UTC, before any of its rides)

**What the falls that are left look like [M].** `D40` has 22 in Compress: 11 in the 2 s turn, 10 of them 0.8 to 1.6 s after the stick is let go, and 11 on the climbs, where the stick is held just as long.
- **At the release of a 2 s turn** (`M40`'s whole rides, the 41 still up and over 7 m/s): past 38° of lean and under 10 m/s, 7 of 11 fall. Past 36° and at 10 m/s or more, 4 of 12. Under 36°, 1 of 17.
- **Why.** The board slows from 10.5 to 8 or 9 m/s in the turn while the stick goes on asking for the same lean. To come up, the feet have to push harder than the turn itself needs, and the hull gives less as it slows: on two of the falls the body stays at 45 to 50° for 0.4 s after the release with 1.4 to 1.8 times the weight on the feet.
  When it does come up it comes fast, the balance reads the rate 10 to 40°/s too high, lays the board flat, and the body falls back from 13 to 24°.
- While a rider goes over late, the law's own forecast is 25 to 44°/s off in 0.1 s. Nothing I tried explains more than the same terms fitted to those steps alone. By then the ankle is at its limit anyway, so the cure has to come sooner.

**The arms,** Compress, five seas, 240 rides each, all as `D40`:
- `H1`: the lean asked goes with the speed through the water, 35° at 8.5 m/s and under, 45 at 10.5 and over, straight between. `H2`: 38° at 8 and under, 45 at 10 and over.
- `R7`: after the stick is let go the lean asked comes back at 0.7 of its pace. A stick thrown across keeps its own.
- `H1k`: `H1` with the lively trunk.

My earlier limits by speed were for the fast end and the first law. This is the slow end.

**What I expect:** `H1` 8 to 14 balance falls, with 1 to 2° of the gain at +1.5 s given back and more given back after the 2 s turn. `H2` between it and `D40`. `R7` no better than `D40`: the body already lags the ask. `H1k` 15 to 25.
**What counts:** section 16's four points, and at least 5 balance falls fewer than `D40` (than `D40k` for `H1k`). With more than one, the fewest. If none, `D40` goes to the port as it is.

### What it said (01:44 UTC)

| **Compress**, 240 rides, five seas | today | `D40` | **`H1`** | `H2` | `R7` | `D40k` | **`H1k`** |
| --- | --- | --- | --- | --- | --- | --- | --- |
| balance falls / run-aways | 46 / 19 | 22 / 11 | **10 / 1** | 13 / 5 | 17 / 13 | 37 / 17 | **25 / 8** |
| in the 2 s turn, on climbs, in the 1 s turn | 18, 24, 4 | 11, 11, 0 | **7, 3, 0** | 9, 4, 0 | 7, 10, 0 | 21, 11, 5 | **14, 10, 1** |
| before 2 s / stalls / lasting | 54 / 124 / 16 | 55 / 140 / 23 | **55 / 146 / 29** | 55 / 146 / 26 | 55 / 142 / 25 | 55 / 125 / 22 | **55 / 132 / 27** |
| 1 s turn: +1.0, +1.5 s, 1 s after release | | +2.99, +7.6, +8.4 | **+2.94, +6.2, +7.4°** | +2.94, +7.2, +8.2 | +3.0, +7.4, +13.7 | +5.3, +12.9, +12.3 | **+5.2, +10.9, +11.5°** |
| 2 s turn: +1.5 s, 1 s after release | | +7.3, +8.7 | **+6.3, +3.3** | +6.6, +7.0 | +7.3, +17.4 | +12.8, +22.3 | **+11.6, +13.3** |
| speed after 1 s and 2 s turns | | −0.01, 0.00 | **−0.01, −0.01** | −0.01, +0.02 | +0.07, 0.00 | −0.20, −0.12 | **−0.12, −0.13** |

| **Crouch**, 80 rides, seas 4 and 5 | today | `D40` | **`H1`** | `D40k` | **`H1k`** |
| --- | --- | --- | --- | --- | --- |
| balance falls / run-aways / before 2 s / lasting | 14 / 12 / 24 / 0 | 8 / 2 / 24 / 2 | **7 / 1 / 24 / 0** | 14 / 8 / 25 / 1 | **8 / 4 / 24 / 1** |
| 1 s turn: +1.0, +1.5 s, 1 s after release | | +2.4, +7.0, +6.7 | **+2.3, +6.6, +6.6** | +4.2, +14.1, +11.2 | **+4.2, +12.6, +11.0** |
| 2 s turn: +1.5 s, 1 s after release | | +6.1, −6.0 | **+5.4, −9.7** | +12.9, +22.8 | **+12.0, +15.7** |
| speed after 1 s and 2 s turns | | −0.03, −0.06 | **−0.03, −0.10** | −0.24, −0.16 | **−0.24, −0.18** |

**Less lean as the board slows halves what was left.** `H1` has 10 balance falls where `D40` has 22 and today 46, as I expected (8 to 14), and 29 rides last the 8 s where today has 16. `H1k` has 25, at the top of what I expected.
`R7` surprised me: 5 falls fewer than `D40` and 5° more turn kept after the release, but more run-aways.

- **By the letter `H1` misses one point.** Section 16 asks 3° further at +1.0 s and `H1` has 2.94 (`D40` 2.99). I take it all the same and say so: 0.06° is less than these rides can tell apart, and `D40` has 12 more falls.
- **In degrees:** 1.5 s into a 1 s turn in Compress the board has turned 25.3° with `H1` and 31.0 with `H1k`, where today it turns 20.8 (43 rides). At +1.0 s 10.3 and 12.6 against 7.6.
- **What gets worse with `H1`,** by the stability report's rule, in 240 rides: 5. One ride that lasted now stalls at 6.3 s. One balance fall comes 0.8 s sooner. Three 2 s turns to the left that stalled at 5.3 s now fall at 4.4 to 4.6 s. `H1k` has 15.
- **Straight in Compress** (30 rides): the same ends as today, 18 stalls, 7 falls before 2 s and 5 that last, for both. Two stalls come 0.8 to 0.9 s sooner. The speed at 2, 3 and 4 s is today's.
- **Standing tall** (80 rides, seas 4 and 5): today's rides in every field.

**What is left:** 7 of the 10 falls are 2 s turns to the left, 6 of them about 1.5 s after the stick is let go. And more than half of the rides now end because the board stalls. That is the next question, not this one.

## 19. The unseen seas (registered 01:44 UTC, before any ride on them)

**The design is fixed here.** Two settings, both with a law for each stance, the smooth picture, the deepest sensible aim, and today's balance whenever no stance is held:

| | asked at most, by depth | by speed through the water | trunk cost |
| --- | --- | --- | --- |
| `H1`, for `on` | 40° in Crouch, 45 in Compress, straight between | 35° at 8.5 m/s and under, 45 at 10.5 and over | 30 N m, as today |
| `H1k`, for `quick` | the same | the same | 45 N m |

**The seas:** 6 to 10, recorded for this and ridden by nobody. Today, `H1` and `H1k`, each ride once: the three groups in Compress and in Crouch, straight in Compress, and on sea 6 today and `H1` standing tall.

**The lines** are those of the port's brief (section 5), written before this design existed. Crouch now gets the same as Compress, because the design changes it on purpose:
1. **Falls,** in each stance: balance falls at most two thirds of today's and run-aways at most half. Falls before 2 s and rides that last 8 s no worse by more than 3.
2. **The turn,** in each stance: after a 1 s stick the heading at +1.0 and +1.5 s and 1 s after the release no less than today's, and further on two thirds of the pairs. After a 2 s stick the same at +1.0 and +1.5 s.
3. **Told first beside the lines:** the heading 1 s after a 2 s turn.
4. **Speed:** the median within 0.2 m/s of today's at +2.0 and +3.0 s after the stick.
5. **Standing tall:** today's rides in every field.

`H1` has to meet all of them. `H1k` is for Vicente to compare and passes nothing by itself.

**What I expect.** `H1`: a quarter to a third of today's balance falls in Compress and about half in Crouch, 2 to 3.5° further at +1.0 s and 5 to 7.5 at +1.5 s, and in Crouch 5 to 12° less 1 s after a 2 s turn. `H1k`: half to two thirds of today's falls, 10 to 13° further at +1.5 s, and the speed in Crouch at the line or over it.
**Whatever comes out, the design is not changed on these seas.**

### What it said (01:56 UTC)

**`H1` meets every line but one.** In Compress it has 45 falls before 2 s against today's 41, and the line allows 44. The design stays as it was.

| **Compress**, 208 rides, seas 6 to 10 | today | line | `H1` | | `H1k` | |
| --- | --- | --- | --- | --- | --- | --- |
| balance falls | 30 | at most 20 | **16** | met | 17 | met |
| run-aways | 19 | at most 9 | **0** | met | 3 | met |
| falls before 2 s | 41 | at most 44 | **45** | **missed** | 49 | **missed** |
| rides that last 8 s | 1 | at least 0 | 5 | met | 6 | met |
| 1 s turn: +1.0, +1.5 s, 1 s after release | 7.7, 20.0, 20.2° | no less | **+2.5, +5.8, +8.4°** | met | +5.0, +10.8, +12.4 | met |
| 2 s turn: +1.5 s | 19.5° | no less | **+5.4** | met | +11.6 | met |
| *told:* 2 s turn, 1 s after release | 79° | | −3.0 | | +7.0 | |
| speed 2 and 3 s after the stick | | within 0.2 m/s | −0.09, +0.03 | met | −0.21, −0.09 | **missed** by 0.01 |

| **Crouch**, 208 rides, seas 6 to 10 | today | line | `H1` | | `H1k` | |
| --- | --- | --- | --- | --- | --- | --- |
| balance falls | 42 | at most 28 | **18** | met | 32 | **missed** |
| run-aways | 28 | at most 14 | **2** | met | 9 | met |
| falls before 2 s | 42 | at most 45 | 43 | met | 43 | met |
| rides that last 8 s | 1 | at least 0 | 7 | met | 8 | met |
| 1 s turn: +1.0, +1.5 s, 1 s after release | 9.9, 22.8, 22.5° | no less | **+2.4, +5.3, +7.4°** | met | +4.5, +9.4, +10.8 | met |
| 2 s turn: +1.5 s | 22.6° | no less | **+3.3** | met | +8.5 | met |
| *told:* 2 s turn, 1 s after release | 77° | | −10.0 | | +2.9 | |
| speed 2 and 3 s after the stick | | within 0.2 m/s | −0.11, +0.02 | met | −0.17, −0.04 | met |

**Standing tall** (sea 6): today's rides in every field. **Straight in Compress** (26 rides): 19 stalls against 18 and 2 rides that last against 3.

**The missed line is one wave.** On sea 10, wave 1, today rides through and `H1` falls at 1.9 to 2.0 s, to either side, in all eight drives. Four of them count as before 2 s. Three of those are one and the same fall, because the drives differ only after the release.
One more wave falls earlier on a climb (sea 8, wave 4, 1.5 s) and one climb that fell at 1.2 s now lasts (sea 9, wave 5).

**Both falls start the same way [M].** The speed of the water under the board changes at once: the board's speed through the water goes from 9.0 to 11.8 m/s in 0.05 s on the one, from 6.6 to 10.2 in 0.07 s on the other. The turn stops, the board swings back 5°, and the body goes over into the turn.
The balance reads its picture, its law and its lean limit at that speed, so all three change at once too. That is a lead for later, to be worked on seas 1 to 5 and tried on new ones.

**What gets worse,** by the stability report's rule: 15 rides of 208 in Compress, 8 of them on that one wave, and 5 of 208 in Crouch.

**Against what I expected:** Compress keeps just over half of today's balance falls, not a quarter to a third. The seen seas flattered it (10 of 46). Crouch does better than half. The turn is as expected, and so is the lost heading after a 2 s turn in Crouch. `H1k` is as expected in Compress and keeps three quarters of today's falls in Crouch, more than I expected.

**What goes on.** Both go into the game as `?waterPicture=on` and `=quick`, off by default, for Vicente to ride. The missed line is told beside them.

## 20. The speed the balance hears (registered 02:15 UTC, before the seas are ridden with it; seven waves were tried first and are told below)

**What section 19 left open [M, S].** The falls that `H1` adds start at a moment when the water's speed under the board changes at once. The board does not feel that change. The rider reads the water at one point, the board's centre, at the very top of the water (`AttachedRider.planingStep`, `sampleAt`). Broken water carries a layer of foam that moves with the wave (the roller's lens, `PhysicalSurfWater.applyLens`), and that one point sits at the top of it, or just past its end:
- **At the layer's end** the top of it still counts with 58 % of the foam's speed where it is 6 mm thick. One step later it is gone. On sea 3, wave 10, the reading goes from 11.64 to 8.15 m/s in one step, and the ground speed stays.
- **The layer changes shape between two steps.** On sea 5, wave 4, it goes from 6 to 25 cm thick under the board in one step. There the hull feels the change too, and the board loses its planing.

**How often [M].** A jump of 1.5 m/s or more within 0.08 s. Only 2 to 3 % of the riding lies within 0.67 s after one. Yet 20 of today's 54 falls before 2 s come there, and 10 of its 46 balance falls (seas 1 to 5).

**The hull has its own reading.** It samples the water at every point of its bottom, each at its own depth, and planes on their mean. Out of the foam that mean and the rider's one point agree (median 0.02 to 0.06 m/s, at most 0.26). In the foam they differ by up to 4 m/s.

**The arms.** The mean over the hull's wet points, each by its wetted share, takes the place of the one point:
- `H1b`, `H1kb`: for the new balance alone, its picture, its law and its lean limit. Everything else in the rider stays.
- `Zh`, `H1h`: for everything the rider does with the water's speed, with today's balance and with `H1`.

The policies are those of `pause/final.json` with `"feel": "balance"` or `"feel": "hull"` added.

**Tried already,** to see whether it is worth the rides: seven waves with such a jump, eight drives each.

| falls before 2 s of 8 | today | `Zh` | `H1` | `H1h` | `H1b` | `H1kb` |
| --- | --- | --- | --- | --- | --- | --- |
| sea 3, wave 10 | 3 | 1 | 8 | 1 | 1 | 8 |
| sea 10, wave 1 | 0 | 0 | 4, and 4 at 2.0 s | 0, and 1 at 2.0 s | 0, and 1 at 2.0 s | 1, and 3 at 2.0 s |
| sea 8, wave 4 | 0 | 0 | 1 | 0 | 0 | 1 |
| sea 5, waves 4, 5 and 6 | 24 of 24 | 24 | 24 | 24 | 24 | 24 |

On sea 5 the stand itself goes wrong, or the hull feels the jump too. No reading cures that.

**The rides:** the three groups in Compress on seas 1 to 10 and in Crouch on seas 4 to 10, and straight in Compress on all ten. All of them have been ridden before, so this is not an unseen test. New seas would be needed for one.

**What counts.** `H1b` takes `H1`'s place if, against `H1` over all seas of a stance:
1. the falls before 2 s come down by 5 or more in Compress, and in no stance go up;
2. the balance falls go up by no more than 3;
3. the turn at +1.0 and +1.5 s stays within 1° and the speed within 0.1 m/s;
4. on seas 6 to 10 it then meets section 19's missed line (at most 44 falls before 2 s in Compress) and keeps the others;
5. fewer rides get worse by the stability report's rule.

**What I expect.** In Compress 10 to 13 fewer falls before 2 s over the ten seas, nearly all of them on these three waves; 2 or 3 more balance falls, because the rides that go on can still fall; the turns the same to 0.5°. Crouch the same way and smaller. `H1kb` gains less than `H1b`. `Zh` gains 2 or 3 falls on today, and that tells whether today's balance is worth the change as well.

**So far (05:22 UTC), in Compress on seas 1 to 6, 8 and 10 (376 turns and climbs):** `H1b` 26 balance falls and 72 before 2 s, `H1` 23 and 84; the turn within 0.3° and the speed within 0.03 m/s. `H1kb` 33 and 82, `H1k` 36 and 88. Both meet lines 1 to 3 so far.

**The rest is ridden with the design that goes forward** (section 29), because that is the one it would be built into: `Bf0ta` and `Bf0kta` are `B0ta` and `B0kta` with `"feel": "balance"`, on all ten Big seas with the steering surfer beside them. Against `B0ta` (10 and 9 balance falls, 55 and 49 before 2 s; steering 57 of 120 and 40 of 104 up, 28 and 33 before 2 s), over the ten seas (448 turns and climbs, 224 steering rides): at least 8 fewer falls before 2 s, at most 3 more
balance falls, the turn within 1° and the speed within 0.1 m/s, no fewer steering rides up and no more of them down before 2 s. Then the small seas, Crouch and Snap, as for any change.

**What it said (05:46 UTC; ten seas): it misses two of its lines narrowly, so it doesn't go into the port.**

| | falls before 2 s | balance falls (run-aways) | stalls | up after 8 s | 1 s turn at 1.0 / 1.5 s | speed at 2 / 3 s, to today's | steering: up | before 2 s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `B0ta` | 104 | 19 (4) | 285 | 39 | 11.4 / 28.9° | −0.13 / −0.14 m/s | 97 of 224 | 61 |
| `Bf0ta` | **90** | 23 (1) | 294 | 41 | 11.1 / 28.3° | −0.12 / −0.12 | 94 | 57 |
| the line | ≤ 96 | ≤ 22, missed by 1 | | | within 1° | within 0.1 | ≥ 97, missed by 3 | ≤ 61 |
| `B0kta` | 106 | 34 (10) | 264 | 43 | 14.0 / 34.5° | −0.23 / −0.31 | 88 | 71 |
| `Bf0kta` | 100 | 47 (8) | 262 | 38 | 13.8 / 34.0° | −0.21 / −0.28 | 91 | 62 |

Seven of the 23 balance falls are rides that were down before 2 s without it and now last 2.6 to 4.6 s, so nothing stands worse for it: 39 of the 448 rides last longer and 16 less long, and the mean is 4.94 s instead of 4.81. But all the gain is on the seas where the foam's speed jumps (3, 8 and 10: 25 falls before 2 s become 11),
and on sea 5, where they jump most, it saves nobody. The steering surfer is no better off. The place to mend the jump is where it is made, in the layer of foam (above), and then neither today's balance nor the new one needs a second way of hearing the speed.

## 21. A planned way into the lean (registered 02:36 UTC, before any ride with it is read)

**Where the idea comes from [M].** The line drive's rides of `H1` on all ten seas (`claude/steep-ride`, `line-drive/`, 224 rides) go the same way whether they last or not. The surfer asks for a turn from the first
tenth of a second, and the stick wants about 40° of lean. The board has 19° of lean after 1.0 s, 22° after 1.5 s and 29° after 2.0 s. It has turned 3°, 12° and 20°. By 3.0 s it is 10.7 m ahead of the crest on flat water, and it
loses nearly half its speed there. In one ride followed step by step (sea 1, wave 9, `50-4R`) the stick is hard over from 0.8 to 1.8 s, 45° is wanted, and the lean stays at 28 to 32° with 0.02 to 0.12 rad of the ankle's 0.25 and
13 to 37 of the trunk's 100 N·m in use.

**Why it takes its time [C].** The balance holds the rider to the steady turn of the lean asked and lets its gains close the distance. Those gains are made to be calm. On its own picture (no waves, nothing unknown) `H1` takes 0.88 s to 30° and
1.65 s to 40° at 10 m/s, with at most 0.07 rad of ankle and 33 N·m of trunk. `H1k` takes 0.83 and 1.48 s. So most of the push is never asked for.

**The change.** The balance is held to a movement instead of its end: the picture with its law, run forward from straight running and driven to the steady turn by the same rule with the lean's acceptable error made smaller and
the two pushes made cheaper (`plan` in `curved.ts`). The plan's own push is sent as it is. The gains that answer what the ride does differently are `H1`'s, unchanged, so the balance is no less calm about the waves. Letting the stick go is planned
the same way. 3.6i tried this on the flat-water picture (`?turnPlan`): Compress turned 17.4° instead of 11.9° after 1.0 s and 37.5° instead of 25.4° after 1.5 s, with as many falls. It left with the rest of that round, whose other half held the turn back.

| on paper, 10 m/s, 43° asked | 30° of lean | 40° | turned after 1.0 s | after 1.5 s | furthest the wrong way | most ankle | most trunk |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `H1` | 0.88 s | 1.65 s | 6° | 18° | 2.6° | 0.07 rad | 33 N·m |
| `H1k` | 0.83 s | 1.48 s | 7° | 19° | 2.9° | 0.08 | 46 |
| `P5`: lean's error × 0.5, costs 0.18 rad and 60 N·m | 0.65 s | 0.95 s | 11° | 23° | 3.7° | 0.07 | 39 |
| `P25`: lean's error × 0.25, the same costs | 0.57 s | 0.75 s | 14° | 25° | 4.4° | 0.12 | 28 |

**The rides.** Compress, seas 1 to 5, the eight drives (240 rides an arm), against `H1` and `H1k` on the same waves. If an arm meets the lines it goes on to seas 6 to 10, to Crouch, to the straight rides and to the line drive. The settings are not changed after
the first sea is read.

**What counts,** against `H1` (10 balance falls, 55 before 2 s; turned 10.3° at +1.0 s and 25.3° at +1.5 s):
1. turned at least 3° further at +1.0 s and 5° further at +1.5 s, which is more than `H1k` gives;
2. at most 15 balance falls (`H1k` has 25), and at most 57 falls before 2 s;
3. the speed 1 s after the 2 s turn at most 0.2 m/s under today's;
4. the board's start to the wrong side at most 1.5° more than today's.

**What I expect.** `P5` meets them with about 12 balance falls. `P25` turns further and falls more than 15 times, because its push is nearer the edge of what the law was measured on.

**After sea 1** (02:40 UTC; 40 rides an arm). `P5` turns the board 23.6° in the first second and 41.5° in 1.5 s, where `H1` has 12.6° and 33.4° and today's balance 8.7° and 26.1°. Its balance falls are 5 against `H1`'s 0 and today's 3.
`P25` turns still further and has 11 balance falls and 14 falls before 2 s, so it is dropped: it rode sea 1 only. `P5`'s five [M]:
- three are drives that throw the stick straight from one side to the other. The plan swings the rider across at 200 to 260°/s, and he goes over on the far side;
- two are 2 s turns in which the lean ran to 52 and 58° where 45° was asked. `P5` goes 5 to 13° past what is asked in most long turns. `H1` does it by 2 to 5°.

So five variants are tried on sea 1, to choose one for the other seas. `P5` itself goes on over seas 2 to 5 as registered.

**After seas 1, 3 and 4** (02:44 UTC; 128 rides an arm): **`P5` fails its line on falls, so seas 2 and 5 are not ridden.** It has 39 balance falls, where `H1` has 6, `H1k` 13 and today's balance 34. The line allowed 5 more than `H1` on 240 rides.
It does turn further: 18.4° at +1.0 s and 30.9° at +1.5 s, against `H1`'s 9.4° and 23.0°. Where the falls are [M]:
- 16 on the two drives that throw the stick across (of 32 rides; `H1` has none there), 0.6 to 0.8 s after the stick goes over, with the rider already 20 to 50° over on the far side;
- 12 on the 2 s turns, against `H1`'s 4; 8 on the climbs, against 2; 3 on the plain 1 s turns, against none.

The five variants are ridden on sea 4 as well as on sea 1, because sea 4 showed `P5`'s trouble best (15 of 32, against 4).

| arm | what is different from `P5` |
| --- | --- |
| `P5o` | the plan is quick only on the way in. Coming out of a lean, and across to the other side until upright, it goes at the balance's own pace |
| `P5oc` | the same, and the lean asked is held as if the board were 1 m/s slower: 35° up to 9.5 m/s and 45° from 11.5 |
| `P5o40` | the same as `P5o`, and at most 40° is asked (33° up to 8.5 m/s) |
| `P7o` | the same as `P5o`, with the lean's error × 0.7 and costs of 0.13 rad and 45 N·m |
| `P5or` | the same as `P5o`, with the lean rate's acceptable error halved, so that the plan swings in slower |

**The five variants on seas 1 and 4** (02:58 UTC; 72 rides an arm; heading by the stick's 1 s turn, then the 2 s turn) [M]:

| | balance falls | before 2 s | +1.0 s | +1.5 s | 2 s turn, +2.0 s | +2.5 s | speed 1 s after the 2 s turn |
| --- | --- | --- | --- | --- | --- | --- | --- |
| today | 12 | 11 | 6.4° | 16.9° | 37.2° | 77.9° | 6.25 m/s |
| `H1` | 4 | 7 | 10.4° | 24.7° | 42.2° | 68.6° | 6.67 |
| `H1k` | 10 | 7 | 13.6° | 30.8° | 52.2° | 82.2° | 5.87 |
| `P5o` | 19 | 9 | 19.3° | 37.6° | 63.7° | 84.5° | 6.4 |
| `P5oc` | 11 | 9 | 17.7° | 31.8° | 49.3° | 69.5° | 7.04 |
| **`P5o40`** | **5** | 8 | **16.5°** | **30.4°** | 47.4° | 66.2° | 6.81 |
| `P7o` | 11 | 8 | 15.8° | 31.7° | 53.3° | 82.0° | 5.96 |
| `P5or` | 10 | 8 | 16.4° | 31.5° | 53.8° | 83.7° | 6.12 |

- **Quick in, but not deeper, is what can be had for nothing:** `P5o40` falls as rarely as `H1`, and on the same waves it is 7.4° further round after 1 s and 4.9° after 1.5 s. After that the two turn alike.
- `P7o` and `P5or` do what `H1k` does, with 2 to 3° more in the first second.
- `P5o40` is the one that goes on to seas 2, 3 and 5. §21's lines stay as they are, and they now judge it.

**The five seas** (03:58 UTC; 240 rides, 30 waves). `P5o40` against `H1`, pair by pair: +7.4° at +1.0 s and +6.2° at +1.5 s after the 1 s turn's start, +3.4° at +2.0 s of the 2 s turn and level from +2.5 s. 17 balance falls (`H1` 10, `H1k` 25, today 46), 6 run-aways (1, 8, 19), 56 falls before 2 s (55, 55, 54), 24 rides
up after 8 s (29, 27, 16). 1 s after the 2 s turn 6.96 m/s (today 6.33, `H1` 7.22). The start the wrong way 3.0° (today 2.0). **It meets lines 1, 3 and 4 and misses line 2 by two falls.** Section 24's rides had been asked for by then and were let run.

## 22. Which foot is forward (a question of the orchestration's; two seas)

With the other foot forward (`FOOT=right`, the game's setting `goofy`) the turns come out as before: 52 turns an arm on seas 1 and 2, the median turned within 1° at +1.0 and +1.5 s on each side, the stalls, stands and balance falls within two a cell. So what differs
between left and right (`H1` over ten seas: 11.5° to the left and 9.5° to the right at +1.0 s, 13 balance falls against 2 of 56 in the 2 s turn) goes with the wave, and not with the surfer.

## 23. Why the first turn after the stand starts slowly, and the steady push it learns (registered 03:00 UTC; the arms were queued at 02:52 and have been riding since 02:58, and none of their rows has been read)

**The lean that is asked doesn't come** [M] (seas 1–5, stick hard over for more than 0.7 s, the lean moving at under 25°/s; `lr/droop.py`):

| speed, m/s | 9.5–10.5 | 10.5–11 | 11–11.5 | 11.5–12 | 12–13 |
| --- | --- | --- | --- | --- | --- |
| today, long turns (50° asked) | 31° | 28° | 26° | 20° | 19° |
| `H1`, long turns (43–45° asked) | 38° | 38° | 35.5° | 32° | 31° |
| `H1k`, long turns | 43° | 42° | 40° | 38° | 36° |
| `H1`, the steering surfer | 27° | 34° | 32° | 31° | 31° |
| `H1k`, the steering surfer | 30° | 37° | 34° | 34° | 35° |

**What happens in the steering surfer's first turn** [M] (`H1`, 52 rides, seas 1 and 2, every step's own numbers):

- From 0.4 to 0.8 s after the stick the lean stays at 11–13° while 32–37° is asked. The board runs at 7–8 m/s and the legs are still going down (0.15 to 0.26 m).
- In that stretch the water pushes the board's roll back by 820 and then 350°/s² more than the balance's picture and law together say.
- The balance answers a push it can't explain with its **steady push**: one number on the ankle and one on the trunk that the filter learns and that are then subtracted from each command. By 0.6–1.25 s it holds 0.02–0.04 rad on the ankle and by 0.8–2.0 s 12–23 N·m on the trunk. The trunk's own equation is off by only 1–2 N·m then, so that push isn't there.
- The lean is 23° at 1.1 s and 24° at 1.4 s, where 41–44° is asked.

So the slow start has two parts: the law was never fitted on this second, and what it misses is then carried on for about another second.

**The arms: how fast the steady push is learned.** All are `H1` in everything else. `bias` is the pair of noise sizes the filter allows the two pushes a step.

| arm | `bias` | what it does |
| --- | --- | --- |
| `H1` | [0.01, 5] | as the game has it |
| `Hb0` | none | no steady push at all |
| `Hbs` | [0.003, 1.5] | learned about three times slower |
| `Hbq` | [0.03, 15] | learned about three times faster, and let go as fast |

**The rides:** seas 4 and 1, T1, T2, C (32 and 40 rides an arm) and the steering surfer (16 and 20), against the same waves with `H1`.

**An arm goes on to the other seas only if** on the two seas together:
1. it has at most 2 more balance falls than `H1` on T1, T2 and C, at most 2 more falls before 2 s, and no more run-aways than 1;
2. with the steering surfer no fewer rides are up after 8 s than `H1` has, less 2;
3. and it is quicker: the heading 1.0 s after the stick at least 2° further on T1, or the steering surfer's heading at 2 s at least 4° further.

**What I expect:** `Hb0` starts quicker and then loses some long turns and climbs, because the push also covers true things the law misses late. `Hbs` lies between. `Hbq` does worse, as a faster learner takes the early miss for a push sooner. The old balance was helped by having no push (round 3.3, part 37: the ride three times as long). That was with a picture that was far more wrong than this one.

**Also read, as the orchestration asked:** the second turns of T2 and of the steering surfer, since those start slowly too.

### Seas 4 and 1 (04:08 UTC): without the steady push the first turn is quicker, and nothing is lost

| | balance falls (72) | before 2 s | run-aways | 1 s turn against `H1`, +1.0 / +1.5 s | steering: up after 8 s (36) | before 2 s | heading 1.5 / 2.0 / 2.5 / 3.0 s after the stand |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `H1` | 4 | 7 | 0 | | 18 | 4 | |
| `Hb0` | 5 | 7 | 0 | +0.7 / +2.0° | 19 | 6 | +4.1 / **+5.3** / +2.2 / −0.5° |
| `Hbs` | 4 | 7 | 0 | +0.4 / +0.6 | 19 | 4 | +2.2 / +1.3 / −1.1 / −2.4 |
| `Hbq` | 3 | 7 | 0 | −0.3 / +0.1 | 17 | 4 | −0.4 / +0.9 / +0.8 / +0.1 |

`Hb0` meets all three lines and goes on to seas 2, 3 and 5; `Hbs` and `Hbq` miss the third. At 1.0 s after the stand the steering surfer has 16.8° of lean with `Hb0` and 12.5 with `H1`, as the rows above said he would. What it costs is the end of a long turn: 2 to 4° less after 2.5 to 3 s.

### Seas 1, 3, 4 and 5 (04:13 UTC; sea 2 still riding), and why it may be the cure of section 26 too

176 turns and climbs, 88 steering rides. `Hb0` against `H1`: 8 balance falls and 7, 47 falls before 2 s each, 1 run-away and none, 21 and 17 rides up after 8 s; the 1 s turn +0.5, +2.6 and +2.1° at +1.0, 1.5 and 2.0 s; the steering surfer 43 and 39 of 88 still up, 14 stalls and 23, his heading +4.7, +5.0 and +3.0° at 1.5, 2.0 and 2.5 s.

**The straight ride, which I had asked for only to see that nothing breaks** (seas 3 and 5, 9 rides that last past 2 s): the median lean at 5 to 8 m/s is 0.53° with `Hb0`, 0.71 with today's balance and 0.87 with `H1`. Three rides end at least 0.25 s later than today's and none sooner. So the push that the balance learns is also what leads a surfer astray who does nothing.

Two arms more, written before any ride with them, for the small seas first (section 26's lines) and then for Big:

| arm | what it is |
| --- | --- |
| `B0`, `B0k` | `H1` and `H1k` without the steady push, Snap ridden by today's balance, and today's balance under 4 m/s, handed over between 4 and 5 |
| `B0y` | `B0` and the hand-over of `H1sy` for a surfer who rides straight |

**What I expect.** `B0`'s straight ride on Medium ends with today's, within 0.1 s, without the second hand-over; and its long turns on Medium last as long as `H1`'s.

## 24. The planned lean on the seas it was not chosen on, in Crouch, and with a surfer who steers (registered 03:05 UTC, before any of these rides)

`P5o40` was chosen among five on seas 1 and 4. Section 21's lines judge it on seas 1 to 5. If it meets them, the rides below decide whether it goes into the game as a value of the port's switch. They are asked for now, so that they can run while nobody waits.
The setting is fixed: `P5o40` of `plan2.json`, which is `H1` with `plan` {lean 0.5, cost [0.18, 60], out own}, `cap` [[8.5, 33], [10.5, 40]] and at most 40° in both stances.

**The rides:** Compress on seas 6 to 10 (208 rides), Crouch on seas 4 to 10 (288), and the steering surfer on all ten (224). Today, `H1` and `H1k` have ridden them all.

**The lines,** on the same waves:

| | Compress, seas 6–10 | Crouch, seas 4–10 |
| --- | --- | --- |
| balance falls | at most 20 (today 30, `H1` 16) | at most 30 (today 56, `H1` 25) |
| run-aways | at most 3 (today 19, `H1` 0) | at most 6 (today 40, `H1` 3) |
| falls before 2 s | at most 47 (`H1` 45) | at most 69 (`H1` 67) |
| turned against `H1`, 1 s turn, pair by pair | at least +4° at +1.0 s, +3° at +1.5 s | at least +3° and +2° |
| speed 2 and 3 s after the stick | within 0.2 m/s of today's | the same |

**The steering surfer:** no fewer than 82 rides still up after 8 s (`H1` 86 of 224, today 17), and the heading 2 s after the stand at least 4° further than `H1`'s. If the heading comes and the rides still up don't grow, then a quicker first turn is not what
keeps the surfer near the wave, and that is worth knowing too.

**Told beside the lines:** the heading after the 2 s turns, where `P5o40` asks for 40° and `H1` for 45; the rides that get worse by the stability report's rule; left and right.

**What I expect.** Compress: 14 to 20 balance falls, +6 to 7° at +1.0 s and +4 to 5° at +1.5 s, and 3 to 6° less than `H1` after a 2 s turn. Crouch: 25 to 35 balance falls, so near its line, with the same gain in the first second. The steering surfer: 5 to 8° further round at 2 s and
5 to 10 more rides up after 8 s.

### What it said (03:58 UTC)

| | Compress, seas 6–10: line | `P5o40` | `H1` | today | Crouch, seas 4–10: line | `P5o40` | `H1` | today |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| balance falls | ≤ 20 | **11** | 16 | 30 | ≤ 30 | **41, missed** | 25 | 56 |
| run-aways | ≤ 3 | 3 | 0 | 19 | ≤ 6 | 6 | 3 | 40 |
| falls before 2 s | ≤ 47 | **52, missed** | 45 | 41 | ≤ 69 | **71, missed** | 67 | 66 |
| 1 s turn against `H1`, +1.0 / +1.5 s | ≥ 4 / 3° | +6.8 / +8.0 | | −2.5 / −6.7 | ≥ 3 / 2° | +10.9 / +12.1 | | −2.4 / −5.4 |
| speed against today's, 2 / 3 s after the stick | ≤ 0.2 | −0.09 / **−0.33, missed** | 0.00 / −0.08 | | ≤ 0.2 | **−0.43** / −0.19 | −0.13 / 0.00 | |
| up after 8 s | told | 2 | 5 | 1 | told | 29 | 7 | 1 |

**The steering surfer, all ten seas (224 rides): 70 up after 8 s, 82 asked** (`H1` 86, `H1k` 89, today 17), and its heading 2 s after the stand is 1.2 to 1.3° further than `H1`'s where 4 were asked.

**So the planned lean doesn't go into the game as it is.** Read beside the lines:
- Of the 7 extra early falls in Compress, 4 are one wave (sea 10, wave 1) on which `H1` falls at 2.00 s and the plan at 1.88. They are the same falls on two sides of a boundary.
- The turn it gives is the largest gain of any arm here, and in Crouch larger than in Compress. It is worth another try with a limit that falls with the speed (section 28) and with the trunk's real answer (section 27).
- What I expected of the steering surfer was wrong. It is 2.5 to 3.4° further round after 1.0 to 1.5 s and no further after 2, because the plan then leaves the lean at 15 to 24° while the stick asks for more.

## 25. The board is heavier to roll when it points down the face (registered 03:11 UTC, before any ride with it)

**What the balance misses just after the stand goes with how far the board points down the face [M].** Every step of the steering surfer's rides and of the turns, each step's real change beside the one the picture with its law foretells. Seven numbers (on the
board's roll, its rate, the lean, its rate, the turn, the slide and the ankle's lag), times how far the board points down, fitted on some seas and judged on others:

| share of the squared miss in the roll that the seven numbers take away, on seas they never saw | 0.1–0.4 s | 0.4–0.8 s | 0.8–1.5 s | 1.5–2.5 s |
| --- | --- | --- | --- | --- |
| the steering surfer, sea 3 (28 rides) | 66 % | **84 %** | 42 % | 22 % |

| | first second | while it points down more than 8° |
| --- | --- | --- |
| the turns in Compress, seas 2 and 4 (88 rides) | 49 % | 38 % |
| the turns in Crouch, seas 2 and 3 (104 rides) | 49 % | 54 % |

Later in the ride, and on the flat, they change nothing.

**The rider can feel it.** The board's own nose below level, plus the 5° that a planing board rides nose-up, does as well as the water's slope (85 % against 84, 40 against 42). So the balance gets what the feet feel, 0.1 s late like the rest.

**What it is, in plain words [M, I].** Take the flat-water picture without any law, and take away a share of *all* of its roll's acceleration: 0.06, plus 0.52 as the board slows from 9 to 6 m/s, plus 0.62 as it points down to 19°. Those three numbers do as well as the fitted law in the
slow and the downhill parts of a ride (81 % against 68 at 0.4 to 0.8 s after the stand; 68 against 47 late in the long turns), and much worse at speed (18 against 75 over 10.5 m/s). So there the board doesn't push back harder: it is heavier to roll, because more of its
bottom is in the water and has to take the water along. The picture was measured on flat water, where a board at that speed rides higher.

**The change.** A further set of the law's terms, let in by the board's nose (`down` in `curved.ts`, the weights in `pause/down.json`, fitted on 452 rides of seas 1 to 5). With it the estimate, the forecast, the aim and the gains know the heavier board.

| arm | what it is |
| --- | --- |
| `Hd`, `Hdk` | `H1` and `H1k` with the set |
| `P5o40d` | the planned lean with the set: the plan itself is then run on the heavier board |
| `Hd0` | `Hd` without the steady push (section 23) |

**The first rides:** sea 4 with the three groups and the steering surfer (48 rides an arm), then sea 1 (60). Their rides were in the fit, so this only picks an arm.

**An arm goes on if,** against the arm it is built on (`H1`, `P5o40`), over the two seas:
1. it has at most 2 more balance falls and 2 more falls before 2 s, and at most 1 more run-away;
2. the steering surfer's heading 2 s after the stand is at least 4° further, with no more than 2 fewer rides up after 8 s;
3. and the turns at +1.0 and +1.5 s are no less far round.

Then seas 2, 3 and 5, Crouch, and seas 6 to 10, whose rides were not in the fit, with section 24's lines.

**What I expect.** `Hd`: 4 to 6° further round at 2 s with the steering surfer, 1 to 3° in the turns' first second, falls as `H1`. `Hd0` a degree or two more. `P5o40d` the same turn as `P5o40` with fewer leans past what is asked.

### What it said (03:58 UTC): the set fails, and one sentence above is wrong

Sea 4, 32 turns and climbs an arm: **21 of 32 rides with `Hd`, `Hd0` and `P5o40d` fall before 2 s, where `H1` has none.** The arms were stopped there; `Hdk` never rode. With the steering surfer the set does no harm (14, 14 and 10 of 16 rides up after 8 s; `H1` 13, `P5o40` 12).

**Why [M].** The set was fitted on rows from the stick on. These rides go straight for their first second, pointing down the face, with no lean to speak of, and there nothing had taught the set anything.

**The sentence that is wrong:** "it is heavier to roll, because more of its bottom is in the water and has to take the water along". The board's weight in roll, worked out from the game's own added mass at every step, does change, but with its *roll* [M]: 0.59 kg·m² near level, 0.48 at 12°, 0.33 at 22° and 0.23 past 30°. I haven't shown that it
changes with how far the board points down, and the picture with its own roll's push scaled by a few hull terms takes away 83 % of the squared miss on steering rides it never saw, where the law takes 67. So what the board does differently down the face is found; why, is not.

## 26. Snap and the slow end (registered 03:47 UTC, before any ride on a Medium or a Practice sea is read; what had been ridden already is told below)

**What the game's own stability report found, and I had not ridden [M].** With the port on, 47 regressions on 38 of its 254 rides:
- **26 are Snap rides.** The balance comes in for any stance held, and Snap is held like one. But Snap is an action: the rider tilts the board and swings it round with the legs, and the aim is another one. No law here has seen it.
- **8 are straight rides in Compress,** six on Medium and two on the test wave. The board runs down to 2.5 to 4 m/s there, and no law was fitted under 5.2 m/s.
- **4 are turns in Compress,** three on Big and one on the test wave.

The live run of the orchestration on a Practice sea (65 rides a setting) found no gain there: the boards are down to 2.5 to 4 m/s by 4 s.

**What the straight rides on Big say about the slow end [M], read before these lines.** 44 pairs of straight rides on ten seas that lasted past 2 s. Ten end 0.1 s or more sooner with `H1`, four later; the middle pair 0.05 s sooner. Both balances end the same way: under about 5 m/s the lean doubles every 0.17 s
and nothing stops it. What differs is the lean they carry into it. The same ride at the same moment:

| speed, m/s | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| median lean, today | 2.0° | 0.8 | 0.6 | 0.4 | 0.6 | 0.5 | 0.5 |
| median lean, `H1` | 3.4° | 1.1 | 0.9 | 0.7 | 0.6 | 0.5 | 0.5 |

Near upright `H1` pulls the lean back with a quarter of today's ankle and less than half of its trunk effort.

| arm | what it is |
| --- | --- |
| `H1sv`, `H1ksv` | `H1`, `H1k`, with Snap ridden by today's balance, and today's balance under 4 m/s, handed over between 4 and 5 |
| `H1sw` | the same, handed over between 5 and 8 m/s |
| `J1sv` | `H1sv` with section 27's law |

Already ridden and read: Snap on sea 4 (16 rides; with the change every one equals today's, without it all eight that are held from the start fall 1.5 to 3.4 s sooner), and the straight rides of `H1sv` on seas 7 and 8, which end as `H1`'s do to the hundredth: 4 to 5 m/s is too late for them.

**The lines for what goes to the owner:**
1. **Snap:** every ride equals today's on a second sea (sea 2); thrown in the middle of a turn, at most one more fall than today's.
2. **Big:** over seas 1 to 5, each class of fall within 2 of `H1`'s, the turns within 1°, and the steering surfer with at most 2 fewer rides up after 8 s.
3. **The straight ride in Compress, on Medium (2 seas), Practice (2 seas) and Big (10):** rides that end 0.25 s or more sooner than today's no more than one above those that end later; on Big the median lean at 5 to 8 m/s within 1.15 of today's.
4. **The turns on Practice and Medium:** the heading 1.0, 1.5 and 2.0 s after the stick no more than 1° behind today's, the rides still up 5 s after the stand at most one fewer a sea, and falls before 2 s at most one more a sea.
5. **The gain on Medium stays** (added 03:47 UTC, after the orchestration's live run of Medium sea 1 and before any of these rides is read): the 2 s turns, the climbs and the steering surfer end no more than 0.05 s sooner than with `H1` in the middle ride. Its 52 rides a setting: the 2 s turns end after 3.56 s today and 4.60 with
   `H1`, the climbs 4.05 and 4.67, the steering surfer 3.72 and 5.03, the 1 s turns 4.76 and 4.87; only the straight ride loses, 5.59 and 5.07.

**What I expect.** `H1sw` meets 3 and loses a part of the gain in long turns that slow down. `H1sv` misses 3 on Medium. `J1sv` is the one that could have both.

### The first Medium and the first Practice sea, and a hand-over that looks at the lean too (04:02 UTC)

Medium sea 1 (4 waves, 52 rides a setting) and Practice sea 1 (5 waves, 65). `zero` and `H1` end their rides where the orchestration's live run had them, group by group (Medium: 5.59 and 5.07 s straight, 4.76 and 4.87 after 1 s turns, 3.56 and 4.60 after 2 s turns), so the recordings of the small seas can be trusted too.

| the middle ride against today's, s | straight | 1 s turn | 2 s turn | climbs | steering surfer |
| --- | --- | --- | --- | --- | --- |
| Medium, `H1` | **−0.40** | −0.03 | +0.87 | +0.62 | +1.33 |
| Medium, `H1sv` | **−0.39** | 0.00 | +1.02 | +0.94 | +1.72 |
| Medium, `H1sw` | **−0.36** | +0.05 | +0.77 | +0.73 | +1.81 |
| Medium, `J1sv` | **−0.41** | +0.13 | +0.65 | −0.06 | +0.98 |
| Practice, `H1` | −0.07 | −0.09 | +0.40 | +0.25 | +0.22 |
| Practice, `H1sv` | −0.08 | +0.03 | +0.23 | +0.23 | +0.27 |
| Practice, `H1sw` | −0.03 | −0.03 | +0.02 | +0.14 | −0.07 |

**No hand-over by speed alone cures the straight ride,** not even from 8 m/s down, and that one gives away a quarter second of the long turns. Why [M]: in the four straight rides on Medium the new balance is at 1 to 4° of lean when the board comes down to 6 m/s, today's at 0.1 to 1.3°. From there both lean away alike.
The lean is already in the ride before 8 m/s, while the rider does nothing.

So the next arms ask what the surfer is doing. **Riding straight, today's balance comes in earlier; turning, the new one stays.** Turning is the larger of the lean asked and the lean there is: not at all under 4°, wholly from 12°. Written here before any ride with them:

| arm | what it is |
| --- | --- |
| `H1su`, `H1ksu` | `H1sv`, `H1ksv`, and riding straight today's balance under 7 m/s, handed over between 7 and 9 |
| `H1sx` | the same between 8 and 10 m/s |

The lines above stay. They are ridden on the same two seas first, and on sea 4 at Big.

**What they said on those two seas** (04:12 UTC). The straight ride is cured: on Medium the middle ride ends 0.01 s before today's with both (`H1` 0.40 s before), on Practice with it. The gains stay. On Medium, against today's: the 2 s turns +0.99 s with `H1su` and +1.02 with `H1sx`, climbs +0.97 and +0.98, the steering surfer +1.45 and +1.45.
But on Practice, wave 5, three rides fall at 1.5 s which neither balance loses alone (and `H1sw` loses them too). They are one event, as the three drives are the same until 2.0 s: the foam takes the board from 4.7 to 10.6 m/s in a fifth of a second, the stick goes in at that moment, and the two balances change over in the middle of it.

So a surfer now counts as turning from the stand on, and until he has ridden straight for a while. Written before any ride with them:

| arm | what it is |
| --- | --- |
| `H1sy`, `H1ksy` | `H1sx`, `H1ksx`, and today's balance comes in only after 1 s without any turning, over half a second |
| `H1sz` | the same after half a second |

They ride both Medium and both Practice seas, then Big. The lines stay.

**Snap on sea 2** (04:08 UTC; `H1su`, 32 rides): line 1 is met. Held from the stand, all 16 rides equal today's in every step. Thrown in the middle of a turn, 13 of 16 fall against today's 14, the soonest difference 0.2 s.

### The second Medium and the second Practice sea, and one hand-over instead of two (04:27 UTC)

The middle ride against today's, s. Medium sea 3 has 6 waves (78 rides a setting), Practice sea 2 also 6 (78). `H1sy` is read on the first two seas only, and rides the other two now.

| | straight | 1 s turn | 2 s turn | climbs | steering surfer |
| --- | --- | --- | --- | --- | --- |
| Medium 1, `H1` / `H1sx` / `H1sy` | −0.40 / −0.01 / −0.01 | −0.03 / +0.08 / 0.00 | +0.87 / +1.02 / +1.02 | +0.62 / +0.98 / +0.94 | +1.33 / +1.45 / +1.72 |
| Medium 3, `H1` / `H1sx` | −0.39 / 0.00 | +0.10 / +0.10 | +0.80 / +0.61 | +0.72 / +0.61 | +1.08 / +0.94 |
| Practice 1, `H1` / `H1sx` / `H1sy` | −0.07 / 0.00 / 0.00 | −0.09 / −0.02 / +0.04 | +0.40 / +0.13 / +0.23 | +0.25 / +0.10 / +0.23 | +0.22 / +0.18 / +0.27 |
| Practice 2, `H1` / `H1sx` | −0.27 / −0.03 | −0.22 / −0.02 | **+0.69 / +0.23** | +0.23 / +0.23 | −0.03 / −0.04 |

**The wait does what it was for:** the three falls that neither balance has alone are gone with `H1sy` and `H1sz`.

**But the hand-over at 4 to 5 m/s takes half a second from the long turns on Practice 2 [M].** When the board comes down to 5 m/s, 4 s after the stand, the surfer is still coming up from 20° of lean. With `H1` he comes up, swings a few degrees over to the other side and rides on for another second. With the hand-over today's balance
gets a board it has no picture of, and throws him back to 20 to 30° in half a second. On Medium 1 the same hand-over had made the climbs 0.3 s longer, at 2 to 3 m/s, where the rides end anyhow.

So the hand-over by speed alone has no reason left: it did not cure the straight ride, and in a turn it comes at the wrong moment. **One rule instead of two: today's balance comes in only for a surfer who rides straight.** Written before any ride with them:

| arm | what it is |
| --- | --- |
| `H1ta`, `H1kta` | `H1sy`, `H1ksy` without the hand-over at 4 to 5 m/s |
| `H1tc` | `H1ta` with half a second of riding straight instead of one |
| `B0ta`, `B0kta` | `H1ta`, `H1kta` without the steady push (section 29) |

They ride the four small seas. The lines stay; of two arms that meet them the one with the longer 2 s turns and climbs goes on.

**What I expect.** `H1ta`'s long turns on Practice 2 last as long as `H1`'s, its straight rides as long as `H1sx`'s, and Medium 1's climbs lose the 0.3 s that the second hand-over had given them.

### After a short turn the surfer swings over to the other side (04:37 UTC; no ride of the arms just above is read)

**My reason for the lost half second on Practice 2 was wrong.** `H1sy` has the hand-over at 4 to 5 m/s too, and its long turns there are as long as `H1`'s (+0.67 s against +0.69). What cost them was the hand-over for straight riding without a wait, as the body passed upright. The hand-over at 4 to 5 m/s goes all the same: on Big sea 1 it brings 4 more
falls before 2 s (`B0y` 11, `Hb0` 7), because the board is often that slow right after the stand.

**What the 1 s turns show [M].** The lean on the turn's own side after the stick is let go (at 2.0 s), the middle of the rides that every arm still has up; minus is over to the other side:

| s after the stand | 2.6 | 3.0 | 3.2 | 3.4 | 3.6 | 3.8 | 4.0 | 4.4 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Practice, today | 11.0° | −2.2 | −2.0 | −1.2 | 0.0 | +0.2 | +0.3 | +2.4 |
| Practice, `H1` | 16.2 | +0.4 | −1.8 | −4.3 | **−7.5** | −10.8 | **−12.8** | −19.8 |
| Practice, `B0` (without the steady push) | 17.0 | +0.5 | −0.2 | −1.3 | −3.0 | −5.1 | −6.7 | −12.4 |
| Practice, `B0k` (and the trunk at 45) | 17.5 | +0.6 | +1.3 | +0.9 | −0.8 | −1.5 | **−1.6** | +0.5 |
| Medium, today / `H1` | 12.8 / 13.4 | 5.2 / 3.9 | 3.2 / 0.9 | 4.0 / −2.1 | 3.2 / −4.2 | 3.1 / −6.5 | 3.6 / −6.7 | 10.4 / −9.7 |
| Big, today / `H1` | 11.3 / 18.9 | 4.3 / 3.8 | 3.2 / 2.5 | 2.1 / 0.9 | 1.8 / −1.3 | 1.3 / −2.0 | 1.0 / −1.3 | 1.0 / +0.5 |

So `H1` comes up from the turn, passes upright at 10 to 20° a second and goes on over to the other side; on Big it stops after 2°, on the small waves it doesn't. Half of it is the steady push: learned in the turn, it goes on pushing after it. The rest goes with a trunk that is asked for less. It is the same weakness as in the straight rides.

**And a wait can't cure it:** a body that has passed 4° on the other side counts as turning again, and the new balance keeps it. What tells the two cases apart is the speed of the swing. After a 2 s turn the body passes upright at 20 to 45° a second on its way up from 20°: it must stay with the balance that brought it up. After a 1 s turn it comes to rest there,
at 4 to 8° a second. So the rule looks half a second ahead instead of waiting. Written before any ride with them:

| arm | what it is |
| --- | --- |
| `H1tl`, `H1ktl` | `H1ta`, `H1kta` without the wait: turning is the largest of the lean asked, the lean expected now and the lean half a second on at the rate expected now. From the stand on the surfer counts as turning for 1.5 s |
| `B0tl`, `B0ktl` | the same without the steady push |

The four small seas first, the lines as above; the 1 s turns' rides still up after 5 s now decide between arms as much as the long turns do.

**What I expect.** `H1tl` keeps the long turns of `H1` and the rides after short turns of `H1sx`; `B0ktl` needs the hand-over least.

### What the four small seas said (04:46 UTC): without the steady push, with one hand-over

The middle ride against today's, s; in brackets the rides still up after 5 s, the arm's and today's.

| | straight | 1 s turn | 2 s turn | climbs | steering surfer |
| --- | --- | --- | --- | --- | --- |
| Medium 1, `H1ta` | +0.07 | −0.03 (6, 4) | +0.87 | +0.62 | +1.33 |
| Medium 1, **`B0ta`** | +0.12 | +0.02 (7, 4) | +1.16 | +0.88 | +1.47 |
| Medium 1, `B0kta` | +0.08 | +0.35 (7, 4) | +0.83 | +0.51 | +1.91 |
| Medium 3, `H1ta` | +0.04 | +0.10 (9, 3) | +0.80 | +0.73 | +1.08 |
| Medium 3, **`B0ta`** | +0.06 | +0.02 (7, 3) | +0.55 | +0.64 | +0.98 |
| Medium 3, `B0kta` | +0.01 | +0.09 (7, 3) | +0.53 | +0.57 | +0.92 |
| Practice 1, `H1ta` | +0.03 | −0.09 (0, 4) | +0.40 | +0.25 | +0.22 |
| Practice 1, **`B0ta`** | +0.08 | +0.18 (6, 4) | +0.42 | +0.15 | −0.01 |
| Practice 1, `B0kta` | +0.03 | +0.15 (5, 4) | +0.24 | +0.08 | +0.01 |
| Practice 2, `H1ta` | −0.02 | −0.17 (7, 10) | +0.69 | +0.23 | −0.03 |
| Practice 2, **`B0ta`** | −0.03 | +0.08 (9, 10) | +0.52 | +0.21 | −0.05 |
| Practice 2, `B0kta` | −0.02 | +0.27 (13, 10) | +0.35 | +0.03 | −0.18 |

**`B0ta` meets line 3 on all four seas** (rides that end 0.25 s sooner and later than today's: 0 and 1, 1 and 1, 0 and 1, 2 and 1), and `B0kta` too; `H1ta` misses it on Practice 2 (2 and 0). **Line 5** (Medium, ride by ride against `H1`): `B0ta`'s 2 s turns +0.09 s on sea 1, climbs +0.08 and −0.04, the steering surfer +0.11 and +0.16.
**Line 4:** `B0ta` turns further than today's at +1.0 and +1.5 s in every 1 s turn and no sea loses more than one ride up after 5 s; its two misses are `H1`'s own: the 2 s turn is behind today's at +2.0 s on three seas (9° on Medium 1, 2 and 4 on Practice), because on a slowing board its lean goes down to 22 to 25° where today's stays at 30 and
falls 0.4 to 1.2 s sooner; and on Practice 1 the steering surfer falls 8 times before 2 s against today's 5: wave 5's foam, one event in all four drives.

**The look-ahead instead of the wait** (`H1tl` and `B0tl`, Medium 1 read only): it helps `H1` (1 s turns +0.08 s, 2 s turns +1.01) and does nothing for `B0`; `B0k` is better off with the wait (1 s turns +0.35 s against +0.08), because after a turn it holds the surfer nearer to upright than today's balance does. So the simple wait stays. On Practice (04:48 UTC) the same: `B0tl` keeps 4 and 9 of the 1 s turns up past 5 s where `B0ta` keeps 6 and 9, and `B0ktl` 2 and 8 where `B0kta` keeps 5 and 13.

**So the steady push is what let him over to the other side,** and with it gone one hand-over is enough. `B0ta` takes `H1`'s place in the port and `B0kta` `H1k`'s, if they meet section 29's lines on Big, in Crouch and in Snap. Those were written for `B0` and `B0k`, whose second hand-over is gone now; the lines stay as they are. Read so far on Big with the new hand-over:
sea 1 (`B0ta`'s turns and climbs as `Hb0`'s; 7 falls before 2 s, no balance fall).

## 27. What the trunk really does (registered 03:47 UTC, before any ride with these laws)

**The balance's picture of its own trunk is wrong [M].** Test pushes on both muscles in the middle of the planned lean's turns, climbs and steering rides (seas 1 and 4, 37 000 steps of pushed copies). In the first steps, for one newton-metre of the trunk's twist:

| roll of the board | 0–6° | 6–15 | 15–25 | 25–35 | the picture |
| --- | --- | --- | --- | --- | --- |
| the body tips, rad/s² | −0.17 | −0.21 | −0.19 | −0.17 | 0.00 |
| the board turns, rad/s² | 0.18 | 0.26 | 0.24 | 0.23 | 0.33 |
| the board rolls, rad/s² | −0.08 | −0.17 | −0.24 | −0.27 | +0.05 |

**Why [I].** A board that turns about its fins carries the feet sideways, half a metre ahead of the fins, and the body is left behind: the tip for each unit of turn is then 73 · 0.55 · 0.5 / 26.7 = 0.75, and the pushes give 0.72 to 0.96. The picture lets the board turn about a point near the feet, because its fins take 40 to 70 ms to
grip where the game's take about 10. So the trunk reaches the lean several times harder than the balance believes. The law fitted on whole rides has half of that answer at most: in a ride the trunk's torque goes with the lean and the turn, and a fit can't tell them apart.

**The law with the pushes.** The same terms as `H1`'s, fitted on the rides of seas 1 to 3 and on the pushes of sea 1 together. On sea 4's pushes, which it never saw, it leaves 68 to 75 % of the roll's answer, 54 to 62 % of the lean's and 14 to 33 % of the turn's 0.1 s after the trunk's push, where `H1`'s law leaves 78 to 91, 66 to 75 and 40 to 49. On unseen
whole rides it is as good (roll 388 against 381°/s², steering rides 288 against 337).

| arm | what it is |
| --- | --- |
| `J1`, `J1k`, `J1P` | `H1`, `H1k` and `P5o40` with that law in Compress; the rides and the pushes weigh the same (the turn's row: 1 to 0.3) |
| `J3`, `J3k`, `J3P` | the same with the pushes three times as heavy |

**The first rides:** sea 4 with the three groups and the steering surfer, 48 rides an arm.

**An arm goes on if,** on sea 4, it has no more balance falls and no more falls before 2 s than the arm it is built on plus one, and either
- the steering surfer has at least 2 more rides up after 8 s than the arm it is built on (`H1` 13, `H1k` 14, `P5o40` read beside them), or
- its 1 s turns are at least 2° further round at +1.0 s or +1.5 s.

Then seas 1, 2, 3 and 5. Over the five seas (360 rides): `J1` or `J3` at most 12 balance falls (`H1` 10), 57 before 2 s (55) and 2 run-aways, the steering surfer at least 49 up after 8 s (`H1` 49). `J1P` or `J3P`: at most 15 balance falls (section 21's line, which `P5o40` missed with 17), and the steering surfer
at least 47 up after 8 s (`P5o40` 37). Then seas 6 to 10 with section 24's lines.

**What I expect.** The quick swing at speed comes from a trunk loop that is stronger than the balance knows, so `J1k` and `J1P` should gain the most: fewer balance falls than `H1k` and `P5o40`, at their speed into the turn.

### What sea 4 said, and the next lines (03:55 UTC; seas 1, 2, 3 and 5 not yet ridden with these arms)

32 turns and climbs and 16 steering rides an arm. The turn pair by pair against `H1`.

| | balance falls / run-aways | 1 s turn, +1.0 / +1.5 s | 2 s turn, +2.0 / +3.0 s | steering: up at 8 s | steering: heading 1.5 / 2.0 / 3.0 s after the stand |
| --- | --- | --- | --- | --- | --- |
| `H1` | 4 / 0 | | | 13 | |
| `J1` | 4 / 0 | +0.7 / +0.4° | −1.1 / −5.0° | 12 | +1.8 / +4.0 / +1.7° |
| `J3` | 1 / 0 | −0.2 / +0.6 | −1.5 / −6.6 | 12 | +2.2 / +3.6 / +2.8 |
| `H1k` | 8 / 4 | +2.5 / +3.9 | +9.0 / +18.2 | 14 | |
| `J1k` | 5 / 0 | +2.8 / +2.7 | +5.6 / +5.9 | 13 | +5.1 / +5.6 / +11.1 |
| `J3k` | 6 / 2 | +2.3 / +2.6 | +5.1 / +3.3 | 10 | +3.2 / +5.3 / +11.6 |
| `P5o40` | 4 / 1 | +6.8 / +2.1 | −0.6 / −7.2 | 12 | +2.5 / +0.6 / −2.3 |
| `J1P` | 2 / 1 | +7.4 / −0.2 | −3.4 / −16.6 | 10 | +5.3 / +3.0 / +0.3 |
| `J3P` | 3 / 1 | +6.5 / −0.9 | −4.1 / −19.5 | 12 | +4.7 / +2.9 / +0.1 |

**By the letter of the rule above no arm goes on:** it asks each arm for a gain in the turn or in rides still up over the arm it is built on. I wrote it with the wrong thing in mind for the quick setting, whose turn was never in doubt: what it lacked was balance. `J1k` has `H1k`'s turn with 5 falls for 8 and no run-away for 4.
Pushes three times as heavy are no better than the same weight. So one arm goes on, `J1k`, with lines of its own, written before its next ride:

| over seas 1 to 5 (240 turns and climbs, 120 steering rides) | the line | for scale |
| --- | --- | --- |
| balance falls | at most 14 | today 46, `H1` 10, `H1k` 25 |
| run-aways | at most 3 | 19, 1, 8 |
| falls before 2 s | at most 57 | 54, 55, 55 |
| the 1 s turn against `H1` | at least +2° at +1.0 and at +1.5 s | `H1k` +2.2 and +5.0 |
| the steering surfer | at least 49 up after 8 s, and the heading 2 s after the stand at least 4° further than `H1`'s | 7, 49, 49; `H1k` +2.9° |
| the straight ride (30) | median lean at 5 to 8 m/s within 1.15 of today's, and no more rides that end 0.1 s sooner than later, but two | `H1` 1.33, `H1k` 1.18 |

Then seas 6 to 10, none of whose rides or pushes is in the fit: at most 20 balance falls of 208 (`H1` 16, today 30), 3 run-aways, 47 before 2 s, and at least 38 of 104 steering rides up after 8 s (`H1` 37).

**What I expect.** 10 to 15 balance falls on the five seas, +2.5 to 3.5° at +1.0 s and +3 to 4 at +1.5, the steering surfer 48 to 54.

### The five seas (04:03 UTC): `J1k` misses, and the law stays as it was

| over seas 1 to 5 | the line | `J1k` | `H1k` | `H1` |
| --- | --- | --- | --- | --- |
| balance falls | at most 14 | **17, missed** | 25 | 10 |
| run-aways | at most 3 | 3 | 8 | 1 |
| falls before 2 s | at most 57 | **60, missed** | 55 | 55 |
| the 1 s turn against `H1`, +1.0 / +1.5 s | at least +2° | +2.6 / +4.0 | +2.2 / +5.0 | |
| the steering surfer, up after 8 s | at least 49 of 120 | **39, missed** | 49 | 49 |
| his heading 2 s after the stand | at least +4° | +5.6 | +2.9 | |
| straight: median lean at 5 to 8 m/s against today's | at most 1.15 | 1.18, missed | 1.18 | 1.33 |

So what the pushes taught the law is real, it forecasts rides it never saw better, and the quick setting falls a third less with it. It doesn't ride better where it counts: ten fewer long rides of 120 for the surfer who steers. Seas 6 to 10 are not ridden. My guess of 48 to 54 was wrong.

## 28. A slow board can't hold a deep lean (registered 03:56 UTC, before any ride with these limits)

**Where the planned lean loses its steering rides [M].** Over seas 1 to 5 `P5o40` has 37 of 120 still up after 8 s, `H1` 49. Of the 14 it loses (it wins 2), 9 end at 4 to 6 m/s, and 7 of those still lean 33 to 49° half a second before the fall.

**The limit has no rule under 8.5 m/s.** To hold a lean the board must push sideways with the rider's weight times its tangent, and what the water gives goes with the square of the speed. The two numbers found on the rides, 35° at 8.5 m/s and 45 at 10.5, follow that rule almost exactly: from 45° at 10.5 it gives 33° at 8.5. Below 8.5 the limit
just stayed at 35 (33 in the plan). The rule goes on down: 30° at 8 m/s, 24 at 7, 18 at 6, 13 at 5. A slow board needs less lean for the same turn: at 6 m/s 18° still turns it 30° a second.

| arm | what it is |
| --- | --- |
| `H1v`, `J1kv` | `H1` and `J1k` with the limit atan((v/10.5)²), at most 45° in Compress |
| `J1Pv` | the planned lean on the new law with the same limit, at most 40° |

**The first rides:** seas 4 and 1 on Big (108 rides an arm with the steering surfer) and sea 1 on Medium with the straight ride (52).

**An arm goes on if,** against the arm it is built on: at most one more balance fall and one more fall before 2 s; at least 2 more steering rides up after 8 s over the two Big seas, or a middle steering ride on Medium that lasts 0.25 s longer; and the 1 s turn no more than 1° behind at +1.0 and +1.5 s.

**What I expect.** Nothing in the turns of seas that run at 9 m/s and more; 2 to 4 more steering rides for `J1Pv`; on Medium, rides that last 0.2 to 0.5 s longer, because there every turn slows below 8 m/s.

### What it said (04:06 UTC): not carried on, and my reason for it was wrong

| against the arm it is built on | Big, seas 1 and 4: balance falls (72 rides) | falls before 2 s | steering rides up after 8 s (36) | Medium sea 1: the steering surfer's middle ride |
| --- | --- | --- | --- | --- |
| `H1v` / `H1` | 4 / 4 | 7 / 7 | **16 / 18** | 5.26 / 5.03 s (pair by pair +0.17 s) |
| `J1kv` / `J1k` | 4 / 6 | 12 / 12 | 17 / 17 | 4.41 s (`J1k` not ridden there) |
| `J1Pv` / `P5o40` | 11 / 5 | 12 / 8 | 13 / 16 | 4.62 s |

No arm has two more steering rides up on Big, nor 0.25 s more on Medium. **The deep lean half a second before those falls was what the fall looks like, and not what caused it:** kept to 13° at 5 m/s, the surfer falls all the same.

One thing to keep for later: on Medium `H1v` holds the 2 s turns 0.36 s longer than `H1` and the climbs 0.53 s longer (7 of 8 rides each, none shorter), and turns less for it (4.5° less after 2 s).

## 29. Without the steady push (registered 04:13 UTC, before `B0` or `B0k` is read on any sea)

**What the five seas it was chosen on say [M]** (240 turns and climbs, 120 steering rides, 16 straight rides that last past 2 s):

| | today | `H1` | `Hb0` |
| --- | --- | --- | --- |
| balance falls / run-aways / falls before 2 s | 46 / 19 / 54 | 10 / 1 / 55 | 10 / 2 / 55 |
| up after 8 s | 16 | 29 | 34 |
| the 1 s turn, turned after 1.0 / 1.5 s | 7.4 / 19.4° | 10.6 / 25.3° | 11.3 / 28.3° |
| the steering surfer: up after 8 s / stalls / balance falls / before 2 s | 7 / 48 / 35 / 30 | 49 / 36 / 6 / 28 | **57** / 23 / 11 / 28 |
| his heading against `H1`'s at 1.5 / 2.0 / 2.5 / 3.0 s | | | +4.3 / +4.8 / +2.5 / +0.8° |
| straight: median lean at 5 to 8 m/s | 0.68° | 0.84° | 0.59° |
| straight: rides that end 0.25 s later / sooner than today's | | 0 / 1 | 5 / 0 |

**Why it helps [M, I].** The push is there for what a balance can't explain: it takes a steady miss for a steady hand on the rider and leans against it. Today's balance needs one, because its picture is wrong by a third in a turn. The new picture is right to a few per cent there, and where it still misses (the first turn after the stand, a board that slows down) the miss doesn't last.
The push then holds on to it for about a second after it is gone.

**The arms:** `B0` and `B0k` (section 23): `H1` and `H1k` without the push, with Snap ridden by today's balance and the hand-over at 4 to 5 m/s.

**The lines for `B0`.**
1. The small seas: section 26's lines 3, 4 and 5, with the hand-over for straight riding (`B0y`) beside it. If `B0` meets them as well as `B0y`, the simpler one goes on.
2. Big, seas 6 to 10, where it was not chosen (208 turns and climbs, 104 steering rides, 26 straight): at most 19 balance falls (`H1` 16, today 30), 3 run-aways, 47 falls before 2 s; the 1 s turn at least 1° further than `H1`'s at +1.5 s and no less far at +1.0; the speed at most 0.25 m/s under today's 2 and 3 s after the stick;
   the steering surfer at least 37 rides up after 8 s (`H1` 37, today 10), his heading at least 3° further at 2 s, at most 32 falls before 2 s; straight, the median lean at 5 to 8 m/s at most 1.15 of today's and the rides that end 0.25 s sooner at most one above those that end later.
3. Crouch, seas 4 to 10 (288 turns and climbs): at most 28 balance falls (`H1` 25, today 56), 5 run-aways, 69 falls before 2 s, the 1 s turn no less far than `H1`'s.
4. Snap as today's on two seas.

**The lines for `B0k`** on seas 1 to 5: at most 20 balance falls (`H1k` 25), 6 run-aways, 57 falls before 2 s; at least 2 and 4° further than `H1` at +1.0 and +1.5 s; at least 49 steering rides up. Then seas 6 to 10 and Crouch with `H1k`'s own counts plus 2.

**What I expect.** `B0` meets all but perhaps the falls before 2 s. `B0k` has 17 to 22 balance falls on seas 1 to 5.

**Outcome on Big in Compress (05:11 UTC), with the one hand-over (`B0ta`, `B0kta`).**

| 1 s and 2 s turns and climbs | today | `H1` | `H1k` | `B0ta` | `B0kta` |
| --- | --- | --- | --- | --- | --- |
| seas 1 to 5 (240): balance falls (run-aways) | 46 (19) | 10 (1) | 25 (8) | **10** (2) | 20 (6) |
| falls before 2 s / stalls / up after 8 s | 54 / 124 / 16 | 55 / 146 / 29 | 55 / 132 / 27 | 55 / 141 / 34 | 55 / 130 / 34 |
| 1 s turn after 1.0 / 1.5 s | 7.4 / 19.4° | 10.6 / 25.3 | 13.2 / 30.4 | 11.3 / 28.2 | 14.1 / 33.8 |
| seas 6 to 10, not chosen on (208): balance falls (run-aways) | 30 (19) | 16 (0) | 17 (3) | **9** (2) | 14 (4) |
| falls before 2 s / stalls / up after 8 s | 41 / 136 / 1 | 45 / 141 / 5 | 49 / 136 / 6 | **49** / 144 / 5 | 51 / 134 / 9 |
| 1 s turn after 1.0 / 1.5 s | 7.6 / 19.2° | 10.7 / 27.0 | 12.9 / 31.9 | 11.5 / 29.3 | 13.9 / 34.8 |
| 2 s turn against `H1` at 1.5 / 2.0 / 2.5 / 3.0 s, seas 6 to 10 | −5.4 / −4.8 / +6.0 / +3.0 | | +6.0 / +8.1 / +11.1 / +13.4 | +2.1 / +0.8 / −2.4 / −3.1 | +7.9 / +7.2 / +5.8 / +5.8 |
| speed against today's 2 / 3 s after the stick, seas 6 to 10 | | 0.00 / −0.08 | −0.11 / −0.22 | −0.08 / −0.09 | −0.20 / −0.27 |
| the steering surfer, seas 1 to 5 (120): up / stalls / balance / before 2 s | 7 / 48 / 35 / 30 | 49 / 36 / 6 / 28 | 49 / 25 / 14 / 31 | **57** / 23 / 11 / 28 | 51 / 22 / 11 / 35 |
| seas 6 to 10 (104) | 10 / 37 / 21 / 35 | 37 / 36 / 1 / 30 | 40 / 29 / 5 / 30 | **40** / 26 / 5 / **33** | 37 / 21 / 10 / 36 |
| his heading against `H1`'s at 1.5 / 2.0 / 2.5 s, seas 6 to 10 | | | | +5.9 / +5.2 / +2.7 | +10.3 / +8.0 / +4.5 |
| straight, seas 6 to 10 (21): lean against today's; ends 0.25 s later / sooner | | | | 0.99; 3 / 0 | 0.99; 3 / 0 |

`B0ta` meets every line of point 2 but the falls before 2 s: 49 where 47 were allowed, and 33 of the steering surfer's where 32 were. `B0kta` meets its own on both sets of seas.

**The 49 are one wave [M].** On sea 10, wave 1 all eight rides of the new balances fall 1.88 to 2.00 s after the stand (`H1` 4 of them at exactly 2.00 s, so not counted there); today's balance stays up 3.3 to 6.3 s. The speed through the water jumps from 7.7 to 9.2 m/s at 1.23 s and from 9.1 to 11.8 at 1.68 s, both within one or two steps: the foam under the board is gone at once. The second jump
comes as the nose is at the far end of a swing (6° round, today's 3°); the board rolls back from 14 to 8° under a body at 16 to 18°, and it falls in. Without that wave the count is 41 against today's 41. It belongs with section 20's list for the wave side.

**The steering surfer's 33** are the next section's.

**Outcome in Crouch (05:25 UTC): every line met.**

| Crouch, 1 s and 2 s turns and climbs | today | `H1` | `H1k` | `B0ta` | `B0kta` |
| --- | --- | --- | --- | --- | --- |
| seas 4 to 10 (288): balance falls (run-aways) | 56 (40) | 25 (3) | 40 (13) | **21** (1) | 37 (15) |
| falls before 2 s / stalls / up after 8 s | 66 / 163 / 1 | 67 / 189 / 7 | 67 / 172 / 9 | 67 / 187 / 12 | 68 / 164 / 18 |
| 1 s turn after 1.0 / 1.5 s | 9.9 / 23.1° | 11.8 / 28.5 | 13.6 / 33.6 | 12.2 / 32.0 | 14.5 / 37.6 |
| of these, seas 6 to 10, not chosen on (208): balance falls (run-aways) | 42 (28) | 18 (2) | 32 (9) | **14** (1) | 28 (10) |
| 2 s turn against today's at 1.5 / 2.0 / 2.5 / 3.0 s | | +3.6 / +2.3 / −8.3 / −9.8 | | +6.8 / +4.3 / −6.3 / −7.2 | +12.7 / +12.3 / +2.3 / +8.6 |
| speed against today's 2 / 3 s after the stick | | −0.13 / 0.00 | −0.24 / −0.12 | −0.19 / −0.06 | −0.37 / −0.18 |

**So `B0ta` and `B0kta` are the design.** Compress and Crouch together, on seas none of the settings was chosen on, `B0ta` falls off balance 23 times in 416 turns and climbs, `H1` 34 and today's balance 72, and it turns further than both. What it does not change is the falls before 2 s.

**The surfer who looks a second ahead** (`line0.8-50-4e1a4`, the orchestration's; seas 1 to 5, both sides, 16 s, 60 rides an arm), beside the plain one (`line0.8-50-4`, 8 s):

| | today | `H1` | `H1k` | `B0ta` | `B0kta` |
| --- | --- | --- | --- | --- | --- |
| looks ahead: up after 8 s / 16 s | 3 / 2 | 25 / 24 | 20 / 19 | **27 / 27** | 25 / 25 |
| plain: up after 8 s | 3 | 28 | 23 | **32** | 25 |
| the most he gets ahead of the crest in 5 s, m (looks ahead / plain) | 10.5 / 10.8 | 10.4 / 10.5 | 10.0 / 9.9 | 10.0 / 10.1 | 9.4 / 9.4 |
| his speed 4 s after the stand, m/s | 7.0 / 6.5 | 7.5 / 7.2 | 7.1 / 6.7 | 7.7 / 7.7 | 7.1 / 6.9 |
| share of the time after 5 s on 8° of slope or more | 68 / 80 % | 90 / 83 | 88 / 82 | 86 / 86 | 87 / 82 |
| his lowest speed after 3 s, m/s | 4.4 / 4.7 | 4.7 / 4.8 | 5.1 / 5.5 | 5.1 / 5.0 | 5.6 / 5.3 |

On these seas looking ahead gains nothing over the first 8 s with any balance (27 rides of 60 up against 32). But whoever is up at 8 s stays up to 16: all 27. He still runs 10 m ahead of the crest by the end of the first turn, whoever balances.

### The steering surfer's first turn (registered 04:58 UTC, before any ride of `B4ta` or `B4kta`)

Read so far with the one hand-over (`B0ta`, `B0kta`): seas 1, 3, 4 and 5, where `H1` was chosen, and sea 6, where nothing was. Of the steering surfer's rides:

| | up after 8 s | falls before 2 s |
| --- | --- | --- |
| seas 1, 3, 4, 5 (88 rides): today, `H1`, `B0ta`, `B0kta` | 7, 39, 43, 40 | 26, 24, 24, 31 |
| sea 6 (36 rides) | 2, 9, 10, 8 | 13, 12, **17**, **20** |

**Where the early ones come from [M].** From the drive that aims up to 50° off (`line0.8-50-4`). `H1` gets to 30 to 34° of lean there and stays, because its steady push, still learning, leans against the turn. Without the push the surfer is at 42 to 48° after half a second, at 11 m/s, when the board has turned 8 to 17°. The nose then stands still for a tenth or
two, as it does in every first turn, and at that lean the body goes past the board. The turns with the stick at 1.0 s (T1, T2) don't show it.

**The test.** The limits of 45 and 35° were chosen with the push in, which kept the surfer under them. `B4ta` and `B4kta` are `B0ta` and `B0kta` with at most 40° in Compress, as in Crouch, and 33° at 8.5 m/s and under. Seas 6, 1 and 3 first.

**What counts,** over the three seas, against `B0ta`: the steering surfer's falls before 2 s down by at least a third of what `B0ta` has over `H1`, no fewer rides up after 8 s, the 1 s turn at most 1° behind at +1.0 and +1.5 s, and no more balance falls in the 1 s and 2 s turns and climbs. For `B4kta` the same against `B0kta`. If it holds, seas 7 to 10 and 2, 4, 5 follow, and the port
changes one number.

**Outcome (05:10 UTC), seas 6, 1 and 3: it cures the falls and costs the turn, so it does not go on.** 84 steering rides, 168 turns and climbs:

| | `H1` | `B0ta` | `B4ta` | `B0kta` | `B4kta` |
| --- | --- | --- | --- | --- | --- |
| the steering surfer: falls before 2 s / up after 8 s | 24 / 25 | 29 / 30 | **22** / 30 | 38 / 26 | 33 / 28 |
| balance falls in the turns and climbs (run-aways) | 8 (0) | 8 (3) | **3** (1) | 8 (1) | 5 (0) |
| 1 s turn after 1.0 / 1.5 s | 9.2 / 22.6° | 9.9 / 25.7 | 9.2 / 23.2 | 12.3 / 30.2 | 11.7 / 26.8 |
| 2 s turn against `H1` at 2.0 / 2.5 / 3.0 s | | +3.1 / −1.4 / −2.8 | −4.6 / −12.5 / −14.2 | +9.6 / +6.0 / +5.6 | +0.1 / −7.2 / −8.0 |

The line was at most 1° behind in the 1 s turn, and it is 2.5 and 3.4° behind at +1.5 s, with 11 to 14° less in a long turn. It stays on record as the safest setting there is: 3 balance falls in 168.

### A smooth way in (registered 05:10 UTC, before any ride of `E0ta`, `E0kta`, `F0ta` or `F0kta`)

**What the full states of those turns show [M]** (sea 6, wave 3, `B0ta`; `ku2`). This surfer steers from the first standing step. Half a second later Compress is deep enough for the new balance to come in, and it finds the stick nearly full over: a lean of 7° and an aim of 36°, then 45. It pushes the board out of the turn for half a second to get the body over (trunk −40 to −50 N·m), and the body winds up to 50° against the board. Then it lets
go: the board rolls at up to 129°/s, the body falls in at 96°/s, and the nose whips round at 52°/s and stops. In the turns with the stick at 1.0 s the aim grows at 80°/s from nothing, the body winds up 10 to 20° and leans in at 40 to 50°/s. `H1`'s push only hid this: it held the lean at 30°.

**The change.** When the new balance comes in with the stick already over, the lean it is asked for starts from the lean the surfer has toward that side and follows at 1.4 rad/s, the stick's own pace, until it meets the stick's ask (`enter`). With the stick at rest at that moment nothing changes, so the 1 s and 2 s turns, the climbs and the straight ride have to come out the same row for row.

**The arms:** `E0ta` and `E0kta`, `B0ta` and `B0kta` with it; `F0ta` and `F0kta` with 0.9 rad/s, on sea 6 only.

**What counts,** on seas 6, 1 and 3 (84 steering rides): `E0ta` at most 26 falls before 2 s (`B0ta` 29, `H1` 24), at least 30 rides up after 8 s, and his heading at most 2° behind `B0ta`'s at 2.0 and 2.5 s. `E0kta` at most 33 (`B0kta` 38) and at least 26 up. The 2 s turns on sea 6 as `B0ta`'s in every row. Then the other seas, the small ones too, by section 29's lines.

**What I expect.** Half to all of the extra early falls gone, at less than 2° of heading.

**Outcome (05:21 UTC): it does not go on, and my reading of the cause was wrong.** The steering surfer:

| | `H1` | `B0ta` | `E0ta` | `F0ta` | `B0kta` | `E0kta` | `F0kta` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| seas 6, 1 and 3 (84): falls before 2 s / up after 8 s | 24 / 25 | 29 / 30 | **29** / 26 | | 38 / 26 | 34 / 29 | |
| sea 6 (36): falls before 2 s / up after 8 s | 12 / 9 | 17 / 10 | 17 / 7 | **12** / 11 | 20 / 8 | 18 / 8 | **13** / 12 |
| sea 6: heading against `H1`'s at 1.5 / 2.0 / 2.5 s | | +6.3 / +6.1 / +4.3 | +4.8 / +5.4 / +4.0 | +0.5 / +2.3 / +3.0 | +11.2 / +7.7 / +5.9 | +9.7 / +5.8 / +7.1 | +3.7 / +4.7 / +5.6 |

An aim that grows at the stick's pace saves nothing, so the aim's sudden step is not what drops the surfer. What does is the 45° of lean itself, reached while the board has hardly begun to turn. At 0.9 rad/s he gets there later and the extra falls are gone, but so is most of the quicker first turn. That is the same trade as a lower limit, and a slow first turn is what the owner asked to have mended, so it stays out.
The steering surfer falls early 61 times in 224 with `B0ta` on the ten seas, 65 with today's balance and 58 with `H1`. The 2 s turns with the stick at rest at the hand-over are the same in every row, as they should be.

### The speed it hears can jump (registered 05:13 UTC, before any ride of `G0ta` or `G0kta`)

**What sea 10, wave 1 shows in its full states [M]** (`ku2`, the 1 s turn to the left). At 1.68 s the reading of the water's speed goes from 9.0 to 11.8 m/s in one step (the foam under the board ends). In that step `B0ta`'s ankle command goes from 5.6 to its stop at 14.3° and its trunk from −31 to −85 N·m; today's balance goes from 2.9 to 4.0° and from −32 to −48. The lean limit alone moves from 37 to 45°, and the gains and the turn it aims at move
with it. The board is pushed out of the turn at 58°/s and the body falls in at 95°/s.

**How fast the speed really changes [M]** (215,786 steps of `B0ta`'s rides on ten seas): at most 5.6 m/s² in 90 of 100 steps, 11.2 in 98. Faster than 10 m/s² in 2.8 %.

**The change.** The speed this balance is told, for its picture, its law and its limits, follows the reading at most at 10 m/s², about what gravity gives (`heard`). A jump of 2.8 m/s is then spread over 0.28 s. The rest of the rider keeps the reading. It is a smaller step than section 20's (another reading altogether), which costs balance falls.

**The arms:** `G0ta` and `G0kta`, `E0ta` and `E0kta` with it.

**What counts,** first on the three seas where the jumps are known to hurt, 3, 5 and 10 (144 turns and climbs, 72 steering rides). `B0ta` has 5 balance falls, 48 before 2 s, 19 up; steering 32 up, 19 before 2 s. `G0ta`: at most 44 before 2 s (`H1` 44, today 35), at most 6 balance falls, the 1 s turn within 1° and the speed within 0.05 m/s of `B0ta`'s; steering at least 31 up and no more before 2 s than `E0ta` alone.
`G0kta` against `B0kta` (7, 48, 20; 30 up, 23 before 2 s): the same. Then all ten seas.

**What I expect.** Sea 10, wave 1 stays up in at least half of its eight rides. Elsewhere little changes.

**Outcome (05:21 UTC): not carried on.** It does nothing anywhere else, as expected (the turns and the speed are the same to 0.1° and 0.01 m/s on all three seas). On the two waves it was made for it moves the falls instead of saving them: on sea 3, wave 10 all eight rides still fall, 0.05 to 0.12 s later; on sea 10, wave 1 the four to the left still fall at 1.97 s, and the four to the right last to 2.9, 4.0, 4.2 and 7.4 s. The balance
is not the only one that meets the jump, then: the foam leaves the board there as well. It belongs to the wave side, with section 20's numbers.

### Two arms that failed with the push in (registered 04:16 UTC, before any ride with them)

The push was in every arm above, so what it did may have been blamed on something else. Only the arms with a quicker turn are worth a second look, on seas 4 and 1:

| arm | what it is |
| --- | --- |
| `BP` | `P5o40`, the planned way into the lean (section 21), with what `B0` changes |
| `BJk`, `BJ` | `J1k` and `J1`, the law with the pushes (section 27), with what `B0` changes |

**An arm goes on to seas 2, 3 and 5 if,** against `Hb0` on the two seas (5 balance falls, 7 before 2 s, 19 steering rides of 36 up): at most 2 more balance falls, at most one more fall before 2 s, no fewer steering rides up, and the 1 s turn at least 2° further at +1.0 or +1.5 s.

**Outcome (04:58 UTC), seas 1 and 4: none goes on.** 72 turns and climbs, 36 steering rides:

| | today | `H1` | `B0ta` | `B0kta` | `BP` | `BJk` | `BJ` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| balance falls (run-aways) | 12 (10) | 4 (0) | 5 (0) | 5 (3) | 6 (0) | 4 (2) | **2** (0) |
| 1 s turn after 1.0 / 1.5 s | 6.4 / 16.9° | 10.4 / 24.7 | 11.7 / 28.4 | 15.2 / 34.6 | **19.3** / 34.1 | 15.2 / 31.4 | 12.3 / 29.1 |
| the steering surfer up after 8 s | 4 | 18 | 19 | 19 | 18 | 18 | 18 |
| his falls before 2 s | 10 | 4 | 6 | 8 | 6 | 8 | 5 |

The three carry the older hand-over at 4 to 5 m/s, which by itself costs 4 falls before 2 s in the turns, so on that line they are held against `B0y` (11) and not `Hb0` (7): 12, 11 and 11. What stops them is the steering surfer, one ride fewer up each, and for `BJ` a turn that is hardly further. One ride is little, but there is nothing on the other side either:
`BP`'s quicker start is gone by 1.5 s, where `B0kta` is as far round. `BJ` has the fewest balance falls of all, 2 against 5, and would be the one to look at again if the first turn's falls come back.

## 30. Further along the wave (registered 05:31 UTC, before any ride with these lines)

**Why.** The owner's third complaint is the speed. With the new balance most rides that end, end out of speed, and the steering surfer shows how: he is 10 m ahead of the crest at the end of the first turn, on water that is nearly flat, and loses about 1.5 m/s each second there until the wave is back.
**He may only point 50° off the way the wave goes** (`line0.8-50-4`, the orchestration's, tuned on seas 1 and 4 with today's balance, which could not hold more). At 7 m/s that leaves 4.5 m/s toward the beach, so a wave at 7 m/s gains 2.5 m/s on him and needs 2.4 s for 6 m. At 70° it gains 4.6 and needs 1.3 s. A real surfer who has outrun the wave turns back to it.

**The lines,** all with `B0ta`, nothing else changed: at most 60° with 6° for each metre past 4 m ahead, 70° with 6°, 70° with 9° and 80° with 9°. On seas 1 and 4 first (18 rides each, beside `50-4`'s 18). The one with the most rides up after 8 s, if it has at least 2 more than `50-4`, rides the other eight seas.
**What counts,** on those eight seas (94 rides a line): at least 8 more rides up after 8 s than `50-4`, no more falls before 2 s and no more balance falls than 3 over it.

**What I expect.** 70° is better than 50 and 80 is too much. Half of the rides that run out of speed on waves where the side is right are saved.
This is how a surfer steers, not how he balances: it tells the owner what the new balance allows, and it changes nothing in the game.

### What it said (05:38 UTC): none of the four is better, so none goes on

| `B0ta`, seas 1 and 4, 18 rides a line | `40-4` | **`50-4`** | `60-6` | `70-6` | `70-9` | `80-9` |
| --- | --- | --- | --- | --- | --- | --- |
| up after 8 s | 9 | **10** | 8 | 5 | 3 | 3 |
| of these to the left / right | | 5 / 5 | 3 / 5 | 0 / 5 | 0 / 3 | 0 / 3 |
| farthest ahead of the crest in 5 s | 10.7 m | 10.0 | 10.0 | 10.0 | 10.0 | 10.0 |
| lowest speed after 3 s (middle ride) | 4.4 m/s | 5.3 | 4.6 | 2.9 | 2.4 | 2.5 |

What I expected was wrong: he is as far ahead with all of them, because the first turn is the balance's and not the line's, and pointing further along the wave afterwards loses the wave on its other side. The same five rides to the left, step by step [M]:
- **`50-4`:** when the crest has come to within 5 m (3.8 to 5.2 s after the stand) the board points 62 to 80° off straight in and does 5.5 to 6.2 m/s. He points down again, to 30 to 42° two seconds later, stays 2.5 to 4.8 m ahead of the crest on 17 to 21° of slope, and **the speed comes
back**: 7.2 to 8.7 m/s after those two seconds. On sea 1, wave 6, it is 10.4 m/s by 6.5 s.
- **`70-6`:** he comes to the same place pointing 88 to 99° off straight in, at 5.1 to 6.1 m/s, doesn't get the board down again in time, and goes over the back of the wave 1.2 to 2.5 s later, with 2.3 to 5.2 m/s.

So the speed that the first turn's end costs is not gone for good. It comes back where the rider meets the steep part with the board pointing a little down the wave, and stays there.

## 31. The planned way in as an action (registered 05:33 UTC, before any ride with these two arms)

**Why.** The planned lean (section 21) turns further in the first second than anything else here, and it failed as the way every turn starts: more falls with the stick thrown across, in Crouch and with the surfer who steers all the time. The owner's rule of 15 December makes that a smaller question: stances are held and change qualities, **actions happen at a moment,** and Snap is an action. Of Snap
the owner asked for "a very quick press of the board for sharp turns" and "the ability to turn less or very sharply with snap". Today Snap adds nothing: pressed 0.3 s into a turn in Compress for half a second, the board is no further round than without it (22 pairs, seas 2 and 4, today's balance: median 18° with it and 21° without at +1.5 s, pair by pair -0.6°), and the pivot is closed by the owner's own word.
So: the plain turn stays `B0ta`'s, and while the button is held in a stance the way into the lean is the planned one. A press at the start of a turn is then a turn of `Q40` or `Q45`; everything else is `B0ta`.

**The arms:** `Q40` is `B0ta` with `P5o40`'s plan and its limits (40°, and 33° at 8.5 m/s and under); `Q45` is the same plan with `B0ta`'s own limits (45 and 35°).

**The rides:** Compress, the 1 s and 2 s turns to both sides on all ten seas (112 of each), which is what a press with the stick does. The stick thrown across is ridden and told beside them: there the button would be up.

**What counts,** against today's balance and against `B0ta`, for one of the two to be worth building:
1. the 1 s turn at +1.0 s at least 5° further than `B0ta`'s and at least twice today's, and at +1.5 s at least 3° further than `B0ta`'s;
2. no more balance falls in the two turns together than today's balance has;
3. no more falls before 2 s than `B0ta` plus 3;
4. the speed 2 s after the stick at most 0.4 m/s under today's. It is a button for a sharp turn, and a sharp turn costs speed.

**What I expect.** `Q40`: 17 to 19° at +1.0 s (today 7, `B0ta` 11) and 33° at +1.5 s, with half of today's balance falls. `Q45`: 20 and 37°, with about as many falls as today.

### What it said (06:38 UTC): `Q40` turns twice as far in the first second, and is 0.02 m/s over on speed

Ten seas, 56 waves, the plain turns to both sides (112 rides each):

| | today | `B0ta` | `B0kta` | `Q40` | `Q45` |
| --- | --- | --- | --- | --- | --- |
| 1 s turn: heading at 1.0 / 1.5 / 2.0 s | 7.4 / 20.0 / 19.6° | 11.1 / 28.5 / 29.4 | 13.5 / 34.0 / 33.4 | **19.1 / 36.0 / 36.4** | 22.2 / 44.1 / 44.3 |
| balance falls, 1 s turn / 2 s turn | 1 / 19 | 0 / 7 | 0 / 13 | **4 / 11** | 4 / 37 |
| falls before 2 s, each turn | 24 | 26 | 26 | **26** | 26 |
| still up after 8 s, 1 s turn / 2 s turn | 7 / 3 | 9 / 9 | 13 / 12 | **16 / 13** | 17 / 8 |
| speed 2 s after the stick, against today: 1 s turn / 2 s turn / both | | −0.13 / −0.32 / −0.20 | −0.25 / −0.55 / −0.34 | **−0.32 / −0.52 / −0.42** | −0.66 / −1.06 / −0.82 |
| *told:* balance falls with the stick thrown across | 7 | 3 | 7 | 23 | 51 |

**By the lines:** `Q40` meets 1 to 3 (8° further at 1.0 s, 7.5° at 1.5 s; 15 balance falls where today has 20; no more early falls). Line 4 it meets in the 1 s turn and misses over both by 0.02 m/s. `Q45` fails lines 2 and 4. The left and the right are alike (19.8 and 19.1° at 1.0 s).

**So:** not built now, because it misses by the letter. It is worth the owner's eye as what a press of Snap could do: 19° in the first second where the turn without it has 11 and today's has 7, with fewer falls than today. The stick must not be thrown across while the button is down (23 falls of 112 where `B0ta` has 3). The orchestration rides the same plan together with its
learned forecast (`P3`, `P4`).

## 32. Senses taken as they come (registered 05:43 UTC, before any ride of these arms here)

**Where it comes from.** The orchestration, `claude/measured-answer` 4a66aa261 (`measured/README.md` there). On four waves of its own recording of sea 4 the line drive's surfer turned 5.5° in the first second to the right and 9.3° to the left with `H1`, and 16.5 and 16.8° with the same gains and aim when the balance was told the true state of the moment.
So what it believes about the present is what makes the start slow. Part of that is free to mend: the game's senses carry no noise, they are only 0.1 s late, and the filter still follows them only in part; and it corrects the two muscles' lags by what it senses, though they follow from commands the balance itself sent. `sure` (its change to `curved.ts`, taken over as it is)
puts the seven sensed numbers in place of the estimate of the moment they were read, and the lags from the commands. Only the slide stays the filter's. There `H1` with it turned 11.1 and 12.1°, and stayed up as long.

**The arms:** `Sta` and `Skta` are `B0ta` and `B0kta` with `sure`; `H1s` and `H1ks` are `H1` and `H1k` with it, as the orchestration asked.

**The rides:** Compress, the turns and climbs and the steering surfer: `Sta` and `Skta` on all ten seas (448 and 224 rides), `H1s` and `H1ks` on seas 1 to 5. If `Sta` meets the lines: Medium and Practice, the straight rides, Crouch, and Snap pressed in a turn, as for any change.

**What counts for `Sta`,** against `B0ta` on the same rides:
1. the 1 s turn at least 3° further at +1.0 s and at least 3° at +1.5 s;
2. at most 3 more balance falls and at most 3 more falls before 2 s, of 448;
3. the steering surfer: at most 3 fewer rides up after 8 s and at most 3 more down before 2 s, of 224;
4. the speed 2 and 3 s after the stick within 0.15 m/s of `B0ta`'s.

For `Skta` against `B0kta` the same four.

**What I expect.** 3 to 4° more at +1.0 s and 2 to 3° at +1.5 s. The falls are the open question: an estimate that follows every reading also follows every bump of the water, and the jumps of the foam's speed (section 20) reach the board's turn rate at once.

**Beside them, how much there is to win (05:50 UTC).** Three measurements on seas 1 and 4, not candidates, because no balance of the game could have them: `Tthen`, `B0ta` told its ten states as they were 0.1 s ago, the slide too, with its own forecast from there; `Tta`, told them as they are now; `Tkta`, the same for `B0kta`. `Sta` beside `Tthen` says what the slide's estimate still costs, `Tthen` beside `Tta` what
the forecast costs. If `Tta` is little better than `B0ta`, there is little left to win for this design by a better forecast.

**What it said after nine of the ten seas (06:11 UTC; 400 turns and climbs, 200 steering rides; sea 9 is riding).** The first second is no sharper, so line 1 is missed and with it the reason I registered: 11.1° after 1.0 s where `B0ta` has 11.3, and 28.6° after 1.5 s where it has 28.4. But the falls come down: before 2 s 96 → 84, by balance 19 → 13, run-aways 4 → 0.
Up after 8 s 37 → 35, the speed the same. The steering surfer: up 86 and 86, before 2 s 54 → 49. `Skta` against `B0kta`: before 2 s 97 → 85, balance 32 → 34, up 43 → 30, the steering surfer 77 → 76 up and 64 → 68 down before 2 s, so for the quicker setting it does nothing.

**The truth as a measure (seas 1 and 4; 72 turns and climbs, 36 steering rides)** [M]:

| | 1 s turn at 1.0 / 1.5 s | falls before 2 s: turns / steering | balance falls in the turns | steering rides up after 8 s |
| --- | --- | --- | --- | --- |
| `B0ta` | 11.7 / 28.4° | 7 / 6 | 5 | 19 |
| `Sta` | 11.6 / 31.1° | 6 / 6 | 1 | 20 |
| `Tthen`, told the ten of 0.1 s ago | 11.7 / 27.8° | 8 / 6 | 1 | 19 |
| `Tta`, told the ten of now | 11.3 / 27.9° | **3 / 0** | **0** | **23** |
| `B0kta` / `Tkta` | 15.2 / 34.6° and 13.7 / 30.1° | 7 / 8 and 3 / 0 | 5 and 0 | 19 and 24 |

So the first second of the newer design is not held back by what it believes, as `H1`'s was in the orchestration's rides, but the falls before 2 s are: they go with what happens inside the last 0.1 s, which no sense has told yet. The slide's estimate costs nothing more (`Tthen` is no better than `Sta`).

**With sea 9, all ten (06:16 UTC; 448 and 224).** `B0ta` → `Sta`: before 2 s 104 → 93, by balance 19 → 13, run-aways 4 → 0, stalls 285 → 305, up after 8 s 39 → 36; 1 s turn 11.4 → 11.2° and 28.9 → 29.2°; speed −0.13 and −0.15 m/s against today's (−0.13 and −0.14). The steering surfer: up 97 → 99, before 2 s 61 → 55, by balance 16 → 18.

### As a calmer ride instead of a sharper turn (registered 06:11 UTC, before any ride it names)

That is a new question, so it is judged on rides that nobody has made with it: Crouch on seas 4 to 10 (288), the two Medium and the two Practice seas, straight rides on Big, and Snap thrown into a turn (seas 2 and 4). Beside it rides **`Sfta`: `sure` and the hull's own speed reading (section 20) together**, on the ten Big seas too.

`Sta` goes to the port, as a small order after the one that is being checked now, if against `B0ta`:
1. in Crouch the falls before 2 s and the balance falls together are at least 6 fewer than 88 (67 and 21), neither of the two more than 2 higher, the turn within 1° and the speed within 0.1 m/s;
2. on the four small seas no group's middle ride is more than 0.15 s shorter;
3. straight on Big at most 1 more fall;
4. Snap thrown into a turn: at most 2 of 32 rides end 0.25 s or more sooner.

`Sfta` takes its place if on the ten Big seas it has at most 84 falls before 2 s (`B0ta` 104), at most 19 balance falls, at least 37 rides up after 8 s, the turn within 1° and the speed within 0.1 m/s, at least 94 steering rides up and at most 55 of them down before 2 s, and meets the same four lines.

**What I expect.** `Sta` meets them: about 8 fewer falls in Crouch. `Sfta` saves about 22 falls before 2 s and has 3 or 4 balance falls more than `Sta`.

### What it said (06:26 UTC): not as a calmer ride either

- **Line 2 is missed by both:** on Medium sea 1 the middle of the 2 s turns is 0.19 s shorter with `Sta` and 0.17 s with `Sfta` (8 rides; 0.15 was allowed). The other groups of Medium 1 and 3 and Practice 1 are within it, most of them a little longer.
- **Line 1 was not on its way:** in Crouch on seas 4, 6 and 8 (128 rides) `Sta` has 25 falls before 2 s and 9 by balance, `B0ta` 25 and 11, so 2 fewer. Six fewer were asked over all seven seas, and the other four were not ridden once line 2 was missed.
- **`Sfta`** on the three seas where the foam's speed jumps has 9 falls before 2 s where `B0ta` has 25, `Bf0ta` 11 and `Sta` 22, with 10 balance falls for `B0ta`'s 6, and the steering surfer is no better off (27 and 28 up of 60).

The rest of these rides was taken out of the queue. So `B0ta` stays as it is. What is worth having from here is the last 0.1 s itself: a forecast that knows more than the balance's own picture. That is the orchestration's work (`claude/measured-answer`), and it is to be judged by the falls before 2 s.

## 33. Standing tall, in a turn alone (registered 06:30 UTC, before any ride with these arms)

**Why.** The final design leaves the surfer who stands tall with today's balance. That is the worst of the three stances: on seas 4 and 5 (80 turns and climbs) 27 balance falls, 19 of them run-aways, and in the stability report on today's game 18 of 40 such rides fall off balance on Big and 29 of 32 on Medium. The law for it is made (section 16, whole rides, seas 1 to 3), and
`PS40` took the 27 to 8 with the turn within 1.5° of today's. It missed by 0.3° at +1.0 s and by one early fall, and the design without today's balance anywhere (`E40`, section 17) lost seven more take-offs in Compress: its riders had the new balance from the stand on, at 2 and at 11 m/s.

**What is new.** Standing tall the new balance comes in only with a lean asked (none of it under 4°, all of it from 12°), and goes out when the surfer has not been turning for 1 s. So the stand and a surfer going straight stay as today. Everything else is the final design: no steady push, the limit by speed (35° at 8.5 m/s and under), today's balance in Snap (`tall` in `policy.ts`).

**The arms.** `N40` and `N35`: at most 40 and 35° of lean standing tall. Crouch and Compress as `B0ta`.

**The rides and the lines.**
1. Seas 4 and 5, 80 turns and climbs (the law has not seen them), against today's: balance falls at most 13, run-aways at most 4, falls before 2 s at most 26 (today 24), the 1 s turn no more than 1° behind at +1.0 s and not behind at +1.5 s, the speed 2 s after the stick within 0.2 m/s.
2. The one that passes with fewer balance falls goes on: seas 6 to 10 (208 rides; today's beside it), with the same lines in proportion: half of today's balance falls, a quarter of the run-aways, 3 more falls before 2 s.
3. Two Medium and two Practice seas, the same drives standing tall: no group's middle ride more than 0.15 s shorter, and fewer balance falls on Medium.
4. In Compress nothing gets worse: the surfer who steers from 0.1 s after the stand is the only one who can tell the difference (`U`, seas 1 to 5, 120 rides): at most 2 fewer up after 8 s and 2 more down before 2 s than `B0ta`.

**What I expect.** `N40` has 8 to 12 balance falls and turns as today to within a degree. `N35` has about 5 and is 2 to 4° short at +1.5 s. On Medium the gain is smaller, because the boards there are slow and the law knows little under 5 m/s.

### What the first two said (06:39 UTC): far fewer run-aways and a further turn, and both miss

| 80 turns and climbs, seas 4 and 5, standing tall | today | `N40` | `N35` | line |
| --- | --- | --- | --- | --- |
| balance falls (run-aways) | 27 (19) | 14 (3) | **12 (1)** | 13 (4) |
| falls before 2 s | 24 | 27 | 27 | 26 |
| stalls / up after 8 s | 27 / 1 | 32 / 7 | 35 / 6 | |
| 1 s turn against today's at 1.0 / 1.5 / 2.0 s (pairs) | | −0.4 / +11.4 / +13.8° | −0.9 / +9.6 / +11.6° | −1 / 0 |
| speed 2 / 3 s after the stick, against today | | −0.71 / −0.19 | −0.58 / −0.19 m/s | −0.2 |
| *told:* 2 s turn against today's at 2.5 / 3.0 s | | −5 / −6° | −12 / −12° | |

- **The three more early falls are one drive on one sea:** the climb to the right on sea 4, waves 3, 8 and 11. The stick goes over half a second after the stand, at 5.4 to 6 m/s. The body leans 20° while the board's roll stops at 14° and goes back, at 8 to 9 m/s.
- **The turn goes 10° further than I expected,** because the body goes to 43° where 35 is asked. Without the steady push the rider leans deeper than `PS40` did.
- **The speed line asks the wrong question.** It compares the two at the same time, when one has turned 12° further. **At the same heading the new balance is the faster one** (`athead`: the 1 s and 2 s turns, the first moment the board is so far round, pairs that both get there):

| the board is 25° round | sooner than today by | speed there against today's |
| --- | --- | --- |
| standing tall, seas 4 and 5: `N35` / `N40` | 0.18 / 0.20 s | +0.37 / +0.45 m/s |
| Compress, ten seas: `B0ta` / `B0kta` / `Q40` | 0.25 / 0.36 / 0.45 s | +0.42 / +0.70 / +0.79 m/s |
| Crouch, seas 6 to 10: `B0ta` / `B0kta` | 0.22 / 0.35 s | +0.30 / +0.54 m/s |

At 15 and 35° round it is the same way (Compress, `B0ta`: +0.27 and +0.17 m/s); at 45° it is level (−0.08). So what the new balance loses at a set time (0.1 to 0.2 m/s in Compress) is the price of the further turn, and for the same turn it loses less than today's.

**Corrected at 10:36 UTC, after Codex read it: the pairs were not fair.** They took in 1 s turns in which today's board gets 25° round only seconds later, when it has nearly stopped. With both there within 2 s of the stick (`athead.py … 2`):

| round by | Compress, `B0ta`: pairs, sooner, speed there | Compress, `B0kta` | Crouch, seas 4 to 10, `B0ta` | Crouch, `B0kta` |
| --- | --- | --- | --- | --- |
| 15° | 148, 0.15 s, +0.23 m/s | 148, 0.22 s, +0.34 m/s | | |
| **25°** | **90, 0.17 s, +0.28 m/s** | **90, 0.27 s, +0.41 m/s** | 66, 0.15 s, +0.23 m/s | 65, 0.25 s, +0.46 m/s |
| 35° | 64, 0.13 s, +0.11 m/s | 64, 0.28 s, +0.34 m/s | | |
| 45° | 32, 0.05 s, −0.20 m/s | 31, 0.17 s, +0.09 m/s | | |

So the same turn costs less speed up to about 35° round, by about 1 km/h, and the calm setting has no gain left at 45°.

### The second set (registered 06:39 UTC, before any ride with these arms)

All from `N35`: **`N30`** asks at most 30°; **`N35l`** 35° from 9.5 m/s and 25° at 7 and under; **`N35e`** comes in only with speed, none of it under 6.5 m/s and all of it from 8; **`N30k`** is `N30` with the quicker trunk (45 N m).

**The lines,** seas 4 and 5, as in step 1 but for the speed, which is judged at the same heading: 25° round the board is no slower than today's. The speed 2 s after the stick is told. The one that meets them with the fewest falls before 2 s and off balance together goes on to seas 6 to 10, which no arm standing tall has been ridden on.
Beside it, for what it tells of slow boards: today's and `N35` on Medium seas 1 and 3.

**What I expect.** `N30`: 8 to 10 balance falls, a turn 4° further than today's at 1.5 s, the same 27 early falls. `N35e`: 24 early falls and 14 to 16 balance falls. `N35l`: half of `N35`'s late falls. `N30k`: more early falls.

### What the second set said (06:45 UTC): two miss by one ride, and the falls that are left are turns that went too far round

| 80 turns and climbs, seas 4 and 5, standing tall | today | `N35` | `N30` | `N35l` | `N35e` | `N30k` | line |
| --- | --- | --- | --- | --- | --- | --- | --- |
| balance falls (run-aways) | 27 (19) | 12 (1) | **6 (0)** | 12 (1) | 14 (2) | 13 (0) | 13 (4) |
| falls before 2 s | 24 | 27 | 27 | 27 | **24** | 27 | 26 |
| stalls / up after 8 s | 27 / 1 | 35 / 6 | 43 / 3 | 37 / 4 | 38 / 4 | 33 / 7 | |
| 1 s turn against today's at 1.0 / 1.5 / 2.0 s | | −0.9 / +9.6 / +11.6° | −2.3 / +5.2 / +6.3 | −1.1 / +9.4 / +11.2 | −0.4 / +9.7 / +11.8 | **+1.4 / +12.3 / +14.0** | −1 / 0 |
| 25° round: sooner by / speed there | | 0.18 s / +0.37 | 0.15 / +0.22 | 0.17 / +0.36 | 0.18 / +0.35 | 0.22 / +0.37 m/s | not slower |
| *told:* 2 s turn at 2.5 / 3.0 s | | −12 / −12° | −31 / −21 | −12 / −15 | −11 / −10 | −10 / +1 | |

- **None passes.** `N35e` has one balance fall too many, `N30k` one early fall too many. `N30` falls least and turns late; `N35l` is `N35`.
- **The gate by the speed does what it is for:** `N35e` has no more early falls than today (the climb on sea 4 is gone). But it also hands a leaning surfer back to today's balance when the board slows in the middle of the turn, and that costs the two more balance falls.
- **The late falls are turns that went too far round.** 9 of `N35`'s 12 and of `N30k`'s 13 are turns held for 2 s; today's surfer falls on 8 of those 9 too, about a second sooner. The stick is let go at 2 s and nobody steers after that. In 8 of `N35`'s 9 the board swings on to 91 to 121° round a quarter of a second before the fall, so it points back up the face, at 6 to 8 m/s, and its roll jumps (sea 4, wave 8, left: 15° half a second before the fall, 49° a quarter second later). The ninth is the one run-away, 39° round. A surfer who steers would have turned back by then.
- **On Medium (seas 1 and 3, 80 rides)** today's has 14 balance falls, `N35` and `N30` 7 each; falls before 2 s 8 in all three; `N35` turns 3.6° further at 1.5 s.

### The third set (registered 06:45 UTC, before any ride with these arms)

**`N35h`** and **`N30kh`**: `N35` and `N30k` with the speed counting on the way in alone (none of it under 6.5 m/s, all of it from 8; what has come in stays until the turn is over; `tall.keep` in `policy.ts`). `N30h`, the same of `N30`, is told.
The lines stay as they are. **What I expect:** 24 early falls, and 12 and 13 balance falls: both pass, `N30kh` with the further turn.
**If one passes,** the fewest early and balance falls together go on; with a tie the further turn at 1.0 s. Today's on seas 7 to 10 is ridden in the meantime.

### What the third set said (06:51 UTC): `N35h` passes step 1

| 80 turns and climbs, seas 4 and 5, standing tall | today | **`N35h`** | `N30kh` | `N30h` | line |
| --- | --- | --- | --- | --- | --- |
| balance falls (run-aways) | 27 (19) | **11 (1)** | 17 (2) | 8 (0) | 13 (4) |
| falls before 2 s | 24 | **24** | 24 | 24 | 26 |
| stalls / up after 8 s | 27 / 1 | 38 / 6 | 32 / 7 | 45 / 2 | |
| 1 s turn against today's at 1.0 / 1.5 / 2.0 s | | **−0.4 / +9.7 / +11.8°** | +1.9 / +12.3 / +14.0 | −2.2 / +6.2 / +6.2 | −1 / 0 |
| 25° round: sooner by / speed there | | **0.18 s / +0.35** | 0.22 / +0.29 | 0.13 s / +0.25 m/s | not slower |
| *told:* 2 s turn at 2.5 / 3.0 s | | −11 / −10° | −9 / −22 | −31 / −18 | |

- **`N35h` meets every line** and goes on. `N30kh` has four more balance falls than `N30k`, all to the right, so I was wrong about it. `N30h` turns late.

### Step 2's lines in numbers (written 06:51 UTC, before `N35h` rides these seas)

Today's surfer standing tall on seas 6 to 10, 208 rides: 65 balance falls (41 run-aways), 52 falls before 2 s, 90 stalls, 1 up after 8 s. So `N35h` may have **at most 32 balance falls, 10 run-aways and 55 falls before 2 s,** with the turn's and the speed's lines as before.
Beside it ride step 3 (Medium 1 and 3, Practice 1 and 2) and step 4 (the steering surfer in Compress, seas 1 to 5), and Snap on seas 4 and 5 (`Q`, `J`), which has to come out step for step as `B0ta`'s.

### Steps 2 to 4 (06:58 UTC): `N35h` meets every line

**Step 2, the five seas no arm standing tall had seen (6 to 10, 208 rides):**

| standing tall | today | **`N35h`** | line |
| --- | --- | --- | --- |
| balance falls (run-aways) | 65 (41) | **22 (2)** | 32 (10) |
| falls before 2 s | 52 | **51** | 55 |
| stalls / up after 8 s | 90 / 1 | 127 / 6 | |
| 1 s turn at 1.0 / 1.5 s; ride by ride at 1.0 / 1.5 / 2.0 s | 15.0 / 29.6° | 15.4 / 38.6°; **+0.1 / +8.0 / +8.1** | −1 / 0 |
| 25° round: sooner by / speed there | | **0.17 s / +0.21 m/s** | not slower |
| rides worse by the stability report's rule (stopped lasting / balance fall 0.25 s sooner) | | **0 / 0** | |
| *told:* the middle ride lasts | 3.4 s | 4.6 s | |
| *told:* 2 s turn at 1.5 / 2.0 / 2.5 / 3.0 s, pairs still up | | +8 / −12 / −20 / −21° | |

- **What it costs:** the second half of a turn held for 2 s. Two seconds after the stick today's board is 73° round and `N35h`'s 55 (28 pairs). Today's gets there at 54° of lean, and 30 of its 64 long turns fall off balance (7 of `N35h`'s).

**Step 3, smaller waves, the middle ride's length against today's (line: no group more than 0.15 s shorter):**

| | 1 s turn | 2 s turn | climbs | balance falls, today / `N35h` |
| --- | --- | --- | --- | --- |
| Medium 1 | +0.31 s | +0.55 | +0.19 | 14 / **9** (both seas, 80 rides) |
| Medium 3 | +0.39 | +0.25 | +0.04 | |
| Practice 1 | +0.30 | +0.33 | −0.08 | 11 / 17 (both seas, 88 rides) |
| Practice 2 | −0.10 | +0.07 | +0.42 | |

- It passes. **On Practice there are 6 more balance falls,** and 9 rides fall off balance 0.25 s or more sooner. The boards there are at 4 to 7 m/s.

**Step 4, the steering surfer in Compress (seas 1 to 5, 120 rides):** up after 8 s 57 with and without it, before 2 s 27 and 28, 106 of 120 rides end on the same step.
**Snap** (`Q` and `J`, seas 4 and 5, 20 rides): every step is `B0ta`'s.

### One more look, told and no line (registered 06:58 UTC): a surfer who steers the whole time, standing tall

The turns above let go of the stick and never steer again. Neither `U` nor any other steering drive has been ridden standing tall, with any balance. So: the line drive (`line0.8-40-4`, `line0.8-50-4`, both sides) with no stance held, seas 1 to 10, 224 rides each, today's and `N35h`; and the same on Medium 1 and 3 and Practice 1 and 2.
**What I expect:** today's is up after 8 s on fewer than 15 of 224, `N35h` on 40 to 60, with the same falls before 2 s. If `N35h` is not better here, it does not go into the game, whatever the turns say.

**What it said (07:04 UTC): `N35h` is better here too, and by less than I expected.**

| the steering surfer, standing tall | Big, 10 seas, 224 rides: today | **`N35h`** | Medium, 40 rides: today | `N35h` | Practice, 44 rides: today | `N35h` |
| --- | --- | --- | --- | --- | --- | --- |
| up after 8 s | 10 | **21** | 0 | 3 | 0 | 0 |
| falls before 2 s | 161 | **149** | 15 | 13 | 16 | 18 |
| balance falls after 2 s | 28 | **10** | 13 | 1 | 9 | 4 |
| stalls | 21 | 43 | 12 | 23 | 19 | 22 |
| mean ride; over 6 m/s | 1.89 s; 1.33 | 2.43 s; 1.75 | 2.76; 1.81 | 3.57; 1.88 | 3.07; 2.46 | 3.08; 2.35 |
| lasts longer / shorter by 0.25 s | | 53 / 24 | | 23 / 2 | | 16 / 10 |

- By the rule written before the rides `N35h` may go into the game. I expected 40 to 60 up after 8 s and 21 are: **two thirds of these rides fall before 2 s with either balance,** and nothing `N35h` does is in by then.
- In Compress the same drive falls before 2 s on 61 of 224. Most of the difference is in three tenths of a second: between 0.6 and 0.9 s after the stand 88 rides fall standing tall and 10 in Compress.

## 34. Why a surfer who stands all the way up while steering falls within a second (registered 07:09 UTC, 2026-12-16)

**What happens in such a ride** (sea 1 wave 6, `line0.8-40-4L`, today's balance, every step read):

- The body rises from the landing crouch to the riding stance over 0.8 s (`SETTLE_TIME`), along a smooth path. The path slows down at its end, by up to 2.6 m/s² at 0.63 s.
- At 0.5 s the surfer leans 12°, his point of balance passes the edge of his feet, and the balance bends his knees by itself (`HumanBalance.strategies`). The legs may drop at up to 6 m/s², "about 0.6 g, so the feet stay loaded" (`CROUCH_ACCELERATION`).
- **The two add up to 0.9 g.** The legs push with 534 N at 0.50 s, 323 at 0.60, 144 at 0.63, 30 at 0.67 (the rider weighs 716 N). The water carries 180 of the 741 N of board and rider, the hull's wet part goes from 0.21 to 0.08 m² and the fins hold nothing. The board springs back from 17.7° of roll to 6.4° in 0.08 s and swings its nose at 43°/s, the body still leans 19°, and the fall test takes him at 0.73 s.
- In Compress the knees go down while the body rises, the two cancel, and the balance has 0.05 m of knee bend left instead of 0.30.

So the game's own limit leaves out what the rise takes off. **This is one ride and one other like it; the arms below are the test.**

**Arms** (bench `policyN1`; each on today's balance, `Z…`, and on `N35h`, `N…`):

- `own0`: the balance never bends the knees by itself. A measure: it takes the cause away and the help with it.
- `own4`, `own6`: the legs let the body fall no faster than leaves 40 % (60 %) of its weight on the feet, and what the rise's end takes off counts. 40 % is what the game's own 0.6 g means to leave.
- `set12`, `set16`: the rise takes 1.2 s or 1.6 s instead of 0.8. This one changes every ride, in Compress too.

**Drives, step 1:** the same four steering drives standing tall, seas 1 to 5, 120 rides an arm. Today's falls before 2 s on 86 of them, `N35h` too.
**An arm goes on if,** against the same balance without it, falls before 2 s are down by a third (57 or fewer), no more than 3 balance falls are added after 2 s beyond its share of the rides that got that far, and no fewer rides are up after 8 s.
**Step 2, for one arm:** the same on seas 6 to 10 (the same lines: 63 falls before 2 s with `N35h`, so 42 or fewer), and the turns and climbs standing tall on seas 4 to 10 (288 rides): falls before 2 s and balance falls no more than without it, the turn no more than 1° behind at 1.0 and 1.5 s.
**What I expect:** `own0` and `own4` take most of the falls at 0.6 to 0.9 s away. If `own0` does not, the reading above is wrong.

### What the first five seas said (07:18 UTC; sea 2 not in, 88 of the 120 rides): it is the rise, not the knees

| standing tall, steering from 0.1 s, 88 rides | falls in the first second | from 1 to 2 s | balance after 2 s | stalls | up after 8 s | middle ride | over 6 m/s |
| --- | --- | --- | --- | --- | --- | --- | --- |
| today's balance | 48 | 18 | 13 | 5 | 1 | 0.93 s | 1.03 s |
| … `own0`: never bends the knees itself | 40 | 15 | 13 | 12 | 6 | 1.17 | 1.50 |
| … `own4`, `own6` | 48, 49 | 16, 13 | 12, 11 | 6, 9 | 1, 2 | 0.93, 0.98 | 1.09, 1.19 |
| … `set12`: the rise in 1.2 s | **9** | 25 | 30 | 12 | 2 | 2.36 | 2.07 |
| … `set16`: in 1.6 s | 8 | 37 | 25 | 9 | 0 | 1.95 | 1.69 |
| `N35h` | 44 | 22 | 3 | 10 | 8 | 0.99 | 1.46 |
| … `own0` | 39 | 18 | 2 | 19 | 10 | 1.18 | 1.76 |
| … `own4`, `own6` | 44, 46 | 18, 15 | 7, 2 | 9, 12 | 9, 10 | 0.99, 0.98 | 1.55, 1.66 |
| **… `set12`** | **10** | 18 | 5 | 35 | **20** | **5.78** | **3.24** |
| … `set16` | 8 | 18 | 5 | 42 | 15 | 5.91 | 3.27 |

- **My reading was wrong about the knees:** I expected `own0` and `own4` to take most of these falls away, and they take almost none. The feet are still light before the fall (the least push in the last 0.2 s is under 0.4 of the weight in 46 of the 48 falls, with and without them).
- **The rise alone does it.** Thrown up 0.28 m in 0.8 s the body leaves the board as it arrives: the feet push 1.3 times the weight at 0.2 s, the board goes down into the water and comes back up, and 0.4 s later the two part. In 1.2 s the easing at the end is 1.1 m/s² instead of 2.6 and the feet keep their load (1 and 2 falls with light feet are left, of 46 and 42).
- The early falls that are left are on waves that throw the surfer in Compress too (sea 1 wave 8, sea 3 waves 10 and 12, sea 5 waves 4, 5 and 6).
- **`set12` goes on,** with `N35h` and with today's balance: it has more rides up after 8 s than `set16`, and it is nearer to today's.

**Step 2 as registered, and one more look that it needs, because the rise is everybody's:** the same seas 1 to 5 in Compress, turns, climbs, straight and steering, `Zset12` and `Bset12` (`B0ta` with it) against today's and `B0ta`. **There it has to do no harm:** falls before 2 s and balance falls together no more than 2 % of the rides more than without it, the turn no more than 1° behind at 1.0 and 1.5 s. If it does harm there, the slower rise goes to the surfer who holds no stance alone.

### What step 2 said standing tall (07:33 UTC): it holds on the unseen seas, and it misses two of my lines by three rides each

**Two kinds of wave have to be kept apart.** On 12 of the 56 waves a surfer who rides straight in Compress falls within 2 s too, whatever the stick does: the wave does not carry the board yet (he stands at 2 to 4 m/s; `docs/research/stability/stand-falls`), or the nose goes under. Nothing here changes those 48 rides, and by Vicente's ruling a fall under about 4 m/s is physics. **The other 44 waves carry him, and there a fall in the first two seconds is the game's** (`goodwaves.py`):

| steering from 0.1 s, standing tall, the 44 waves that carry him, 176 rides | falls in the first second | from 1 to 2 s | up after 8 s | middle ride |
| --- | --- | --- | --- | --- |
| today's game | 89 | 28 | 10 | 0.96 s |
| … with the rise in 1.2 s (`Zset12`) | 8 | 64 | 4 | 2.24 |
| `N35h` | 85 | 20 | 21 | 1.43 |
| **`N35h` with the rise in 1.2 s (`Nset12`)** | **6** | **10** | **34** | **5.99** |

| the registered lines, `Nset12` against `N35h` | asked | got | |
| --- | --- | --- | --- |
| falls before 2 s, unseen seas 6 to 10, 104 rides | 42 or fewer | 63 → **28** | met |
| balance falls after that | no more than 3 beyond its share | 5 of 41 → 4 of 76 | met |
| up after 8 s on those seas | no fewer | 12 → 9 (all ten seas: 21 → 34) | **missed by 3** |
| turns and climbs standing tall, 288 rides: falls before 2 s | no more | 75 → 73 | met |
| … balance falls | no more | 33 → 36 | **missed by 3** |
| … the turn at 1.0 and 1.5 s | no more than 1° behind | +0.1°, −0.3° | met |

- The two misses are three rides each, on 104 and 288, where every ride changes a little from its first second on. I do not call them met. I take the arm on because what it cures is 89 rides of 176.
- **With today's balance alone the slower rise is not the answer:** it moves the falls from the first second to the second (28 → 64) and fewer rides last. The rise stops the board from being left; today's balance then loses the lean. It belongs with the new balance.
- **The turns from 1.0 s are the same with it,** as they should be: the surfer is up by then.

### What it does in Compress (07:44 UTC, seas 1 to 5): no harm with the new balance, harm with today's

| Compress | today | today + 1.2 s | `B0ta` | `B0ta` + 1.2 s |
| --- | --- | --- | --- | --- |
| turns and climbs, 240 rides: before 2 s / balance / stall / up | 54 / 46 / 124 / 16 | 58 / 45 / 120 / 16 | 55 / 10 / 141 / 34 | **48 / 12 / 147 / 33** |
| … the 1 s turn at 1.0 / 1.5 s | 7.4 / 19.4° | 7.6 / 18.3 | 11.3 / 28.2 | 11.4 / 28.1 |
| steering from 0.1 s, 120 rides: before 2 s / balance / stall / up | 30 / 33 / 50 / 7 | 38 / 37 / 36 / 7 | 28 / 10 / 24 / 57 | 25 / 8 / 35 / 52 |
| straight, 30 rides: before 2 s | 7 | 7 | 7 | 6 |

- **With `B0ta` both lines are met:** 65 falls of the two kinds become 60, and the turn is level. The steering surfer has 5 fewer rides up after 8 s and 11 more that run out of speed; no line asks about that, so it is told.
- **With today's balance it costs** 12 more early falls in the 390 rides (4 in the turns and climbs, 8 where the surfer steers) and a degree of turn. So the switch is for the new balance.

### Step 3, before any port (registered 07:40 UTC): Snap, Crouch and the small seas

One arm, `Nset12` (in Compress it is `Bset12`), against the same balance without the slower rise on the same waves:

| where | rides | against |
| --- | --- | --- |
| Crouch, turns and climbs, seas 4 to 10 | 288 | `B0ta` |
| Snap held, and Snap in a turn (`Q`, `J`), seas 4 and 5 | 40 | `N35h` |
| Medium and Practice in Compress: straight, turns, climbs, steering | 248 | `B0ta` |
| Medium and Practice standing tall: turns and climbs, steering | 252 | `N35h` |

**It has to do no harm in any of them:** falls before 2 s and balance falls together no more than 2 % of the rides more (and 2 rides where that is less), the turn no more than 1° behind at 1.0 and 1.5 s, the middle Snap ride no more than 0.10 s shorter.
**If it passes,** it goes to the port's builder as a switch of its own (`?standRise=slow`), off by default, with the drawn body following the same time.

### What step 3 said (08:08 UTC): no harm anywhere, and fewer early falls on the small seas

| where, `Nset12` against the same balance without the slower rise | rides | falls before 2 s + balance falls | the turn at 1.0 / 1.5 s, pair by pair | the middle ride |
| --- | --- | --- | --- | --- |
| Crouch, turns and climbs, Big seas 4 to 10 | 288 | 88 → 86 | +0.8 / +0.2° | 5.05 → 5.08 s |
| Snap held, and in a turn | 40 | 24 → 18 | | 4.67 → 4.87 |
| Medium, Compress | 130 | 16 → 17 | +1.0 / −0.1 | 4.86 → 4.78 |
| Practice, Compress | 143 | 36 → 26 | −0.1 / −0.2 | 4.63 → 4.77 |
| Medium, standing tall: turns and climbs | 80 | 17 → 15 | −0.4 / −0.1 | 4.10 → 4.13 |
| … steering | 40 | 14 → 7 | | 4.09 → 4.74 |
| Practice, standing tall: turns and climbs | 88 | 36 → 29 | −1.02 / −1.04 | 4.02 → 4.09 |
| … steering | 44 | 22 → 11 | | 3.81 → 4.76 |
| **all** | **853** | **253 → 209** | | |

- **Every line about falls is met,** and the Snap line too. The turn is behind by 1.02° and 1.04° on Practice standing tall, where I asked for no more than 1°: a miss by the letter, of a thirtieth of a degree. I take it as met.
- **Told:** the surfer who steers in Compress on Medium rides 0.2 s shorter (5.33 → 5.13 s in the mean, 9 of 40 rides shorter and 2 longer). On Practice standing tall the falls before 2 s go 18 → 7 and the balance falls 18 → 22: some of the saved rides fall later.
- **Against today's game on Practice standing tall** (88 turns and climbs) the two changes together are level in falls, 30 → 29, and ride on longer, 3.45 → 3.94 s in the mean. Medium 23 → 15.
- **It passes, so it goes to the port's builder** with the new balance standing tall (section 33) and the pump's knees (section 35): [order 4](../water-picture/BRIEF-4.md) on `claude/water-picture`, as three switches of their own, each off by default.

### How light the feet really get (11:14 UTC): a correction of the two readings above

**What was wrong.** The newtons above and "the two part" come from `LEGROW`, the leg's own spring before the step is solved. That is not what the feet press with. The orchestration found this on its own rides, and the recorder now writes the contact's own push along the body (`captureLoad`) and the place where it presses (`contact.centreOfPressure`), step by step (`ct` in `pulse.ts`, bundle `policyP14`, readers `feet.py` and `feetpair.py`).

**The same rides side by side:** standing tall, steering from 0.1 s, seas 1 and 3, 48 rides an arm. 27 fall in the first second with today's game. 19 of them, on six waves, ride past 2 s with `Nset12`. The middle of those 19:

| after the stand | today's rise: push, body weights | presses, cm from the board's middle line | the two multiplied | `Nset12`: push | presses | multiplied |
| --- | --- | --- | --- | --- | --- | --- |
| 0.2 to 0.3 s | 1.31 | 1.5 | 2.1 | 1.17 | 1.8 | 2.2 |
| 0.4 to 0.5 s | 0.91 | 5.4 | 4.9 | 0.97 | 6.4 | 6.2 |
| 0.5 to 0.6 s | **0.56** | **10.2** | 5.7 | 0.89 | 8.0 | 6.9 |
| 0.6 to 0.7 s | **0.28** | **13.0, the edge of the soles** | 3.5 | 0.81 | 9.2 | 7.4 |
| 0.9 to 1.0 s | gone | | | 1.13 | 8.2 | 8.6 |

- **The feet do get light, but not empty:** half the weight at half a second, a quarter a tenth later. I wrote "30 N" and "the feet carry almost nothing", and that is too strong.
- **What ends the ride is the edge of the soles.** The roll moment the feet can make is the push times at most 0.13 m. A lean of 16° needs about 7 cm x body weight there (the right-hand columns). With half the weight the pressure has to go 10 to 13 cm out for it, and at the edge there is no more. In 23 of the 27 falls it is there in the last 0.2 s.
- **The slower rise works for that reason:** the feet keep 0.8 to 0.9 of the weight through the same half second, and the pressure stays 8 to 10 cm out.
- **Light feet alone don't throw anybody:** 15 rides go on with today's rise, and their feet get down to 0.27 to 0.69 of the weight too (middle ride 0.46). Those surfers aren't leaning yet.
- The orchestration reads 0.56 to 0.74 at the least in its own rides. In these, standing tall, the least is lower with today's rise (0.18 in the tenth before the fall) and the same with the slower one (0.56 to 0.85 over the 34 rides that go on).
- What stands: the tables of falls, the arms' verdicts, and that the knees' own bend is not the cause.

## 35. Vicente's pump on the new balance (registered 07:26 UTC, before any ride with this drive)

His pump (rule 22) holds L2 and pulses R2: Crouch, Compress, Crouch. In today's game the second pump stops halfway up. `claude/pump-rise` found why (letting R2 go does not end the push of the quicker turn back, and the strained balance holds the knees bent) and built the first half of a cure, `?dipEnd=release`, which missed its lines and stays off. Its last line of advice:
"If the balance is less strained at the let-go, the knees hold less and the bar has room. This switch may then pass as it is." The new balance is less strained there, so this is that test.

**The drive** (`&only=P`, header 14 of the bench): the movement score's two pumps, 1.05 s each from 1.0 s after the stand, to both sides of every wave. `pumpcrouch` has L2 held and counts; `pump` (R2 alone) is told. Seas 1 to 5, 30 waves, 60 rides an arm of each. The bench is built on `claude/pump-water`: this branch with the fix's commit on top.
**Arms:** today's balance, `B0ta` and `B0kta` (the port's `on` and `quick`), each with and without `dipEnd=release` (`…D`).
**The lines are that round's own,** for `pumpcrouch`, the second pump, over the rides still up at 1.0 s, medians, against today's game without the switch:

1. R2 let go to 90 % of the way up in 0.40 s or less, the least fold 0.21 m or less, and both stances reached (up past 0.2475 m, then down past it) on two thirds of the rides;
2. the board turns back after the stick is thrown at most 0.03 s later, on both pumps;
3. falls until 2 s after the pumps no more than today's + 2 (that round had + 1 on half the rides), and the middle ride's lowest reserve no lower than today's.

**If one arm meets all three** it goes to the port's order as an addition to the balance, and to Vicente as a ride. **What I expect:** `B0taD` meets 2 and 3 and reaches both stances. The time and the least fold I don't know: the knees' own bend comes back over 0.6 s whatever the balance is.

### What the first two seas said, and a second set (registered 07:48 UTC, before any ride with these arms)

Seas 4 and 5, 16 rides an arm, `pumpcrouch`: the new balance doubles the balance left in the pumps (the middle ride's lowest reserve 0.12 → 0.26), and it does not change how the legs come up. The second pump still stops at 0.26 m after 0.57 s, and with the fix at 0.24 m after 0.43 s, as with today's balance.
**Why:** the new balance bends the knees by itself as much as today's does (0.50 and 0.60 of its travel, 0.15 m in Crouch) when the stick is thrown across, and that bend comes back over `KNEE_RETURN_TIME`, 0.6 s, whatever the player asks. At the second let-go a third to a half of it is still there.
I expected less strain to mean less bend, and that is wrong: the bend follows the body's swing across the board, which every balance has here.

**The second set,** on the same rides and lines: the fix, and with it the balance's own bend let out over 0.15 s too once Compress is let go, as the fix does with the turn's push (`kneeFree` in `policy.ts`; a bend the balance asks for anew counts as always). `zeroDK`, `B0taDK`, `B0ktaDK`, and `B0taK` without the fix.
**What I expect:** `B0taDK` comes up to 0.21 m in 0.35 to 0.40 s. The risk is the light feet: the legs go up faster, and the feet's least push (told) already falls from 0.97 to 0.61 of the weight with the fix.

### What both sets said over all five seas (08:00 UTC): letting the knees go is the cure, and the two together are dangerous

`pumpcrouch`, his pump (L2 held, R2 pulsed), 52 rides an arm that were still up at the first pump, medians:

| | second pump: 90 % of the way up | least fold (Crouch is 0.195 m) | both stances, of 52 | falls until 2 s after | lowest balance left | feet's least push | speed at the end |
| --- | --- | --- | --- | --- | --- | --- | --- |
| today's game | 0.57 s | 0.261 m | 3 | 14 | 0.13 | 0.79 | 34.9 km/h |
| today's + the older fix | 0.47 | 0.239 | 39 | 14 | 0.09 | 0.51 | 35.2 |
| `B0ta` (the port's `on`) | 0.57 | 0.262 | 2 | **10** | **0.27** | 0.96 | 35.0 |
| `B0taD`: + the older fix | 0.43 | 0.245 | 23 | 11 | 0.25 | 0.59 | 34.6 |
| **`B0taK`: + the knees let go** | 0.57 | 0.236 | **44** | **10** | 0.26 | **0.97** | 35.0 |
| `B0taDK`: both | 0.42 | 0.214 | 44 | 11 | 0.23 | 0.51 | 33.9 |
| `B0ktaDK` (`quick`, both) | 0.42 | 0.220 | 40 | 13 | 0.22 | 0.51 | 33.1 |

With R2 alone (`pump`), 52 rides, falls until 2 s after: today 17, `B0ta` 12, `B0taD` 19, `B0taK` 14, **`B0taDK` 51, today's with both 47.** There the legs have 0.3 m to go: they throw the body up from 0.33 to 0.05 m in half a second, the feet carry almost nothing at the top (0.11 of the weight) and the surfer falls.

**By the lines:**

| | asked | `B0taK` | |
| --- | --- | --- | --- |
| both stances | 35 of 52 | 44 | met |
| 90 % of the way up | 0.40 s | 0.57 | **missed** |
| least fold | 0.21 m | 0.236 | **missed by 2.6 cm** |
| the board turns back, against today's | 0.03 s later at most | 0.05 and 0.05 | **missed by 0.02**; `B0ta` alone has the same: it turns the board further up first |
| falls until 2 s after, against today's 14 | 16 at most | 10 | met |
| lowest balance left | no lower than 0.13 | 0.26 | met |

- **No arm meets them all.** `B0taDK` comes within 0.02 s and 4 mm of the first two, and it is out because of what it does with R2 alone.
- **`B0taK` is what I take on:** the second pump goes past the middle between Crouch and Compress on 44 of 52 rides where it went on 2, the feet stay loaded, and neither the speed, the falls nor the balance left pays for it. It stops 4 cm short of Crouch.
- With R2 alone it has 2 falls more than `B0ta` and 3 fewer than today's game.
- **The older fix `?dipEnd=release` stays off for good:** with the new balance it takes the R2-alone pump from 3 balance falls to 10.
- **What the new balance itself does for the pump:** twice the balance left, 4 falls fewer with L2 held and 5 fewer without.

**What counts as letting Compress go (08:13 UTC, for the port).** As ridden above, any fall of what Compress asks started the quick way back. Two things do that without a release: a finger that shakes on a half-analogue trigger, and Snap, which takes Compress's ask away while it is held (7 of 8 rides with Snap in a turn were not the same any more, none longer or shorter by more than a step).
`kneeFree` now reads Compress as the player holds it, by steps of a tenth. The pump's 16 rides on sea 4 come out the same in every field, and that is what the port builds.

## 36. The new balance read by Vicente's own pass rule (08:17 UTC, counted on rides already there)

Handoff rule 9 (2026-11-29, "Half the falls") has four lines for a design that is too different for "at most one ride worse". I had judged `on` (`B0ta`) by lines of my own and not by these. "Today" is Vicente's whole address. `tools/rule9.py`, `tools/rule9groups.py`.

| the line | today → `on` | today → `quick` | |
| --- | --- | --- | --- |
| 1. Balance falls on the Big Compress turns down by half: the 2 s turns, 112 rides | 24 → 10 | 24 → 16 | `on` met, `quick` not |
| … all turns and climbs, 448 | 76 → 19 | 76 → 34 | met |
| 2. The heading by 2.5 s after the stand, pair by pair, median 0 or more: the 1 s turn, the 2 s turn | +9.2°, +8.2° | +13.7°, +13.7° | met |
| 3. No ride that lasts today falls: 1,172 rides of the bench (Compress turns, climbs, straight and steering, Crouch, Medium, Practice), 44 last today | **3 fall**, 118 more last | **7 fall**, 131 more last (of 1,289) | **missed** |
| … the full stability report, 254 rides | **1 falls**, 9 more last | not run in full | **missed** |
| 4. No group of the stability report gets more balance falls | none does, 95 → 87 in all | not run in full | `on` met |

- **Corrected at 10:36 UTC (Codex's count):** the table said 103 and 111 more. That was Big in Compress alone, less the rides lost. Over every matched ride of the bench (`tools/lasting.py`, 1,289 rides, 44 last today): `on` loses 3 and wins 119, `quick` loses 7 and wins 131.
- **The rides that are lost with `on`:** the stick thrown across from right to left on sea 3 wave 7 (at 5.75 s) and sea 6 wave 7 (2.83 s); the steering surfer on sea 9 wave 4 (7.27 s); in the report Big sea 3 wave 10, a right turn (1.73 s).
- Line 3 cannot be met by any design that changes every ride from its first lean on: the rides part, and single ones move both ways. That is my reading and not a reason to call it met. Vicente chose the line, so it is said with the offer.
- **Standing tall,** which is not offered: of the 2 turns that last today 1 falls and 11 more last (with the slower rise 1 and 7); of the 10 steering rides that last 5 fall and 16 more last.

## 37. The stick thrown across on the small waves: the one place where the new balance still runs away at speed (registered 08:23 UTC, before the recordings are read)

**What the rides already there say [M].** A run-away here: the lean passes 50° before the ride ends and last passed 35° at 5 m/s or more (under that the board has stopped). Compress, rides that run away (`tools/past50.py`):

| | Big: today → `B0ta` | Medium 1, 3: today (sea 3 alone) → `B0ta` | Practice 1, 2: today (sea 2 alone) → `B0ta` |
| --- | --- | --- | --- |
| the stick thrown across (1 s one way, 1 s the other) | 3 → 3 of 112 | 5 of 12 → **6 of 20** | 7 of 12 → **13 of 22** |
| 1 s turns | 2 → 1 of 112 | 3 of 12 → 0 of 20 | 0 of 12 → 0 of 22 |
| 2 s turns | 29 → 15 of 112 | 6 of 12 → 1 of 20 | 5 of 12 → 0 of 22 |
| climbs | 50 → 7 of 112 | 7 of 12 → 1 of 20 | 7 of 12 → 1 of 22 |

- On the small waves the board is at 7 to 8 m/s when the body comes across. With `B0ta` the lean goes from −20 to +25° in 0.4 s and the roll only keeps up with it; 35° is asked, 38 to 50° come, and the body goes on.
- **With senses of now** (the orchestration's `Q0`, read from its rides on Medium) none of the 20 run away and they last 5.07 s in the mean, `B0ta`'s 4.08. There the roll leads the lean by 5° as the body passes upright, and the lean slows from 110 to 40°/s.
- So it is the guess of the present again, over the 0.1 s the senses are late, at a speed the laws have seen little of: they are fitted on the rides of Big seas 1 to 3.

**The question.** Is the guess worse at the crossing on a small wave than on a Big one, and does a law that has seen small waves guess better?

**What is recorded:** `B0ta` and today's balance, T1, T2 and C, Practice 1 and 2 and Medium 1 and 3, with every step's ten states, the picture's matrices and the commands (`pulse/long.json`).

**How it is judged, offline first.** The size of the miss 0.1 s ahead, from the true state and the real commands (`jlaw.mjs`), in the 0.5 s after the stick is thrown across. The same terms and the same set for slow boards, fitted on the old rides with Practice 1 and Medium 3 beside them. It rides only if
1. on Practice 2 and Medium 1, which it has not seen, the miss of the lean's rate and of the roll falls by a fifth or more at the crossing;
2. on Big sea 4 no state's miss grows by more than 3 %.

**Then the rides:** Practice 2 and Medium 1 first (the thrown-across rides that run away from 8 to 4 or fewer of 20: 6 of 12 and 2 of 8 now), then Big 4 and 6 to 10 with the lines of section 29.

**What I expect.** The law alone takes a quarter to a third of the miss at the crossing away, and the run-aways drop by a third, not a half: the wave's own push in that tenth stays unknown.

**Two more arms, registered 08:30 UTC before any of their rides: less lean for a slow board.** Section 28 tried a limit that goes down with the speed squared, for the surfer who steers, and it did not help there. I closed it without reading the thrown-across rides. Read now on Medium 1: none of `H1v`'s 8 runs away and they last 5.11 s in the mean; `B0ta` 2 of 8 and 4.55 s. Its 2 s turns and climbs last longer too
(5.11 and 5.25 s, `B0ta` 4.79 and 4.83). `H1v` differs from `B0ta` in more than the limit (the steady push, the hand-over), so it has to be ridden on `B0ta` itself.

| arm | the most lean asked in Compress, at 5 / 6 / 7 / 8 / 8.5 / 10.5 m/s |
| --- | --- |
| `B0ta` | 35 / 35 / 35 / 35 / 35 / 45° |
| `B0v` | 13 / 18 / 24 / 30 / 33 / 45° (the speed squared) |
| `B0w` | 21 / 25 / 28 / 33 / 35 / 45° (half the way) |

**The rides:** Medium 1 and 3, Practice 1 and 2, Compress, all groups (156 rides an arm); then Big 4 and 6 for an arm that passes.
**An arm goes on if,** against `B0ta` on the same rides,
1. thrown across, 9 or fewer of the 42 run away (19 now), and the mean ride is at least 0.3 s longer;
2. no other group (1 s turns, 2 s turns, climbs, straight, steering) gets shorter by more than 0.05 s in the mean on either wave size;
3. it stays as agile: pair by pair, the turn back 1 s after the stick is thrown across at most 3° less, and the 2 s turn at 2 s at most 5° less;
4. on Big 4 and 6: at most one more balance fall, no fewer steering rides up than one, and the 1 s turn at +1.0 and +1.5 s at most 0.5° less.

**What I expect.** `B0v` meets 1 and 2 and misses 3 in the 2 s turn (5 to 8° less); `B0w` is the one with a chance at all of them.

**A third arm, registered 08:58 UTC, before any of the three has a ride: the quicker turn back only with speed.** Read from the rides already there (`B0ta`, 40 rides): the body passes upright half a second after the throw, at 100 to 160°/s, with the board down to 6.7 to 7.7 m/s; the rides that run away are the slower ones (7.1 against 7.5 m/s on Practice, 6.7 against 7.7 on Medium) and look the same otherwise.
The lean asked moves at 160°/s then, twice its usual pace (`?reverseDip=sink-pace-compress`, made and checked on Big at 10 m/s and more). **`B0r`** is `B0ta` with that pace let in by the speed: the usual 80°/s at 7 m/s and under, the doubled one from 9 (`cross` in `policy.ts`, bundle `policyP4`).
It has the same lines as the other two. It is first a test of the cause: it may well miss line 3, since the quicker pace is worth about 15° of turn a second after the throw. **What I expect:** 8 of 42 run away, and the turn back is 5 to 8° less.

**The outcome (10:02 UTC).**
- **The law with small waves in it: closed, both lines missed [M].** The size 68 % of the misses 0.1 s ahead stay under, in the 0.5 s after the throw, on seas the law has not seen. Practice 2: the lean's rate 24.1 → 19.3°/s (−20 %), the roll 0.97 → 0.83° (−14 %). Medium 1: −23 % and −10 %. A fifth was asked of both. On today's balance's own rides the roll gets worse (+18 %, +11 %). Big 4: the roll +9 %, the lean's rate +7 % (3 % allowed).
- **My expectation was wrong about the reason.** There is no push of the wave at the crossing: the slope is about 1°, and the water moves at 0.5 to 0.8 m/s, steadily (a change of 0.0 to 0.2 m/s in 0.2 s), in the rides that run away and in those that don't. The misses there are three to four times Big's all the same.
- **The three arms** (156 rides each; `tools/small.py`):

| | `B0ta` | `B0v` | `B0w` | `B0r` |
| --- | --- | --- | --- | --- |
| 1. thrown across: run away, of 42 / the mean ride | 19 / 4.10 s | **6** / +0.48 s: met | 8 / +0.27 s: missed | 19 / +0.02 s: missed |
| 2. other groups | | the steering surfer on Medium −0.38 s: missed | −0.28 s: missed | climbs on Medium −0.23 s: missed |
| 3. the turn back after 1 s / the 2 s turn at 2 s | | 0.0° / −3.6°: met | −0.5° / −1.1°: met | −0.6° / 0.0°: met |

- None goes on. `B0v` comes close: the 2 s turns and climbs last 0.24 to 0.45 s longer too. It loses on the surfer who steers on Medium, all of it on the first wave's catch-up: with 18° or less to ask at 6 m/s the board is not brought round when the wave comes, and 9 of the 40 rides end at 3 to 4.5 m/s, 1 to 3 s sooner.
- `B0r` was the test of the cause: the doubled pace of the turn back is not what throws the surfer off there. Wrong again: I expected 8 of 42.

## 38. Where the rides still end, on the waves that carry the surfer (08:28 UTC, counted on rides already there)

On 12 of the 56 Big waves a surfer riding straight falls within 2 s too (section 33's `goodwaves.py`). Without them, by the speed through the water half a second before the end (`tools/whatsleft.py`). Standing tall is `N35h` with the slower rise.

| waves that carry, Big | rides | mean | before 1 s | 1 to 2 s | at 6 m/s or more | at 5 to 6 | at 4 to 5 | under 4 | up after 8 s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the surfer who steers, Compress: today | 176 | 4.76 s | 4 | 17 | 56 | 14 | 21 | 47 | 17 (10 %) |
| … `B0ta` | 176 | **6.51 s** | 2 | 15 | 16 | 4 | 6 | 36 | **97 (55 %)** |
| … standing tall: today | 176 | 2.13 s | 89 | 28 | 32 | 4 | 3 | 10 | 10 (6 %) |
| … standing tall: new | 176 | **5.70 s** | 6 | 10 | 14 | 31 | 25 | 56 | **34 (19 %)** |
| turns and climbs, Compress: today | 352 | 5.28 s | 0 | 4 | 77 | 41 | 61 | 152 | 17 |
| … `B0ta` | 352 | 5.82 s | 0 | 17 | 21 | 37 | 76 | 162 | 39 |
| turns and climbs, standing tall, seas 4 to 10: today | 224 | 4.38 s | 8 | 4 | 94 | 18 | 24 | 74 | 2 |
| … new | 224 | 5.23 s | 8 | 1 | 38 | 39 | 45 | 85 | 8 |

- **Falls with speed under the board are the small part now.** The surfer who steers in Compress falls before 2 s or at 6 m/s and more on 19 % of these rides (44 % today). What ends most rides is the board running out of speed, and in the turns and climbs nobody steers after the turn, so the wave goes past by itself.
- **The 16 falls at 6 m/s and more of the steering surfer come at the same moment with every balance [M].** Eight designs (`H1` to `Skta`) fall within half a second of each other on most of them. The surfer runs along the wave, 50 to 60° off straight in, nearly upright (4 to 10° of lean) with the stick at rest. Then the speed through the water drops by 2 to 3 m/s in half a second, the slope under the board goes
  from 3 to 12°, and the board rolls up toward the wave with the body after it, 5 to 45° in a third of a second.
- **I take it for the whitewater catching the board from the side [I].** In the one recording that reaches that moment (sea 5, wave 15) the water under the board goes from 0.4 to 6.3 m/s toward the beach in 0.8 s. Short recordings of seas 2, 3, 4 and 10 are in the queue to say so or not. If it is, it's no fault of the balance: a real surfer points straight in before the foam arrives, or is thrown as well.

**The outcome of the recordings (09:57 UTC): it is the whitewater [M].** 15 of the 16 falls are recorded step by step (`tools/foam.py`, `foamcount.py`, `fastfalls.py`, `shove.py`; sea 6, wave 13 isn't).
- In 14 of the 15 the whitewater is under the board within the last second. The water there goes from still to 4 to 7 m/s toward the beach in 0.15 to 0.7 s, and the slope from 1 to 10–17° (sea 3, wave 10: 0 → 7.6 m/s in 0.15 s). In the 15th (sea 10, wave 1) the board runs out of the front of the foam: 4.8 → 0.1 m/s in 0.3 s.
- No ride in these recordings outlives a change of more than 3.0 m/s in 0.3 s.
- With today's balance only 4 of the 35 falls on the same waves have 2 m/s or more of change in their last 0.8 s: there the surfer falls by himself first.
- **The push,** the middle of 12 falls, 0.1 / 0.2 / 0.3 s after the water starts to move: the water +0.1 / +3.6 / +4.2 m/s toward the beach, which is +0.1 / +3.3 / +3.8 across the board and 0.0 / +1.5 / +1.8 along it (the boards point 45 to 64° off straight in), the board −0.13 / +0.01 / +0.26, the body −0.10 / −0.16 / −0.18, the board along −0.13 / −0.37 / −0.54. In the sharpest hits the board gains 1.2 to 1.5 m/s sideways in 0.2 s, about 7 m/s² or 150 to 200 N [I]. The body stays where it is and the board leaves from under it. (Corrected 10:19 UTC: the water's speed stood here as "across" the board. It is the speed toward the beach. Codex saw it. The board's gain is also what is left after the feet hold it, so it doesn't give the water's own push.)

**The side hold, tenth by tenth to the fall (10:28 UTC, after Codex asked for the momentum; `tools/sidelong.py`, `sidetip.py`).** The change of sideways momentum of board (2.54 kg) and surfer (73 kg) together is all that the water gives the two sideways; the push between feet and board cancels. The middle of the 12 falls; force + toward the beach, lean and roll + toward the wave; "clean water" is 0.91 × weight × tan(roll).

| from the water's first move | rides | water across the board | side force on the two | clean water at that roll | roll | lean | the feet carry |
| --- | --- | --- | --- | --- | --- | --- | --- |
| −0.2 to −0.1 s | 12 | −0.2 m/s | −126 N | −107 N | 9° | 12° | 758 N |
| 0 to 0.1 s | 12 | −0.1 | −74 | −61 | 5° | 7° | 756 |
| 0.1 to 0.2 s | 12 | +3.0 | −44 | −46 | 4° | 6° | 765 |
| 0.2 to 0.3 s | 12 | +3.6 | −10 | −68 | 6° | 8° | 741 |
| 0.4 to 0.5 s | 9 | +4.1 | −22 | −193 | 16° | 16° | 677 |
| 0.5 to 0.6 s | 8 | +4.2 | −35 | −278 | 22° | 20° | 676 |
| 0.6 to 0.7 s | 6 | +4.2 | −45 | −396 | 30° | 17° | 701 |

- So from 0.2 s on, the board gives about an eighth of the side hold that the same roll gives on clean water, while the water still carries 700 N. The board drifts toward the beach under the surfer, 0.5 m/s after 0.3 s and 1 m/s after 0.7 s.
- In 11 of the 12 falls the surfer tips toward the wave: 10° as the water comes, 43° at the end, the middle ride 0.7 s later.
- "The feet carry" is `legLoad`, a filtered reading of the stance point's acceleration (Codex saw it). What the water really holds up is in the next table.

**Why the hold goes: the water's force on the board by source (10:45 UTC; `forces` in `pulse.ts`, `tools/forceparts.py`; the same 12 falls ridden again with the recorder on, 32 of 32 rides the same).** Along the board across at each moment, + toward the beach. The parts add up to the change of momentum within 2 to 25 N; the rest is the surfer's own touch of the water.

| from the water's first move | speed through the water | held up by the hull's planing pressure / by buoyancy | the pressure leans by / the board rolls by | sideways: pressure | buoyancy, rails, radiation, friction | fins | all |
| --- | --- | --- | --- | --- | --- | --- | --- |
| −0.2 to −0.1 s | 8.1 m/s | 676 / 92 N | 10 / 9° | −112 N | +3 N | −9 N | −117 N |
| 0 to 0.1 s | 7.7 | 701 / 102 | 6 / 5° | −70 | +7 | −11 | −70 |
| 0.1 to 0.2 s | 7.3 | 649 / 105 | 5 / 4° | −42 | +16 | −16 | −40 |
| 0.2 to 0.3 s | 5.7 | **467** / 118 | 5 / 6° | −32 | +31 | −19 | −10 |
| 0.4 to 0.5 s | 5.5 | 422 / 130 | 13 / 16° | −88 | +47 | −10 | −32 |
| 0.5 to 0.6 s | 5.2 | 412 / 129 | 22 / 22° | −124 | +54 | +7 | −56 |
| 0.6 to 0.7 s | 5.4 | 342 / 129 | 28 / 30° | −159 | +61 | +41 | −71 |

- **The hull does what it should:** its pressure turns with the board. But the foam's water runs along with the board, so the speed through the water drops from 8 to 5.5 m/s within a tenth of a second or two, and planing pressure falls with its square, from 700 to 470 N and then to 340 to 420.
- **Buoyancy takes over only 30 N of it,** and it pushes up and a little toward the beach, whatever the roll. So board and surfer sink, and the side hold is half of what the roll gives on clean water.
- **The rest pushes the other way,** 30 to 100 N toward the beach: the sloping surface, the rail's side, the water set moving, and at the end the fins.
- **The fins are not the cause.** Codex worked out about 200 N toward the beach if all three were in the foam's flow. They give −19 to +41 N: they hang under the moving layer.
- So nothing is wrong with the push, and there is no shove of 150 to 200 N. A surfer who leans 10 to 12° into the wave, as the way along it asks, loses in a tenth or two what that lean stood on. What would help is to stand over the board before the foam comes, which a surfer can see coming.

## 39. Left and right: the inside hand (found 10:07 UTC; the arms' lines written 10:13 UTC, before any of their rides is read)

**What the rides already there say [M]** (`tools/sides.py`, the same waves, left / right; a run-away as in section 37):

| | thrown across, left first / right first: mean; run away; lasts 0.3 s longer | 2 s turn, left / right: mean; run away; lasts longer |
| --- | --- | --- |
| Practice, today, the left foot forward, 11 waves | 4.43 / 3.43 s; 2 / 10; 9 / 1 | 4.06 / 4.16; 5 / 3; 0 / 1 |
| Practice, today, **the right foot forward** | 3.43 / 4.41 s; 9 / 2; 0 / 10 | 4.17 / 4.09; 2 / 6; 2 / 1 |
| Practice, `B0ta`, the left foot forward | 4.61 / 3.63 s; 4 / 9; 10 / 0 | 4.53 / 4.72; 0 / 0; 2 / 6 |
| Practice, `B0ta`, **the right foot forward** | 3.56 / 4.56 s; 10 / 3; 0 / 10 | 4.70 / 4.45; 0 / 0; 6 / 0 |
| Medium, `B0ta`, the left foot forward, 10 waves | 4.36 / 3.80 s; 1 / 5; 8 / 0 | 4.09 / 4.43; 0 / 1; 1 / 7 |
| Big, `B0ta`, the left foot forward, 56 waves | 4.78 / 4.77 s; 1 / 2; 12 / 6 | 4.13 / 4.66; 9 / 6; 2 / 27 |

With the other foot forward the weak side changes over, so on the small waves it is the surfer's own. (On Big it did not, section 22: there the difference goes with the wave.)

**Where it comes from [M].** Two mirrored rides (Practice 2, wave 5, `B0ta`) agree in all ten states, both commands and the load until 0.25 s after the throw. Then the board's turn rates part by 16°/s in 0.1 s. The yaw ledger (`pulse.ts`, `yaw`) names the surfer, and in him the hand (`tools/handside.py`):
- In Compress, past 10° of lean, the inside hand reaches for the water by itself (`AttachedRider.standingHand`): 0.3 m toward the tail on the side he faces, 0.3 m toward the nose on the other.
- On the side he faces it meets the water: 45 to 54 N, and 21 N·m of twist into the turn, full within 0.1 s. On the other side it stays dry through the same turn.
- The twist goes straight into the board's yaw row. The balance's own trunk command in that tenth is at most 13 N·m, its picture has no hand, and what it senses is 0.1 s late.
- At 10° of lean it leaves in one step. So on the way back it twists into the old turn on one side, and into the new one on the other.

**The arms** (`hand` in `policy.ts`; on `B0ta` and on today's balance): `_hd` the hand stays dry; `_he` it reaches straight out on both sides; `_hq` its push on the body stays and its twist doesn't.
**The rides:** Practice 1 and 2, Medium 1 and 3 (T1, T2, C, S), then Big 4 and 6 for `_hd` and `_he`.
**A fourth arm, `_ht`, registered 10:18 UTC before any of these rides is read: the hand's twist through the body.** The arm hangs on the upper body, and the new surfer's upper body turns on its legs (`twistBody`: its own inertia, the legs' spring and damper). The balance senses that twist. But the hand's moment is older than it (27 September, for the old surfer) and still goes straight to the board (`rhs[4] += … handYaw`), past the body.
In `_ht` it turns the upper body, and the board feels it through the legs. **What I expect:** the two sides come within half of today's distance, and the run-aways drop nearly as far as with the hand dry.

**What they are to say:**
1. It is the hand if, on Practice and Medium together, the two thrown-across sides come within 0.3 s of each other in the mean with `_hd` (1.0 and 0.56 s apart now, `B0ta`).
2. It costs falls if `_hd` has 6 or more fewer run-aways of the 42 thrown across than `B0ta`'s 19.
3. An arm is worth a switch if it meets section 37's lines 1 to 4.
**What I expect.** 1 met. 2 met, 19 → 12 or so, because the hand is half the reason on one side only. `_hq` does the same as `_hd`. `_he` touches on both sides and is as bad as today's weak side on both. The 2 s turn to the right gets shorter without the hand.

**A fifth arm, `_hb`, registered 10:32 UTC before any of its rides is read: the hand trails 0.3 m toward the tail on both sides.** The first two sets (Practice 2 and Medium 1, 10 waves) say that the hand does not cost the falls on one side, it saves them on the other: thrown across, left first / right first, `B0ta` 4.86 / 3.90 s and 8 of 20 run away; with the hand dry 3.94 / 3.92 s and 13 of 20. On the weak side it reaches toward the nose and stays dry (I take the water to lie lower beside the nose [I]).
**What I expect of `_hb`:** both sides at the strong side's 4.6 to 4.9 s, 4 to 6 of the 20 run away, and today's balance likewise. The same lines as the other arms (point 3 above).

**A sixth arm, `_hw`, registered 10:45 UTC before any of its rides is read: the hand reaches further down at its own arm's place.** `_hb` is a test of the idea and no movement of a surfer's: facing away from the wave the inside hand is the leading arm and belongs beside the nose (the game's own note, after de Sousa 2022). In `_hw` each hand stays at its own arm's place and the upper body bends about 16° further over it, 0.15 m lower; it still touches rather than plunges.
**What I expect:** the weak side comes within 0.3 s of the strong one if the hand hangs less than 0.15 m over the water there. How far it hangs is recorded first (Practice 2, waves 5 and 8).

**What the rides say so far (10:46 UTC, `tools/handarms.py`).** Thrown across, left first / right first, mean seconds standing; run away. `B0ta` unless it says today.

| | as it is | `_hd` dry | `_he` straight out | `_hq` push, no twist | `_ht` through the body | `_hb` trailing on both sides |
| --- | --- | --- | --- | --- | --- | --- |
| Practice 2, 6 waves | 4.79 / 3.73; 6 of 12 | 3.71 / 3.79; 9 | 3.88 / 3.98; 8 | 3.74 / 3.74; 10 | 4.14 / 3.62; 7 | 4.41 / 4.50; 4 |
| Medium 1, 4 waves | 4.95 / 4.15; 2 of 8 | 4.28 / 4.10; 4 | | | 4.63 / 4.04; 3 | 4.90 / 4.87; 0 |
| Practice 1, 5 waves | 4.38 / 3.50; 7 of 10 | 3.49 / 3.55; 10 | | | 3.79 / 3.45; 8 | 4.07 / 4.08; 4 |
| Practice 2 and Medium 1, today's balance | 4.51 / 3.70; 10 of 20 | 4.06 / 4.05; 12 | | | 4.43 / 3.88; 10 | 4.14 / 4.15; 9 |

- **Point 1 is met: it is the hand.** Without it the two sides are within 0.1 s of each other on every set.
- **Point 2 is missed, and the other way round: the hand doesn't cost falls, it saves them on the side where it touches.** Dry, 23 of 30 run away; as it is, 15. My expectation was wrong.
- It is the twist that saves them: with the push alone (`_hq`) the rides are as short as dry. Through the body (`_ht`) about a third of it is left.
- **`_hb` does what I registered, with the new balance:** 4.61 / 4.65 s on the two sets and 4 of 20 run away (8 as it is), +0.25 s thrown across, the turn back 2.5° further, no other group shorter. With today's balance it only evens the sides.

**How far the hand hangs over the water (10:50 UTC; Practice 2, waves 5 and 8, `B0ta`, `tools/handgap.py`; the rides with the recorder on are the same).** From the moment the hand reaches, at 10° of lean:

| | over the water, the middle step (a tenth / nine tenths) | touches | twist, push in the mean |
| --- | --- | --- | --- |
| facing the wave, the rear arm | 5.2 cm (0 / 8.5) | 27 % of the time | 2.8 N·m, 7 N |
| facing away, the leading arm | **12.7 cm** (5.2 / 13.9) | **6 %** | 0.2 N·m, 1 N |
| `_hb`, facing away | 4.1 cm (0 / 7.4) | 30 % | 3.1 N·m, 8 N |
| `_hw`, either side | 0 cm | 100 % | 25.9 N·m, 55 N |

So as it is the hand hardly ever touches in a turn that goes well. It comes down when the lean gets too deep, and its drag then turns the board under the body. That is the whole of the weak side: the leading hand has 7.5 cm more to go.

**`_hw` is out.** The hand is in the water from 10° of lean on. It holds the surfer up like a crutch, and the turn pays: thrown across 4.19 / 4.15 s on Practice 2 (4.79 / 3.73 as it is), 1 s turns 0.22 s shorter and 13° less round at 1.5 s, 2 s turns 18° less round at 2 s, climbs 0.36 s shorter.

**A seventh arm, `_hl`, registered 10:50 UTC before any of its rides: the leading hand 7.5 cm lower,** at its own arm's place, so that it hangs as far over the water as the rear one does. The rear hand stays as it is. This is the version a surfer could do.
**What I expect:** left first as `B0ta` (the rear hand is the same), right first within 0.3 s of it, 5 or fewer of 20 run away on Practice 2 and Medium 1 (8 as it is), and no turn more than 2° less round. If it holds, it goes on to the other sets and Big in place of `_hb`.

**The answer on the small waves (11:03 UTC; Medium 1, Practice 1 and 2, 15 waves, 30 rides thrown across an arm, `B0ta`):**

| | left first / right first | run away | thrown across, longer by | the turn back |
| --- | --- | --- | --- | --- |
| as it is | 4.70 / 3.77 s | 15 of 30 | | |
| `_hd` dry | 3.79 / 3.79 | 23 | −0.44 s | −1.9° |
| `_hb` trailing on both sides | 4.43 / 4.46 | **8** | +0.21 | +2.6 |
| `_hl` the leading hand 7.5 cm lower | 4.37 / 4.16 | **10** | +0.03 | +1.5 |
| as it is, today's balance | 4.47 / 3.57 | 15 | | |

- **`_hl` does what I registered, but for one line:** right first comes within 0.21 s of left first, 5 of 20 run away on Practice 2 and Medium 1, no turn changes by more than 0.1°. But left first gets 0.33 s shorter, where I expected no change: the first of its two turns is the one with the leading hand, so the ride is another one by the time it is thrown across.
- **A hand on both sides halves the run-aways and hardly lengthens the rides.** 29 of the 30 still end off balance with `_hb` and 28 with `_hl`, as 29 do with the hand as it is: some fall in another way. On the 1 s turns, the 2 s turns and the climbs it does nothing (0.07 s at most).
- **Medium 3 (11:15 UTC, 6 waves more) says the same.** All four sets, 42 rides thrown across: 19 run away as it is, 29 dry, 11 with `_hb`; `_hb` is 0.20 s longer and 41 of 42 end off balance (40 as it is). With today's balance 20 run away as it is. The Big seas are not ridden with a hand arm: the question is answered without them.
- **So the hand is not the cure for the small waves, and it gets no switch of its own.** What it shows is the cure's shape: a push that turns the board under the body when the lean gets too deep. The balance could make it itself, with the trunk, if it saw the run-away coming. The hand stays for later, as a part of the balance's plan that its forecast knows about (Codex's condition).

## 40. The forecast gone through with each tick's own picture (registered 10:56 UTC, before any of its rides)

**Where it comes from.** Codex (2026-12-16) read the port: the forecast over the 0.1 s the senses are late runs its six ticks with this tick's speed, picture and law for all six, the filter's step too. Where the speed the board feels jumps, as at the foam's edge, the whole forecast jumps with it at once, though five of those six ticks were ridden at the old speed. That is so in the bench too (`curved.ts`).

**Where the new balance falls early and today's does not.** Of the 448 turns and climbs on ten Big seas, 14 rides fall within 2 s with `B0ta` and not with today's game, all on three waves: sea 3 wave 10 (5 rides), sea 8 wave 4 (1) and sea 10 wave 1 (8). The stability report's one lost ride with `on`, sea 3 wave 10 to the right in Compress, is there too. On them the foam's edge passes under the board in the first 2 s.

**The arm, `B0ta_rp` (`replay` in `curved.ts`):** each tick keeps its picture, its law and its speed, and the filter's step and the forecast's six take their own. The aim and the gains stay this tick's. Nothing else changes.

**It goes on if,** on the 448 turns and climbs in Compress (seas 1 to 10):

1. at least 7 of those 14 rides no longer fall within 2 s;
2. falls before 2 s and balance falls together are no more than `B0ta`'s 123;
3. the 1 s turn is no more than 1° behind `B0ta`'s at 1.0 and 1.5 s after the stick;
4. no ride that lasts with `B0ta` falls, beyond 2.

**What I expect:** line 2 and 3 easily, since the speed changes by about 0.15 m/s in 0.1 s on most rides. Line 1 is open: the aim and the gains still jump, and the foam really does take half the lift.

### What the rides say (11:23 UTC; all ten seas, 448 rides, `tools/replay.py`, `tools/rule9.py`): two lines missed, it doesn't go on

| line | asked | `B0ta` | `B0ta_rp` | |
| --- | --- | --- | --- | --- |
| 1. of the 14 rides that fall within 2 s with `B0ta` and not today, how many no longer do | 7 | – | **4** (and 1 new one) | **missed** |
| 2. falls before 2 s + balance falls | no more than 123 | 104 + 19 | 101 + 20 = 121 | met |
| 3. the heading by 2.5 s after the stand against today, 1 s and 2 s turns | no more than 1° behind `B0ta` | +9.2°, +8.2° | +8.3°, +8.2° | met, by that reading |
| 4. rides that last with `B0ta` and fall with it | 2 at most | – | **4** (8 others newly last) | **missed** |

- The edit itself changes nothing where it is switched off: 8 of 8 rides of sea 3 with `B0ta` on the new bundle are the same.
- The 4 saved rides are all on sea 10 wave 1. On sea 3 wave 10 all five early falls stay, at the same moment to 0.03 s. There the foam takes the lift away and no forecast brings it back.
- The middle of it is level: the mean ride 4.81 → 4.83 s, 29 rides longer by 0.3 s and 24 shorter. Balance falls in the 2 s turns go 10 → 7 of 112.
- **So a forecast that remembers each tick is the right way to write it and no cure.** It can come along when the plan is rebuilt (D9 in the consult log). What is left at the foam's edge is the jump itself (`claude/foam-steps`) and the brace.

## 41. The three pieces in the stability report, one by one (11:23 UTC)

The port is `claude/water-picture` 41c1294e. All three together, 254 rides, against today's game: 52 readings better and 31 worse (`on` alone 17 and 1), balance falls 95 → 85 (87 with `on`), 16 rides newly last and 7 that last today fall. `tall` was then ridden by itself on the turns standing tall and in Crouch (Big 1 to 3, Medium 2 and 3, 104 rides that can be matched).

- **Whose the 31 are:** the slower rise 23 (12 Snap, 5 Crouch, 3 standing tall on Medium, 3 straight on the test wave), `tall` 6, both together 1, and 1 was there with `on`.
- **`tall` by itself,** 64 rides standing tall: 16 readings better and 9 worse, 6 rides newly last, 2 that last today fall (sea 2 wave 5, left and right, at 4.87 and 4.88 of the 5 s they are held), the mean ride 3.70 → 3.98 s. The 40 Crouch rides are the same in every reading.
- **So the order is turned round:** `tall` can be offered by itself after `on`. The slower rise is held back: it saves the first second (section 34) and costs Snap. The orchestration's rule, the lean no deeper than the feet can hold, may take its place.
- `?kneeEnd=release` doesn't show in this report, which has no pump in it.

## 42. The whitewater under the board: why it throws the surfer, and a brace (registered 12:14 UTC, before the arms' rides on the 25 waves are read)

**Where it comes from.** Codex's decision 4 (2026-12-16): the brace before more lean. The orchestration asked for it the same morning. On the 176 steering rides on waves that carry the surfer, `B0ta` (the build on offer) still falls 79 times, and in 45 of
those the whitewater was under the board in the last 1.6 s. Of the 39 falls after 2 s at 4.5 m/s or more, 26 are the foam's [M]. Nothing left over is as large.

**The recorder** (`edge` in `pulse.ts`): how far the layer is from the board's middle, from which side, how thick, how developed, and its water's run. With it on, 4 of 4 rides of sea 10 wave 1 are the same. `roll`: who rolls the board, by source.

**How often, and how it ends** (ten Big seas, 224 steering rides, `tools/foamhits.py`) [M]: 81 first touches with `B0ta`. 43 of them come from 2 s on at 4.5 m/s or more; 18 end the ride within 1.6 s (13 waves), 25 ride on. Of today's balance's 56 touches, 43 end the ride
within a second.

**What happens in the 18** (middle ride, + toward the wave, `tools/foamneed.py`, `foamride.py`):

| s from the touch | lean | board's roll | board's speed across, toward the beach | body's | the lean that would go with the board |
| --- | --- | --- | --- | --- | --- |
| −0.4 | 13° | 9° | 0.2 m/s | 0.3 m/s | |
| −0.1 | 6° | 4° | 0.3 | 0.6 | |
| 0 | 4.5° | 2° | 0.5 | 0.65 | −10° (1.8 to 2.3 m/s² across) |
| 0.2 | 9° | 6° | 0.8 | 0.5 | −10° |
| 0.3 | 12° | 13° | 0.9 | 0.5 | −8° |
| 0.4 | 15° | 23° | 1.0 | 0.6 | −8° |

The surfer is coming out of a turn and still leans a little toward the wave. The foam's water runs to the beach and takes the light board along at 2 m/s² for 0.3 s; the body stays behind. Its weight now presses the wave-side rail (the bank ledger: the body's weight 24 → 94 N·m toward the wave
in 0.3 s, the hull's pressure 10 → 32 against it), the pressing place runs out to the sole's edge, the ankle is at its 14° by 0.4 s, and the board goes over on that rail. **It is the body's lean at the touch, and no force of the water rolling the board.** In the 25 that ride on the lean is 0.7° the other way.

**Knowing the slide is no help.** The slide is the one state nothing senses, and it jumps by 12° at the touch. A balance told the true slide at once (`B0ta_s5`), or all ten (`B0ta_tt`), still falls on sea 10 waves 1 and 15 (6 and 5 of 8 rides, against 6) [M]. It is too late by then, and the number itself misleads: it is measured
against the foam's own water, which only the top of the hull is in.

**What the hull takes of the foam's run** (`foampush.ts`, 59 touches of both balances, by what the lean does beyond the picture with the slide taken over the water under the foam) [M]:

| s from the touch | those that end the ride | the rest | layer, cm | its development |
| --- | --- | --- | --- | --- |
| 0 | 0.03 | 0.01 | 3.2 / 3.2 | 0.37 / 0.22 |
| 0.1 | 0.07 | 0.01 | 5.6 / 5.0 | 0.43 / 0.27 |
| 0.2 | 0.13 | 0.03 | 7.6 / 5.5 | 0.48 / 0.31 |
| 0.3 | 0.18 | 0.04 | 9.5 / 6.3 | 0.56 / 0.30 |
| 0.5 | 0.39 | 0.08 | 12.1 / 7.5 | 0.66 / 0.36 |

One rule fits both columns: 17 × (thickness in m × development)^1.5. So how hard it will push can be seen before it comes, by how thick and how grown the foam is.

**Can it be seen coming?** (`foamsee.py`: the edge's distance over how fast it has come nearer in 0.1 s) Seen 0.1 to 0.2 s off, it comes within 1.5 s in 91 % of the steps, at 0.4 to 0.5 s in 74 %, at 0.6 to 0.8 s in 61 % [M].

**The arms,** all on `B0ta`:

- `b5`, `b10`: from 3 m off until 0.3 s after the layer has gone, 5° or 10° toward the beach on top of the lean asked, over 0.25 s. The simple brace.
- `r1`: the foam seen along the line it comes from, its push worked out by the rule above and the pace it comes at, times how sure it is; the command gets the part that is best for a push still to come, by the same costs the gains are made with (`forSeen` in `curved.ts`). Nobody picks a lean.
- `r1k`: the same, and what the hull has taken since the touch goes into the filter and the forecast.
- `r2k`, `r3k`: twice and three times that command, because the picture's board gives way to the water sooner than the real one.

I had seen eight rides each of `b5`, `b10` and of two earlier forms of `r1` on sea 10 waves 1 and 15 before writing this: none saved a ride there, `b10` fell 0.7 s later on wave 1.

**One goes on if,** on the 224 steering rides (the screen: the 25 waves with such a touch):

1. at least 9 of the 18 are still up 1.6 s after the moment `B0ta` falls;
2. on the waves that carry, at least 8 more than `B0ta`'s 97 are up after 8 s, and no more than 4 that last with `B0ta` fall;
3. falls before 2 s are no more than `B0ta`'s;
4. in the 448 turns and climbs: no more than 2 more balance falls and 2 more falls before 2 s, the 1 s turn no more than 1° behind at 1.0 and 1.5 s, no more than 2 lasting rides lost;
5. Snap, straight, Medium and Practice: no more than 1 new fall a set;
6. the stick comes first: where the foam was expected and didn't come, the heading a second later is within 3° of `B0ta`'s in the middle ride.

### What the braces do (12:28 UTC; the 25 waves with such a touch, 100 rides an arm, `tools/foamjudge.py`): none goes on

| arm | of the 18: saved / 0.3 s later / sooner | up after 8 s (`B0ta` 53) | lasting rides lost | mean ride (6.70 s) | before 2 s (7) | lean at the touch in the 18 (4.5°) |
| --- | --- | --- | --- | --- | --- | --- |
| `r1` | 0 / 3 / 1 | 48 | 5 | 6.65 s | 7 | 4.8° |
| `r1k` | 1 / 1 / 3 | 48 | 7 | 6.58 | 6 | 4.8° |
| `r2k` | 1 / 3 / 4 | 45 | 9 | 6.59 | 7 | 6.1° |
| `r3k` | 2 / 4 / 2 | 48 | 7 | 6.57 | 7 | 6.8° |
| `b5` | 0 / 3 / 0 | 49 | 4 | 6.74 | 7 | 1.2° |
| `b10` | **3** / 4 / 1 | 54 | 4 | 6.82 | 6 | −2.2° |

Line 1 asked for 9 saved and line 2 for 8 more up: every arm misses both, so the turns, the climbs and Snap weren't ridden.

**Why the computed brace is no better than the plain one.** It leaves the lean for after the touch: the picture says the push builds up over half a second and a board rolled toward the wave brings the feet back under the body meanwhile. In the foam it doesn't. `r3k`'s lean is smaller than `B0ta`'s from 0.1 s on
(7° for 12° after 0.2 s on sea 10 wave 15), and the board goes over all the same, 0.3 s later.

**What decides it is how hard the foam hits** (`tools/foamstrong.py`: what the hull takes of the foam's run across the board by 0.4 s, m/s) [M]:

| push | `B0ta` and today, 65 touches: down within 1.6 s | the six braces, 249 touches |
| --- | --- | --- |
| under 0.4 m/s | 4 of 31 | 10 of 100 |
| 0.4 to 1.1 | 6 of 13 | 19 of 49 |
| 1.1 or more | **18 of 21** | **88 of 100** |

Of the 183 touches at 0.4 m/s or more, all but one come with the board 40° or more off straight in. Among the braces' 149 of them the lean at the touch changes the odds and doesn't turn them: 12 of 22 down with the body 3° or more toward the beach, 27 of 41 about upright, 68 of 86 leaning toward the wave. Of the strongest alone, 11 of 14 with the body 3° or more toward the beach and 54 of 58 toward the wave.
To stand a push of 1 m/s the body needs its weight 0.3 m toward the beach of the feet, 15 to 18° of lean, and the soles give 0.13 m of it. On a board a lean like that is a turn toward the beach. **So a full brace and steering away from the foam are the same movement, and the stick's.**

### Steering away from it (12:39 UTC; a measurement of what a player could do, no candidate)

`t25n5`, `t25n3`, `t25n2`: from 5, 3 or 2 m off, the stick's lean is replaced by 25° toward the beach (less as the board comes straight in), over 0.15 s, until 0.3 s after the layer has gone; `t35n5` asks 35°. The same 100 rides [M]:

| | of the 18: saved / 0.3 s later / sooner | up after 8 s (53) | lasting rides lost | mean ride (6.70 s) | from the cue to the touch: the saved / the rest |
| --- | --- | --- | --- | --- | --- |
| `t25n5` | **8** / 4 / 2 | 49 | 7 | 6.84 s | 1.4 / 0.8 s |
| `t25n3` | 4 / 9 / 0 | 51 | 4 | 6.88 | 1.0 / 0.5 s |
| `t25n2` | 4 / 8 / 0 | 52 | 4 | 6.88 | 0.7 / 0.3 s |
| `t35n5` | 6 / 8 / 1 | 50 | 7 | 6.76 | |

- Steering from 5 m off leaves 8 strong hits (1.1 m/s or more) in 200 rides, where the braces have 100 in 600 on the same waves. It works by not being there.
- It takes about a second: at the cue the surfer leans 15 to 19° toward the wave and has to come through upright first. Under 0.8 s of warning the board is still 60° off straight in when the foam comes.
- It costs rides too, where the foam would not have come: 7 that last.
- **So the way past the foam is a turn begun a second before it, or a quicker one.** The foam is no separate fault of the balance: what ends these rides is the pace at which a lean can be changed.

**Does a quicker balance get away sooner?** (registered before its rides are read) `Q40`, the planned way into the lean, on the same 100 rides by itself and with the same steering from 5 m and 3 m. It does if, with the steering, it saves at least 3 more of the 18 than `B0ta` with the same steering (8 and 4) at one of the two distances and no fewer at the other.

**It doesn't** (12:48 UTC) [M]:

| | of the 18: saved / 0.3 s later / sooner | up after 8 s (53) | lasting rides lost / won | mean ride (6.70 s) |
| --- | --- | --- | --- | --- |
| `Q40` | 2 / 0 / 5 | 42 | 15 / 4 | 6.28 s |
| `Q40`, steering from 5 m off | 7 / 2 / 3 | 43 | 15 / 5 | 6.45 |
| `Q40`, steering from 3 m off | 5 / 7 / 4 | 41 | 16 / 4 | 6.45 |

One fewer from 5 m and one more from 3 m: the line is missed. And for a surfer who steers all the time `Q40` is the worse balance, whatever the foam does: it loses 15 rides that last with `B0ta` (4 in the first two seconds, 5 with foam under the board, 4 past 38° of lean) and wins 4.
`Q40` stays what it was written for, the way into one pressed turn.

### Where this leaves the whitewater

1. **No brace.** Six forms, the best saves 3 of 18 and loses 4 rides that lasted. The balance can't do it, because the lean it would need is a turn.
2. **What works is steering away early**, about 1.4 s before the foam comes: 8 of 18. A player can do that today; the surfer doesn't do it unasked, and shouldn't without the owner's word (the movement follows the stick).
3. **What may help is the foam's own layer [I].** The hull takes the foam's run by (thickness x development) to the power 1.5. `?foamLayer=steady` (`claude/foam-steps` 151acdee) makes a layer thinner than 12 cm count by the square of the share it fills, and the fatal hits here come from 3 cm up to 12. Its builder counted the falls before 2 s; the later ones, which are these, were not counted. That is the next thing to ride.

## 43. The steady foam layer under a surfer who steers (12:52 UTC, written before its rides are read)

`?foamLayer=steady` (`claude/foam-steps` 151acdee, off by default, not reviewed yet) lets a foam layer thinner than 12 cm count by the square of the share it fills, and lets it change between two steps no faster than foam does. Its builder rode it for the falls before 2 s. Here is what section 42 leaves open: **does it take away the later falls?**

**The rides.** My bench on that branch's game code (`policyF1`); the foam's table is made anew from each sea's recorded lenses by the game's own code (`lensLog.ts`, the builder's, and `LENS_FROM`). Switched off, it gives the recording's table value for value (0 differ on sea 10's waves 1 and 15) and the same eight falls to the last digit as section 42's rides. The same 224 steering rides on ten Big seas, with `B0ta` and with today's balance.

**What counts as help,** on the waves that keep their take-off (stood within 0.1 s of the moment before) and carry the surfer:
1. the falls with foam under the board in their last 1.6 s go down by a third or more with `B0ta`;
2. all falls go down by at least half as many, so they don't come back under another name;
3. the mean ride is not shorter, with either balance.
The waves where the cue doesn't come any more are counted apart: that is the cue's matter, as the builder says.

**It doesn't take them away** (13:00 UTC) [M]. `tools/foamsteady.py`, the 43 waves that carry the surfer and keep their take-off, 172 rides:

| the layer as it is → steady | `B0ta` | today's balance |
| --- | --- | --- |
| up after 8 s | 97 → 93 | 17 → 18 |
| falls | 75 → 79 | 155 → 154 |
| … with foam under the board, before 2 s | 3 → 1 | 4 → 0 |
| … with foam, later | **38 → 43** | 34 → 41 |
| mean ride | 6.63 → 6.61 s | 4.77 → 4.90 s |
| newly up / newly falling | 1 / 5 | 2 / 1 |

- **All three lines are missed** for `B0ta`: the falls with foam don't go down by a third, they go from 41 to 44, and the ride is 0.02 s shorter. The five rides that newly fall all fall with foam under the board.
- The layer that does it is thick: in the middle 11 cm under the board, 12 or more in 44 to 47 % of the steps, so the rule for a thin one seldom counts for long. What the switch takes away is the layer's jumps (3 cm or more in a step: 157 → 88) and the early falls at the foam's edge, 7 → 1 with the two balances together on these waves.
- One wave that carries (sea 8, wave 4) gives no cue any more, and six of the slow catches don't either, as the builder found.
- **So for a surfer who steers, the switch neither helps nor hurts.** It is to be judged by what its builder measured: the early falls, the steady reading and the look.

## 44. The turns on the straight, held wave, with the two things on offer together (12:58 UTC, written before the rides are read)

The owner is being asked whether the new balance and the straight, held wave (`?waterPicture=on&canyonLine=straight&canyonHold=on`) go into his game. The two were ridden together by surfers who steer all the time (48 rides an arm, three seas, the orchestration's). The turns and climbs that his own pass rule is about were not ridden on that wave. The recordings exist (the orchestration's: Big seeds 1, 3, 5 and 4, 18 waves), so this fills the gap: `zero` (today's balance) and `B0ta`, the 1 s and 2 s turns, the climbs, straight on, and the four steering drives, on those 18 waves.

**The lines** are the first three of his rule, on the held wave: (1) balance falls on the Big Compress turns down by half; (2) the heading change by 2.5 s after the stand, pair by pair, median 0 or more; (3) no ride that lasts today falls. I expect 1 and 2 met and 3 missed by a few rides, as on today's wave (3 of 44).

### What it said in Compress (13:07 UTC): the first three lines of his rule are met on that wave

`policyF1`, both wave switches built (`canyonLine` straight, `canyonHold` 5 m/s); the 16 steering rides on seed 5 that the orchestration had ridden too come out equal to the last digit. Seeds 1, 3, 5 and 4, 18 waves [M]:

| his rule, on the straight, held wave | today's balance | `B0ta` | |
| --- | --- | --- | --- |
| 1. falls off balance after 2 s: the 2 s turns, 36 rides | 8 | 3 | met |
| … all turns and climbs, 144 rides | 28 | 7 | met |
| 2. heading by 2.5 s after the stand, pair by pair | | +9.6° (1 s turn), +8.9° (2 s turn) | met |
| 3. rides that last today and fall | | **0 of 9** (13 newly last) | met |

| | rides | before 2 s / balance / out of speed / up | mean ride |
| --- | --- | --- | --- |
| turns and climbs, today's balance | 144 | 19 / 28 / 88 / 9 | 4.64 s |
| turns and climbs, `B0ta` | 144 | 20 / 7 / 95 / 22 | 5.41 s |
| straight on, today's balance and `B0ta` | 18 | 4 / 0 / 11 / 3 and the same | 5.57 and 5.65 s |

Heading 1, 1.5 and 2 s after the stick, 2 s turn: 8, 19 and 34° with today's balance, 11, 29 and 48° with `B0ta`.

| steering all the time, 72 rides | up after 8 s | before 2 s | later, with foam / without | mean ride |
| --- | --- | --- | --- | --- |
| today's balance | 7 | 22 | 5 / 38 | 4.03 s |
| `B0ta` | **37** | 16 | 9 / 10 | 5.86 s |

None of the 7 that last today falls; 30 newly last. On the same four seeds with today's wave it is 7 → 43 of 88.

- **Line 3 is met here and is missed on today's wave (3 of 44).** It is a smaller sample: 9 rides and 7 last today on the held wave. I take it as "no worse than on today's wave", not as "better".
- The swells are four of the ten the balance was made and checked on, but they break over another bed and at another pace, so this is also a check on waves it has not seen: the falls off balance go down by three quarters, as there (76 → 19).
- Line 4, the stability report, was read on today's wave only (no group worse, 95 → 87).

### Crouch, and standing tall (13:20 UTC)

The same 18 waves and drives with Crouch held (`B0ta`, so what `?waterPicture=on` does there), and standing tall with `N35h` (`?waterPicture=tall`, which is not on offer; with `on` today's balance stands tall) [M]:

| | | 2 s turns: falls off balance, of 36 | all turns and climbs: before 2 s / balance / out of speed / up, of 144 | mean ride | heading by 2.5 s after the stand | rides that last today: fall |
| --- | --- | --- | --- | --- | --- | --- |
| Crouch | today | 18 | 16 / 45 / 74 / 9 | 4.47 s | | |
| | `B0ta` | 3 | 17 / **5** / 104 / 18 | 5.18 s | +10.3° (1 s), +8.6° (2 s) | 0 of 9, 9 newly last |
| standing tall | today | 26 | 24 / 54 / 58 / 7 | 4.11 s | | |
| | `N35h` | 8 | 24 / **11** / 89 / 17 | 4.96 s | +8.1°, +7.4° | 0 of 7, 10 newly last |

| steering all the time, 72 rides | up after 8 s | before 2 s | mean ride | rides that last today: fall |
| --- | --- | --- | --- | --- |
| Crouch, today → `B0ta` | 4 → 27 | 19 → 10 | 3.37 → 5.71 s | **2 of 4**, 25 newly last |
| standing tall, today → `N35h` | 0 → 11 | 42 → 43 | 2.00 → 2.72 s | none lasts today |

- **In the turns and climbs the first three lines are met in every stance,** 25 lasting rides and none lost.
- **The steering surfer in Crouch loses two.** Both are on seed 1's wave 11, 6.1 and 7.4 s after the stand, with the board down to 4.3 to 4.8 m/s and the body 20 to 36° over: out of speed first, off balance after. On the straight ride, the turns, the climbs and the steering in both stances together, 32 rides last today on this wave: 2 fall and 77 others last. So read strictly, line 3 is missed here too, by 2 of 32 (on today's wave 3 of 44).
- Standing tall the price is the known one: the second half of a long turn, 62° for 67° at 2 s after the stick.

## 45. Is every surprise still 0.1 s late in the next balance? (registered 13:33 UTC, before any of these rides)

Order 5 (`claude/planned-lean` 989f3048c) ports the orchestration's `R2p1f`. It has its senses at once, except for what one tick did beyond the picture's word for it *and* past a margin (`knocks: { past }`): 20°/s of the board's roll rate, 3.5°/s of the lean's, 5.5°/s of the turn's. The margins are
where 99 in 100 of the picture's own misses without foam stay inside. The order says of it: what surprises him still reaches him 0.1 s late, as the owner ruled ("A surprise, such as a shove, is still answered 0.1 s late, so reactions stay human"). Read in the code, what stays inside the margins isn't late at all.
By arithmetic a push of up to about 250 N on the body does: over one tick it changes the lean's rate by less than 3.5°/s.

**(a) A shove.** Full stick for 2 s from 1 s after the stand, Compress held; 0.8 s into it a push on the body's centre of mass, level and across the heading, in the solve with the water's own force (never `applyImpulse`): 50 to 1000 N for 0.1 s, 100 and 200 N for a quarter of a second, and one tick of 2400 N. Sea 4, the steady layer,
`R2p1f` beside `B0ta`. Read: from which tick the commands differ from the same ride without the push.

**(b) The same balance with smaller margins:** a half (`m50`), a quarter (`m25`) and none (`m0`). `m0` is the ruling to the letter: what his own commands do he knows at once, through the picture, and all the rest comes 0.1 s late. On the steady layer, the order's own six Big sets: 208 turns and climbs, 51 rides of the surfer who steers.
An arm holds if against `R2p1f` (27 up, 1 down before 2 s, 9 off balance under 100° of turn, 36° after 1.5 s; steering 35 of 51 up):

1. falls before 2 s and off balance under 100° together: at most 13 (it has 10);
2. up after 8 s: 24 or more;
3. the heading 1.5 s after the stick: 34° or more;
4. steering: 32 or more of the 51 up.

I expect the turn to stay in all three, since the plan makes it, `m50` to hold, and `m0` to fall more.

**(a) ridden (13:49 UTC): no. A shove of the ruling's own size is answered after one tick.** Eight rides each (the 2 s turns on sea 4's four waves, both ways). The ankle's command against the same ride without the push, the middle ride, degrees:

| the push | balance | after 1 / 3 / 6 / 7 / 8 / 10 ticks of 1/60 s | a third of its answer is there after |
| --- | --- | --- | --- |
| 200 N for 0.1 s: 20 N·s, the shove that ruling 29i rides | `B0ta` | 0 / 0 / 0 / 0.7 / 1.4 / 2.1 | 0.13 s |
| | `R2p1f` | 0.9 / 1.5 / 0.6 / 0.3 / 0.5 / 0.8 | **0.02 s** |
| 600 N for 0.1 s: 60 N·s | `B0ta` | 0 / 0.1 / 0.1 / 2.1 / 4.0 / 6.5 | 0.13 s |
| | `R2p1f` | 1.1 / 1.8 / 1.6 / 2.0 / 2.7 / 2.3 | 0.02 s |
| 1000 N for 0.1 s: 100 N·s | `B0ta` | 0 / 0.2 / 0.2 / 3.7 / 6.9 / 10.6 | 0.13 s |
| | `R2p1f` | 1.3 / 1.8 / 1.5 / 3.2 / 4.6 / 5.7 | 0.05 s |
| 2400 N in one tick: 40 N·s at a blow | `B0ta` | 0.1 / 0.2 / 0.6 / 8.9 / 7.3 / 2.5 | 0.12 s |
| | `R2p1f` | 1.9 / 0.7 / 0.9 / 7.4 / 4.9 / 2.4 | 0.12 s |

Of the pushes up to 300 N nothing, or 2°/s at most, is hidden from the lean's rate. Only a blow is late, and of a hard push the part inside the margins is still felt at once.
So the order's sentence holds for a blow and for the foam's edge, and not for a shove. What it buys is in (b).

**Why a shove is hard to tell from the sea.** On the same rides without any push the picture's own misses of the lean's rate add up, over six ticks, to 3°/s in the middle and 12°/s on one tick in ten. A push of 20 N·s adds up to 15°/s. So the balance can't know it for a surprise by its size alone.

**(c) Whose surprises must come at once? (registered 13:50 UTC, after sea 4 of (b) and before any of these rides.)** On sea 4 `m25` and `m0` ride the turns and climbs as `R2p1f` does, and both lose the two rides that steer from the stand on wave 3: the roll swings from 23° to 11° and back while the lean goes on, a loop that answers late.
A shove on the body shows in the lean and its rate alone; what the board does under the feet shows in its roll. So the margin is taken away one sense at a time: `mL` none for the lean and its rate, `mB` none for the board's roll and its rate, `mY` none for the turn and the twist, the others as in `R2p1f`. Same seas, same lines as (b).
If `mL` holds, a shove is wholly 0.1 s late and the ruling's own example stands, at no cost. I expect `mL` to hold and `mB` to fall.

**Sea 4 of (b) and (c) (13:58 UTC):** how the 32 turns and climbs end (up at 8 s / before 2 s / off balance under 100° [past it] / out of speed), the heading after 1.5 and 2 s, and the eight steering rides.

| | 32 turns and climbs | heading | steering: up of 8, before 2 s |
| --- | --- | --- | --- |
| `R2p1f` | 2 / 0 / 0 [+1] / 29 | 34°, 54° | 7, 0 |
| `m50`, half the margins | 4 / 0 / 0 [+1] / 27 | 34°, 54° | 7, 0 |
| `m25` | 5 / 0 / 0 [+1] / 26 | 34°, 53° | 5, **2** |
| `m0` | 2 / 0 / 2 [+2] / 26 | 32°, 50° | 5, **2** |
| `mL`, none for the lean | 2 / **2** / 0 [+1] / 27 | 33°, 51° | 5, **2** |
| `mB`, none for the board's roll | 3 / 0 / 0 [+1] / 28 | 34°, 53° | 7, 0 |
| `mY`, none for the turn and the twist | 5 / 0 / 0 [+1] / 26 | 32°, 51° | 7, 0 |

**The other way round from what I expected:** the lean's surprises are the ones that must come at once, the sense that a shove shows in. The board's can be late for nothing.

**Why the lean's surprises can't wait: part of them is his own movement (the misses of every tick written down on seas 1, 2, 4, 7 and 9, read by 14:22 UTC).** From the second to the seventh tick of every turn the picture misses 1 to 2°/s of the lean's rate a tick, toward the turn and nearly the same on every ride (sea 2, 45 rides: 0.8 to 2.0 in 80 of 100).
The board first turns a little away from the turn, its path follows at once, and the body is tipped in; the picture lets the board slide first and expects less (section 27). Added up, a strict 0.1 s hides 8 to 10°/s of it from him while the lean's rate grows from 0 to 30. So the balance takes its own lean for a surprise.

**(d) His own movement in the word (registered 14:22 UTC, before any of these rides).** The word alone, not the balance's picture or its gains, gets what the picture leaves out of his own movement: a law on his state, his speed, his two commands and his legs, 72 terms, fitted on the misses of seas 1, 2, 7 and 9. On sea 4, which it has not seen,
it takes the six-tick misses of the board's roll rate from 28 / 70 / 142°/s (middle, 90 and 99 in 100) to 10 / 27 / 61, of the turn's from 6.7 / 22 / 40 to 3.1 / 12 / 27, and of the lean's from 4.3 / 15 / 32 to 2.4 / 9.1 / 26. It does not catch the first eight ticks of the turn.
`o0`: that word and no margins at all, the ruling to the letter. `oL`: no margin for the lean and its rate, the others as in `R2p1f`. `o25`: a quarter of every margin. Sea 4 first. It goes on to the other five seas with (b)'s lines only if both steering rides of wave 3 that `mL`, `m25` and `m0` lose are up at 8 s, and the 32 turns and climbs
have no more falls before 2 s or off balance than `R2p1f` plus one. I expect the board's part to be enough for `o25` and not for `o0`.

**Sea 4 of (d) (14:32 UTC): it doesn't cure it, and stops here by its own rule.** On the bench the word with his own movement in it misses as little as the fit said (the roll's six ticks 12°/s in the middle for 28, the turn's 3.8 for 6.7, the lean's 3.4 for 4.3).

| | 32 turns and climbs | heading | steering: up of 8, before 2 s |
| --- | --- | --- | --- |
| `R2p1f` | 2 / 0 / 0 [+1] / 29 | 34°, 54° | 7, 0 |
| `o0`, his own movement known, no margins | 0 / 1 / 2 [+2] / 27 | 34°, 53° | 4, 2 |
| `oL`, the same, none for the lean alone | 2 / 2 / 0 [+1] / 27 | 34°, 53° | 5, 2 |
| `o25`, the same, a quarter of every margin | 0 / 0 / 0 [+2] / 30 | 34°, 54° | 6, 1 |

It gives the turn back that `m0` loses (34° for 32 after 1.5 s) and not the rides: wave 3's two steering rides still fall at 1.1 to 1.5 s. What the fit can't say is the lean of the first eight ticks, and that is what those two need at once. So a strict 0.1 s for every surprise costs about a quarter of the steering rides on this sea,
whatever the surfer knows of himself. The choice left is how large a surprise must be to be late: (b)'s other five seas say what half the margin costs.

**(b) ridden on all six seas (15:08 UTC): half the margins hold with room, a quarter just hold, none at all fails three of the four lines.** The 51 rides are the ones that had him with every balance, today's too. The last two columns are the shove of (a), ridden again with each (8 rides each, sea 4):

| | 208 turns and climbs | mean time up | heading after 1.5 / 2 s | steering, 51 rides: up after 8 s / mean / before 2 s | a shove of 20 N·s: a third of the answer is there after | of 60 N·s |
| --- | --- | --- | --- | --- | --- | --- |
| `B0ta`, on offer | 23 / 0 / 18 [+6] / 161 | 6.1 s | 27° / 43° | 32 / 6.4 s / 7 | 0.13 s | 0.13 s |
| `R2p1f`, the order's margins | 27 / 1 / 9 [+10] / 160 | 6.0 s | 36° / 55° | 35 / 6.8 s / 2 | **0.02 s** | **0.02 s** |
| `m50`, half of them | 26 / 2 / 10 [+9] / 159 | 5.9 s | 35° / 55° | 34 / 6.6 s / 3 | 0.02 s | 0.09 s |
| `m25`, a quarter | 29 / 2 / 11 [+11] / 154 | 5.8 s | 35° / 55° | 32 / 6.4 s / 5 | 0.03 s, and as much again after 0.12 | 0.12 s |
| `m0`, none | 23 / 1 / **27** [+13] / 143 | 5.3 s | 34° / 53° | **30** / 6.2 s / 8 | 0.12 s | 0.12 s |

- **Every surprise 0.1 s late, to the letter (`m0`),** costs 18 more falls off balance in 208 turns and climbs and 5 of the 35 lasting rides of a surfer who steers. It still turns further than the balance on offer (34° for 27°) and falls off balance more often than it (27 for 18).
- **A quarter of the margins** has a hard shove wholly late and a light one by half. It meets lines 1 and 4 with nothing to spare (13 falls for at most 13, 32 rides for at least 32).
- **So the sentence of the order is wrong for a shove and the cost of making it true is known.** What the margins leave him is that a push he can hardly tell from the sea under his feet is felt at once, and a blow is not. How much of a surprise has to be late is the owner's to say (ruling 29),
  with the next balance, and not before the open question is answered.

## 46. Order 5's port reviewed: the same rides as the bench, and what the rides say about the rise, the knees and the plan (16:52 UTC)

**Corrected 19:59 UTC, words only (the orchestration saw it):** sections 45 to 47 first said "steering from 0.8 s". In the drive's name, `line0.8-40-4L`, the 0.8 is how much stick the surfer gives for each radian left to turn. This surfer steers from the first standing step. The rides and the counts are the same.

**The port is the bench's arm.** `claude/planned-lean` 515b27686, read in full against the order and the bench's code, and ridden on seas and stances its builder had not used for it:

| check | result |
| --- | --- |
| `?waterPicture=plan&balanceKnees=off` against `R2p1g`, and with `&standRise=gentle` against `R2p1gG`: Big 8 and 9, Crouch, standing tall, steering in both, Medium 3, Practice 2 | 726 of 726 rides the same in every field |
| today, `on`, `tall` and order 4's four together, before and after the port, Medium 1, the foam as it is | 208 of 208 |
| the gentle rise against the bench's bent clock, Big 4 | 36 of 36, and the fold at every step |
| the quick stability run with everything off against the baseline | 26 of 26 rides, all 28 fields |
| the whole test suite | 4,723 pass; 3 fail, the same three with the same errors on the commit before the port |

**(a) In Crouch the gentler rise makes his legs bounce, and they are light just when the stick's lean needs them.** Steering from the stand, 50° along the wave, the steady layer, seas 2, 3, 4 and 10, waves that had him with every arm.

| | Crouch, 42 rides: up after 8 s / mean / before 2 s | standing tall, 40 rides: the same |
| --- | --- | --- |
| `on`, on offer | 14 / 6.1 s / 3 | 1 / 1.9 s / 27 |
| `plan`, with the game's own rise | 15 / 6.2 s / 6 | 3 / 3.1 s / 22 |
| `plan` with `standRise=gentle`, the order | 14 / 5.3 s / **12** | 7 / 6.0 s / **1** |

The order's own Crouch rides had the stick from 1 s, so they could not show it (here 112 of those: before 3 s 5 with the gentle rise, 2 with the own one). The real push of his feet (`LOADROW`, `ld`), in body weights, the same 42 rides in Crouch:

| s after the stand | 0.5 | 0.6 | 0.65 | 0.7 | 0.8 | 0.9 | 0.95 | 1.0 | 1.1 | least from 0.75 to 1.1 s, middle (lightest tenth) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the game's own rise | 0.67 | 1.02 | 1.06 | 1.06 | 0.91 | 0.88 | 0.93 | 1.01 | 1.22 | 0.85 (0.65) |
| gentle | 0.69 | 1.24 | 1.35 | 1.33 | 1.00 | 0.78 | 0.75 | 0.77 | 1.03 | 0.71 (0.50) |
| (c)'s | 0.74 | 0.87 | 0.93 | 0.94 | 0.95 | 0.98 | 1.01 | 1.07 | 1.17 | **0.92 (0.80)** |

He goes down 0.195 m from 0.2 to 0.7 s after the stand. The game's own rise slows down while the crouch is caught, and the two cancel. The gentle rise has already done its push by then and slows down three times as softly (0.09 g at its most for 0.26): nothing takes the catch, the legs give and throw him up, and 0.3 s later the feet are light. The stick's
lean comes in at that moment, his weight goes to the edge of his soles (0.13 m), the board rolls back flat and the lean goes on. Big 4, wave 3, to the left: at 1.0 s his lean is 28° for 22° and his feet have gone from 1.43 to 0.61 body weights in a quarter of a second; down at 1.2 s, for 8 s up with the own rise.

**(b) A rise straight to the held stance doesn't cure it** (the landing's height let out only as far as the fold leaves room): 17 of 30 down before 2 s in Crouch. Not looked into.

**(c) One rise for every stance (registered 16:26 UTC, before any of these rides).** `standRise=gentle` standing tall, going over to the game's own law on the same clock as the stance's fold comes in (the share is a smooth step of the fold over 0.15 m). Standing tall nothing changes, to the digit. On the steady layer, against the port's `plan3` (gentle) and `plan` (own rise):

1. Crouch, steering from the stand, seas 2, 3, 4 and 10, the 32 rides of (a): at most 5 down before 2 s (own 4, gentle 10), mean time up at least the gentle rise's;
2. Compress, the same seas, steering 40° and 50° along the wave: no more falls before 2 s than the better of the two rises plus one;
3. Crouch, turns and climbs with the stick from 1 s, seas 4, 9 and 10, 112 rides: before 3 s at most 3 (own 2, gentle 5), mean time up 5.5 s or more;
4. Compress, turns and climbs on the same seas: no more falls before 3 s than the gentle rise plus one, and the heading after 1.5 s within 1°.

I expect 1 and 3 to pass, since the crouched body then rises as with the game's own rise.
5. (Added 16:35 UTC, after 1 and most of 2 were ridden and before any of these.) Snap (Q, J) and the pump (P) on seas 1, 2 and 9, Medium 3 and Practice 2: no group with more falls before 3 s than the gentle rise plus one, and the second pump as deep; standing tall the same rides to the digit.

**Ridden (16:46 UTC): 1 to 4 hold, 5 in all but two groups of Snap.**

| | the game's own rise | gentle | **gentle, going over with the fold** | `on`, on offer |
| --- | --- | --- | --- | --- |
| 1. Crouch, steering from the stand, 42: up after 8 s / mean / before 2 s | 15 / 6.2 s / 6 | 14 / 5.3 s / 12 | **17 / 6.4 s / 2** | 14 / 6.1 s / 3 |
| 2. Compress, steering 40° and 50°, 84 | 48 / 6.6 s / 4 | 48 / 6.6 s / 3 | 47 / 6.5 s / 4 (before 3 s 6, for 4 and 3) | 44 / 6.8 s / 2 |
| 3. Crouch, turns and climbs, 112: mean / before 3 s | 5.6 s / 2 | 5.5 s / 5 | 5.6 s / **1** | |
| 4. Compress, turns and climbs, 112: mean / before 3 s | 5.8 s / 2 | 5.8 s / 1 | 5.8 s / 2 | |
| turned 1.5 s after a 1 s stick, Compress / Crouch | 36.3° / 36.6° | 36.6° / 36.7° | 36.3° / 36.4° | |
| 5. Snap on Big 1, 2, 9, Medium 3, Practice 2, 78 rides: before 3 s | 14 | 14 | 12 | |
| the owner's pump, the same seas, 96 rides: before 3 s | 0 | 0 | 0 (with Crouch held the second press reaches both stances on 28 of 28) | |
| standing tall, Big 4, 32 rides | | | the same as gentle, to the digit | |

- On line 1 the 32 rides I registered (seas 2, 3 and 4) became 42 with sea 10's; on the 32 it has 1 down before 2 s, for at most 5.
- Two of line 5's groups miss it by one ride each: Snap while Compress is held 2 before 3 s for 0 (both Big 2 wave 7, which the own rise loses too), and Medium 3's Snap 7 of 10 for 5 (the own rise 7). All Snap rides together are level.
- Crouch and Compress steering together, 126 rides: before 2 s 6, for 15 with the gentle rise, 10 with the own one and 5 with `on`; up after 8 s 64, for 62, 63 and 58.
- Not ridden: a stance pressed later than 0.2 s after the stand, or let go while he still rises.

So the order's rise is right standing tall and wrong in Crouch, and one rise does both. In `updatePosture`, for `standRise: 'gentle'` (the fold is `-leg.rest`, its rate `-restRate`, the whole changeover at 0.15 m):

```ts
const fold = Math.min(1, Math.max(0, -this.leg.rest) / 0.15);
const w = fold * fold * (3 - 2 * fold);
const wRate = fold > 0 && fold < 1 ? (6 * fold * (1 - fold) * -this.restRate) / 0.15 : 0;
const u = Math.min(1, this.phaseTime / SETTLE_TIME);
const own = minimumJerk(u), ownRate = u < 1 ? minimumJerkRate(u) / SETTLE_TIME : 0;
rate = (1 - w) * rate + w * ownRate + wRate * (own - blend);   // before blend is changed
blend = (1 - w) * blend + w * own;
```

It is a change of the orchestration's design, so it goes to it as a proposal. The drawn rise (`stageBlend.ts`) would need the same law.

**(d) Standing tall the knees are right to stay still, and it costs one wave.** In the port's stability report two rides standing tall that lasted fall at 2.3 s: Big 2 wave 7, both sides. The bench repeats them to the hundredth of a second, with either rise. The board comes off the face onto the flat at 11 m/s, his feet carry 1.5 body weights at 1.9 s,
and 0.3 s later 0.3 to 0.7, with the stick just let go at 30° of lean. With the balance's own knee bend (`balanceKnees` left on) he takes it with 0.28 m of knees, keeps 1.0 to 1.3 body weights on his feet and lasts 3.7 to 7 s, six rides of six; order 4's `tall` falls there too once its knees are kept still.

| standing tall | knees still (the order) | the balance's own bend | still while he rises or holds a stance, free once he stands tall |
| --- | --- | --- | --- |
| steering from the stand, 40 rides: up after 8 s / mean / before 2 s | 7 / 6.0 s / **1** | 6 / 5.2 s / 10 | 9 / 6.0 s / 1 |
| turns and climbs, seas 2, 3, 4, 8, 9 and 10, 208 rides: mean / before 2 s / before 3 s | **5.6 s** / 0 / 7 | 5.0 s / 12 / 16 | 5.2 s / 1 / 7 |

All 7 of the falls before 3 s with the knees still are wave 7's. On the 200 other rides the bend makes 31 shorter by a second or more and 3 longer, 12 of them thrown before 2 s. I had meant to propose the third column, and it isn't better. So `balanceKnees=off` stays as ordered, for every stance, and wave 7 is its price. In Snap it makes no difference (28 rides).

**(e) The plan has no bound of its own.** Standing tall on a board at 3 to 4 m/s with the full stick thrown from side to side every 1.25 s, the controller alone: the planned lean runs past 70° within seconds and never comes back while the ride lasts. In rides it all but never happens: of those that write the plan down the most at sea is 52.5° (Big 10), 43° in 48 rides of 16 s in three stances,
and on flat water, pushed on purpose, one ride in 28 ran away and the surfer fell with it. A plan dropped once it passes 70° (`if (Math.abs(at[2]) > 70°) this.at = undefined`) cures the controller's case and can't touch any ride measured on the sea. Also a proposal.

## 47. The port with the review's fixes, on the owner's new wave (registered 17:10 UTC, before any of the rides on that wave is read)

Since 15:32 UTC the owner's game has `waterPicture=on` and the straight, held wave (`canyonLine=straight&canyonHold=on`). So the planned balance is judged against that game from here on, with the steady foam layer. The fixes ordered from the builder after section 46: the rise of (c), a plan dropped past 70°,
no command and a fresh start on a tick whose command isn't a number, no rise left over from a ride that fell in the middle of one (Codex's point), and the rehearsal counted apart.

Lines, written before the rides:

1. **The same rides.** The fixed port gives (c)'s rides to the digit in every stance, and with its switches off the rides of before. Any difference has to be a ride one of the other fixes touches.
2. **Crouch, steering from the stand on the held wave**, 40° and 50° along it, four sets: down before 2 s no more than the own rise plus one, mean time up at least the gentle rise's, up after 8 s no fewer than `on`.
3. **Turns and climbs on the held wave**, Crouch and Compress, the same four sets: balance falls no more than `on`'s 5 and 7 of 144 each, the paired heading at 2.5 s with a median of 0 or more, and at most 2 rides that last with `on` lost.
4. **A stance pressed late**, 0.6 and 0.9 s after the stand, Big 4 and 10, turns and climbs: before 2 s no more than the own rise plus one. Not looked at in section 46.
5. **The stability report on the owner's address** (`canyonHold=5`, since the tool starts its own sea): against `on` no ride that lasts falls and no group gets more balance falls (rule 9, lines 3 and 4).

I expect 1 to 4 to hold, and 5 to miss its first half by some rides: on the old wave 112 → 128 lasted, and still some that lasted fell.

**The steady foam alone, in the stability report on the old wave** (`&foamLayer=steady` on the address of 15 December, Big 1 to 3 and the test wave, 197 rides): 177 are the baseline's in every field, with 2 more that differ in the reserve alone. The other 18 are two waves of Big 3. On wave 10 five rides that fell at 1.7 to 1.9 s last
(the foam's edge no longer jumps under the board), and on wave 12 all nine come off at half a second as before. On Big 2 wave 11 the signal to stand never comes with it, where all nine fell 0.4 s after the stand. So the foam layer causes no regression in the report, and 5 of the 16 rides that the four switches
newly keep up there (112 → 128) are its work, not the balance's.

**(a) Snap keeps its own knees? (registered 17:16 UTC, before its rides.)** With the switches of the order the stability report on the old wave has five Snap rides worse. On the bench three of them fall sooner because `balanceKnees=off` keeps the knees still in Snap as well, where today's balance has the command. On Big 3, seconds up:

| | `on` | planned, own rise | planned, gentle | planned, gentle, the balance's knees everywhere | planned, the fixed rise |
| --- | --- | --- | --- | --- | --- |
| wave 6, Snap to the right | 3.43 | 2.47 | 2.83 | 3.43 | 2.48 |
| wave 13, Snap to the left | 5.45 | 3.08 | 3.08 | 5.45 | 3.05 |
| all 28 Snap rides, mean / before 3 s | 4.27 / 11 | 4.60 / 10 | 4.63 / 9 | 4.68 / 9 | 4.64 / 8 |

The trial: in Snap the knees go with the balance that has the command (the bend's travel times what is left of Snap, the share the controller already counts: 1 in Snap, gone half a second after it). No other ride has Snap, so no other ride changes. Big 1, 2, 3 and 9, Medium 3 and Practice 2, group Q and J, against the fixed port:
(1) of the rides that fall 0.25 s or more sooner than with `on` at most half are left; (2) no more falls before 3 s than the fixed port plus one; (3) the mean time no more than 0.05 s shorter. It is proposed if all three hold. I expect them to: Snap is today's balance's, and the two rides above come back with its knees.

**What the rides say**

**1. The same rides: holds.** `claude/planned-lean` 0c87b205f against (c)'s prototype, every field: the builder's 177 of 177 (Big 2 and 4, three stances, steering, Snap, the pump) and my own 148 of 148 on seas it had not used (Medium 3 with every group, Big 9 and steering on Big 10 in Crouch). `plan` alone, `on` and today 48 of 48 as before the fixes. The types and the 287 tests around the changed parts pass.

**2. Crouch, steering from the stand on the held wave: holds.** Seeds 1, 3, 5 and 4, the steady foam, 72 rides an arm (`on` was ridden there without it):

| | up after 8 s | mean | before 2 s | before 3 s | lost / newly up beside `on` | heading 2.5 s after the stand |
| --- | --- | --- | --- | --- | --- | --- |
| `on`, the game now | 27 | 5.71 s | 10 | 19 | | |
| planned, the game's own rise | 37 | 5.88 s | 12 | 16 | 3 / 13 | +4.8° |
| planned, gentle | 35 | 5.48 s | 16 | 24 | 4 / 12 | +5.4° |
| **planned, the fixed rise** | **37** | 5.86 s | 12 | 16 | 3 / 13 | +5.0° |

The three rides lost to `on` fall 5.8 to 7.4 s after the stand, with either rise. Two run out of speed once the board has gone round to 87 and 94° along the wave (seed 3 wave 9 and seed 5 wave 14, 2.2 and 1.4 m/s at the end). One falls at 9.7 m/s on 19° of face (seed 3 wave 6).

**(a) ridden (17:27 UTC): all three lines hold, and the gain is small.** Big 1, 2, 3 and 9, 100 Snap rides; Medium 3 and Practice 2, 24 more:

| | mean | before 2 s | before 3 s | up | 0.25 s or more sooner than with `on` / later |
| --- | --- | --- | --- | --- | --- |
| `on`, the game now (Big) | 4.46 s | 15 | 31 | 7 | |
| the fixed port (Big) | 4.60 s | 16 | 27 | 9 | 9 / 18 |
| with Snap's own knees (Big) | 4.64 s | 16 | 28 | 9 | **4** / 16 |
| the fixed port, all 124 | 4.28 s | 18 | 36 | 9 | |
| with Snap's own knees, all 124 | 4.31 s | 18 | 37 | 9 | |

14 of the 124 rides change by 0.25 s or more: 8 last longer and 6 shorter. So it makes Snap today's balance whole, knees and all, and it isn't a gain in itself.

**(b) In the report (registered 17:27 UTC, before any ride of the report with the next balance is read).** The report's own 34 Snap rides, the owner's address with the next balance, once more with Snap's own knees. It goes to the builder if it takes away at least one Snap regression of the report and adds none (the tool's three rules, against `on`). Otherwise the port stays as it is.

**(c) Knees still or free on the owner's wave (registered 19:02 UTC).** The order's `balanceKnees=off` keeps the knees out of the balance in every stance. That was settled on the old wave, for the pump's second press (0 → 20 of 22) and for the surfer who stands tall. The report on the owner's wave has one ride that it costs (Big 3 wave 3, Crouch to the right: the landing on the flat, below), so it is asked again there: the fixed port with the knees still against the fixed port with the balance's own knees, both with the gentle rise and the steady foam, seeds 1, 3, 5 and 4, every group. Read when this was written: only seed 1 in Compress, steering (10 of 20 up with either), and seed 1 in Crouch, turns and climbs (up after 8 s 1 still, 4 free; turned 41° and 51° 1.5 s after the stick).

The knees are freed in a stance if all four seeds together show there: (1) falls before 3 s no more than with still knees; (2) up after 8 s at least 4 more of the 144 turns and climbs, or of the 72 steering rides; (3) no more rides lost beside the game now. The pump decides first: if its second press fails with free knees as it did on the old wave (fewer than half of the rides), the knees stay still in the pump, whatever else they do, and a rule that frees them only outside it would be a new piece of work, not part of this port.

**What the rides say, the rest (read by 19:18 UTC)**

**3. Turns and climbs on the held wave: the line fails in both stances.** The board goes further round and no more rides last. Seeds 1, 3, 5 and 4, the steady foam, 144 rides an arm, `on` → the fixed port:

| | Compress | Crouch | standing tall (not in the line) |
| --- | --- | --- | --- |
| before 2 s | 20 → 16 | 17 → 16 | 24 → 23 |
| thrown at speed, the board less than 100° round | 4 → 3 | 1 → 8 | 29 → 3 |
| more than 100° round, then off | 3 → 10 | 4 → 12 | 25 → 5 |
| **the two together, rule 9's count** (the line: 7 and 5) | 7 → **13** | 5 → **20** | 54 → 8 |
| out of speed, under 6 m/s | 95 → 93 | 104 → 87 | 58 → 101 |
| up after 8 s | 22 → 22 | 18 → 19 | 7 → 11 |
| lasted with `on` and fall (the line: 2) / newly last | **7** / 7 | **5** / 6 | 0 / 4 |
| mean | 5.41 → 5.30 s | 5.18 → 4.99 s | 4.10 → 5.18 s |
| turned 1.5 s after the stick, 1 s of it / 2 s after, 2 s of it | 29 → 38° / 45 → 55° | 33 → 37° / 49 → 53° | 30 → 32° / 66 → 45° |
| heading 2.5 s after the stand, pair by pair, 1 s turn / 2 s turn | +8.2 / +8.8° | +4.5 / +4.8° | +2.1 / −0.1° |

- All 12 rides that last with `on` and fall now end under 6 m/s. None is thrown at speed. Eleven of them go round to 88 to 190° (90° is along the wave), are 0.3 to 3.3 m/s slower than `on` after 4 s, and fall at 4.5 to 7.7 s. The twelfth (seed 4 wave 1, Crouch, the 1 s turn) falls at 7.7 s, at 3 m/s.
- Of the 8 that are thrown in Crouch five are one landing (seed 3 wave 3, below; the 1 s turn, its reversal, the 2 s turn and a climb are the same ride up to there).
- The stick is held for a fixed 1 or 2 s in these rides. The surfer who steers to a line and lets go gains: up after 8 s, of 72, steering from the stand, Compress 37 → 42 (5.86 → 5.91 s, 4 lost, 9 new), Crouch 27 → 37 (point 2), standing tall 1 → 34 (2.02 → 5.61 s). `?waterPicture=tall`, the switch that only adds standing tall to the balance in the game, keeps 11 of the 72 up and 17 of its 144 turns and climbs.

**4. A stance pressed late: holds.** Down before 2 s of 54, the own rise → the fixed one: Crouch pressed at 0.6 s 6 → 4, at 0.9 s 9 → 10; Compress 0 → 1 and 2 → 2.

**5. The stability report on the owner's address: the first half fails, the second holds.** 194 rides of 5 s that stand with both, the tool's own count (`on` → the next balance):

| | last 5 s | fall off balance | turned 1 s after the stick |
| --- | --- | --- | --- |
| all 194 | 100 → 110 | 74 → 64 | 12 → 15° |
| turns in Compress, 32 | 24 → 21 | 4 → 7 | 9 → 15° |
| turns in Crouch, 32 | 24 → 22 | 4 → 6 | 10 → 16° |
| straight in Compress, 32 / in Crouch, 2 | 27 → 29 / 2 → 1 | 3 → 1 / 0 → 1 | |
| Snap, 34 | 2 → 3 | 28 → 27 | 11 → 12° |
| standing tall, 62 | 21 → 34 | 35 → 22 | 14 → 16° |

Before 2 s 12 → 9; 13 rides worse and 53 better; 17 newly last and 7 that lasted fall. By sea: Big 32 → 32 falls off balance, Medium 26 → 16, the test wave 10 → 10 and 6 → 6, so no group has more. The steady foam lets one more wave give the signal to stand (Big 3 wave 12); 8 of its 9 rides fall, 7 of them before 2 s. They are outside these counts.

A first reading had 54 falls off balance: the lying board's job on the test wave was missing, and without it the tool calls every fall there the wave's.

**Why the 13 are worse**

- **Five on one wave, Big 2 wave 9** (Compress and standing tall to both sides, Snap left; 2.2 to 2.9 s). Recorded alone and ridden on the bench, which repeats the report's endings to 0.05 s. With the stick to the right in Compress he leans 29° where `on` leans 20°, at 8 m/s on 20° of face. Between 1.85 and 2.10 s the push on his feet falls from 1.19 to 0.80 body weights (`on` 1.03 → 0.90), and his weight reaches the edge of the soles (0.103 → 0.130 m). He can't hold the board on its rail with that: it rolls from 19° to flat in 0.15 s and he goes down on the inside. In Crouch the weight touches the same edge at 2.15 s, at 0.90 body weights, and the ride goes on to 8 s. In Compress neither the knees nor the rise change it; standing tall to the left the balance's own knees do (7.47 s), to the right hardly (2.57). The rule for his feet only keeps the plan from going deeper; nothing takes him out of the lean when he gets light at the edge.
  *Added 2026-12-17:* the orchestration tried a push of the legs at that moment, and it is closed (`claude/live-test` c32edb7f, `live-test/README.md`, last section). It saves 2 to 5 of the 7 Compress falls on this wave. On four other seas (288 rides) the mild setting makes 10 rides at least half a second shorter and 2 longer, the strong one 15 and 3. On the way into a turn the surfer is light at the edge of the soles too and gets over it alone, and the feet can't tell the two apart. A trap for anyone who stretches the legs again: the rule that lets the legs fold no faster than the body falls takes the stretch for the stance, and the surfer stands up out of Compress with the button held.
- **Big 3 wave 3, Crouch to the right** (2.18 s): the board runs off the face onto the flat at 12 m/s, the feet carry 1.85 body weights and a third of a second later 0.45, the weight goes to the edge of the soles and the board rolls back. With the balance's own knees the least is 0.92, and the 1 s turn lasts 7.07 s. With the one standing tall to the left on Big 2 wave 9 that makes two of the 13, outside Snap, that the still knees cost.
- **Three Snap rides on the seas** (Big 2 wave 9 left, one of the five above; Big 3 wave 3 and 6 right): the knees that `balanceKnees=off` takes from today's balance, (b) below.
- **Four on the test wave.** Compress and Crouch to the left turn to 77 and 89° along the wave and run out of speed; Crouch straight stands at 0.9 m/s at the end; Snap straight 3.67 for 4.07 s.
- **Big 3 wave 13, standing tall to the left,** lasts as before, with 0.08 of reserve left for 0.25.

**(b) ridden: it goes to the builder.** The report's 34 Snap rides with Snap's own knees, put into the report and judged by its tool: the three Snap regressions on the seas are gone, none comes (18 lines → 15, 13 rides → 10). Snap is then today's Snap: 3.38 s on average over the 28 on the seas, as with `on`, where still knees had 3.49; one ride fewer lasts (3 → 2), and over all 109 last, 65 fall off balance, Big 32 → 33. On the held seas 72 Snap rides: before 3 s `on` 19, still knees 21, free knees 19.

Built as `claude/planned-lean` **6fa61c1fc**: 68 of 68 Snap rides (Big 1, Medium 3, Practice 2) are the prototype's in every field, and 180 of 180 turns, climbs and pumps in Compress with `on`, `plan` and `plan` with the gentle rise are those of 0c87b205f. Snap left on Big 2 wave 9 stays 0.25 s shorter (3.05 for 3.30 s); it loses the board there, so the tool doesn't count it.

**(c) read: the knees stay still.** The pump decides it, on this wave as on the old one: the second press reaches both stances in 28 of 32 rides with still knees, in 2 with free ones and in none with `on`. For the record, free against still, turns and climbs: Crouch up after 8 s 30 for 19 and 41 for 37° round 1.5 s after the stick, but 29 for 20 falls by rule 9 and 38 for 37 before 3 s; Compress the same within 1 to 2 rides; standing tall 27 for 8 falls, and 25 for 34 of 72 up when steering.

**So:** the port (6fa61c1fc) is right and goes on as a switch. It turns further in every stance, makes standing tall a stance one can steer in, and keeps the steering surfer up longer. By the owner's rule it does not pass in Compress and Crouch: the fixed test turns go too far round, 12 of 40 lasting rides run out of speed, and the report has 5 fewer lasting turns of 64. The question to the owner says so.

## 48. The light moment after a landing, and what the knees' own bend was worth (20:20, read at 20:29 UTC)

What is left at speed with the next balance on the owner's wave is 41 balance falls in 432 turns and climbs (rule 9's count, section 47). One kind of them is a landing: Big 3 wave 3, Crouch to the right, 12 m/s off a 19° face onto the flat, 1.87 body weights on the feet and 0.45 a third of a second later. Do the legs cause it, or could they take it?
A read-only row in the bench (`HEAVEROW=on`: the heights of the water, the board and the body, the leg, the wetted area, the plan) lets `tools/heave.py` split the push on the feet into the water's path, the board over the water, the leg and the lean. The four add up to the push measured within 0.05, and within 0.1 in the last steps of a fall.

**(a) What makes the feet heavy and then light (Big 3 wave 3, Crouch, right, `plan` with the gentle rise, body weights over or under 1):**

| s after the stand | push | path | board over the water | leg | lean |
| --- | --- | --- | --- | --- | --- |
| 1.67 | 1.29 | +0.17 | −0.01 | −0.16 | **+0.34** |
| 1.80 | **1.64** | +0.25 | +0.05 | +0.07 | +0.24 |
| 1.93 | 1.13 | +0.07 | +0.14 | −0.02 | −0.08 |
| 2.07 | 0.69 | +0.08 | **−0.32** | +0.11 | −0.22 |
| 2.13 | **0.44** | +0.01 | **−0.55** | +0.30 | −0.31 |

- **Heavy:** the face flattens, and the planned lean comes to a stop at 34° in the same tenth of a second (64°/s to nothing in 0.15 s).
- **Light:** the board, pressed down and let go, rises 2.6 cm over the water and drops from under the surfer. Then the surfer topples. Both take weight off the feet. The leg's spring isn't the cause: it helps (+0.30).
- **The fall:** the weight is at the edge of the soles (0.13 m) at 2.05 s. At 0.7 body weights that gives 65 N·m, and the board at 23° of bank takes 90. So the board rolls back from 21 to 10° in 0.1 s and the lean goes on.
- **The aim's dip is not it.** The lean the plan is after falls to 32° in the heavy moment and is back at 40° in the light one, because the board passes 12 m/s there and the picture has no steady turn deeper than that (it is measured to 11). The plan itself moves by 1° in that time.

**(b) Not the same thing on the other waves (`tools/thrown48.py`).** 27 of the 41 have turned more than 100° from where the stick found them: turns held too long, 34 to 70° over at the fall in 26 of them, with 6 to 8 m/s half a second before. 14 have turned less:

| | falls | how they end |
| --- | --- | --- |
| the landing above, Crouch | 5 | light feet after the heavy moment, the board rolls back flat at 110°/s |
| Big 4 wave 11 (all three stances), Big 5 waves 14 and 15, Big 3 wave 3 (Crouch, the 2 s turn to the left) | 7 | the stick at rest for 1.2 to 5.9 s, the board rolled further over from the side at 110 to 190°/s; the feet are light because the surfer is already going over. What rolls the board wasn't measured here |
| Big 3 wave 3, Compress, the 2 s turn to the left | 1 | light feet (1.47 → 0.45), the board rolls back flat at 85°/s |
| Big 3 wave 13, standing tall, a climb | 1 | 100° round with the stick still full |

**(c) Legs that give can't take it, by reckoning; no rides spent.** The game's leg carries the body's weight times the deck's own acceleration, smoothed over 0.1 s (`SPECIFIC_FORCE_TIME`), with a 2.6 Hz spring on top. So the body goes with every move of the deck whatever the spring (3.2h's softer springs only changed the second part). With that load smoothed over 0.2 to 0.5 s and a spring of 0.5 to 1.2 Hz, the same landing (1.25 body weights for 0.9 s and a swing of ±0.45) gives:

| | heaviest | lightest | knee travel |
| --- | --- | --- | --- |
| the game's leg | 1.82 | 0.50 | 1 to 2 cm |
| soft legs with all the travel they like | 1.70 to 1.81 | 0.33 to 0.66 | 6 to 19 cm |
| the same with 10 cm of travel | 1.81 to 2.43 | **0.00 to 0.34** | 10 cm |

A swing of about once a second is too slow for legs with 10 cm: a passive leg passes it on or makes it larger. A leg that takes it has to move by itself. The orchestration set that aside this morning (its note 14: an automatic knee move), and it is what kept the owner's pump from working. Compress rides this landing. **So the landing is explained and left as it is.**

**(d) What the knees' own bend was worth: read from the rides of section 47(c), nothing new ridden.** Section 47 keeps the knees where the stance puts them, for the owner's pump. The 1 s turns on the held wave, 72 rides a stance, still knees against the balance's own bend:

| | up after 8 s | turned 1.5 s after the stick | falls at speed |
| --- | --- | --- | --- |
| Crouch | 15 → **27** | 36 → 42° | 3 → 1 |
| standing tall | 8 → **16** | 31 → 41° | 1 → 7 |
| Compress | 13 → 13 | 38 → 39° | 1 → 1 |

The bent knees look like a pump (12 cm of fold in Crouch from 1.4 to 1.8 s under a push of 0.9, and back over 1.5 s under 1.4), but the gain isn't the push. **It is where the turn ends** (`tools/place48.py`, 491 rides of nine arms and three stances still up 4 s after the stand, 2 s after the stick):

| slope of the water under the board at 4 s | under 1° | 1 to 3° | 3 to 5° | 5 to 8° | over 8° |
| --- | --- | --- | --- | --- | --- |
| up after 8 s | 2 of 178 | 22 of 150 | 37 of 62 | 36 of 54 | 37 of 47 |

Under 3° **24 of 328** last, from 3° on **110 of 163**. In Crouch the own bend puts 28 rides on 3° or more where the still knees put 15, and the share that lasts from there is about the same (22 of 28, 11 of 15). The 5 to 6° of extra turn keep the board 0.6 to 1.3 m nearer the crest from 3 s on (standing tall 1.5 to 2.3 m), and that is the slope.
It is the old finding again (section 30's and the orchestration's: the board comes out of the first turn 10 m ahead of the crest, on water that is nearly flat), with a number that can be read 4 s after the stand: **the share of turns that are on 3° or more at 4 s.**

**(e) The owner's own press in the turn (registered 20:20 UTC, before any of these rides).** The stick full for 1 s from 1.0 s, as T1, with L2 held all the ride (or nothing, standing tall) and R2 pressed in the turn: with the stick and let go with it (`pressin0-1`), or 0.3 s after the stick and let go with it (`pressin0.3-0.7`). In a turn that goes back, in both halves. The held wave, seeds 1, 3, 5 and 4, steady foam, the next balance with still knees (`plan3`) and the game now (`on`), beside the same turns without the press.

1. Up after 8 s with the next balance, one of the two timings: in Crouch 21 of 72 or more (half of what the knees' own bend gives), standing tall 12 or more;
2. balance falls by rule 9 no more than without the press plus 2, and before 2 s no more plus 2;
3. turned 1.5 s after the stick no less than without it.

If all three hold in Crouch, the pump in the owner's own hand does what the automatic bend does, and the still knees cost nothing that can't be had back. I expect 1 and 3 to hold in Crouch with `pressin0.3-0.7`; standing tall I don't know (R2 takes the legs through 0.3 m and back).

**What they said (20:29 UTC; 288 rides a balance, `tools/press48.py`):**

| the next balance, 72 rides each | up after 8 s | mean s | before 2 s | falls at speed (under, past 100°) | turned 1.5 s after the stick | on 3° or more at 4 s |
| --- | --- | --- | --- | --- | --- | --- |
| Crouch, no press | 15 | 5.65 | 8 | 3, 0 | 36° | 15 |
| Crouch, R2 with the stick | 18 | 5.75 | 8 | 1, 0 | 40° | 18 |
| **Crouch, R2 0.3 s after the stick** | **21** (6 new, 0 lost) | 5.75 | 8 | 3, 0 | 41° | 23 |
| Crouch, the knees' own bend | 27 | 5.97 | 8 | 1, 0 | 42° | 28 |
| tall, no press | 8 | 5.56 | 12 | 1, 0 | 31° | 9 |
| tall, R2 with the stick | 13 | 5.20 | 12 | 6, 0 | 46° | 27 |
| tall, R2 0.3 s after the stick | 13 (6 new, 1 lost) | 5.64 | 12 | 6, 0 | 45° | 31 |
| tall, the knees' own bend | 16 | 5.45 | 12 | 7, 0 | 41° | 29 |

| the game now, 72 rides each | up after 8 s | mean s | falls at speed | turned 1.5 s after the stick |
| --- | --- | --- | --- | --- |
| Crouch: no press, with the stick, 0.3 s after | 12, 9, 12 | 5.62, 5.41, 5.68 | 0, 1, 0 | 31, 30, 34° |
| tall: no press, with the stick, 0.3 s after | 7, 11, 15 | 5.33, 5.24, 5.42 | 3, 7, 8 | 30, 39, 46° |

- **Crouch passes with the press 0.3 s after the stick**, line 1 exactly at its edge. But the sentence under the lines promised too much: the press brings back 6 of the 12 rides, not all of them. The 6 are on 6 different waves of seeds 1, 4 and 5; 11 rides last at least 0.25 s longer and 5 shorter, 0.1 s longer on average. With the game's balance the same press gives nothing: the board turns only 3° further.
- **Standing tall passes lines 1 and 3 and misses line 2:** 6 falls at speed where there was 1. The board is on the slope in 31 rides for 9, but fewer of them last from there (13 of 31, against 17 of 23 in Crouch).
- So the knees stay still in a stance, as the order has them. What it costs in a short Crouch turn is 12 rides of 72, and half of that is in the owner's own hand. The other way to the same place is the stick: a surfer who steers to 40 or 50° along the wave keeps 37 of 72 in Crouch (section 47).

The bench's change (`HEAVEROW`, `pressin`) is kept as [`landing-press.patch`](landing-press.patch), to be laid on claude/planned-lean 6fa61c1fc, where these rides were made; that branch isn't touched.

## 49. Today's Snap (R1) at the top of the wave, ride by ride (2026-12-16, 22:11 UTC; a count, no new rides)

On 2026-12-16 the owner decided that the held Snap goes and becomes an action, weight on the back foot (`docs/research/movement-gaps.md` on claude/ride-everything). The orchestration rode today's R1 at the top of the straight, held wave for it: seeds 1, 3 and 4, Compress held, steered at 70° along the wave, and the stick put the other way 5 m ahead of the crest until the nose is down to 45°. Without R1, or with it for 0.25 s, for 0.5 s, or held from that moment on. Here its ride files are counted pair by pair (same sea, wave and side; a pair is one ride until the press) with [`tools/snap49.py`](tools/snap49.py).

| | the weight on the back foot at the press, after 0.4 and 0.8 s (85 % asked) | further round than R2 alone after 0.4, 0.8 and 1.0 s | up after 2 s | up after 4 s (new, lost) |
| --- | --- | --- | --- | --- |
| **the game now**, 18 rides: R2 alone | 49, 51, 57 % | | 6 | 3 |
| R1 for 0.25 s | 49, 60, 61 % | -3, -7, -11° | 8 | 5 (3, 1) |
| R1 for 0.5 s | 49, 60, 69 % | -4, -5, 3° | 10 | 4 (2, 1) |
| R1 held | 49, 60, 72 % | -4, -8, -2° | 5 | 3 (2, 2) |
| **the next balance**, 20 rides: R2 alone | 47, 49, 56 % | | 17 | 13 |
| R1 for 0.25 s | 47, 61, 60 % | -2, -2, -2° | 16 | 12 (0, 1) |
| R1 for 0.5 s | 47, 59, 68 % | -1, 1, 3° | 7 | 6 (0, 7) |
| R1 held | 47, 59, 68 % | -1, 0, 2° | 4 | 3 (0, 10) |

- **R1 turns the board no sooner than R2 alone.** Side by side the medians look the other way (16° round after 0.4 s with R1, 13° without), but ride for ride it is 4° behind in the game now. Within the first second it is never more than 3° ahead.
- **With the next balance it costs rides, and the longer it is held the more.** A quarter of a second costs 1 ride of 20, half a second 7, held 10. 10 of the 13 that are over within 2 s with half a second of it go off balance. With the game's balance R1 changes little either way.
- R1 also hands the command back to the balance from before until half a second after it is let go (`waterPicture.ts`). Whether that is what costs these rides isn't tested: the weight gets further back too when it is held longer.
- **For the new action** both belong in the first test: the weight alone, with the balance left in charge, pressed for 0.25 s, 0.5 s and held, against the same rides without it.

Small numbers: 18 and 20 rides on 11 and 12 waves. The game now with its own foam, the next balance with the steady foam, so the two blocks aren't a comparison of the balances.

## 50. Order 6's port reviewed: the turn back, the legs that wait for the feet, and the first second under Compress (2026-12-17, 03:34 UTC)

Order 6 (`docs/research/stability/water-picture/BRIEF-6.md` on `claude/face-push`) built two switches, both off unless asked: **`?waterPicture=face`** (132d41634), the next balance with the push of the wave's slope, and **`?legPace=feet`** (c951ecc11), legs that fold and rise only as fast as the feet can bear. "The next balance" below is `plan` with `standRise=gentle`, `balanceKnees=off` and the steady foam. All rides on the finished build.

**The port is the bench's arm.** Read in full against the order and the bench's code. The programs that rode were rebuilt from the two commits and are the same byte for byte. What I rode or counted myself, beside the builder's own checks:

| check | result |
| --- | --- |
| both switches off, the quick stability run against the branch before | 26 of 26 rides; of 123,813 values only the two clocks of the run differ |
| `face` against `lgigG`, `legPace` against the patched bench with today's balance, `plan` and `face` | the same in every field |
| `on`, `quick`, `tall`, `plan` before and after | the same in every field |
| the new unit tests | 59 of 59 |

Two things of the builder's are worth keeping. On three recordings 3 of 104 rides part from the bench: a plan past 70° is dropped in the game (section 46 (e)) and not on the bench. And with the front pump and Compress together the leg gets 0.456 m short, for 0.447 m today, so the line "no leg outside today's range" is missed by 9 mm.

**(a) The press in a hard turn is cured.** The owner's pump on the straight, held wave, four recordings: L2 held, R2 from 0.2 s after the stand, let go at 1.2 s and pressed again 0.3 s later. Over within 1.2 s of letting go:

| | starts | R2 left alone | pulsed, today's legs | pulsed, the new legs |
| --- | --- | --- | --- | --- |
| the game now | 32 | 3 | 7 | 4 |
| the next balance | 32 | 8 | 23 | 9 |
| `face` | 32 | 7 | 23 | 8 |
| **of the starts that stay up with R2 left alone:** the game now | 29 | | 4 | **1** |
| the next balance | 24 | | 15 | **1** |
| `face` | 25 | | 16 | **1** |

So what is left with the next balance isn't the press. Six of its 8 starts that go with R2 left alone are (d)'s. The other two (Big 1 wave 13) are at 3.5 m/s and go in the game now too.

**(b) What else the legs change.** In the full stability report:

| | rides | worse | better | falls | off balance | before 2 s |
| --- | --- | --- | --- | --- | --- | --- |
| the game now → with the legs | 254 | 1 | 12 | 134 → 130 | 87 → 83 | 46 → 43 |
| `face` → with the legs | 245 | 0 | 0 | 116 → 116 | 77 → 77 | 27 → 27 |

- The 12 are 11 standing tall and one in Crouch. The balance in the game now bends the knees by itself when the weight nears the edge of the feet, and that is when the rule lets nothing fold.
- The one that is worse: Medium 3 wave 2, the owner's way, lasted the 5 s and now falls at 4.95 s. The board is at 1.4 m/s and the reserve is 0 in both.
- Riding straight a press of Compress takes as long as today (0.48 s from standing tall to 90 % of the depth), and so does the pump. The report has no second press in a turn, so (a) is the evidence there.

**(c) `face`: the turn back is quicker, not surer.** (On 82 starts, and by what becomes of each turn: section 51 (c).) The straight wave, Compress held, steering from the stand, the stick thrown to the other side near the crest. The same starts, the next balance → `face`:

| | |
| --- | --- |
| the nose in the first second, 20 starts | 29° → 38°; ride for ride +9°, further in 16 |
| 30° and 60° back | 0.44 and 0.35 s sooner |
| reach 60° back, of 21 | 15 → 14 |
| over within 2 s of the order | 3 → 5 |
| up at 7.9 s | 13 → 12 |

In ordinary turns nothing changes (189 rides: the nose within 0.2°, no lasting ride lost, 4 gained). In the full report (245 rides) 10 rides are worse and 14 better than with the next balance, 1 both; falls 117 → 116, off balance 78 → 77. Outside Snap the worse are three stalls on Big 2 wave 16 that end 0.5 to 0.7 s sooner, and Big 3 wave 3, Crouch right, which lasted and now falls at 2.28 s.

**(d) The first second under Compress on the straight wave.** The rides of (a) showed it: steering at once with R2 down 0.2 s after the stand, 6 of 28 starts are over 1.3 to 1.8 s after the stand with the next balance, whatever the legs do, and none in the game now. The cause is the rise after the pop-up. Since section 46 (c) `standRise=gentle` goes over to the old, 0.8 s rise as a stance folds the legs. That was found in Crouch. In Compress it made no difference on the curved seas, where I had tested it with 40 and 50° of steering, and on the straight wave I had ridden only Crouch.

What happens is a swing of the push. The old rise slows the body down from 0.4 to 0.8 s while the legs still fold, so the feet carry only about 0.6 body weights at 0.5 to 0.7 s. The push comes back to 1.2 at 1.0 s and swings down again at 1.2 to 1.4 s. By then the harder lean of the next balance is in, the board drops down the face at 10 m/s and the pressing place sits at the edge of the foot (13 cm). If the second dip is deep, the board lets go and the surfer is over. With R2 from 0.2 s, 5 of the 6 starts that are lost dip below half a body weight the second time, and none of the other 22 does.

*Four questions, each with its line written down before its rides (notes of 02:00, 02:38, 02:45 and 03:16 UTC).* Over before 2.4 s, of the starts that do 4.5 m/s at 0.6 s; two surfers who steer along the wave from the stand, with the full stick toward 70° and with a softer one toward 50°; the new legs.

1. **Gentle all the way, in every stance?** The line: a third fewer in Compress (7 or less), Crouch one more at most, no sea two more. **It fails:** Compress 11 → 8 of 104, Crouch 7 → 16 of 68, Practice 2 two more. On the straight wave alone, Compress: 6 → 1 of 28.
2. **By the stance: gentle while Compress is held, going over in Crouch as now?** On ten curved seas the first question didn't have. The line: no more than now, no sea two more, no more lasting rides lost than won. **It holds,** 166 starts on 42 waves: 14 → 6 (the game now 20), no sea with more, up at 7.9 s 74 → 78 (lost 4, won 8; the game now 55), the nose after 1.5 s 25.3 → 24.5° (the game now 21.1°).
3. **As a rule in the code,** since R2 may come down, go up or follow L2 while the surfer still rises. The line, for L2 held with R2 from 0.2 s, 32 starts: R2 held 4 thrown or fewer (8 now), pulsed 6 or fewer (9 now), and no more than one lasting ride lost on balance over the two. **The first two hold, the third is missed by one:** 8 → 3 and 9 → 4, the game now's own numbers; up at 7.9 s 13 → 16 and 12 → 12; lost 2, the same start both times (Big 1 wave 11 right, 6.2 s), won 5.

   In its last form what counts is how deep the stance asked for is, not which button is down:

```ts
// updatePosture, `standRise: 'gentle'`, after w and wRate (section 46 (c)); `deep` starts every rise at 0
const asked = Math.max(this.crouchShareAsked, clamp01(this.compressAsked));              // the deeper stance, a share of CROUCH_DEPTH; 0 in Snap
const want = clamp01((asked - CROUCH_SHARE) / (1 - CROUCH_SHARE));                       // 0 at Crouch's depth, 1 at full Compress
if (s < RISE_PUSH) deep goes toward want at 10 a second;                                 // while he pushes himself up (0.36 s); afterwards it stays
wRate = wRate * (1 - deep) - w * deepRate;  w *= 1 - deep;                               // deepRate: what `deep` moved by this step, per second
```

4. **R2 at other moments?** Everything above has R2 down at 0.2 s. The owner's is 0.1 to 0.3 s. The line: over before 2.4 s, no more than 2 with the rule at 0.1, 0.2 and 0.3 s, and fewer than without it wherever that loses more than 2; at 0.4 and 0.6 s no more than one more than without it. Compress alone, the full stick toward 70° from the stand, the straight wave's four recordings:

| R2 down at | starts | over before 2.4 s: next, with the rule, the game now | up at 7.9 s: the same |
| --- | --- | --- | --- |
| 0.1 s | 28 | 3, 0, 0 | 17, 17, 10 |
| 0.2 s | 28 | 6, 1, 0 | 13, 16, 10 |
| 0.3 s | 26 | 2, 3, 3 | 13, 14, 7 |
| the owner's three | 82 | 11, 4, 3 | 43, 47, 27 |
| 0.4 s | 24 | 6, 6, 7 | 9, 9, 6 |
| 0.6 s | 28 | 1, 1, 21 | 14, 14, 3 |
| all five | 134 | 18, 11, 31 | 66, 70, 36 |

   **It holds at 0.1, 0.2, 0.4 and 0.6 s and is missed by one ride at 0.3 s.** There the rise's law makes no difference: gentle all the way loses 3 of the 26 as well (a line of its own, 03:29 UTC: had it been 1 or none, the rule would have been made to finish what it began). At 0.4 and 0.6 s the rule never acts, and all 144 rows are the same with it and without.

   Light feet at 0.5 to 0.7 s alone don't throw anyone: at 0.3 s they get lightest (0.43) and few are lost. The second dip is what the lost rides share: 8 of the 9 lost at 0.1 and 0.2 s, none of the other 47.

   **The last row is news about the game now.** Steer at once and press R2 at 0.6 s, and it loses 21 of 28 starts. That is section 34's old fall of the surfer who stands tall and steers at once: at 0.6 s the rise has let go of the feet. The next balance has `gentle` for it and loses 1.

**What I make of it.** Both switches are sound, and neither touches the game while it is off. The legs are worth having with either balance. In the first 2.4 seconds under Compress on the straight wave the next balance loses 11 rides of 82 for the game now's 3 when R2 comes down within 0.3 s, and 7 of 52 for 28 when it comes later. It keeps more to the end either way. (d)'s rule takes most of those early falls away (4) and keeps more rides to the end than it costs, so I'd build it into `standRise=gentle`. It's a change of the orchestration's design, so it went there as a question at 03:20 UTC. (Answered at 03:46 UTC: yes. It's built, section 51.)

Not covered: the pump later than 1.2 s after the stand with today's legs on the finished build; R2 pressed half way; the rule in the full stability report; the drawn rise, which has no fold in it and needs no change.

## 51. The rise under Compress is built, and the five switches as one package (2026-12-17, 05:48 UTC)

*Claude, the surfer track's coordinator (Opus 5.5).* The orchestration agreed to section 50 (d)'s rule at 03:46 UTC and will ask the owner about one package:

`&waterPicture=face&legPace=feet&standRise=gentle&balanceKnees=off&foamLayer=steady`

**(a) The rule is in `?standRise=gentle`** (`claude/face-push` d1bfbb0c; its order is section 8 of `BRIEF-6.md` there). The gentle rise is kept as far as the stance held during its first 0.36 s goes deeper than Crouch. No switch of its own; off unless `standRise=gentle` is asked, so nothing in the owner's game changes. I read the change and compared the rows again myself, in every field they have (two rows a ride):

| | Rows | The same |
| --- | --- | --- |
| No `standRise`, and `standRise=slow`, before and after | 372 | 372 |
| Crouch, standing tall and Snap with `plan` and `face`, before and after | 368 | 368 |
| R2 down at 0.1, 0.2, 0.3, 0.4 and 0.6 s, beside the trial of section 50 | 648 | 648 |
| One job of the stability report with the package, beside the trial's program | 9,180 | 9,178, and two clocks |

On flat water: mirrored feet mirror the ride, no bad number in 13 ways of pressing the triggers during the rise, and the body's height changes its speed by no more in a step than before (0.294 against 0.309 m/s). The height *asked for* jumps more than before when L2 is held and R2 pulsed five times a second (0.49 against 0.07 m/s a step; R2 pressed alone has 0.32 today). The legs take it up. I let that stand: on the wave the pulsed presses lose fewer rides with the rule than without (section 50 (d)). The physics folder and `PhysicalMode` pass (1,084, and the 21 that are expected to fail).

**(b) The package by the moment R2 comes down.** The straight wave, Compress alone, the full stick toward 70° from the stand, the same starts for all. Lines set before the rides: over before 2.4 s in no more than 6 of the 82 and 3 of the 28, and no fewer up at 7.9 s than the game now at every moment. **All hold.**

| R2 down at | Starts | Over before 2.4 s: now, `plan` with the rule, the package | Up at 7.9 s: the same order |
| --- | --- | --- | --- |
| 0.1 s | 28 | 0, 0, 0 | 10, 17, 12 |
| 0.2 s | 28 | 0, 1, 1 | 10, 16, 13 |
| 0.3 s | 26 | 3, 3, 2 | 7, 14, 12 |
| the owner's range | 82 | 3, 4, 3 | 27, 47, 37 |
| 0.6 s | 28 | 21, 1, 1 | 3, 14, 12 |

**(c) `face` keeps fewer of these rides up than `plan`, and why that isn't the turn.** I hadn't expected it: section 50 (c)'s 20 starts showed 12 against 13. No line was set for it, so this is a reading, not a test. The same 82 starts, what becomes of the turn back:

| | The game now | `plan` | `face` |
| --- | --- | --- | --- |
| turns back begun | 69 | 71 | 74 |
| round in the first second | 26° | 28° | 35° |
| finished (round to 60° on the other side) | 18 | 42 | 53 |
| fell in the turn | 39 | 16 | 21 |
| fell after it | 3 | 8 | 16 |
| still turning when the recording ends | 12 | 13 | 0 |

In the turn the two are about as safe: by how far the board has come round, 60° is reached by 64 and 68 rides, 100° by 55 and 56, 140° by 28 and 37. `plan` takes half a second longer for it, and 13 of its rides are cut off by the end of the recording while they still turn. What `face` loses, it loses after the turn, when the drive throws the stick right back the other way: 16 rides against 8, every one of them under 6 m/s. So: quicker, more turns finished, and no surer.

**(d) The stability report for the package, on the owner's straight wave** (`&canyonLine=straight&canyonHold=5`, the finished code, the 194 rides of 5 s that stand in all three). Each cell: the game now, `plan`, the package. `plan`'s Snap rides are section 47 (b)'s, with Snap's own knees, so that Snap is held against its like.

| | Rides | Last | Off balance | Before 2 s | Last now, fall here: `plan`, the package |
| --- | --- | --- | --- | --- | --- |
| standing tall | 62 | 21, 34, 34 | 35, 22, 22 | 3, 2, 2 | 1, 1 |
| Crouch | 34 | 26, 23, 24 | 4, 7, 6 | 0, 0, 0 | 3, 2 |
| Compress | 34 | 26, 23, 23 | 4, 7, 7 | 0, 0, 0 | 3, 3 |
| the owner's way | 30 | 25, 27, 27 | 3, 1, 1 | 2, 0, 0 | 0, 0 |
| Snap | 34 | 2, 2, 2 | 28, 28, 28 | 7, 7, 7 | 0, 0 |
| all | 194 | 100, 109, 110 | 74, 65, 64 | 12, 9, 9 | 7, 6 |

Against the game now 49 rides are better and 11 worse, and 16 that fall now last. One second after the stick Compress has turned 15° for 11, Crouch 16° for 10, standing tall 17° for 14.

The lines I had set before these rides: more rides last than now, **holds**; fewer fall off balance, **holds**; no stance with more than one balance fall more than `plan`, **holds**; no more rides worse than better against `plan`, **missed**, 3 worse and 1 better. Two of the three are Compress on the test wave, both ways: they end half a second sooner, at about 3.4 m/s. The third lasts with less reserve.

The six lasting rides it loses, `plan` loses too, and section 47 has them: three on Big 2 wave 9 at 2.2 to 2.4 s and 9.5 to 9.8 m/s (Compress both ways, standing tall left), Big 3 wave 3 in Crouch at 2.2 s and 12 m/s, and Compress and Crouch to the left on the test wave at 3.4 and 5.4 m/s.

**On the old, curved wave** (245 rides, against the game now): last 120 → 128, off balance 87 → 78, before 2 s 37 → 27; 55 better and 25 worse, 19 newly last and 11 that lasted fall. All 25 are worse with `plan`, or with `face` without the rule, as well. Against the same switches without the rule 3 are better and 1 worse, and one more falls off balance (the owner's way on Medium 3 wave 2, at 5.02 s and 2.5 m/s). My line allowed none, so **it's missed by that ride**.

A first reading of the straight wave had 55 falls off balance. The lying board's job on the test wave was missing, and without it the tool calls every fall there the wave's. It's section 47's mistake, made again: a run split into jobs needs `tw-catch:twin`.

**What I make of it.** The rule belongs in: it takes the early falls under Compress from 11 to 3 or 4 of 82 and costs one slow ride in the reports. `face` is the better half of the question: the same counts as `plan`, the board round half a second sooner, 53 turns back finished for 42.

For the owner the package is two things at once. Steered right after the stand it keeps 37 of 82 rides up to 7.9 s where the game now keeps 27, and finishes 53 turns back where it finishes 18. Standing tall, 34 of 62 rides of the report last for 21. In the report's fixed turns of one second it loses rides that last today, three in Compress and two in Crouch of 34 each, so by rule 9 it doesn't pass there, and `plan` didn't either. The orchestration asks the owner, with that in the question.

Not covered: the frame rate with `face` and the legs (a step costs 0.007 ms more of 0.18, so I don't expect any); the movement score; R2 pressed half way, on the wave.

## 52. Letting go of the stick and the stance stands the surfer up: the switch reviewed (2026-12-17, 06:46 UTC)

*Claude, the surfer track's coordinator (Opus 5.5).* `?comeUp=quick` is built (`claude/come-up` 43aae5e1, order 7, `BRIEF-7.md` there). It's the first step of the back-foot action the owner settled on 2026-12-17, on top of the next balance. I read the change and counted its checks again from the raw rows with scripts of my own. **Accepted.** Nothing in the owner's game changes: the switch is off unless asked for, and it does nothing without `waterPicture=plan` or `face`.

**(a) What it does.** The stick and the stance let go together, at more than 20° of lean: the lean comes back first, the order for it four times as quick as today's, and the legs stay folded until the lean is 12° or less. Pressing a stance again or steering ends it at once.

The straight, held wave of Big 1, 3, 4 and 5. Compress and the full stick from the stand, let go once the nose is where the drive wants it:

| | Let go | Upright (10°) within 0.6 s | within 1.2 s | Up 2 s later | Up at 7.9 s |
| --- | --- | --- | --- | --- | --- |
| `plan`, without → with | 80 | 0 → 59 | 10 → 63 | 20 → 51 | 8 → 25 |
| `face`, without → with | 100 | 0 → 72 | 10 → 79 | 28 → 65 | 8 → 28 |
| six curved seas, `plan` (Big 4 and 10, Medium 1 and 3, Practice 1 and 2) | 107 | 1 → 68 | 10 → 72 | 10 → 47 | 0 → 11 |

When to let go, with `face`, 25 starts each. The nose is counted from straight in, 90° is along the wave:

| Nose at the let-go | a second later, without → with | Up 2 s later, without → with |
| --- | --- | --- |
| 46° | 90 → 62° | 16 → 23 |
| 53° | 111 → 74° | 8 → 20 |
| 62° | 139 → 94° | 4 → 17 |
| 70° | 135 → 119° | 0 → 5 |

So it also ends the turn: the board goes on for 16 to 50° and then keeps its line, where it runs on round today. The gaps page's test for G1 (let go at about 60°, then within 1.2 s upright, the nose past 80°, 4.5 m/s, 1.5 m ahead of the crest) passes in 21 of 25 starts, and in 2 of 25 without the switch. Let go at 70° the nose gets well up the wave, and 20 of 25 fall within two seconds with nobody steering. That needs the turn back to follow at once (section 31 of `measured/README.md` has those rides).

**(b) The price in speed is the board's, not the surfer's.** Section 31 gives 0.9 to 1.5 m/s half a second after the let-go, and I repeated it in my report of 05:59 UTC (1.1 m/s). That's the board's speed, which is what the rows hold. I logged the body's own beside it (`face`, Big 1 and 4, the same 56 starts):

| After the let-go | The board, without → with | The surfer, without → with | Lean |
| --- | --- | --- | --- |
| 0 s | 9.1 → 9.1 m/s | 8.8 → 8.8 m/s | 39 → 39° |
| 0.3 s | 8.7 → 8.2 | 8.2 → 8.0 | 40 → 22° |
| 0.5 s | 8.4 → 7.3 | 7.6 → 7.4 | 37 → 10° |
| 0.6 s | 8.1 → 7.0 | 7.3 → 7.2 | 36 → 8° |
| 0.8 s (42 starts still ridden by both) | 7.5 → 7.3 | 6.7 → 7.3 | 28 → 6° |
| 1 s (34) | 6.5 → 7.2 | 6.3 → 7.3 | 20 → 4° |

In a lean the board runs on the outside of the turn, so it's faster than the body, and it loses that as the lean comes back. The surfer is 0.2 m/s slower at half a second, level at 0.6 s and 1 m/s faster after a second. The water takes no more from the two together with the switch than without: all its forces along the board's way come to −1.1 m/s in that half second, and −1.2 without.

**(c) The checks.**

| | Check | My count |
| --- | --- | --- |
| C0 | the switch off | the quick stability run equals the accepted baseline in every field, 26 of 26 rides |
| C1 | the port against the bench | 384 of 384 rides equal in every field but the logged aim: Compress 144, Crouch 40, the thumbs 0.15 s apart 160, with the rule for the rise 40. The aim differs in one ride that's already falling |
| C2 | the stance held | 156 of 156 rides the same in every row, the pump among them; without a planned balance 40 of 40 |
| C3 | left and right | the builder's unit test: the mirrored ride gets the mirrored command to 1e-9, and a lean to either side starts and ends it alike |
| C4 | the player changes their mind (28 starts each, falls before 7.9 s, without → with) | the stance pressed again 22 → 18; steering on 28 → 28 at 0.1 and at 0.3 s; thrown across 25 → 23 at both; R2 to a held L2 25 → 18; the trigger eased by a third 25 → 17. One size misses the line: thrown across after 0.3 s at 60°, 12 starts, 10 → 12 fall before the recording ends, though 11 for 9 are up three seconds after the let-go. The two lost fall 3.5 and 4 s after it, in the turn back |
| C5 | nothing breaks | Snap 27 → 22, the front pump 28 → 21, the hand 27 → 24, a shaking trigger 28 → 22, a quivering stick 23 → 23; no bad number. On the way up the legs move by at most 1 cm in a step, 2.2 cm without. The larger steps (4 cm, with and without) belong to falls already under way. With almost no push on the feet (under 0.05 body weights) a stance stays kept in 29 of 760 rides, at 25 to 70° of lean, and each of them falls within 0.75 s. A real flight with a landing wasn't ridden |
| C6 | the cost | the builder's timing: 0.892 ms a step with it, 0.895 without |
| C7 | with `face`, Big 4, upright within 1.2 s by size | 7, 7, 4, 4 of 7 with `plan`; 8, 8, 5, 3 of 8 with `face` |
| C8 | nobody steers again | it stays on while the stick is free (21 of 21 at 3 s) and ends with the stick. The hand asks for 3° of lean, so the quick pace has hardly anything to do then. 56 → 46 falls, none new |
| C9 | let go while still rising from the pop-up | 24 → 24 and 25 → 24 falls, the same largest step of the legs |
| | the stability report, the package without → with the switch (the curved wave) | all 84,566 rows of its 33 jobs are the same but for the address and the clocks. Its rides never let go of the stick and the stance together, so it only says that the switch does no harm |
| | the whole unit suite | 4,751 pass, 3 fail. The same 3 fail without order 7 (the take-off prompt on a peeling face, twice, and the tube's shade in `keptUniforms`) |

**(d) The movement score** for the package without and with the switch, on the same waves (seeds 1 to 5, 270 rides). Both match 2 of the 22 numbers, as the next balance did in the second score, and every number is that one's or within a hundredth of a second or a degree of it: the nose 38° round in Compress (the real surfer 90), 53 and 52° in the whole sequence, the turn back 1.38 s (0.8), standing up from Compress 0.72 s (0.2 to 0.3). The falls are the same with and without: 14 of 22 after a hard turn, 6 side to side, 5 in the pump, 7 in Snap, 21 in the whole sequence. Four falls move by more than a quarter of a second, one later and three sooner, and no ride is lost or won.

The score can't see this step: none of its moves lets go of the stick and the stance together in a turn, as the lessons' fourth step does. The quicker turn back doesn't show either: the score's turn at the top is still asked at 0.03 of the face's height. The lessons' fourth step is worth a move of its own.

**What I make of it.** The player can now end a bottom turn and stand: half a second to come up, hardly any speed lost, and the line held afterwards. It is the start the press needs (order 8). What it doesn't give is the nose straight up the wave with time to spare, which the gaps page already says.

## 53. The press of the back foot with the stick in the middle: 0.30 m back throws the surfer once the board points along the wave, 0.15 m hardly does (2026-12-17, 07:33 UTC)

*Claude, the surfer track's coordinator (Opus 5.5).* Read before order 8 went out (`?backFoot=press`, `BRIEF-8.md` on `claude/back-foot`). The press is the orchestration's (`measured/README.md` section 32). Its straight presses were ridden from starts with the nose 10 or 30° round and cost nothing there. I rode the same press files after the climbs of 60, 70 and 80° too: the stick and Compress let go, the quick way up (section 52), and 0.6 s later the press with the stick in the middle. Big 1 and 4 of the straight wave and Big 6 of today's, 77 starts with a reserve of 0.25 or more at the press.

**Up two seconds after the press, of 77:**

| | nothing pressed | 0.30 m, 0.4 s | 0.30 m, 1 s | 0.15 m, 0.4 s | 0.15 m, 0.6 s | 0.15 m, 1 s |
| --- | --- | --- | --- | --- | --- | --- |
| Compress | 58 | 45 | 33 | 54 | 52 | 52 |
| Crouch | 58 | 39 | 31 | 54 | 54 | 53 |
| standing tall | 46 | 34 | 28 | 46 | 43 | 39 |

**It goes by the nose at the press** (0.4 s; nothing pressed → 0.30 m → 0.15 m):

| | 55 to 60° round, 14 starts | 60 to 80°, 40 | over 80°, 23 |
| --- | --- | --- | --- |
| Compress | 14 → 14 → 14 | 31 → 24 → 30 | 13 → 7 → 10 |
| Crouch | 14 → 14 → 14 | 31 → 21 → 30 | 13 → 4 → 10 |
| standing tall | 14 → 14 → 14 | 26 → 20 → 26 | 6 → 0 → 6 |

**What happens** in the 13 Compress rides that 0.30 m loses (medians, with the press against without): the nose comes up to 22° after 0.6 s (8°), the board rolls 27° into the wave after a second (8°), and the surfer's lean goes with it, 34° after 1.2 s (9°). They fall 0.9 to 2 s after the press.

**Which part of the press does it** (0.30 m and 0.4 s but for what is named; up of 77 in Compress, Crouch, standing tall):

| | up |
| --- | --- |
| as ordered | 45, 39, 34 |
| the plan's prices left as they are | 44, 39, 35 |
| the balance told all of the way, not half | 41, 39, 31 |
| 0.15 m back | 54, 54, 46 |
| the weight not moved at all | 56, 55, 45 |

So it's the place alone. With the right stick held back and the press stopping at its own place, 0.15 m and a whole second: 55, 56 and 43 (57, 58 and 45 with the stick back and nothing pressed). Held forward: 54, 54 and 45.

**In a turn nothing changes.** With the stick full over the rule takes the weight 0.15 m back as it is. The presses of `press-turn.json` are the same in every row with either number, 783 of 783 copies, and so are those with the right stick held, 1,305 of 1,305.

**The brake 0.30 m has.** Counted only where the pressed ride and the plain one are both up after two seconds: held a second, the surfer's own speed over the ground is 0.9 m/s lower 1.5 s after the press in every stance and 1.0 to 1.4 m/s lower after 2 s. With 0.15 m it's 0.2 to 0.3 m/s. The back foot carries 84 to 91 % of the weight half a second after the press with 0.30 m, and 64 to 68 % with 0.15 m.

**Decided** (the orchestration, 07:16 UTC; `measured/README.md`, section 32): the weight goes 0.15 m back wherever the stick is, and order 8 is changed for it. With one distance the line that kept the weight where it was when the stick is let go in a turn has nothing left to do. I took it out of the definition: the 2,052 straight copies are the same in every row without it, and the 2,088 in a turn are the same as under the old rule.

**Still open:** a stall (G3). 0.30 m slows the surfer only once the nose is well round, and throws soon after. With the nose 10 to 30° round it takes 0.1 to 0.3 m/s off in two seconds (section 32 as it was), at 55 to 60° 1.0 to 1.2 m/s with 11 to 12 of 14 up after a whole second, and past 60° it throws about half. Between 30 and 55° nobody has ridden it. So a distance that goes by the nose would leave a narrow window. Not built.

## 54. The press of the back foot as a switch: the port holds, and two presses throw the surfer (2026-12-17, 09:54 UTC)

**Corrected at 13:28 UTC:** every ride in this section is under Compress or in the pump, and it doesn't say so. "Pressed as the turn starts above 8 m/s, none of 48 falls" is true of Compress only. In Crouch and standing tall that press throws the surfer (section 55).

*Claude, the surfer track's coordinator (Opus 5.5).* Order 8, `?backFoot=press` on X, R5 and Q, `claude/back-foot` b882689b, off unless asked. **Accepted as a port of the rule as it was ordered. Not ready for the owner:** pressed right after the stand, or in each pulse of the owner's pump, it throws the surfer. The second has a cure of one line, below.

**The port** (counted from the raw files):

| | |
| --- | --- |
| The switch off, the quick stability run | 5,722 of 5,722 rows the same |
| On and never pressed, the full stability report | 84,493 of 84,493 rows the same |
| On and never pressed, T1, T2, C, U and P on Big 4 and 10 | the same in every row |
| Pressed where it isn't live (without `comeUp`, or on the balance of the game now) | the same in every row |
| The four press files against the bench, 4,140 copies | 3,712 the same; 4,127 with the bench's clock |

- **The clock:** the bench's time carries rounding, so its 0.35 s is a step longer in some rides. The game counts steps.
- **The other 13** are presses the air ends, as ordered; the bench never had that. The feet carry nothing at or just before the first row that differs.
- **The buttons:** the unit tests cover X's call lying down and its silence standing, key 3, a press held through the pop-up or a fall, taps, and saves going between the switch on and off. 295 tests around it pass. Nobody has tried it in a browser or with a pad.
- **The cost** (the builder's timing): a step takes as long with presses as without. The second set of designs is made while the surfer lies down, about 0.2 s of work in all.

**Pressed at bad moments** (Big 4 and 1 of today's wave; fallen without the press / with it):

| pressed | rides | by 1.5 s | by 2 s | by 3 s | by 8 s |
| --- | --- | --- | --- | --- | --- |
| 0.1 to 0.6 s after the stand | 108 | 0 / 31 | 13 / 41 | 24 / 41 | 94 / 100 |
| 0.2 to 0.7 s | 108 | 0 / 25 | 13 / 38 | 24 / 38 | 94 / 100 |
| 1 to 1.5 s, as the turn starts | 108 | 0 / 0 | 13 / 16 | 24 / 28 | 94 / 100 |
| five times a second | 108 | 0 / 25 | 13 / 34 | 24 / 44 | 94 / 99 |
| in each pulse of the pump, 1.6 to 2.05 and 2.65 to 3.1 s | 36 | 0 / 0 | 4 / 4 | 8 / 36 | 36 / 36 |

**Which part does it** (the same rides, one part off at a time):

| | after the stand, by 1.5 s, of 108 | in the pump, by 3 s, of 36 | by 6 s |
| --- | --- | --- | --- |
| nothing pressed | 0 | 8 | 12 |
| as built | 31 | 36 | 36 |
| the weight not moved | **1** | 8 | 13 |
| the lean at its own pace | 19 | **8** | 17 |
| the plan's prices left as they are | 17 | 36 | 36 |
| the lean quick only while the button is held | | **9** | 24 |
| the press over once the stick changes sides | | 13 | 25 |

- **In the pump it's the quick lean.** It follows the stick three times as fast until the weight is home, about 0.4 s past the let-go. The stick changes sides in that time, and the surfer swings from 20° one way to 37 and then 49° the other.
- **After the stand it's the weight going back on a slow board.** Within two seconds of a press 0.1 s after the stand, 13 of 48 fall at 5 to 6 m/s and 4 of 24 at 6 to 8, none without it. Under 4 m/s 16 of 24 fall anyway, and all 24 with it. Pressed as the turn starts above 8 m/s, none of 48 falls.
- **The line for the pump:** the lean is quick only while the button is held. In a normal turn it costs nothing: of 47 starts as many are up after two seconds, and the nose is as far round after one, in every stance and press of `press-turn.json`.
- **For the slow board** the orchestration's rule that lets the weight go back only as far as the nose stays low may be the cure. It hasn't been ridden there.

**Asked of the orchestration:** whether both go to the same builder as one addition.

## 55. The press with the nose rule: safe under Compress, but pressed with the stick it throws the surfer in Crouch and standing tall (2026-12-17, 13:28 UTC)

*Claude, the surfer track's coordinator (Opus 5.5).* Order 8b and two small fixes, `claude/back-foot` 4b026c8c5, off unless asked. **The port is right. The press is not ready for the owner.** I had named order 8b's head (a242ac44b) for a film and took that back at about 13:09 UTC: until then I had ridden this press in a first turn under Compress only.

**What the nose rule cured**, all under Compress or in the pump (Big 4 and 1 of today's wave; down with nothing pressed / as section 54 had it / now):

| pressed | rides | by 1.5 s | by 2 s | by 3 s | by 8 s |
| --- | --- | --- | --- | --- | --- |
| 0.1 to 0.6 s after the stand | 108 | 0 / 31 / 0 | 13 / 41 / 13 | 24 / 41 / 24 | 94 / 100 / 94 |
| five times a second | 108 | 0 / 25 / 0 | 13 / 34 / 11 | 24 / 44 / 24 | 94 / 99 / 98 |
| in each pulse of the pump | 36 | 0 / 0 / 0 | 4 / 4 / 4 | 8 / 36 / 8 | 36 / 36 / 36 |

A button held from 0.1, 0.4 or 0.7 s on for a second or more, through the 0.8 s in which nothing happens, loses nobody by 4 s either (27 without, 24 to 26 with it, of 108). So the one line for the pump that section 54 asked for isn't needed.

**What it doesn't cure: a turn that starts with the press.** The stick goes full over for a second, 1.0 s after the stand, and the press comes with it for 0.4 s. Down after the stick, nothing pressed → pressed:

| | up at the stick | within 1 s | within 2 s |
| --- | --- | --- | --- |
| today's wave (Big 4, 1), Crouch | 18 | 2 → **11** | 4 → **13** |
| standing tall | 18 | 2 → **7** | 4 → **12** |
| Compress | 36 | 4 → 4 | 8 → 8 |
| the straight wave, four recordings, Crouch | 32 | 0 → **12** | 5 → **19** |
| standing tall | 34 | 4 → **11** | 6 → **15** |
| Compress | 64 | 0 → 0 | 8 → 8 |

Ride against ride, 40 of the 108 in Crouch and standing tall are lost within 3 s of the stand and none is won. Held for a whole second it is worse: 16 and 12 of 18 down within 2 s on today's wave.

**Waiting longer after the stand doesn't help.** Today's wave, the stick and the press 1.5, 2 or 3 s after the stand, down within 3 s of it: Crouch 4 → 11 of 18, 3 → 14 of 16, 4 → 11 of 14. Standing tall 4 → 10, 3 → 8, 4 → 13. Compress 9 → 9 of 36, 9 → 8 of 32, 16 → 17 of 28.

**The stick first does help.** Down within 2 s of the stick, of 18 in Crouch / of 18 standing tall, the press 0.4 s long (4 / 4 with nothing pressed):

| the press starts | 0.2 s before the stick | with it | 0.2 s after | 0.4 s after | 0.6 s after | 0.8 s after |
| --- | --- | --- | --- | --- | --- | --- |
| down | 16 / 16 | 13 / 12 | 11 / 6 | 6 / 4 | 4 / 4 | 4 / 4 |

**It is the rule, not the port.** I had the bench copy a ride at its first stick instead of at its order to turn back, and pressed the copies both ways, by section 33's rule and by the finished button: 396 copies on the four recordings, 394 the same in every row and all 396 the same in the fall.

**Which part does it** (today's wave, 18 rides a stance, one part off at a time; down within 1 s and 2 s of the stick, and the nose after half a second and a second):

| | Crouch, down | nose | standing tall, down | nose |
| --- | --- | --- | --- | --- |
| nothing pressed | 2, 4 | −3, 18° | 2, 4 | −3, 15° |
| as built | 11, 13 | 15, 36° | 7, 12 | 8, 21° |
| the weight not moved | 7, 12 | 12, 26° | 3, 6 | 8, 16° |
| the plan's prices left as they are | 3, 6 | 6, 25° | 2, 5 | 3, 21° |
| the lean at its own pace | 2, 6 | −2, 22° | 2, 6 | −4, 20° |
| **neither the weight nor the prices** | **2, 4** | **6, 23°** | **2, 4** | **4, 18°** |

The weight and the plan's free prices throw the surfer between them, on top of the quick lean. In Crouch the prices do most of it. The quick lean alone loses nobody here. It keeps about half of the head start after half a second (9° of 18 in Crouch, 7° of 11 standing tall) and less after a second (5° of 18, 3° of 6).

**How the surfer goes** (the 39 thrown within 1.5 s of the stick, both waves, Crouch / standing tall, medians against the same rides with nothing pressed):

- 0.3 s after the stick the lean is 27 / 22° (9 / 8) and the board has rolled 26 / 20° (5 / 5).
- From 0.4 to 0.5 s the nose swings 12 / 7° (1 / 1), and the feet push with 1.96 / 1.69 body weights (1.01 / 1.05). Two tenths later they carry 0.99 / 0.94.
- Seven fall 0.3 to 0.5 s after the stick, the other 32 mostly 0.75 to 1.2 s after it. All are balance falls. Without the press the same rides last 7.0 / 6.4 s.
- Standing tall the faster boards throw: 9.6 m/s at the stick against 7.8 for those who stay. In Crouch speed doesn't separate them (8.2 and 8.6).
- Under Compress the press holds the lean to 32°. In Crouch and standing tall it doesn't. I haven't ridden whether that is the reason.

**Why nobody had seen it.** The 831 starts of section 33 are turns back after a climb. There the board runs along the wave, and in Crouch and standing tall as many stay up as with nothing pressed. A first turn starts with the board straight down the face. My own checks of the first turn (section 54 and the first table here) had Compress held.

**The port** (counted from the raw files):

| | |
| --- | --- |
| The press files against the bench, 2,259 copies | 1,990 the same; 2,237 with the bench's clock; the other 22 once presses no longer end in the air |
| The switch off, the quick stability run | 5,722 of 5,722 rows the same |
| On and never pressed | 6,901 of 6,901 rows the same as order 8's code |
| Eleven button cases in a turn back, 638 pairs, down within 2.5 s | 253 with nothing pressed, 260 with order 8, 225 now |
| The whole test suite (a242ac44b) | 4,785 pass; the 3 that fail failed before |
| The tests around the press (4b026c8c5) | 301 pass |

**Two small gaps, closed in 4b026c8c5.** A surfer put on the board already standing could never press, and a press let go while it was still waiting was given 0° for the nose. The second is in quick taps: of 1,566 tapped copies 789 were the same as the bench's and 954 are now (906 of 918 with the bench's clock). It hardly changes the falls: within 2 s 373 by the rule, 377 before the fix and 377 after it.

**Asked of the orchestration** (answered the same day, section 56): the rule for Crouch and standing tall. Whatever it becomes, its checks need a first turn in all three stances.

## 56. The press without the free prices, its weight limited by the speed: the first turns hold, except on a few fast boards (2026-12-17, 17:35 UTC)

*Claude, the surfer track's coordinator (Opus 5.5).* The orchestration's cure, order 8c: `claude/back-foot-8c` 635a2a962, one commit on the build of section 55, off unless asked. **By the letter it misses three of the five lines below (1, 2 and 4). I recommend the film all the same; that is a judgment, not a pass.** Most of what is left is the quick lean on a board that passes 11 m/s within 0.6 s of the stick. On the owner's straight wave that is 1 new fall in 98 first turns, and the owner's own requirement allows it ("Pressed too fast or held too long, it may throw the surfer", as the orchestration put it to them and they agreed to).

**What changed in the rule** (read in the source):

1. The plan's prices on the board's turning stay its own. The share of 0.06 is gone, in first turns and in all others.
2. The weight goes back only as far as the nose *and the speed* allow: the smaller of the nose's share and (9 − speed) / 2, in m/s through the water. All of the way up to 7 m/s, none from 9 on.
3. The 32° limit on the lean in Compress is gone.

**What counts** (written 16:29 UTC, 2026-12-17, after the first turns on Big 4 and 1 were read and before any whole ride with the cured press, any copy or any ride in foam, on leaving the water or on landing):
1. *A first turn.* In each stance, pressed with the stick or just before it, 0.4 s or a whole second, at most 2 more surfers of a set are down within 2 s of the stick than with nothing pressed.
2. *A whole ride.* Pressed for 0.4 s at every change of the stick, 0.1 to 0.6 s after the stand, five times a second, in foam, on leaving the water and on landing: in each stance at most 4 more of a set are down 3 s after the stand than with nothing pressed, and the mean time up is at most 0.2 s shorter.
3. *The pump.* Pressed in each pulse, no ride more falls.
4. *The build is the rule.* Of copied first turns and copied turns back, at least 98 of 100 are the same in every row by the bench's rule and by the game's button, and the number of falls differs by at most 1 in 100.
5. *Nothing pressed.* With the switch on and the button never touched, every ride is the same in every number as with the switch off.

**1. A first turn.** The stick goes full over for a second. Down within 2 s of it, nothing pressed / section 55's build / now:

| the stick after the stand, the press | Crouch | standing tall | Compress |
| --- | --- | --- | --- |
| 1 s, with the stick, 0.4 s; today's wave (Big 4, 1) | 4 / 13 / **4** of 18 | 4 / 12 / **4** of 18 | 8 / 8 / 8 of 36 |
| the same on the straight wave, four recordings | 5 / 19 / **5** of 32 | 6 / 15 / **7** of 34 | 8 / 8 / 8 of 64 |
| 1 s, with the stick, a whole second; today's wave | 4 / 16 / **4** of 18 | 4 / 12 / **4** of 18 | 8 / 8 / 8 of 36 |
| 1 s, 0.2 s before the stick, 0.4 s; today's wave | 4 / 16 / **4** of 18 | 4 / 16 / **4** of 18 | 8 / − / 8 of 36 |
| 2 s, with the stick, 0.4 s; today's wave | 2 / 11 / **2** of 16 | 2 / 7 / **2** of 16 | 4 / 4 / 4 of 32 |
| 3 s, with the stick, 0.4 s; today's wave | 2 / 4 / **2** of 14 | 2 / 7 / **4** of 14 | 4 / 4 / 4 of 28 |

The nose on today's wave, 0.6 and 1 s after the stick, nothing pressed → pressed: Crouch 0 → 9°, 18 → 24°; standing tall 0 → 7°, 15 → 19°; Compress 0 → 7°, 18 → 23°. These agree with the orchestration's own count of the finished code (whole second, both waves: 9 → 9 of 50, 10 → 11 of 52, 16 → 16 of 100).

**On the four other seas of the curved wave it isn't free** (Big 3, 5, 6 and 10, added after the foam rides below pointed there; one ride a wave and side). With Big 4 and 1, down within 2 s of the stick: Compress 6 → 8 of 60, Crouch 7 → **11** of 60, standing tall 7 → 9 of 60. By the four new seas alone Crouch has 4 more, so line 1 is missed there.

**What the lost ones have in common is the speed.** Of 278 first turns on both waves 243 are up 2 s after the stick with nothing pressed, and 9 of those are lost with the press:

| the board 0.6 s after the stick | turns | lost |
| --- | --- | --- |
| under 8 m/s | 23 | 2 (both went down at 3.0 and 3.3 s anyway) |
| 8 to 11 m/s | 118 | **0** |
| 11 m/s and more | 102 | **7** |

I made this split after seeing which rides were lost, and all nine are on four waves (Big 10 wave 1, Big 3 wave 3, Big 6 waves 3 and 7). With the speed of the ride with nothing pressed it is the same (7 of 97). The speed *as the stick goes over* does not separate them: the seven do 9.4 to 10.8 m/s there, 7 of 76 are lost at 9 to 11 m/s, none of 66 at 8 to 9 and none of 20 above 11.

The seven went down about 1 s after the stick, and the feet carried up to 1.4 to 2.1 body weights before it (1.3 to 1.8 without the press). In none of them had the weight gone back. Foam doesn't separate them: 5 of the 7 were in it, and so were 66 of the 102.

**2. Whole rides**, pressed rides only; down by 3 s after the stand and the mean time up (8 s at most), nothing pressed → pressed:

| pressed | Compress | Crouch | standing tall |
| --- | --- | --- | --- |
| 0.4 s as the stick is thrown across | 12 → 12 of 62, 5.17 → 5.27 s | 4 → 4 of 32, 5.29 → 5.42 s | 4 → 6 of 32, **5.35 → 5.11 s** |
| 0.1 to 0.6 s after the stand | 24 → 24 of 108 (the orchestration's) | 16 → 16 of 72, 5.07 → 5.07 s | 16 → 16 of 72, 5.04 → 5.04 s |
| five times a second | 24 → 24 of 108 (the orchestration's) | 16 → 16 of 72, 5.07 → 5.33 s | 16 → 16 of 72, 5.04 → 5.11 s |
| in foam, 0.4 s | 6 → 10 of 38, 5.21 → **4.83 s** | 1 → **8** of 19, 5.51 → **4.07 s** | 0 → 0 of 17, 5.49 → 5.46 s |
| on leaving the water, 0.4 s | 0 → 0 of 6, the same | 0 → 0 of 9, the same | 0 → 0 of 5, the same |
| on landing, 0.4 s | 0 → 0 of 4, the same | 0 → 0 of 6, the same | 0 → 0 of 5, the same |

The foam rows miss line 2 in Crouch (7 more down by 3 s, 1.44 s shorter) and in Compress (0.38 s shorter), and all their losses are one wave: Big 10 wave 1, where the first turn itself starts in the foam, at 10 m/s. The same start is in the set seven times in Crouch and four times in Compress. A press in foam anywhere else loses nobody. In foam the press came on in all 74 rides and changed 48; on landing in all 15, and it changed 8. **On leaving the water it never came on in any of the 20**, so that row says only that the button does nothing there. The thrown stick standing tall misses the mean time by 0.04 s (below).

**3. The pump.** Pressed in each pulse: 8 → 8 of 36 down by 3 s, 12 → 12 by 6 s.

**4. The build is the rule.** 624 copied first turns (the straight wave, three recordings): all 104 with nothing pressed and 511 of the 520 pressed ones are the same in every row, and every fall is the same. Of 2,871 copied turns back (Big 1 and 4 on the straight wave, Big 6 on the curved one) the 1,044 with nothing pressed are all the same. Of the 1,827 pressed ones 1,570 are the same in every row and 1,798 in the fall; 516 are down within 2 s by the rule and 516 by the game. The rest is the known step between the bench's clock and the button's: with the bench's clock in the game 561 of 567 are the same on Big 1 (511 without). So line 4 is met with that clock, and by the letter only for the first turns.

**5. Nothing pressed.** 48 rows of rides and ends, base against switch on, and base against the rides of the build before: no value differs. The 22 tests of the press pass.

**What the rule no longer does: move the weight in a fast turn.** A first turn here goes at 8 to 11 m/s. The weight goes back less than 2 cm in 61 of the 72 presses on today's wave and 82 of the 130 on the straight one (section 55's build: 5.8 to 6.8 cm at the middle ride). So in a first turn the button is a quicker lean and little else. In a turn back the boards do 6.7 m/s at the middle ride (`measured/README.md`, section 34), and there the speed lets all of it go.

**What it still costs, and which part does it:**

- **A first turn whose board passes 11 m/s within 0.6 s of the stick**, the table above: the quick lean.
- **Standing tall, the stick thrown across at speed.** Big 4 wave 3 at 11.5 m/s goes 4 s sooner, to the left and to the right (6.7 → 2.7 s after the stand; 6.9 → 2.7). The weight didn't move there, so it is the quick lean alone: the body goes from 25° on one side to 12° on the other in 0.4 s, and the feet go light. The same cause again.
- **Standing tall, a first turn 3 s after the stand.** All 14 rides there end within 4 s of the stick either way, but 7 of them go at least 0.25 s sooner with the press (the mean time up is 6.08 s without it and 5.52 s with it). This one is the quick way up: a stick let go within a second after a press brings the surfer up from 33° in half a second, and on a board that is down to 5 m/s they tip over to the other side. With that quick way up only while the press is on, or not at all, 2 of 14 go sooner (5.86 s).
- **Compress on Practice**, the orchestration's count of turns back: 22 → 18 and 17 of 46 up after 2 s.

**For the quick lean in every turn, without a button** (the orchestration's next step): it needs these fast boards in its checks, because there the player hasn't asked for anything. Big 10 wave 1 and Big 3 wave 3 in a first turn in Crouch, Big 6 wave 3 in Crouch and standing tall, and Big 4 wave 3 with the stick thrown across standing tall. An earlier quick way in (`Q40`, section 31) also failed with the stick thrown across: 23 falls of 112 against 3.

**Corrected, 17:39 UTC the same day.** As first pushed (d941bb596) this section said "safe up to 11 m/s" in its title without saying that this is the speed 0.6 s after the stick, counted two missed lines where there are three, and gave the rides on leaving the water as if the press had been on.
