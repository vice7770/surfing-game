# The front edge of the white: the law

*Water-physics advisor (Opus 5.6, xhigh), 24 December 2026. Sure: A measured, B worked out, C inferred.*

**Law.** With `u = 1 − s/L` (0 at the toe, 1 at the crest): **`depth = F/L × (2.14 √u − 0.86 u)`** in place of `1.75 F/L × u^0.75`. Same foam, same length `3.3 √F`.
1. **The builder is right, and the law is at fault, not the engine.** As the engine fills it, 0.75 gives 14 cm a metre back and 3 in the last quarter metre; the new law gives 19 and 7.
2. **The height is pulled the right way.** Foam moves from the crest to the toe, so the foam at the crest gets a quarter thinner. It only grows taller if the end is cut off and its foam pushed back.
3. **The clip's torn band is not the toe.** It is the side end of the wall, beside the unbroken wave, seen from in front. The clip can't show depth front to back.
4. **Our toe wanders two to three times too far.** Measured: 0.14 × the depth ahead (0.2 to 0.3 m). Ours: 0.21 of the length (0.4 to 0.7 m, worked out from the code). Averaged along the crest, that alone makes a thin ramp.
5. **A pile a quarter taller than it is deep is another fault.** No law of the front's shape cures it.

## 1. The profile

| Source (all opened) | What it says | Sure |
| --- | --- | --- |
| Laser over real surf: [Martins 2018](https://purehost.bath.ac.uk/ws/files/170060912/Martins_et_al_JGR2018.pdf), its [data](https://researchdata.bath.ac.uk/id/eprint/461) (figure 3), my own fit | 345 profiles of about three broken waves, 0.25 to 0.8 m: the surface rises from the toe as `u^0.50` (middle half 0.35 to 0.65). Steepest about 41°, 0.4 m behind the toe; toe to crest only 16° | A, few waves |
| Hydraulic jumps: [Wang 2017](https://staff.civil.uq.edu.au/h.chanson/reprints/Wang_Leng_Chanson_eacm_2017.pdf) | the same shape, `u^0.537`, within 0.07 of the laser | A |
| Balance of the foam's push, its weight and the water's drag, at our slope of 0.15 | the law above, to 0.01; no new number | B |

**Not known:** the foam's underside (Martins: no clear border can be seen). So the root at the toe is B, the thinner crest C.

Thickness, cm; today's law in brackets. The engine fills 0.7 of both. "Laser": the surface less a straight face, scaled up from the small waves (B).

| Behind the toe | 10 cm | 25 | 50 | 100 | Crest |
| --- | --- | --- | --- | --- | --- |
| 7.6 kW, 3.2 m long | 10 (4) | 16 (8) | 21 (13) | 27 (21) | 38 (51) |
| Wave 1.5 m, at the limit 0.35 H² | 12 (4) | 19 (8) | 25 (14) | 33 (23) | 52 (70) |
| … 2 m; laser | 14 (4); 19 | 22 (9); 28 | 30 (15); 36 | 40 (25); 43 | 69 (94) |
| … 2.5 m | 16 (5) | 25 (9) | 34 (16) | 45 (26) | 86 (117) |

**Length:** keep it. Duncan's law gives 3.0 √F, Martins' about 4 at our density (B).

**In the code:** `foamLens` becomes `(√u − 0.4 u) / 0.6` and `LENS` 0.87 (was 0.66); the same in `foamFill.ts`, `foamUnder.ts` (`lens`) and `foamAccount.test.ts`. One trap: the wish is smeared over the 25 cm cells, so births may fall up to 0.4 m ahead of the toe, 2 cm deep. Allow a birth only where the unsmeared lens is over 0.

## 2. The height

Foam at the crest goes from 41 to 31 cm (at 1.29 m³ a metre). **Count on 4 to 12 cm off the top:** the earlier try, less foam at the crest, took off only 2 to 4. If it is still too high, **the crest gives way**, never the toe or the amount: 0.4 may go up to 0.6 (C). After that comes the sunk pile, which needs the owner's word.
Check the ruler too: the clip's 10 to 25 cm is over the *unbroken crest beside* the white, ours over the water *under* it, which may already have dropped (C).

## 3. The raggedness

- **The toe's line** strays by 0.145 × the depth ahead in the laboratory and 0.13 in a river bore; main spacing 1 to 1.2 × that depth, and 5 to 10 × ([Leng 2015](https://staff.civil.uq.edu.au/h.chanson/reprints/Leng_Chanson_mrc_2015.pdf), opened; A). Set it in metres from row 6 of the door, not as a share of L.
- **Life:** 0.10 to 0.15 s in the laboratory ([Wüthrich 2021](https://www.cambridge.org/core/product/84559CFD248197C7B88FBF5F6B1FBFD3/core-reader), opened; A), 0.25 to 0.65 s scaled up (B). Keep 0.35 to 0.5.
- **The torn band,** counted in the still (1.46 m of the *side* edge, sizes ± 25 %; A there, C for the toe). White cover in steps of 5 cm ahead of the solid edge: **54, 27, 13, 4, 2 %**. About three quarters of that white is tongues still attached, a quarter drops up to 3 cm; loose clumps over 3 cm, 0 to 3 %. Tongues reach 4 cm (middle), 14 (nine in ten), 27 (most).
- **So:** a solid blunt end, then a fringe with as much white as a strip 5 cm wide. Pieces drawn 8 cm wide are too large for it: only the finest, and drops (C).

## 4. What would prove me wrong

Measure from **each place's own toe** and take the middle along the crest, never the mean over a wandering toe.
1. **Water and foam together** over the still water ahead, as a share of the front's height. The laser: 0.33, 0.47, 0.59, 0.73 at 0.1, 0.2, 0.3, 0.5 of the length. If *today's* engine already lies there, the sea's own face is blunt enough, my law adds a second bulge, and it is wrong.
2. **Foam at 25 cm over foam at 1 m.** Today 0.35; the law 0.57 on a 3.2 m front. If it stays under 0.45, the motion flattens the end, and the law isn't what decides.

## 5. Taller than deep

Another fault (B). Part may be the ruler: `crownCut` holds the *highest* piece of a 25 cm cell against the *mean* depth. Test: twice the height below which half the foam lies, over the depth. Near 1, only the top is loose, as in real rollers. Near 1.25, the whole pile is held up: look at the births' upward speed and the eddies. And if the crest's foam falls by a quarter and the top doesn't, the height is thrown up, not laid.

*The fit: each profile by least squares as `height × ((s − s0) / (L − s0))^e` with the toe `s0` free between 0 and 0.5 m, on the data of figure 3 (CC BY 4.0). Nothing was run in the game.*

## The coordinator's check (24 December, 03:24 UTC)

The law fills the same foam as today's (its mean is 1.00 F/L), the table is right for the 3.2 m front, and `LENS` 0.87 follows with the part behind the crest counted in (0.778 + 0.09; today 0.571 + 0.09 = 0.66). Not repeated: the fit of the laser profiles and the count of the torn band.
