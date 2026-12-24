# Round G17: the Canyon's water under a low sun (`?waterMood=bold`, "Big-wave light")

**The owner's ask (2026-12-23, about 16:35 UTC):** can our water look like the big-wave demos people make now? They saw a first picture of this trial beside today's water, and to "is this darker water the direction you want for the Canyon?" they answered: "Yes, go on" (17:39 UTC).

**The branch:** `claude/water-mood`, from the owner's build a5619759e. For the game its source commits stand on the straight waves as `claude/ride-light` (51d72acfa to 6b9a4092d), with the row in the settings.

**What it is:** one switch, off by default. The Canyon's Rich water on High only. It changes the drawing: no height, speed or force, and nothing the rider or the foam reads.

## Builder, Claude Opus 5.6 (2026-12-23, signed)

### What was wrong

The foot of our wave was brighter than its crest. In the demo it is the other way round: about 1 to 7.6.

Two causes, measured on one held moment (the foot, seen along the wave, light from 0 to 1; today 0.146):

| Change | Foot |
| --- | --- |
| the pale sand not seen through the water | 0.073 |
| the body's gain at 1 instead of 2 | 0.072 |
| both | 0.037 |
| no mirror | 0.139 |

### What the switch does

| Part | Today | With the switch |
| --- | --- | --- |
| The light in the water | the light of a level sea, lit by the slope in view | the refracted ray is followed into the wave, and each point gets the sun and sky that reach it through the water over it |
| The crest | as bright as the foot | light that came in through the wave's sunny back; it levels off, so the top turns green and not white |
| The mirror | sky everywhere | the wave mirrors itself where the ray meets it; a rough sea mirrors less sky at a flat angle |
| The ripples | a map led by its few longest waves | 140 waves of about equal steepness, in three layers |
| The glints | one patch | many small ones, about 2.6 pixels wide; where they are finer than a pixel their sheet stays dim, and on a near wave's top seen at a flat angle they dim too |
| The bed | sand seen to several metres | sand only where it is shallow (it fades between 0.4 and 1.3 m) |
| The sun | 48 degrees up | 30 degrees up, 20 degrees off straight out to sea |
| The board's spray | white | see-through; each bundle of drops is bright where it is thin and the sky's grey where it is thick |
| Foam | single cell walls where there is little foam | those fade: they stood out as pale lines with corners |

**By eye, not measured:** the deep water takes light away 3.5 times as fast as the Canyon's own water, and the light through the crest is multiplied by 28 before it levels off. A real wave of this size (2.5 m, a face of about 22 degrees) would be neither this dark nor this green.

### Faults of the trial, and their causes

- **A dark line in the sea behind the wave:** the foot of the next wave, 75 to 78 m out, where the water is 0.2 m below the mean. It mirrored that wave's own dark front. It is not a seam: it stayed when the edge band and the far sea were hidden. The wave's own mirror now fades between 20 and 70 m.
- **A white patch on the wave's top** under the sun, in the second after the take-off: seen at a flat angle the glints stand so close that they are one sheet. They dim there, on waves nearer than 70 m only, so the open sea keeps its road of light. The brightest 160 by 24 pixels of the top went from 0.41 to 0.25 of white at 1.2 s, and the crest in the bottom turn from 0.44 to 0.34.
- **Dark dashes along the crest:** the game gives no body colour to a ripple turned away from the eye. With the switch those ripples lean back to the eye.
- **Pale lines with corners by the surfer:** the foam pattern, not a seam. Painted red, the foam turned them red.
- **Straight rays on the sea behind the wave,** running together at the horizon: the game's wind chop. It is six endless straight waves of 0.85 to 3.4 m, two or three of them with crests that run out to sea. Tried on one held moment (1.6 s):

  | Drawn without | Rays |
  | --- | --- |
  | the ripples | clearest |
  | the chop | gone |
  | both | gone, the sea smooth |

  Between 20 and 40 m from the camera the chop now goes over into the spread of the glints. The road of light was then one even bright patch, so past 32 m a longer ripple layer (23 m a tile) takes the place of the finest one, which is under a pixel there, and breaks it up.
