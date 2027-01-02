# The Canyon's waves as single, whole waves

`?swellForm=whole`, the Canyon only, never the Wave Pool or the test wave. **On in the game since 2 January 2027**, at the owner's word. `?without=newwaves` gives the older waves. Branch `claude/whole-waves`, started at 44c646445. All numbers are of 20855a089 or of an earlier step where its waves are the same.

In the tables "today" means the older waves, as in 44c646445.

The owner's words (1 January 2027): "it spanws a wave after other very close then merge making the wave not real and surfable. This might be a floor area, the wave need seperation and need to be stable and well formed". After playing a first form of this (21:02 UTC): "the waves fell better but the bend on the wave is still happening".

## The answers

- **What the owner sees.** The waves come one at a time, with almost flat water between them. Hardly any good wave has a second one close behind it that merges with it. They still come in sets, from the same sea, as high as before.
- **What made the second wave.** Two causes together: the sea was fed with sine waves, a shape that water this shallow cannot keep, and the floor steps up on the way in. Each alone leaves a small second crest. Together they leave one half as high as the good wave.
- **The cure.** Each wave goes in with the shape that becomes one whole wave at the surfer. That shape was found by running the wanted wave backwards over the Canyon's floor.
- **Second crests.** Where the surfer waits, good waves with a second crest over a fifth of their height: Big 58 of 86 > 4 of 78, Medium 9 of 101 > 3 of 101, Small 30 of 138 > 9 of 136.
- **The spacing.** On Big the closest two good waves were 3.2 s apart; now 9.8 s.
- **The heights.** The middle good wave is as high as before (0.98 on Big, 1.00 on Medium and Small). Single waves differ: on Big one in three is more than a tenth off. The highest of thirty minutes is 3.88 m, before 4.11.
- **There are fewer waves to try.** On Big 51 in the same time, before 67, because the close second ones are gone. Surfers were carried by 27 of them, before by 29.
- **Surfers on Big, three seeds.** They stood up on 53 % of the tries, before 43 %. Of those who stood, 15 % fell within 5 s, before 23 %. Three seeds are few: both could still be luck (see below).
- **The turn on Big**: counted by tries the middle one is 30 degrees in 5 s, before 34, less on each of the three seeds. Counted by waves it is 36, before 34. So three seeds do not show that the new waves turn a surfer less (see "Open").
- **Medium is thin**: one seed with the new waves, two with the older ones. Nobody has surfed the new Small in a count.
- **The start.** The first good wave comes 10 to 20 s after the start on 58 of 60 seas, before on 49.
- **The price on the processor.** A step of the sea costs no more than before. Making the sea ready takes about half a second longer. The price on the graphics card is not in these numbers.
- **The bend at the reef is not cured by this**, and on one of two seeds of Big it is larger. Another piece of work has it.

## What makes the second crest

One thing at a time on a strip of the sea one metre wide: the game's own solver, tank, floor and breaking rules at one place along the beach. Regular waves of 2.4 m every 14 s, and nothing breaks. The number is the second crest's height over the good wave's.

| What is changed | Where the surfer waits (z -225) | z -170 | z -120 |
| --- | --- | --- | --- |
| **The older waves**: sine waves fed in, the Canyon's floor | **0.53** | 0.46 | 0.39 |
| Sine waves, a level floor of 7.9 m | 0.21 | 0.26 | 0.50 |
| Waves of lasting form, a level floor | 0 | 0 | 0 |
| Waves of lasting form, the Canyon's floor | 0.17 | 0.16 | 0 |
| **The cure**: the wave we want, run backwards over the Canyon's floor and fed in as it comes out (2.0 to 3.8 m) | **0 to 0.08** | 0 to 0.08 | at most 0.17 |

*A second crest's height here is measured from its own front foot. The other way, the fall of the water between the two crests, gives the same where the second crest stands free. They part where it rides on the good wave's back: at z -120 on the level floor the first gives 0.50 and the second 0.08.*

