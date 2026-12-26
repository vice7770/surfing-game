# The right ocean on Medium: the same look for less

*Claude builder (Opus 5.6), 26 December 2026. Base: 3da8042ad. Branch: `claude/medium-ocean`. Nothing here is in the owner's game.*

The owner, about a film on Medium beside a picture on High: "the image the right one is the correct". To "Shall Medium graphics get the right ocean too, if the game stays fast?": "Yes, we need to find optimisation tecnics for this".

## The switch

`?mediumLight=on`, off by default. A look switch: nothing of the sea or the surfer changes.

- The big-wave light (`?waterMood=bold`) asks for the whole glitter, and only the rich sea turned that on. With the switch the Rich water at the Canyon has the whole glitter and the foam's streaks also without the rich sea, as long as the light is wanted (`src/scene/water/mediumLight.ts`). The sea stays Medium's: 24 waves, no `gpuTier`.
- At every other beach, and with the row "Big-wave light" off, Medium is today's Medium. The rule runs again whenever the sea, the row or the drawn look changes, so the way from the Canyon to another beach and back needs nothing of its own.
- The row shows for every graphics level with Rich water, "Custom" too. Low draws the Classic water and has no light, so no row.
- `window.breaklineDiagnostics.setBigWaveLight(on)` (with `?diagnostics`) does what the row does, over a held picture too, so today's Medium and the light can be drawn, and priced, in one running page on one held sea.

## What was checked (step 1)

All in the built game with the owner's address, Canyon, wave 7232.

- **No other level changes.** Every program's text the game hands to the card, the base 3da8042ad against this branch: Low, High and Ultra with the switch, the ride (102, 176, 178 texts) and the walk (115, 214, 216), each with the menu before it; Medium without the switch (164 and 179). Not one text differs.
- **The row by hand on Medium,** in the menu and in the pause of a ride: off takes the light from every drawn program (menu 5 to 0, ride 10 to 0), on again draws with the same texts as before. In a held picture off and on again gives every one of the 1,166,400 points back, at seven places.
- **The way from the Canyon to the Reef and back** and then the walk: no light at the Reef, all of it on the walk.
- **The picture** beside High's at Medium's size on the same sea (the page then sees no WebGPU, or High makes a sea of 64 waves, another sea). The light is the same; High has besides the surfer's shadow on the water and the bed, and more spray.
- **Seen on the way, not from this switch:** looked at from below, the sea's underside has a straight gap round the surfer through which the sky shows, today's Medium and High as well. The game's own cameras stay above the water in a dive.

## What it costs

Not measured here yet. Two readings by others, the light alone over Medium's 24 waves:

- **The M4 Pro at 60,** Canyon Big, 1512 x 982, as played (the coordinator, 20:40 UTC): full width, 60.0 pictures and the sea at 1.000, on the ride and at a crest, the same as today's Medium.
- **The M1 at 30,** one held sea, 1440 x 810 (`docs/research/m1-30fps-2026-12-25/README.md` on `claude/m1-30fps`, 20:40 UTC): 3.7 ms more a picture while paddling, 6.4 at a breaking wave, 5.1 with a standing surfer, 6.5 in white water. Of these at the breaking wave: the ripples 4.1 (the second reading 2.0, the third layer 1.5, the filter at 2 in place of 8 1.2), the sums at the mesh's corners 1.9, the wave in the mirror 0.9, the glitter's screen part 0.6, the wind chop 0.5.

## Cheaper ways (step 3, begun)

`?lightThrift=<ways>` beside `?mediumLight=on`, off by default, by name or `all`; Medium's sea only, High's and Ultra's programs stay letter for letter. In a running page: `breaklineDiagnostics.setLightThrift('filter,level')`.

Held against the whole light at 1440 x 810, points off by more than 2 of 255, the most and the mean (line-up, ride and crest; Medium waves, seconds 177 and 186). The last column is what I expect on the M1 at the breaking wave from its own prices of the parts, **not measured**.

| Way | What it does | Off by more than 2 | Most | Mean | Expected |
| --- | --- | --- | --- | --- | --- |
| `filter` | The ripple map read twice along a flat view, not eight times | 6 to 13 % | 94 | 0.6 to 1.3 | 1.5 ms (the M1's own reading) |
| `level` | Nearly level water: the light in the wave in one short sum | 0.00 % | 5 | 0.1 | 0.5 to 1 |
| `mirror` | Whether the mirrored ray meets the wave, asked at the mesh's corners | 0.00 % | 5 | 0.0 | 0.5 to 0.9 |
| `baked` | The three layers of ripples added up in one map: 2 readings a point, not 6 (3 past 32 m) | another pattern of the same kind | | | 2.5 to 3 |
| `all` | | | | | 4 to 5 |

- **At the ride of second 177** two runs of the whole light itself differ by up to 19 at 0.4 % of the points (something there moves on in a held picture), so that place is left out of the numbers for `level` and `mirror`.
- **`baked` can't be judged by points:** the ripples lie elsewhere. By the eye, near and far, face, road and line-up: the same glints, the same grain; far off the road keeps more of its grain than with `filter` alone.
- **In motion,** 20 pictures 1/30 s apart from the ride: the change from one picture to the next 11.17 with the whole light, 10.84 `filter`, 11.17 `level` and `mirror`, 11.00 `baked`, 10.65 `all` (mean of 255, green); points that stand out from the picture before and after by more than 40: 21,069, 20,754, 21,069, 21,069, 19,641, 19,344. So nothing flickers more. The 20 pictures themselves are not looked at one by one yet.
- **`level` had to be done twice.** First it gave no light through the wave's back, as if it were level. That light is drawn 28 times as strong, and the line-up was off by up to 25 of 255 at 1.6 % of the points. The M1 met the same: with nothing summed below a slope of 0.1 the next wave's green crest was gone.
- **Not reached by this:** the ripples' second phase stays (one reading alone jumps once a period).

## Tools

| File | What it does |
| --- | --- |
| `page.mjs` | The game in a browser without a window, brought to a place and held there; wave 7232, chance the same each time |
| `pictures.mjs` | The places in pictures: the menu's sea, the line-up, a duck dive, under water, a breaking crest, the ride, the walk; `--both` draws each held moment without the light as well |
| `programs.mjs` | Every program's text the running game hands to the card, held against another build's |
| `row.mjs` | The way a player goes: the row by hand in the menu and on a ride, the Canyon, the Reef and back; what is drawn each time |
| `sheet.mjs` | Pictures side by side in one sheet |
| `thrift.mjs` | Each cheaper way held against the whole light: how far the picture is off, still and in motion |
| `window.js`, `arms-window.json` | The cheaper ways for a timed run (`moments.mjs` of the M1's folder), and the check of them off the clock |
| `parts.js`, `arms-parts.json` | The light's parts taken out one by one, the same way |
| `arms.json` | The six arms for the M1's tools (`moments.mjs`, `held.mjs`, the ride drives): `today`, `light`, `rich`, each on Medium and Big waves; `dir` is the build's folder |

