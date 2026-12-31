# Dawn and sunset in the big-wave light

*Claude builder (Opus 5.6), 29 December 2026. Base: ab6036df0. Branch: `claude/mood-hours`. Nothing here is in the owner's game.*

The owner: "the morning and afternoon light on the water doesnt look that good or realistic?", and to building it: "Yes, build it".

## The answers

- **The switch is `?moodHours=on`,** off by default, `undefined` in an online room. With it the big-wave light (`?waterMood=bold`) has a dawn and a sunset, at the Canyon and in the Peeling tube. Without it every hour is midday, as today.
- **Midday is the same to the last pixel** with the switch on and off, in the Canyon and in the tube. Its programs are the same to the letter.
- **It costs nothing measurable:** the three hours lie within 0.1 ms of each other.
- **Rides keep their numbers.** Only drawing changes.
- **The suns stand higher than in their photos:** dawn at 9 degrees, not 2.1, and sunset at 12, not 6.1. Lower, the face of the wave is nearly black at dawn.
- **On Low graphics nothing changes.** Low has no big-wave light, so its dawn and sunset stay the older ones.

## What it does

`src/scene/water/moodHours.ts` holds one table with every number of the three hours. Midday's row is today's light.

| | Dawn | Midday | Sunset |
| --- | --- | --- | --- |
| Photo of the sky | the game's own sunrise | the cloudy midday | the game's own sunset |
| Sun over the horizon | 9 degrees (photo 2.1) | as today | 12 degrees (photo 6.1) |
| Sun to the side | 30 degrees left | as today | 50 degrees right |
| Sight in the haze (since 30 December only for the first 100 m; behind it `air=sun`, `../air-light-2026-12-29/README.md`) | 6 km | as today | 8 km |

- **The water** mirrors the hour's photo and has the hour's own depth colour, sun path and glints. The face stays dark and clear. The gold lies only under the sun.
- **Foam, foam pieces, spray, lip, surfer and track** take the hour's light: shade from the sky, a warm edge towards the sun (`src/scene/water/hourTints.ts`).
- **The Canyon's sand** is painted and no light reaches it. The switch multiplies its colour at dawn and sunset, so it no longer stands as bright as at noon.
- **Loading:** only the photo of the chosen hour is read.

## What was checked

All on High at the owner's address unless a line says otherwise. The switches were read from the sea's own settings.

**Midday, byte for byte.** Two ways, each picture compared as a file:

- **Two pages, one opened with the switch and one without.** The same on a Big wave (steps 100, 770, 1150, 1200), a Medium wave (650) and in the tube (100, 300, 430). Without the switch dawn and sunset are midday too. With the big-wave light turned off, the older dawn and sunset are the same in both pages.
- **One page: switch on, on after a sunset, off, on again.** The same at the Big wave's step 1200, the Medium wave's 650 and the tube's three. Medium and Low graphics at step 650 too, on earlier code of the branch.

One small thing on the way, not from the hours. On the Medium wave at step 650 the first midday of a page and every later one differ after any change of the light: the outline of the surfer's shadow, and 7 % of the picture's points in the far water, nearly all by one brightness step of 255 (13 at most). A page without the switch does the same, to the same two files. The cause was not found; none of the 183 numbers read from the light and the water differs.

**Price of one picture,** 1600 x 900, one page of ours alone, rides of others on the processor:

| | Dawn | Midday | Sunset | Midday, switch off |
| --- | --- | --- | --- | --- |
| Canyon, High, step 650 | 10.04 ms | 10.04 | 10.02 | 10.23 |
| Canyon, Medium graphics, step 650 | 6.38 | 6.36 | 6.36 | 6.90 |
| Tube, High, step 430 | 12.83 | 12.73 | 12.84 | 12.72 |

**In motion.** One whole ride on a Big wave, 676 pictures at 60 a second, 1920 x 1080, at dawn, at sunset, and at midday on the base. Every picture of dawn and sunset was looked at, the last four of sunset only by the search for jumps. Nothing jumps that midday does not have too.

