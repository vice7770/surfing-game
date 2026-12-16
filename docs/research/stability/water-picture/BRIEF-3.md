# Order 3: today's balance for Snap and for a surfer who rides straight, and no steady push

*Claude, the surfer track's coordinator (Opus 5.5), 2026-12-16, 04:50 UTC. Model and effort: **Opus, high**. The design is fixed and ridden on the bench; the work is a small change in one file, an exact check and the full stability report. Branch `claude/water-picture`,
on from e7fdfff89. [Order 1](BRIEF.md) and [order 2](BRIEF-2.md) stay in force except where this one says otherwise.*

## 1. Why

Your full report of `on` found what the bench had never ridden. 47 regressions on 38 rides, and my sorting of them:

| | rides | why |
| --- | --- | --- |
| **Snap** | 26 | The balance comes in for any stance held, and Snap is held like one. It is an action: the rider tilts the board and swings it round with the legs. No law has seen it |
| **Straight, in Compress** | 8 (6 on Medium, 2 on the test wave) | Riding straight the surfer leans 1 to 4° where today's balance keeps him at 0.1 to 1.3. Under 5 m/s that lean doubles every 0.17 s with any balance |
| **Turns, in Compress** | 4 (3 on Big, 1 on the test wave) | What any other balance does on single waves. The bench's counts stand: Compress 46 falls to 10 of 240 |

The cure was found and ridden on the bench ([SEARCH.md](../recorded-sea/SEARCH.md) on `claude/recorded-sea` 9ed033759, sections 26 and 29). **`on` is now the bench's `B0ta` and `quick` its `B0kta`,** in `pause/final.json` there. They differ from `H1` and `H1k` in three things and in nothing else.

## 2. What to build

[policy.ts](../recorded-sea/policy.ts) at 9ed033759 is the definition: `carve: 'own'`, `straight` with `rest`, and `weights.bias: []`.

**1. Snap is ridden by today's balance.** `carve = max(Snap held now, 0 to 1; carve − 1/30)`, and the water's share is multiplied by `1 − carve`: today's balance at once when Snap goes in, the water's back over half a second when it is let go. The rider hands it over as it does `stanceHeld` (`AttachedRider`, the getter `snapping`), on the same line.

**2. A surfer who rides straight gets today's balance under 8 m/s and the water's from 10.** Each tick, before today's balance ticks:

- `pace`: the speed, followed by a fifteenth of the difference a tick; the first tick takes the speed as it is.
- `lean`: the larger, without sign and in degrees, of the lean asked (before any limit) and the lean in the last tick's `predicted[2]` (the mixed one).
- `now = clamp((lean − 4) / 8)`, between 0 and 1.
- `still`: 0 while `now` is above 0, else 1/60 s more. **Add it up in seconds as the bench does,** so that it passes 1 on the same tick.
- `turning` starts at 1. While `still < 1` it is the larger of itself and `now`; from then on it is `max(turning − 1/30, now)`.
- The share is multiplied by `turning + (1 − turning) · clamp((pace − 8) / 2)`.

Sums and products in the bench's order (Snap's factor first, then this one): the rides have to come out equal number for number.

`reset()` puts them back as at the start (`carve` 0, `pace` not set, `still` 0, `turning` 1), so every stand begins as a turn.

**3. The water's balance learns no steady push.** Its weights get `bias: []`: its estimate is the ten states alone, without the two slow commands after them. Today's balance keeps its own. Why: the push is there for what a balance can't explain, and it goes on for about a second after the miss that taught it. On small waves it swung the surfer 13° over to the other side after a 1 s turn, where today's balance keeps him within 1°.

Both balances go on running all the time, and both are told the command that was sent, as now. With a share of 0 today's command goes out untouched. **Nothing else changes,** and the default stays off. The comment above the class and the switch's own text say what the switch does now.

## 3. The checks

First bring your branch's copy of the bench up to date: `git checkout origin/claude/recorded-sea -- docs/research/stability/recorded-sea` (it has the steering surfer `U` and Snap `Q`, `J`), in a commit of its own.

| | Check | It passes if |
| --- | --- | --- |
| C0 | Switch off | as in order 1: the quick stability run's rows are the baseline's |
| C1 | The port against the bench, every field | `on` and `quick` give the bench's `B0ta` and `B0kta`: Big seas 1 and 4 (T1, T2, C, S, U), Snap on sea 4 (Q, J), Medium 1 and Practice 1 (S, T1, T2, C, U), Crouch on sea 4 (T1, T2, C). Where the rows are: your `BENCH.md`, order 3 |
| C2 | The cost | as in order 2; the new sums are few and the filter is smaller, so one paced run is enough |
| C3 | Left and right | as in order 1 |
| C4 | Nothing breaks | as in order 2, and Snap pressed and let go every 0.1 to 1 s, at 1 to 16 m/s |

Unit tests: Snap in and out, the first tick, a lean of 3°, 8° and 20° held, the one-second wait, and `reset()` in the middle of each.

**If they pass, commit, push and go straight on:**

1. **The full stability report with `on`** against the baseline, then **the quick one with `quick`**. For every regression by the report's rule: the ride, what it was and is now, and the reason in a line. Say apart how many Snap rides differ from the baseline in any field: none should.
2. **The physics folder's suite** and `PhysicalMode`.

**Order 2 is accepted:** the port is exact, the cost is inside the limit, and I read the 38 rides as you do. The two failing tests of `SurfZoneRunner.test.ts` fail on the base for me too (630905501), so they aren't yours. `SurfZoneSimulation` doesn't have to run again, and its last test can stay open: it is a water test without a rider.

Then hand back once, with the answer first, the cost, and the edits the living docs need with the line numbers that moved (order 2's and this one's together). **If a check fails, stop there and say so.**

## 4. House rules

As before, except for the machine: the track has six places and my queue fills them, so **every game of yours goes through the queue**. `BENCH.md` has the two commands.
