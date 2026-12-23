# Is the breaking power right?

*The foam engine's builder (Claude Opus 5.6), 23 December 2026. The sea is untouched; only the reading changed. **The cure is built** (`BreakingPower.read`, only with `?foamEngine=on`): "today's rule" below is the one until then.*

**It wasn't. The foam got about a quarter of what a breaking wave loses.** Around each breaking crest a Big wave loses 16 to 27 kW a metre of crest; `BreakingPower` reads 4 to 8. On Medium it loses 6.6 and we read 0.8.
The wave does die in the surf. We don't see most of it for two reasons: the height is measured from the still water instead of from the drained trough the wave runs into, and the result is then cut by the breaking strength.

**Smallest honest cure, one line:** the loss of a full bore from the water ahead up to the crest, times the root of the breaking strength. It gives 86 to 93 % of the loss on three seas in water over 0.6 m deep (83 to 92 % with the swash); the root was chosen on the first and held on the other two.

## What was measured

Canyon, Big (significant height 2.4 m, period 14 s), the owner's address, straight and held wave, on the processor. Seeds 4 and 7, 168 s each (12 periods, from 75 s), the middle 300 m of the wave. Scripts: `power-budget.ts`, `power-jumps.ts`.
All numbers are kW a metre of beach, **seed 4 / seed 7**. z = 0 is the still shoreline. "Lost" is the energy flux in, less the flux out, less what left at the sides, less what the strip's own store gained.
The flux is potential, kinetic and dispersive; the dispersive part is 5 to 16 % of it, taken off, outside the break. "Missing" = lost − rolling − landing − friction. "At the crests" = the part of "lost" within 5 m seaward and 3 m shoreward of a breaking cell.

