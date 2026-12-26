# Two small cuts in the riding view: what they are, and the pictures

M1, 26 December 2026. Order: `orders/two-small-cuts.md` on `claude/m1-30fps`. Branch `claude/two-small-cuts`.

## What

1. **Which of the wall's water stands here** (`steepOwnOf`, `src/scene/water/steepGlsl.ts`): three steps with the shape's own slope in place of ten halvings. On 123 lanes from a ride's walls the worst miss is 0.11 mm in place and 0.026 mm in height; the halvings missed by up to 7.9 and 0.056 mm. On the card one question for 524,288 corners costs 0.33 ms in place of 0.90 (sea second 177) and 0.28 in place of 0.78 (182), timed by the coordinator.
2. **The surfer under the water from the simple body** (`SkinnedSurfer.drawFar`, `SurferView.drawFar`, `SeeThroughLayer.render`): in the layer the water reads, and only there, the surfer is drawn as a far one: the low-poly body and the hair's cut, without single hairs, the clothes' own mesh and the teeth.

## The pictures

Each moment held still in one page, and drawn with today's text and body, with one cut, with the other, and with today's again, so that nothing but the cut differs. 1440 x 810 = 1,166,400 points, Medium, 2 samples a point. Drawing today's again gave the same picture, or one a single step of brightness off. In the line-up three cameras: the game's, one 2.6 m to the side, one above. "Differ" means by more than 2 of 255 on a channel. No program failed, the console said nothing.

**The quicker search.** 0 points differ in paddling, duck dives and falls in the line-up (fourteen moments, five surfers, three cameras). On the steep wall, turns at 177, 182, 190 and 200 s:

| camera | points that differ | most |
|---|---|---|
| the game's | 0 to 73 | 49 |
| before the wall, low | 0 to 253 | 51 |
| at the crest | 4 to 330 | 79 |
| along the wall | 3 to 222 | 101 |
| from the side / above | 0 to 276 | 91 |

They are single points strewn along the outlines of foam pieces; the largest, seen four times enlarged, is three points at the end of one flake. The board on the wall, its groove and the pieces at the crest stand where they stood, and nothing comes through the wall's front that did not before. Three of the four turns had ended in a fall by the moment held; at 200 s she stands.

**The simple surfer.** From the game's camera (6 to 20 m) 113 to 1,443 points differ; from the side camera 1,981 to 22,942.

| | game's camera | side | above |
|---|---|---|---|
| surfer 1, vest: paddling | 855 | 9,969 | 17,737 |
| surfer 1, vest: duck dive after 1.3 s | 1,566 | 14,453 | 22,490 |
| surfer 1, vest: fall after 0.3 s | 1,057 | 22,942 | |
| surfer 2, zip jacket: paddling / dive / fall | 454 / 411 / 1,443 | 12,399 / 9,920 / 19,918 | 18,763 / 10,253 / 25,480 |
| surfer 3, spring suit: dive / fall | 527 / 113 | 7,660 / 7,703 | 9,165 / 7,635 |
| surfer 4, full suit: dive / fall | 421 / 737 | 5,656 / 11,327 | 7,748 / 12,939 |
| surfer 5, vest: fall | 832 | 19,966 | 23,202 |

Every limb, the hands, the feet, the hair and the board are there. Most of the points are the outline, one or two points wide. What one can see from 2.6 m, and hardly from the game's camera:

- **The shorts' hem** (surfer 1) sits a few centimetres higher and closer to the leg, and the cloth is smooth: the clothes' own mesh has a flared hem, the body has not.
- **Surfer 2's zip jacket changes from coral to navy, and navy is right.** Above the water it is navy. Under it, it has been coral until now: the clothes' mesh carries two of the four numbers that say where a garment lies, the layer's program reads the missing third as 0, and 0 is the middle of the edge between the suit's colour and the accent's. Half of the accent lay over the whole jacket. On a surfer who paddles, the colour used to change at the waterline. The simple body carries all four.
- In a dive after 1.8 s, a pale rim round the waist is gone.

Left as it was: under the water a vest is plain coral, above it is printed; both before and after.

## The dark dashes in the classic water

**On the crest: cured.** The water's shading normal can lean a little past the eye along a crest, on water that is in view. The classic water does not work out a colour for such a normal and fell back to the deep water's navy. Now the normal is leaned back just to the eye (`withFacingNormal`, `src/scene/waterOptics.ts`, in the classic tank and the classic far sea). Every other point keeps its colour.

- **Looked at:** seconds 177 and 186, standing surfer's arm, at 100, 75 and 50 % of the width, with 2 and with 4 samples, the built game with and without the cure. 435 to 1,124 points differ in a picture (at 100 % about 0.1 %), all of them brighter, 88 to 100 % of them one point high. The dashes along the crest are gone in all twelve pairs, but for a few faint single points at the far left at 75 and 100 %.
- **It was not** the under sides of the triangles (1 to 3 points), and `centroid` on the varyings only thins the dashes and changes 2,400 to 17,800 points.
- **Test:** `waterOptics.test.ts`, a column of points through a crest whose normals lean too far. Before: a point more than 20 steps darker than its neighbours. Now under 3.

**At the horizon: fewer, not gone.** Short lines one point high are left in the far sea. Held against the same view drawn three times as fine, they are truly too dark. They are not (or not only):

- normals past the eye: the cure takes 2 to 13 % of them away;
- one varying read outside its triangle: `centroid` on the normal takes the darkest navy ones away at second 186 (178 steps too dark becomes 79) but not at 177, and most of the paler ones stay in both; on the depth, the foam or the view position it does nothing;
- the number of samples: they are there at 4 as well.

Not looked into: the far sea's own rows of triangles, which are many metres long out there and less than a point high.
