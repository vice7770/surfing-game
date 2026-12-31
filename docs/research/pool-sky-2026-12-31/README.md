# The Wave Pool's practice waves under a real dawn and sunset

`?poolSky=low`, 31 December 2026. The owner chose the picture with the sun and its warm cloud in view for all waves; the Wave Pool's practice waves were the ones that did not have it. **In the owner's game and in `main` since 31 December 2026**, at their "Yes, put it in" to the picture today beside new: the page's own list of switches has `poolSky=low`, and `?without=poolsky` leaves it out.

## What was wrong

- **No sun in the picture.** At dawn and sunset the pool turned its sky photo until the sun stood 110 degrees to the side. The game's camera looks 18 to 25 degrees to the right of the open water and sees 37 degrees to each side. Only a grey fade was left.
- **Water as bright as at noon.** The water's own light did not follow the hour: electric blue under a dim sky, and brighter than the foam on it.
- **Brown foam.** Today's sunset sun is 4.95 red, 1.70 green and 0.11 blue: nearly no blue at all. That sun on a flat pale green foam is brown. At noon the sun is white (2.55, 2.58, 2.36), and the same foam looks white.

## What the switch does

| Value | Effect |
| --- | --- |
| none | today's picture |
| `low` | dawn and sunset in the big-wave light, midday as today |
| `all` | midday too |

The practice waves take the way the Canyon goes (`waterMood.ts` with `moodHours.ts`), not the Peeling tube's. The tube's light needs the cross-sections of its machine's wave (`poolLight.ts`), and the practice waves come from the solver, as the Canyon's do.

It needs `?moodHours=on` and the Rich water. Low graphics draw the simple water, which has no big-wave light on the Canyon either: there nothing changes.

## The pool's own numbers

The Canyon's numbers did not fit. `POOL_HOURS` in `src/scene/water/moodHours.ts` holds the pool's, chosen by eye at the game's own camera.

| What | Canyon | Pool | Why |
| --- | --- | --- | --- |
| Dawn's sun, degrees from the open water | 30 to the left | 0 | At 30 to the left it stands outside this camera's picture. The photo and everything it lights turn together. |
| Sunset's sun | 50 to the right | 50 to the right | in view already |
| Light the water sends back | 1 | 0.55 | Clear water over a pale floor shone turquoise. |
| What the far water mirrors | blue | more neutral | It was violet beside the warm sky. |
| Foam's share of the sun, of the sky | 0.6, 0.8 at dawn; 0.5, 0.75 at sunset | 1.6, 1.1 at dawn; 1.3, 1.15 at sunset | This foam is flat and has no lumps that catch a low sun. |
| Foam's own colour (linear) | 0.41, 0.53, 0.49 | 0.66 in all three at dawn; 0.58, 0.66, 0.78 at sunset | See below. |
| Deck, hall and ground | as they are | 0.47, 0.42, 0.42 at dawn; 0.62, 0.54, 0.48 at sunset | They were the brightest thing under the sky. |

## The white water

Measured in one held picture each on High: 51 points of thick foam on a practice wave, 237 on the Canyon. The colours are as shown on the screen (0 to 255), and the points include small gaps where water shows.

| | Dawn | Sunset | Midday |
| --- | --- | --- | --- |
| Pool today | 124, 151, 170 | 145, 162, 175 | 195, 219, 223 |
| Pool, first try with the Canyon's way | 139, 163, 161 | 137, 157, 145 | as today |
| Pool now | 171, 179, 181 | 169, 180, 180 | as today |
| Canyon | 116, 133, 138 | 121, 133, 128 | 162, 174, 176 |

The first try was not too dark, it was too green: the foam's own colour is a pale green, and the evening's yellow sun turned that olive. A plain white cured it at dawn. At sunset plain white was right on the wave, but the foam lying level round a fallen surfer came out beige, like sand; there the white leans to blue against the yellow sun. In the same held picture that level foam went from 174, 171, 158 to 167, 171, 166. It is now grey-white, cool in the shade and warm toward the sun. It is lighter than the Canyon's foam because the pool's water round it is lighter too.

Only the foam's colour and its light change. Its shape, its pattern and its movement are the older foam's. Seen from close by after a fall it still has that foam's round cells.