| z, m | Depth | Flux in | Lost | Read: rolling | Read: landing | Friction | Missing | The breaking eddies | At the crests |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| -390 to -250 | 6.4 | 19.3 / 22.7 | 1.76 / 2.94 | 0.00 / 0.00 | 0.00 / 0.00 | 0.11 / 0.19 | 1.64 / 2.75 | 0.00 / 0.00 | 0.00 / 0.00 |
| -250 to -240 | 5.4 | 19.1 / 28.8 | 0.13 / 0.20 | 0.00 / 0.00 | 0.00 / 0.00 | 0.01 / 0.02 | 0.12 / 0.18 | 0.00 / 0.00 | 0.00 / 0.00 |
| -240 to -230 | 5.0 | 18.8 / 27.8 | 0.16 / 0.35 | 0.00 / 0.00 | 0.00 / 0.00 | 0.01 / 0.03 | 0.15 / 0.32 | 0.00 / 0.01 | 0.00 / -0.01 |
| -230 to -220 | 4.9 | 18.3 / 26.5 | 0.13 / 0.64 | 0.00 / 0.02 | 0.00 / 0.00 | 0.01 / 0.03 | 0.12 / 0.59 | 0.00 / 0.10 | 0.00 / 0.07 |
| -220 to -210 | 4.8 | 17.4 / 25.9 | 0.16 / 0.67 | 0.00 / 0.09 | 0.00 / 0.02 | 0.01 / 0.03 | 0.15 / 0.53 | 0.00 / 0.24 | 0.00 / 0.15 |
| -210 to -200 | 4.7 | 17.2 / 25.5 | 0.23 / 0.90 | 0.00 / 0.13 | 0.00 / 0.04 | 0.01 / 0.03 | 0.21 / 0.69 | 0.00 / 0.28 | 0.00 / 0.18 |
| -200 to -190 | 4.6 | 18.2 / 27.5 | 0.41 / 0.89 | 0.00 / 0.14 | 0.00 / 0.04 | 0.02 / 0.03 | 0.39 / 0.68 | 0.00 / 0.28 | 0.00 / 0.16 |
| -190 to -180 | 4.4 | 20.4 / 29.6 | 0.22 / 0.75 | 0.00 / 0.13 | 0.00 / 0.03 | 0.02 / 0.04 | 0.20 / 0.55 | 0.00 / 0.30 | 0.00 / 0.15 |
| -180 to -170 | 4.2 | 20.3 / 29.2 | 0.27 / 0.69 | 0.01 / 0.11 | 0.00 / 0.04 | 0.02 / 0.04 | 0.24 / 0.50 | 0.03 / 0.30 | -0.02 / 0.10 |
| -170 to -160 | 4.0 | 20.1 / 28.6 | 0.30 / 0.61 | 0.01 / 0.12 | 0.00 / 0.04 | 0.02 / 0.04 | 0.27 / 0.40 | 0.05 / 0.35 | -0.02 / 0.07 |
| -160 to -150 | 3.8 | 19.9 / 28.1 | 0.30 / 1.15 | 0.01 / 0.21 | 0.00 / 0.06 | 0.03 / 0.05 | 0.25 / 0.83 | 0.05 / 0.58 | -0.05 / 0.40 |
| -150 to -140 | 3.6 | 19.7 / 27.1 | 0.33 / 1.39 | 0.02 / 0.29 | 0.01 / 0.07 | 0.03 / 0.05 | 0.27 / 0.98 | 0.08 / 0.67 | -0.04 / 0.52 |
| -140 to -130 | 3.5 | 18.9 / 25.8 | 0.49 / 1.25 | 0.06 / 0.29 | 0.01 / 0.04 | 0.03 / 0.05 | 0.39 / 0.87 | 0.16 / 0.61 | 0.03 / 0.49 |
| -130 to -120 | 3.3 | 18.0 / 23.8 | 0.81 / 1.20 | 0.11 / 0.29 | 0.01 / 0.02 | 0.04 / 0.05 | 0.65 / 0.84 | 0.29 / 0.61 | 0.26 / 0.61 |
| -120 to -110 | 3.1 | 17.3 / 22.1 | 1.03 / 1.71 | 0.17 / 0.38 | 0.02 / 0.03 | 0.04 / 0.06 | 0.80 / 1.24 | 0.38 / 0.78 | 0.48 / 1.10 |
| -110 to -100 | 2.9 | 16.5 / 21.2 | 1.14 / 1.88 | 0.20 / 0.44 | 0.02 / 0.01 | 0.05 / 0.06 | 0.88 / 1.36 | 0.44 / 0.83 | 0.64 / 1.33 |
| -100 to -90 | 2.7 | 16.3 / 20.4 | 1.35 / 1.98 | 0.24 / 0.43 | 0.02 / 0.02 | 0.05 / 0.07 | 1.04 / 1.46 | 0.57 / 0.81 | 0.97 / 1.59 |
| -90 to -80 | 2.6 | 15.5 / 18.4 | 1.68 / 2.09 | 0.29 / 0.45 | 0.02 / 0.02 | 0.06 / 0.08 | 1.30 / 1.54 | 0.71 / 0.90 | 1.42 / 1.81 |
| -80 to -70 | 2.4 | 13.8 / 16.2 | 1.90 / 2.30 | 0.33 / 0.48 | 0.02 / 0.01 | 0.07 / 0.08 | 1.47 / 1.73 | 0.80 / 0.97 | 1.72 / 2.08 |
| -70 to -60 | 2.1 | 11.7 / 13.8 | 1.97 / 2.21 | 0.36 / 0.48 | 0.02 / 0.01 | 0.08 / 0.09 | 1.51 / 1.63 | 0.81 / 0.87 | 1.85 / 2.02 |
| -60 to -50 | 1.8 | 9.6 / 11.5 | 1.90 / 2.13 | 0.35 / 0.47 | 0.01 / 0.00 | 0.09 / 0.10 | 1.45 / 1.55 | 0.72 / 0.79 | 1.82 / 2.00 |
| -50 to -40 | 1.5 | 7.7 / 9.4 | 1.70 / 1.86 | 0.31 / 0.39 | 0.01 / 0.00 | 0.09 / 0.11 | 1.30 / 1.36 | 0.59 / 0.67 | 1.60 / 1.74 |
| -40 to -30 | 1.2 | 5.8 / 7.4 | 1.40 / 1.65 | 0.24 / 0.37 | 0.01 / 0.01 | 0.11 / 0.12 | 1.04 / 1.15 | 0.42 / 0.56 | 1.22 / 1.51 |
| -30 to -20 | 1.0 | 4.3 / 5.7 | 1.19 / 1.49 | 0.22 / 0.43 | 0.01 / 0.00 | 0.13 / 0.13 | 0.84 / 0.93 | 0.31 / 0.48 | 0.94 / 1.29 |
| -20 to -10 | 0.7 | 3.0 / 3.8 | 1.05 / 1.34 | 0.25 / 0.54 | 0.00 / 0.00 | 0.15 / 0.14 | 0.65 / 0.66 | 0.23 / 0.41 | 0.78 / 1.13 |
| -10 to 0 | 0.3 | 1.7 / 2.0 | 0.87 / 1.01 | 0.58 / 1.01 | 0.00 / 0.00 | 0.27 / 0.21 | 0.02 / -0.21 | 0.12 / 0.22 | 0.56 / 0.80 |
| 0 to 10 | -0.3 | 0.7 / 0.7 | 0.46 / 0.50 | 0.02 / 0.02 | 0.00 / 0.00 | 0.31 / 0.22 | 0.13 / 0.26 | 0.03 / 0.06 | 0.24 / 0.34 |
| 10 to 20 | -0.9 | 0.2 / 0.2 | 0.20 / 0.16 | 0.00 / 0.00 | 0.00 / 0.00 | 0.17 / 0.10 | 0.03 / 0.06 | 0.00 / 0.01 | 0.08 / 0.09 |
| 20 to 30 | -1.5 | 0.0 / 0.0 | 0.05 / 0.02 | 0.00 / 0.00 | 0.00 / 0.00 | 0.04 / 0.02 | 0.00 / 0.00 | 0.00 / 0.00 | 0.02 / 0.01 |
| -250 to 30 | 2.7 | 19.1 / 28.8 | 21.83 / 33.02 | 3.78 / 7.70 | 0.19 / 0.54 | 1.99 / 2.07 | 15.87 / 22.71 | 6.80 / 12.68 | 14.50 / 21.73 |