- **A pale green corner beside the white water** at 2.8 s: not bubbles, as first thought. There are none there, and no foam. It is an older fault of the game (below), lit as if it were green water. The foam's share of the colour now takes plain light, a weak breaker's white comes in softly, and the ragged front of a short breaker is held to its own length. Without the last one a small wedge was left at 2.9 s.
- **A dark line along the back of the crest** on the open side, in the first 0.7 s: the wave's mirror of itself. A ray mirrored on the wave's back runs down into the trough, and there it got the dark colour of a wave's wall. Now only water that rises ahead of the ray counts as a wall. On the face nothing changes: at 2.8 s, both views, not one pixel.

### An older fault of the game: a young breaker's white with a straight edge

Not cured in today's water. The place is `waterRollerAt` in `src/scene/water/rollerGlsl.ts` (its twin in JavaScript is `rollerLookAt` in `rollerLook.ts`). It gives the white of a breaker a ragged front: `toeOffset` moves the front to and fro by a noise that depends on how rough the breaker is, not on how long it is. A breaker half a metre long is moved as far as one of five metres.

On the film's ride, 2.8 s after the start (picture 84), worked out along the crest from that function; x is metres from the surfer:

| x | The breaker's length | Its strength | Its front moved by |
| --- | --- | --- | --- |
| 6.5 | 0.45 | 0.07 | +1.12 |
| 7.0 | 0.54 | 0.14 | +0.64 |
| 7.5 | 1.03 | 0.28 | -0.25 |
| 8.0 | 1.54 | 0.42 | -0.45 |
| 9.0 | 2.72 | 0.62 | +0.66 |

So at 6.5 m the white reaches a metre ahead of a breaker that is hardly there, and within about a metre along the crest the front falls back by 1.6 m. That fall is the straight edge. It shows from 2.77 to 2.93 s as a grey patch in today's water, and it was the green corner of the trial before the cure.

**An offer for later, not built in today's look:** the cure is small there too. In the trial it is one line: the front's move is held to 0.05 of the breaker's length up to 1 m, rising to 0.6 at 5 m. In today's look it would be that line in `waterRollerAt` and the same in its twin `rollerLookAt`, because a test holds the two equal. Not tried there. Today's look changes only at the owner's word.

**A second older fault, seen in the same ten pictures:** the white water's cloud is there at picture 80, gone at 81 and 82, and back at 83 (2.67 to 2.77 s). It is the same in today's film, picture for picture, so it does not come from this light. Its cause was not looked for.

(Said first, and wrong: that the neighbouring column of the sea belongs to another breaker. It does not.)

### The cheaper version

The first version followed the light into the wave at every pixel. Now it is worked out at the corners of the water's mesh, for the smooth slope and for one a little steeper, and each pixel bends it by its own ripple. The light changes over half a metre, the ripples do not. In pairs of pictures at 1.6, 2.6 and 2.8 s the wave is the same, and no triangles show at the crest.

What is not seen is not worked out:

| Left out | Change in the picture |
| --- | --- |
| the seabed's detail and the caustics where `?bedFade` leaves nothing of them (deeper than 1.25 m) | none, to the pixel |
| the light at corners outside the picture (the water has 287,000 corners) | none, to the pixel |
| the blur of today's long streaks on steep faces | 0.2 of 255 on average |

**Today's water does the same unseen seabed work.** The owner's address has `bedFade=flat`, so today's game could leave it out too, with the same picture. Not done here.

### What it costs

