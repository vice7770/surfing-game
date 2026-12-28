# The films: what we need

*28 December 2026, by the style keeper. **Proposed.** The M4 Pro makes these films on High. Until they are there, the pages use the three small loops from this Mac.*

What the owner asked for: "can you record a actual video of surfing a wave ... just surfing and cutting the wave with all thing you worked on". So these films show surfing: whole rides, no labels, no meters, no test clutter.

And of the page of round 2 with its three small loops: "looks great, exactly images of the game in a relaxed setting" (28 December). **So every film is as calm as those:** half speed, one long look, no cut, no zoom.

## One film, five frames

The same film runs on while the menu changes. Only its frame moves. The words take the room they need, and the film gets what is left. So the frame can have almost any shape, and every film must work in all of these.

| Where | Size | Part of the film one sees |
| --- | --- | --- |
| Home on a 1920 by 1080 screen | 1100 by 730 | nearly all of it: 8 % is cut off left and right |
| A wave's page there | 1920 by 456 | the band from 34 % to 76 % of the height |
| Settings there | 400 by 1080 | the middle, from 40 % to 60 % of the width |
| Left alone, or paddling out | the whole window | all of it |
| A window taller than wide, 944 by 1163 | 944 by 576 to 590 | nearly all of it |
| A phone held upright | 390 by 283, on a wave's page 390 by 232 | nearly all of it, small |
| A phone held sideways, a wave's page | 844 by about 140 | the least: from 44 % to 71 % of the height |

**So:** the horizon stands at 58 % of the height, counted from the top. The surfer and the breaking part of the wave stay between 35 % and 75 % of the height, and mostly near the middle. Nobody's head leaves the band. On a phone held sideways one sees less than that, and that is all right.

## The order, most important first

Every film is 1920 by 1080, H.264 in an mp4, without sound, with a still beside it (webp, at most 150 KB). The still is the film's first picture, and the page shows it until the film can play.

| | Name | What it shows | Break and light | Camera | Length | Loop | Largest file |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `canyon-midday` | One whole ride: take-off, bottom turn, a cutback, out over the shoulder. Then two seconds of empty sea | Canyon, Big, offshore wind, midday | On the water beside the wave, low, moving with the surfer. Calm: no cuts, no zoom | 16 to 20 s, half speed, 30 pictures a second | yes, blended in the empty sea | 7 MB |
| 2 | `pool-midday` | One ride through the tube, seen from the side, and out again | Wave Pool, Peeling tube, 1.8 m, midday, with the palms | As the present loop, moving with the tube | 10 to 14 s, half speed, 30 a second | yes | 5 MB |
| 3 | `ride-strip` | Six pictures of the ride in film 1, **each a different move**: take-off, drop, bottom turn, climb, top turn, out. Side by side one must see a turn. In the present six the surfer stands almost the same way | as film 1 | The same camera, nearer. The surfer is as large in all six | six stills, 600 by 400 | | 40 KB each |
| 4 | `canyon-sunset` | Quiet: the big wave breaks and nobody is on it, then a surfer comes by | Canyon, Medium, calm, sunset | Low, still, or drifting slowly | 12 to 16 s, half speed | yes | 5 MB |
| 5 | `canyon-dawn` | The same, with the first light behind the wave | Canyon, Medium, offshore, dawn | as film 4 | 12 to 16 s, half speed | yes | 5 MB |
| 6 | `pool-sunset`, `pool-dawn` | as film 2 | Wave Pool, sunset and dawn | as film 2 | 10 to 14 s | yes | 5 MB each |
| 7 | `ride-strip` at dawn and sunset | The same six moves in the light of the hour. Only needed for the paper that takes the light | as films 4 and 5 | as 3 | six stills each | | 40 KB each |
| 8 | `canyon-evening` | Dark water, a last light on the horizon | Canyon after sunset. The game has no evening today. Only needed if the owner wants the paper that takes the light | as film 4 | 12 to 16 s, half speed | yes | 4 MB |

**Your surfer** gets no film. The player chooses a surfer, a colour and a board there, and a film can't follow that choice. The live figure from the game belongs there, whole, with both feet on the sand. The page shows a still for now, and that one cuts the feet.

**Light at the Canyon:** the big-wave light makes every hour look much the same. For dawn and sunset, switch "Big-wave light" off (Settings, Graphics).

## The rules for loading

- No film loads before the menu can be used. The still comes first.
- One film at a time. The next one loads when its page opens.
- With "less motion", or when the player saves data, the still stays.

## How the present loops were made

`midday`, `sunset` and `pool` in `concepts/round-2/media/`: 1280 by 720, 8 seconds, 24 pictures a second, 1.7 MB each.

1. The game ran hidden, with the sea held, and was moved on by 1/48 of a second for each picture. Shown at 24 a second, that is half speed.
2. The camera travelled with the breaking point. For the pool it was 9.5 m ahead of it, 2 m high and 11 m to the side of the beach, looking 7 m behind it, with a 46 degree lens.
3. 216 pictures become a loop of 192. The last 24 are blended into the first 24:

```
node docs/style/tools/film-loop.mjs <folder with 0000.jpg to 0215.jpg> out.mp4
```

For a larger film: `size=1920x1080 megabits=3 fps=30 count=540 fade=30`. The still is the picture with the number "first + fade".
