**Pool tube: shape and pace, 2 January 2027**

Marks: [M] measured in a source or stored run opened today, [S] second hand, [R] reasoned, [P] provisional. "Our breakers" are the five Navier–Stokes cases in `docs/research/pool-tube-runs*`, scaled by me to 1.8 m. Nothing was built or ridden.

## What is wrong in your hypothesis

- **The main idea holds.** A steady run is missing, but the cause is worse than one rush.
- **The wave has two clocks.** The lip runs on `x/PEEL`, the crest's push and brake on `x/SHOAL_SPAN` (`PoolWave.ts`, `Profile.set`).
  - At x = 0 the push comes as the lip lets go.
  - At x = −20 the crest crawls at 2.2 m/s exactly then.
  - At x = −40 it crawled 4 s to 3 s earlier, with the front still 7.4 m long. There the whole wave lunges and brakes. [R, from the formulas]
- **A real crest does pull ahead, a little.** In our breakers it gains about 1.2 m/s on the mid-face and 1.6 on the foot over the last 1.6 s [M]. Today it is about 3. With a steady crest, build that as the front falling back.
- **Your speed is at the top of the range.** Our breakers give 5.4 to 5.6 m/s at 1.8 m [M]. Surf Ranch's 6.68 at 2.25 m ([Feddersen 2023](https://falk.ucsd.edu/pdf/Feddersen2023JFM_WindEffectsWaveShape.pdf)) scales to 6.0 [M, scaled]. Take 6.0, because your surfers need 5.8.
- **43° does not suit 6 m/s.** It needs 8.8 m/s over the ground.

## Answers

