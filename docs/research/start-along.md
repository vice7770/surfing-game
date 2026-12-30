# A start further along the wave on Medium (`?canyonStart=along`)

**Off by default. The start moves only at the owner's word.** The owner was told on 28 December 2026: "You'll get both starts to try, and nothing moves until you choose." The other trial start is `canyonStart=near` (`docs/research/near-start.md` on `claude/near-start`), which also lies 30 m nearer to the beach.

## What it does

On Medium the surfer waits 15 m further along the wave (x 90 in place of 105) and not a metre nearer to the beach (z -215). From Small to Medium the 15 m grow in proportion, from Medium to Big they go back to 0: Small and Big start where they do today. The pool, online rooms and every other map and spot are unchanged.

Code: `CANYON_TERRACE.further` and `canyonTerraceStart(height, along)` in `src/wave/Bathymetry.ts`, `rideLineupAlong` in `src/wave/SurfZoneSimulation.ts`, `canyonStartSwitch` in `src/game/PhysicalMode.ts`.

## Why

The steep wall in front of the breaking lip stands 9 to 13 seconds after the stand, 54 to 85 m along. On Medium the white runs along the wave at 6.2 to 7.6 m/s, the surfers who last ride along it at 5 to 6: from today's start the white is past them when the wall stands. A start further along keeps it behind them.

## What was counted (30 December, bench)

The sea of the game kept to 13 s after the stand; the waves today's surfer catches; the same eight hands from both places, chosen on Medium's first sea from today's place, so they suit today's; switches `turnForce=on&snapMove=light&wallGlide=on`. "Beside the wall": 1 to 6 m in front of the crest, up to 12 m past the edge of the white, 6.5 m/s or more through the water, 45 degrees or more within 2 m, at any moment from 8.5 to 12 s; in brackets for half a second or more.

| sea | start | rides | down by 3 s | down by 6.5 s | still up at 9 s | beside the wall | longest | middle ride |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Medium 1, 3 waves | today | 24 | 2 | 8 | 14 | 1 (0) | 0.2 s | 10.3 s |
| | 15 m along | 24 | 2 | 9 | 12 | **10 (6)** | 3.4 s | 9.1 s |
| Medium 2, 5 waves | today | 40 | 6 | 14 | 26 | 1 (1) | 1.4 s | 12.6 s |
| | 15 m along | 40 | 6 | 15 | **9** | **7 (7)** | 2.5 s | 7.4 s |
| Big 1, 5 waves | today | 40 | 13 | 20 | 12 | 3 (3) | 0.9 s | |
| | 15 m along | 40 | **20** | **26** | 6 | 1 (0) | 0.1 s | |

- **This start brings a surfer to the steep wall more often, and the wall also throws more of them.** It is for trying the turn at the top, not for longer rides.
- The first 6.5 seconds are the same from both places on Medium. After that the wall comes up under the surfers: on Medium 2's wave 11 all eight ride 4 to 10 m ahead of the white and fall 7.3 to 8.6 s after the stand, as the water under the board reaches 24 to 37 degrees.
- **Not every wave:** on Medium 2 five hands of eight ride beside the wall on wave 6 and two on wave 8, none on waves 7, 10 and 11, though the wall stands on all five.
- **The place is wide:** from 12 to 16 m along 3 to 6 of 8 hands ride there on Medium 1's wave 4 and 2 to 4 on wave 3. 10 m along is the worst place on wave 4: the white reaches everybody at 8 s.
- **On Big it does harm:** more fall at the very start, one wave of six isn't caught from there, nobody rides beside the wall. So Big keeps today's start.
- **As many waves are caught:** from 0, 5, 10, 15 and 20 m along the same waves, 5 of 9 swells on Medium 1 and 7 of 13 on Medium 2, with surfers who paddle as the stability report's do.
- **The turn at the top from there** (bench, `snapMove=wall`): 29 of 1,620 throws come round on one wave, with the nose 24 to 39 degrees up at 0.3 to 0.6 of the wall; the let-go must fall within 0.08 s. See section 15 of the wall-glide README on `claude/wall-glide`.
- **By hand, from today's start:** about 10 s of paddling along the beach, then the turn to the beach. It is easy to go too far, and being out as far as before costs one wave.

## Off is today's

One sea and two riders each on Small, Medium and Big (`scripts/stability-ride.ts`, organic, seed 1, three periods), this branch without the word beside f01fa54a0: every row the same to the last digit (1,024, 604 and 1,208 ticks of riding, the sea with them); only the run's own seconds differ.