Flicker, counted beside today's midday. A flash is a point that is brighter by more than 40 of 255 in one picture than in the one before and after it, with the water's own movement taken out:

| Part of the glitter | Bright points in 10,000 | Flashes in 10,000 | Flashes per bright point |
| --- | --- | --- | --- |
| Bright middle, midday (base) | 728 | 385 | 0.53 |
| Bright middle, sunset | 836 | 359 | 0.43 |
| Thin, midday (base) | 210 | 301 | 1.43 |
| Thin, dawn | 225 | 304 | 1.35 |

So the golden glints flicker no more than midday's.

**Changing the hour,** built game, dawn to sunset to midday and round again:

- On the wave's page, with a ride at each hour: no error, no gap over 0.12 s once the picture stands. Each hour reads only its own files. The pause menu has no row for the hour.
- In the Wave Lab, live: no error. The first low sun after opening the page stops the picture for 0.37 to 0.47 s (four starts), every later change for 0.15 s at most. The older light, once the browser knows it, has no gap over 0.12 s. The cause is the making of the low sun's programs; the cure would be a new path through the preparation in `main.ts`, not built.

**Rides.** One Big ride played on the base at midday and on the branch at dawn and at sunset has the same result line. The quick stability report, the switch on against the base: 26 rides from 27 processes, all 5,803 rows the same to the last digit. Only the address, the name of the switch and the clock times differ.

**The walk on the beach** at the three hours in the built game: no error, the bar's evening lamps burn at dawn and sunset.

**Tests:** 69 files with 810 tests pass: everything that draws the water, the foam, the spray and the sky, and the game mode, online play and the sea's host. Types and build are clean. The whole suite has not been run.

## What still looks wrong

- **An upright edge in the foam** (Big ride, steps 1223 to 1232). Midday has it too; the dark foam of dawn shows it more. Its cause was not looked for.
- **Midday's glitter still ends in the straight line** that is cured at dawn and sunset (next part), unless `?glintEdge=soft` is on (off by default).
- **The first low sun in the Wave Lab** stops the picture for up to 0.47 s, see above.
- **No gold through the thin top of the wave.** Real photos against the sun have it.
- **Too bright for a dawn:** the pool's concrete bank (200 of 255, midday 229) and dunes, and the bushes on the Canyon's dune.
- **Not from this work, midday has them too:** light and dark blocks in the thin lip at step 470, the seam under the horizon (cured at dawn and at sunset since 30 December by `air=sun`).

## The straight upright line where the glitter ended

Seen in the sunset film from 1.8 s on. Cured in a commit of its own after 74b244577, behind the same switch.

**The cause.** The border of the glitter is the sun's road: it stands at a fixed angle beside the sun and moves with the camera. The straight line in it comes from the wind waves (`waterChop.ts`), six endless straight waves. The crests of three of them run out to sea, 20, 25 and 40 degrees to the right, so away from the eye and upright in the picture, and the road of a sun at 50 degrees ends on them.

How it was found, one held picture (step 783) and one thing changed at a time:

- **The camera 3 m to each side:** the border stays with the camera, not on the water.
- **No rim is near it:** neither the patch of the board's track nor the steep wall ends there, and the large surface's slope is smooth.
- **The slope's mean along upright columns** spreads by 0.032 with the wind waves alone, where chance gives 0.010. Each of the three ripple layers stays at or under chance.
- **Without the wind waves** the border stays and the line goes. Taking one of the six away is not enough.

**The cure** is one line in the low sun's own program (`CHOP_SWING`, `hourTints.ts`): each crest swings to and fro over twice its wave's length, just as far as makes its mean along a straight line nothing. The waves keep their steepness.

| Step 783, sunset | Before | Without wind waves | Cure | Half the wind waves |
| --- | --- | --- | --- | --- |
| How far the border wanders between five belts of the picture, columns of 1600 | 9 | 13 | 29 | 12 |
| Spread of the slope's mean along upright columns | 0.033 | 0.012 | 0.019 | 0.019 |