- **Two causes, and together they are large.** A sine wave is not a shape that water this shallow can keep. It falls apart into a crest and smaller ones behind it, even over a level floor (0.21). Every step up of the floor makes any wave fall apart a little, even one of lasting form (0.17). Each alone leaves a small crest. Both together leave half a wave.
- **The feed can be cured, the floor cannot.** Two other floors were tried, one that stays 7.9 m deep up to the shelf and one even ramp. Both were worse on the shelf (0.3 to 0.5). Without the shelf there is no steep section and no tube at the reef.
- **Medium is the control.** At 1.4 m and 11 s the same sine waves leave 0.13 at the surfer, and none of eight waves has a second crest over a fifth. That is why Medium looks clean where the surfer waits and not on the shelf.
- **Why they merge.** The good crest is higher, so it runs faster than the small one in front of it and runs it over.

## How the cure is made

1. **The wave we want is run backwards.** One wave of lasting form is put on the shelf and the solver runs it out to sea, over the Canyon's floor. What arrives at the tank's edge is the shape that, sent in again, becomes that wave. `scripts/whole-shapes.ts` does this for seven heights on each of the three sizes and writes `src/wave/wholeShapes.ts`.
2. **The sea stays the same sea.** The sum of sines (the sets the owner said yes to) still says when a wave reaches the surfer and how high it is there. But not as it stands on paper: on its way in, every crest grows, runs the faster the higher it is, and runs others over. `src/wave/arrivingWaves.ts` reckons that for one whole round of the sea (16 to 26 minutes) in 50 ms, before the ride. `src/wave/wholeSea.ts` takes its waves one by one and tells each as a whole wave. Of two crests closer than 0.7 of a period the lower one goes.
3. **Water that comes in with a wave must go out again.** Otherwise the tank fills. Each wave's water runs out in a wide, low hollow that reaches from the wave before to the wave after.
4. **The tank is fed on five lines** of the zone in front of its edge, the surface and the flow, because the short ripples ahead of a wave cancel out if only two lines are told.
5. **A table says which shape comes how high** (`WHOLE.comes`). Among others a wave comes a little lower than alone, so its shape goes in louder than it was found: up to 1.5 times on Big, 1.7 on Medium, 1.8 on Small. **These numbers are fitted to our own tank**, on three seeds of ten minutes a size. They hold for this floor only.
6. **The tank is filled from one column** that runs the 75 s before the start, so the first set finds the water as its waves would have left it.
7. **Far out** (`src/wave/FarWholeRows.ts`) the same waves are drawn to the horizon.

## The heights

The linear sea at the surfer is a poor witness: today's good waves are 0.64 to 1.09 of it, nine in ten. The sea reckoned on paper as above is a good one: today's good waves are 0.94 of it on Big and 0.90 on Medium, 83 and 75 % of them within a tenth. Small is told at 0.81. These three numbers are fitted to our tank too.

**Where the depth sets the limit.** Today's highest wave on three times ten minutes of Big is 4.11 m: its crest stands 3.18 m over the still water and the water before it lies 0.93 m under it. That is one wave, not two on top of each other: the sea of sines has one wave of 4.12 m there at that moment. The water is 3.9 m deep, so the crest stands at 0.82 of the depth. A whole wave was driven to its limit: fed a tenth louder it came hardly higher, with its crest at 0.81 to 0.84 of the depth. So both seas end at the same height of the crest. What the whole wave lacks is the deep trough before it, which a sine leaves and a lone wave does not.

**What did not work.** The first shapes were too low for the highest waves (2.5 m where 4.1 m were asked). Low shapes told twice as loud came high enough, but left a second crest behind them on one good wave in four. Higher shapes told a little louder do not.

### Wave by wave, where the surfer waits

Three seeds of ten minutes a size on the strip. Each of today's good waves (0.57 of the size's height or more) beside the same wave of the new sea.

| | Big | Medium | Small |
| --- | --- | --- | --- |
| Good waves today, found again | 86 of 98 | 103 of 106 | 120 of 122 |
| New height over today's, the middle one | 0.98 | 1.00 | 1.00 |
| Within a tenth | 65 % | 82 % | 54 % |
| Within a fifth | 92 % | 98 % | 89 % |
| Highest third, today > new | 2.72 > 2.86 m | 1.65 > 1.72 m | 1.03 > 1.08 m |
| The highest, today > new | 4.11 > 3.88 m | 2.35 > 2.60 m | 1.61 > 1.64 m |

