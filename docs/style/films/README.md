# The films behind the menus: how to make them

*28 December 2026, by the style keeper on the M1. For whoever makes them on the M4 Pro. You need to know nothing else: start here.*

The menus show a film behind the words. There are two breaks and three hours, so there are six films. **Since 29 December 2026 all six show surfing**: one surfer who stands up, turns and rides up the wave. How they are made: [The surfing films](#the-surfing-films). Before them, for one day, stood six films of waves alone, made with [the steps](#the-steps) further down; they are in the history (2aca7aa08). For either you need no code in the menus: **you only add files.**

## What the owner wants

> I want the game to be like a grand tourism type for surfing but instead of jazz is surf chill beach music [...] Then also the type of menu flow and videos while navigating the app too.

Of the page with the three short films, on 28 December 2026:

> looks great, exactly images of the game in a relaxed setting

And why the M4 makes them, the same day:

> let the m4 record the videos [...] M1 doesnt have enough processing for the graphics

After the wave films, on 29 December 2026:

> I would like t record videos of surfing. Not just waves and the camera going thro waves. And then add to the main screen.

## The rules

1. **Calm.** Half speed, one long look, no cut, no zoom.
2. **The game's own light, colour and shape.** Nothing is made brighter, warmer or sharper afterwards. A picture is only cut to size. If a film comes out flat or murky, say so and show it. Don't mend it with colour.
3. **One surfer, never cut off.** Crouched about a quarter of the height, standing about a third, and always between 34 % and 76 % of it, because a wave's page shows only that band. No fall, no empty board. No words, no labels, no meters, no sound. (The wave films had nobody in the picture.)
4. **A loop without a jump.** The last second is blended into the first; with a surfer only 0.4 s, or one sees two people.
5. **In the wave films the horizon stands at 58 % of the height**, counted from the top. The breaking part of the wave stays between 35 % and 75 % of the height, near the middle. The tool does this.
6. **A third with nobody in it, from the first picture to the last:** the right third of an hour's first film, the left third of its second. That part stands behind the player's own surfer on "Your surfer", and there a second surfer looks like a fault. Spray may reach in. Look before a film goes in: `swift docs/style/tools/film-crops.swift public/films <a picture outside the repository>.jpg 690 1080 100 0` lays out both thirds of every film in under a minute. The third to fifth film of an hour show their left third too (`--at-3` in `src/ui/magazine/pages.css`). One with another number needs its empty third named there; a test says so.

## The surfing films

**Drawn again on 1 January 2027** (in the owner's game and in `main` since that day, at the owner's word), with the game of 31 December (the sea in sets, the new turning rule, the light on the surfer). New rides: an old ride file does not lie on the new sea.

| Name | The ride (seed, second the surfer is placed, hand) | Surfer | Length | File begins |
| --- | --- | --- | --- | --- |
| `canyon-midday` | Canyon, Big, 1, 136, `s3d70n4` | `surfer1`, spring suit, coral | 12 s | 5.8 s |
| `canyon-dawn` | Canyon, Big, 1, 148, `s3d70n4` (`lead: -0.2`) | `surfer3`, full suit, teal | 10 s | 4.2 s |
| `canyon-sunset` | Canyon, Big, 2, 144, `s3d70n4` | `surfer4`, spring suit, teal | 12 s | 5.8 s |
| `pool-dawn` | the Peeling tube, 1, 41.25, `s100d55`, 1 m along; about 3.3 m from the lip (29 December: 6.9 m) | `surfer2`, full suit, coral | 9 s | 4.7 s |
| `pool-midday` | the same ride, about 3.3 m from the lip (29 December: 6.9 m) | `surfer4`, spring suit, sand | 9 s | 4.7 s |
| `pool-sunset` | the same ride, about 3.3 m from the lip (29 December: 6.9 m) | `surfer5`, board shorts, coral | 9 s | 4.7 s |

The first films are drawn with Big-wave light on, half speed, on Ultra, from the game's own rides: nobody is placed or moved by hand, only the camera is planned (cameras as on 29 December). A hand `s3d70n4` is `{"drive": "surf0.3-70-4", "hold": "crouch", "from": 0, "until": 4}`; `s3d55n4` the same with 55, `s5d70n2` is `surf0.05-70-2`, `s100d55` is `surf1.0-55-2` held in Crouch from the stand. "1 m along": the surfer is put 1 m further along the wave, toward the lip, than the game does (`along: 1` in the scout's job).