## What stays as it is

One browser page per row, the same steps of the same sea, 1512 by 982. Each held picture of the build before (1bf141623) is compared byte for byte with the new build. The build before gives the same bytes twice, so a difference would have shown.

| Where | Switch | Pictures | Different |
| --- | --- | --- | --- |
| Practice waves at three hours, a room's and a lesson's settings at dawn and sunset, High | none | 21 | 0 |
| Practice waves at midday, a room's and a lesson's settings at dawn and sunset, High | `low` | 15 | 0 |
| Peeling tube, three hours, High | none, `low`, `all` | 27 | 0 |
| Canyon, three hours, High | none, `low`, `all` | 27 | 0 |
| The older game (without the page's own switches), pool and Canyon | `low` | 15 | 0 |
| Pool at midday and a room's settings at sunset, Canyon at sunset, Medium | `low` | 9 | 0 |
| Practice waves at three hours, Low | `low` | 9 | 0 |

- **Rooms and lessons** were drawn with the settings that they pin (`src/main.ts`, `lessonWave.ts`), not by joining a room or walking through a lesson. A test holds that they pin them.
- **The beach** was not drawn by itself. It stands on the Canyon's sea and light, which are the same.

## What it costs

One held picture 0.6 s after the stand, with the wave behind the surfer. It is drawn with the light and without in chance order, 14 rounds of 10 pictures, in two fresh browsers. The numbers are milliseconds a picture, the middle of each browser's rounds. The canvas is the one each level draws in a window of 1512 by 982 on a sharp screen. Other work ran on the machine meanwhile (load 9 to 15 of 14).

| Level | Canvas | Hour | Today | New | Peeling tube today, sunset |
| --- | --- | --- | --- | --- | --- |
| High | 2646 x 1718 | sunset | 8.3, 8.2 | 10.8, 10.6 | 15.6, 15.8 |
| | | dawn | 8.0, 7.8 | 10.2, 10.0 | |
| Medium | 1512 x 982 | sunset | 2.7, 2.8 | 3.3, 3.2 | 6.7, 6.3 |
| | | dawn | 2.9, 2.9 | 3.3, 3.2 | |
| Low | 1134 x 736 | sunset | 1.8, 1.7 | 1.8, 1.6 | 1.6, 1.6 |
| | | dawn | 1.8, 1.6 | 1.8, 1.6 | |

The line of the order was the Peeling tube's price: the practice waves stay a third below it on High and half below it on Medium. On Low nothing is drawn differently.

## To join it

- **Branch:** `claude/pool-sky`, from 1bf141623. The menus are not touched.
- **Done at the go-in:** `poolSky=low` in the page's own list of switches (`breakline-switches` in `index.html`), the word `poolsky` in `PIECES` of `src/devTools.ts`, a test for both. In the address alone the switch does not work: a word the page does not know there makes it play the older game.
- **In code:** `poolSky.ts` reads the switch, `PhysicalMode.ts` puts it into the practice waves' sea, `moodHours.ts` holds the numbers, `main.ts` changes the sky with the hour. The deck's paint is in `PoolScenery.ts`, the foam's colour in `WaterSurface.ts`.
- **Midday under `low`** takes the light away, and with it the sky; both come back at dawn and sunset. The hour can be changed during a ride.

## What nobody has checked

- It has not been ridden by hand. The pictures come from held moments of one wave size (1.5 m), mostly on a ride to the right; one ride to the left was looked at.
- Closed before the go-in: rides in the running game, begun with a real mouse in the real menu, 1.5 m, 14 to 20 s each: 60.0 pictures a second at sunset on High and Ultra and at dawn on High and Medium, no message from the page, and 14 pictures in a row at sunset without a flicker.
- From the overview camera at sunset the sun is outside the picture, because that camera looks to the left. From behind the surfer it is outside at both hours, because that camera looks to the beach.
- `all` was looked at in one picture at midday only. It is not proposed.
- The owner's older Mac was not looked at. Ultra was looked at in one ride at sunset.
- The Peeling tube's own dawn has the fault the practice waves had: its sun stands 30 degrees to the left, outside the game's picture. The order said to leave the tube as it is.
- Low graphics keep today's sky, water and brown foam.
