# The straight wave: the build (part 2)

*The wave builder (Claude, Fable 5.2), 2026-12-16. Branch `claude/straight-wave`, built on the owner's build 6d5a163c. The order is the
end of [REVIEW.md](REVIEW.md); the build sheet is in [DESIGN.md](DESIGN.md).*

## What is built

One dev switch, `?canyonLine=straight`, off by default, read on version B alone. It changes two lengths in the bed
(`CANYON_STRAIGHT_REACH` in `src/wave/Bathymetry.ts`): the start peak's −x arm runs 95 m from its tip and the far peak's +x arm 85 m
(its own value, `downPlusReach`), both on past the 400 m window's edges. No rule, no solver line, no shader.

- Between the two arms' old ends (x −167 to 166) the bed is value for value what it was. Outside it is never deeper: 100 m from the
  shore the two side lanes' 5.0 m is now 3.0 to 3.6 m of bar.
- The peel trackers and the foam front's groups take their spans from the bars, so they follow.
- Online rooms pin it off. Without the middle peak the same two lengths apply (not screened by the design, which ran with it).

## The lines

Registered before any line run was read, in the steep wave's checkpoint file
(`docs/research/canyon-pocket/checkpoint-2/README.md` on `claude/canyon-pocket`, 01:47 UTC). The design's own probe and readers
([build/](build/)), the processor's sea, 64 wave trains, his address, 120 s a run from 24 s, today's bed beside each on the same sea.