- **Your estimate holds.** 19 and 29 kW a metre arrive at z −250, against your 30. But the wave takes some 140 m to lose it on seed 4 (z −140 to 0), and 220 m on seed 7, not 60. A breaking crest loses 16.5 and 27 kW a metre on average (your 20 to 25); the middle one 13 and 20, the strongest tenth over 34 and 58.
- **Where the lost energy goes** (z −250 to 30, 21.8 / 33.0): at the crests 14.5 / 21.7; friction 2.0 / 2.1; the rest, about 5 / 9, from steep faces that aren't breaking and from open water. That last part is the solver's own smoothing. It isn't foam, and no rule here counts it.
- **Our reading:** 4.0 / 8.2, which is 27 and 38 % of what goes at the crests. It is worst for small waves: in the calmest period of seed 7 it saw 0.6 of 7.4.

## How sure

- **Halves.** Lost, first and second 84 s: seed 4 22.7 and 20.9; seed 7 51.0 and 15.0. Seed 7's halves differ because a big group came in the first, not because the sum is off: the store in the strips is counted.
- **Error of the flux:** before any breaking (z −390 to −250) 1.8 / 2.9 leak out over 140 m, about 0.1 to 0.2 for each 10 m. Read a strip to about ±0.2.
- **The sea is the same to the bit** with the watching on (depth and flow after 176 steps, one hash).
- **Not measured directly:** the shock scheme's own loss. It is what remains at the crests once the eddies are taken off.
- One tide, no wind, the processor only. The graphics card's sea was not checked.

## Where it goes in the code

| Loss at the crests | Seed 4 / 7 | Where | Read today? |
| --- | --- | --- | --- |
| The breaking eddies | 6.8 / 12.7 | `BoussinesqSolver.breakingTerms`, line 567 | in part: the rule was fitted to these alone |
| The shock scheme (by subtraction) | 7.7 / 9.1 | `interfaceFlux`, `ShallowWaterSolver.ts` line 131, called in `fluxAlongZ`, line 782 | no |

Where the water stands more than 0.8 of the still depth above still water, `updateMask` (`BoussinesqSolver.ts` line 673) hands the front to the shock scheme on purpose. There a front loses what a real bore loses, with no eddy to show it.
So the README's yardstick, the eddies' work, was itself only half the loss.

