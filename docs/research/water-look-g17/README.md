# Round G17: the Canyon's water under a low sun (`?waterMood=bold`, a trial)

**The owner's ask (2026-12-23, about 16:35 UTC):** can our water look like the big-wave demos people make now? They saw a first picture of this trial beside today's water, and to "is this darker water the direction you want for the Canyon?" they answered: "Yes, go on" (17:39 UTC).

**The branch:** `claude/water-mood`, from the owner's build a5619759e.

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

### Three faults and their causes

- **A dark line in the sea behind the wave:** the foot of the next wave, 75 to 78 m out, where the water is 0.2 m below the mean. It mirrored that wave's own dark front. It is not a seam: it stayed when the edge band and the far sea were hidden. The wave's own mirror now fades between 20 and 70 m.
- **A white patch on the wave's top** under the sun, in the second after the take-off: seen at a flat angle the glints stand so close that they are one sheet. They dim there, on waves nearer than 70 m only, so the open sea keeps its road of light. The brightest 160 by 24 pixels of the top went from 0.41 to 0.25 of white at 1.2 s, and the crest in the bottom turn from 0.44 to 0.34.
- **Dark dashes along the crest:** the game gives no body colour to a ripple turned away from the eye. With the switch those ripples lean back to the eye.
- **Pale lines with corners by the surfer:** the foam pattern, not a seam. Painted red, the foam turned them red.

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

### Limits

- It needs the full glitter and `?faceLight=midday`, which the owner's address has. Without them the sky changes and the water's program does not.
- The Canyon only, and the Rich look only.
