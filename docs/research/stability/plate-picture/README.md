# The balance's picture of the water, fitted again for the repaired hull

30 December 2026, branch `claude/new-hull-picture`, from `cb033e812` (the turning rule and the wall glide joined). **Not good enough: it stays out. Nothing on this branch is switched on.** The weights stand in `src/physics/waterLawPlates.ts`, and only a bench reads them (`plates` in a plan, `turn-force/tools/settings.ts`). `?wallGlide=on` rides with the picture the game has.

## The question

The balance works out every tick what the water will do to a leaning board. It does that with a law fitted to rides on the hull as it ships (`waterLaw.ts`: 26 terms for each of the board's roll, the body's lean, the board's turn and its slip). The hull repaired with `?wallGlide=on` carries more at steep angles, so that law is wrong on it. The turning rule (`?turnForce=on`) loses some of its turn there. Can the law be fitted again, so that the turn comes back and no more surfers fall?

What is lost, the rule with the old picture on both hulls. Six recorded seas, 12 waves, 72 rides each, the stick out from 0.7 or 1.7 s after the stand:

| | the stick | pull, old / new hull | lean after 1 s | round after 2 s |
|---|---|---|---|---|
| Medium | full | 1.34 / 1.10 g | 44 / 42 | 80 / 80 |
| | three quarters | 0.95 / 0.82 | | 70 / 64 |
| Big | full | 1.08 / 0.91 | 42 / 41 | 74 / 70 |
| | three quarters | 0.80 / 0.66 | | 58 / 52 |

Up after 2 s: 65 and 65 of 72. Up after 5 s: 8 and 19. The new hull turns less and stands longer.

## Where the old picture is wrong

What the board's roll did in a tick less what the picture had said, rad/s², minus = pushed back flat harder than told. Rides on the new hull, 12 waves that no fit has seen (`tools/onestep.ts` with `TOP=10.5`, the speed the rule reads the picture at in a turn). First the picture as it is, then with the last fit; the body leaning 28 to 50 degrees:

| speed, m/s | Mid | Crouch | Low |
|---|---|---|---|
| 5 to 7 | -10.1 / -3.1 | -13.0 / -5.4 | -6.7 / 1.9 |
| 7 to 8 | -12.5 / -2.4 | -15.3 / -3.1 | -12.5 / -0.9 |
| 8 to 9 | -11.0 / -0.6 | -10.3 / 0.2 | -13.1 / -2.8 |
| 9 to 9.7 | -7.7 / 0.1 | -1.6 / 2.2 | -7.0 / -2.1 |
| 9.7 to 10.5 | -7.7 / -3.5 | 0.0 / 1.5 | -1.6 / 0.3 |

- **Under 28 degrees the old picture misses little**: from 18 to 28 degrees and under 9 m/s by -5 to 1.4 on average, but for one group (Low, 8 to 9 m/s, -11, where half the ticks miss by less than 3.3). Over 28 degrees it misses 10 to 15 on most boards under 9 m/s.
- **From about 9.7 m/s on it is right in Crouch and Low.** In Mid it is not.
- **In the first 0.9 s after the stand every fit without a gate is worse than the old picture**: at 10 to 15 degrees of roll -4.8 with the old one, -7.0 and -7.6 with the two fits.

## What was tried

The correction is added to the weights the game has and is pulled toward none (0.01 of each term's mean square). It was fitted on 80,683 steps on the new hull: turns on waves 1 and 3 of Medium 1 and 1 and 5 of Big 1, first turns from the stand on the same two waves of Medium 1, and level water. Every other wave named here was left out of that fit.

Level water, 36 turns in Crouch and Low at speeds and sticks in no fit, degrees round after 2.5 s in the 28 rides that every version survives. The last column: 34 hands on Big 2, waves 4 and 5, with their first stick after 0.1 or 1 s.

| | round | falls of 36 | Big 2 |
|---|---|---|---|
| old hull | 92 | 4 | |
| new hull, old picture | 82 | 3 | |
| `l2`: one correction for the three stances, 13 terms | 93 | 2 | new falls in the first 1.5 s |
| `s2`: the same with all 26 terms | 90 | 2 | new falls in the first 1.5 s |
| each stance its own, two fits | 84 and 86 | 3 and 6 | not ridden |
| `k`, the last one: all 26 terms, let in by lean and speed | 89 | 3 | none in the first 1.5 s |

`l2` and `s2` each throw six surfers within 1.4 s who stood, or fell a second later, with the old picture: `s2` all on wave 5, `l2` five there and one on wave 4.

**`k`** lets the correction in from 20 to 30 degrees of the body's lean, and takes it out from 9 to 10.5 m/s. It is fitted with that share. It gives about two thirds of the lost turn back on level water, and Mid goes as far round as on the old hull.

**On the waves it is not worth it.** Eight of the 12 waves, 48 rides, before the seas were stopped:

| | pull | lean after 1 s | round after 2 s | up after 2 s | up after 5 s |
|---|---|---|---|---|---|
| new hull, old picture | 0.94 g | 38.3 | 65 | 47 | 18 |
| `k` | 0.95 | 38.9 | 68 | 47 | 14 |
| old hull | 1.09 | 39.7 | 69 | 47 | 8 |

12 rides fall more than a quarter of a second sooner and 2 later. Among the first: Mid with the full stick on Big 1 wave 6, 3.38 s for 4.02; Crouch with the full stick on Medium 1 wave 4, 4.28 s, and it stood before. On Big 2 wave 5 Low with the full stick after 1 s falls at 2.87 s and stood before. The rule agreed beforehand was: at least half of the turn back on level water, no new fall in the first 1.5 s, and not more rides sooner down than later. The third is not met.

**Not shown, only likely**: part of those falls is the price of the turn and not a fault of the picture. On the old hull, for which the picture was fitted, 32 of the same 48 rides fall sooner than on the new one, and 1 later.

## A mistake, and what it voids

Three versions between `s2` and `k` were built to let the correction in by the body's lean, but the code read the twist between body and board (`sense[2] - sense[4]` in `waterPicture.ts`; the lean is `sense[0]`). The fit had used the lean. The mistake showed when a version set to begin at 20 degrees changed rides at 13. What was measured with those three says nothing about a share by lean and is left out here. The unit test had the same wrong sense in it; both are corrected.

## What is left

- Four of the 12 waves (Big 3 and Medium 3) were not ridden with `k`.
- A fit over old rides holds for one hull, and knows little of moments that few of those rides contain, such as the first second after the stand. The next idea was to ask the board's own forces at the state it is in; its first test failed, see below.

## The next idea, on paper: the board's own forces

Nothing of this is built, and its first test failed (next section). What the balance asks of the law, counted on level water with the stick full out in Crouch (`waterMiss` and `waterSlope`, one tick):

- The law's word at a state 3 times, and its slope at a state 12 times with a gentle lean asked, 24 with 30 degrees (the aim is followed up from upright in steps of 5 degrees, several rounds each).
- One pass over the hull, `patchForce` on all 48 patches, takes 6 to 8 microseconds here, about 10 with the geometry (an estimate). A whole tick takes 1.2 to 1.5 ms here, 768 `patchForce` calls among it.
- Only four of the ten states belong to the board: roll, roll rate, turn, slip. A slope is then nine passes, one tick in a deep turn about 220: **some 2 ms, more than the whole tick today.** Asked directly it is too dear.

**What could work is a table made from the same function** when the surfer is made: roll, speed and load, for each the sink and trim at which the hull carries that load, and there the forces and how they change with the roll rate, the turn and the slip. About 500 places with some 20 passes each are 0.1 s once, a guess, and nothing more a tick than today's law. It would hold for every hull, also a later one.

Two limits. The table gives the board's roll, turn and slip, three of the law's four columns; the body's lean is not the hull's, and would keep its fit. And it is a hull in its steady place: the first second after the stand, with the board dropping and the legs rising, is not steady, so it is not certain that it does better there.

The cheap first test, before any build: the ticks already stored, 12 waves, both hulls. The table must miss the board's roll by less than 3 rad/s² in every speed and lean where the old fit misses 10 to 15, and by no more than the old fit elsewhere, the first second included. If it fails that, nothing needs to be ridden.

## The first test of that idea, without a ride: it fails

`hullstep.ts` sets both hulls down on flat water at every stored tick (`hull.ts`: the board's own substep, sink and trim found so that it carries what the feet press). What the repaired hull does more than the shipped one goes through the plant of the balance's picture and is added to the old law's word. That is the best such a table could do, since nothing is lost between its places. Source: 72 rides of the rule on the repaired hull, Big 1 to 3 and Medium 1 to 3, 12 waves, 20,270 ticks; in 1,780 of them no steady place was found.

The board's roll missed, rad/s², + into the lean, mean and in brackets the median size, at 28 to 50 degrees of lean:

| Speed, m/s | Mid, old fit | Mid, with the hull | Crouch, old fit | Crouch, with the hull | Low, old fit | Low, with the hull |
| --- | --- | --- | --- | --- | --- | --- |
| 7 to 8 | -12.5 (12.5) | 4.2 (3.4) | -15.3 (15.7) | 4.3 (5.3) | -12.5 (12.9) | 3.0 (4.2) |
| 8 to 9 | -11.0 (10.6) | 4.5 (3.9) | -10.4 (10.6) | 5.5 (5.8) | -11.9 (12.6) | 2.3 (3.2) |
| 9 to 9.7 | -7.6 (7.8) | 4.4 (4.0) | -1.6 (3.1) | **9.4 (8.8)** | -5.3 (5.3) | 5.2 (5.2) |
| 9.7 to 10.45 | -7.6 (7.2) | 1.1 (2.0) | 0.0 (2.4) | **9.2 (9.2)** | -1.6 (2.6) | 6.6 (6.2) |

- **The size is right, the sign too, but it says too much**: where the old fit misses 10 to 15, 2.3 to 5.5 are left, on the other side. The bar was 3.
- **It is worse than the old fit** in Crouch and Low above 9 m/s, and at 18 to 28 degrees of lean below 8 m/s (Mid at 5 to 7 m/s 1.4 before, 10.2 with it).
- **The first second after the stand**: no change (0.6 and 0.7, 4,028 ticks). The board lies under 10 degrees there and the two hulls hardly differ. In the second after it the ticks over 18 degrees get worse, 4.1 to 6.3 in the median (1,805 ticks, nearly all on Medium).
- The lean's rate gets worse as well, -2.0 to 3.3 on average over 28 degrees, the turn from -0.5 to 3.0.

**The plant is not the reason.** `kick.ts` copies a surfer in a low turn on level water and pushes the copy's board for one tick: 10 N m of roll moment give 5.8 to 6.9 rad/s² of roll in the game, and the plant says 5.3 to 5.7, so it says too little and not too much. A yaw moment rolls the leaned board a little the other way than the plant says. With the game's own answers the turn comes right (-0.5 before, near 1 with it) and Mid under 9 m/s too (-0.4 to 1.0), but fast Crouch stays at 9.3 and 8.4 and the lean's rate gets worse still. What does it in fast Crouch is open. Two things that could, not shown: the hull in a ride isn't in its steady place (it lies 1 to 2 degrees flatter than the one set down), and the wave's face isn't flat water.

So it stops here. Nothing was built into the rider, and no number was moved to make the table fit.

## How to repeat it

From the root, bundled as in `turn-force/README.md`, section 12: `ride.ts` on a sea recorded with `turnForce=on&wallGlide=on` (a plan with `"plates": true` reads the new weights), `levelrows.ts` for level water, `onestep.ts` (`TOP=10.5`) for the ticks, `fitplates.py` (form `S`) for the weights, `levelpairs.py` for the turns on level water.

The test of the board's own forces: `hullstep.ts` (`RUNS`, `OUT`) and `onestep.ts` on the same stored rides, then `hullmiss.py <folder> <run> ...`; `kick.ts` (`ADDRESS`, `SPEEDS=8,10`, `HANDS=tall,crouch,compress`, `AMOUNTS=1`) for the pushes.
