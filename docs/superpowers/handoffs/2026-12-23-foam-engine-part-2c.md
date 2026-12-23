# Foam engine, part 2c: from snow to breaking water

*Claude, the orchestration (Opus 5.6), 2026-12-23. Follows part 2b (`433cf13e5`). Builder: Opus 5.6 at high. The advice in section 3 is the water-physics advisor's of this morning; the values are starting points, not measurements.*

## 1. The question

**From 5 to 15 m away, does a landing read as breaking water instead of snow or plaster?**

## 2. Where part 2b stands

- **Right, and to be kept:** the size, the place, the pace, the fold over the leading edge with the hollow under it, the two seams, the torn back, the hand-over near the sand. From 30 m and more it already reads as white water.
- **Wrong, from 5 to 15 m:** one closed skin, shaded by its own smooth normals, that ends in a hard line. Measured on stills at the same scale as four photographs:

| at 8 m, 1280 × 720 | the head | real white water |
| --- | --- | --- |
| how wide the outline fades from white to what is behind | about 5 cm | 15 to 27 cm |
| contrast of 56 cm forms against 4 cm grain | about 3 to 1 | about 1 to 1, at every size from 1 to 64 cm |
| share of pixels at least 1.25 times their surroundings | 0.1 to 1.1 % | 2 to 10 % |
| share darker than the lit white | 10 % | 22 to 44 %, in runs of 2 to 4 cm |
| colour of the lit foam, over its brightness | 0.84, 1.04, 1.04 (green) | near neutral |

The order for 2b asked for a skin without dark lines between the lumps. That is still right for lines, but it took the grain away as well. The mistake was in the order.

## 3. What to change, in this order

1. **A coat of torn bits over the whole skin,** not more spray above it. Launch each from a random point of the baked skin (`fhPlace`) in place of the guessed `fhTop`. Start sparse, at 100 a square metre of skin within 12 m, and go up to 300 only if the picture asks for it. 1 to 2.6 cm wide, the small ones commonest, never under a pixel: lower the opacity instead. How high they stand falls by e every 6 to 8 cm, most stay under 30 cm, in clumps 10 to 40 cm wide. Opacity 0.9, **lit exactly like the skin they left** (brighter bits make a halo), stretched along their path. From 12 to 25 m a third as many, 1.7 times larger; beyond that low torn tufts at 0.3 to 0.5 opacity.
2. **Less form in the light, broken grain in its place.** Keep the mesh. The slope that the 46 and 21 cm lumps give the normal goes down to a third; `low` 0.25 → 0.08, `soften` 0.35 → 0.8. Grain from one mipmapped noise texture (64³, 0.6 MB, one more unit) in place of the `fhDomes` loops: about 4 % rms at each doubling from 1.5 to 16 cm, light and dark. Dark specks over 20 to 25 % of the front, 1.5 to 4 cm wide, 0.55 to 0.7 of the lit white, in the water's hue, never joined into lines. Glints on 2 to 3 % of the pixels. `white` 0.6 → 0.15. The folds keep their blue shade, but with grain in it and no smooth patch over 15 cm.

**Stop here.** Push, send me the stills of section 4 and one line. I look before you go on: the numbers can pass a bad picture.

3. **The foot and the undersides.** No photograph shows a carpet of thin foam ahead of the toe: `spread` down to about [0.05, 0.25, 0.1], and in its place bits thrown forward 0.3 to 1 m. Keep the hollow, but put twice the bits there, falling, and tear its lower edge by 3 to 8 cm. The head's own tear edge still lacks the `fwidth` cure for the stairs.
4. **Grain that lives and dies.** Now it slides along as one frozen pattern (`creep`). Cross-fade two samples that move at 0.3 and 0.9 of the run. A speck lasts about 0.4 s, a thread 0.55 s, drawn out 4 or 5 to 1 along the fall.
5. **Water through thin places.** Patches 20 to 60 cm wide with soft borders of 10 to 20 cm over 10 to 15 % of the front, turquoise at 0.6 to 0.7 of the brightness, mostly in the upper half and at the open end. The baked thickness (`fhAt.w`) is there and unused.

**Not to do:** more full skins or volumes (2 cm of foam is already opaque); alpha-to-coverage for softness (3 to 5 steps only); dark lines between lumps; round bubbles one can see; bigger mist; noise that changes every frame; more bloom; tearing the outline without bits, which looks like cut paper.

## 4. How to tell

**A still at 8 m, 1280 × 720,** from the same moments and cameras as `part-2b-landing-close.jpg`, one at 5 m and one at 15 m beside it:

- the largest contrast at most 1.8 times the smallest, over 1 to 64 cm;
- the outline fades over at least 15 cm, is 3 to 7 times as long as its smoothed self, and has 15 to 35 loose bits a metre;
- 20 to 40 % of the front is darker than 0.7 of the lit white;
- and then the eye: the still beside the photographs at the same scale (kept outside the repo).

**One second of film,** full and quarter speed: no speck outlives about half a second, the bits rise and fall and none slides along with the skin, the brightness holds steady, and the fold can still be followed over the head.

**As before:** with `foamEngine` off nothing is added; the rider's physics are the same to the bit; at most 16 texture units in any program; no picture with a seam, a repeat, a floating front or white on dry sand; `tsc` and the touched suites by path. **No frame times yet:** I arrange a quiet hour for them after this part. Say how many bits and how many texture reads each view costs.

## 5. For the record

- This order goes into the repo as `docs/superpowers/handoffs/2026-12-23-foam-engine-part-2c.md`.
- The advice goes into `docs/research/water-physics/consult-log.md` in that file's own form, with its sources and with what came of it once the part is done. Photographs of others stay out of the repo; links are fine.
