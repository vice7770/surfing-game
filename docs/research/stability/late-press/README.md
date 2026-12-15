# The turn back when Compress comes a moment late (`?lateDip=on`)

*Builder: Claude (Opus 5.5), medium effort, surfer track, 2026-12-15. Branch `claude/late-press`, from Vicente's build b4a0dd21.
Work order: [BRIEF.md](BRIEF.md). Lines fixed before any wave row: [REGISTRATION.md](REGISTRATION.md) (b82680aa).
A dev switch, off by default, pinned off online. Nothing is merged or served.*

## The answer

**The turn back can start when R2 comes up to 0.2 s late, and it turns the board 9 to 18° further one second later, on every
pair of rides. It misses the falls line.** Over the six cells, balance falls go from 89 to 96, and three cells have 2 more
where the line allows 1. The rides that last 8 s stay at 13, with 4 lost and 4 gained.

**By way of holding:** with L2 held (Vicente's pump), the presses 0.05 and 0.10 s late pass every line, and 0.20 s late misses by one
fall. With R2 alone, 0.05 s passes, and 0.10 and 0.20 s miss by one fall each.

## The lines

Vicente's address, the Canyon's Big waves, seeds 1 to 5, 60 rides a cell and arm. The heading is toward the new side, in
degrees, 1.0 s after the stick crosses, measured from the crossing.

| Cell | Balance falls, off → on | Last 8 s, off → on | L1 | Further by, median (pairs, all higher) | Won back of what the late press loses | L2 |
| --- | --- | --- | --- | --- | --- | --- |
| L2 held, +0.05 s | 4 → 5 | 4 → 4 | pass | 11.6 (40) | 84 % | pass |
| L2 held, +0.10 s | 6 → 5 | 4 → 4 | pass | 10.1 (40) | 78 % | pass |
| L2 held, +0.20 s | 3 → 5 | 5 → 5 | **missed** | 9.0 (41) | 69 % | pass |
| R2 alone, +0.05 s | 29 → 30 | 0 → 0 | pass | 18.2 (16) | 90 % | pass |
| R2 alone, +0.10 s | 24 → 26 | 0 → 0 | **missed** | 14.4 (21) | 93 % | pass |
| R2 alone, +0.20 s | 23 → 25 | 0 → 0 | **missed** | 14.1 (23) | 90 % | pass |
| Summed | 89 → 96 | 13 → 13 | **missed** | | | |

- **L3, nothing else moves: passed.** Off equals b4a0dd21's own source on all 210,246 rows of seed 1. On equals off on all
  432,373 rows of the drives with R2 down before the crossing.
- **L4, the stability report, quick: passed.** The 26 rides are the same file with the switch on and off. The tool itself
  exits with 2 in both arms: it refuses five switches of the address that its config never shows (`seaGuard`, `foamAlbedo`,
  `frameCap`, `beachWalk`, `walkGait`: look, clock and beach). Against the stored baseline both arms show the same 6
  regressions and 8 improvements. They come from the address, not from this switch. The full run waits for the coordinator's word.

## What it costs, beside the lines

- **Falls within 2 s of the crossing go up in every cell.** L2 held: 6 → 8, 7 → 8, 4 → 7. R2 alone: 30 → 33, 25 → 29,
  24 → 26. Within 1 s they hardly move (95 → 97 summed).
- **Stalls come sooner.** Of the 167 rides that stall in both arms, 56 stall 0.25 s or more sooner and 23 later. A stall is a
  fall with the board under 6 m/s.
- **Speed** 2 s after the crossing: 0.02 to 0.15 m/s less, paired.
- **The bar:** with L2 held its low point drops, 0.319 → 0.304, 0.362 → 0.350 and 0.416 → 0.373. It drops by more than
  0.10 on 1, 4 and 9 of about 40 pairs. With R2 alone its median rises at +0.05 and +0.10 s and falls at +0.20 s.
- **The legs** go to 0.38 to 0.40 m instead of 0.31 m, the same depth as a press in time. The feet carry at least 0.65,
  0.76 and 0.80 of body weight with L2 held (0.74, 0.83 and 0.85 off); no change with R2 alone, to 0.01.
- **The old-way swing** shrinks by 2.4, 1.1 and 0.2° with L2 held.

**Read after the lines, not registered** ([out/after.txt](out/after.txt)): R2 pressed in time (−0.05 s) falls as often today
as the late press does with the switch on: 5 balance falls with L2 held (5, 5, 5 on), 31 with R2 alone (30, 26, 25 on). Eight
rides became balance falls, and on five of them the same wave already ends in a balance fall when R2 is in time. So the extra falls look
like the price the turn back already has, not a price of starting late. Two or three rides a cell can't prove that.

**R2 alone falls far more than L2 held,** switch or not: 23 to 31 balance falls against 3 to 6. Letting R2 go without L2 stands
the rider up in the middle of the turn.

## Flat water ([press-order.txt](press-order.txt))

With L2 held it turns further at every speed from 9 to 13 m/s, by 10 to 32°. At 9 m/s the presses 0.10 and 0.20 s late then
fall about 1.1 s after the crossing. Those rides don't fall with it off. With R2 alone it turns further at 9 m/s, with the same falls. At 10 m/s it
falls about 0.5 s sooner, as a press in time does. From 11 m/s every ride falls in both arms, so it says nothing there.

## Controls

All pass on seeds 1 to 5 ([out/controls.txt](out/controls.txt), 76 checks).
- **R0:** `hisway:rev` and `hisway:revR` equal 3.9z phase 2's rows as text, both arms. So on waves too, rides without L2
  did not change with Vicente's new address.
- **R1:** no row before the press differs between the arms.
- **R2:** the switches are built as asked. The turn back starts on the press's step in every late ride still up there with the
  switch on, and in none with it off.
- **R3:** a second reader with no shared code gives the same 340 numbers ([out/second.txt](out/second.txt)).
- **Tests:** 201 pass (`lateDip`, `bothHeld`, `reverseDip`, `PhysicalMode`, `RideSession`). Types clean. The long wave suites
  (`SurfZoneRunner`, `SurfZoneSimulation`) were not run.

## What I am unsure of

- **The falls line hangs on one or two rides a cell.** Three misses of one fall each, and +7 of 89, are within what these
  seeds can throw up. The same waves carry all six cells, so the cells are not six independent tests.
- **The turn with R2 alone is read on the rides still up,** 16 to 23 of 47.
- **The trigger here goes down at once.** A real pull takes time. With L2 held, Compress counts from 65 % of the travel, so
  the wait is measured from there. The piece also fixes its low point from the depth asked on the step it starts: pulled over
  0.1 s on flat water it asked for 0.25 m, not 0.375 m, and still turned 15 to 18° further. A press in time has the same
  trait today. No wave ride tests it.

## What I would try, if asked (nothing is built)

1. **Let Vicente ride it as it is.** The turn is the clear gain, and the extra falls match a press in time.
2. **A wait of 0.1 s instead of 0.2 s.** With L2 held both presses in that window pass. It still misses with R2 alone.
3. **Only with L2 held, and 0.1 s.** Every cell it would act in passes here. These rows chose it, so it would need new seeds.

## Edits How the Surfer Moves will need

- **The current build's card and 3.8r's entry:** the quicker turn back needs Compress down as the stick crosses. Add the switch `?lateDip=on`
  (off): it waits 0.2 s for Compress. Result: 9 to 18° further at 1 s, 89 → 96 balance falls, line missed.
- **The running-rounds line** that names `claude/late-press`: closed, with this result.
- **Functions** in `src/physics/AttachedRider.ts`: `reverseDipStick` holds the wait (`LATE_DIP_WAIT`, 0.2 s), and the lines
  after it move. The address is read in `lateDipSwitch` (`src/game/PhysicalMode.ts`).

## How to repeat it

`R39V=<scratch>/lp1 WT=<worktree> zsh tools/build.sh`, then the queue on [jobs.txt](jobs.txt) (its header has the command), then
`tools/controls.py`, `tools/tables.py` ([out/tables.md](out/tables.md)), `tools/second.mjs` and `tools/after.py`.
