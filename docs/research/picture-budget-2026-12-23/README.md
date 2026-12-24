# What a picture costs, and where the time went (2026-12-23)

The question: on the owner's screen (2646 x 1718) the sea guard shrinks today's picture (d3db6830c); on 10 December (a8cabeee) it did not. Is that the game or the way it was measured, which change did it, what is one picture made of, and what can be saved without changing it?

Rig, unless a line says otherwise: Canyon, Big, midday, calm, High, seed 4, production build (`vite build`, `vite preview`), headless Chrome on Metal, the owner's address without the sea guard. "Held" means the sea stands still and only pictures are drawn, several in a row, until the card is done. The two places are the ride (sea second 300) and a crest at 8 m (second 325).

## What the quiet window showed (21:48 to 22:06 UTC, every other program of ours paused)

### 1. It is the game, not the way it was measured

December's own survey, unchanged, on both builds on one machine: Ride, 2611 x 1422, 60 s (40 s without the guard). Load is the one-minute figure at the start and end of the run.

| Run | Load | Guard | Drawn at | GPU, middle / slow end | Sea's pace |
|---|---|---|---|---|---|
| 10 Dec, first | 4.0 to 4.4 | on | 2611 x 1422 | 9.1 / 10.4 ms | 1.00 |
| Today, first | 4.4 to 4.2 | on | 2611 x 1422 | 13.0 / 13.9 ms | 0.99 |
| Today, second | 6.0 to 13.0 | on | 2219 x 1209 (shrunk) | 10.6 / 13.7 ms | 0.99 |
| 10 Dec, second | 13.0 to 7.0 | on | 2611 x 1422 | 9.0 / 11.0 ms | 1.00 |
| Today | 7.0 to 5.5 | off | 2611 x 1422 | 12.3 / 14.6 ms | 0.97 |
| 10 Dec | 5.5 to 5.6 | off | 2611 x 1422 | 8.6 / 9.7 ms | 1.00 |

All pictures came at 60 a second. Something raised the load during the second pair, and I do not know what; today's build was shrunk there and December's was not.

One held picture at the owner's 2646 x 1718, each build with its own address:

| Place | 10 Dec | Today |
|---|---|---|
| Ride | 9.8 ms | 16.6 and 16.9 ms (two runs) |
| Crest at 8 m | 6.8 ms | 15.9 ms |
| Ride, 1280 x 720 | 4.7 ms | 7.3 ms (8.0 in a run under load 10) |
| Crest, 1280 x 720 | 3.2 ms | 6.8 ms |

The two addresses differ in about 25 switches, the straight wave among them. So this compares the two games as they were played. It does not yet separate the code from the switches.

### 2. Which change

