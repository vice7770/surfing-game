# The Canyon's steep pocket, second pass · checkpoint 1

*Claude Fable (the wave builder), 2026-12-15. The [work order](BRIEF.md). Branch `claude/canyon-pocket`, from the owner's
build b4a0dd21. Off by default (`?canyonPocket=on`), version B only, never online, merged nowhere. Wave measurements, unit
tests and pictures only: nobody has ridden it.*

## The result

**Does the wave now get steeper smoothly toward the foam and hold still? Beside foam that is running, yes. In the second
or so after foam starts, or after a new stretch of the crest starts breaking ahead of it, not yet.** Of the seven pass
lines, S6 is met whole and S5 but for rare jumps; S1 to S4 and S7 are close, or met only from the leading piece of foam.

Practice, seeds 1 and 2, 120 s each, the start peak's right arm, the processor's sea, a reading every 0.05 s:

| Metres ahead of the leading foam | −4 | −2 | 0 | 2 | 4 | 6 | 9 | 12 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| This build, after the foam's first 3 s, seed 1 | 35 | 40 | 41 | 40 | 34 | 28 | 22 | 18 |
| The same, seed 2 | 34 | 38.5 | 40 | 40 | 35 | 27 | 20 | 13 |
| The owner's build with no pocket, all moving foam, seed 1 | 21 | 20 | 20 | 20 | 19 | 18 | 16 | 15 |
| The first pass on main, 24 to 144 s (the order's numbers) | | | 31 | 32 | 31 | 26 | | |

- **Steady:** at 0, 2 and 4 m ahead the angle changes by 0.3° between readings in the median and by 1.0 to 1.4° in one
  reading of twenty. The owner's build with no pocket reads 0.3° and 1.1 to 1.3° the same way, so the pocket adds nothing I
  can measure. The first pass read 6.7 to 7.0° in one reading of twenty.
- **Steepest at the foam:** from the leading piece the steepest metre is 0 to 3 m ahead in 64 % of readings on seed 1 and
  58 % on seed 2. The rest is nearly all the pocket growing in: the first seconds of a wave, and the second after a new
  section starts breaking further along.
- **No fold and nothing too steep:** the steepest reading anywhere is 47° (the line is 55°).
- **Misses that are in the shape the owner approved, so I left them:** the bottom's radius is 1.7 m at 2 m ahead (the line
  is 2 m), and at 4 m ahead the face is 24 to 30° at a quarter and at four fifths of its height (the line is 30°).
- **One thing a board may not survive, rare:** seen from the crest the surface moved over 4 cm in one step in 73 of 225 710
  readings (0.03 %), at most 33 cm. About half are the sea's own; the rest come when a lane's half-height point jumps.

[The film: the first pass above, this build below](film/pocket-front.mp4) · [from the shoulder, looking back at the foam](film/pocket-shoulder.mp4) ·
[from the beach](film/pocket-beach.mp4) · [twelve frames in a row, this build](film/sheet-second-pass-12-frames.png) ·
[the same twelve, the first pass](film/sheet-first-pass-12-frames.png)

The owner saw the first film (commit 1d4590b0) and approved the shape beside the foam ("Yes, like this", relayed by the
orchestration, 20:40 UTC). The films here are the final build's, with the same curve and the same squeeze.

## What it is, and what is drawn and felt where

**The pocket is a map, and no heights are stored.** A point of the sea's own surface at (x, z) is drawn and felt at
(x, z + s), at its own height. In each lane across shore (one every 2 m along shore, blended smoothly between) the face is
squeezed about its half-height point, so its slope grows by one factor from low to high. The crest moves shoreward whole,
the trough seaward, and both shifts are given back over a few metres beyond. The first pass worked out a similar profile
and then kept its heights on one-metre nodes; this keeps the sea's own smooth nodes and moves them.

**One curve of angle against distance from the foam** (`POCKET_ANGLE` in `src/wave/CanyonPocket.ts`): 41° just ahead of the
foam, 40° at 2 m, 35° at 4 m, 28° at 6 m, 21° at 9 m, the sea's own by 12 m; behind the front 40° at 1 m, 34.5° at 4 m,
20° at 8 m. Each lane squeezes by what its own face lacks to reach the curve.

