# The board digs into the water, and the splash follows the speed

Design by the water-physics advisor, 23 December 2026. No game code was changed. Nothing here was run in the game: the numbers marked C come from
small calculations with the game's own hull code on flat water.

How far each number can be trusted:
**M** measured in the game or read from the owner's clips. **S** from a paper or thesis I opened. **C** calculated. **G** a guess, to be settled by a picture.

## What is in the game (24 December 2026, 23:42 UTC)

Steps 1 to 4 (the groove, the finer spray, the white line) are in the owner's build since 20:47 UTC on 24 December, commit 4811a4f2b, behind
`?boardGroove=on` and `?boardDrops=on`. One row turns them on and off together: "Water round the board", Settings > Graphics, on by default, on the
Rich water look (Medium graphics and up). The groove is drawn on the Canyon only. Online rooms run without both. The splash (steps 5 and 6) is built behind its own switch, off by default: section 4, "As built".

Four rules came after the first design. The code is the source where a number below differs from a section further down.

| Rule | Where | What it does |
| --- | --- | --- |
| A board without its surfer digs nothing | `boardGroove.ts`, `BoardFanMesh.ts`, `SpraySheetMesh.ts` | From the fall on the cut runs out within 0.2 s and closes in its usual time; no rail sheet, no white line. The same while the nose or a rail stands more than 65 to 75 degrees to the water |
| The groove closes flat | `GROOVE.hump` in `boardGroove.ts`, the same law in `boardGrooveGlsl.ts` | The middle comes up before the sides. It stands at most 6 cm over the two hollows beside it (it stood 18 cm over them with a cut of 23 cm), 1.5 cm where the cut is deep and hardly turns, and never more than 3 cm over the water |
| Two pieces that turn over each other are not joined | `grooveFolds` | A board knocked round in a fall leaves no crumpled sheet. Two recorded falls hold it (`boardGroove.fixture.json`) |
| The water keeps its colour | `boardGrooveGlsl.ts` | Its colour is worked out for the depth beside the groove, not for what is left under the cut. In a metre of water the sand showed through as a brown stain |