The rule, `BreakingPower.read`, the line that sets `this.power[jump]`:

1. **The height.** `boreDissipation(still, still + rise)` starts at the still water and stops at the highest breaking cell. The trough ahead is 0.4 m lower and the crest higher: 0.86 m where the wave stands 1.37 (seed 4, middle). The loss goes with the cube of it.
2. **The strength.** A bore at full strength loses what the bore formula says (within 6 %). At half strength it already loses 0.8 of it, and we take half.

## The cure

```ts
const ahead = Math.max(BREAKING_POWER.shallowest, this.ahead[jump]); // 0.05 m
this.power[jump] = SEA_WATER_DENSITY * Math.sqrt(this.strength[jump]) * boreDissipation(ahead, ahead + this.tall[jump]);
```

`ahead` and `tall` are read already, for each jump and each metre of crest. No new field and nothing back from the graphics card. Against the loss from 10 m behind the crest to 5 m past the foot, 84 s:

| Sea | Loss, kW a metre of beach | Today's rule | The cure | Per metre of crest (water over 0.6 m): loss, today, cure | Follows it, half second by half second (r): today, cure |
| --- | --- | --- | --- | --- | --- |
| Big, seed 4 (chosen on this) | 16.8 | 4.3 | 15.0 | 16.5, 3.6, 15.1 | 0.76, 0.78 |
| Big, seed 7 | 41.8 | 14.6 | 38.3 | 27.0, 8.2, 25.2 | 0.75, 0.79 |
| Medium, seed 4 | 4.1 | 0.7 | 3.4 | 6.6, 0.8, 5.7 | 0.70, 0.88 |

| Breaking strength | 0.06 | 0.25 | 0.45 | 0.65 | 0.85 | 0.99 |
| --- | --- | --- | --- | --- | --- | --- |
| Loss over a full bore's, seed 4 | 0.24 | 0.48 | 0.80 | 0.93 | 0.96 | 1.06 |
| The root | 0.25 | 0.50 | 0.67 | 0.80 | 0.92 | 1.00 |

