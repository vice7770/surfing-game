# No pale green patches behind the board (`?grooveAir=top`)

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

## What stays

Both are in the picture of today too; the order was to keep the groove's foam as it looks.

- A smooth beige smear in the middle of the foam, strongest at midday and sunset. Not looked into; the likely place is the light of fresh foam against the sun, which reads the same air (`waterFreshness`).
- Below the board a strip of foam with a straight end. Without the green it is much fainter.
