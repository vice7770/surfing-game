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
- **No other beach changes on Medium.** With the switch on, the programs drawn on a ride at the Wave Pool (67), Padang (69), the Point (71), the Reef (71) and the Beach (71) are the base's, letter for letter; the first three also with every cheaper way of step 3 on. The walk was compared at the Canyon only: my tool found no walk at the Beach.
- **With the cheaper ways of step 3 in the code** once more: Medium without the switch (164 texts), and Low (102), High (176) and Ultra (178) with the switch and every way named, all letter for letter the base's.
- **Tests:** the 78 files that touch the water, the settings or the graphics levels: 992 pass, 9 are skipped (eight files are wave probes that run only with `PROBE` set), none fails. The whole suite has not been run.
- **The row by hand on Medium,** in the menu and in the pause of a ride: off takes the light from every drawn program (menu 5 to 0, ride 10 to 0), on again draws with the same texts as before. In a held picture off and on again gives every one of the 1,166,400 points back, at seven places.
- **The way from the Canyon to the Reef and back** and then the walk: no light at the Reef, all of it on the walk.
- **The picture** beside High's at Medium's size on the same sea (the page then sees no WebGPU, or High makes a sea of 64 waves, another sea). The light is the same; High has besides the surfer's shadow on the water and the bed, and more spray.
- **Seen on the way, not from this switch:** looked at from below, the sea's underside has a straight gap round the surfer through which the sky shows, today's Medium and High as well. The game's own cameras stay above the water in a dive.

## What it costs

Not measured here yet. Two readings by others, the light alone over Medium's 24 waves:

- **The M4 Pro at 60,** Canyon Big, 1512 x 982, as played (the coordinator, 20:40 UTC): full width, 60.0 pictures and the sea at 1.000, on the ride and at a crest, the same as today's Medium.
- **The M1 at 30,** one held picture at full width, with everything of its third package (its news of 21:15 UTC, `docs/research/m1-30fps-2026-12-25/README.md` on `claude/m1-30fps`; they replace its first readings of 20:40). Medium today 20.1 ms at second 177 (a breaking wave) and 10.6 at 186 (a standing surfer); the light 6.1 and 5.4 more. Left out one by one, it saves: all ripples 4.4 and 2.0 (their second reading 2.4 and 1.0, the third layer 2.3 and 1.3, the filter at 2 in place of 8 1.5 and 0.7), the sums at the mesh's corners 1.3 and 1.1, the wave in the mirror 0.9 and 0.4; the near wind chop 1.2 and nothing, the glitter's screen part nothing sure. The parts overlap: one reading less also makes the filter cheaper.
- **The M1 at 30, whole rides** with a standing surfer, sea seconds 171 to 197 (its news of 21:15 UTC): Medium as it is, the sea at 0.997 and the picture's width 100 or 85 %; with the whole light twice, both rides disturbed by the system, the sea at 0.93 and half the time only 50 to 60 % of the width.

## Cheaper ways (step 3, begun)

`?lightThrift=<ways>` beside `?mediumLight=on`, off by default, by name or `all`; Medium's sea only, High's and Ultra's programs stay letter for letter. In a running page: `breaklineDiagnostics.setLightThrift('filter,level')`.

Held against the whole light at 1440 x 810, points off by more than 2 of 255, the most and the mean (line-up, ride and crest; Medium waves, seconds 177 and 186). The last column is what I expect on the M1 at the breaking wave from its own prices of the parts (21:15 UTC), **not measured**.