Taking the water back to how it was before 1b05df076 (13 December: see-through, with the beach's wash) saves, at 2646 x 1718:

- **Ride:** 3.2 ms (9 of 9 rounds) and 3.4 ms (7 of 7), about half of the gap.
- **Crest:** 6.3 ms (7 of 7), about two thirds of the gap.

It saves less at smaller sizes: 2.6 ms at 2250 x 1461, 1.2 to 1.4 ms at 1280 x 720 on the ride.

**Which part of that change costs is not known.** Each part alone did not explain it:

- The wash's code taken out, the water still see-through: 0.25 and 0.4 ms on the ride, -0.15 at the crest. That is inside the noise.
- The water opaque, the wash's code still in: 2.7 ms saved at the crest, but 1.9 to 2.3 ms DEARER on the ride.
- Not tried: the wash's code out together with its look-up of the seabed, and both parts out in turn.

The rest of the gap, about 3.5 ms on the ride and 2.8 at the crest, is not traced.

### 3. The sea's step

The middle step was 11.3 and 12.0 ms (December, guard on), 16.5 (December, guard off), and 16.3 to 16.5 in all three of today's runs. December's build shows both values, and 16.5 is close to one picture at 60 a second, so the number seems to include waiting for the picture. It does not show that the sea's own work grew.

### 4. What one picture is made of (today, 2646 x 1718, 7 rounds)

How far two equal pictures read apart in this list: up to about 0.6 ms, and single lines stray to about 1.2. Lines below 1 ms are not findings. With 64 lines, a few will look like a gain by chance.

| Taken away | Ride | Crest |
|---|---|---|
| All of the water's shading (one flat colour) | 13.2 | 12.4 |
| Water as before 1b05df076 | 3.4 | 6.3 |
| The rider seen through the water (`seeThrough`) | 2.6 | 2.4 |
| The glow in the water (cut from the program) | 1.8 | 1.5 |
| The seabed mesh | 1.0 | 1.1 |
| Whole picture | 16.9 | 15.9 |

Declined, so not a saving: the switch `farWater` set to `band` (1.5 and 1.5 ms). The owner chose on 12 December to leave it off.

The lines overlap and must not be added up. The water's shading is about four fifths of the picture. No single body, board, spray or foam mesh stood out of the noise.

### 5. Full size on the owner's screen

The same page let go, without the guard: at 2646 x 1718 the sea ran at 0.17 to 0.21 with 46 to 52 pictures a second; at 1911 x 1241 it ran at 1.00 with 60. With the water as before it was better in each of the four neighbouring pairs (0.84, 0.53, 0.30, 0.23), but that number fell all through the run while the load was up, so its size is not a result.

## Facts from trial runs on a busy machine (pictures only, no times)

- One held picture draws in four passes: the caustics (512 x 512), the rider under water twice (half size, 4 samples), and the scene straight into the canvas. The glow is off on High.
- The same held picture drawn twice is the same in every pixel, so a comparison of two versions can be exact.
- **The bed that nobody sees.** (Its gain: ride 0.07 and 0.45 ms, inside the noise; crest 1.45 ms, 7 of 7 rounds, one run.) With `bedFade` nothing of the caustics and the bed's detail is left below 1.25 m, yet both are worked out there. Left out: 0 of 4,545,828 pixels change on the ride at 2646 x 1718.
- **A yellow band along the foam: a fault in the game, repaired on this branch.** The ride's water has been a see-through mesh since 1b05df076 (13 December). The roller's raised foam is see-through too and had the same draw order (-1), so three drew the one whose origin is farther from the camera first. Where that was the foam, its soft edge lay over the sand instead of the water.
  - In the untouched game, player's camera, ten moments between 282 and 312 s: the band was there at one (295.6 s, the surfer down in the white near the beach), and that was the only one where the foam came before the fine water around the camera.
  - The foam now draws after the water (-0.5). At the same moment the band is gone: `yellow-edge-before.jpg`, `yellow-edge-after.jpg`. The surfer lies a little differently, because the two pages did not run in the same steps.
  - It is worse from other places. On the two held pictures of this report (a fixed camera, not the player's) broad bands lie under and beside the broken foam. There the new order changes 75,224 pixels of 921,600 by more than one step of 255 on the ride and 28,327 at the crest (1280 x 720, build d3db6830c, the order switched in the running page): `yellow-ride-before.jpg`, `yellow-ride-after.jpg`, `yellow-crest-before.jpg`, `yellow-crest-after.jpg`. So how often it shows depends on where the camera stands. How often it shows in play has not been counted.
  - The same fault lies on the beach. Walking into the water at the Canyon (Big, sunset, the game's own camera), a strip of bare sand with straight edges covers the shallow water. Switched in the running page it is there with the old order, gone with the new, and back with the old: `yellow-beach-before.jpg`, `yellow-beach-after.jpg`.
  - It changes the picture only where the order was wrong. Its cost: -0.4 and -0.55 ms on the ride and -0.3 at the crest, so perhaps a little dearer, inside the noise.
- **The wash in deep water.** From 0.38 m down nothing of the beach's wash is left. Worked out only above that: 0 of 921,600 pixels change at both places at 1280 x 720. Its gain: none measured (0.03 and -0.05 ms on the ride, -0.1 at the crest), so it was tried and left out: this branch does not have it.

## The three savings on this branch, and what they do to the picture

Their gain is not measured yet: that needs the next quiet window. Each was compared with itself undone, on a sea that stands still, at 1280 x 720 and 2646 x 1718, in the owner's build 447e33803 with the reef's straight waves.

- **The glow only where the foam leaves some** (39dd67317): 0 pixels change at every place.
- **The rider's layer drawn only in the box he fills** (7e834e9b4): 0 pixels in six of eight comparisons with the light on; on the ride 37 of 4,545,828 (and 1 of 921,600), by one step of 255. In the build before it (d3db6830c) at most 55, by one step.
- **The deep water solid and first** (dde3f47d9 for the coarse water, 14cea4d0c for the fine water round the camera, f2a0309eb the repair below). It needs the foam's repair 37e3d83fa. With the big-wave light on, at the ride, the crest and two broken waves: at 2646 x 1718 at most 104 of 4,545,828 pixels change, up to 15 of them by more than one step (the largest by 18); at 1280 x 720 at most 29 of 921,600, up to 3 by more than one step (the largest by 43). One comparison at the crest, 1280 x 720, was void, because the sea still moved one step after it was held. The same proof with the light off is not finished.

With the big-wave light on (High and Ultra, the owner's game since 23:57 UTC on 23 December) the glow is not drawn, and the seabed that nobody sees is already left out. So the first saving above and the seabed's help only a player who turns that light off or plays below High.

**Why the deep water needed a repair.** At the first places it matched the old picture to within 52 pixels. At broken waves it did not: up to 203,728 of 4,545,828 pixels changed, most by one step, a few by up to 34. The coarse water and the fine water share one material, and three makes two programs for it: one for a mesh with normals and one for a mesh without. Both meshes draw with whichever was made or fetched last. The deep rows always took the first. With the water's own material on the deep rows the difference was 0, so it was neither the cut nor the order. They now take the program the water has.

This also means the game itself can draw the same water in two slightly different ways (the place where it looks up its shadow, and the flat normal). Whether that changes while somebody rides is not counted yet.

**An older fault, seen on the way and not repaired here.** At the end of a breaking wave a pale, half see-through patch with straight edges can lie in front of the foam's foot (sea second 336.79). It is the same with the foam in its old order and the savings undone, so it comes from neither. It goes when the churn clouds are hidden (`canyonWhitewater.ts`). Why a cloud ends in a straight edge is not known.

## What proves the seabed saving

The pixels were compared with the change made in the running page, on a sea that stands still. The built game's water program was then compared with the program before, word for word: only the tested lines differ (that build also had the wash's lines, since left out). The two changes on this branch touch drawing files only; no file of the sea or of the ride is changed. No ride was run to check that.