Small's surfer waits at x 60, at the reef's edge, Big's and Medium's at x 105; each size was counted over its own floor. The middle is right. A single wave can still be more than a tenth off: on Big one in three is.

### Second crests

Good waves with a second crest over a fifth of their height within half a period, on the same three seeds. In each cell the first number is measured from the second crest's own front foot, the other is the fall of the water between the two.

| z | Big today | Big new | Medium today | Medium new | Small today | Small new |
| --- | --- | --- | --- | --- | --- | --- |
| -225 | 58 / 56 of 86 | 4 / 1 of 78 | 9 / 7 of 101 | 3 / 2 of 101 | 1 / 0 of 113 | 0 / 0 of 113 |
| -200 | 52 / 48 of 88 | 3 / 2 of 82 | 15 / 13 of 110 | 3 / 0 of 108 | 9 / 8 of 124 | 0 / 0 of 123 |
| -185 | 61 / 57 of 92 | 3 / 3 of 83 | 37 / 34 of 115 | 0 / 0 of 108 | 18 / 16 of 125 | 4 / 4 of 130 |
| -170 | 59 / 54 of 92 | 7 / 9 of 84 | 49 / 47 of 112 | 4 / 2 of 108 | 27 / 26 of 120 | 13 / 12 of 127 |
| -155 | 67 / 61 of 92 | 4 / 4 of 81 | 53 / 45 of 110 | 3 / 1 of 107 | 30 / 25 of 138 | 9 / 6 of 136 |
| -145 | 64 / 58 of 93 | 3 / 2 of 81 | 46 / 43 of 110 | 1 / 1 of 108 | 18 / 15 of 139 | 8 / 4 of 143 |
| -130 | 57 / 53 of 88 | 4 / 5 of 83 | 39 / 32 of 109 | 0 / 0 of 107 | 29 / 25 of 129 | 13 / 9 of 134 |
| -120 | 57 / 48 of 85 | 2 / 5 of 79 | 33 / 28 of 107 | 0 / 0 of 107 | 58 / 55 of 117 | 61 / 57 of 125 |

The line was nine good waves in ten without one. From where the surfer waits (z -225, -215 and -155) to z -120:

- **Medium holds it everywhere.**
- **Big holds it by the first count.** By the second it misses at one place, by one wave: z -170, 75 of 84, 89 %.
- **Small holds it as far as its waves stand.** At x 60 the white begins at z -145, so at z -120 they have broken, and half of them have a second crest, today and new.

### Sets and rests

| | Big today > new | Medium today > new | Small today > new |
| --- | --- | --- | --- |
| Rows of 4 to 7 good waves | 39 > 100 % | 50 > 86 % | 31 > 36 % |
| The longest row | 9 > 7 | 7 > 7 | 8 > 9 |
| Rest, the middle one | 46 > 59 s | 27 > 37 s | 23 > 16 s |
| The longest rest | 92 > 92 s | 62 > 62 s | 52 > 62 s |

A wave counts here from 0.15 of the size's height up. Between two whole waves the water has a hump of 0.05 to 0.13 m. Counted as a wave it cuts every row of Small in pieces; nobody would call it one.

### How far apart the waves are

From each good wave to the next crest, where the surfer waits, the same seas.

| | Big today > new | Medium today > new | Small today > new |
| --- | --- | --- | --- |
| The next crest over a fifth of it comes within 9 s | 88 of 114 > 6 of 82 | 34 of 107 > 8 of 103 | 78 of 124 > 53 of 127 |
| The next good wave, the closest one | 3.2 > 9.8 s | 2.8 > 7.6 s | 2.6 > 6.0 s |
| The next good wave, the middle one | 11.0 > 14.2 s | 11.4 > 11.6 s | 9.6 > 10.0 s |

Small's own period is 9 s, so many of its waves are closer than that by right. Every crest over the line counts as a good wave here, second crests too: that is why today has 114 on Big and not 98.

### The start of a ride