| Where | What |
| --- | --- |
| `src/wave/pocketMap.ts` | The map: one lane's shift, the blend between lanes, and the way back from a drawn place to the sea's own. The same numbers serve the worker, the page and the shader |
| `src/wave/CanyonPocket.ts` | Which crests get a pocket and where: one run a crest and arm, its lanes' numbers read from the sea's own surface each step, the curve |
| `src/physics/PhysicalSurfWater.ts` | **Felt:** the board's water reads its height, slopes, upward speed, flow, foam and air through the map |
| `src/scene/water/pocketGlsl.ts`, `WaterSurface.ts` | **Drawn:** each vertex of the water moved across shore, each pixel's normal carried through the map; the lanes arrive as two uniform arrays |
| `RollerFrontMesh.ts`, `SpillingCurlMesh.ts` | The roller's front and the curl move with the water they stand on |
| `SurfZoneRunner.ts` and the snapshot's hosts | The lanes travel to the page with each snapshot (456 numbers) |
| `src/wave/SpillingFront.ts` | The first pass's limit on the foam's speed along the two arms (3.8 m/s), kept as it was. `?canyonPocket=cap` gives that limit alone |

**Which sea the owner's game runs.** With the water setting on automatic the sea steps on the graphics card in the worker
where the browser has WebGPU, and the water is read back to the processor's arrays after every step. The pocket reads those
arrays, so it is the same code on either sea. Checked in a headless Chrome with WebGPU: the worker reported the graphics
card's sea, and the pocket's lanes were alive on both arms (squeeze 0.63 on the start peak's right arm, 0.57 on the far
peak's left; [a still of it](film/graphics-card-sea.jpg)). The numbers on this page are from the processor's sea.

## Was the order's diagnosis right

**Yes, and it was not the whole of it.** Keeping the steep profile on one-metre nodes was the largest cause of the flicker.
Four more things showed up on the way:

1. **The first pass's lean itself pulsed.** It was worked out from differences between node heights, which change as the
   crest crosses a node. Moving the shape off the nodes would not have been enough.
2. **The sea's own surface has a slope ripple.** The cubic curve through one-metre nodes changes its slope by about 6 % as a
   crest crosses a node: about ±0.6° on a 20° face, in today's game with no pocket. A squeezed face shows it at about ±1°.
   Where a lane squeezes, the height is now the mean of that curve a quarter of a metre seaward and a quarter shoreward,
   which cancels the ripple's main part. It lowers a crest by 4 mm in the median and 9 mm at most.
3. **On the owner's build a crest breaks in several pieces of foam, and the first pass's tracking did not follow them.**
   The crest lies at an angle to the shore, so "within 7 m across shore" split one crest into three pockets that added
   up; pieces that had stopped held every slot; foam trailing under the white started pockets of its own; and the pocket
   let go while its leading piece stood still for a moment. This is the order's fault 5 and more. Now pieces are matched
   along the crest's line, only moving foam starts or keeps a pocket, and each crest has one.
4. **This sea breaks in sections.** On some waves (two of seed 1's first eight), new foam starts 8 to 15 m further along
   the crest, up to three times within 1.5 s. A pocket that slides after it arrives late; one that jumps kicks. So a new section grows its
   own pocket in about a second, the pocket behind ends where the new one begins, and where the fronts meet the leading
   one stays and the other fades out lane by lane.

**The film's wave is not the same on the two builds.** On main it breaks from 25 s as one piece of foam; on the owner's
build from 27 s as several. So the comparison film runs this build's half 4.0 s later in the same wave, and says so on it.

## The pass lines

Registered at 20:30 UTC in this file's first version (commit 1d4590b0), before any 120 s run of this build; none was moved.
"Every piece" is how the order's tools read them. "Leading" is the piece furthest along each crest, the one a surfer rides
beside (`lead.py`); the orchestration asked for both. "After 3 s" leaves out a crest's foam's first 3 s.

| # | The line | Seed 1 | Seed 2 | Met |
| --- | --- | --- | --- | --- |
| S1 | At 0, 2 and 4 m the angle changes by 1.0° or less between readings in 95 % of them | Every piece: 1.2, 1.2, 1.3°. Leading: 1.3, 1.3, 1.4° | Every piece: 1.0, 1.1, 1.1°. Leading: 1.2, 1.3, 1.2° | **No, by 0.0 to 0.4°.** The same build with no pocket: 1.3, 1.2, 1.2° and 1.2, 1.2, 1.1°. The median is 0.3 to 0.4° everywhere |
| S2 | 0 to 12 m ahead, the angle never climbs back by more than 2° in 90 % of readings | Every piece: 0.6° median, 5.9° in one of ten. Leading: 0.3°, 3.4° | Every piece: 1.1°, 13.8°. Leading: 0.3°, 3.8° | **No.** The median is met. The tenth is the pocket growing in, and pieces of foam behind the leader, which look ahead into its pocket |
| S3 | The steepest metre is 0 to 3 m ahead in 80 % of readings. Behind the front: within 4° of the peak at 2 m, within 10° at 4 m | Every piece 60 %, leading 64 % (behind in 26 %). Behind: 1.2° and 6.1° under the peak | Every piece 43 %, leading 58 % (behind in 30 %). Behind: 1.8° and 6.5° | **The first half no, the second yes** |
| S4 | 40, 35 and 28° at 2, 4 and 6 m | Leading, after 3 s: 39.9, 34.4, 28.1. Every piece, after 3 s: 39.7, 34.8, 28.8. Every piece, all: 37.0, 33.0, 27.8 | Leading, after 3 s: 39.6, 34.6, 27.4. Every piece, after 3 s: 37.0, 34.5, 28.5. All: 31.1, 29.3, 26.6 | **Within 0.6° after 3 s, and under it.** The curve is the owner's approved one, so I did not raise it |
| | 30° or more from 25 to 80 % of the height at 2 and 4 m (leading, after 3 s) | At 2 m: 31.5, 39.9, 33.7. At 4 m: 27.3, 34.4, 28.4 | At 2 m: 29.1, 39.6, 34.6. At 4 m: 24.1, 34.6, 29.8 | **At 2 m yes (seed 2's quarter height 0.9° short). At 4 m no** |
| | A bottom radius of 2 m or more (leading, after 3 s, median) | 1.73 m at 2 m, 2.48 m at 4 m | 1.64 m at 2 m, 2.38 m at 4 m | **No at 2 m, yes at 4 m** |
| | Within 2° of the sea's own by 15 m | Leading: 14.7° against 13.5° with no pocket | Leading: 11.6° against 12.4° | **Yes.** No lane squeezes at 15 m or beyond (tested). Every piece reads 17.2° and 16.0°, because foam behind the leader looks into its pocket |
| | Never over 55°, never folding | 45.5° at most | 46.9° at most | **Yes.** The map cannot fold (its slope across shore is never under 0.28; tested) |
| S5 | A lane's strength changes by 2 % of full or less a step | 0.94 % in 99 % of steps, 1.88 % at most | 0.94 % in 99 % of steps, 1.88 % at most | **Yes** |
| | Seen from the crest the surface moves 4 cm or less a step | 0.7 cm in 99 % of readings; 73 of 225 710 over 4 cm in 40 s, 33 cm at most (the sea's own moved 20 cm at that reading) | 0.5 cm in 99 % of readings, 17 cm at most (not counted over 4 cm on this seed) | **No: rare jumps** |
| | Volume within 0.5 % | −0.07 % median, +0.08 % at the 95th hundredth, +0.24 % at the 99th; −2.6 % and +1.2 % at the extremes | −0.11 % median, +0.04 % at the 99th hundredth; −0.8 % and +0.5 % at the extremes | **Yes but for rare sections** (the same lanes that jump) |
| | Crest and trough within 2 cm | Crest 0.4 cm median, 0.9 cm at most. Trough 1.6 cm at most | Crest 0.4 cm median, 0.7 cm at most. Trough 0.3 cm at most | **Yes** |
| | Drawn and felt within 1 mm | Under 0.01 mm | Under 0.01 mm | **Yes, for the page's arithmetic.** Not read back from the graphics card |
| | The surface's upward speed within 0.1 m/s | 0.02 m/s median, 0.10 m/s in 95 %. The sea's own, read the same way: 0.02 and 0.11 | 0.02 m/s median, 0.09 m/s in 95 %. The sea's own: 0.03 and 0.10 | **At the line, and as good as today's water** |
| S6 | Off is byte-identical | The sea's state, the snapshot's buffers and what a board is told, after 600 steps, at the Canyon on the owner's address, at today's Canyon, at the pool and at the reef: every hash the same as b4a0dd21's. The six Canyon programs built with no pocket: every hash the same | | **Yes** |
| S7 | On every wave with 5 s or more of moving foam, the steepest metre is never more than 1 m behind the leading front for longer than 1 s | Eight waves, after 3 s and short of the arm's far end: 0.30, 0.05, 0, 0.05, **1.30**, 0.45, 0, 0.60 s | Eight waves: 0, 0.15, 0.70, 0.15, 0, 0, 0.40, 0 s | **15 of 16.** The one: a new section started 8 m ahead and took 1.3 s to outgrow the pocket behind it |

**What the three "no"s beside the foam come to.**
- **S1** is the sea's own on this build. The one-metre ripple is gone from the pocket (it read 1.4 to 1.5° before the
  smoothing, 0.9 to 1.1° after, on the film's 14 s), and what is left reads the same with the pocket off.
- **S2, S3 and S7 are one thing:** this sea's crests carry five to seven pieces of foam, and new sections start ahead. A
  pocket takes about 1.5 s to grow or to hand over, because a lane's squeeze may change by 0.35 a second and no faster.
  That rate is what keeps a board from being kicked. Raising it to 0.5 hands over in about a second and still keeps the
  order's 2 % a step; I did not have the runs left to show what it does to S1.
- **S7 counted to the arm's very end** fails on most waves (up to 3.6 s): the pocket fades over the arm's last 13 m, where
  the wave runs out, so the steepest metre there is behind the front. The order does not count foam at x −168 and beyond.
- **With `waves.py`** (each piece of foam, after its first 3 s, the share of readings with the steepest metre over 1 m
  behind): 22 of seed 1's 29 pieces with 5 s or more of moving foam read 0 %, and 22 of seed 2's 32. The others read 1 to
  100 %. Most of those run to the arm's far end (fronts at x −165 to −178), and some trail behind their leader under the
  white, where there is no pocket by design. That tool gives a share and not the longest stretch.

**The jumps (S5).** In 40 s of seed 1, both arms: 73 readings of 225 710 moved over 4 cm in a step. In about half, the sea's
own surface moved as much at the same place. In the others a lane's half-height point jumped 0.2 to 0.8 m across shore in
one step (seen on the far peak's left arm at 53 to 54 s, squeeze 0.55 to 0.72), which moves the squeezed face 4 to 6 cm.
The cure is to hold that point's travel to the crest's own from step to step; I have not built it.

## When the steep part forms on each wave

Asked by the orchestration, for the surfer's timing. From the same rows, the leading piece. The rows begin with a wave's
first moving foam, so how long the face was already this steep before that is not in them.

- **At the first foam the sea's own face is already 16 to 24° half-way up** (19 to 22° on most waves), from the foam to
  12 m ahead of it, on a face of 1.4 to 2.4 m. The first foam appears at x −113 to −128, 1 to 16 m along the arm from the
  peak. Nothing is squeezed within 11 m of the peak, and all of it from 17 m.
- **The pocket reaches 35° at 2 m ahead of the leading foam 1.5 to 3.4 s later** (seed 1: 1.6 to 2.4 s; seed 2: 1.5 to
  3.4 s), by which time that foam is 6 to 31 m further along (35 m on the wave that breaks in sections). It reaches 30°
  0.2 to 0.7 s sooner on fourteen of the sixteen waves, and 1.6 to 1.7 s sooner on two.
- So if the surfer stands about 4 s before the steep part forms, as the orchestration measured, that is about 2 s before
  the first foam: the face is the sea's own 19 to 22° for those 4 s, and the steep part then forms beside the foam 6 m or
  more along the arm from where the foam started.
- **What the steep face does under a board that is not moving with it** (worked out from the shape and the crest's speed
  of 6 to 6.6 m/s, not measured): half-way up, the surface rises at the crest's speed times the slope, so 5.0 to 5.5 m/s on
  a 40° face against 2.1 to 2.4 m/s on the sea's own 20°. And at the foot, where the face bends over a 1.7 m radius, the
  surface turns upward at 21 to 26 m/s². Both come with a 40° face that travels at this wave's speed; a larger bottom
  radius would ease the second.

## What the pocket assumes about the wave's line

Asked by the orchestration, for the straight-wave order.

- **The squeeze is across shore only.** The map moves water along z and never along x. Each lane is squeezed until its
  slope across shore reaches the curve. On a crest that lies at an angle the HUD's angle also counts the slope along
  shore, which the squeeze multiplies by the same factor, so there it reads up to about 1° over the curve (41° where the
  curve says 40°). On a straight crest it reads the curve.
- **The crest's angle is in one place:** matching pieces of foam to a crest (`onCrest`). It follows the crest's line
  through the run's own lanes, and before a run has lanes it assumes 0.3 m across shore per metre along. On a straight
  crest that number should be 0; the tolerance (8 m) covers it for foam within 25 m.
- **Nothing in the curve or the lanes depends on the angle.** Each lane reads its own crest, trough and half-height point.
- **The arms come from the bed:** the two arms' peaks and far ends are read from the sandbars and the foam's groups (the
  first bar's −x arm and the second bar's +x arm of version B). A new bed with the same bars in the same order needs no
  change; a different set of bars needs those two picked again.
- **The foam's front needs a peel.** The pocket sits beside foam that moves along the wave. If a straight crest breaks
  all along at once there is no such front: the foam's limit would still draw one at 3.8 m/s while the sea had already
  broken everywhere ahead of it. So on a straight wave the peel has to come from the bed along the shore, and part 3's
  question (the sea's break and the foam agreeing) becomes the main one.

## What changed since the film the owner approved (1d4590b0)

The curve and the squeeze are the same, and beside running foam the picture is the same (compare the twelve frames).
What changed is when and where a pocket exists, and what the board is told:

- The squeezed face reads the smoothed height (point 2 above). It moves the surface by under a centimetre.
- One run a crest, sections with their own pockets, and no pocket under the white (points 3 and 4). In 1d4590b0 a second
  pocket sat under the foam 20 to 28 m behind the leader on the film's wave from about 29 to 32 s; it is gone.
- A lane's squeeze changes by 0.35 a second at most (it was 0.7), so a pocket grows in over about 1.5 s (it was 1.2 s).
- A lane enters and leaves a run with no squeeze, and the pocket fades out over the arm's last 13 m (from x −166).
- The board is told the moved surface's upward speed as its change over the last step.
- Six runs at once (three before), and `?canyonPocket=cap` for the foam's limit alone.

## The films and stills

All from Practice, seed 1, the processor's sea, at 1280 pixels wide, with no rider in the water.

| File | What it shows |
| --- | --- |
| [pocket-front.mp4](film/pocket-front.mp4) | The first pass's film of 15 December on top (sea 24.5 to 28.67 s) and this build below, 4.0 s later in the same wave (28.5 to 32.67 s). Real speed, then a quarter speed. My camera is matched to the first pass's by eye: its recorder for that film was never committed |
| [pocket-shoulder.mp4](film/pocket-shoulder.mp4) | This build from a surfer's eye height on the face 9 m ahead of the foam, looking back at it, 28.0 to 34.0 s |
| [pocket-beach.mp4](film/pocket-beach.mp4) | This build from the sand, 28.3 to 33.3 s |
| `film/front-1722.jpg` to `front-1950.jpg`, `shoulder-*.jpg`, `beach-*.jpg` | Six stills of the comparison (the lower half's ticks), and three of each other view |
| `film/same-ticks-1482.jpg` to `same-ticks-1710.jpg` | Six stills with both halves at the first pass's own ticks, from 1d4590b0: at those ticks this build's wave has not broken until 28.3 s |
| `film/sheet-second-pass-12-frames.png`, `sheet-first-pass-12-frames.png` | Twelve frames in a row, 1/30 s apart: this build's from the film above, the first pass's from its own film |
| `film/blink-pairs.png`, `blink-off.png`, `edge.png` | The blinking foam and the band's top edge, below |

**What I see in my own frames.** From the front, the face is darkest right beside the foam and fades smoothly toward the
shoulder, and keeps one shape over frames in a row. From the shoulder the face stands up right at the foam and eases toward
the camera. From the beach it is a dark band at the foam's end, about a tenth of the picture wide.

**What still looks wrong, or that I am not sure of.**
- For about a second after foam first appears, and after each new section starts, there is no pocket beside it yet.
- A few lilac patches low on the face in the shoulder view. The owner's build shows lilac streaks with the pocket off too,
  so I think they are its sky reflection on a steep face, but I have not proved it.
- Spray is still born at the sea's own crest, up to 1.5 m seaward of the drawn one.
- With the pocket on, the foam band's top edge reads as a whiter stripe than with the limit alone (see below).

## The blinking foam, and the band's straight top edge

The orchestration saw foam blink on the lip left of the main white water near the end of the first film (sea 32.27 to
32.5 s). I filmed the same frames three ways: the pocket on, the foam's limit alone (`?canyonPocket=cap`), and neither.

- **The blink comes with the limit on the foam's speed, and the squeeze does not cause it.** With the limit alone the
  same patch comes, goes and comes back on the same frames ([blink-pairs.png](film/blink-pairs.png): the pocket on at the
  left, the limit alone at the right, ticks 1936, 1938, 1942 and 1946).
- **Today's game does it too, about half as often.** What blinks is the drawn foam band's strength in the column where a
  band ends: at x −153.5 it reads 0.10, then 0.40 for three steps, 0.10 for four, 0.60 for six, 0.10, 0.60. Counting drops
  of a quarter or more in one step on one crest, over 20 s of this sea on the right arm: 17 with no pocket, 30 with the
  limit. The first twelve are the same drops in both runs.
- **Why the limit shows it:** the band is frayed at its ends by a noise in time, and where several pieces of foam overlap
  the band's end changes hands between them. A front running at 13 m/s leaves such a column in a tenth of a second. A
  front held to 3.8 m/s, or stopped at the end of the sea's own break, stays on it.
- **On the same frames with no pocket and no limit** there is nothing to compare: the foam has long passed
  ([blink-off.png](film/blink-off.png)).
- **I did not fix it.** It is in the drawn foam band (`drawnBand.ts`, `frayBand`), which is today's game's, and the cure
  belongs with part 3: fewer pieces of foam on a crest, or a fray that does not jump where an end stands still.
- **The band's straight top edge is the owner's build's own.** It is a straight line with no pocket and with the limit
  alone ([edge.png](film/edge.png), tick 1940). With the pocket on it reads whiter and about twice as thick. That still
  is from 1d4590b0, where a second pocket sat under the foam by mistake (point 3 above); I have not filmed the same frame
  again on the final build, so whether the whiter stripe is gone is open.

## What it costs

Measured on this machine while other rounds were running, so read the ratios and not the times.

- **Each step, in the worker:** 0.17 ms for three live runs (the sea's own step took 70 ms on the processor there).
- **Each sample of the board's water:** 14 µs inside a pocket against 2.4 to 3.2 µs outside, so about five times a plain
  sample, and only inside a live pocket's box. The cost is the way back through the map (twice: now and one step ago) and
  three to six readings of the sea's curve in place of one.
- **Each snapshot:** 456 numbers more.
- **The shader:** no texture more (the Canyon's water has no unit to spare): 6 + 108 uniform vectors. Outside a pocket's box
  a vertex and a pixel pay one box test a run. Inside, up to four lane formulas, and where the face is squeezed two more
  readings of the height texture's cubic (32 texel reads) in the vertex and in the pixel. The roller's front and the curl
  pay one map reading a vertex.
- **Frame rate was not timed.** That is the orchestration's to do on a quiet machine.

## Part 3: what each way would cost, and which I would build

On the owner's build the sea's own break runs 5 m and 13 m on seed 1, and 3 m and 13 m on seed 2, ahead of the drawn foam (median, and one sample of ten), against 19
and 33 m on main. So the order's fault 3 is smaller here, but it is the root of three things above: several pieces of foam
on a crest, the blink, and sections that start ahead of the foam.

| Way | What it takes | What has to be checked |
| --- | --- | --- |
| (a) The limit as it is | Nothing | It stays as measured here: the pocket follows the leading piece, the blink is twice as frequent as today's, and a new section's pocket takes about a second |
| (b) Hold the sea's own breaking back on the two arms until the foam's front arrives | The breaking's onset masked ahead of the front in the solver, on the processor and in the graphics card's kernels (the mask has to go up every step). About one round to build and one to check | The water changes: volume, the wave's height along the arm, whether an unbroken face that the solver wants to break stays stable, the take-off, the other arms, both seas giving the same answer. Then the foam is one piece, the pocket's lanes read an unbroken face, and the blink's cause goes |
| (c) The sandbar's arm at a wider angle | A new bed for both peaks, with its take-off, its line-up and every size tuned again. Several rounds | Everything the owner has approved on this bed. And it cannot reach 3.8 m/s: along shore the sea's break moves at the wave's own speed over the sine of the bar's angle, so never under about 4.7 m/s here, against 13.6 m/s today |

**I would build (b),** behind its own switch, with (a) kept as the fallback. It removes the cause of the pieces, where (a)
lives with them and (c) changes the bed without getting there. Before building it I would measure one thing on the
processor's sea: how far the face steepens by itself when its breaking is held back for the 2 to 4 s the foam needs to
arrive. If it reaches 25 to 30° unaided the pocket has less to add, and if the solver goes unstable (b) needs a softer form.

## What I did not check

- **No ride, no replay, no stability report,** as ordered. Whether a board holds this face is not known.
- **Frame rate,** on any machine.
- **The left arm of the far peak** was seen alive (in the graphics card's check and in my traces) but not measured against
  the pass lines. Its sea's own face is gentler (7 to 13° at the shoulder), so its pocket asks for more squeeze and is
  held at the map's limit (0.72): about 34° where the curve asks 40°.
- **Medium and Big, other tides and wind.** Practice, calm, mid tide, seeds 1 and 2 only.
- **The picture against the shader itself.** "Drawn and felt within 1 mm" is the page's own arithmetic (the same formula
  the shader runs) against the board's water; I did not read heights back from the graphics card.
- **The ride camera with a rider, the see-through look of a rider's limbs under the squeezed face, the caustics and the
  bed seen through it:** those read the sea's own surface, up to 1.5 m across shore from the drawn one inside a pocket.
- **The page's own height lookups** (cameras, drips, the fan) go through the map but not through the smoothing: up to 9 mm.
- **The whole test suite.** I ran the suites that touch what I changed (listed below).

## The tests and the tools

- New: `pocketMap.test.ts` (4), `CanyonPocket.test.ts` (6), `pocketGlsl.test.ts` (3), `pocketPrograms.test.ts` (2), and one
  case each in `SpillingFront.test.ts` (the foam's limit) and `PhysicalMode.test.ts` (the switch, and a room overriding it).
- Run and passing: those six files, `PhysicalSurfWater.test.ts`, `textureUnits.test.ts`, `WorkerSurfZone.test.ts` (its list of
  transferred buffers gained the pocket's), `SurfZoneHost.test.ts` and `SurfZoneRunner.test.ts`, but for two cases in the last
  ("waits for planing speed through the peeling small face" and "big face", the Wave Pool) that fail the same way on
  b4a0dd21. `tsc -b` is clean. `SurfZoneSimulation.test.ts` and the rest of the suite were not run to the end.
- `along-probe.ts` with `along.py`, `waves.py` and `lead.py` (the same rows read from every piece of foam and from the leading
  piece of each crest); `steps-probe.ts` (S5, step by step); `off-probe.ts` (S6: run it on two revisions and compare).
  The probe now leaves out foam that has stood still for over 0.3 s, which the readers never counted.
- `src/dev/pocketFilm.ts`: the films (`?inpage&record&spot=canyon&source=practice&components=64&pocketFilm=compare|water`
  beside a receiver), and with `&compute=gpu` the check on the graphics card's sea.
