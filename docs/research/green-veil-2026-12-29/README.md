# Green light under the foam: the marks behind the board (`?grooveAir=top`, `?grooveRim=torn`, `?grooveDark=once`) and the veil of one picture (`?foamGlow=own`)

Four switches, all off by default. The first part is about the marks behind the board; the veil is at the end.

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

**In the running game** (Big waves, the page in real time, two minutes each, a picture counts as blinking when a part of it goes up and back within one picture): High 3 blinking pictures in 4,623, Medium 1 in 6,319. The surfer stood up twice on High (6.7 and 12.0 s on the board) and three times on Medium (1.3 to 4.0 s). Both runs are from before the smear's cure below. The blinking pictures were looked at: sun glitter, old foam and camera jumps while the surfer paddles; none shows the groove. Before, with today's light: 3 on High and 1 to 3 on Medium in one minute each.

## The beige smear (`?grooveAir=top` too)

A smooth beige smear lay in the middle of the groove's foam, strongest at midday and at sunset. It is the same fault in another line: the sun's light through fresh foam asks how fresh the water's foam is, and read the groove's air there. The same moment was drawn in eight ways, each time with one light left out: only without that line the smear was gone. With `?grooveAir=top` this line, too, reads the water's own air (`withDeepAir`, `grooveFoam.ts`). The numbers and the live runs above are from before this second change; the pictures drawn again after it (High, steps 860 to 931) have neither the green nor the smear.

## The strip with straight ends (`?grooveRim=torn`)

Along the outer edge of a hard turn runs a white band. How strong it is follows from three things known at each slice of the groove: how deep the cut is there, whether the side is shallow (within 2 cm) and how hard the board turns. They can jump from one slice to the next, and then the band stopped along that slice, in a straight line across the water.

With `?grooveRim=torn` the band takes the mean over 0.9 m of the board's path to each side, so it runs out along the path, and it tears open in the foam's own grain where it grows weak. Only the band changes: in step 905, where there is none, no pixel differs. It costs the processor 0.009 to 0.012 ms a picture (31 slices).

## The black hollow behind a slow board (`?grooveDark=once`)

Where the board slows after a turn, the hollow behind it was a black hole (Canyon, Big waves, sea 2, 3.4 s after the stand, midday). Two things darken it, each made for itself: the groove's shade takes up to 35 % of the light, and the calmed ripples take the glints. In one spot of the hollow the picture's mean brightness (0 to 255) is 42 today, 51 without the shade, 49 without the calming and 68 without either; the open water beside it is at 63.

With `?grooveDark=once` the shade gives way by as much as the ripples are calmed. The hollow stays the darkest water in the picture, but is dark blue and no hole. It costs nothing that can be measured: one more line in the fine patch's pixels.

Switched off, all three leave the 1,056 programs the same to the letter.

## Two marks that stay

- **An upright edge in the foam** at the end of the same ride (9.7 s after the stand) is no seam. Foam and air run smoothly there, and no line of the sea's grid lies on it. It is the left side of one large hole in the foam's net, which happens to run upright in the picture. A cure would mean another net.
- **The thin light line on the crest** is the drawn lip where it is still thin, with straight ends. It was left alone: the lip's shape is not part of this work.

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

Most of those cells lie under closed white, where nobody sees them. Counted by the share of water the white leaves open (`SEEN=1`, sea 1, 1,200 steps): 961 with `foamWake=lies`, 24 of them by more than 0.2; 5 with `foamGlow=own`, as many as the sea alone has.

**In the page** (Medium graphics, Big waves, 60 s of the sea, every step drawn with both lights): from a camera that looks at the place where the two differ most, 9 pictures of 3,371 hold a veil of two cells or more today and 4 with the new light; the largest today is 6 cells, and it is gone with the new one. From the player's own camera the two did not differ in that minute: a veil that the player sees is rare.

The light under the foam also comes nearer to the sea's own between the jumps: too bright by 216 cells a step in sum on sea 1 before, 134 after; 109 and 65 on sea 2. The white and the lace are the same numbers as before. Switched off, every number is the old one (300 made-up fronts, 150 for each of the two laws, compared bit by bit).

The bench is `bench/glow.ts`.
