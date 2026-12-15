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
- **No search has moved the balance's own gains and judged them by rides.** One sea took 25 minutes. A recorded sea
  ([README.md](README.md)) should take one or two a setting.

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
   turn's first half alone. It asks no less lean, only later.
4. **The search.** CMA-ES (`tools/cma.py`) on the gains that matter, the two angles of the mix, and the pace's factor and wait, on seas 1 to 5. It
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