Sixty seas: Big, Medium and Small, ten seeds each (111 to 120), with the 64 parts of High graphics and the 24 of Medium and Low. A ride begins about 15 s before the first good wave. The older rule reckons that wave from the sines. Where the waves told one by one bring none that is clearly good within 5 s of that moment, the start is now chosen again among them.

- First good wave 10 to 20 s after the start: **58 of 60**, before 49 of 60.
- The two misses: Big seed 114 (27 s, the wave before it is 1.31 m high and just under the line) and Small seed 117 (5 s), both with 64 parts.

### Low and Medium graphics

They use 24 parts of the sea in place of 64, and nothing was fitted to them. Three seeds of ten minutes a size:

- The middle height is 0.97 of today's on Big, 1.00 on Medium, 0.96 on Small.
- Medium: at most 7 good waves with a second crest at any place.
- Big is a little over the line at two places: z -155, 8 / 9 of 85, and z -145, 10 / 10 of 86 (12 %).

### Other places

- **In front of the reef** (x 50, its own column): middle height 0.99. Second crests at most 8 of 35 on Big, at z -120, and 6 of 52 on Medium.
- **A round later.** The sea comes round after 16 to 26 minutes. The same waves come again within 0.4 s and a few percent of their height, the worst one 1.25 > 1.48 m. Nothing shows where the round closes.
- **Over the whole width**, five minutes of seed 118, good waves with a second crest over a fifth:

| | Today | New |
| --- | --- | --- |
| Big, where the surfer waits | 6 of 8 | 0 of 7 |
| Big, the worst place | | 2 of 7 (x 20, z -120) |
| Medium, where the surfer waits | 0 of 10 | 0 of 9 |
| Medium, z -145 | 6 of 7 | 0 of 8 |
| Small, where the surfer waits | 3 of 11 | 2 of 14 |

Small's map was made before its waves were told 8 % lower. Seed 1 of Big: 6 of 6 > 0 of 7, its waves 1.06 times as high as before. The white begins within 1 to 8 m of where it did.

## Surfers

Each wave of four periods of the sea is tried: on Big by nine surfers a wave, on Medium by three, all by the same hands today and new.

| | Waves | Carried somebody | Stood up | Fell within 5 s | Turned in 5 s, the middle one |
| --- | --- | --- | --- | --- | --- |
| Big, seed 1, today | 21 | 6 | 54 of 189 | 2 | 41° |
| Big, seed 1, new | 17 | 11 | 99 of 153 | 21 | 36° |
| Big, seed 2, today | 21 | 11 | 99 of 189 | 13 | 34° |
| Big, seed 2, new | 17 | 7 | 63 of 153 | 0 | 30° |
| Big, seed 3, today | 25 | 12 | 108 of 225 | 45 | 32° |
| Big, seed 3, new | 17 | 9 | 81 of 153 | 16 | 24° |
| **Big, all, today** | 67 | 29 | 261 of 603 (43 %) | 60 (23 %) | 34° |
| **Big, all, new** | 51 | 27 | 243 of 459 (53 %) | 37 (15 %) | 30° |
| Medium, seed 1, today | 21 | 6 | 18 of 63 | 4 | 56° |
| Medium, seed 1, new | 18 | 8 | 24 of 54 | 3 | 61° |
| Medium, seed 2, today | 23 | 8 | 24 of 69 | 8 | 59° |

- **How sure this is.** A wave of Big carries all nine surfers or none, so the count is of 67 and 51 waves, not of hundreds of tries. 27 of 51 against 29 of 67 can be luck. So can the falls: 18 of the 37 new ones are two waves that threw all nine, 27 of the 60 older ones are three such waves.
- **Seed 1 got worse**: 2 falls of 54 before, 21 of 99 now. Nine of them are one wave, 2.15 m high (2.33 before): the surfers stand up, but it does not carry them.
- **The speed is the same or a little higher**: 9.0 > 9.4 m/s on Big. So is the hardest pull in the turn, 0.68 > 0.71 g.

## The bend at the reef

How far the crest bends, by the method of the canyon-bend study, the same minutes today and new. The first number is over all good waves; the second over the six that are in both seas.