| Line | Result | |
| --- | --- | --- |
| **L1, straight** (Practice, the three seeds' waves pooled) | Start peak: off the line **4.0 → 1.7 m**, tilt **7.2 → 3.3°**, steepest 15 m **16.7 → 7.6°**; waves inside all three, 0 of 27 → 16 of 25. Far peak: 2.4 → 1.2 m, 6.0 → 3.9°, 15.8 → 8.5°; 3 of 20 → 11 of 20 | **Pass** on the start and far peaks |
| …the middle peak | 2.1 → 2.3 m, 9.0 → 8.7°, 18.4 → 16.7°, as today | Outside, as today and as the design said |
| …Medium, seed 1 | Start peak 6.0 → 4.0 m, 10.3 → 6.8°, 28.1 → 15.8°. Far peak 1.7 → 1.3 m, 4.7 → 3.4°, 12.2 → 7.6° | The start peak is still outside at Medium |
| **L2, it still peels:** starts within 15 m of the tip | Start peak 6 of 8 → 7 of 7, 6 of 10 → 6 of 10, 9 of 9 → 8 of 8. Far peak 5 of 6 → 5 of 6, 6 of 9 → 6 of 9, **3 of 6 → 1 of 6** | Pass; **miss on the far peak, seed 3** |
| …the white's pace on the outer arms | Start peak's −x arm: **4.4 → 9.6**, 4.6 → 6.2, 6.6 → 5.7 m/s. Far peak's +x arm: 5.0 → 5.0, 3.3 → 4.1, 4.4 → 4.7 m/s | **Miss on seed 1** (the one the review accepted ahead of the run). Seeds 2 and 3 inside 6 to 9 or slower |
| …waves white over 60 m within a second | Start peak 0 of 8 → 0 of 7, 2 of 10 → 0 of 10, 0 of 9 → 0 of 8. Far peak none | Pass |
| **L3, the same size** | Peak: +4 %, +1 %, +5 % (start); −1 %, −5 %, −1 % (far). 40 m along: −6 %, **−10 %**, −2 % (start); −1 %, −3 %, −2 % (far) | Pass; seed 2's start peak is at the line 40 m along |
| **L4, it still spills** | ξb 0.20 to 0.31 on both beds, the same within 0.02; the steepest face within 0.7° | Pass |
| **L5, one direction** | Two-sided crest readings inside 150 m: 81 of 241 → **0 of 253**, 100 of 482 → **17 of 483**, 2 of 371 → **0 of 373**; Medium 62 of 250 → 0 of 280 | As written ("none"): a miss on seed 2. Against today's: a sixth or less |
| **L6, off is today's** | Every hash of [off-probe.ts](off-probe.ts) equals the owner's build 6d5a163c at the Canyon on his address, at today's Canyon, at the pool and at the reef (600 steps each) | **Pass** |
| L7, the cost | Not timed: the coordinator's. Nothing is added to a step | |
| **The look** | Nothing ends in a cut at either map edge; the page's console has no error | **Pass** |

**Read plainly.**
- The side he rode is straight now: at 70 m from the beach its −x end is 7.0, 3.5 and 2.8 m ahead of its furthest-back point, where
  today it is 20.8, 14.9 and 14.0 m (Practice seeds 1 to 3).
- The peak is where it was and as high. The wave is 2 to 10 % lower 40 m along the start peak's arms.
- **The cost is the white's pace on the outer arm on one sea in three:** 9.6 m/s on seed 1, where today it is 4.4. That is the held
  break's work (below).
- The middle peak's medians moved on seed 1 (its height at the peak 1.65 → 1.29 m, its starts 6 of 8 → 5 of 7) because one wave with
  few breaking columns is counted on today's bed and not on the new one. Wave for wave it is the same: 1.33 → 1.29 m over the seven
  both runs count, no wave by more than 4 %.
- **Big, seed 1** (reported): start peak off the line 4.0 → 3.2 m, tilt 7.0 → 6.4°, steepest 15 m 20.1 → 14.9°; far peak 3.5 → 2.2 m,
  6.0 → 3.0°, 18.4 → 13.1°. The start peak's −x arm 4.6 → 5.6 m/s. Two-sided 97 of 378 → 39 of 404. At the far peak 2 waves of 6
  turned white over 60 m within a second (none of 7 today).

## Every sea against the lines

| Screen | Sea | Peak | L1: off the line, m | L1: tilt, ° | L1: worst 15 m, ° | Waves inside L1 | L2: starts within 15 m of the tip | L2: white along the wave, m/s (−x / +x) | L2: over 60 m in 1 s | L3: height at the peak / 40 m along, m | Breaks at, m out (depth) | L4: ξb | L4: face, typical / steepest, ° | L5: two-sided, crest readings inside 150 m |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Today | Practice, seed 1 | start | 3.3 | 11.7 | 15.8 | 0 of 8 | 6 of 8 | 5.7 (4.4 / 9.0) | 0 of 8 | 1.84 / 1.96 | 110 (2.27) | 0.23 | 19.7 / 23.0 | 81 of 241 |
| Today | Practice, seed 1 | middle | 1.7 | 8.7 | 13.1 | 0 of 5 | 6 of 8 | 3.0 (3.0 / 2.9) | 0 of 8 | 1.65 / 1.45 | 90 (2.15) | 0.29 | 19.6 / 21.6 | 81 of 241 |
| Today | Practice, seed 1 | far | 2.0 | 6.5 | 14.9 | 0 of 6 | 5 of 6 | 6.4 (7.3 / 5.0) | 0 of 6 | 1.70 / 1.47 | 90 (2.08) | 0.27 | 19.4 / 22.1 | 81 of 241 |
| Straight line | Practice, seed 1 | start | 1.7 | 3.5 | 7.6 | 4 of 7 | 7 of 7 | 9.6 (9.6 / 9.3) | 0 of 7 | 1.92 / 1.84 | 112 (2.23) | 0.22 | 19.5 / 22.4 | 0 of 253 |
| Straight line | Practice, seed 1 | middle | 1.6 | 8.4 | 13.1 | 0 of 5 | 5 of 7 | 3.2 (3.2 / 3.0) | 0 of 7 | 1.29 / 1.46 | 84 (2.03) | 0.31 | 19.5 / 21.4 | 0 of 253 |
| Straight line | Practice, seed 1 | far | 0.9 | 2.1 | 6.7 | 4 of 6 | 5 of 6 | 6.5 (7.5 / 5.0) | 0 of 6 | 1.68 / 1.46 | 88 (2.03) | 0.27 | 19.6 / 22.0 | 0 of 253 |
| Today | Practice, seed 2 | start | 5.4 | 5.7 | 23.4 | 0 of 10 | 6 of 10 | 7.5 (4.6 / 17.5) | 2 of 10 | 1.89 / 2.02 | 110 (2.32) | 0.22 | 19.5 / 23.4 | 100 of 482 |
| Today | Practice, seed 2 | middle | 2.3 | 9.0 | 18.4 | 0 of 7 | 7 of 7 | 3.1 (1.6 / 4.1) | 0 of 7 | 2.08 / 1.61 | 96 (2.33) | 0.28 | 20.7 / 23.2 | 100 of 482 |
| Today | Practice, seed 2 | far | 3.5 | 4.8 | 18.4 | 1 of 9 | 6 of 9 | 4.3 (5.8 / 3.3) | 0 of 9 | 1.75 / 1.52 | 86 (2.19) | 0.28 | 20.4 / 23.1 | 100 of 482 |
| Straight line | Practice, seed 2 | start | 2.1 | 3.7 | 9.5 | 4 of 10 | 6 of 10 | 10.0 (6.2 / 16.7) | 0 of 10 | 1.91 / 1.82 | 110 (2.30) | 0.22 | 19.4 / 23.4 | 17 of 483 |
| Straight line | Practice, seed 2 | middle | 2.3 | 8.7 | 18.4 | 0 of 7 | 7 of 7 | 4.2 (2.4 / 4.3) | 0 of 7 | 2.12 / 1.60 | 96 (2.29) | 0.27 | 20.9 / 23.0 | 17 of 483 |
| Straight line | Practice, seed 2 | far | 1.6 | 4.4 | 11.3 | 3 of 9 | 6 of 9 | 4.5 (5.6 / 4.1) | 0 of 9 | 1.66 / 1.48 | 84 (2.13) | 0.28 | 20.1 / 22.9 | 17 of 483 |
| Today | Practice, seed 3 | start | 4.0 | 4.8 | 14.9 | 0 of 9 | 9 of 9 | 7.7 (6.6 / 15.0) | 0 of 9 | 2.35 / 2.31 | 132 (2.65) | 0.20 | 21.1 / 24.3 | 2 of 371 |
| Today | Practice, seed 3 | middle | 1.6 | 9.3 | 16.7 | 0 of 5 | 5 of 5 | 2.3 (2.0 / 2.5) | 0 of 5 | 2.28 / 1.67 | 92 (2.23) | 0.27 | 20.1 / 22.5 | 2 of 371 |
| Today | Practice, seed 3 | far | 1.8 | 3.9 | 9.5 | 2 of 5 | 3 of 6 | 5.2 (10.5 / 4.4) | 0 of 6 | 1.67 / 1.67 | 88 (2.03) | 0.27 | 20.4 / 22.2 | 2 of 371 |
| Straight line | Practice, seed 3 | start | 1.8 | 1.9 | 7.6 | 7 of 8 | 8 of 8 | 8.6 (5.7 / 14.1) | 0 of 8 | 2.47 / 2.25 | 136 (2.75) | 0.20 | 20.4 / 24.4 | 0 of 373 |
| Straight line | Practice, seed 3 | middle | 1.6 | 9.1 | 16.7 | 0 of 5 | 5 of 5 | 2.2 (2.3 / 1.8) | 0 of 5 | 2.29 / 1.64 | 92 (2.26) | 0.27 | 20.2 / 22.6 | 0 of 373 |
| Straight line | Practice, seed 3 | far | 0.9 | 4.8 | 7.6 | 2 of 5 | 1 of 6 | 4.8 (6.6 / 4.7) | 0 of 6 | 1.65 / 1.64 | 86 (2.17) | 0.28 | 20.1 / 22.0 | 0 of 373 |
| Today | Medium, seed 1 | start | 6.0 | 10.3 | 28.1 | 0 of 7 | 3 of 8 | 8.6 (6.7 / 8.7) | 1 of 8 | 1.34 / 1.64 | 89 (2.15) | 0.23 | 19.9 / 22.2 | 62 of 250 |
| Today | Medium, seed 1 | middle | 2.7 | 7.8 | 19.3 | 0 of 6 | 6 of 6 | 2.1 (0.9 / 3.2) | 0 of 6 | 2.08 / 1.66 | 101 (2.42) | 0.24 | 21.1 / 23.5 | 62 of 250 |
| Today | Medium, seed 1 | far | 1.7 | 4.7 | 12.2 | 1 of 6 | 2 of 7 | 4.2 (4.5 / 3.8) | 0 of 7 | 1.65 / 1.75 | 92 (2.38) | 0.24 | 20.2 / 22.7 | 62 of 250 |
| Straight line | Medium, seed 1 | start | 4.0 | 6.8 | 15.8 | 1 of 6 | 4 of 7 | 8.6 (7.7 / 18.9) | 0 of 7 | 1.25 / 1.48 | 88 (1.88) | 0.24 | 19.4 / 22.6 | 0 of 280 |
| Straight line | Medium, seed 1 | middle | 2.7 | 9.3 | 20.1 | 0 of 7 | 6 of 6 | 2.6 (0.9 / 3.2) | 0 of 6 | 2.07 / 1.66 | 100 (2.42) | 0.24 | 21.2 / 23.5 | 0 of 280 |
| Straight line | Medium, seed 1 | far | 1.3 | 3.4 | 7.6 | 3 of 5 | 2 of 5 | 4.4 (5.1 / 4.4) | 0 of 5 | 1.83 / 1.71 | 94 (2.50) | 0.24 | 19.4 / 22.5 | 0 of 280 |
| Today | Big, seed 1 | start | 4.0 | 7.0 | 20.1 | 1 of 7 | 3 of 7 | 12.2 (4.6 / 16.9) | 2 of 7 | 1.91 / 2.20 | 120 (2.78) | 0.24 | 20.5 / 25.6 | 97 of 378 |
| Today | Big, seed 1 | middle | 3.1 | 7.8 | 23.4 | 0 of 7 | 3 of 8 | 8.7 (10.0 / 7.5) | 0 of 8 | 2.57 / 2.58 | 126 (3.06) | 0.24 | 21.7 / 25.8 | 97 of 378 |
| Today | Big, seed 1 | far | 3.5 | 6.0 | 18.4 | 0 of 7 | 5 of 7 | 10.0 (12.3 / 9.6) | 0 of 7 | 2.67 / 2.62 | 128 (2.94) | 0.24 | 21.2 / 26.3 | 97 of 378 |
| Straight line | Big, seed 1 | start | 3.2 | 6.4 | 14.9 | 1 of 6 | 3 of 7 | 17.5 (5.6 / 25.0) | 2 of 7 | 2.13 / 2.38 | 118 (2.74) | 0.24 | 20.6 / 25.6 | 39 of 404 |
| Straight line | Big, seed 1 | middle | 3.5 | 6.5 | 21.8 | 0 of 7 | 3 of 8 | 7.2 (9.6 / 4.8) | 0 of 8 | 2.52 / 2.57 | 126 (3.02) | 0.24 | 21.3 / 25.3 | 39 of 404 |
| Straight line | Big, seed 1 | far | 2.2 | 3.0 | 13.1 | 2 of 6 | 4 of 6 | 12.5 (12.5 / 11.6) | 2 of 6 | 2.62 / 2.64 | 128 (3.17) | 0.24 | 21.2 / 25.7 | 39 of 404 |

**The side he rode, and the far peak's outer arm:**

| Bed | Sea | Start peak: its −x end ahead at 90 / 70 / 50 m out, m | Its −x arm’s end ahead of the tip at 95 / 75 m out, m | Line tilt, ° | Starts at the tip | White along the −x arm / the +x arm, m/s | Over 60 m in 1 s | Height at the peak, m | Far peak: its +x end ahead at 90 / 70 / 50 m, m | Line tilt, ° | Starts at the tip | White −x / +x, m/s | Height at the peak, m |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Today | Practice, seed 1 | 15.5 / 20.8 / 25.4 | 9.5 / 11.5 | 11.7 | 6 of 8 | 4.4 / 9.0 | 0 of 8 | 1.84 | 6.2 / 10.5 / 14.0 | 6.5 | 5 of 6 | 7.3 / 5.0 | 1.70 |
| Straight line | Practice, seed 1 | 7.5 / 7.0 / 7.0 | 5.0 / 4.0 | 3.5 | 7 of 7 | 9.6 / 9.3 | 0 of 7 | 1.92 | 4.0 / 4.0 / 4.5 | 2.1 | 5 of 6 | 7.5 / 5.0 | 1.68 |
| Today | Practice, seed 2 | 10.0 / 14.9 / 16.5 | 5.8 / 8.5 | 5.7 | 6 of 10 | 4.6 / 17.5 | 2 of 10 | 1.89 | 6.0 / 8.5 / 14.2 | 4.8 | 6 of 9 | 5.8 / 3.3 | 1.75 |
| Straight line | Practice, seed 2 | 4.4 / 3.5 / 3.4 | 1.5 / 1.0 | 3.7 | 6 of 10 | 6.2 / 16.7 | 0 of 10 | 1.91 | 4.0 / 4.0 / 4.2 | 4.4 | 6 of 9 | 5.6 / 4.1 | 1.66 |
| Today | Practice, seed 3 | 10.0 / 14.0 / 18.2 | 4.2 / 7.5 | 4.8 | 9 of 9 | 6.6 / 15.0 | 0 of 9 | 2.35 | 0.2 / 2.2 / 4.5 | 3.9 | 3 of 6 | 10.5 / 4.4 | 1.67 |
| Straight line | Practice, seed 3 | 2.8 / 2.8 / 4.6 | 0.5 / 1.0 | 1.9 | 8 of 8 | 5.7 / 14.1 | 0 of 8 | 2.47 | 0.0 / 0.0 / 0.0 | 4.8 | 1 of 6 | 6.6 / 4.7 | 1.65 |
| Today | Medium, seed 1 | 16.0 / 29.2 / 29.5 | 15.5 / 25.0 | 10.3 | 3 of 8 | 6.7 / 8.7 | 1 of 8 | 1.34 | 2.8 / 4.5 / 9.5 | 4.7 | 2 of 7 | 4.5 / 3.8 | 1.65 |
| Straight line | Medium, seed 1 | 6.0 / 11.5 / 9.0 | 9.5 / 9.8 | 6.8 | 4 of 7 | 7.7 / 18.9 | 0 of 7 | 1.25 | 1.5 / 1.6 / 2.5 | 3.4 | 2 of 5 | 5.1 / 4.4 | 1.83 |
| Today | Big, seed 1 | 9.2 / 13.0 / 15.2 | 1.0 / 5.2 | 7.0 | 3 of 7 | 4.6 / 16.9 | 2 of 7 | 1.91 | 3.6 / 7.5 / 14.2 | 6.0 | 5 of 7 | 12.3 / 9.6 | 2.67 |
| Straight line | Big, seed 1 | 3.0 / 5.4 / 2.0 | -1.5 / -1.0 | 6.4 | 3 of 7 | 5.6 / 25.0 | 2 of 7 | 2.13 | 0.5 / 2.8 / 4.2 | 3.0 | 4 of 6 | 12.5 / 11.6 | 2.62 |

## The two open edges

`scripts/crest-angle-report.ts` cannot run this layout: it builds version C or the layout before canyon-b, with none of version B's
switches. So the edges are read from the same runs' crest lines as that report reads them ([build/edges.py](build/edges.py)): the crest's
angle 12 m inside each open edge, and the chevron it draws there (past the edge the water is the tank's mirror image, so a lean of a°
is drawn as 2a°). With the crest 100 to 50 m from the beach, median chevron, −x edge and +x edge:

| | Practice 1 | Practice 2 | Practice 3 | Medium 1 | Big 1 |
| --- | --- | --- | --- | --- | --- |
| Today | 19° and 19° | 18° and 18° | 19° and 15° | 22° and 15° | 19° and 7° |
| Straight line | 8° and 7° | 7° and 7° | 5° and 5° | 8° and 5° | 7° and 3° |

The 90th percentile is 8 to 11° on the new bed (19 to 30° today), but for Practice seed 3's +x edge, 19° on both.

## The look

Filmed in a real browser with his whole address, today's bed and the new one on the same sea (seed 1, 24.1 to 40.6 s), from the merged
branch `claude/canyon-pocket` (the film tool lives there), steep part off. The page's console was read for both: no error, only the two
old texture-unit warnings ([console-today.log](build/film/console-today.log), [console-straight.log](build/film/console-straight.log)).

- **From above and behind the waves** ([stills](build/film/from-above-today-and-straight.jpg)): the two dark lanes at the map's sides
  are gone, the pale sand runs to the edges, and the waves' lines run straight where they arced toward the beach.
- **Travelling with the wave at a rider's height, and the game's own camera** ([stills](build/film/along-the-wave-and-the-games-camera.jpg)).
  The game's camera looks out to sea and shows little of the line.
- **The map's edges** ([from above](build/film/map-edges-from-above.jpg), [−x](build/film/map-edge-minus-x.jpg),
  [+x](build/film/map-edge-plus-x.jpg)): the crest and its foam run through each edge into their mirror image. Nothing ends in a cut.
  Two small white fans on a crest far out show on both beds.
