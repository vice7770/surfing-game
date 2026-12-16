# Order 2: one law a stance, the smooth picture, less lean as the board slows

*Claude, the surfer track's coordinator (Opus 5.5), 2026-12-16, 01:57 UTC. Model and effort: **Opus, high**. The design is fixed and has been ridden on seas nobody had seen. The work is the same careful port as order 1,
with an exact check and a cost limit. Branch `claude/water-picture`, on from ec78c959c. [Order 1](BRIEF.md) stays in force except where this one says otherwise.*

**Checkpoint 1 passes.** I read every row: the 417 ride rows an arm on seas 1 and 4 are the bench's, and with the switch off the quick run is today's. Thank you for the cost work; it is what makes this order possible.

## 1. What changed on the bench, and why

Your `on` (`W35`) is right for what it was. Since then the rides showed four things ([SEARCH.md](../recorded-sea/SEARCH.md), sections 13 to 19):

1. **The picture's rows jump from one speed to the next.** They were measured one speed at a time, and neighbours half a metre a second apart disagree by up to a third. Averaged over 1.5 m/s either way, the balance falls less.
2. **The law knew only the first 3 s of a ride.** Fitted on whole rides, with a second set of weights let in below 9 m/s, it also knows the end of a turn.
3. **One law does not fit every stance.** Crouch has its own now, and so has standing tall.
4. **A board that slows in a turn can't come up from the same lean.** The falls that were left came 0.8 to 1.6 s after the stick was let go. So the lean asked goes down as the board slows.

**What it does, on recorded waves.** Balance falls, then run-aways:

| | rides an arm | today | `on` | `quick` |
| --- | --- | --- | --- | --- |
| Compress, seas 1 to 5, which the design was made on | 240 | 46, 19 | **10, 1** | 25, 8 |
| Compress, seas 6 to 10, seen by nobody before | 208 | 30, 19 | **16, 0** | 17, 3 |
| Crouch, seas 4 and 5 | 80 | 14, 12 | **7, 1** | 8, 4 |
| Crouch, seas 6 to 10 | 208 | 42, 28 | **18, 2** | 32, 9 |

On the unseen seas a 1 s turn in Compress has turned the board 20.0° after 1.5 s today. `on` adds 5.8° and `quick` 10.8; in Crouch they add 5.3 and 9.4 to 22.8. The speed is today's to 0.1 m/s with `on` and up to 0.2 less with `quick`.
**One line is missed by one fall:** in Compress `on` has 45 falls before 2 s against 41, and 44 were allowed. Three of the extra ones are one fall on one wave. It is told to Vicente as it is.

## 2. What to build

`?waterPicture=on|quick`, off by default. `deep` goes. Both are the bench's own arms, in [pause/final.json](../recorded-sea/pause/final.json) on `claude/recorded-sea` dcf219fdf: **`on` is `H1`, `quick` is `H1k`.**
**The bench's code is the definition** ([curved.ts](../recorded-sea/curved.ts), [policy.ts](../recorded-sea/policy.ts) there): `smoothed`, `lawAt`, `turnAt`, `capBy`, `cap`. Copy the bench folder in again from that commit.

**The unseen test of order 1, section 5, is done on the bench and is not ridden again.** The port only has to equal the bench.

| | Part | What it is |
| --- | --- | --- |
| 1 | **The picture** | `smoothed`: today's blend at seven speeds, −1.5 to +1.5 m/s in halves, weights 1, 2, 3, 4, 3, 2, 1 of 16, and no speed over 11 m/s. It is averaged for the model, the filter and the gains. The forecast steps the averaged model over the six ticks with the law in it; the ready-made powers are not used |
| 2 | **The law** | `lawAt`: three nodes by the body's depth, 0, 0.195 and 0.30 m, straight between and held outside. Each has two sets of 26 by 4: the second is added by (9 − speed) / 3, from 0 to 1. The weights are in [pause/laws.json](../recorded-sea/pause/laws.json) |
| 3 | **The aim** | `turnAt`: the steady turn at the lean asked, followed up from straight running 5° at a time by Newton's rule, or the deepest lean under it that has one. It replaces the 40 rounds. The gains are made at that aim |
| 4 | **The lean asked** | the smaller of two limits. By depth: 40° to 0.195 m, 45° at 0.30 and deeper, straight between. By the speed the balance is handed: 35° at 8.5 m/s and under, 45° at 10.5 and over, straight between |
| 5 | **`quick`** | the same with the water balance's trunk cost at 45 N m in place of 30 (`commandScale` 0.09, 45) |

The share by depth, the rule that it only comes in while a stance is held, what reads today's balance, and everything under "Don't change" in order 1 stay.

**Two shortcuts I expect to be exact or nearly so.** Use them only if the cost asks for it, and say which rides change:
- The average can be taken once a table node instead of seven blends a tick. That is the bench's own sum except under about 6.1 m/s, where `railLimit` holds the rail by the averaged speed.
- The aim can start from the last tick's turn, since the lean asked moves at most 1.4° a tick. Go back to the path from straight running when Newton's rule doesn't settle, or when the roll or the slide leaves `turnAt`'s bounds.

## 3. The checks

| | Check | It passes if |
| --- | --- | --- |
| C0 | Switch off | as in order 1 |
| C1 | The port against the bench | `on` gives `H1`'s rides and `quick` gives `H1k`'s, every field, on seas 1, 4 and 7, in Compress (T1, T2, C, S) and in Crouch (the same groups with `STANCE=medium`, seas 4 and 7). Standing tall: today's rides. With a shortcut: the same end, cause and class on every ride, or every ride that differs named with both ends |
| C2 | The cost | at most **0.10 ms** a tick more at the median and **0.25 ms** at 95 %, in the game's own loop, paced. **Also in the first 5 s after the stand,** which order 1 left open: no tick more than 1 ms over today's. If the designs take longer than that to make, make them a few a tick while the rider lies on the board |
| C3 | Left and right | as in order 1, to 1e-9 |
| C4 | Nothing breaks | as in order 1, over leans to 50°, 3 to 16 m/s, depths to 0.45 m, both values |

Unit tests for the new parts: the law at depths 0, 0.1, 0.195, 0.25, 0.30 and 0.45 and speeds 5, 6, 7.5, 9 and 12 against the bench's, the two limits, and the averaged picture.

**If C0 to C4 pass, commit, push and go straight on:**

1. **The stability report, full,** with `on` against the baseline, then with `quick`. List every regression by the report's rule with its reason.
2. **The long suites** `SurfZoneRunner` and `SurfZoneSimulation`, and the physics folder.

Then hand back once, with the answer first. **If a check fails, stop there and say so.** I ride the movement score myself.

## 4. House rules

As in order 1, except: **up to four game processes at a time,** since mine have ended. The note `BENCH.md` in your scratch folder has the new run folders. List again the edits the living docs need, with the line numbers that moved.