Half the wind waves was tried and left: the line stays to be seen, and the water loses relief.

Checked from the finished source, High, Big wave:

- **Midday is the same byte for byte** as at 74b244577 (steps 100 and 770), and so are the older dawn and sunset with the big-wave light off.
- **The line is gone** at sunset at steps 783 and 845. Between the five belts the border now wanders by 25 and 52 columns, before by 9 and 27. Dawn keeps its look (step 770).
- **The price** at step 845: midday 9.64 ms, dawn 9.74, sunset 9.62, midday with the switch off 9.57, with other pages running. At step 783 the readings of all four lie between 12.8 and 18.4 ms, too noisy to tell them apart. Sunset before and after the cure was not timed side by side.
- **In motion** (the sunset film's steps 693 to 900 again): no straight line in the pictures looked at (730, 783, 830, 880). The flicker of the glitter is 34 to 40 of 255 at steps 720 to 845, before 35 to 41, and the dark water's 9 to 11 as before.
- **The tube** (steps 100 and 300): midday the same byte for byte, dawn and sunset keep their look.

Not looked at with the cure: Low, and Medium waves.

### Midday, behind `?glintEdge=soft`

The same swing in midday's program (`glintEdge.ts`), off by default, pinned absent in online rooms. With the hours' switch dawn and sunset have it already, and this one adds nothing there. Without it midday is the same byte for byte as at 74b244577: Big ride step 100, tube steps 100 and 300.

**Where it shows.** The six straight waves are drawn on Medium, and on High and Ultra only where the sea does not run on the graphics card. With WebGPU, High and Ultra draw another wind sea (`FftChop`), whose glitter showed no straight line in the pictures. There the cure changes nothing: eight of nine pairs are the same byte for byte, in the ninth 12 pixels differ by at most 2 of 255. The films and pictures of this work on High were taken with the sea on the processor, so they have the six waves. The hours' light was looked at with the other wind sea too (steps 100, 250 and 783) and holds.

**What it does**, seen on Medium and High:

- **Midday, paddling:** the far glitter was cut into upright beams that swept sideways like shutters. With the cure it is one road with a ragged border. The spread of its columns falls from 3.1 to 2.4, lower in 31 of 31 pictures on High and in 24 of 25 on Medium.
- **Midday, in the turn, and the tube:** a small change, hard to see without the pair.
- **Sunset, in the turn:** the straight line goes (Medium, High, Ultra).
- **Dawn:** no straight line before, so no gain. The water looks a little more broken.

**In motion** (3 s of midday paddling, a picture every 0.1 s): no crawling and no new shimmer. From one step to the next the far glitter flickers by 6.5 of 255 with and without, the near one by 18.9 against 19.9. From tenth to tenth the change is the same within 0.2.

**The price** in one page, before and after in turns, ms a picture: midday paddling 13.76 and 13.59, midday in the turn 9.28 and 9.38, sunset in the turn 9.43 and 9.46. No difference beyond the noise.

## For the go-in

- The wave's page tells the player at dawn and sunset that the Canyon and the Peeling tube use the big-wave light and that it can be turned off (`cond.time.bigWaveLight` and `cond.time.bigWaveLight.tube`, `src/ui/SurfScreen.ts`). It stands there because the hour changed nothing. With this switch the hour does change the light, so the note must go. That page belongs to the menus and was not touched.

## What failed on the way

- **The suns where the photos have them:** at 2.1 degrees the wave has almost no light on its face.
- **Pink patches at dawn and orange ones at sunset in the foam against the sun.** Fresh foam has a glow of its own against the sun, which reads the sun's colour directly. The hour's table now holds it down (`glow`, 0.4 at dawn and 0.15 at sunset).

## Not checked

- Ultra, online rooms by hand, the M1 and other browsers.
- The game's frame rate on a whole ride at dawn and sunset; only held pictures were priced.
- The tube in motion at dawn and sunset.