| | Today | New | The same six waves |
| --- | --- | --- | --- |
| Big, seed 118 | 2.6 m on 8 waves | 2.9 m on 6 | 3.0 > 2.9 m |
| Big, seed 1 | 2.0 m on 8 | 2.8 m on 7 | about 2.0 > 2.8 m |
| Medium, seed 118 | 0.8 m on 11 | 0.9 m on 10 | |
| Small, seed 118 | 1.7 m | 1.7 m | |

On seed 118 the middle rose only because the weak waves that bent little are gone. On seed 1 the same waves bend more.

## The price

On the processor, old and new by turns, in milliseconds.

| | Today | New |
| --- | --- | --- |
| A step of the sea, Big, 64 parts (High) | 89.0 | 82.8 |
| The same, 24 parts (Medium and Low) | 82.7 | 80.7 |
| A step, Medium, 64 parts | 83.9 | 80.0 |
| The same, 24 parts | 76.6 | 76.2 |
| The far sea's rows, a picture | | 0.3 to 0.7 |
| Before a ride: telling the waves | | 27 to 92 |
| Before a ride: filling the tank | | 411 to 452 |

There are no more cells and the time step is the same.

## With the switch off

Two random seas, Big and Medium, four periods with surfers, are the same as in 44c646445 to the last digit.

## What failed

- **Another floor** in place of another feed: worse on the shelf, and no steep section.
- **Each wave as high as the linear sea says** at the surfer: that sea is a poor witness, 0.64 to 1.09 of the real one.
- **Low shapes told louder** for the highest waves: a second crest on one in four.
- **Choosing every start again** among the new waves: it moved starts that were good. Now it moves only where no clearly good wave comes in time.
- **Small fitted at the other sizes' place** (x 105): 8 % too high where its surfer waits (x 60). Told at 0.81 since 4d2b11618.

## Not checked

- The price on the graphics card.
- The seam between the tank and the far sea by eye, at midday, dawn and sunset. Only its numbers are tested.
- A film of the waves as they are now. The film shown on 1 January has the trial's form, whose highest waves were lower.
- The steep wall at the reef: its height, its slope and how long it stands, before and after.
- Places 30 m further out and 15 m along from where the surfer waits.
- The stability report, by this work: neither with the new waves nor its quick run with the switch off, which never got a place. Two random seas with the switch off are the same to the last digit.
- Surfers on Small; a second seed of the new Medium.
- Other tides and wind: everything here is at mid tide without wind.
- Other floors. The table of shapes, the three numbers the waves are told at and the shapes themselves belong to this floor. **A change of the Canyon's floor needs them made again** (`scripts/whole-shapes.ts`, then `scripts/wave-lane.ts` to count).
- The tests were broken on purpose in 21 ways and saw 20. The one they miss is how long before a set the older rule starts, a number this work did not change.

## Open, for after 5 January

**1. Do surfers turn less on Big, and why?** What is known, from the rides in the table above (`probe/turns.py`, the tries that lasted 5 s):

- A wave carries all nine surfers or none, so waves must be counted: 25 waves each, the middle one turned 34 degrees before and 36 now.
- The faster a surfer goes, the less they turn: 9 degrees less for each m/s, on both seas. At the same speed the new sea adds 2.4 degrees (90 %: -2.0 to +6.9).
- The older sea had slow waves among its good ones, second crests, with turns of 50 to 70 degrees at 7 to 8 m/s. Those are gone. The new good crests run about 0.5 m/s faster where the surfer waits (6.2 > 6.7 and 6.3 > 6.9 m/s on seeds 2 and 3, on the strip).

So the likely answer is the speed of the crest, not where the surfer stands or the slope. That is **not proven**: these are the same rides the idea came from, and the slope and the place on the wave were not measured.

*The one test to do first*: measure each crest's own speed without the surfers, and lay it beside the turn on that wave. A first try failed: the strip takes its sea at x 0 and the surfers ride at x 105, so the crests did not match (4 s too early to 9 s too late). The strip must stand in the sea at x 105: in `scripts/wave-lane.ts`, `runLane`, add `k.kx * 105` to the phase of each part of `sea` right after `surfZoneSea(config)`. The idea is wrong if the crests are equally fast in both seas, if the turn does not go with their speed, or if the new sea still takes more than 4 degrees away at the same crest speed.