Measured on today's Canyon waves (`canyonLine=straight`), not on the straight ones (`canyonLine=reef`), which came later. The graphics card's time for one picture, in ms (owner's machine, 2026-12-23, 20:49 to 20:50 UTC, no other game page, load 2 to 4). The sea held in the bottom turn, the variants drawn in turn, 40 times each, two rounds. The size in the second half is the owner's screen, 1512 by 982 at the High look's density of 1.75. Medians; the differences are medians of the pairs.

| Size and camera | Today | New | New minus today | First version minus today |
| --- | --- | --- | --- | --- |
| 1280 by 720, player's | 8.7, 8.4 | 10.6, 9.9 | +1.5, +1.6 | +2.5, +2.6 |
| 1280 by 720, along the wave | 7.6, 7.4 | 9.2, 9.3 | +1.6, +2.4 | +2.2, +2.3 |
| 2646 by 1718, player's | 18.3, 18.3 | 19.8, 18.9 | +1.2, +0.7 | +9.0, +9.2 |
| 2646 by 1718, along the wave | 17.1, 17.1 | 17.8, 17.8 | +0.8, +1.6 | +7.1, +7.2 |

Single pairs scatter widely: at the owner's size the middle half of them runs from about -1.5 to +5.7. So it is about 1 ms there, no more exact than that. The first version was timed on the same evening in its own quiet window.

By part, from the same rounds with one part left out:

| Part | Worked out at | 1280 by 720 | 2646 by 1718 |
| --- | --- | --- | --- |
| the ripples (they stand in the place of today's, which were not timed alone) | every pixel | 1.4 to 2.4 | 3.7 to 4.6 |
| the light in the wave | the mesh's corners in the picture | 0.6 to 1.8 | too small to tell (-0.6 to 1.2) |
| saved: the seabed nobody sees | every pixel | -0.1 to 0.5 | 0.9 to 2.7 |

### Glints: the size that was approved

The first answer to "the glints are even, like salt" was fewer and larger ones. It was wrong: they read as white flakes, and the wave looked smaller. Measured in 500 by 250 pixels of the sun's road (light over 0.35):

| Picture | Share | Glints (runs along the rows) | Mean width | One in ten over |
| --- | --- | --- | --- | --- |
| approved | 0.136 | 6,560 | 2.57 pixels | 5 |
| fewer and larger, given up | 0.114 | 3,824 | 3.70 | 8 |
| now | 0.137 | 6,498 | 2.63 | 5 |

### Which way the sun stands

Drawn at 0, 20 and 40 degrees off straight out to sea, with the camera looking along the wave both ways. The light under the crest, before the last tuning:

| Sun | One way | The other way |
| --- | --- | --- |
| 0 | 0.30 | 0.18 to 0.21 |
| 20 | 0.38 | 0.15 to 0.17 |
| 40 | 0.71, white glare | 0.13 |

20 was chosen: the top is green both ways and the sun's road lies beside the surfer.

### Proposal: the other times of day (not built)

The trial keeps this one light whatever time the player picks. If the owner keeps it:

- **It becomes a fourth time of day, "late afternoon".** The other three keep their own sun and sky.
- **The water itself goes with every hour:** the dark deep water, the ripples, the darker mirror and the filmic curve.
- **Midday** keeps its photo and its white sun at 48 degrees. That sun gives the wave's back about half the light it gets at 30 degrees, so the light through the crest needs about twice the gain.
- **Dawn and sunset** have their suns on the beach side. They light the face from the front, warm, over a dark foot, and no green top. A green top at sunset would mean moving that sun out to sea. That is the owner's choice.

### The check for another hour: real water with the sun behind the camera (nothing built)

The trial's sun stands behind the wave. These two clips, chosen by the owner, have the sun behind the camera, so they are another time of day and no correction. Read by the coordinator's reader, screen values from 0 to 255.

**Clip 53,** a white, hazy day, light from the camera's side:

| Part | Colour |
| --- | --- |
| the face | 22 to 32, 47 to 59, 47 to 62 |
| the thin top edge | 85, 115, 118 |
| foam in the light | 223, 228, 222 |
| foam in shade | 202, 207, 207 |

**Clip 54,** a clear blue day, the sun high and to the left behind the camera; the sky is 186, 197, 209. The clean face from its top to its foot, in ten equal steps:

| Step | Colour |
| --- | --- |
| 1 (top) | 131, 160, 180 |
| 2 | 69, 129, 162 |
| 3 | 29, 103, 136 |
| 4 | 19, 98, 133 |
| 5 | 21, 95, 129 |
| 6 | 23, 93, 125 |
| 7 | 28, 91, 122 |
| 8 | 33, 88, 117 |
| 9 | 41, 91, 118 |
| 10 (foot) | 50, 98, 126 |

With the sun behind the camera the glow is a thin band at the very top, about the first tenth of the height. It is not the upper third, as it is against the sun. Below it the face is nearly even, and a little brighter again at the foot, where it mirrors the sky. If this light is ever turned to another hour, that is what it has to give.

### In the game: the row, and who sees the light

The owner said yes at 22:13 UTC ("Yes, put it in"). The row is on the branch `claude/ride-light`, on top of this light.

- **Settings > Graphics > "Big-wave light"**, right under "Water look". On by default, kept after a reload, drawn at once, also over a paused ride. It is listed only with `?waterMood=bold` in the address.
- **On High and Ultra** the Canyon has the light.
- **On Medium and Low** the Canyon looks as it does today, and the row is not listed. The light is built on the sun's full glitter, which only the rich sea has (High and Ultra, or "Sea detail: Rich" by hand). Before this was cured, Medium drew today's water under the light's own sky and sun.
- **The time of day:** the light has one sun, so dawn, midday and sunset change nothing on the Canyon while it is on. A line under the choice says so: "The Canyon uses its big-wave light. You can turn it off in the settings, under Graphics."
- **The bar on the beach** goes by the sun shown, so its evening lamps stay off under this light.
- **Online** nothing changes: a room leaves the switch out.

### On the straight waves (`canyonLine=reef`)

Looked at on Big and Small from the player's camera and on Big from the beach, High. The green top runs unbroken along the whole crest. The shallow water by the sand is clear and sand-coloured, green only where a wave breaks on it. On Small old foam lies as pale flecks on the dark water and stands out more than in today's light; left as it is.

### Checks

| Check | Result |
| --- | --- |
| No switch in the address: every water and spray program of 6b9a4092d against 51d72acfa, the straight waves without this light | 117 programs, all the same |
| The row off against no switch in the address, on the beach at sunset | 0 of 1,440,000 points differ |
| The same on the ride, 0.42 s after standing | only the board's spray differed (17,148 points): every change under Graphics emptied it |
| After the cure of the spray: the row off and on again, straight waves, 2.6 s after standing | 0 points differ |
| Off, on, off in a paused ride in the ordinary game | the two pictures with the light off are the same file; no error in the console |
| Off, then the page loaded again | still off |
| Medium in the ordinary game | today's picture, the row not listed |
| Types | clean, on both branches |
| `src/scene/water` on `claude/water-mood` | 381 passed, 1 failed: `keptUniforms.test.ts`, older than this round |
| Rig, screens, game, rooms, new surfer, wave runner on `claude/ride-light` (116 files, at 184e325e2) | 1,443 passed, 8 expected failures |
| The two spray files after the cure (6b9a4092d) | 14 passed |
| The drawing (`src/scene`, `src/scene/water`) and the spray's ring at 6b9a4092d, 93 files | 776 passed, 2 failed: `keptUniforms.test.ts`, the older one, and a beach walk in `BeachRun3.test.ts` that ran out of its 60 seconds on the full machine; run alone it passes, as it does at 51d72acfa |

**Not counted again:** the points of the ride with the row off against no switch, after the cure of the spray. The spray was all that differed before it, and the programs are the same.

**The spray's older fault,** cured in 6b9a4092d: a change of any graphics setting handed the Particles level over again, and the ring of drops started empty even at the level it had.

**An older fault seen at the beach, left alone:** near the surfer's feet a piece of bare sand with straight edges lies over the shallow water. It is there with the light on and off.

### Limits

- It needs the full glitter and `?faceLight=midday`, which the owner's address has. Without them today's picture is drawn whole.
- The Canyon only, and the Rich look only.

## The repairs, on `claude/water-mood-2` (from the owner's build 447e33803)

**Builder, Claude Opus 5.6 (2026-12-24, signed).** The light is in the owner's game since 2026-12-23, 23:57 UTC. Three faults were seen there, each repaired in its own commit. Only the drawing changes: no height, speed or force. With the switch off nothing changes in the water; the third repair belongs to the page and not to the light.

### 1. Teeth from very low, and a seam along the wave

Seen on Big, seed 1, new straight waves, 0.7 m over the water: the dark band in front of a wave ended in teeth, and a dark patch lay by itself (57.0 and 58.0 s of the sea). Looking along the wave 1.4 m over the water, a straight line ran down the picture, blue on one side and green on the other (77.8 s).

| Fault | Cause | Repair |
| --- | --- | --- |
| Teeth, and the patch by itself | The mirror asked at three distances only (2, 4.5 and 10 m) whether a wave stands in the mirrored ray's way, and took a yes or no. Each distance left a tooth, and a low swell on flat water counted as a wall. | Water met at a flat angle mirrors the sky in its turn. How much of the dark wall is seen now follows the angle (Schlick's fifth power). |
| One edge of the band | Where the water is level, the line along which the wave is read turned a right angle. | It turns smoothly. |
| Dark slivers as large as the mesh's triangles, where the eye looks along the wave | Between two corners that look to two sides, the side was turned over in the middle of the triangle. | It fades through nothing. |
| The seam | The light that comes through a slope was read on one side of the wave only. Where the eye looks along the wave that side changes at a straight line: ripples on one side let the light in, those on the other got none. | Where a ripple can bend the ray over, the corner looks to both sides and leads one into the other. |

It is not the fault of the steep walls (`claude/canyon-steep`), whose water is drawn beside its place in the grid: ordinary water is drawn where the grid has it.

**The dark foot from the player's view:** unchanged. The ride of the accepted film (Big, seed 4, `canyonLine=straight&canyonHold=on`), the game's own camera, the wall in ten steps of height beside the surfer, brightness from 0 to 255, foot first:

| After the stand | | The ten steps | Darkest | Foot to crest, light |
| --- | --- | --- | --- | --- |
| 3.1 s | before | 79 83 78 69 72 73 86 99 115 152 | 68.6 | 1 to 4.61 |
| | after | 79 83 78 69 72 73 85 99 115 152 | 68.6 | 1 to 4.61 |
| 4.5 s | before | 69 65 59 61 64 66 79 89 107 139 | 59.1 | 1 to 4.93 |
| | after | 69 65 59 61 64 66 79 89 107 139 | 59.1 | 1 to 4.91 |
| 5.2 s | before | - 60 50 47 50 56 66 81 97 130 | 46.9 | 1 to 6.77 |
| | after | - 60 50 47 50 56 66 81 97 130 | 46.9 | 1 to 6.75 |

The mark was at least 1 to 5 where the light reaches it today: at 3.1 and 4.5 s it lay a little under that before the repair, and lies there still.

From close to the water the foot is lighter than it was. No ride on the new straight waves lasted long enough to be measured so late; one there looks the same before and after at 0.4 and 1.6 s.

### 2. Mirror patches in the foam

White patches glared in the foam in the sun's way. They were the foam's holes. The light calms the ripples where foam lies, but by the coarse map of the foam, holes included, so each hole was a flat mirror of the sun.

| Tried alone, 79.6 s, 6 m over the foam behind a broken wave | Patches |
| --- | --- |
| glints and mirrored sky fade with the foam's cover | still there |
| the holes keep the water's ripples | gone |

Both are in: the holes glitter finely, and what lies under foam no longer mirrors. The foam itself is lit on its own calm surface, as before.

**The cream-coloured face** at 79.6 s, on the back of a broken wave, is foam in the sun's plain light, not a mirror. Left as it is.

### 3. The page's pale veil

`#app::after` in `src/style.css` laid a pale green shade over the left half of the picture and a dark one over its foot. It came from the old page, whose text stood there. It is now left out while the surfer rides or walks the beach; the menus and the riding lessons keep it. Two texts of a ride had no ground of their own, the speed and the hints at the bottom: the shade of their letters is stronger and tighter now, so that they stand on white water and on pale sand (`src/ui/ui.css`). A soft round shade behind them was tried first and showed as a dark spot on the sand.

**Which numbers above went through the veil:** none of the measured colours, brightnesses and point counts; they were read from the game's own canvas. Only the check "off, on, off in a paused ride in the ordinary game" was of the whole page, with the same veil in both pictures.

### From close to the water

Stills from 0.5 to 1 m over the water, at the crest and in the foot of the wave, today's light and this one, at three moments of a ride.

- **Very faint pale lines on the flat water, along the wave:** not foam (painted red, the foam leaves them as they are). They show in the mirrored sky alone and not in the sun's glints. It is the sky on the tops of small waves. Whether they are the wind chop's was not settled. Not repaired.
- **Thin white dashes and black dots near the horizon:** today's water has them too, fainter. Not repaired.

### What the repairs cost

No price that can be told from the noise. The card's time for one picture, 2646 by 1718 points, High, Big, seed 1, 42.0 s of the sea, the programs in turns for 60 rounds, in a stretch kept free of other jobs (2026-12-24). Milliseconds, the middle and, in brackets, the middle half of the rounds:

| View | Before | Both repairs | The difference, round by round |
| --- | --- | --- | --- |
| The crest and its wall | 19.46 (19.24 to 20.00) | 19.98 (19.54 to 20.56) | +0.31 (-2.69 to 3.53) |
| Foam in front | 27.98 (25.47 to 32.61) | 26.00 (25.44 to 33.16) | -0.42 (-6.92 to 6.91) |
| Along the wave | 14.64 (12.31 to 25.08) | 13.52 (12.53 to 20.54) | -0.82 (-11.63 to 9.01) |

Every difference is far smaller than its own spread, so the two below zero are no saving, and the aim of less than 0.1 ms is neither met nor missed: this measure can't see so little. The third repair is the page's and draws one layer less.

### Checks of the repairs

| Check | Result |
| --- | --- |
| Switch off against 447e33803 | the 117 water programs of three spots, both looks, are the same letter for letter; with the switch on the Canyon's three differ, so the check sees the switch |
| The drawing, the water and the screens (122 test files) | 993 passed, 1 failed: `keptUniforms.test.ts`, the one that failed before this work |
| Types | clean |
| Programs that don't run in the browser | 0 |
| By eye, the same second before and after | 0.7 m over the water at 57.0 s; along the wave at 77.8 s and, 1.5 m over the water, at 79.6 s; from the beach and over the shallows at 79.6 s; from 6 m over foam at 79.6 s; the player's view at 3.1, 4.5 and 5.2 s after the stand |

These pictures are at High. At Ultra the water runs the same program at 1.25 times the points each way; one pair at 5.2 s looks the same before and after. The page's pairs (a ride over foam, the beach at the Canyon) are photographs of the whole page.

**An older fault seen on the way, left alone:** patches of foam with straight edges in the shallows of the Canyon's beach. One stood at 79.6 s of the sea (Big, seed 1) at about x 57 to 60, z -8 to 12, worked out from a picture taken on the sand. It is there with the old light too; the builder of the straight waves has it now.

**An older fault cured in its own commit:** after a fall the hint "Hold Enter to pull the leash in" covered the second line of the prompt above it, because it stood at a fixed distance that fits a prompt of one line. The texts at the top of a ride stand in one column now, always in this order: the prompt (what to do now), the one-time hint, a room's notice, the button that asks for a turned phone. Each takes the place under the one before, however many lines that has, and a new text for that place joins the column (`showInColumn` in `src/ui/RideHud.ts`). A room's notice stood on the very same spot as the one-time hint until now. With a prompt of one line, or none, each text stands where it stood; only with the one-time hint shown does the phone's button move, by about 3 pixels (measured on the page: the hint and the notice at 86.4 pixels from the top, the button at 118.9).
