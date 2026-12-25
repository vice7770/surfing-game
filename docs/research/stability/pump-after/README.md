# The tip for Big holds: L2 alone in the first turn. "Then pump" does not

*Claude (coordinator, surfer track), 25 December 2026, 22:17 UTC. Order 22, part A. The lines were pushed before the first ride ([REGISTRATION.md](REGISTRATION.md)) and read once, at 22:14 UTC, with all twelve seas in. Every table is in [tables.txt](tables.txt), every ride's end in [ends.json](ends.json). Bench only: nobody has played it.*

- **The tip:** on Big hold L2 from the stand on and leave R2 alone in the first turn. Don't start to pump right after it either.
- **What it brings:** 27 in 100 surfers are down after five seconds, with the pump 53. They stay up 6.2 s of the 8 watched, with the pump 4.7.
- **The pump right after the turn** takes 0.65 s of that back and brings no speed.

## The registered lines

Twelve fresh Big seas (19 to 30), 53 waves, the owner's game (e150d832e, their 55 switches), the stick at 0.2, 1.0 and 1.3 s. By the wave:

| Line | asked | found | |
| --- | --- | --- | --- |
| **1. L2 alone against the pump all the way:** down by 5 s | at least 10 in 100 fewer, chance under 0.05, at each stick | **26 fewer** (18 to 35); fewer on 28 waves, more on 1; 25, 36 and 19 at the three sticks | |
| first turns finished; nose after a second | at most 3 in 100 fewer; at most 3° less | 21 more; 1.8° less | **holds** |
| **2. The pump after the turn against L2 alone:** down by 5 s | at most 5 in 100 more | 5.7 more (2 to 9) | |
| time up | at most 0.2 s shorter | **0.65 s shorter** (0.46 to 0.84); shorter on 37 waves, longer on 7 | **missed** |
| **3. It brings something:** time up, or speed in the two seconds after the turn | 0.3 s or 0.3 m/s more | 0.65 s less; 0.1 m/s less | **missed** |

By the rule written before the rides that is: *the first half, with "and don't start to pump right after it either".*

| Hand | down by 3 s | 5 s | 8 s, in 100 | by 5 s with the stick at 0.2 / 1.0 / 1.3 s, of 53 | time up, 8 s at most | first turn finished |
| --- | --: | --: | --: | --- | --: | --: |
| **L2 alone** | 8 | **27** | 67 | 13 / 16 / 14 | **6.18 s** | 90 |
| the pump all the way | 31 | **53** | 87 | 26 / 35 / 24 | 4.66 s | 69 |
| the pump after the turn | 8 | 33 | 86 | 21 / 16 / 15 | 5.53 s | 90 |
| *told: the pump from the let-go* | 8 | 30 | 81 | 17 / 17 / 14 | 5.77 s | 90 |
| *told: R2 alone* | 20 | 36 | 77 | 14 / 22 / 21 | 5.47 s | 79 |

- **Checked:** the same numbers from other code and from [ends.json](ends.json) alone; R2 as ordered; the pumps after the turn are the same ride as L2 alone until R2 first goes down, in all 318 rides.
- **When the turn begins makes no difference with L2 alone.** With the pump a second's wait is the worst of the three: R2 is let go 0.2 s after the stick then, close to the bad moment of [pump-timing](../pump-timing/README.md).
- **R2 alone, not registered:** as good as L2 with the turn at once, worse a second later (43 against 30 of 106 down by 5 s). It turns 4° further in the first second.
- **What I expected:** line 1 nine in ten, line 2 two in three, line 3 one in five. Line 2 I had wrong; the test on the known sea had already said so.

## Why the pump after the turn costs

It is the first turn's reason again: R2 moves while the body leans.

- **It loses the good rides.** 91 turns end with 7 m/s or more through the water. In the next two seconds L2 alone loses 2 of these surfers, the pump 34. Of the 23 turns that end under 6 m/s both lose 22.
- **The falls come with the second press,** 59 of the 88 that come sooner than with L2 alone. The turn has ended with the nose about 80° round, so the test hand steers back. With R2 down at that moment the quicker turn back begins: the knees bend to 0.38 m, the body goes 41° over to the other side (35° with L2 alone), and the nose drops to 7° (25°). When the legs come up again and R2 is pressed the second time, the feet carry half the body's weight (0.9 with L2 alone), and the surfer tips over.
- **The balance bar is no help:** it empties 0.07 s before the fall in the middle ride.
- **The speed:** half a second after the turn the board is 0.4 m/s faster than with L2 alone, a second and a half after it 0.5 m/s slower.

## What it can't show

- **Pumping while the board runs straight.** Here the first presses fall into the steering back after the turn. By what the falls show, a pump with the body upright and the stick in the middle should cost less. That is not ridden.
- **A pump played by hand.** These pulses are even and hard.
- **Medium.** In the earlier counts L2 alone and the pump lose the same there (272 of 318, 541 of 636).

## What follows

**The tip, through the orchestration:** *On Big waves hold L2 from the stand through the first turn and leave R2 alone. Don't start to pump right after the turn either.* No code. The owner has heard the first half as found; it stands, now registered, with the numbers above. "Then pump" falls. From when on a pump is harmless is open.