```
node_modules/.bin/rolldown scripts/wave-lane.ts -o <folder>/wave-lane.mjs --format esm --platform node
CASES=<folder>/cases.json OUT=<folder>/strips ADDRESS=docs/research/stability/address-2027-01-01.txt node <folder>/wave-lane.mjs
```

`cases.json` is a list, for seeds 1, 2 and 3, each once with `"feed": "sea"` (before) and once with `"feed": "whole"` (new): `{"name": "S-big-1-whole", "swell": "big", "seed": 1, "feed": "whole", "seconds": 340}`. The `.bin` holds the surface every 0.2 s as whole numbers, 5000 a metre, one column a metre from `z0`. Follow each crest from z -225 to -175.

**2. Medium on a second seed.** The older waves have seeds 1 and 2, the new ones only seed 1. One ride of about 20 to 60 minutes:

```
node_modules/.bin/rolldown scripts/stability-ride.ts -o <folder>/stability-ride.mjs --format esm --platform node
ADDRESS=docs/research/stability/address-2027-01-01.txt MODE=organic SWELL=medium SEED=2 PERIODS=20 SCRIPTS=hisway,none:left,none:right EXTRA='&swellForm=whole' OUT=<folder>/medium-2-whole.jsonl node <folder>/stability-ride.mjs
python3 docs/research/whole-waves-2027-01-01/probe/turns.py <folder>
```

Without `EXTRA` it rides the older waves. Big was ridden with `SCRIPTS=hisway,none:left,none:right,crouch:left,crouch:right,compress:left,compress:right,snap:left,snap:right`. The ride files themselves are not in the repository.

**3. Small.** Nobody has surfed it in a count: `scripts/stability-ride.ts` knows only `medium` and `big` for `SWELL`. Its map over the whole width was made before its waves were told 8 % lower. Again, with `scripts/wave-map.ts` built the same way:

```
ADDRESS=docs/research/stability/address-2027-01-01.txt SWELL=small SEED=118 SECONDS=300 EXTRA='&swellForm=whole' OUT=<folder>/small-118-whole node <folder>/wave-map.mjs
```

**4. The seam to the far sea at dawn and sunset**, by eye, in a page: Big, from the surfer's place and from above, with the new waves and with `?without=newwaves`. The code is `src/wave/FarWholeRows.ts` and `farSeaAt` in `src/scene/FarFieldOcean.ts`.

**5. The price on the graphics card.** Only the processor's is measured here (`probe/price.ts`, built like the others, with `ADDRESS`). On the card the new sea feeds five lines of the zone in place of a sum of sines (`src/wave/gpu/GpuBoussinesq.ts`).

## Sources

Read:
- El, Grimshaw and Kamchatnov 2007, J. Fluid Mech. 585, 213 to 244, equations 1 and 2 ([arXiv 0704.0045](https://arxiv.org/pdf/0704.0045)): how a long wave grows, steepens and loses height over a slope with a rough bed. `src/wave/arrivingWaves.ts` uses these terms, written per metre.
- Madsen, Mei and Savage 1970, J. Fluid Mech. 44, 195 to 208 ([the summary only](https://www.cambridge.org/core/journals/journal-of-fluid-mechanics/article/evolution-of-timeperiodic-long-waves-of-finite-amplitude/74DAC33D0AAAC9B3CB0FD965ADA4625D)): sine waves fed into shallow water fall apart into several crests.

Known from others that quote them, not read themselves:
- Madsen and Mei 1969, J. Fluid Mech. 39, 781 to 791: a lone wave falls apart over a step.
- Johnson 1973, Tappert and Zabusky 1971: into how many waves.
- Goring and Raichlen 1980: how to feed a tank with waves that keep their form.

Our own: the fitted numbers (`WHOLE.comes`, `WHOLE.told`), all counts here, and the rule that a wave of lasting form on this floor stops growing at a crest of 0.81 to 0.84 of the depth.

## The surfer page

These lines of `docs/research/new-rider/how-the-surfer-moves.html` move, all in `PhysicalMode.ts` at 20855a089: 2710 > 2718, 3057 > 3066, 3261 > 3270. Nothing it says about the surfer changes.