| Way | What it does | Off by more than 2 | Most | Mean | Expected |
| --- | --- | --- | --- | --- | --- |
| `filter` | The ripple map read twice along a flat view, not eight times | 6 to 13 % | 94 | 0.6 to 1.3 | 1.5 ms (the M1's own reading) |
| `level` | Nearly level water: the light in the wave in one short sum | 0.00 % | 5 | 0.1 | 0.3 to 0.8 |
| `mirror` | Whether the mirrored ray meets the wave, asked at the mesh's corners | 0.00 % | 5 | 0.0 | 0.4 to 0.8 |
| `baked` | The three layers of ripples added up in one map: 2 readings a point, not 6 (3 past 32 m) | another pattern of the same kind | | | 2 to 2.5 |
| `all` | | | | | 3.5 to 4.5 of the 6.1 |

- **At the ride of second 177** two runs of the whole light itself differ by up to 19 at 0.4 % of the points (something there moves on in a held picture), so that place is left out of the numbers for `level` and `mirror`.
- **`baked` can't be judged by points:** the ripples lie elsewhere. By the eye, near and far, face, road and line-up: the same glints, the same grain; far off the road keeps more of its grain than with `filter` alone.
- **In motion, the ride:** 20 pictures 1/30 s apart, each picture's own camera. From one picture to the next 11.22 changes with the whole light, 10.89 `filter`, 11.05 `baked`, 10.70 `all` (mean of 255, green); points that stand out from the picture before and after by more than 40: 21,065, 20,752, 19,602, 19,313. `level` and `mirror` move as the whole light does.
- **In motion, a camera that stands still** at the line-up for 5 s, two and a half of the ripples' periods, three rows of the picture laid under one another in time (`motion.mjs`): no combs, no dots, no bands. The contrast swings by 11 to 29 % about its mean with the whole light as with every way, and by no more with them; that is the waves passing.
- **`baked` drifted to the wrong side at first** (the commit the M1 builds, 2813f09ab): the glints near went along the crest at -0.05 px a picture where the whole light's go at 0.52. The two readings now go the middle of the three layers' own ways, 0.43 px. Only constants, the price is the same.
- **What `baked` loses:** the three layers no longer slide over one another, only the two readings do. Near, a glint lives a little longer and runs straighter. I see it in the slices, not in play; whether a player does is for the eye.
- **What `filter` loses:** the far road of light and the middle distance are smoother (a row far off changes by 1.9 a picture for 3.2).
- **`level` had to be done twice.** First it gave no light through the wave's back, as if it were level. That light is drawn 28 times as strong, and the line-up was off by up to 25 of 255 at 1.6 % of the points. The M1 met the same: with nothing summed below a slope of 0.1 the next wave's green crest was gone.
- **Not reached by this:** the ripples' second phase stays (one reading alone jumps once a period).

## What comes next, and what I expect of it

On top of the four above, on the M1 at the breaking wave; estimates from its prices, nothing built yet.

| Next | Expected | What can go wrong |
| --- | --- | --- |
| One reading of the ripples where the current is slow. The far ocean passes no current at all (`vec2( 0.0 )`), so its second reading only swaps one resting pattern for another | 0.3 to 0.7 | A jump once a period. So the second reading fades out below a slow current, and below that the first one doesn't drift: a pattern that rests can't jump. How much of the picture is that slow is not counted yet; near a wave the water moves, so there it saves little. The seam to the far ocean has to be looked at |
| No ripples, glitter or mirror under thick white foam | 0.5 to 1, in white water only | The foam's own shading uses the ripples' normal, so its light has to be looked at |
| The corners' sums in a small picture of their own, one place a metre round the camera (the M1's idea), for the steep corners that `level` leaves | 0.3 to 0.6 | A place a metre wide is coarser than the crest: its glow could be cut |
| The ripple map in 8 bits | 0.2 to 0.4 | Steps in the glints near; the M1 is pricing it |
| Past 80 m a short program, with sun 1, sky 1 and **no** glow, faded in there | 0.2 to 0.5 | The next wave's green crest lies out there; the M1 lost it once |

Closed: the glitter's screen part (nothing sure to gain, and it keeps the glints from flickering), one ray for two at the corners (nothing gained), nothing asked on level water (the green crest goes).

Together with the four that is 4 to 6 of the 6.1 ms at best, so 0.5 ms over today's Medium at a held breaking wave is not sure to be reached. The whole ride decides: the sea no slower by more than 0.01.

## The runs still to be made

- **A quiet window on the M4 Pro:** `moments.mjs` (the M1's) with `arms-window.json`, `--only=light --at=177,186 --stand` and `--only=light-big --at=235,250 --stand`, `--rounds=3`; then once more with `--width=2880 --height=1620`. Dry runs with `--rounds=0 --script=window.js` are done: every way changes the picture and every program compiles. With rounds the tool puts night rides and commands with `--may-pause` to sleep while it times.
- **The M1:** `arms.json`, `light` against `today` and `thrift-all`, held and as whole rides. It has them in its row since 21:25 UTC, on 2813f09ab.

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
| `drift.mjs` | How fast the glints move sideways in those rows |
| `motion.mjs` | Rows of the picture laid under one another in time, from a camera that stands still: a crawl, a flicker or a pulse shows there |
| `arms.json` | The arms for the M1's tools (`moments.mjs`, `held.mjs`, the ride drives): `today`, `light`, `rich` and `thrift-filter`, `-level`, `-mirror`, `-baked`, `-all`, each on Medium and, with `-big`, on Big waves; `dir` is the build's folder |