- **The films** are in the scratch folder, not on the branch (`pocket3/asmb-out/straight-wave-from-above.mp4` and
  `straight-wave-rider-height.mp4`, today above, the new bed below). Their recipes are here: the cameras
  ([look-ride.json](build/film/look-ride.json)) and the two cuts.

## With the steep part on

Measured on the merged branch, written up in the steep wave's checkpoint file. In short: **with the straight line the steep part mostly
does not form.** The sea breaks 12 to 38 m ahead of the held foam in several pieces, and the face beside the leading foam reads 22° where
it reads 40° on today's bed. The held break comes next, on this bed.

## Tests and checks

- `tsc -b`: clean.
- `src/wave/Bathymetry.test.ts`, "runs version B's two outer arms on to the map's edges only with `canyonLine`": the two lengths, the
  bars, the bed value for value between the arms' old ends, every other layout untouched, and this layout as the stated exception to
  "every bar ends clear of its edge's levelling".
- `src/game/PhysicalMode.test.ts`, "carries version B's straight line from `?canyonLine=straight`": the switch and its pin in rooms.
- Both files whole, and `src/scene/water/rockBed.test.ts`: 197 tests, all passing.

## Not checked

- The frame rate and the step's cost (L7).
- Seeds 4 and 5, and Medium and Big on more than one seed.
- The sea on the graphics card: the bed is the same on both, but only the processor's sea was measured and filmed.
- No ride. The white's pace is read from the sea, not from a board.
- The beach's wash on the two outer arms' new stretches was not looked at closely.
