# `?standDepth=told`: the balance knows how low the body still is after the stand

*Claude (Opus 5.6), the surfer track, 24 December 2026, 01:23 UTC, ridden by 08:53 UTC. Built on 447e33803. **Ridden and refuted: it saves nobody, so it stays off.** Below the result are the fault it was made for, what it changes, its checks on the bench, and the lines it was judged by.*

## Ridden: refuted, so it stays off

*24 December 2026, 08:53 UTC. The lines at the end of this page were written before the rides and haven't been changed. The rides are those of [the first turn on the new waves](../first-turn-new-waves/README.md).*

- **It doesn't save the surfers it was made for.** With L2 held at the stand and the stick over at 0.2 s, 30 of 57 are down within 2.5 s on the new map today, and 32 with the height told. The line was three quarters of today's or fewer.
- **It doesn't pass either.** No row may have more than one more surfer down by 5 s: nothing held, stick at 0.2 s, seas 4 to 6: 18 to 20; nothing held, stick at 0.2 s, seas 1 to 3: 18 to 20. Over all twelve rows of the new map 387 of 684 are down by 5 s, 384 today: 10 lost, 7 saved.
- **It turns a little further when the stick goes over during the rise.** With R2 and the stick at 0.2 s the nose is +4.9, +3.7 and +3.8 degrees further round 1, 1.5 and 2 s later, with L2 +2.4, +2.1 and +2.5. From 0.5 s on it makes no difference. That turn isn't free: within 2.5 s 16 are down with R2 where 12 are today, and 19 with nothing held where 13 are.

| Down by 5 s after the stand: today, told | New map, seas 4 to 6 (28 surfers) | New map, seas 1 to 3 (29) | Older map, seas 1 to 6 (57) | Nose with the height told, 1 s after the stick (new map), deg |
| --- | --- | --- | --- | --- |
| Nothing held, stick at 0.2 s | 18, 20 | 18, 20 | 35, 35 | +0.8 |
| Nothing held, stick at 0.5 s | 19, 19 | 17, 18 | 34, 33 | +0.2 |
| Nothing held, stick at 1 s | 20, 20 | 16, 16 | 34, 31 | +0.0 |
| Nothing held, straight on | 11, 11 | 8, 8 | 11, 12 |  |
| R2 from 0.2 s, stick at 0.2 s | 16, 16 | 16, 16 | 31, 34 | +4.9 |
| R2 from 0.2 s, stick at 0.5 s | 21, 22 | 18, 18 | 37, 36 | +0.3 |
| R2 from 0.2 s, stick at 1 s | 19, 19 | 18, 18 | 37, 37 | +0.0 |
| R2 from 0.2 s, straight on | 4, 4 | 5, 6 | 6, 6 |  |
| L2 at the stand, stick at 0.2 s | 27, 26 | 27, 27 | 50, 50 | +2.4 |
| L2 at the stand, stick at 0.5 s | 17, 16 | 20, 19 | 36, 36 | -0.1 |
| L2 at the stand, stick at 1 s | 17, 17 | 18, 17 | 33, 32 | +0.0 |
| L2 at the stand, straight on | 8, 8 | 6, 6 | 8, 7 |  |