**Mist beside a lying surfer** (`FAN.mistPast` in `boardFan.ts`, commit dd2ba26c2, in the owner's build since 25 December, 00:23 UTC, e1f6fa2df): the hull
throws much water while the surfer lies on it, but slowly, and every sheet made the same share of mist, so a round white cloud stood on each side. The share
now grows with the speed of the water past the hull: none up to 2.5 m/s, all of it from 4.5. A hard turn's mist, the drops and the Wave Pool are unchanged.

**Left:** a soft rise about 3 m behind a slow board at the beach, seen from close by; a small grey tuft at each rail near the nose; a smooth patch without
the sea's foam inside the old groove, from 3 m at the beach; two white jets at a lying surfer's sides, which are the hull's own sheets and are there with the
row off too.

## The answer in short

1. **The board leaves an open groove for about 0.3 s at every speed** (a shallow, wide cut takes up to 0.5 s to half fill). What speed changes is how long it is on the water: 1.3 m at 5 m/s, 2.5 m at 8, 4.5 m at 12.
   The faster the board goes straight, the shallower the groove.
2. **Speed alone does not make a big splash. The tilted edge does.** Flat at 9 m/s the board throws about 4 kg of water a second. Tilted 30° at 8 m/s it is 75, and 45° gives 130 to 140.
   With the edge in, speed makes the splash higher, longer and torn into finer drops.
3. **Today's splash looks like a brush because all its water leaves at nearly one speed.** Even its lowest tenth climbs 0.4 m in a hard turn, so the bottom of the fan lifts off the sea.
   In clip 51 it is a wall with its foot on the water. The cure is to let water leave at every speed from slow to full.
4. **The groove is drawn by a small fine piece of the water's own surface that travels with the board.** It needs no engine and can start now.
5. **The splash uses 20 to 160 new pieces a step and at most about 6,000 alive**, in its own half of the 16,384 thrown places.

## Where the sketch differs from real water

The owner said "Yes, like this" to the sketch. Its main idea holds. Five details do not, and the first two are worth showing the owner.

| In the sketch | Real water | Trust |
| --- | --- | --- |
| The two bright edges run together and meet in a point | Behind a board going straight they run slightly **apart**, about 6° each side at 8 m/s. The middle of the groove **rises from below**, passes level and makes a low hump. The foam belongs on that hump. In a deep hard turn the steep walls also fall inward, so the sketch is closer there (G) | C, and S: in the measured wake law the middle lies higher than the line a quarter of the width out (9.6 against 13.1 cm deep, 1.15 m behind the tail at 8 m/s). My calculation has the middle overtake only later, after about 2 m |
| Fast and straight: a long splash to both sides | Long **behind** the board (3 to 5 m), but under 1 m to each side, 0.4 m high and thin. At 12 m/s and quite flat there is almost none | C; M: no edge splash while flat in clips 10, 11, 41 and 43, a small fan on one side in clip 51 |
| Slow: a few low drops | Low, yes, but slow is the **heaviest** of the straight cases: 16 kg/s at 5 m/s. Lumps that fall back beside the board, 0.1 to 0.3 m high | C |
| The groove is as long as the board | Right at 5 to 6 m/s. At 9 m/s it is 3 m | C |
| Hard turn: deepest groove and highest splash together | 30 cm at 26 km/h is right (M). But the deepest groove comes **slow** and tilted, the highest splash **fast** and tilted. At 12 m/s the same tilt digs only 10 to 18 cm | M, C |

## 1. What real water does

No paper I found measures the groove or the splash of a surfboard. The groove numbers come from the wake of planing boats, the hull numbers from the game, the splash from the owner's clips.

### Going straight, flat

| Speed | Tail depth | Groove open behind the tail | Hump after it | Water thrown, both sides | Splash height, middle / top | To each side | Lands behind |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 3 m/s | about 36 cm, sinking (M at 2.2 m/s) | hardly: the water follows the tail | swash | heap, no jet | under 0.2 m (G) | 0.3 m (G) | 1 m (G) |
| 5 m/s | 21 cm (M) | 1.3 m, 0.27 s (C) | 15 cm (C) | 16 kg/s (C) | 0.12 / 0.27 m (C) | 0.4 to 0.9 m | 1.6 to 2.3 m |
| 8 m/s | 8 cm (M, between two readings) | 2.5 m, 0.31 s (C) | 5 cm (C) | 5 kg/s (C) | 0.16 / 0.37 m (C) | 0.5 to 1.0 m | 3 to 4.4 m |
| 9 m/s | 6 cm (M) | 3.0 m, 0.33 s (C) | 3 cm (C) | 4 kg/s (C) | 0.17 / 0.39 m (C) | 0.5 to 1.0 m | 3.4 to 5 m |
| 12 m/s | 2 cm (M) | 4.5 m, 0.38 s, at most 4 cm deep (C) | 1 cm (C) | 1 kg/s (C) | 0.18 / 0.42 m (C) | 0.5 to 1.3 m | 5 to 7 m |

- The game measures 4 to 17 kg/s in trim (M), which agrees.
- The groove is as wide as the tail, about 0.4 m, and widens to about 0.9 m while it closes (C).
- Check against the measured wake law, middle line, first metre behind the tail: within 1 cm at 7 to 9 m/s, 2 cm too deep at 12 m/s. I set one number by it (half of the downward push stays in the water), so this is a fit, not a proof.
  Off the middle my groove fills too soon: 7.5 cm deep where the law says 13 (8 m/s, 1.15 m back). The law was tested to three board widths, 1.4 m here (S). The closing distances beyond that are C only.
- The tail runs dry only when the speed is over 2.5 √(g × depth) (the rule already in `deckHollow.ts`). At 3 m/s and 36 cm it is not, so there is no open groove.

### In a turn (flat water, one body weight; "soft" is a steady turn, "hard" turns twice as fast, at most 150° a second, and slides 8° instead of 5°)

| Speed, tilt | Low edge deep | Groove wide | Open behind the tail | Water stands up at the outer edge | Thrown | Height, middle / top | Clear before it tears |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 5, 30° soft / hard | 30 / 26 cm | 47 / 56 cm | 1.3 / 1.6 m | 12 cm (limit, G) | 27 / 49 kg/s | 0.09 / 0.21, 0.12 / 0.31 m | 0.9 / 0.6 m |
| 5, 45° and 60° | the board sinks on flat water; it needs a wave face | | | | | | |
| 8, 30° soft / hard | 13 / 11 cm | 42 / 45 cm | 3.0 m / still half open at 3.8 m | 6 to 7 cm | 75 / 74 kg/s | 0.25 / 0.58, 0.34 / 0.78 m | 0.3 / 0.2 m |
| 8, 45° soft / hard | 19 / 15 cm | 36 / 44 cm | 2.2 / 2.8 m | 8 to 10 cm | 132 / 143 kg/s | 0.21 / 0.57, 0.35 / 0.95 m | 0.5 / 0.3 m |
| 8, 60° soft / hard | 31 / 23 cm | 33 / 41 cm | 1.8 / 2.3 m | 12 cm (limit, G) | 118 / 192 kg/s | 0.08 / 0.26, 0.33 / 0.92 m | 0.9 / 0.55 m |
| 12, 30° soft / hard | 8 / 7 cm | 30 / 34 cm | still half open at 5 / 6 m, but only 4 cm deep | 4 to 5 cm | 53 kg/s | 0.33 / 0.78, 0.47 / 1.05 m | 0.2 m |
| 12, 45° soft / hard | 12 / 10 cm | 25 / 31 cm | 3.4 m / still half open at 4.9 m | 4 to 6 cm | 94 / 98 kg/s | 0.26 / 0.63, 0.43 / 1.11 m | 0.4 / 0.25 m |
| 12, 60° soft / hard | 18 / 15 cm | 25 / 31 cm | 2.8 / 3.8 m | 6 to 10 cm | 160 / 181 kg/s | 0.26 / 0.56, 0.49 / 1.26 m | 0.7 / 0.3 m |

All C. Two checks against the game (M): a carve held at 5.7 m/s and 48° has its edge 35 cm deep, one at 7.3 m/s and 43° 26 to 30 cm.
On the Canyon's wave the splash already reaches 1.2 to 2 m in hard turns at 9 to 10 m/s, higher than here, probably because on a wave the turn presses harder than one body weight (G).
The law reads the real depth and speed, so it follows by itself.

- **Where it closes:** the middle comes up and passes level. In a deep turn the walls fall in and can throw a little water, never higher than the groove was deep (C, from the energy). I would show 5 to 15 cm of foam lumps (G).
- **Clear sheet, then drops:** the sheet is 1 to 8 cm thick at the edge in turns (the game's law, not a measurement). The faster the turn, the sooner it is white. In clip 51 it is white from the edge on: the lower half smooth and combed, the top torn.
- **What it leaves:** dense white for 0.4 to 1 s, then lace for up to 8 s (the times the game already uses).
- **The water adds up.** Counting the sideways slide of a turning board, it pushes aside 185 to 670 kg/s and the splash takes 5 to 50 % of that (C). The rest is the water that stands up at the edge.

## 2. One law for each

> **Corrected while building step 1 (23 December 2026, the builder).** The short closing formula in this table (0.87, and the fade of 0.35 s)
> does not give the tables of section 1: at 5 m/s its hump is 7 cm where the table says 15. The tables come from the wave calculation, so they stand,
> and the formula was fitted to that calculation again. What is built is in `src/wave/boardGroove.ts` (`GROOVE`, `grooveSlice`):
>
> - The depth comes up as −d cos ωt with ω = 0.775 √(9.81 π / width), and is spent after 0.84 √width s. Behind a flat board the push goes as −(w/ω) sin ωt.
>   In a turn nothing is pressed up beside the cut, so the push lasts longer there and makes no hump.
> - The water near the edges comes up later than the middle, as in the calculation.
> - Depths, the water at the edges, the hump and the opening times then hold within 2 cm and 0.05 s, with one exception. The four shallow cuts the table has
>   "still half open" (8 m/s 30° hard; 12 m/s 30° soft and hard, 45° hard) close 0.06 to 0.10 s too soon.
> - The drawn cut has straight sides and is up to 7 cm narrower in hard turns than the table, which counts to where the bottom is half a centimetre deep.
> - The hull lives in the ride's worker. So the marks are made in `src/wave/SurfZoneRunner.ts`, and their numbers travel with each snapshot; that file, the
>   worker's two message files and the config type have a few lines more than section 7 lists.

All from what the hull already knows each step (`HullSprayState`). Nothing is switched by hand.

| What | Law | Trust |
| --- | --- | --- |
| Groove's outline | At each step, the lowest line of the wetted bottom seen along the path. Each cross-slice of the hull at distance z from the centre counts with its sideways shift, z sin(slide) − z² × turn rate / (2 × speed) | C |
| Dry or wet | The rules in `deckHollow.ts` as they are: air over the deck and behind the tail only above its two speeds. Below them the water lies over the deck and there is no groove | existing |
| Closing, at age t | middle = −(d cos ωt + (w/ω) sin ωt) e^(−t/0.35 s), with ω = 0.87 √(9.81 π / width), d the depth, w = half of speed × sin(nose-up angle) | C; the 0.35 s is G |
| Widening | each edge moves out at 0.9 m/s while the groove closes | C |
| Water at the edge | (water pushed aside − water thrown) spread over 0.6 of the groove's width; 70 % outside the turn, 30 % inside; never over half the depth or 12 cm. What is over that limit falls as low lumps | C; the split and the limit are G |
| Splash amount, direction, top speed, tearing | `boardSpray.ts` as it is | existing |
| Spread of the launch speed | each piece leaves with 0.35 to 1.1 of the law's speed, instead of all with about 1 | G, from clip 51 |
| Foam | at the closing hump by the depth that closes (full at 25 cm), and where pieces land | G |

**Keep from `boardSpray.ts`:** all of it, except one gap. Line 394 throws nothing from a slice whose high edge is under water. That is right for a jet and wrong for the picture:
slow and tilted, where the board digs deepest, the splash almost stops (27 of 578 kg/s at 5 m/s and 30°). The limit in the table fills that gap with low, heavy lumps.
It is added beside the law, for the drawing only, because the ride may use those sheets.

**What the player sees:**

| | Straight | Soft turn (30°) | Hard turn (45° and more) |
| --- | --- | --- | --- |
| 3 m/s | Board deep, water swirling in behind it, no groove | Water heaps at the outer edge and slumps | The board sinks (G) |
| 5 m/s | A deep short trough with a clear hump behind it, low lumps at both edges | A deep dark cut, a smooth lip of clear water rolling over | On a face: deepest cut, heavy low splash |
| 8 m/s | A shallow smooth track, a thin low fan each side | A clear cut 3 m long, a wall to knee height, up to thigh | A steep cut, a white wall from edge to waist, torn on top |
| 12 m/s | A faint track, almost no splash | A long thin fan, fine drops, 5 to 8 m behind | A long wall over waist height, fine torn top, a shallower cut |

## 3. The groove, drawn

**Chosen: a small fine patch of the same water.** A rectangle of about 14,000 points, laid each picture around the board and the part of the groove that is still open: about 8 × 3 m going straight, 5.5 × 4.5 m in a tight turn, because there the groove
bends away by up to 2 m. That is a point every 3 to 6 cm. It uses the same material as the rest of the water, so the light,
the ripples and the darker water come with it. The wide water leaves out its own pixels under it, just as the coarse water already does under the 96 m patch (`richPatch.ts`).

- **Why not the others.** The present patch has a point every 50 cm, wider than the groove. Shading alone shows no wall from 4 to 8 m away, and the owner has twice asked for water that gives way. The wave's own calculation works in 1 m cells.
- **The groove's memory.** 24 marks, one every 1/24 s, each with place, direction, age, both depths, width, edge height and foam. They are plain numbers handed to the drawing, not a picture: the water's program already has one picture too many on the Canyon.
- **In moving water.** The marks drift with the water, and depths are counted from the wave's surface at that moment. So the groove rides up with the wave and is never left in the air.
- **Under the board** the water lies on the bottom of the board where the deck is dry. So no water shows over the deck, and the board no longer rests on a floor.
- *Corrected while building step 2:* the fine patch stands on the big patch's own flat triangles (a point every 50 cm), not on the true curved surface a centimetre or two away. On the true surface every ripple slid by that much and the patch showed. Over 249 held moments with a flat groove, 0.6 % of the picture's points then differ from today's by more than one grey level and 0.06 % by more than four, along the big triangles' own edges. So the rule for step 2 is now: no edge of the patch visible, and what differs lies along the big water's own triangles.
- *Corrected while building step 3:* a straight grid cut the groove's wall, 6 cm wide, into a saw. The patch's lines run along the groove's own path instead, and lie closer together there.
- **No seam.** The groove is faded to nothing over the last 30 cm of the patch. The two waters overlap by 10 cm and the patch has a hanging rim, as the big one has.
- **Walls.** The slope goes into the water's normal, so the wall away from the sun turns dark and the raised edge catches the light. Add a little shade in the depth, at most 35 % (G), because the darker water has a dark foot already and a black slot would look like a hole.
- **On a steep face** the depth is measured square to the face. Over 60° of slope, and in the lip, it fades out: a surface with one height per place cannot carry it.
- **In white water** it fades with the foam's thickness. The foam's pieces would otherwise hang over it.
- **After 1 s, or where the fine patch ends,** the groove is gone. The faint old lace stays on today's strip (`CARVE_LINE`), whose dense first part goes.

- *Corrected while building steps 3 and 4:* at 44 km/h the edges could not be seen. A small lip now lies along each edge, 1.5 cm high and at most 18° steep, drawn only and gone in about 0.4 s; the depths are unchanged. In a turn the white is a band along the outer edge, as in clip 53, and the middle stays clean. It needs a cut of 10 to 18 cm: a fast straight board wobbles as tightly as a turn, but cuts 7 cm at most and leaves the water blue. It begins at the back third of the board, as the outer edge is out of the water in front of it.
- *Corrected after the first pictures:* the fine patch lies along the groove as a whole, not along the nose. Along the nose, it cut a hard turn's groove off 3 m to the side, 0.6 s after the tail. A line of its grid runs along each edge; lines that crossed the edges at a slant left a row of small dashes there.
- *Only a hard turn has edges one can point at.* Behind a slow board and a straight one the lip, the light at the edges and the foam made the hollow look like a smooth body lying on the water. There it is drawn soft: lit no steeper than 0.15, each edge blended over 18 cm, half the shade, no lip, no foam. The depths are the law's. So the two bright edges of the sketch are left out for a straight board.
- *Rebuilt for its cost:* a patch with a point every 3 to 6 cm has triangles about as small as a pixel, and each of them shades the whole water again; the points themselves cost next to nothing. So the groove's walls, edges and foam are now worked out at each pixel, from the pieces beside it alone, and the mesh only bends the water: for the ride's camera it takes every fourth of its lines, and more only for a camera right beside the board. The patch has a material of its own (`grooveMaterial`). The sea's program works out no groove and has one line more, by which it gives way under the patch.
- *Ripples on the walls of a hard turn* are calmed to a tenth. In full, each of them flashed once where the dark wall bends into the bottom, a row of white ticks like a zip.
- *Nor do the small ripples run on through a fresh hollow* behind a board that does not turn hard: the hull has wiped them out. Over the whole width of a cut 1 to 5 cm deep or more they go down to a tenth, and they come back as the groove fades; beyond it the water is today's. Left on, a slow turn's hollow, 20 to 30 cm deep, bent them like uneven glass. A hard turn is drawn as before.
- *Drawing only:* this and the mesh's rule change only what is drawn. `src/wave/boardGroove.ts`, which reads the hull, and everything the ride works with are untouched, so ride pairs made before them still count.
- *Where a groove ends* because the board came up quickly, its depth runs out over about half a metre, and a hard turn's look goes over into the soft one along 1.2 m of the path, its foam along 0.35 m. The mean speed that look hangs on is eased over a quarter of a second. Before, both changed from one mark to the next, and the groove ended like a tube cut through.
- *Where a groove folds* (`?grooveFold=out`, `BoardGrooveView.foldOut`; in the owner’s game since 28 December 2026). The groove is drawn as a section along the board's path. That holds while the path turns wider than the groove is. In a snap the tail turns within the groove's own width: in `gturn` (sea 2, Big) its way goes round by about 90° within 1 m, 0.1 s after the highest nose, on the crest. There today's game draws a glassy triangle, square on its right side, from +0.2 to +0.5 s: the marks laid just before the link that `grooveFolds` cuts, still 22 cm deep (only the older side of a cut runs out today). Drawn without these marks' depth the triangle is gone.
  - **The rule.** For each mark the bend of the path is read over the groove's half width to both sides. Where the path's radius is wider than the groove nothing changes; from there down to half of that radius the depth goes to nothing, and also at both sides of a cut link. Toward such a spot the groove runs out as at its other ends (0.5 m a metre), its hard look over 1.2 m. A mark takes 0.12 s at least to go over. The foam that lies in the groove stays.
  - **Checked.** `gturn` at +0.1, +0.17, +0.23, +0.3, +0.4 and +0.5 s, near and from the game's camera: the triangle is gone. In `gturn`, `N-a3`, `stands` and `holds` no mark's depth changes more from one step to the next than in today's groove. Eight scripted rides on the test wave: in 596 pictures of a hard turn 2 change. After three of the eight turns it acts when the board has slowed to 5 to 6 m/s and its path folds.
  - **What it doesn't cure.** Square white patches behind the board 0.1 to 0.2 s after the highest nose (the groove's white band on the wall), and the dark stripe down the wall in `holds` at +0.8 s. That stripe is no fold: it is the groove itself, only 2 to 10 cm deep there, its ripples wiped away and its side in shade. `?grooveWall=broken` does take the triangle away, near and from the game's camera, but with the whole groove around it (at +0.3 s in `gturn` its edge under the crest is gone too). The white patches stay with it. The stripe of `holds` goes for the low camera and stays from the game's.

**From behind at 4 to 8 m:** straight behind the tail a smooth dark hollow about 0.4 m wide, a light edge on each side, a low hump 2 to 3 m back with some white on it, then lace. In a turn it bends with the path; the inner wall is steep and dark, and the outer edge carries the white wall.

## 4. The splash from the engine's pieces

| | Size (radius) | New a second | New a step | Alive |
| --- | --- | --- | --- | --- |
| Straight, 5 m/s | 3 cm | 2,800 | 47 | 900 |
| Straight, 8 to 9 m/s | 1.5 cm | 2,800 to 3,800 | 47 to 64 | 1,100 to 1,400 |
| Straight, 12 m/s | 1.5 cm | 1,000 | 17 | 400 |
| Soft turn, 8 m/s, 30 to 45° | 4 cm | 2,800 to 5,000 | 47 to 83 | 1,200 to 2,300 |
| Hard turn, 8 m/s, 30 to 60° | 4 cm | 2,600 to 6,000 | 43 to 100 | 1,400 to 3,200 |
| Hard turn, 12 m/s, 30° | 2.4 cm | 9,600 (limit; 15,000 asked) | 160 | about 6,000 |

- **How it is counted (C):** the wall's visible area made each second, times up to 2.5 layers, divided by what a piece hides (half its disc, G). So the count follows what is seen, not the kilos: 1 to 120 g a piece.
  There is no fixed number of pieces per kilo. For the same reason more kilos in a slow deep turn do not cost more pieces.
- **Size:** twice the sheet's thickness, from 1.5 to 4 cm, half as big again or as small by chance (G). Thick slow water gives lumps, fast thin water gives drops.
- **Places:** its own 8,192, so the lip cannot push it out. Both together stay inside 16,384.
- **Before it tears:** in slow turns the clear sheet stays as it is drawn now (`SpraySheetMesh`), up to the length in the turn table, and pieces are born along its torn upper edge. In fast turns it is only 0.2 to 0.5 m, and pieces start near the edge of the board.
- **Shape:** pieces leave along the whole wetted edge, not from one point. They are drawn out along their speed over 1/60 s, combed at the foot and loose at the top.
- **Falling back:** a piece that touches the water ends there and adds to the foam value of the nearest mark. It becomes flat lace in the water's own drawing, never a pile.
- **What goes, on the Canyon with the switch on:** the streaks, the puffs and the dense part of the white line. Classic, Low and other places keep today's splash.

### As built (`?boardSplash=engine`, 25 December 2026; off by default)

Where this differs from the plan above, this holds. The code is the source: `src/wave/boardSplash.ts` (what is born, from the hull's own sheets),
`src/scene/foamLive/foamBoard.ts` (how it flies, lands and lies, on the graphics card), `src/scene/foamLive/BoardPieces.ts` (how it is drawn),
`src/scene/water/grooveFoam.ts` (the torn foam in the groove).

**Where it works:** the Canyon, with `?foamEngine=on` and the row "New foam" on, on the Rich water look. Everywhere else, and in online rooms, the board throws
today's spray. The row "Splash" (Settings > Graphics) is shown only with the switch: Off is today's spray, Less throws 45 % of the pieces, each 1.3 times as
large, Full throws all. Until the player picks one it is Full on High and Ultra, Less on Medium, Off on Low. A change is drawn at once.

| Part | As built |
| --- | --- |
| Births | One row for each step of the ride, so the splash is the same at any picture rate. At most 160 pieces a step and 8,192 places of its own; with few places left, fewer and larger pieces are born |
| Amount of water, speed and height | The hull's law, unchanged. Water leaves at every speed from 0.05 to 1.1 of the law's, so the wall has its foot on the water all the time |
| Body or spray | The births say how many kilos stand on a square metre of the wall (thrown a second, over the board's speed and the throw's height). From 10 kg the wall is a closed, soft, combed body for up to 0.7 s, its rim fraying first; under 6 kg it breaks into fine drops soon after the board, with a faint haze between them. What is thrown flat over the water (under 0.2 of its speed upward) is no wall either and breaks into drops; with 0.45 and more it is one, as in every turn of the table. A drop is 6 to 22 mm wide, but near the lens never more than 4.5 mm for each metre of distance, so none looks like a snowflake. The number travels as the whole part of a piece's own number |
| Shape | 0.3 m thick at the root. Its outer pieces open into drops at once, so the sides are frayed; ropes and fingers come from water that leaves near together going alike |
| A flat board | It presses a film 1 to 3 mm thick out to both sides. Its pieces are as small as that film is thick, and it lays nothing on the water |
| What lands | It lies as flat foam that goes with the water. How much of the water it covers follows the kilos on a square metre: none under 0.45, all from 1.2. In hard turns 8 to 17 % of the pieces lie down. Dense for a second, then lace, gone after 8 s at most. Where little came down (under 0.7 of the full cover) and from 0.8 to 3 s of age on, it is paler, a little drawn out and soft at its edge, and thin foam lives down to 0.4 of the time: so a trail thins out instead of ending in white ovals. It is thin at both sides of the trail too: from the middle of the throw to its ends the foam goes down to nothing, in smaller pieces (0.45 of the size). Each lies any way round. How full it lies travels in the piece's own number too, as eights. Its corners lie on the water, so it bends over a crest. It is laid by the kilos on level water, so on a wall it grows by the slope and covers as much of the wall |
| The groove | The water's own torn foam lies in it behind the tail, fed by the kilos thrown on each metre of way: whole to 1 m, gone at 3.6 m, torn on both edges. Where the board has left the water (a fall, a hop) it comes in over 0.8 m from the groove's end: cut off at the last mark, a fall on the wall left a straight stepped edge. A short straight edge is left at its top on the wall for about half a second after a fall. Letting the foam begin narrow there (349d9dd3f, taken back) uncovers the groove's own light, which ends in the same steps and stands out more: light and foam have to be narrowed together. Its air is kept out of the water below, or that turns to milk |
| Mist | From hard turns only |

**Against clip 56 (a closed white wall that stands on the wave).** The clip's turn can't be ridden in the game yet, so a board was driven through the hull's own law
along the clip's path: a face of 45 degrees, met 25 degrees off straight up, 2.5 body weights asked. The law is as it was, and no water was added.

| Seconds after the first water | 0.2 | 0.4 | 0.6 | 0.85 |
| --- | --- | --- | --- | --- |
| Height, clip (m) | 1.0 to 1.1 | 1.3 | 1.3 to 1.7 | 1.2 to 1.5 |
| Height, ours (m; 95 % of the pieces in the air are lower, over the place they left) | 0.95 | 1.4 | 1.3 | 0.95 |
| Its highest drops (m) | 1.2 | 1.9 | 2.0 | 1.7 |
| Closed share of the height, clip | a third to a half | two thirds | 70 % | a third |
| Closed share of the height, ours | 0.61 | 0.78 | 0.78 | 0.59 |

- Closed means that less than 15 % of the light behind shows through; the clip's shares were read by eye.
- 221 kg are thrown, the wall is 4.3 m long at 0.6 s and all is down at 1.5 s (the clip: 1.3 s).
- **The height hangs on how the board meets the face,** and the clip doesn't show that: 15 degrees off straight up gives 1.6 m at its highest, 25 gives 1.4, 35 gives 1.2 and 40 gives 0.5 m.
- **A turn the player can ride today throws less.** A hard turn on the Canyon stands with about 7 kg on a square metre, the driven one with 10 to 100. So it is
  closed near the board and spray behind it. That is the hull's water, not the drawing.

**How the drops and the flying puffs are drawn, after watching whole rides at 60 pictures a second** (26 December 2026; how much is thrown, and where, did not change).
Three faults showed only in whole rides, and all three were the drawing's:

| Seen | Cause | Now |
| --- | --- | --- |
| Drops in rows, from the game's camera and close by | Each drop stands in a room of its own; far away, and in small puffs, the rooms were hardly wider than the drop is drawn. One pixel wide, a drop also lit whole pixels, a grid | A room is at least 3.4 pixels and 2 cm wide, one drop then stands for the few it replaces and covers as much as they. The rooms lie another way in each piece and are shifted row by row; one in five is empty. A drop is at least 2.3 pixels wide, soft, and fainter by as much |
| Balls of cotton at the top of a dense wall | Its fastest puffs stand alone there, each an even oval nearly as white as the whole wall | From 0.05 to 0.2 s after it left, a puff's outline bulges and gapes, each its own way; it covers a quarter less, for the wall closes by many behind each other |
| Dotted balls beside a thin throw | A handful of drops filled its round to the edge | From a third of its area outward more and more drops are missing, and its outline wanders |
| Round white dots, all whole and equally bright, on a grid, where the throw has thinned out (seen through a long lens 15 m off) | In a small handful and in a puff's outer drops one drop stands for a few and was drawn as bright as all of them; it nearly filled its room, so it had no place to go; and nothing was drawn out along its way | What stands alone (in weak spray; in a strong throw from 0.35 to 0.95 s after it left, the fastest first) has rooms half as wide again, dimmer small drops, and drops up to 2.2 times as long along their way |

**What it costs (rough, 26 December 2026):** the picture with the splash less the same held picture without it, game camera, 1600 by 900, each the median of three runs. The line was 0.3 ms in a hard turn.

| Moment of a ridden hard turn | Pieces in the air | Before clip 56 | Now |
| --- | --- | --- | --- |
| 10.5 m/s, 1.2 s after its start | 2,151 | 1.55 ms | 0.7 ms |
| 10.5 m/s, 1.6 s | 1,811 | 0.85 ms | about 0.6 ms (noisy) |
| 8 m/s, 1.2 s | 954 | 0.32 ms | 0.2 ms |
| 8 m/s, 1.5 s | 1,103 | not measured | 0.3 ms |

At 3024 by 1700 the first moment costs 0.7 ms too. On a quiet machine it was 0.57 ms at the smaller size and 0.55 at the larger. So the line holds at 8 m/s and is missed by about twice at 10.5.
All of it is the pixel program: without corners, or with every piece moved out of the picture, nothing is left (0 to 0.03 ms), and in one plain colour 0.2 to 0.3 ms.
The thinner, smaller and any-way-round foam that lies (later the same day) changes nothing there: at 10.5 m/s, 2.4 s, with about 700 pieces lying, 0.54 and 0.61 ms before, 0.56 and 0.60 now
(game camera, 1600 by 900, by turns in one page, a busy machine).

**What it costs in the running game** (26 December 2026, quiet machine, High, 1512 by 982 at density 2, the sea on the graphics card, the two seconds of a hard turn, medians). The line: the picture's width at most 2 % below Off, the sea at 0.99 of its speed.

| | Off | Full | Less |
| --- | --- | --- | --- |
| Big 1, clean water, 11.6 m/s: width | 2646 | 2646 | 2646 |
| the same: the sea's speed | 1.000 (6 rides) | 0.975 (6 rides, 0.952 to 0.983) | 0.992 (3 rides) |
| Medium 1, beside the breaking wave, 10.4 m/s: width | 2646 | 2646 | 2646 |
| the same: the sea's speed | 1.000 (5 rides) | 0.992 (5 rides) | 1.000 (3 rides) |

So it takes nothing from the picture's sharpness. On clean water the sea loses about 3 of 120 steps in the turn, and that misses the line. With nothing thrown the splash's work on the page is 0.01 ms.

**The last checks** (26 December 2026, on 9711f61e0; the held test wave at 10.5 m/s, 1600 by 900, unless said otherwise).

| Asked | Seen |
| --- | --- |
| 60, 30 and 20 pictures a second, and one picture 0.25 s late | The same 3,480 pieces thrown after 1.2 s. Against 60 a second half of them stand in the same place, and 95 % within 2.3, 3.0 and 4.5 cm; the furthest single piece 28 cm. No gap, no burst |
| The row, turned in the middle of a turn | Off takes the pieces away in the same picture and today's spray begins again; what it had thrown before doesn't come back. Less throws 0.45 of the pieces, each 1.3 times as large, to the same height: the same shape, a little thinner |
| What lies after a hard turn of 1 s | 23 m² of pieces after 1 s, 11 after 2, 6.5 after 3, 3.4 after 4, none after 8.5. To the eye it is a white band for a good second, faint lace at 2 s and hardly there at 3. From 4 s on the wave's own white water ran over the place, so nothing can be told of it there |
| From 0.7 m under the water | The splash draws 661 points of the picture, no squares and no drops below the surface. A long pale blade seen there is not the splash's: it is drawn by the water's own 96 m patch (`richPatch.ts`), and it is there with the row off. Its cause was not looked for |
| Eight starts on the Canyon: Big 1 and 3, Medium 1 and 2, the turn to each side | The throw leaves to the outside of the turn and its foam stays behind, on both sides. On Big the first metre behind the tail is still separate round puffs early in the turn, not a closed sheet |
| What the drops that stand alone cost (the last row of the table of faults), old against new by turns | Not dearer: 0.03, 0.13 and 0.19 ms less at 1.2, 1.7 and 2.0 s (medians of 80 rounds), but the middle half of the readings is 0.5 to 1 ms wide, on a busy machine |

**Checking that Off changes nothing.** The version this branch was joined with doesn't give the same picture each time it is filmed: it has two forms. They differ by up to
128 of 255 levels on at most 0.043 % of the picture's points (far right edge, game camera), and up to 2.3 % of them in the first picture from close by. So film the reference
twice; this branch has to match one of the two. Within a form 2 to 14 of 312 pictures differ, by 1 to 17 levels on a few points. The cause was not looked for.

**Tried and closed**
- A wall that needs 0.1 s to close at the start of a throw, against the balls of cotton: the first pictures of a hard turn lost their white at the rail, and the puffs' wandering outline cures the balls without it.
- Only more missing drops in weak spray, against the grid: what was left still stood in columns, and in a hard turn hardly any spray is weak. Age and place in the throw decide where drops stand alone.
- The wandering outline in every puff from its birth: the throw came apart at the rail and seemed to begin in the air behind the board.
- One soft puff for every amount of water: it closes the wall of clip 56, but in the turns a player rides the puffs stand apart like balls of cotton.
- Separate pieces for the drops at the rim, four in ten: nearly half of the splash's price. Now a puff breaks into its own drops where the wall opens.
- The foam in the groove made of single flat pieces: it looked cut out of paper.
- Soft puffs in thin spray, whether wide, small or torn: from close by they stay balls of cotton. Thin water has to be its drops.
- Lying pieces all as dense, drawn out one way (along the wave), 0.12 to 0.2 m: the game's low camera pressed them into the teeth of a saw. Turning them any way
  round or tearing their rims helped only a little; thin and small at the sides of the trail is what cures it.
- Lying pieces with their full light and dark on a steep wall: seen face on they read as torn grey paper. Their mean light was right: on one face, in the turn's film,
  a solid patch of them has 176, 189, 191 of 255 and the wave's own foam 176, 188, 190 (red, green, blue, the brightest third).
- Cheaper pixels: a program of its own for what flies and one for what lies, with the flying squares 5 % smaller, gains 0.11 ms at 1.2 s of the hard turn, nothing at 2.4 s
  and 0.04 ms at 3024 by 1700; the light worked out at the corners and the streaks read from a small table gain nothing.
- Lying pieces cut by their own square: hard straight edges, and hard white ovals at a trail's end.
- A fixed share of the pieces lying down: single puffs along a straight ride, holes in a hard turn.
- The water's pressure in the hull's own frame, for more splash in the turn at the top of a steep wall: there the board lies flat on the wall (0 to 5 degrees
  to the water, 1.2 to 5 m/s through it, 2.2 to 2.45 s into the turn on the test wall), so no edge digs in. The flow rose at one moment only (8 to 20 kg/s) and
  the splash stayed about 1.2 m high. No splash is the true answer there.

**Known small things, left as they are:** what it lays down is torn patches, less of a sheet than the clip's; a few dark
holes with a sharp rim right behind the tail, seen only from close by; the lowest quarter of the plume, next to the board, is smooth.

**On the Canyon's steep wall (`?canyonFace=steep`)** the wall is drawn by its own surface, and by the sea's own height the foam that lies was cut by it into hard white blades. So `BoardPieces.ts`
reads the height with the drawn wall in it (`withSteepHeights`), as the big foam does.

The groove lies on the wall too (`grooveOnWall.ts`), and the splash follows it there. A piece in the cut is measured from the drawn wall and lies as deep as the cut takes that water straight down
(`withWallPieces`, in `foamBoard.ts`). The torn foam in the groove thins with the way along the wall behind the tail, not with the level way. Seen face on, its edge goes in and out by at most 10 cm:
by a share of the groove's width it stood there as a row of spikes up to a metre high.

**When the hull is read.** `SurfZoneRunner.followWater` reads it for the splash right after the groove, once a step, after the bodies have moved. On the graphics card the next step's water may already be on its way
then; the hull and the time are still this step's.

**When its programs are made.** Behind the loading picture, with all the others (`ReadyPrograms`): `FoamLive.rehearse` draws the two that move and bear the pieces, on nobody, and `PhysicalMode.shownLater`
names the pieces' mesh, so its drawing program is there too. The rehearsal leaves no piece. Without `?boardSplash=engine`, with the row "Splash" on Off, or in a sea without a surfer, none is asked for.
A row turned on in the middle of a ride makes them in play, and more of them: 14 programs, the splash's own four, the groove's feed and nine of the water's, because the groove's foam is part of the water's
programs. Measured once on 2026-12-26 (Canyon, Big, High): made and first drawn with within about 1.7 s after the row was turned on. On a computer that has never made them the picture can stand still in that time.

## 5. The ride

Nothing changes in this round, to the last bit: the drawing only reads the hull. Later the groove could matter in three cases: a surfer crossing their own track in a cutback, the drag of a tail that runs wet, and another surfer's wake.
I would not do it now. The depth is gone in 0.3 s, and the board's lift already includes the water it pushes away under itself.

**Checked on 2026-12-24:** 60 of 60 ride pairs on the test wave are the same to the bit with the switch on and off (`scripts/groove-ride-check.ts`, code of e717c129c; the later code changes are drawing only). Both sides rode the same rides in the same order, because a ride there depends on the rides before it in its process.

**A limit of the pictures' test start.** The pictures and the film put the surfer on the test wave (regular, 0.8 m, 11 s, seed 2) already standing, 24.5 or 26 m seaward of its own start, because with `canyonLine=reef` the face lies there. Slower than the usual 7.7 m/s, that start throws the surfer by itself: placed at 5 to 6.5 m/s and never turned, all five fell after 1.8 to 3.2 s. With the stick held to one side from 0.5 s, the eight slow turns fell after 1.9 to 3.0 s. At 7.7 m/s without a turn the surfer still stood at 5 s, though with no balance left. So the falls of these slow starts say nothing about riding; they only leave about two seconds for a picture.

## 6. The hooks

They are in `HOOKS.md`, already with both builders. Two numbers there are confirmed: 8,192 places and at most 160 rows a step.

## 7. Steps

Limit for groove and splash together: 0.5 ms at High, 1280×720. I split it 0.2 for the groove and 0.3 for the splash. Both shares are guesses to be measured, not promises. Every step is off by default, and off means the same program and the same picture, to the bit.

*Measured on 2026-12-24 on a quiet machine, the picture held, every fourth line:* the groove costs 0.3 ms in the new light (twice; middle half 0.2 to 0.4) and 0.4 ms in the old one, over its share of 0.2 and accepted. In a running ride in the new light (14 pairs, 840 pictures) the difference is also 0.3 ms: 21.9 ms a picture with the groove, 21.5 without, middle half of the pairs -0.2 to 1.0.

| Step | What | Files | Test | Picture | Can start |
| --- | --- | --- | --- | --- | --- |
| 1 | The groove's laws and its 24 marks, on paper | new `src/wave/boardGroove.ts` and its test | the tables above within 2 cm and 0.05 s; 30 and 60 pictures a second give the same groove; a jump clears it; the hull is only read | none | **now** |
| 2 | The fine patch, still flat | new `src/scene/water/groovePatch.ts`; a few lines in `src/scene/WaterSurface.ts` | with a flat groove no edge of the patch is visible, and what differs lies along the big water's own triangles; 200 still pictures and one row in motion | with and without, same moment | **now** |
| 3 | The groove itself, `?boardGroove=on` | new `src/scene/water/boardGrooveGlsl.ts`; a few lines in `WaterSurface.ts`, `src/game/PhysicalMode.ts` and `src/main.ts` | at most 0.2 ms; no water over a dry deck; no holes | straight at 5, 8 and 12 m/s; a hard turn; from behind at 4 and 8 m; in the darker water. **To the owner** | **now** |
| 4 | Foam on the closing hump, dense part of the white line off | the same, and `src/scene/BoardFanMesh.ts` | the water stays blue when riding flat at 12 m/s | beside clip 51 | **now**, after 3 |
| 5 | The splash from pieces, `?boardSplash=engine`, drawn as plain drops | new `src/scene/foamLive/foamBoard.ts`; the engine's `bear` door | births and heights as in the tables; at most 0.3 ms | side view at three speeds, soft and hard | when the engine is cheap |
| 6 | Their own look, and landing foam | `src/scene/foamLive/FoamPieces.ts` | the foot of the wall touches the water; the top is torn | beside clip 51. **To the owner** | after 5 |
| 7 | Other surfers, the beach, the Wave Pool | as above, `poolPatch.ts` | point 8 | one each | last |

**Today's spray, repaired: `?boardDrops=on` (2026-12-24, off by default).** Steps 5 and 6 replace today's splash on the Canyon only; everywhere else it stays, so its worst faults are cured on their own. A record of the fan stands for a bundle of drops. It was drawn as one card, as wide as the bundle had spread but only as long as a drop flies in the exposure, filled with hairlines: a slow bundle was wider than long and showed as a small hatched square. At the take-off and in the slow turn the squares can be seen from the game's own camera.
`src/scene/boardDrops.ts` draws each record as eight drops, each at its own pace and to its own side by the bundle's own law, as long as it flies in the exposure, with soft ends. The records, their number, water, flight and life are the same. The white it adds to the picture is 91 to 106 % of today's (take-off, hard and slow turn; both lights; the game's camera and 3 m beside the board; 2646×1718). The Wave Pool's fine streaks stay as they are.

The same switch covers the sheet between the rail and the first drops (`src/scene/SpraySheetMesh.ts`). Today it is cut into a few straight wedges, filled evenly and lit as the wave's lip (the foam's mint colour and extra mirrored sky), so in a hard turn it reads as flat, pale blue spikes. With the switch on it keeps its points and its flight, is lit as the drops are, and is whole at the rail, then torn into threads that waver, thin and break further out, up to where the drops begin. The breaks fly with the water: each is tied to the moment its water left the rail.
In motion the added white is as steady as today or steadier (mean second difference from picture to picture over its mean, 60 a second, drops and sheet together, today to new): hard turn 0.0101 to 0.0082, slow turn 0.0613 to 0.0596, hard turn the other way 0.0341 to 0.0255.
It costs 0 to 0.1 ms a picture (2646×1718, the picture held, on and off in turn every half second, 12 pairs each, a still machine; new light then old): hard turn 0.0 and 0.1 ms, take-off 0.0 and 0.1 ms. A running ride was not timed. These are differences between two whole pictures of the game, each drawn to the end (13 to 16 ms with the switch on and with it off), not the price of all the spray.

**The white line a turn's rail leaves on the water** (`CARVE_LINE`, `BoardFanMesh.ts`; under the same switch). While the surfer climbs back on, today's line lies beside the board as broad pale pieces with straight edges. Its strength is the thrown water divided by the board's speed, so a board that bobs almost still gets full white, and its points hop with the place that throws. A hop is the distance from the last point beyond the board's own run:

| Six rides on the test wave | Points | Board's speed, m/s (least, middle, most) | Strength, middle | Hop, m (middle, most) |
| --- | --- | --- | --- | --- |
| hard turn | 79 | 5.0, 7.9, 9.1 | 0.70 | 0.02, 0.16 |
| hard turn, the other way | 73 | 3.9, 7.8, 8.9 | 1.00 | 0.03, 0.16 |
| slow turn | 38 | 4.9, 6.4, 8.1 | 0.26 | 0.04, 0.28 |
| before the falls (three rides) | 192 | 2.1 at the least | 0.41 to 0.98 | 0.34 at the most |
| after the fall and climbing on 1 | 12 | 0.2, 1.7, 2.5 | 1.00 | 0.31, 0.88 |
| after the fall and climbing on 2 | 10 | 0.5, 0.7, 2.1 | 0.68 | 0.39, 1.58 |
| after the fall and climbing on 3 | 2 | 4.0, 4.2, 4.2 | 0.39 | 0.21, 0.21 |

With the switch on, a board slower than 2.5 m/s leaves no line, and a hop of more than 1 m starts a new one. The first rule alone takes away all 22 points of climbs 1 and 2. All three turns, and two of the three rides up to their fall, keep every point; the third loses one, at 2.1 m/s. The second rule never acted in these six rides; it is a guard for a loose board that a wave carries faster.
On the Canyon (Medium, seed 2; the surfer falls, and lies on the board again 3.1 s later) 34 points after the fall become 2 faint ones, and in twelve moments from 0.9 to 4.5 s after the fall no broad piece is left. Two things beside the climbing surfer stay as they are: round pale puffs, which are the spray's mist, and a small frayed grey tuft at each rail near the nose, probably drops thrown almost without speed (not checked).
The recorded throws of the three turns, laid by the real class with the switch off and on, give the same line to the bit at every step.

**Beside the darker water (`claude/water-mood`).** It rewrites the finished water program by searching for exact lines, and stops with an error if some of them are missing. So:

- The groove goes in as one call, `withBoardGroove(shader)`, **just before** `withWaterMood(shader, 'tank')` (`src/scene/WaterSurface.ts:598` on that branch), and never edits a line the mood searches for.
- It only **adds**: in the point program after the height is read, and in the pixel program right after `vec2 waterSlope = waterSurfaceSample.yz;` (`src/scene/water/richWaterGlsl.ts:198`).
- `waterMood.ts`, `moodSpray.ts` and `moodSky.ts` are not touched. Shared files are `WaterSurface.ts`, `PhysicalMode.ts` and `main.ts`, a few lines each; `main.ts` has unsaved edits there right now. Step 4 shares `BoardFanMesh.ts`, where the mood changes the spray's light.
- The mood fades thin lace (foam value under 0.7). The closing foam must therefore be strong and short, not faint and long.
- Start from the tip of `claude/water-mood`: it holds the owner's build, and the groove has to be judged in that water. With the mood off, the groove must work too.
- One more test for step 3: all four mixes of mood and groove, on and off, must build a program.

## 8. Where it can fail

| Case | What goes wrong | Answer |
| --- | --- | --- |
| Other players' boards | Only their place and direction arrive, so depths are rough. A patch each would cost each time | Pieces and foam for them, the groove only for the own board. A second patch only if one rides within 12 m |
| 30 pictures a second | Marks too far apart, pieces born in clumps | Marks and births are made per step of the ride, not per picture; pieces are spread along the path between steps |
| The board jumps in one step | A groove drawn across the sea | Over 2 m in a step: forget all marks (the white line has this rule already) |
| A fall, the board loose | A board on its side or upside down "digs" a deep groove | The groove needs the bottom facing down: it fades from 70° to 90° of tilt. The body's own splash is not part of this |
| Paddling | 1.6 m/s and 27 cm deep: the tail is not dry, so a groove would be wrong | The dry rule already says none. The hands' splash can use the same door later, a few pieces a stroke |
| 20 cm of water at the beach | A groove deeper than the water shows sand | Never deeper than 0.6 of the water's depth; none under 10 cm of water |
| The patch changes its shape as the board turns | The water's fine detail could swim | The groove is worked out at each place, not carried by the points; its size changes slowly (0.3 s). Look for it in a film, not in stills |
| Fast small movements of the edge | The groove's sides look like a saw | Depth and width smoothed over 0.05 s (G) |
| The surfer rides through their own track | Two grooves in one place are added up | Take the deeper one, not the sum |
| Air under the board after a lip | The groove would follow a flying board | No wetted slice, no new mark; the old ones close |
| A camera very low or in the water | The fine patch seen from below | Drawn from below too, but without the edge's light |
| Steep pocket map on | The water is moved sideways there, and the groove would sit beside the board | Add the groove after that move, and test with the pocket on |
| **The biggest risk: the look** | 8 cm of depth at 8 m/s may hardly show from 8 m away in dark water | Judge step 3 first. If it is too faint, strengthen the edges' light, not the depth: the board must stay on the drawn water |

## The splash in the owner's clip 54 (for steps 5 and 6)

Read by eye from the clip, which runs about five times slowed (4 to 5.5); times below are real seconds. Heights are over the place the water leaves.

**The turn at the top, tenth by tenth.** The water leaves from the tail and the back half of the edge, at about 6 m/s (within 30 %); the front half is dry.

| After the first drop, s | Height, m | Width, m | What it looks like |
| --- | --- | --- | --- |
| 0.0 | 0.3 to 0.5 | about 1 | first drops, a low fan beside the board |
| 0.1 | 1.0 | 1.7 to 2.0 | a curved sheet with crisp streaks inside and a torn top, up and back |
| 0.2 | 1.45 or more | 1.9 or more | the sheet breaks into a cloud |
| 0.3 | 1.5 or more | 2 or more | a dense cloud, drops fanning out |
| 0.4 to 0.5 | 1.6 or more | the whole picture (2.3) | a wall of spray; its lower edge starts to fall |
| 0.6 to 0.7 | falling | the whole picture | a curtain, then fine mist over the surfer |
| 0.8 to 0.9 | at the board and lower | the whole picture | the mist at its thickest |
| 1.0 | half of the water is down (within 0.3 s) | the whole picture | the mist thins, drops fall |
| 1.2 to 1.4 | low | the whole picture | coarse drops rain, then the surfer is clear |

**The low turn.** At the board a dense white sheet, 0.3 to 0.6 m over the edge, with a firm upper edge of short fingers, and single drops to about 1 m. One metre behind it has broken into lumps and drops, 0.5 to 0.6 m high, thinner and see-through at the bottom. It is over 2 m long.

**The mist.** After the turn it veils the surfer for about 0.8 s (within 0.2): first a soft grey-white haze without single drops, about half see-through at its thickest, then single drops of 1 to 3 cm. At least 2.5 m high and 2.3 m wide.

**The track.** Behind the low turn a smooth band about as wide as the board, a thin pale line on its inner side and the broad foam wall on its outer side; almost no foam in the middle at first. Its depth cannot be read.

## The splash of the turn at the top (`?snapSplash=on`, 28 December 2026; off by default)

The owner likes the analysis of the snap and asked for the same for its water: our snap has none. All clips are measured in [the table of the moves' water](../timing/WATER.md).

### The law now: set to the clips (28 December, order 33)

The owner saw the film of the law before it and said: "splash of the snap is not good yet, need more water. It barely carries any, use the videos as reference". So the clips are now what the water is **set** to, no longer only a check. The measure for the look is the owner's clip 11, 8.00 to 8.80 s: one white, connected sheet that rises behind the surfer from the tail to over the head, with long threads at its rim, and still hangs there when the board already points down.

**The clips** (all 64 read files, unchecked readings included; the middle, in brackets the middle half; time from the first water):

| | turn at the top (39 to 49 with water) | turn back (13 to 19) | low turn (3: clips 53, 54, 55) |
| --- | --- | --- | --- |
| height after 0.1 / 0.3 / 0.5 s, m | 0.77 / 1.32 / 1.80 | 0.70 / 1.26 / 1.63 | |
| highest, m | 2.2 (1.3 to 3.1, most 4.0) | 2.1 (1.6 to 2.6) | 1.4, 0.6, 0.7 |
| longest, m | 2.8 (1.8 to 4.0) | 3.0 | 2.4, 1.8, 1.8 |
| closed after 0.3 s | 0.67 (0.54 to 0.85) | 0.63 | 0.6 to 0.75 |
| degrees over the horizon in the picture, first / highest / last | 40 / 70 / 30 | 30 / 65 / 30 | 15 to 30 |
| leaves from (share of the board from the tail) | 0.10, the pressed edge | 0.10 | 0.05 to 0.2 |
| speed, m/s | 5.4 (2.3 to 6.7; 10 clips) | | |

- It goes behind the surfer in 64 readings, over the wave's back in 27, ahead in 13.
- **The height does not go with how hard the turn is.** With the nose's rate and the times of the turn it goes at r = 0.0 to 0.3, over 57 turns. So the clips give no slope for it.
- A wall of 2.4 by 2.8 m, 0.67 closed, is 20 kg in drops of 4 mm and 11 kg in drops of 2.25 mm. By its momentum our push can throw 24 to 73 kg at 5.4 m/s from 0.15 s before to 0.25 s after the highest nose, by its work 15 to 63 kg. So the clips' wall fits inside the push our turns have.

**The law** (`THROWN` and `throwPressed` in `boardSpray.ts`). For every wet spot of the bottom:

- **Way:** level it goes where the bottom pushes the water along the surface. Upward it goes at 50 to 75° over the horizon, three times the angle at which the bottom meets the water, and at least 15° off the surface there. Water can't go into the water it comes from.
- **Speed:** as fast as the spot goes through the water.
- **Kilos:** the spot's share of the push over that speed. Three bounds: no more momentum than the push, no more energy than the push's work, no more water than the spot pushes aside.
- **When:** it grows from 30 to 100° a second of turning (sideways and nose up together) and from 12 to 20° between bottom and way. No trigger, no named trick. A board that runs straight or trims has neither.
- **From where:** where the bottom comes out of the water that way, or at the board's edge. The first three stations from the tail make one sheet, the rest another.

`SPLASH.fan` in `boardSplash.ts`: the sheet opens by up to 0.55 rad to each side, its water has 0.45 to 1.1 of its speed, and the air stops it half as fast as single drops. `BOARD_LOOK.fan` in `BoardPieces.ts` (gone since both later versions draw a wall of their own): a closed foot, a rim drawn out into threads of 0.7 m, drops only from 0.3 to 1 s on.

**What it gives** (bench, kept seas; stored rides, a table moves the surfer; kilos from −0.15 to 0.8 s; the rest 0.3 s after the highest nose, about 0.45 s after the first water):

| Ride | thrown, kg, today / now | over the water, kg, today / now | height by length, m | closed (at 0.2 s) | highest, m | share of the push |
| --- | --- | --- | --- | --- | --- | --- |
| `stands` | 23.9 / 65.6 | 3.4 / 20.6 | 1.6 × 2.2 | 0.52 (0.69) | 1.6 | 0.83 |
| `holds` | 3.7 / 24.8 | 0.4 / 11.7 | 1.6 × 2.4 | 0.40 (0.58) | 2.0 | 0.52 |
| `fast1` | 5.3 / 30.0 | 1.3 / 15.4 | 1.6 × 2.0 | 0.53 (0.72) | 1.7 | 0.69 |
| `N-a3` | 8.0 / 56.4 | 2.8 / 39.7 | 2.2 × 2.3 | 0.72 (0.74) | 2.5 | 0.91 |
| `gturn` | 7.4 / 60.7 | 0.8 / 23.8 | 2.1 × 1.9 | 0.70 (0.69) | 2.6 | 0.76 |

- The lines were: 1.4 m in the softest and about 2.2 m in the sharpest, 2 m long, half closed and 8 kg over the water after 0.3 s. **Two are missed:** `holds` is 0.40 closed (0.58 at 0.2 s) and `gturn` is 1.9 m long (2.5 m at 0.5 s). In `holds` the push is only 40 to 230 N after the highest nose: the surfer is nearly weightless, so nothing new follows the first throw.
- The low turn before it stays as it is today: 9.8, 10.5, 8.9, 5.5 and 7.6 kg against 9.9, 11.6, 9.2, 5.8 and 8.0.
- **Ordinary riding** (60 stored rides on Big, 50 on Medium). Straight ahead (under 20° a second, tilted under 20°) 294 → 290 and 469 → 472 kg; one ride of 18 and one of 28 differ by more than 5 %. In hard turns (tilted 40° and more, over 60° a second) 1928 → 2718 and 3351 → 4536 kg.
- **Clip 11 turns faster than `stands`.** Its nose goes from highest to straight down in 0.48 s, about 280 to 375° a second. `stands` turns at 60 to 150° a second there, `holds` at 210 to 380, `fast1` at 140 to 450, `N-a3` at 300 to 410, `gturn` at 90 to 360. So the fan of `stands` rises before the board turns down, and not while it does.

### It comes out of the wave (28 December, order 34)

The owner: "one detail about the spray of the snap or any sharp turn, I see from the image that the water is not coming from the water. The spray a mass of water comes from the wave that is being displaced by the sharp and fast movement of the board in the water. This what should happen". Before, they had said yes to the amount: "Yes, this much". So the fan above stays as it is, and this comes under it.

**Why it floated.** Three things: the root was a level line along the board's axis at a mean height, as long as the few stations that throw; nothing left more slowly than 0.45 of the throw's speed, so a gap opened at the foot as soon as nothing followed; and each piece faded out within 15 cm over the water, which hid the very place where the two should meet.

**The rule**, for the snap and every sharp turn:

- **It begins in the wave.** The root is the line on the water over the pressed rail, from its first wet station to its last (`waterline` and `layRoot` in `boardSpray.ts`), as steep as the water there. Where the edge is not in the water nothing is born. (Taken where the bottom itself comes out of the water, the places of a deep tail lie close together: in one stored step 0.23 m for 0.74 m of pressed edge.)
- **It stays joined.** Beside what flies there is as much slow water again (`THROWN.foot`, `SPLASH.foot`), from the wave's own speed at the root to the slowest of the fan's, the more the slower. It has places of its own in a step, so the fan loses none.
- **The bounds hold with it.** The fan has 0.78 of the throw's speed on average, the slow water about 0.2, so together they stay under the push and its work; and they are never more than the spot pushes aside.
- **Its foot is the wave's own water** (`BOARD_LOOK.fan.glass`): closed and green up to about 0.1 m over the water, white from 0.5 m on or after half a second. Its lower end goes over into the wave.

**The water the hull pushes aside** (bench, the same five rides, from 0.15 s before the highest nose to the last water):

| Ride | pushed aside, kg | flies | at the foot | left for the bank | wet edge / root, m (middle values) |
| --- | --- | --- | --- | --- | --- |
| `stands` | 308 | 46 | 46 | 215 | 1.04 / 0.90 |
| `holds` | 310 | 22 | 22 | 265 | 1.48 / 0.88 |
| `fast1` | 166 | 26 | 26 | 114 | 0.89 / 0.76 |
| `N-a3` | 275 | 55 | 55 | 165 | 1.04 / 0.86 |
| `gturn` | 354 | 57 | 57 | 239 | 0.89 / 0.67 |

("Flies" counts the fan's sheets alone, so it is less than the table above, which has the jet and the blister too. The wet edge counts whole stations, the root goes from the middle of the first to the middle of the last.) What is left for the bank is drawn with `?grooveBank=on` ("The bank", below).

**The fan is still the one the owner said yes to:** over the water 0.3 s after the highest nose 21.1, 11.5, 16.0, 36.8 and 22.6 kg, against 20.6, 11.7, 15.4, 39.7 and 23.8.

### The law before it (28 December, until 13:40 UTC; replaced)

The next parts, up to "What was measured with the law of 27 December", describe a law that is no longer in the code. They stay for what was learned: how a pressed plate throws water, what our turns press with, and one wave whose told water does not fit its surface.

**What was missing.** The jet of part 4 is a planing hull's: its path runs along the surface. In the turn at the top the board is also pressed into the wall. Its nose is up, so the waterline runs across the bottom about 0.7 m from the tail, and the game's rule gave that only the flat board's low blister. The law of 27 December used the planing plate's formula for a path along the surface, so its water went along the wave's face or into it.

**The law** (`pressedSheet`, `growing` and `throwPressed` in `boardSpray.ts`). N is the push square to the bottom, V the speed into the water square to it, β the angle between bottom and surface, all at the waterline.

- The line where still water and bottom cross runs along the surface at W = V / sin β, whatever the plate does along itself.
- Seen from there the water comes in along the surface at W and leaves along the bottom at W. Over the still water that is 2 W cos(β/2), half of β off the surface, the way the bottom rises. It is multiplied by k, for the water that has risen before the line, and by the measured 0.8.
- The jet takes work with it, and that work is the push's: mass a second = 2 N V / speed². For a path along the surface this is the planing plate's N tan(τ/2) / U.
- How much of the push works for the front depends on `reach`, the speed of the wetted part's back edge along the surface over the front's. Solved for a flat plate at a small angle, without gravity (`growing-plate.mjs` beside this file):

| reach | 0 (pressed straight in) | 0.25 | 0.5 | 0.75 | 0.9 | 1 (steady planing) |
| --- | --- | --- | --- | --- | --- | --- |
| k | 1.33 | 1.31 | 1.27 | 1.20 | 1.12 | 1 |
| share of the work in the jet | 0.50 | 0.55 | 0.62 | 0.73 | 0.84 | 1 |

- Seen from the front the water comes at k W, so no pressure there is higher than ½ ρ (k W)². More of the push than that does not work for the front.
- A board is narrow: water under a pressed plate leaves over the edge that is nearest. So every wet spot gives its own push's work to the front, to a rail or to the tail, and only the front throws. Over the leading rail, where it lies under water, the layer on it has to be thrown too: more water, slower, mostly not at all.
- Between 5° and 15° it blends with the blister. A station's jet of part 4 keeps the share of its path that runs along the surface.

No number is fitted to a clip. Checks in `boardSpray.test.ts`: the plate's law for a path along the surface; the 20° wedge of Zhao and Faltinsen within 5 % (their force and highest pressure are quoted from memory); never more than the push's work or momentum; the same water on a wall as on the flat; the same water on two stored steps turned by 30, 60 and 90° about the vertical, and with the same level speed added to hull and water (to 1e-9); nothing new for a hull that runs along the surface.

**Where it stops being valid**

- Gravity is left out while the water runs up the bottom. Under about 2 m/s of W it counts.
- A narrow plate that travels fast leaves part of the work in its wake. With `reach` near 1 the kilos are an upper estimate, by up to about two.
- The "nearest edge" is a simple picture of the flow under a plate, not a solution.
- At very small β the formula gives a very fast, very thin film. The blend with the blister keeps it out.
- On the steep wall the hull's depth is told square to the wall (`BoardBody.spraySheets` turns it back). Where the wall's shape is only partly there, that is an approximation.

**What it gives** (28 December, bench, kept seas, Big waves; the turn's own water as `timing-water-ours.ts` finds it; seconds from the highest nose). The clips: first water +0.02 s, 40° over the horizon, 70° at the highest water, 5.4 m/s, 1.8 m or more after 0.3 s, 2.2 m or more at most, two thirds closed.

| Ride | Law | kg | first water, s | degrees over the horizon, first / highest | m/s over the water | kg over the water after 0.1 / 0.3 / 0.5 s | height at 0.3 s / most, m | drawn at 0.3 s, m² |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `land0` | today | 4.6 | +0.18 | 20 / 41 | 5.2 | 0.0 / 0.7 / 1.6 | 0.32 / 0.45 | 0.1 |
| `land0` | 27 Dec | 7.2 | +0.12 | 44 / 41 | 5.9 | 0.0 / 1.2 / 2.4 | 0.48 / 0.48 | 0.3 |
| `land0` | at gate 1 | 8.2 | +0.07 | 51 / 51 | 4.2 | 0.2 / 1.1 / 2.3 | 0.61 / 0.72 | 0.3 |
| `land0` | **new** | 6.6 | +0.07 | 51 / 51 | 4.8 | 0.2 / 1.1 / 2.3 | 0.63 / 0.76 | 0.3 |
| `land0` | whole | 26.0 | +0.02 | 65 / 65 | 4.0 | 1.5 / 7.4 / 9.6 | 0.77 / 0.89 | 4.9 |
| `land1` | today | 18.1 | +0.17 | 23 / 34 | 8.2 | 0.0 / 0.6 / 1.2 | 0.35 / 1.00 | 0.1 |
| `land1` | 27 Dec | 19.7 | +0.10 | 42 / 44 | 7.9 | 0.0 / 1.5 / 2.2 | 0.69 / 0.93 | 0.4 |
| `land1` | at gate 1 | 19.6 | +0.05 | 54 / 35 | 7.3 | 0.2 / 1.1 / 1.7 | 0.55 / 0.87 | 0.3 |
| `land1` | **new** | 18.9 | +0.05 | 54 / 34 | 7.6 | 0.2 / 1.0 / 1.7 | 0.57 / 0.90 | 0.3 |
| `land1` | whole | 52.1 | +0.02 | 64 / 35 | 5.3 | 1.8 / 6.9 / 9.2 | 0.78 / 0.82 | 5.0 |
| `mon2` | today | 4.3 | -0.10 | 73 / 73 | 2.5 | 0.5 / 0.3 / 0.4 | 0.71 / 0.73 | 0.1 |
| `mon2` | 27 Dec | 4.6 | -0.10 | 42 / 42 | 6.1 | 0.3 / 0.3 / 0.4 | 0.83 / 0.87 | 0.1 |
| `mon2` | at gate 1 | 12.9 | -0.10 | 68 / 46 | 3.3 | 0.7 / 0.6 / 0.9 | 0.98 / 1.07 | 0.4 |
| `mon2` | **new** | 4.5 | -0.10 | 68 / 46 | 3.4 | 0.7 / 0.6 / 0.8 | 1.00 / 1.37 | 0.3 |
| `mon2` | whole | 6.0 | +0.10 | 45 / 45 | 3.8 | 0.1 / 1.8 / 3.0 | 0.53 / 0.56 | 1.4 |
| `eown` | today | 2.0 | -0.13 | 58 / 58 | 2.1 | 0.2 / 0.1 / 0.1 | 0.86 / 0.91 | 0.0 |
| `eown` | 27 Dec | 3.4 | -0.13 | 38 / 38 | 5.4 | 0.4 / 0.1 / 0.1 | 0.82 / 0.86 | 0.0 |
| `eown` | at gate 1 | 2.0 | -0.13 | 53 / 53 | 2.6 | 0.3 / 0.2 / 0.1 | 0.81 / 0.85 | 0.1 |
| `eown` | **new** | 2.0 | -0.13 | 53 / 53 | 2.6 | 0.3 / 0.2 / 0.1 | 0.81 / 0.85 | 0.1 |
| `eown` | whole | 0.0 | – | – | – | – | – | – |
| `gturn` | today | 2.8 | +0.17 | 36 / 36 | 4.4 | 0.0 / 0.5 / 0.5 | 0.76 / 0.76 | 0.1 |
| `gturn` | 27 Dec | 5.4 | +0.12 | 51 / 49 | 5.9 | 0.0 / 1.0 / 1.3 | 1.11 / 1.28 | 0.4 |
| `gturn` | at gate 1 | 5.9 | +0.03 | 65 / 65 | 3.4 | 0.2 / 0.6 / 0.9 | 0.89 / 1.04 | 0.2 |
| `gturn` | **new** | 5.0 | +0.03 | 65 / 65 | 3.9 | 0.2 / 0.6 / 0.9 | 0.87 / 1.04 | 0.2 |
| `gturn` | whole | 42.9 | -0.15 | 24 / 54 | 5.0 | 1.7 / 5.4 / 10.3 | 1.16 / 1.34 | 3.8 |
| `fast1` | today | 2.6 | -0.15 | 42 / 43 | 4.2 | 2.0 / 1.4 / 0.7 | 1.13 / 1.27 | 0.3 |
| `fast1` | 27 Dec | 5.1 | -0.15 | 37 / 37 | 6.5 | 4.0 / 2.4 / 1.1 | 1.05 / 1.15 | 1.2 |
| `fast1` | at gate 1 | 2.8 | -0.15 | 34 / 36 | 4.5 | 2.6 / 1.6 / 0.7 | 0.83 / 0.89 | 0.6 |
| `fast1` | **new** | 2.7 | -0.15 | 34 / 37 | 4.6 | 2.5 / 1.6 / 0.7 | 0.84 / 0.90 | 0.6 |
| `fast1` | whole | 7.9 | -0.15 | 18 / 19 | 5.9 | 5.7 / 2.6 / 0.7 | 0.46 / 0.46 | 1.7 |
| `G2-all` | today | 3.7 | +0.20 | 44 / 44 | 4.0 | 0.0 / 0.3 / 1.1 | 0.72 / 0.82 | 0.0 |
| `G2-all` | 27 Dec | 12.1 | -0.12 | 46 / 48 | 6.5 | 0.1 / 1.0 / 2.6 | 1.16 / 1.22 | 0.7 |
| `G2-all` | at gate 1 | 9.3 | +0.05 | 54 / 54 | 3.0 | 0.4 / 0.7 / 1.8 | 0.70 / 0.77 | 0.3 |
| `G2-all` | **new** | 7.6 | +0.05 | 54 / 54 | 3.4 | 0.2 / 0.6 / 1.6 | 0.67 / 0.76 | 0.3 |
| `G2-all` | whole | 73.0 | -0.15 | 26 / 53 | 3.3 | 3.3 / 6.6 / 14.7 | 1.38 / 1.62 | 4.0 |
| `N-a2` | today | 4.3 | +0.33 | 28 / 54 | 3.4 | 0.0 / 0.0 / 0.8 | 1.10 / 1.23 | 0.0 |
| `N-a2` | 27 Dec | 5.5 | +0.15 | 42 / 42 | 4.5 | 0.0 / 0.2 / 1.0 | 0.58 / 1.11 | 0.1 |
| `N-a2` | at gate 1 | 8.3 | +0.08 | 41 / 34 | 4.1 | 0.1 / 0.8 / 1.8 | 0.55 / 0.81 | 0.7 |
| `N-a2` | **new** | 7.2 | +0.15 | 40 / 34 | 4.6 | 0.0 / 0.5 / 1.4 | 0.53 / 0.87 | 0.4 |
| `N-a2` | whole | 25.1 | -0.15 | 34 / 55 | 3.1 | 1.9 / 12.7 / 14.4 | 1.49 / 1.83 | 8.7 |
| `N-a3` | today | 5.7 | -0.07 | 58 / 54 | 3.1 | 0.7 / 1.8 / 3.1 | 1.05 / 1.16 | 0.5 |
| `N-a3` | 27 Dec | 14.1 | -0.15 | 56 / 54 | 6.3 | 0.9 / 2.1 / 2.9 | 1.22 / 1.38 | 1.4 |
| `N-a3` | at gate 1 | 15.6 | -0.15 | 67 / 65 | 3.6 | 1.3 / 3.3 / 3.9 | 1.22 / 1.22 | 2.1 |
| `N-a3` | **new** | 13.6 | -0.15 | 67 / 65 | 3.9 | 1.3 / 3.1 / 3.9 | 1.23 / 1.24 | 1.8 |
| `N-a3` | whole | 29.3 | -0.15 | 21 / 42 | 3.8 | 2.2 / 7.0 / 6.5 | 1.09 / 1.39 | 4.5 |

**Corrected on 28 December, 12:15 UTC.** The kilos over the water of the first version gave every sheet of a step the same share of its kilos. Now each sheet is weighed by itself, for `today`, `at gate 1` and **new**. It moves them by 0.6 kg at most (`N-a3` at gate 1 after 0.5 s: 4.6 → 3.9; `mon2` after 0.3 s: 0.9 → 0.6). The rows `27 Dec` and `whole` still have the old count. **new** is the law with the bound on the pressure below; `at gate 1` is without it. `mon2` goes from 12.9 to 4.5 kg mostly by the count's end: the turn's water is counted until it stops, and one standing spot at +0.65 s (163 kg/s for one step) had tied the next moves to it. From −0.15 to +0.6 s it goes from 8.0 to 7.6 kg.

`eown` leaves its stored way by 18 cm at +0.4 s. `land1`'s kilos run on to +0.80 s, into what comes after the turn. `whole` is the upper end: the whole push works for the front.

**What a snap must press with.** One body weight, 0.3 s, a wall of 60°, the bottom rising straight up the wall. Speed over the water / height over the place it left with the water itself rising at 3 m/s / kilos on our hull nose up (0.7 m wet) and rail up (waterline along the middle line):

| β | V 1 m/s | V 2 m/s | V 3 m/s |
| --- | --- | --- | --- |
| 20° | 5.7 / 3.6 m / 1.4 and 4.0 kg | 11.4 / 9.6 / 0.7 and 2.0 | 17.1 / 18.6 / 0.5 and 1.3 |
| 30° | 3.7 / 2.2 / 3.5 and 9.7 | 7.4 / 5.2 / 1.7 and 4.9 | 11.1 / 9.6 / 1.2 and 3.2 |
| 40° | 2.7 / 1.6 / 3.7 and 13.4 | 5.3 / 3.5 / 3.5 and 9.8 | 8.0 / 6.0 / 2.3 and 6.5 |
| 50° | 2.1 / 1.3 / 4.0 and 14.4 | 4.1 / 2.6 / 5.9 and 16.6 | 6.2 / 4.3 / 3.9 and 11.1 |
| 60° | 1.8 / 1.2 / 4.4 and 15.9 | 3.5 / 2.2 / 8.5 and 24.1 | 5.3 / 3.5 / 5.7 and 16.1 |

- Our snaps throw fast enough only at the highest nose itself (4.3 to 9.5 m/s without `fast1`). From 0.1 to 0.3 s after it their waterline goes in at 0.2 to 1.7 m/s, and the sheet leaves at 1 to 5 m/s.
- The push is there, but at the wrong place: the board turns about its waterline. In `land0` 0.2 s after the highest nose the tail goes in at 3.6 m/s and the waterline at 1.1.
- By then the bottom no longer rises up the wall but 30 to 45° to the side, so the water leaves at 15 to 35° over the horizon.

**The sheet.** What the pressed bottom throws is a thin sheet of its own, its root lying across the board where the waterline is. Its drops are 4 mm: 2.7 kg/m² hide what is behind them (`SPLASH.rail`), so it stands closed on less water. The pieces keep their size. How closed it is drawn where it leaves is worked out from its own kilos on its own square metre, whichever way it goes (`splashClosed`). Until then the height of the throw decided (`splashDense`), and a sheet of 4 to 6 kg/s that leaves a steep wall toward the beach counted as thrown flat along the water: it was drawn as single dots in rows. Kilos, speeds and directions are the same.

**The bound on the pressure (after gate 1, 28 December).** `eown` threw 27.4 kg before its turn, today's law 20.6. The 33 % came from one step, 0.68 s before the highest nose: one ninth of a patch stood nearly still over the water (0.4 cm/s square to the bottom), and its share of the push divided by that speed gave 363 kg/s. Water that comes at k W can't press harder than ½ ρ (k W)², so the push a spot works with ends there. With it `eown` throws 20.1 kg before its turn, and the other eight stored snaps change by 1 kg at most there. In the turn itself (0.15 s before the highest nose to 0.6 s after it) they lose 0 to 2 kg.

**One patch that stands alone** (seen in the film of `stands`, one of the stored rides on Big 1's seventh wave, 0.33 to 0.25 s before the highest nose: closed white high on the wall, 1.5 m over the rest of the splash). It is thrown 0.78 to 0.70 s before the highest nose, in the five steps 91 to 95 of the ride: 0.06, 0.16, 0.16, 0.09 and 0.05 kg, 0.52 kg in all. Without the new sheets of steps 90 to 97 the patch is gone and the rest of the splash is as it was.

- **Where and how.** The board still lies flat (its bottom 10 to 18° to the surface, rail 2 to 6°) and leans into the low turn. The water comes from the root line 0.5 to 0.8 m before the tail's end. That line stands nearly still over the water, 0.8 to 1.5 m/s, and the sheet leaves at 1.7 to 3.0 m/s along the surface. Upward it goes at 0.4 to 0.7 m/s while the water under it rises at 0.5 to 0.8. So it never flies: it lies on the wall, and the wall lifts it while the board runs on. That is why it comes alone.
- **The pressure.** In the steps 91 and 92 half of its kilos stand at the bound ½ ρ (k W)², in step 93 a fifth, later none.
- **The reading is right.** Square to the surface these spots are told −0.10 to +0.05 m/s and their depth grows by −0.08 to +0.06 (steps 90 to 96, slope 8 to 15°). Over the whole turn, on slopes up to 64°, the two agree within 0.18 m/s.
- **The cause: the law is outside its own range.** It leaves gravity out while the water runs up the bottom, which counts under about 2 m/s of W, and 94 to 100 % of the kilos of steps 91 to 93 come from such spots (step 95: 58 %).
- **A known small fault; nothing is built** (28 December). The cure would be the limit the leading rail already has, for the root line too: only the share 1 − 2 g h / W² of the water leaves (h how deep the spot lies under the surface). It fits no number. In `stands` it takes the five steps from 0.52 to 0.29 kg, but also the turn at the top from 7.0 to 4.7 kg of new water (`holds` 3.5 to 2.6, `N-a3` 6.9 to 5.4, `gturn` 4.7 to 3.6), because there many kilos leave slowly too.

**The price of the law** is 7 µs a step on the bench (1.5 for today's sheets) and about 12 kB of short-lived memory (3 for today's). Before its loops kept their buffers from step to step it was 45 to 56 µs and 50 kB; the result is the same to the last digit on 1831 stored steps.

**The price of the picture** (28 December, an M4 Pro; `stands` on Big; `snapSplash` on minus off, ms a picture). Two pages, one with the switch and one without, held the same moment and drew it in turn for two seconds each, six turns each, twice. Single pages one after the other differed by 2 to 4 ms by themselves and say nothing.

| from the highest nose | High, 2646×1718: a picture without | with minus without, both rounds | Medium, 1512×982: a picture without | with minus without, both rounds |
| --- | --- | --- | --- | --- |
| −1.6 s, riding | 14.7, 16.3 | +0.27, +0.35 | 6.5 | +0.03, +0.03 |
| −0.45 s, the low turn | 15.2, 16.5 | +0.12, +0.15 | 6.2 | 0.00, +0.08 |
| +0.1 s, the turn at the top | 16.0, 16.3 | +0.07, +0.15 | 7.5 | +0.07, −0.02 |
| +0.4 s, after its most water | 16.3, 16.5 | −0.07, −0.02 | 8.6 | +0.02, −0.03 |
| +0.9 s, after | 16.1, 16.3 | +0.07, +0.12 | 7.1 | +0.05, +0.03 |

`?grooveFold=out` costs nothing to be measured (single pairs −0.05 to +0.25 ms, most 0.00 to 0.03) and 0.01 ms on the processor. Not timed: a running game, births and flight of the pieces in the step itself, a computer with less power, and `gturn`, which has the most pieces alive.

### The angle in the picture

The clips' 40° at the first water and 70° at the highest are read in a picture, in which part of every sideways speed points at the camera or away from it. So the same is worked out for our sheets, for a camera on the beach that looks square at the wave. `still`: the camera stands. `along`: it moves with the board, as most clips are filmed. Over 90° would be backward; negative is downward or forward of the board, as said. Law of gate 1, seconds from the highest nose.

| Ride | first water | in space / still / along | highest water | in space / still / along |
| --- | --- | --- | --- | --- |
| `land0` | +0.07 | 51 / 65 / 51 | +0.07 | the same |
| `land1` | +0.05 | 54 / 68 / 44 | +0.80 | 35 / 67 / 71 |
| `mon2` | −0.10 | 68 / 75 / 9 | +0.02 | 46 / 51 / 89 |
| `eown` | −0.13 | 53 / 63 / −10 | −0.13 | the same |
| `gturn` | +0.03 | 65 / 69 / 57 | +0.03 | the same |
| `fast1` | −0.15 | 34 / 49 / −84 | −0.13 | 36 / 51 / −38 |
| `G2-all` | +0.05 | 54 / 74 / 45 | +0.05 | the same |
| `N-a2` | +0.08 | 41 / 83 / 27 | +0.67 | 34 / 84 / 88 |
| `N-a3` | −0.15 | 67 / 75 / 20 | −0.12 | 65 / 77 / 16 |

- Before a still camera the first water leaves at 49 to 83° (clips 40°) and the highest at 51 to 84° (clips 70°). Before one that moves along the numbers scatter from −84 to 89°, because our board still rises fast along the wall when the first water leaves.
- So the angle in the picture is no longer what is missing. The speed and the kilos are.
- Whether a clip's camera stands or moves along is not told in the table of the moves' water, so no one number decides.

### May the law stay in ordinary riding? The line, written before the rides (28 December, 11:15 UTC)

The splash of the hard turn has the owner's yes, so there today's law is the measure.

- **Rides:** sea 1, the time map's ten hands, today's address: 5 wave periods on Big and 7 on Medium, 30 and 20 rides as on 27 December. Both laws read the same ride at every step.
- **Numbers**, today against new: kilos thrown; of them the kilos that are over the sea's surface 0.3 s after they left; the highest water (the height over the place it left that 5 of 100 kilos reach). For each whole ride from the stand to the fall or the end, and for each turn.
- **A turn** is every low turn (0.5 s before its moment to 0.6 s after it), turn at the top (−0.15 to +0.6 s) and cutback (0 to 1.0 s) that the time map finds in a ride, whatever its hand was meant for. It is a hard one if today's law throws 5 kg or more in it. As a second look, so that no hand is left out: every stretch in which today's law throws 10 kg/s or more (gaps up to 0.15 s closed) with 2 kg or more in all.
- **Line:** in the sum over all rides, and in the sum over all hard turns, each of the three numbers changes by 10 % at most (the highest water: its mean), on Big and on Medium each. No hard turn, and no such stretch, loses more than a quarter of today's kilos over the water at 0.3 s.
- These waves are not used to change the law.

**The count (28 December, 12:00 UTC; law with the bound).** All 60 rides that were stored on Big (six waves) and all 50 on Medium were counted; the 30 rides of the line on Big are the first three waves.

| | thrown, kg | over the water 0.3 s later | highest water | hard turns | thrown in them, kg | over the water in them | hard turns that lose over a quarter | stretches that lose over a quarter |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| line | ±10 % | ±10 % | ±10 % | | ±10 % | ±10 % | 0 | 0 |
| Big, 30 rides | 4634 → 4477 (−3 %) | −5 % | −1 % | 14 | 964 → 941 (−2 %) | −5 % | 0 | **3** |
| Big, 60 rides | 9048 → 8802 (−3 %) | −4 % | −1 % | 32 | 1933 → 1905 (−1 %) | −5 % | 0 | **4 of 87** |
| Medium, 50 rides | 9706 → 9328 (−4 %) | −7 % | −1 % | 30 | 1974 → 1904 (−4 %) | −7 % | 0 | 0 of 75 |

**The line is met for the sums and for every hard turn** (each number within 10 %, no hard turn loses more than a quarter), on Big and on Medium. **One part is missed**, on Big: four of 87 stretches outside the hard turns lose more than a quarter of the water over the surface. The orchestration accepted them as they stand (28 December).

| Hand, wave | seconds of the sea | thrown, kg | over the water after 0.3 s, kg |
| --- | --- | --- | --- |
| `top-0.6-20`, 1 | 49.47 to 50.62 (4.1 s after the stand) | 46.4 → 30.6 | 15.97 → 9.66 |
| `pump`, 1 | 49.35 to 50.35 | 27.6 → 19.9 | 10.08 → 6.84 |
| `top-0.3-20`, 8 | 107.98 to 108.23 | 6.7 → 3.7 | 0.23 → 0.10 |
| `pump`, 3 | 61.57 to 61.73 | 2.9 → 2.5 | 0.54 → 0.39 |

- **What the hull does then.** In the two large ones the board runs at 6 to 7 m/s on a wave that carries it up, leaned 14 to 28°, in no turn of the time map. The law reads it as sinking into the water at 0.55 to 0.85 m/s, takes that share of the jet out of the planing part and gives it to the pressed front, which throws nothing at so small an angle. The hull's depth does not grow in that time. So it is no sinking.
- **Open question:** the water's speed told to the hull there is not the surface's own. See the next heading.
- To take the sinking from the growth of the depth and not from the two speeds was proposed and is not to be built now. It would have to be judged on other waves than these.

### Open question: the told water and the moving surface don't belong together on one wave

Where a spot of the hull is under water, the water's speed over it square to the surface must be the growth of its depth square to the surface (the depth straight up × the cosine of the slope). In two stored rides on one wave it is not. Sea 1, Big, wave 1; means over the wet spots; x and z in the sea's own metres.

| Ride | second of the sea | place x, z | slope | water told, square to the surface, m/s | surface over the board, m/s | apart, m/s |
| --- | --- | --- | --- | --- | --- | --- |
| `top-0.6-20` | 49.10 | 91.4, −179.3 | 12° | 1.38 | 1.33 | 0.05 |
| | 49.52 | 88.7, −178.8 | 19° | 2.52 | 2.12 | 0.39 |
| | 49.78 | 87.1, −177.9 | 20° | 2.91 | 2.32 | 0.59 |
| | 50.05 | 85.5, −176.7 | 21° | 3.07 | 2.39 | 0.68 |
| | 50.32 | 84.2, −175.2 | 21° | 3.11 | 2.40 | 0.71 |
| | 51.10 | 81.7, −168.8 | 19° | 2.67 | 2.25 | 0.43 |
| | 51.77 | 79.3, −162.8 | 13° | 1.68 | 1.63 | 0.06 |
| `pump` | 49.45 | 88.4, −178.4 | 16° | 2.05 | 1.82 | 0.22 |
| | 49.85 | 85.9, −177.3 | 20° | 2.90 | 2.32 | 0.57 |
| | 50.25 | 83.5, −176.1 | 20° | 3.13 | 2.32 | 0.80 |

- Earlier and later in the same ride (47.0 to 49.1 s and from 51.8 s) the two agree within 0.06 m/s.
- The steep wall alone is not the cause. `stands` (Big 1, wave 7) and `holds` ride on it, on slopes up to 64° and 71°, and agree within 0.18 and 0.09 m/s.
- It matters beyond the splash: the same told speed goes into the water's push on the hull. What it does to the ride is not worked out.
- Not looked for: the cause, and other waves with the same gap.

### What was measured with the law of 27 December

That law took the push N, the speed U and the angle τ between bottom and path: N tan(τ/2) / U at 2 U cos(τ/2), 8° off the bottom's plane, wherever a leading rail lay under water. Everything below was measured with it.

**What holds**

- The ride. The law reads the hull once more, for the splash alone. Ten rides on Big waves, sea 1, 4984 steps, are the same in every number.
- The order of the moves. In the stored snaps, all on Big waves, the turn at the top throws more in `land0`, `land1`, `mon2`, `eown` and in the snap with much push of sea 2 by one law, with no number changed between them. `fast1`, whose board leaves the water, throws nothing in the turn itself.
- The momentum. At most 0.53 of the hull's push in the turn at the top; the cap is the push.
- The ordinary ride. 30 rides on Big and 20 on Medium waves, sea 1, with the final law: the kilos of whole rides change by −3 to +8 %, the height they are thrown to by −6 to 0 %. Of the single moves two miss 10 %, both on Medium and one example each: a cutback with 11 % more kilos, and a turn at the top with 33 % more kilos, thrown 12 % lower.

| Turn at the top | kg | first water, s from the highest nose | height after 0.3 s, m | highest, m | leaves at, of the board from the tail |
| --- | --- | --- | --- | --- | --- |
| the clips (57 turns, 38 clips) | not to be seen | +0.02 | 1.8 or more | 2.2 or more | 0.10 |
| `land0` | 3.7 → 6.8 | +0.20 → +0.12 | 0.28 → 0.48 | 0.38 → 0.49 | 0.30 → 0.19 |
| `land1` | 14.2 → 17.4 | +0.18 → +0.10 | 0.33 → 0.68 | 0.79 → 0.75 | 0.33 → 0.18 |
| `mon2` | 4.3 → 4.6 | −0.10 → −0.10 | 0.71 → 0.84 | 0.73 → 0.88 | 0.44 → 0.33 |
| `eown` | 1.8 → 3.6 | −0.10 → −0.13 | 0.72 → 0.81 | 0.72 → 0.85 | 0.56 → 0.28 |
| the snap with much push, sea 2 | 2.8 → 5.4 | +0.17 → +0.12 | 0.76 → 1.11 | 0.76 → 1.28 | 0.40 → 0.19 |

**What misses its line**

- **The driven board.** A board led along clip 53's and 54's motion on a 60° wall was to give the clips' water within the readers' error. The clips tell neither the water's rise, the push, the tilt nor the trim, so 72 mixtures of them were tried. Clip 53's far still point is gone in 8 of its 15 pictures, and its last camera way is held there. The best has 9 of 16 numbers within the error, and so has the best with today's law. Times and speeds fit; the height is about half (1.2 and 1.3 m), and 0.14 and 0.26 of it is closed after 0.3 s instead of 0.5 to 0.8.
- **Our snaps' water stays about half as high as the clips'.** The cause is mostly the motion: at our highest nose the tail's bottom is only 14 to 33° to its path, so little of the push becomes spray. The push itself is there: from 0.05 s before `land0`'s highest nose to 0.40 s after it the water presses on the bottom with 0.67 body weights on the mean, which is 0.30 body weights × seconds (220 N s); `land1` 0.56 on the mean, 0.25 body weights × seconds. At 45° to its path the same bottom would throw about 18 kg with that, and it throws 5. The law was not bent to hide that. A better snap throws more by the same law, as sea 2's shows.

**Where the water is lost between the law and the picture** (27 December, counted on the bench from 0.35 s before the highest nose to 0.60 s after it; `gturn` is the snap with much push of sea 2)

| Station | `land0`, today → new | `gturn`, today → new |
| --- | --- | --- |
| thrown by the law, kg | 12.5 → 16.5 | 9.9 → 14.0 |
| lost at the births (160 a step, 8192 places) | none | none |
| over the wave's surface 0.1 s after leaving: way up, turn | 38, 47 % → 36, 35 % | 56, 32 % → 50, 21 % |
| over the water 0.3 s after the highest nose, kg | 2.2 → 2.3 | 1.3 → 1.5 |
| drawn at all, of the pieces then in the air | 244 of 313 → 341 of 405 | 184 of 229 → 253 of 286 |
| circles drawn for the turn's water, m² (its kilos would hide 2.1 → 3.3 and 1.5 → 2.7) | 0.30 → 3.92 | 0.39 → 3.46 |

- The page that plays stored rides hands every row over: its living pieces are within 4 % of the bench's from 0.75 s on (`gturn`). Its pictures show what the game draws.
- The drawing's part is repaired behind the switch (`SPLASH.rail.film`, `SPLASH_FILM`): a film under 4 to 8 mm thrown upward keeps its pieces' size, and all of them open into drops. It also changes ordinary riding: the same kilos up to the turn at the top, but 41 to 57 % more drawn area (four stored rides).
- The large loss is the wave's face. Drawn perfectly, the water in the air 0.3 to 0.5 s after the highest nose would hide 0.4 to 0.8 m². The clips' walls: 2.4 m high, 2.8 m long, two thirds closed.

**Why it goes under the face: the direction.** The same births, moved up along the wall so that the board's middle stands at 0.55, 0.75 and 0.90 of it at the highest nose (today 0.65 in `land0` and 0.36 in `gturn`; its nose 1.04 and 0.67), each with its speed over the water unchanged and the water's own flow of its new place. A piece that has come out of the water and goes under again is gone. Kilos over the water after 0.1 / 0.3 / 0.5 s, how high the highest tenth stands over the crest line at 0.5 s, and what 4 mm drops hide then:

| Births | `land0`, 16.1 kg | `gturn`, 14.0 kg |
| --- | --- | --- |
| as they are | 1.6 / 1.4 / 2.0 kg, 0.2 m, 0.6 m² | 1.2 / 1.2 / 1.4 kg, 0.7 m, 0.4 m² |
| at 0.55 | 1.5 / 1.3 / 1.9 kg, 0.0 m, 0.5 m² | 1.2 / 1.9 / 2.4 kg, 0.7 m, 0.7 m² |
| at 0.75 | 1.8 / 1.8 / 2.4 kg, 0.3 m, 0.7 m² | 1.8 / 3.0 / 3.1 kg, 1.1 m, 1.0 m² |
| at 0.90 | 2.3 / 2.4 / 2.8 kg, 0.4 m, 0.8 m² | 3.0 / 4.0 / 3.9 kg, 1.3 m, 1.2 m² |
| at 0.75, push × 1.5 (kilos only) | 2.7 / 2.7 / 3.5 kg, 0.3 m, 0.9 m² | 2.7 / 4.4 / 4.6 kg, 1.1 m, 1.4 m² |
| at 0.75, thrown at 5.4 m/s or more, same direction | 3.1 / 3.3 / 4.0 kg, 0.3 m, 1.1 m² | 3.0 / 3.7 / 4.0 kg, 1.1 m, 1.2 m² |
| at 0.75, 45° off the face, same speed | 3.6 / 3.3 / 4.7 kg, 0.6 m, 1.1 m² | 5.0 / 6.9 / 8.1 kg, 1.4 m, 1.9 m² |
| at 0.75, both | 7.7 / 7.7 / 8.1 kg, 0.8 m, 1.7 m² | 8.1 / 9.8 / 10.4 kg, 1.4 m, 2.4 m² |

- No height on the wall makes the wall of water stand. Higher helps `gturn` (about twice to three times the kilos), `land0` little.
- The direction is the larger fault, the speed the smaller one. In the turn the sheet leaves at −1° (`land0`) and −10° (`gturn`) to the wave's face, so along it or into it, at 3.6 and 4.6 m/s over the water. The clips' water leaves at 5.4 m/s from a tenth of the board and stands 1.5 m or more after 0.3 s. Turned to 45°, the same water brings 2.3 to 2.6 times the kilos over the face in `gturn` and 1.8 to 2.0 times in `land0`; the clips' speed alone (taken as speed over the water, which the clips don't tell) 1.2 to 1.3 and 1.7 to 1.8 times. So `gturn` names the direction clearly, `land0` both about equally, and only both together come near the clips.
- The bottom itself is raised by 20° and 9° toward the side the water goes to, so the sheet does not follow it. The formula takes the path as steady along the surface; here the board is also pressed into the wall. A plate that sinks drives its wetted edge outward faster than it travels, and its jet follows the plate: the law of 28 December, above.

**The pictures** (`gturn`, High, today beside new, the game's camera and from the channel). Running straight after the stand, today shows almost nothing beside the board and the new one a fan of drops on both sides, with a few soft round puffs close to the board. In the hard low turn the two are nearly the same. In the turn at the top there is still no wall of water: a few more drops at the tail. So the switch does not do yet what it was made for.

**The price** was not measured with that law. The most pieces alive at once went from 2853 to 3596 in `gturn` (the most of a hard turn before: 2151). The price of the law of 28 December stands above.

**Not known.** How wide the clips' walls are in depth, and so their kilos: a side view gives height and length only.

## The spray made of the wave's foam (`?snapSplash=foam`; in the owner’s game since 28 December 2026)

The owner, after the drawn wall of the section above: "use that direction you calculated by put the foam textures of the wave. That foam and the direction you are defining will blend well into the wave", then "there is a Y axis expansion but it is missing the X axis. this is a 3d movement and calculation", and of the two versions "The wave's own foam". So this is the chosen one, and the drawn wall (`?snapSplash=on`) is parked and still works. Only on the Canyon, and only with `boardSplash=engine`. Putting it into the game is a question of its own.

**What it takes over and what it adds.** Where the water leaves, when, how much and how fast is the law above (`SnapSheet`, `fanSpeed`), with one addition: a slow board throws no wall (below). `src/wave/snapFoam.ts` turns each step's water into pieces of loose foam, `foamBoard.ts` flies them, and `SnapFoamPieces.ts` draws them with the breaking wave's own forms, pixel program and light. No body of foam is worked out: they are single particles, each on a throw of its own, and what comes down lies on the wave as foam. There are 16,384 places while the switch is on, twice today's.

- **Three axes.** Each piece has its own way in the fan (`snapFan.ts`): along the bottom, to both sides of it, and along the board's edge. In a sharp snap the bottom stands at 70 to 80°. The shared fan stops at 80° over the horizon, so all of that water went to one side and stood as a column. There, and only there, the fan opens past the vertical, 31° to the deck's side.
- **Closed below, torn above.** Up to half of the top's speed the pieces are a whole. Over that they leave in threads with holes along the flight, and each tears into fine drops at a time of its own.
- **Off the surfer and the board.** A piece near the trunk, the board or a leg gets smaller until it fits. A sharp snap's pieces keep off the arms too, because the back arm reaches into that water.

### How a throw begins and ends

- **Only a fast bottom throws** (`THROWN.fast`, for the drawn wall too). The law counted kilos alone, and the same push gives the more kilos the slower the bottom goes through the water. So a ride straight on, its stick never touched, threw 67 kg in the last 0.9 s before its fall, up to 126 kg/s at 1.2 to 3.0 m/s: the wall of a snap from a board that only stalled. The owner's rule is "the sharp and fast movement of the board in the water". Now the water that leaves has to have 3.3 m/s in the mean; under 3.0 m/s it stays today's drops, and between the two it goes over. The two numbers are laid between that stall and the slowest throws whose look was accepted: the calm turn has 3.32 m/s at 790, the last of its accepted pictures, and `N-a3` never less than 3.36. The calm turn's tail after 790 loses its wall (57 kg/s at 2.82 m/s at 796) and goes on as today's drops.
- **Today's drops go over into the wall.** From the first gram of pressed water today's spray stopped, and the wall's own pieces came some steps later: 43 a step, then 0, 0, 0, 5 and 27. Now the water that no pressed bottom throws still flies as today, the less the more of the wall stands (`SnapFoam.stands`: 0 as the throw begins, 1 from 28 kg/s on), and where the wall stands whole every piece is the wall's. `gturn` as its throw begins: 86, 35, 34, 41, 70, 134 pieces a step. In the steps of `gturn`, the calm turn and a 90 s ride that press water with the surfer standing, none is without a piece.
- **With the places nearly gone the wall keeps its kilos.** From 92 % of the places on fewer pieces are born. All of them were made larger so that they covered as much as the missing ones, and weighed 71 kg for the 53 kg of the law (`N-a3`'s stored step, 24 steps of it). Now the threads stay as they are and only the body's grow, by as much as the missing kilos ask: 56 kg, and 54 with places enough.
- **Every program is drawn once behind the loading picture.** The one that counts the foam for the light was missing there and was built in the middle of the first throw.

### A sharp snap's water covers by its weight

Drawn as whole foam, the threads of a sharp snap showed a quarter of the water they stand for, and `gturn` was full of holes where clip 49 is closed. The size of the wall was about right: 1.7 to 1.9 m wide, as in the clip.

**The law.** `m` kilos of water in drops `d` wide hide `1.5 m / (1000 d)` square metres. The drops begin 1.5 mm wide and grow in the mean as the fine ones are lost: `d = 1.5 mm + 55 mm × age²`, age in seconds.

**What the fit rests on.** The two numbers are fitted once, to one clip (49) at three moments (26.20, 26.40 and 26.55 s), whose whole dome is 0.95, 0.84 and 0.65 closed. Two numbers for three values: it says little more than that those three can be met. No other clip has been held against it. With one width for all ages (5.4 mm) the first two moments fitted and the third stayed 0.82 closed, where the clip has 0.65; so the drops grow. The growth stands for whatever thins the water, not for a measured size of drops.

**The mark.** What a bottom throws that is steep enough for the fan to open past the vertical carries a mark (`SPLASH_STEEP`), and only marked pieces cover by the law. **This is a gate, not physics.** The law would hold for every turn, but the calm turn's look already had the owner's "Yes, like this", so nothing in it may change. A turn just under the limit is therefore drawn in the older way and one just over it in the new. The mark is set for each step of the ride, so a turn that crosses the limit has both kinds in the air at once.

**The patches.** Pieces of one thread stand only about 5 cm apart. Each drawn with its own share of the water gave a rain of dots, so a few carry the water of all: a piece becomes a patch with the chance of its kilos over 0.05 kg, 0.05 to 0.14 s after it left. The rest are the wave's own spray round them. A patch is a clump of the wave's foam, 2.2 times as long as wide, along its way or up to 0.2 rad off it, and grows to a radius of 0.2 m. A mask of streaks along its way keeps just the share of it that the law asks for, at most 0.7, and its rim opens first. So one patch alone has holes and no outline, and several over each other close. Thin streaks are darker and bluer than thick ones.

**Lone patches.** The few pieces thrown ahead of the body hung in the air as closed tufts. Around them are 0.5 to 2.6 kg of water in a cubic metre, in the body 5 to 30. The room that already counts the foam for the light counts that water as well, and a patch with less than 3 kg round it covers less, down to a fifth.

### What it gives

Closed share of the wall over the crest, in its top, middle and lowest third:

| Moment | clip 49 | before (520f6e166) | now |
| --- | --- | --- | --- |
| 26.20 s / `gturn` 0103 | 0.97 / 0.96 / 0.92 | 0.13 / 0.44 / 0.90 | 0.72 / 0.92 / 0.94 |
| 26.40 s / `gturn` 0109 | 0.86 / 0.79 / 0.83 | 0.15 / 0.56 / 0.81 | 0.71 / 0.89 / 0.83 |
| 26.55 s / `gturn` 0115 | 0.63 / 0.55 / 0.76 | 0.13 / 0.52 / 0.71 | 0.61 / 0.77 / 0.68 |

The moments are paired by the wall's age, and the boxes were laid by eye. The top at the first moment stays more open than the clip's (0.72 for 0.97), and the middle at the last more closed (0.77 for 0.55).

| | `gturn` (sharp, Big) | `N-a3` (sharp) | the calm turn back |
| --- | --- | --- | --- |
| most pieces alive | 6,450 | 6,047 | 9,927 |
| born a second, at the most | 12,300 | 12,200 | 9,300 |
| highest over the water in the pictures looked at, m | 2.8 (0121) | 2.8 (0130) | 1.1 (760) |
| water over the crest, kg | 15.6, 20.1, 21.4 (0103, 0109, 0115) | 5.3, 10.4, 12.4 (0106, 0112, 0118) | |
| most momentum taken, of the board's push | 0.95 | 0.95 | 0.95 |

- **`N-a3` stays looser than `gturn`:** three tufts with gaps between them, because it throws less water while the board sweeps round. Closing it would take more water than the law gives.
- **The calm turn** (745, 760, 778, three cameras) is the picture it was before the cover law: six of nine pictures differ in no pixel, the others in at most 0.015 % of theirs. Its lower half is 0.92 to 0.98 closed at 733 to 766, its upper half 0.62 to 0.89.
- **After the four changes above** the same moments were taken again from the game's camera and held against the version before them (share of the picture's points that differ by more than 16 of 256): the calm turn 742 to 790 none, 733 to 739 at most 0.001 %; `gturn` 0103 to 0121 at most 0.002 %, as its throw begins up to 0.22 %, after the fall up to 0.04 %; `N-a3` at most 0.083 %. No difference can be seen in them side by side. Only the calm turn's last 0.12 s before the fall (793 to 799) look different: today's puffs lie over the front foot and the middle of the board, as they do in the game without the switch.
- **The ride** is the same in every digit with the switch and without: Big (sea 1) and Medium (sea 2), 3,125 stored lines of rides, of which only the two in each file that name the switches differ. "Less" (Settings) gives a smaller wall, equally closed: at most 4,179 pieces, 0.55 m high.

### With the bank and the closed fold (`grooveBank=on&grooveFold=out`)

Looked at in the joined version, `gturn` 0091 to 0103 and the calm turn 745 to 778, near and from the game's camera. The foot of the spray stands clear of the swelling, so no piece's start was lifted. By the bank's bare law up to 320 of 452 pieces younger than 0.05 s would be inside it (778), by 8 cm. The drawing keeps the bank flat up to 3 cm beside the rail and full only from 20 cm on, and there the water has risen over it: drawn, it covers none of them at 745, 760 and in `gturn`, and 5 of 452 at 778, by about 1 cm. (How far a piece is from the rail was estimated from the newest pieces.) Earlier in `gturn`, at 0079, 54 of 592 start under it, by 3 cm in the middle.

### Without the switch

The programs that fly and draw the board's pieces have the old text again, to the letter (compared with main at 892260b2b, with the steep wall and without), and as many pieces are born from as many places. One thing is different: a row of the splash's snapshot holds up to four sheets of 43 numbers instead of two of 38, so the snapshot the ride hands to the page is 30 KB instead of 15.

The older drawing of the thrown water as a fan (`BOARD_LOOK.fan`) is gone from the pieces' program: since both versions draw their own wall nobody asked for it.

### The price

Picture time the spray adds, in ms (the middle of 100 pairs, drawn in turn with and without it on an otherwise idle machine; picture 2646 × 1718):

| Moment | High, game's camera | High, near | Medium, game's camera | Medium, near |
| --- | --- | --- | --- | --- |
| `gturn` 0091 | 0.00 | 0.12 | 0.00 | 0.05 |
| `gturn` 0103 | −0.30 | 0.48 | −0.17 | 0.10 |
| `gturn` 0109 | 0.10 | 0.98 | −0.07 | 0.38 |
| `gturn` 0115 | 0.22 | 0.98 | 0.07 | 0.45 |
| `N-a3` 0112 | 0.08 | 0.57 | −0.05 | 0.12 |
| `N-a3` 0118 | 0.28 | 1.08 | 0.07 | −0.12 |
| calm turn 733 / 760 / 778 | 0.20 / 0.15 / 0.30 | | 0.08 / 0.05 / 0.10 | |

- The middle half of the pairs spreads by about 0.3 to 0.4 ms to each side, so less than about 0.3 ms can't be told from nothing.
- The line was 1 ms on High. From the game's camera it holds easily. From the near camera High is at the line for the few tenths of a second in which the patches are largest, and `N-a3` 0118 is just over it.
- `gturn` is on Big with the crest breaking beside the snap, so it is also the case of a breaking crest.
- The flight of all 16,384 places takes about 0.005 ms a step, as much as half of them. The births take 0.1 ms of the processor in a step (0.2 at most in 95 of 100).
- A patch works out its mask before it reads the foam's sheets, so its holes cost no reading of them.

### Tried and gone

- **Every piece with its own share of the water, as flecks.** It looked like the noise of a television; with larger flecks like confetti. The water has to sit on few places.
- **Only one of the two halves.** All the water without the law gave 0.16 / 0.54 / 0.89 at the first moment, the law without all the water 0.09 / 0.24 / 0.63. Neither closes the top.
- **Patches with an even edge.** Fresh ones showed as squares and feathers. The rim now opens first, and no patch is more than 0.7 closed.
- **Shade by darkening the white.** It turned brownish, and shading the sun and sky had no effect, because the wave's light evens its own brightness out. So the finished light is mixed with a blue-grey.
- **All patches exactly along their way.** They stood like a comb.

### What is not known

- Whether the law of the drops holds for any clip but 49.
- How deep the clips' walls are, and so their kilos. A side view does not tell.
- How a turn looks that stays near the mark's limit for long. I filmed none.

## The bank (`?grooveBank=on`; in the owner’s game since 28 December 2026)

The owner: "The spray a mass of water comes from the wave that is being displaced by the sharp and fast movement of the board in the water." A hard turn pushes far more water aside than it throws ("It comes out of the wave", above). What does not fly stands up beside the board for a moment, as a low shoulder of the wave's own dark water on the outside of the curve, and the thrown wall rises out of it. It needs `boardGroove=on` and the Canyon. Its amount takes off what flies with `boardSplash=engine`; without that switch it takes off what the ride's spray says.

**What is drawn.** The sea's own surface, higher by the bank: same material, no colour and no foam of its own, lit by its slope.

- Its crest lies on the outer edge of the groove, where the wall's foot stands. The inner side runs down into the groove over 0.2 m, the outer side out over 1 to 2.5 m.
- It rises along the hull as the edge passes, with the square of the share of water that the stations ahead have pushed aside. So it is full at the tail and leaves the front foot free.
- It sinks by spreading, and goes outward with the edge of the groove.

**The law** (`GROOVE_BANK`, `pushed`, `pile` and `grooveBank` in `src/wave/boardGroove.ts`).

- *Water:* every wet spot of the bottom pushes its area times its speed into the water. The section of the bank, m², is that sum less what flies and what stands at the wall's foot, over the speed along the path (at least 2 m/s), at most 0.35 m².
- *Which side:* where the bottom pushes. A board tilted by less than about 7° has no bank, one tilted by more than 24° all of it.
- *Height:* 0.6 of the root of the section, at most 0.30 m. Its outer side is (1 + s) e^−s.
- *Time:* the length of the outer side grows by 0.65 m/s and half of the water is left after 0.55 s. Both come from linear waves worked out in the slice: a heap this small runs apart as waves, and what stays near is gone in about a second.
- *Beyond a bend* a metre of the path is more than a metre of the bank, so the section is divided by that (0.7 to 3).

**Numbers** (bench, stored rides through the game's own `BoardGroove`, with the throw's law of 28 December, 16:53 UTC; the five turns from 0.15 s before the highest nose to 0.8 s after, the calm turn over its 1.4 s, the low turn before it over 2.4 s; heights at the tail's place):

| Ride | height after 0 / 0.1 / 0.3 / 0.5 / 1 s, usual, m | highest, m | litres a metre, usual / most | pushed aside, kg | flies + foot + bank, kg | of it |
| --- | --- | --- | --- | --- | --- | --- |
| calm turn | 0.16 / 0.12 / 0.06 / 0.03 / 0 | 0.22 / 0.16 / 0.09 / 0.05 / 0 | 75 / 129 | 851 | 170 + 95 + 679 | 111 % |
| low turn | 0.11 / 0.07 / 0.03 / 0.02 / 0 | 0.13 / 0.09 / 0.04 / 0.02 / 0 | 34 / 48 | 568 | 80 + 0 + 422 | 88 % |
| `stands` | 0.13 / 0.08 / 0.04 / 0.02 / 0 | 0.17 / 0.13 / 0.07 / 0.04 / 0 | 45 / 83 | 328 | 70 + 51 + 230 | 107 % |
| `holds` | 0.07 / 0.04 / 0.02 / 0.01 / 0 | 0.13 / 0.09 / 0.04 / 0.02 / 0 | 15 / 48 | 260 | 14 + 11 + 155 | 69 % |
| `fast1` | 0.01 / 0 / 0 / 0 / 0 | 0.13 / 0.09 / 0.04 / 0.02 / 0 | 2 / 49 | 64 | 10 + 8 + 30 | 74 % |
| `N-a3` | 0.05 / 0.03 / 0.01 / 0.01 / 0 | 0.13 / 0.09 / 0.04 / 0.02 / 0 | 11 / 49 | 204 | 45 + 44 + 58 | 72 % |
| `gturn` | 0.10 / 0.07 / 0.03 / 0.02 / 0 | 0.15 / 0.11 / 0.05 / 0.03 / 0 | 31 / 64 | 355 | 58 + 55 + 206 | 90 % |

- **Three turns miss the 20 %** (`holds`, `fast1`, `N-a3`). There the board lies flat for a part of the time: 124, 25 and 66 kg go down and to both sides, not to one. That water is left out of the picture; with it the three come to 117, 114 and 104 %.
- The sum may pass 100 %: the bank is measured along its own crest, which moves outward while the groove widens.
- Ahead of the tail the bank is lower: 0.10 m at 0.36 m, 0.07 m at 0.5 m, 0.05 m at 0.6 m (calm turn and `stands`, usual). The thrown water's feet reach that far.

**When the board comes up out of the water** the bank beside it sinks within 0.15 s and does not go with the board; where the board comes down it begins at nothing. On the crest, where the path folds, the bank fades out as the groove does (`?grooveFold=out`).

**The picture.** Only the points of the sea work the bank out, and hand its slope to the pixels. Worked out by the pixels it drew thin double lines in `gturn`, because a pixel looks at a few pieces of the groove only. A piece cut off at a fold keeps its bank: the fold is on the inner side, the bank on the outer. The thrown water's feet are laid on the water without the bank (`surfaceAt` does not know it), so the bank covers their lowest part: that is why the white seems to rise out of it. At the front end, where the bank is low, a foot can stand before the crest, and a small dark gap opens between two feet (calm turn, seen from 3 m).

**What changes with the switch off:** nothing. The programs' text, their uniforms and the packed slices are byte for byte the same (17 programs, 814 steps of three rides). And the ride's digits do not hang on it: 24 rides (7902 steps, 6 of them held and 18 fallen, half from the stand and half with paddling and pop-up) with and without the switch are the same to the bit, the board, the drawn surfer and the whole water's state (`scripts/groove-ride-check.ts`, one process an arm).

**The price** (High, a window of 1323 × 859 at scale 2, M4 Pro, `gturn` near the breaking crest, the held picture drawn 4 times with and without in turn on one page, 120 pairs a moment): the middle of the pairs is +0.05, 0.00, +0.18 and +0.08 ms at the highest nose, 0.23, 0.47 and 0.6 s after it, in pictures of 13 to 16 ms. An earlier run of 60 pairs beside other programs gave +0.13, +0.45, +0.13 and 0.00. The single pairs differ by more than that. On the processor the ride's step takes 0.0006 ms more. The budget was 0.3 ms.

**Left out.** The bank lifts nothing: not the board, not the surfer, not the foam's pieces, and the ride does not know it. No bank under a flat board, none from a board that has lost its surfer, none in the Wave Pool. In the game's own camera it is hardly seen; its height is what the water gives and was not raised for the picture. It is as fine as the points of the patch round the board (`GROOVE_PATCH`): one every 3 to 6 cm close by, every second or fourth of them for the ride's camera. Seen from 2 m its crest can show single edges.

## What I am least sure of

1. The spread of 0.35 to 1.1. It decides the splash's shape and rests on one clip.
2. The closing in deep turns. My calculation treats the walls as gentle waves, and at 30 cm deep and 45 cm wide they are not. The time should hold within about a third (G), the shape less.
3. The splash's cost. No one has measured these pieces.

## Sources

- The wake law behind planing hulls (Savitsky and Morabito, 2010), read as quoted in [Evan J. Lee's thesis, Virginia Tech](https://vtechworks.lib.vt.edu/bitstreams/40a0d6da-1885-4f29-b909-a9c28387265f/download), equation 3.18. I did not open the 2010 paper itself.
- A check of that law against experiments and simulations: [Gray-Stephens and others, 2020](https://strathprints.strath.ac.uk/73194/1/Gray_Stephens_etal_JMSE_2020_Numerical_modelling_of_the_nearfield_longitudinal_wake_profiles.pdf).
- The game's measured depths: `docs/research/board-in-water/README.md` §2. The measured splash: the spray-rework table. The tilted jet, the tearing and the dry tail have their sources in `boardSpray.ts` and `deckHollow.ts`; I did not open those again.
- The owner's clips 10, 11, 41, 43 and 51, from the saved reads and still pictures.
- My calculations: `calc/hull.ts` (the game's hull code), `calc/groove2.py`, `calc/swept.py`, `calc/edges.py`, `calc/pieces.py`, all beside this file.
