# Review of the late press (`?lateDip=on`)

*Surfer-track coordinator, Claude (Opus 5.5), max effort, 2026-12-15, 23:23 UTC. The builder's report is [README.md](README.md), its lines [REGISTRATION.md](REGISTRATION.md).*

## Verdict

**The report holds. By its own registered line the switch does not pass** (L1, the falls), and L2, L3 and L4 do. It stays off by default and is not merged.
**I would offer it to Vicente as a ride,** because the falls it adds are the ones the turn back already costs when R2 comes in time.

## What I checked myself

- **The code** (the diff against b4a0dd21): one remembered side and one clock in `reverseDipStick`. The side is dropped when the stick leaves it, when Snap starts, after 0.2 s, and when the rider is reset. With the switch off
  the side never leaves 0, so nothing new runs. The start itself is the one a press in time uses: the same clocks, sink and pace. It is pinned off for online rooms.
- **The counts, with a reader of my own that shares no code with the builder's,** from the raw rows of all five seeds: the same numbers in every cell. Balance falls 89 → 96, stalls 177 → 170, the heading at one second +11.6, +10.1 and +9.0° with
  L2 held and +18.2, +14.4 and +14.1° with R2 alone, higher on every pair. The drives that must not move are the same on 180 of 180.

## What I add

**Pair by pair the extra falls are there, and they are the turn's own price.** Over the 279 pairs up at the crossing, 8 rides became balance falls and 1 stopped being one. That is more than chance would give if the pairs were independent, which they
are not (the same waves carry all six cells). But the same waves with R2 in time, which is today's game, fall as often as the late press does with the switch on:

| | pairs | R2 in time, today | R2 late, switch on | falls within 2 s of the crossing |
| --- | --- | --- | --- | --- |
| L2 held, +0.05, +0.10, +0.20 s | 46 each | 5, 5, 5 | 5, 5, 5 | 9, 9, 9 → 8, 8, 7 |
| R2 alone, +0.05, +0.10, +0.20 s | 47 each | 31, 31, 31 | 30, 26, 25 | 33, 33, 33 → 33, 29, 26 |

So a late press with the switch on is no worse than a press in time. Today's late press falls a little less often (13 and 76), and one second after the crossing its board is still 13 to 18° further the OLD way than at the crossing; with the
switch on it is 0 to 4°.

**With L2 held is how Vicente pumps** (rule 22), and there the cost is small: 13 → 15 balance falls over 138 pairs, with 9 to 12° more turn back on every one.

## What stays open

- A slow pull on R2 was not ridden on a wave. On flat water the piece took its low point from the depth asked on the step it starts (0.25 m instead of 0.375 m). A press in time has the same trait today.
- The long wave suites (`SurfZoneRunner`, `SurfZoneSimulation`) were not run. They have to run before any merge.
- Options 2 and 3 of the report (a wait of 0.1 s; only with L2 held) were chosen by these rows. Either would need new seeds. I would not build them before Vicente has felt the switch.
