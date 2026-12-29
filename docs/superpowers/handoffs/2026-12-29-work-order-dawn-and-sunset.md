# Work order: a dawn and a sunset for the big-wave light

Written on 28 December 2026 by the Claude coordinator. It starts after 29 December, 14:00 UTC. One builder, Opus 5.6 at xhigh: every water program of the picture reads this light, so one wrong place shows as a seam.

## The owner's question and answer

Asked on 28 December with a picture: "Shall dawn and sunset get their own light in the ride too?" The owner, about 23:54 UTC: **"Yes, build it"**. They see pictures before anything goes into their game.

Why: the menus show films of dawn and sunset since that evening. The ride after them is always in midday light.

**The owner on 29 December, about 10:42 UTC (which picture or ride they had in view is not said):** “the morning and afternoon light on the water doesnt look that good or realistic? is it because of the graphics setting or something else”. So the water at dawn and at sunset has to look real; that is what this work is judged by.

## What makes it look wrong (measured 29 December)

- **Not the graphics setting.** The films were drawn on Ultra. In the game, Canyon, Big, sunset, big-wave light off: the water is 0.24, 0.22, 0.19 and 0.24 of the sky’s light on Low, Medium, High and Ultra; midday with the big-wave light 0.09.
- **The older light.** In the films (pictures of the wave’s face from low down) the water has 0.63 of the sky’s light at dawn and 0.72 at sunset, at midday with the big-wave light 0.17. A fit of the water’s colour by the sky’s and the water’s own gives about two thirds of that light to mirrored sky at dawn and sunset (58 to 76 %), and none at midday at the Canyon. The older water mirrors the sky all over a face, also where the wave itself stands in the way; `moodHidden` in `waterMood.ts` is the cure for that. A fit, not a proof: check it by drawing one frame of a film both ways.
- **The body’s gain** (`waterLight=half`: 2, exposure 1.3; the big-wave light 1) is the smaller part: at sunset 4 gives 0.38, 2 gives 0.19, 1 gives 0.16.
- **At dawn the photo’s sun gives almost no light** (`skies.json`: sun 2.1 degrees up, irradiance 0.31, 0.03, 0 against 3.40 of the sky). Everything comes evenly from the sky, so a face has no lit and no shaded side. The sunset’s sun (6.1 degrees) is strong and orange: 6.9, 2.4, 0.15 against 2.34.

## Start

- From `main` f5246fd1e (the owner's game) or its successor. Own worktree, branch `claude/mood-hours`, pushed every hour.
- A new switch, `?moodHours=on`, off by default, undefined in online rooms (`src/main.ts`, the rooms' line near 952). Without it every picture stays as it is.

## How it is today

| Where | What |
| --- | --- |
| `src/main.ts` 1951, `applySun` | While the mood is drawn, every hour gets `WATER_MOOD.sunElevation / 60` and `sunAzimuth`: 30 degrees up, 20 from the open sea |
| `src/scene/moodSky.ts` 84 to 90, `moodSkyLoads` | Offers the midday photo only, with its sun brought down from 48 to 30 degrees; `MOOD_SKY` holds the warm light, the haze and the tint |
| `src/main.ts` 712, `fetchSkyAhead` | Loads the sky while the menu is open |
| `src/main.ts` 819 | The beach's bar takes the same sun |
| `src/main.ts` 1832, 1844, 1999, 2014 | Body gain, exposure, the sky's light on the surfer, the haze |
| `src/scene/water/waterMood.ts`, `waterMoodUniforms` | Values chosen for that one sun: glints, the mirrored sky (`waterMoodSea`), the light through the crest |
| `src/scene/water/{poolUnder,steepLimbs}.ts` | `WATER_MOOD.riderSky` written into the programs |
| `src/scene/water/poolSea.ts`, `src/game/PhysicalMode.ts` 2799 | The Peeling tube's own numbers for the light |
| `src/game/SurfConditions.ts` 176, `TIMES` | The hours' own suns: dawn 0.035 at -110 degrees, midday 0.8 at -15, sunset 0.1 at 110 (height times 60 = degrees) |

The game has its own photos of dawn and sunset (`src/scene/PhotoSky.ts`); it uses them when the big-wave light is off. Nothing needs downloading.

## What to build

1. Dawn and sunset with their own photo, sun direction and height, warm light, haze and mirrored sky, in the same big-wave water: dark face, light crest, clear glints. Canyon and Peeling tube.
2. The foam, the thrown pieces and the spray, the surfer, the land and the haze in the same light, near and far.
3. Midday the same to the last pixel, with the switch on too.

**The measure.** For the sky’s colours: the game’s own photos of dawn and sunset. For the water’s depth and contrast: today’s midday. For how a wave looks with a low sun: at least three real photos or clips, looked at in the browser before the first picture is judged; nothing is downloaded and none goes into the repository. The films of dawn and sunset in `public/films/` are no measure for the water: they were drawn with the older light. They are filmed again afterwards.

A sun 2 to 6 degrees up may be too low for this water: the face goes black or the glints become one sheet. If so, raise it and say by how much. Show that choice, don't hide it.

## Limits

- Drawn only. No height, speed, foam amount or ride may change: a few stored rides must give the same numbers.
- No extra cost per picture. One photo more is loaded, only for the chosen hour, and the game must not start later for it.
- Leave `src/ui/`, `index.html`, `SteepPatch.ts`, `PhysicalSurfWater.ts`, `steepMap.ts` and the solvers alone. The menus belong to the other computer; the line under the Canyon ("uses its big-wave light") goes away there, once this is in the game.
- Nothing deleted, no downloads, under 5 GB on the disk. At most two game pages at once, and none while the owner plays (port 5193 in use by anything but node). Waits run in the background and end by themselves.
- No local paths and no names in commits. Trailer: `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.

## What to bring back

1. **Early, after the first working version:** Canyon Medium at dawn and at sunset from the game's own camera, beside today's. The coordinator looks before the fine work goes on.
2. At the end, from the finished build on High: the three hours at the Canyon (waiting, riding, a hard turn with spray, near the breaking wave) and in the Peeling tube; the same moments with the switch off. Say which switches each picture had, read from the sea's own config, not from the address.
3. Medium looked at too (`mediumLight`, `lightThrift=all`).
4. The price in ms a picture at dawn, midday and sunset, with one page alone.
5. Types, build, the tests that the change reaches, and a test for each hour's sun and photo.
6. What still looks wrong, named, with a picture.