**1. Crest speed.** Keep it steady until the throw.
- Lab crests then lose about 14 % between jet and touchdown ([Erinin 2023](https://arxiv.org/pdf/2210.01925), table 2) [M]. Nothing supports 2.2 m/s.
- Leave that loss out at first, because it bends the crest beside the white.
- Remove `lead` and `delay`. Put everything on `age`.

**2. Face.** It is not a smoothstep. It is hollow: steepest just under the crest, long and flat at the foot.
- At the throw the bands from the top down stand at about 75, 47, 30 and 16° [M].
- The foot is 2.6 m out, not 1.5 [M].
- Far ahead it is a solitary wave's shape [R].
- Our breakers stand at 0.78 to 0.94 H 1.6 s before the throw [M]. For a wall, hold 0.92 H from 6 m outwards [P].

**3. Peel.** Try 3.9 m/s along the crest (57°, 7.15 m/s over the ground). Range 3.2 to 5.0 (62 to 50°, 6.8 to 7.8 m/s).
- **Slow end:** about 6 m of tube, the steep face squeezed into 5 m, easy to outrun.
- **Fast end:** about 10 m of tube, steep face 8 m ahead, plain hands left behind (they make 2.8 to 4.5).
- Surf Ranch has 3.19 m/s and 64.5° [M].
- **Trap:** raising `SPEED` alone opens the angle to 53°, and with `PEEL` 4.9 the break line drifts about 50 m further toward the beach over the run. To keep today's line on the floor, turn the crest: `SKEW` 0.384, `SPEED` 6.43, `PEEL` 5.78 (2.0 m: 0.368, 6.71, 6.12) [R]. The crest then lies 21° to the pool instead of 10°. Look at that first.

**4. Lip.** The law is written relative to the crest, so a steady crest leaves the tube's shape alone.
- **It throws too far.** It leaves at 4.7 m/s over the crest and encloses 1.2 to 1.45 H² [R]. Surf Ranch's voids are 0.2 to 0.42 H² [M].
- **The honest conflict:** a void of 0.42 H² gives about 0.9 m of headroom at 1.8 m. Your surfer needs 1.0 to 1.2, so the tube must stay larger than life, about 0.65 H². If the tube looks worse smaller, keep today's 4.7; that is the owner's eye.
- **Real rise is small,** about 0.1 m after the throw [M].
- **Code:** `curlFlight`'s quadratic and the drop in `PoolCurtain.update` both assume the smoothstep. They must read the new face, with a numeric root.

**5. Water on the face.** `sampleSurface` does not push a surfer off. It fails to hold them on.
- **The flat water in front stands still.** Our breakers draw it toward the wave at 0.8 to 1.0 m/s, already 1.6 s before the throw [M]. The game's own lowered trough demands about 1.1 by continuity [R]. In three seconds that is about 3 m nearer the face, and 0.9 m/s more water speed under the board.
- **The climb vanishes in the crawl.** The climb is (crest speed − water speed) × slope. Real water at half height rises at 1.4 m/s, growing to 2.1 to 2.6 [M]. At 2.2 m/s of crest it falls to about a fifth [R]. The face becomes a still slope and the surfer slides out. I think this is the larger fault, and the steady run alone cures it.
- **The crest's water is too slow:** 2.1 m/s against 4.2 to 4.5 at the throw [M].
- **Law:** table, as shares of the crest's speed. Blend from shoulder to throw over the last 1.6 s. Keep the vertical speed from the surface, as now.

**6. Pile.** In our breakers the splash ahead of the crest reaches 0.47 to 0.69 H at 0.4 to 0.6 s after touchdown. It is the highest water at about 0.8 to 1.0 s, 0.93 to 1.05 H in four of five cases, and mostly falls back to 0.65 to 0.8 H by 1.3 s [M, scattered]. I found no laboratory figure. Today's ridge is 0.25 H. The reference shows the pile as high as the wave, so hold it there longer than the breakers do [P].

**7. Start.** Wait about 18 m along the crest before the local throw, 4.6 s, on 16 to 17° (your bench: 7 s standing at 1.8 m and 6.4 m/s).
- Start and end the throwing by fading the lip's strength over 15 m, never the crest's height or place.
- At the end, let the front lengthen again at 1.6 m/s at most.

## To build

Lengths at 2.0 m are 1.11 times those at 1.8; angles are the same. Face rows give metres out from the crest where the surface stands at 0.9 / 0.75 / 0.5 / 0.25 / 0.1 of the local height. Join them with a monotone curve.

| Quantity | 1.8 m | 2.0 m | Mark |
|---|---|---|---|
| Crest speed, square to it, steady | 6.0 m/s (5.6–6.4) | 6.3 (5.9–6.7) | R |
| Release along the crest | 3.9 m/s (3.2–5.0) | 4.2 (3.4–5.3) | P |
| Angle; speed over ground | 57°; 7.15 m/s | 56°; 7.6 m/s | R |
| Face at 0 m (45° steepest metre) | 0.36 / 0.43 / 0.85 / 1.64 / 2.6 | ×1.11 | M, mean |
| 2 m (38°) | 0.58 / 0.87 / 1.43 / 2.36 / 3.4 | ×1.11 | M, mean |
| 4 m (30°) | 0.75 / 1.2 / 1.95 / 3.05 / 4.3 | ×1.11 | M, mean |
| 6 m (25°) | 1.1 / 1.7 / 2.6 / 3.8 / 5.1 | ×1.11 | M, mean |
| 10 m (20°) | 1.2 / 2.0 / 3.2 / 4.75 / 6.5 | ×1.11 | R |
| 15 m (18°) | 1.3 / 2.2 / 3.55 / 5.3 / 7.3 | ×1.11 | R |
| 25 m and the start (16°) | 1.45 / 2.45 / 3.95 / 5.9 / 8.1 | ×1.11 | R |
| Height at 0, 2, 4, 6 m and beyond | 1.80, 1.76, 1.71, 1.66 m | 2.00, 1.95, 1.90, 1.84 m | P |
| Lip forward, over the crest | 4.0 m/s (3.5–4.7) | 4.2 (3.7–4.9) | P |
| Lip up | 0.35 √(gH) = 1.5 m/s (nature about 1) | 1.55 m/s | P |
| Flight; reach; headroom | 0.75 s; 3.0 m; 1.13 m | 0.8 s; 3.3 m; about 1.25 m | R |
| Pouring; last ring shut | 1.2 s; 1.95 s | 1.25 s; 2.05 s | P |
| Tube along the crest, to the last ring | 7.6 m | 8.6 m | R |
| Lip thickness, root; tip | 0.16; 0.08 m | 0.18; 0.09 m | P; tip S |
| Water toward the beach, share of crest speed, at 1 / 0.75 / 0.5 / 0.25 / foot: shoulder | 0.45 / 0.32 / 0.15 / −0.02 / −0.15 | same | M |
| The same at the throw | 0.75 / 0.57 / 0.30 / 0.02 / −0.15 | same | M |
| Water ahead of the foot | −0.9 m/s, fading to 0 as `drawdown` does | −0.95 | P |
| Pile height: 0.4 s, 0.8–2 s after touchdown, then falling | 0.6 H, 1.0 H | same | M; hold P |
| Pile there, along the crest behind touchdown | 1.6 m, 3 to 8 m | 1.7 m, 3.4 to 8.4 m | R |
| Pile, crest to toe (about 2.9 H, [Martins 2018](https://purehost.bath.ac.uk/ws/files/170060912/Martins_et_al_JGR2018.pdf)) | 5.2 m | 5.8 m | S |

**For the builder:** the longer front no longer fits `WIDTH` 17. Try `WIDTH` 24, `SHOULDER` 21, `END` 27 (the trough keeps its depth), and compute the area of the new face, which is not half its base [R].

## Order on the bench

1. Steady crest on one clock, nothing else. If the surfers still end 3 to 5 m ahead of the crest, I am wrong about the climb.
2. The water ahead of the foot at 0, −0.45 and −0.9 m/s. Least sure: it may make the catch harder.
3. The new face.
4. The peel at 3.2, 3.9, 4.5 and 5.0 m/s.
5. Lip and pile last, by eye.

**Not known:** the face 10 to 25 m ahead on a real pool wave (no source measures it), and whether your hands hold 3.9 m/s on the steeper part.

**Sources:** [Feddersen 2023](https://falk.ucsd.edu/pdf/Feddersen2023JFM_WindEffectsWaveShape.pdf) and [Erinin 2023](https://arxiv.org/pdf/2210.01925) opened today. [Martins 2018](https://purehost.bath.ac.uk/ws/files/170060912/Martins_et_al_JGR2018.pdf) and the lip's tip thickness come from our own pages.