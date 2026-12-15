# Review: the lean arms (the stance model's step 1, part 1)

*Claude, the surfer track's coordinator (Opus 5.5), 2026-12-15, 18:58 UTC. Read: [BRIEF.md](BRIEF.md),
[REGISTRATION.md](REGISTRATION.md) (3722eadb), [README.md](README.md) at fbb07c3f, and the raw rows of the control and both
arms with my own readers. Numbers are from the Canyon's Big waves, Vicente's address of that day with `fastRail=on`, Compress
held from 0.2 s after the stand, full stick from 1.0 s, seeds 1 to 5, the same 30 stands on each of the eight drives.*

**Verdict: accepted. Neither arm passes, and neither goes to a ride.** Asking Compress for more lean turns the board further,
and the rider falls far more often.

| | Today | `moment` | `height` |
| --- | --- | --- | --- |
| Balance falls, eight drives, 240 rides | 46 | 83 | 112 |
| The same, with the falls between the press and 2.0 s | 61 | 102 | 134 |
| Heading 1.5 s after the stick, 1 s turns | 21.0° | +4.9° | +13.2° |
| Rides that fall 0.25 s or more sooner than today | | 97 | 128 |

## What I checked

- **The counts and the lines are right.** My own reader gives the same falls by class on the eight drives, the same three
  summed counts, the same four cells of L2, the same five readings of L3 with their intervals, the same falls by the deck's
  roll at the release and by speed, and the same growth of the lean through the 2 s turn.
- **One ride is classed differently.** `moment`, the 1 s turn to the right, seed 2 wave 15, falls at exactly 8.0 s. The
  registered rule makes that a stall. My reader calls it lasting. No line moves.
- **My badly put line did not decide this.** L1 counts a ride saved from an early fall that stalls later as a worse ride
  (consult log, 2026-12-15). With those rides set apart, both arms still fail L1. They fail L1b as well, which does not have
  that fault.
- **The controls hold** in the builder's output: R0 and R1 as text, R4's 120 numbers. I did not run them again.

## Why more lean does not help [M, my own reader]

The rider's push on the rail over the load on the feet, against the board's roll from the water, at 9 to 10.5 m/s, on the 2 s
turns and the climbs. It is the lever the hull gives the rider to push against, in metres (medians over the standing steps):

| Roll | Today | `moment` | `height` |
| --- | --- | --- | --- |
| 10 to 20° | 0.074 | 0.079 | 0.083 |
| 20 to 30° | 0.090 | 0.088 | 0.090 |
| 30 to 40° | 0.099 | 0.101 | 0.103 |
| 40 to 50° | 0.103 | 0.108 | 0.114 |
| 50° and more | 0.103 | 0.109 | 0.112 |

- **The lever stops growing at about 30° of roll.** From the second row to the third it grows by 10 to 15 %. From the third
  to the last, over 20° more roll, by 4 to 9 %.
- **At 10.5 m/s and more it is higher and flattens less sharply:** 0.094 to 0.097 m at 20 to 30°, 0.104 to 0.114 at 30 to
  40°, and 0.116 to 0.125 at 40 to 50°, on far fewer steps (107 to 274).
- **So there is a limit of the hull at the place the README calls a wall.** A board rolled past 30° pushes back hardly any
  harder, so the extra lean asked is not held there. That the falls follow from this is my inference. The README had left the
  30° open.
- **Round B finds the same limit in today's rows** (`claude/deep-turn`, its draft, which I have not reviewed). It adds that
  the balance's picture of the board has no such limit, so at full stick the balance already aims past what the hull gives.
  If that stands, these arms ask for more of what is already too much.

## What follows

1. **`leanMetres` stays a test switch, off.** Seeds 6 to 10 are not run.
2. **`height` is closed for Compress.** On the 1 s turn it adds 19 falls and removes 1, of 60 rides.
3. **`moment` gets one more run only if an arm of round B passes,** on top of that arm. On the 1 s turn it is the near one:
   4.9° more heading for 5 added falls and 1 removed, of 60 rides. If the deep lean no longer runs away, that may change.
   Nothing is planned for it otherwise.
4. **The stability reports (L4) were stopped at 19:22 UTC, at my word, after their Big rides.** They could not change the
   verdict, because L1 and L1b already fail, and their baseline is being replaced by one on Vicente's address of today
   (`claude/stability-today`). **The Medium and test-wave rides are missing from this round's evidence.**

## L4, the Big half (added 2026-12-15, 19:25 UTC)

I counted it again from the raw rows with my own reader (705443a6's table). The rides that fall and the rides that last 5 s are
the same on all nine drives and in all three columns.
- **Only the steered Crouch and Compress rides change.** The others are the same rides, row for row.
- **It says the same as the bench.** Balance falls in Compress, of 36: 3 with `fastRail` alone, 5 with `moment`, 8 with
  `height`.
- **Regressions by the report's rule:** 6 and 7 lines for `moment` in Compress and the crouch, as the builder has them. For
  `height` I get 17 and 13 against the builder's 16 and 10, because my count takes a sooner fall of any cause and the rule
  takes balance falls only.
- **Its crouch is the 45 cm tuck,** so those rows say nothing about Vicente's Crouch.

**The round is closed.**

**Not checked by me:** the climbs' up turns by starting speed, the reversals' heading, and the chain table.
