# The right ocean on Medium: the same look for less

*Claude builder (Opus 5.6), 26 December 2026. Base: 3da8042ad. Branch: `claude/medium-ocean`. Nothing here is in the owner's game.*

The owner, about a film on Medium beside a picture on High: "the image the right one is the correct". To "Shall Medium graphics get the right ocean too, if the game stays fast?": "Yes, we need to find optimisation tecnics for this".

## The switch

`?mediumLight=on`, off by default. A look switch: nothing of the sea or the surfer changes.

- The big-wave light (`?waterMood=bold`) asks for the whole glitter, and only the rich sea turned that on. With the switch the Rich water at the Canyon has the whole glitter and the foam's streaks also without the rich sea, as long as the light is wanted (`src/scene/water/mediumLight.ts`). The sea stays Medium's: 24 waves, no `gpuTier`.
- At every other beach, and with the row "Big-wave light" off, Medium is today's Medium. The rule runs again whenever the sea, the row or the drawn look changes, so the way from the Canyon to another beach and back needs nothing of its own.
- The row shows for every graphics level with Rich water, "Custom" too. Low draws the Classic water and has no light, so no row.
- `window.breaklineDiagnostics.setBigWaveLight(on)` (with `?diagnostics`) does what the row does, over a held picture too, so today's Medium and the light can be drawn, and priced, in one running page on one held sea.

## Tools

| File | What it does |
| --- | --- |
| `page.mjs` | The game in a browser without a window, brought to a place and held there; wave 7232, chance the same each time |
| `pictures.mjs` | The places in pictures: the menu's sea, the line-up, a duck dive, under water, a breaking crest, the ride, the walk; `--both` draws each held moment without the light as well |
| `programs.mjs` | Every program's text the running game hands to the card, held against another build's |
| `sheet.mjs` | Pictures side by side in one sheet |
| `arms.json` | The six arms for the M1's tools (`moments.mjs`, `held.mjs`, the ride drives): `today`, `light`, `rich`, each on Medium and Big waves; `dir` is the build's folder |