- **The bore formula is physics; the root is a fit.** It has no source.
- **Weak spots:** in water under 0.6 m the cure reads only 0.35 to 0.7 of the loss (at the very edge today's rule reads up to 1.5 times the loss). Just after a crest starts to break it reads 13 to 35 % too much.

## The graphics card's sea

The same Big sea (seed 4, 64 waves) after 20 s on the card, taken over by both and stepped on side by side, once:

| After | Jumps, card and processor | Power apart, all together | Worst jump | Rows of the breaking line | Energy read since, MJ |
| --- | --- | --- | --- | --- | --- |
| 1 step | 758, 758, the same places | 0.6 in a million | 0.02 % | 674, 674 | 0.1117, 0.1117 |
| 2 s | 761, 761, the same places | 3 in a million | 0.01 % | 694, 694 | 12.895, 12.895 |
| 10 s | 545, 545, all but one | 33 in a million | 0.5 % | 555, 555 | 42.810, 42.810 |
| 20 s | 522, 522, the same places | 0.02 % | 45 % | 508, 507 | 72.645, 72.643 |

The water itself drifts apart by then (1.7 mm at most), as single and double precision do. The reading adds nothing to it.

## What it does to the front

Run in the engine (`power-front.ts`), both readings on the same sea, 84 s from 40 s on, fronts in water over 0.6 m deep. F is foam, m³ a metre; the limit is 0.35 H².

| | F: middle, top tenth | Length down the face: middle, top tenth | Depth: middle, top tenth | Fronts at the limit | Energy given to the foam, from 28 s on |
| --- | --- | --- | --- | --- | --- |
| Big, seed 4: old | 0.27, 0.76 | 1.7, 2.9 m | 16, 26 cm | 3 % | 148 MJ |
| Big, seed 4: new | 0.92, 2.4 | 3.2, 5.1 m | 29, 47 cm | 47 % | 591 |
| Big, seed 7: old | 0.52, 1.6 | 2.4, 4.2 m | 22, 39 cm | 12 % | 391 |
| Big, seed 7: new | 1.2, 3.7 | 3.6, 6.3 m | 33, 58 cm | 50 % | 978 |
| Medium, seed 4: old | 0.07, 0.29 | 0.9, 1.8 m | 8, 16 cm | 1 % | 25 |
| Medium, seed 4: new | 0.47, 1.2 | 2.3, 3.6 m | 21, 33 cm | 27 % | 151 |

At the limit the foam lies 2.9 wave heights long. On the law's slope of 0.3 that is about 0.8 of the height from crest to toe: near the full white front the owner asked for, and it comes from the energy. Half the fronts on Big sit at the limit, so 0.35 H² now decides how they look.

## The last metres before the beach

| z −10 to 0 | Lost, kW a metre of beach | Old reading | New reading |
| --- | --- | --- | --- |
| Big, seed 4 / 7 | 0.46 / 1.06 | 0.79 / 1.82 | 0.24 / 0.65 |
| Medium | 0.19 | 0.18 | 0.09 |

(84 s; the loss over the wider strip round each crest.) The new reading gives half of the loss there and about a third of the old. **The white does not go out:** fronts bring their foam with them, and near the sand the limit, not the power, set it.

| | Mean F of a front, z −10 to −5: old, new | z −5 to 0: old, new | All the foam at the fronts there, new over old |
| --- | --- | --- | --- |
| Big, seed 4 | 0.241, 0.244 | 0.173, 0.153 | 1.42, 1.11 |
| Big, seed 7 | 0.396, 0.378 | 0.254, 0.229 | 1.19, 1.07 |
| Medium | 0.117, 0.136 | 0.078, 0.074 | 1.91, 1.25 |

One front holds 5 to 12 % less in the last 5 m, but more fronts live that far. Nothing is needed. If it ever looks thin there, the one line would be to read, in still water under 0.3 m, the larger of the two readings: `Math.max(power, lip)`. It would read too much there, as before.

## The lip keeps the old reading

While a lip is in the air its section keeps the power, and on landing gives it up as splash and as the mass's first water. The new reading would make that 3 to 4.5 times larger: the strongest tenth's lip would go from 0.28 to over 1 m³ of water a metre, as much as the whole roller.
So a lip in the air takes up the old one (`BreakingPower.lip`) until it has a limit of its own. What the wave loses beyond that while the lip falls is counted (`FoamSections.aloft`) and makes no foam, unless `?foamStart=` says so ([START.md](START.md)): 6 % of the energy on Big seed 4, 7 % on seed 7, 5 % on Medium. The foam thrown up is 4 to 12 % less than before.

## What the pieces have to hold

| | Rows at once: middle, most | Pieces thrown: most in a step (room 512), a second | Living pieces asked for: middle, top tenth, most |
| --- | --- | --- | --- |
| Big, seed 4: old | 506, 762 | 127, 461 | 3,700, 133,000, 266,000 |
| Big, seed 4: new | 596, 835 | 137, 431 | 12,000, 195,000, 299,000 |
| Big, seed 7: old | 722, 1,040 | 303, 1,080 | 4,100, 136,000, 366,000 |
| Big, seed 7: new | 782, 1,200 | 282, 1,027 | 10,900, 232,000, 466,000 |
| Medium: old | 226, 633 | 64, 123 | 140, 2,500, 38,700 |
| Medium: new | 309, 700 | 55, 78 | 680, 8,300, 69,300 |

- **Rows hold:** 1,200 at most against the 4,096 the card takes. **Thrown pieces hold.**
- **Living pieces don't fit at the finest grain, and didn't before:** Big asks for more than 100,000 in 26 to 27 % of the time (17 to 19 % with the old reading), Medium never.
- **That column is worked out, not counted:** from the size law and the fill of 0.7 in `foamMotion.ts` on `claude/foam-live` (cf971adff), with the eye 2.5 m high and 9 m in front of the strongest crest in the middle of the bay. Foam left behind the front is not in it. It asks the most when a front is a few metres from the eye.
- **The motion already handles it:** when the ring's 114,688 places fill up, its pieces grow, the far ones first. At the busiest moment they would have to be about 1.6 times wider on average (the cube root), against 1.5 before. The memory is one of places, not of foam, so it doesn't grow.

How far this foam reaches down the face beside the breaking point, against clip 51: [WALL.md](WALL.md).