**In the pool, keep near the tube.** The distance is along the wave, from the board to the place where the lip is just thrown, as a middle over the second to the fourth second after the stand. At 6.5 to 7 m the lip is cut off by the right edge of the picture in the low turn; at 3 to 4 m the whole mouth stands beside the surfer. It is counted from the ride's rows: `-5.5 * (t - period * (n + 0.5) + dx / 5.5 - 1.1)`, with `dx` the board's x from the sea's focus and `n` the number of the pulse (`PoolWave.ts`).

**A film begins in the low turn, not at the start of the ride** (`start` in the job). The still is the film's first picture, so a page opens with surfing. The blend from the ride's end to its beginning lies inside the film.

**How to make one:**

1. Build the three tools: `node_modules/.bin/rolldown scripts/surf-film/scout.ts -o dist/scripts/scout.mjs --format esm --platform node`, the same for `camera.ts` into `camera.mjs`, and `swiftc -O scripts/surf-film/pack.swift -o dist/scripts/pack-film` (Xcode's command line tools are enough). The sharp stills need a Python with Pillow 11.3 or newer, which writes AVIF: name it in `PYTHON`. Apple's own AVIF encoder leaves green and violet patches in glittering water at this size. Write `address.txt`: `?` and the page's switches from `index.html`, joined by `&`.
2. Ride many surfers without drawing them: `ADDRESS=address.txt JOB=job.json OUT=rides node dist/scripts/scout.mjs`. The job: `{spot: "canyon" or "pool", swell: "big", seed, before: 4, rides: [{name, placed, hand: {drive: "surf0.3-70-4", hold: "crouch", from: 0, until: 4}, seconds: 14, tail: 0.5}]}`. The Canyon's sea takes about four minutes to start, the pool's seconds. Try 30 hands and more on each wave, and choose by the turn, not by the length.
3. Write the film's job: `{name, time, bigWaveLight, lead, seconds, start, camera: {distance, angle, height, fov, wide}, surfer: {body, outfit, color}, address: "address.txt"}`. `lead`: seconds before the surfer stands. `start`: the second of the ride at which the file begins.
4. `node scripts/surf-film/menu.mjs rides/<ride>.ride.json film.json out` draws every picture at 3840 by 2160, from a game drawn 1.5 times larger each way, and keeps them as JPEG at its best (5 MB each, 2 GB a film: delete them afterwards). Then it packs the four files and makes a sheet and three full pictures. It says `farthestApartMm`: 0, or the ride does not lie on this game's sea and must be scouted anew. With `--pack` it only packs pictures that are there. Nothing else in `src` may be edited meanwhile: the page would load itself again.
5. Look at the film three times. It ends while both feet are on the board. Then copy `out/<name>.mp4` and `.webp` into `public/films`, `out/sharp/<name>.mp4` and `.avif` into `public/films/sharp`, and build.

On a Medium wave the surfer seems to stand on a flat sea: take Big. **Known and left:** in the pool the surfer rides in front of the tube and is never covered; two faint surfers show for 0.4 s; at sunset the pale board is hard to see on the bright water.

**The night of 29 December** (the films before these): all six were drawn again with the soft glitter (`glintEdge=soft`) and the still foam (`foamWake=lies`), same rides and cameras. `pool-midday` starts at 8.4 s like the other two of the pool.

**The evening of 29 December:** the big-wave light got a dawn and a sunset of its own (`moodHours=on`), and the thin lip beside the white water is drawn only where the wave is steep (`lipThrow=steep`). Five films were made again with both, with the same rides and cameras; `pool-midday` shows neither, so it stayed. When the game's look changes again, make the films again that show it: the ride files and jobs are not in git, so the table above and the job in step 3 are the recipe.

**The evening of 1 January 2027:** all nine were drawn again at 3840 by 2160 with the game of that day (`3d2f760d0`), same rides and cameras (`farthestApartMm` 0 in each). The groove behind the board now melts (`grooveTrail=melts`).

### The second films

Each hour of the Canyon has a second film, `canyon-dawn-2`, `canyon-midday-2` and `canyon-sunset-2` (`LATER_FILMS` in `menuFilms.ts`; a film is listed only when its file is there). **On a page with a break and an hour they take turns with the first film of that hour** (`filmAfter` in `src/ui/magazine/FilmFrame.ts`): when one has ended the next fades in. The pool has one film for each hour; there it runs as a loop.

| Name | Light | Camera | The ride (Canyon, Big) | Surfer | Length |
| --- | --- | --- | --- | --- | --- |
| `canyon-dawn-2` | Dawn | the player's own (`"view": "play"`), `lead: -1.35`, `warm: 8` | 1, 148, `s3d55n4` | `surfer1`, spring suit, teal | 13.4 s |
| `canyon-sunset-2` | Sunset | the same | the same ride | `surfer2`, spring suit, coral | 13.4 s |
| `canyon-midday-2` | Midday | planned, high and to the side: `{distance: 22, angle: 55, height: 9, fov: 26, wide: 30}`, `"close": false`, `lead: -0.8` | 1, 148, `s3d55n4` (the ride of `canyon-dawn-2`) | `surfer5`, spring suit, coral | 12.4 s |

Since 1 January 2027 each has a still of its own, its first picture: on the main menu it is a scene like the others.

In these three the surfer is small, about a tenth of the height: that is the wide view the owner liked, and rule 3's sizes are not met. Each begins at its own first picture. They are written **without the blend** (`"fade": 0`), because they never run twice in a row.

**The blend shows two faint surfers for 0.4 s** in the six loops: at 5.4 s (`canyon-dawn`), 5.8 s (`canyon-midday`, `canyon-sunset`) and 3.9 s (the pool, where the palms also stand double).

**Seen in these films, the game's own and not mended:** in `canyon-midday-2` thin white blades and then a curved white line behind the board (about 1 to 3.5 s), then a dark straight trough (about 4 to 6.5 s); in the pool the tail of the board goes under the water in the low turn; in `canyon-dawn-2` and `canyon-sunset-2` a ribbon of white with a sawtooth edge behind the board (about 2 s) and dark straight streaks after it (about 3.5 s); in `canyon-dawn` small white dots that float in the sky; at sunset the pale board is hard to see on the bright water. The pale straight-edged patches of 29 December were not seen in the new films.

The job of every film also names the surfer's look. The address for all of them is the page's whole list of switches (109 on 31 December).

### The sharp turns

*2 January 2027.* The owner asked for the sharpest rides as films for the lobby, “long and short and simple”. Four films, two short ones (only the turn at the top) and two long ones. They have no blend (`"fade": 0`), like the second films, and each begins at its own first picture.

| Name | The ride | Seconds after the stand | Camera | Surfer, board | Length |
| --- | --- | --- | --- | --- | --- |
| `canyon-sunset-3` | Canyon, Medium, `medium1w2-dg4_0_2` | 2.9 to 6.1 | 7.5 m, 33 degrees | `surfer2`, rash vest, coral; `sea-glass` | 6.4 s |
| `canyon-sunset-4` | Canyon, Big, `big1w4-pg2_1_6n4` | 5.5 to 9.0 | 7.5 m, 33 degrees | `surfer1`, spring suit, teal; `sunset-fade` | 7 s |
| `canyon-sunset-5` | Canyon, Big, `big1w4-q1g4_5_11n2` | 3.5 to 10.0 | 8 m, 34 degrees | `surfer3`, rash vest, sand; `midnight` | 13 s |
| `canyon-midday-3` | Canyon, Medium, `medium1w2-pg5_0_10` | -0.4 to 5.6 | 8.5 m, 34 degrees | `surfer5`, rash vest, teal; `coral-rail` | 12 s |

**The rides** were found by a search over many hands on two waves of seed 1, with the game `44c646445` and a hand that can press Snap. They do not lie on the sea of a later game, so these four films were drawn with that built game (without `instruments`) on High, not by `menu.mjs`, whose rides are drawn on Ultra. The pictures, 3840 by 2160 from a game drawn 1.5 times larger, were then packed by `menu.mjs --pack`. The ride files are not in git: to make these films in a later look, search new rides.

**The camera** is planned by `scripts/surf-film/snapplan.ts`: `UP=0.12 LEAD=0.35 ANGLE=60 HIGH=1`, with `DIST` and `FOV` from the table. **How far the drawn ride lies from the stored one** in the shown seconds: 0 mm on Medium; on Big at most 2 mm in `canyon-sunset-4` and 7 mm in `canyon-sunset-5`. Never show those two later than 10 s after the stand.

**Seen in these films, the game's own and not mended:** in the climb on the Big wave two thin lines run slantwise down the water to the left of the surfer, where its pattern doesn't meet: in `canyon-sunset-4` from 0.1 to about 2.7 s, in `canyon-sunset-5`, fainter, from about 4.5 to 6.7 s. They stand still in the sea and the surfer comes toward them. They are seen best in the sharp films; the cause was not looked for.

**Chosen so:** at midday the surfer's shadow lies as long dark stripes under the turn on the Big wave, so both Big rides stand at sunset; at dawn the surfer was almost black. `canyon-sunset-4` and `-5` are two rides on one wave and stand far apart in `ORDER`. Both outer thirds are empty; the pages show the left one.

## The six wave films of 28 December

| Name | The sea, as the page Surf says it | Light | Camera | What must be seen |
| --- | --- | --- | --- | --- |
| `canyon-dawn` | Canyon, Big, tide Mid, wind Offshore, Dawn | big-wave light off | `lip`: close, 11 m ahead of the breaking point | A green wall under a pale sky that is rose at the horizon. The lip breaks near the middle |
| `canyon-midday` | Canyon, Big, Mid, Offshore, Midday | big-wave light on | `near`: 15 m ahead, more to the side | The big blue wave in full light |
| `canyon-sunset` | Canyon, Big, Mid, Offshore, Sunset | big-wave light off | `far`: 20 m ahead, narrow lens | The wave against a warm sky, with the last light in its foam |
| `pool-dawn` | Wave Pool, Peeling tube, 1.8 m, Dawn | as the game has it | `tube`: from the open side, wide lens | The green lip throws forward and the tube stands open, from first to last |
| `pool-midday` | the same, Midday | the same | the same | the same, with the palms behind it |
| `pool-sunset` | the same, Sunset | the same | the same | the same |

The sea has the number 7232 in all six. The graphics level is Ultra, with every switch of the owner's game; the tool prints them when it starts.

**About the big-wave light:** it is a row in Settings, Graphics, and it is on for every player. On 28 December it made each hour at the Canyon look like midday, so the wave films of dawn and sunset showed what a player got with that row off. Since the evening of 29 December each hour has its own light with the row on; the tool `menu-films.mjs` still turns it off at dawn and sunset, so change that (`bigWaveLight`) before you make wave films again.

## The steps

A Mac with Node, Google Chrome and this repository is enough. The tool opens a hidden Chrome, plays the game in it and closes it. Nothing is seen or heard meanwhile. Do nothing heavy beside it.

**Step 0. Get the game and build it.** Work in a branch of your own. (If this page is not in `main` yet, begin from `origin/claude/menu-films-m1`.)

```sh
git fetch origin && git switch -c claude/menu-films-m4 origin/main
npm ci
npm run build
```

**Step 1. Search for a wave at the Canyon.** Do this first, also though a wave is written in the tool already. Your graphics card may make another sea from the same number.

```sh
node docs/style/tools/menu-films.mjs dist --scout canyon-dawn
```

It looks at two minutes of the sea, says which waves are long enough, and makes 12 small pictures of each in `recordings/menu-films/scout/`: `canyon-1.jpg`, `canyon-2.jpg` and so on. If none is good, look longer: `--scout=300`.

**Step 2. The same for the Wave Pool.** Its machine makes the same wave every 20 seconds, and its sea is stepped on the processor on every computer, so the wave written there is right everywhere. It is steady for 5.5 seconds of the sea; then the tube opens. So film the pool with `--seconds=10`.

```sh
node docs/style/tools/menu-films.mjs dist --scout pool-midday
```

**Step 3. Choose.** Read the 12 pictures from first to last.

- Good: the place where the wave breaks stays where it is, the wave stays as high as it was, and picture 12 looks like picture 1. [This one is good.](sample/wave-good.jpg)
- Not good: the wave falls flat, another wave comes in front of it, or the breaking place wanders. [This one is not good](sample/wave-bad.jpg) (an earlier sheet, with the seconds of the sea on it): from 0.6 to 1.8 s another wave runs through the front, and from 2.4 to 8.4 s the wave is flat.

The tool prints a line for each wave. Write the good one into `WAVES`, near the top of `docs/style/tools/menu-films.mjs`, in place of the old one, without the word `unseen`:

```js
canyon: { from: 527.81, x: [36.895, -5.286, -0.148], z: [-126.227, 5.54, 0.02] },
```

To try a wave without writing it in, add its number: `--wave=2`.

**Step 4. One film first, and look at it.**

```sh
caffeinate -i node docs/style/tools/menu-films.mjs dist canyon-dawn
```

**Step 5. All six.** They are made one after the other. If one fails, the next one is made all the same. At the end stands a list: made, or failed and why.

```sh
caffeinate -i node docs/style/tools/menu-films.mjs dist
```

For each film there are five files in `recordings/menu-films/`, which git doesn't take: the film, its still, a sheet, one picture in full size, and a small file that says how it was made.

**Step 6. Judge them**, as the next part says.

**Step 7. Put the good ones into the menus.** Name them. The others stay out, and the menus go on showing what they show today.

```sh
node docs/style/tools/menu-films.mjs --accept canyon-dawn canyon-midday canyon-sunset pool-dawn pool-midday pool-sunset
```

**Step 8. Build again and check.** The build looks which files are there and tells the page. No code has to change.

```sh
npm run build
npx vitest run src/ui
node scripts/browser/magazine-check.mjs dist --only='rest|film|song'
```

**Step 9. Look at the menus yourself**, with `npm run preview`: choose each break and each hour, and leave the page alone for 20 seconds. Then the film has the whole window.

**Step 10. Hand it on.** Commit the files in `public/films/` and the line in `WAVES`, and push the branch. The M4's coordinator shows the owner the six sheets and joins the branch into `main`.

```sh
git add public/films docs/style/tools/menu-films.mjs
git commit -m "Six films behind the menus, one for each break and hour"
git push -u origin claude/menu-films-m4
```

## How to judge a film

Open `<name>-sheet.jpg`. [This is a good one](sample/dawn-sheet.jpg), and [this is its film](sample/dawn.mp4).

1. **The 12 pictures.** One wave, the breaking place near the middle in all of them, the horizon always at the same height.
2. **Last beside first.** They must look like two moments of the same second. The breaking place is at the same height and nearly at the same place.
3. **`<name>-full.jpg`.** One picture as large as it is. Look for a hard edge in the water, a hole, violet marks, single things that float in the air.
4. **The film itself.** Watch it three times round. Does something jump at the join? Does the spray move in steps?

The sample is an M1's, made before the search was on the rich sea: its light is right, and the coordinator said yes to it. **Its water is simpler than yours will be**, because its sea had Medium's detail. It is not for the menus.

Faults in the water itself are not yours to mend. Write down the film, the second and what you see, and tell the coordinator.

## If something is wrong

| What you see | What to do |
| --- | --- |
| "The wave is not where the list says" | Your sea is another one. Search, choose, write the line in (steps 1 to 3) |
| "Nobody has looked at this wave yet" | The same |
| "The browser has gone" | It stood still for three minutes, or died. The other films are made all the same; make this one again |
| "This is not the rich sea" | Chrome steps the water without the graphics card. Update Chrome, close other heavy programs, try again |
| "Chrome does not start" | Another tool uses the same port: `--port=9510`. If Chrome is not in Applications: `CHROME=<its path>` before the command |
| "drops the game's own switches" | The list of words in `src/devTools.ts` (`BESIDE`) has changed. The tool's address must only use words from it |
| The wave is good for 8 seconds and then not | Make it shorter: `--seconds=9`. Shorter is better than worse, but at least 8. Say so |
| The fine water is soft | Shorter is better than softer. On the M1, against its own pictures: 12 s gave 39.9 dB, 10 s 40.9, 8 s 41.6, each at 4.4 MB. Or allow more: `--largest=6`. The menus take 7 MB at most |
| Fine lines on the water flicker | `--draw=3`: the game draws three times as large, each way |
| The wave is small in the picture, or flat | Another camera. They stand in `CAMERAS`, and each film names its own in `FILMS`. `lip` is the nearest |
| Faint steps in the sky | See below |
| A small white puff over the wave | The surfer sits unseen in the water, and a wave splashed over the board. Choose another wave |
| Far things stand double in the last second, faintly (the pool's palms) | The camera travels with the wave, so the land has moved when the film's end is blended into its beginning. Left as it is: a shorter blend would show a jump. Without any seam, but not tried: a camera that stands still through one whole round of the pool's machine |

**The sky's faint steps.** At full size the soft sky shows faint blocks. I tried two helps on the M1, and neither made it smoother at 4.35 MB: a noise of one level over each picture, and finer single pictures before the film is written. A part of the steps is in the game's own sky already. So neither is in the tool. To try: more room (`--largest=6`), or less film in the same room (`--seconds=10`).

**60 pictures a second** is possible (`--rate=60`), but 30 is better today. The sea moves on in steps of 1/60 of a second and has nothing between them. At half speed, 30 pictures show each step once. With 60, every second picture has to be mixed from two steps. I measured two seconds of it: it moves evenly, but every second picture is softer at the lip, so the spray can flicker.

## How long it takes

The M1 had other work beside it, the M4 Pro nothing.

| What | Machine | Time |
| --- | --- | --- |
| Search, 50 seconds of the Canyon's rich sea, two waves with pictures | M1 | 4 min |
| A trial of 1 or 2 seconds, small, rich sea | M1 | 75 to 122 s, most of it before the first picture |
| A whole film, 12 seconds at 1920 by 1080, drawn 1.5 times larger, on the simpler sea | M1 | 110 to 180 s |
| Search, two minutes of the Canyon's rich sea, six waves with pictures | M4 Pro | 95 s |
| The same in the Wave Pool | M4 Pro | 39 s |
| A whole film on Ultra, drawn twice as large: 12 seconds at the Canyon | M4 Pro | 79 to 83 s |
| The same, 10 seconds in the Wave Pool | M4 Pro | 34 to 42 s |

## The files

Every scene has four files of one name. The still is the first picture of both films; the sharp one is taken from the sharp film itself.

| | Sharp film | Small film | Sharp still | Small still |
| --- | --- | --- | --- | --- |
| Where | `public/films/sharp/<name>.mp4` | `public/films/<name>.mp4` | `public/films/sharp/<name>.avif` | `public/films/<name>.webp` |
| What | 3840 by 2160, HEVC (`hvc1`), 30 pictures a second, no sound | 1920 by 1080, H.264 | 3840 by 2160 | 1600 by 900; `canyon-midday-2`, all glitter, 1024 by 576 |
| Largest | 15 MB (10 Mbit/s) | 6 MB, 7 MB if it must be | 350 KB | 78 KB: the first one comes with the page |
| Who gets it | a screen of more than 1200 lines, in a browser that says it can play this and its graphics chip does it (`supported` and `powerEfficient` of `mediaCapabilities`; not `smooth`, which changes with what was played before) | every other | a screen of more than 1200 lines | every one, first |

The one list of films is `menuFilms.ts` in the root. The build names those whose files are there.

**Why HEVC at 3840.** Measured on `canyon-midday` against its drawn pictures, at the size the film has on a 3024 by 1964 screen; "detail" is the strength of the fine waves in the water in front, 1 = all of it. The film of December (1920, 4.4 MB) has 0.35. HEVC at 3840: 9.0 MB 0.54, 15.1 MB 0.64, 22.6 MB 0.72. HEVC at 2560: 12.1 MB 0.60. H.264 at 2560: 18.1 MB 0.62. AV1 is hardly better at the same size and many Macs can't play it in hardware. None of these equals its source: in a still picture at full size the finest grain of the water is softer.

## How the lobby plays them

The owner's order of 1 January 2027: pictures first, and the sharp films when they are there. In the owner's game and in `main` since 2 January 2027, at their “Yes, put it in”. The code: `filmRound.ts` (who is next), `filmStore.ts` (fetching and keeping; it comes by itself after the game's own files, so that the page's first script stays small), `FilmFrame.ts` (the screen), all in `src/ui/magazine`.

- **On the main menu thirteen scenes take turns** (nine until the sharp turns came). The first is the sea chosen last. Neighbours differ in break or hour (`ORDER`).
- **What comes over the line** at 20 Mbit/s, sharp films: 75 MB of films in the first minute (80 MB with nine scenes), 167 MB for all thirteen (120 MB). The first round ends after about two and a half minutes (2 January 2027).
- **A picture stands five seconds.** Then comes a film that is there and not yet shown in this round, whole; else the next picture; and after the last one the round begins again. When all films are there, only films run.
- **A scene's own film starts to move out of its picture** without a fade.
- **The game goes first.** The first small still comes with the page, the next three each one scene ahead (all four at once made the game 2.6 % later at 20 Mbit/s). The sharp stills and then the films, one at a time, begin only when the game's own files are there. Never more than two films lie ready that nobody has seen.
- **Every load stops** when a ride or a beach walk begins, the page is hidden or the menu is left. It goes on where it stopped. Films are kept in the browser under the version of the files (`breakline-films-<version>`), so a second visit loads none of them again.
- **On a page with a break and an hour** stands that sea: its still, then its film, which is loaded before all others.
- **Pictures alone** for a player who saves data and on a line under 1.5 Mbit/s. One picture alone with "less motion".
- **One picture never holds the lobby up:** one that has loaded counts as ready after 1.5 s even if the browser never says that it is drawn, and one that hangs for 10 s is passed over and asked for again like a film (`drawn` in `FilmFrame.ts`).
- A film that breaks off is asked for again after 10 and 20 s, then left. A film that can't be played sharp comes as the small file.

`node --experimental-strip-types scripts/surf-film/lobby.mjs <dist> <out folder> --line=20 --shots` shows what a visitor sees, when, and what has come over the line.

What one sees of a film changes from page to page, because its frame does:

| Where | Size | Part of the film |
| --- | --- | --- |
| Home on a 1920 by 1080 screen | 1100 by 730 | nearly all: 8 % is cut off left and right |
| A wave's page there | 1920 by 456 | the band from 34 % to 76 % of the height |
| Settings there | 400 by 1080 | the middle, from 40 % to 60 % of the width |
| Left alone, or paddling out | the whole window | all |
| A phone held sideways, a wave's page | 844 by about 140 | the least: from 44 % to 71 % of the height |

## Wishes for after the six

1. **The strip at dawn and sunset.** The strip on the main menu shows six pictures of one ride, `ride-strip-1.webp` to `-6`, 600 by 400, at most 40 KB each. They were taken at midday, and they stand on the page of every hour. I looked at them on 28 December: at dawn they fit the page, at sunset one sees that they are of another hour. So, sunset first: the same six moves in that light, with the big-wave light on, as every player has it. The page needs a small change for them.
2. **A better strip:** each picture another move, so that one sees a turn: take-off, drop, bottom turn, climb, top turn, out. The surfer is as large in all six.
3. **The move of each lesson in pictures.** Surf School has ten lessons, each with a small drawing. Three or four pictures of a real ride that show the move, from left to right, would say more (Codex, 28 December 2026). The same rules: the game's own light, the surfer as large in all of them, 600 by 400, at most 40 KB each. The page needs a small change for them.
4. **Films with a surfer:** done on 29 December 2026, [the surfing films](#the-surfing-films). Left from this wish: a ride through the tube, covered.
