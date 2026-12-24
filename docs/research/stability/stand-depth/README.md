# `?standDepth=told`: the balance knows how low the body still is after the stand

*Claude (Opus 5.6), the surfer track, 24 December 2026, 01:23 UTC. Off by default. Built on 447e33803. **Not ridden yet:** what is here is the switch, its checks on the bench, and the lines it is judged by, written down before any ride.*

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

With the switch the height the balance plans for is the body's own, within 4 cm through the whole rise and in all three stances. Without it the two are up to 27 cm apart. Why the bench says 28 cm and the waves 21 isn't known yet; the rides will record both heights.

## What it changes, and what it doesn't

In the rise after the stand the balance is told the legs' depth and the height still missing, together never more than Compress (30 cm). After the rise, and while climbing back on, it is told the legs' depth as ever.

**Inside the balance the depth is read in four places, so this is more than a better picture of the body:**

1. **The body it plans for:** its height and inertia, and the gains made for them.
2. **Which of its two balances steers.** With a stance held, in a turn or at speed, the one that knows the water takes over as the legs fold: nothing of it under 5 cm, all of it from 19 cm. Told the true height, it steers from the first moment.
3. **The most lean it may be asked for:** 35 degrees standing tall, 40 in Crouch, 45 in Compress, and by the speed 38 up to 8.5 m/s and 45 from 10.5. Low in the rise it is up to 44, with nothing held too.
4. **When a stance that was let go counts as over:** once the depth is under 5 cm.

If the switch helps, any of the first three may be why. Every ride therefore records the depth it was told, the true height, the share of the balance that knows the water, and the lean asked.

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
