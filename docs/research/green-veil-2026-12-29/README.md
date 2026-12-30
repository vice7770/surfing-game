# Green light under the foam: the pale patches behind the board (`?grooveAir=top`) and the veil of one picture (`?foamGlow=own`)

Two faults, two switches, both off by default. The first part is about the patches behind the board; the veil is at the end.

*The builder "foam lies" (Claude Opus 5.6), 29 December 2026, on `claude/green-veil`, from 16c225f88. Off by default.*

## Answers

- **The fault:** in a hard turn on a steep face, pale green patches with straight edges lie behind the board.
- **The cause is one line.** The bubbles of the groove's foam are meant to stay at the top of the water and light none of what is under them; `grooveDeepAir` (`src/scene/water/grooveFoam.ts`) is there for that. It was read one line too late, after the groove had put in its own share (0.3 times its foam). So the light in the water ran through the whole depth under every part of the groove's foam, tinted green on the way, and ended where the groove's slices end.
- **The proof:** the same second drawn twice, with only that line changed. The mint and its straight edges go; the foam's flecks and the dark cut stay.
- **The cure:** with `?grooveAir=top` the water's own air is read before the groove adds any. It covers two more cases found in the code: the turn's splash switched off (`boardSplash`), where the same air went straight into the light, and the patch's rim, where the groove gives way and the water lost its own bubbles.
- **Switched off, nothing changes:** 1,056 programs in 80 settings of the switches (21.2 million letters) are the same as before.

## The numbers

Canyon, Big waves, sea 2, 3.35 to 4.03 s after the stand, Ultra, midday; the ride is stored, the switches are the owner's full list. *Mint* counts the pixels of the 1920 x 1080 picture in which green stands more than 45 over red and more than 8 over blue.

| Step | Mint today | Mint with `grooveAir=top` |
| --- | --- | --- |
| 860 | 3,484 | 23 |
| 865 | 9,505 | 40 |
| 870 | 20,193 | 146 |
| 875 | 31,821 | 427 |
| 880 | 38,150 | 906 |

No pixel grows brighter by more than 60 (red, green and blue added) in the nine steps compared, 840 to 880.

The same second from the player's own camera, at step 880: at dawn 953 pixels of mint before and 0 after; at sunset 1,024 before and 541 after. Those 541 are the wave's own green light in front of the surfer; behind the board none is left. Nothing grows brighter there either.

**A calm turn low on the face** (Canyon, Medium waves, sea 2, 1.9 to 2.6 s after the stand, midday) stays as it was: in nine pictures at most 77 of the 2 million pixels differ by more than 24 of 255, and none holds mint before or after.

**High graphics,** 3.7 to 4.9 s after the stand, the same ride: the most mint is in step 892, 4.2 s after the stand: 49,830 pixels before and 798 after. In every fifth of the 72 steps drawn, no pixel grows brighter, and from step 905 on the two are the same.

**In the running game** (Big waves, the page in real time, two minutes each, a picture counts as blinking when a part of it goes up and back within one picture): High 3 blinking pictures in 4,623, Medium 1 in 6,319. The surfer stood up twice on High (6.7 and 12.0 s on the board) and three times on Medium (1.3 to 4.0 s). The blinking pictures were looked at: sun glitter, old foam and camera jumps while the surfer paddles; none shows the groove. Before, with today's light: 3 on High and 1 to 3 on Medium in one minute each.

## What stays

Both are in the picture of today too; the order was to keep the groove's foam as it looks.

- A smooth beige smear in the middle of the foam, strongest at midday and sunset. Not looked into; the likely place is the light of fresh foam against the sun, which reads the same air (`waterFreshness`).
- Below the board a strip of foam with a straight end. Without the green it is much fainter.

# The veil of one picture (`?foamGlow=own`)

**The fault:** under the edge of the white a pale green patch stands up for one picture and is gone in the next, with edges along the grid of the sea.

**The cause:** the light of the air in the water is air times depth, and the graphics card draws each of the two in straight lines from node to node. Beside a node with much air the depth of its neighbours must come down, or the middle between the two fills with light. `FoamUnder.keepGlow` (`src/scene/foamLive/foamUnder.ts`) does that, but left out every neighbour that carries foam itself, also one whose foam had begun that very step: air 0.01 and still 0.4 to 0.8 m deep. For one step the middle was lit; in the next that neighbour had air of its own and less depth. The sea, the lip and `?foamWake=lies` have no part in it: it is older than that switch.

**The cure:** such a neighbour goes on being brought down, less and less as its own foam brings air, and not at all from half of the other's air on.

| Big waves, 1,500 steps, no page: cells whose light goes up and back within one step by more than 0.1 of full milk | Sea 1 | Sea 2 |
| --- | --- | --- |
| The sea alone, no foam | 171 | 0 |
| The older foam | 66,120 | 26,690 |
| `foamWake=lies`, as in the game | 48,874 | 20,854 |
| `foamWake=lies` with `foamGlow=own` | 198 | 10 |

The light under the foam also comes nearer to the sea's own between the jumps: too bright by 216 cells a step in sum on sea 1 before, 134 after; 109 and 65 on sea 2. The white and the lace are the same numbers as before. Switched off, every number is the old one (600 made-up fronts, both laws, compared bit by bit).

The bench is `bench/glow.ts`.