**Why it doesn't help.** The fault in the picture is real: on these waves the body stands 57 cm over the feet as it lands, and today's balance plans for 85 cm less what the legs have folded, as on the bench. So it is 28 cm off at the stand, and with L2 held still 19 cm 0.3 s later. (The 21 cm named below are another measure, of the lying body's builder.) But the fall isn't made there. With L2 held at the stand the legs push the body up with 1.4 times its weight 0.3 to 0.4 s after the stand, and as the push ends, at 0.8 s, only 0.65 of the weight is left on the feet. By then the surfer leans 26 degrees and the feet are at the edge of the sole. Told the true height it is 0.63 and the same edge (the middle of all 57 surfers on the new map). The rise throws the surfer, not what the balance knows of it. That fits `?standRise=low` (`claude/low-landing`), which changes the rise itself and took most of these falls away on other waves (45 of 54 down to 10).

**Not done, because it fails its own line:** the stability report and the whole suite with the switch on, and the question which of the four places below makes the extra turn.

## The fault

A surfer lands from the pop-up in a low crouch and rises to the riding stance over the next 0.8 s. That rise is a change of pose. The balance is told only how far the **legs** are folded (`yawDepth`), and the pose isn't in it. So for most of a second it plans for a surfer standing tall whose body is really much lower. A low body tips over sooner than a tall one: at 57 cm about a fifth faster than at 84 cm.

The builder of the lying body found it (`claude/lying-body`, 16d994e7a): told the true height, that body turns level with today's surfer or further, with no fall before 2 s in 36 tries, where today's had 7. Its body starts about 32 cm low. Today's starts 21 cm low by the same measure, on waves, so the gain here may be smaller.

**On the bench** (a plane face, 5 m/s, L2 or R2 from 0.2 s after the stand), cm:

| s after the stand | 0 | 0.2 | 0.3 | 0.4 | 0.5 | 0.6 | 0.8 | 1.0 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Nothing held: true height of the body over the feet | 57 | 59 | 62 | 67 | 72 | 77 | 83 | 85 |
| the height today's balance plans for | 84 | 84 | 84 | 84 | 84 | 84 | 84 | 84 |
| still missing by the pose, which is what it's told now | 28 | 26 | 22 | 17 | 13 | 9 | 3 | 0 |
| L2: the legs' own depth, told today | 0 | 0 | 3 | 10 | 15 | 18 | 19 | 19 |
| L2: told now | 28 | 26 | 25 | 24 | 22 | 20 | 19 | 19 |
| R2: the legs' own depth, told today | 0 | 0 | 3 | 10 | 17 | 23 | 29 | 30 |
| R2: told now | 28 | 26 | 25 | 27 | 29 | 30 | 30 | 30 |

With the switch the height the balance plans for is the body's own, within 4 cm through the whole rise and in all three stances. Without it the two are up to 27 cm apart. On the waves it is 28 cm as well (added after the rides).

## What it changes, and what it doesn't

In the rise after the stand the balance is told the legs' depth and the height still missing, together never more than Compress (30 cm). After the rise, and while climbing back on, it is told the legs' depth as ever.

**Inside the balance the depth is read in four places, so this is more than a better picture of the body:**

1. **The body it plans for:** its height and inertia, and the gains made for them.
2. **Which of its two balances steers.** With a stance held, in a turn or at speed, the one that knows the water takes over as the legs fold: nothing of it under 5 cm, all of it from 19 cm. Told the true height, it steers from the first moment.
3. **The most lean it may be asked for:** 35 degrees standing tall, 40 in Crouch, 45 in Compress, and by the speed 38 up to 8.5 m/s and 45 from 10.5. Low in the rise it is up to 44, with nothing held too.
4. **When a stance that was let go counts as over:** once the depth is under 5 cm.

Any of the first three could have made it help. Every ride therefore recorded the depth it was told, the true height, the share of the balance that knows the water, and the lean asked.

**What stays on the legs' depth, on purpose:**

- **The split of the turning inertia** between the lower and the upper body (`coupleYaw`). That isn't what the balance knows, it's how the board really turns. Told the other depth there, the surfer would move differently.
- **The pace of the lean and its moment by the stance** (`stancePace`, `momentRatio`). Their own switches are off in the owner's address.
- **The fall's test.** It measures the body's true height already (`humanBalance.ts:524`).

## Checks so far

- **Off is today's game to the bit:** in 150 of 150 five-second bench rides the board's place, attitude and speed and the surfer's place are equal at every tick with 447e33803 (today's surfer, the old surfer, the new one with no switches, two other rises; five kinds of hands; stick left, right and free; two speeds).
- **On, the bench shows no gain and no harm:** 30 rides of today's surfer, 14 falls with it and 14 without, the same rides, each within 0.15 s. A plane face has no crest and no white, so this says nothing about waves.
- **The old surfer:** nothing changes with the switch.
- **Tests:** `src/physics/standDepth.test.ts` (5) and the switch's own in `PhysicalMode.test.ts`; both files and the back foot's pass, 173 tests. Types are clean. The whole suite has not run.

## The lines, written before any ride

It rides as more surfers on the waves of the round on the early falls: Medium and Big, seas 1 to 6, the straight map and the reef map, one build. The surfers don't push the water, so today's surfer and the told one have the same wave under them. Nothing held, R2 from 0.2 s after the stand, and L2 held already at the stand. The stick along the wave from 0.2, 0.5 and 1.0 s until the nose is about 55 degrees round, and never. That makes twelve rows.

- **Counted:** surfers down by 1, 2.5 and 5 s after the stand, from any cause; the nose 1.0, 1.5 and 2.0 s after the stick goes over, as the middle of the pairs in which both still stand.
- **Refuted** if surfers with L2 at the stand and the stick at 0.2 s fall as often as today on the reef map: down by 2.5 s at least three quarters as many as today. If fewer than ten of today's go down there, the trap isn't on these waves with these hands, and the row can't say anything either way.
- **It passes** if on the reef map, on seas 4 to 6 and again on seas 1 to 3, no row has more than one more surfer down by 5 s than today, and in no row the nose is more than 1 degree behind at any of the three moments. About thirty surfers a row and block, the size that line was made for.
- **The straight map** is reported in the same way. The owner no longer rides it, so it doesn't decide.
- **Told twice:** how many each row loses and saves is given beside the difference. If "loses" read as single rides gives another verdict than the difference does, both are given.
- **What it can't answer:** falls at 1.6 to 2.9 s with the stick at 1.0 s begin after the rise has ended. For those it is one suspect among several.
