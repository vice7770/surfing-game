# The foam lit as snow is lit (`?foamLight=snow`)

*The builder "foam snow" (Claude Opus 5.6), night of 29 to 30 December 2026, on `claude/foam-snow`, from 00d984549. Off by default in the code. In the owner’s game and in `main` since 30 December 2026: `foamLight=snow`. It acts on the Canyon in the big-wave light only.*

## Answers

- **It is better than today at midday and at sunset, and calm.** The flat foam has lit and shaded sides where it was one even white: its spread goes from 46 to 57 at midday and from 38 to 47 at sunset, and it is no whiter (mean 185 to 183, 137 to 139).
- **The standing foam gains a little** (33 to 38 at midday, 62 to 68 at sunset). It could have more depth, but then its shade wavers.
- **At dawn there is hardly a difference.**
- **Nothing blinks more than a tenth above today over all the foam** (1 to 7 % more). One belt at the foot of the pile does: 61 % more on Medium at midday, cause not proven.
- **The price, alone on the machine:** on High none that can be told from the noise; on Medium about 0.3 ms a picture at the breaking crest, about nothing on the ride. The game holds its 60 pictures a second on both with it (below).
- **Off, nothing changes:** every program is the same to the letter (tested).

## What it does

Until now the flat foam's lumps were painted: a high place is light, a low one dark, whatever the hour, and the sun falls on all of it alike. Now:

1. **The lumps stand up.** The height the pattern already has (the churn's folds, 0.75 m and less) is looked up once more 6 cm toward the sun. The difference is a slope. What turns to the sun gets more of it, what turns away less, and in the mean the foam gets as much sun as before. About half of the painted light and dark goes.
2. **Each side takes its own sky.** The sky's light is looked up along the lump's own upright. The side away gets a little sun from the white round it. At midday that sun has the sky's colour, as bright as it was: the shade is bluer, not darker. Under a low sun it keeps its own, for there the sky colours the shade by itself.
3. **Shadows stay shadows.** Under the surfer's shadow only 0.35 of the relief is left, in the sky's light, and the sky itself counts 0.93.
4. **What lies on it is lit the same.** Live pieces and board splash that lie flat on the water take the same lumps' light. Without that they were a grey sheet over the lit foam.
5. **The standing foam's swells turn to the sun.** In the small pass that says how the pile lies (`foamShade.ts`), once a picture for every 25 cm: where a swell is steeper than the pile round it (3 m across), it counts as higher or lower among the foam. It fades where the pile itself stands steep.

It fades out where a pixel is 12 to 30 cm long, on water that stands up steeply (a groove's wall), and with thin foam. It brings no texture and no glitter, adds no foam and takes none away.

**Files:** `src/scene/foamLive/foamSnow.ts` holds every number, each explained, and every line of shader. It is called from `WaterSurface.ts`, `FoamPieces.ts`, `BoardPieces.ts` and `foamShade.ts`; the switch goes through `PhysicalMode.ts` and is pinned `undefined` in rooms (`main.ts`). Without the switch every program is the same to the letter (`foamSnow.test.ts`).

## Measured

Everything at 1600 x 900 on High with the owner's switches of that night, from one stored ride (`b2-121-s370n4`) that plays back to the same picture, to the last digit. Brightness and spread are of 255; spread is the brightest tenth less the darkest tenth; the lit and shaded colours' distance is in Lab, a and b only.

| Step 1200 | Midday, today / new | Sunset | Dawn |
| --- | --- | --- | --- |
| Flat foam: spread | 46 / 57 | 38 / 47 | 39 / 38 |
| Flat foam: mean | 185 / 183 | 137 / 139 | 142 / 141 |
| Flat foam: brightest fifth from | 201 / 203 | 149 / 157 | 154 / 154 |
| Flat foam: lit against shaded colour | 4.9 / 8.6 | 9.9 / 13.5 | 5.4 / 7.0 |
| Standing foam: spread | 33 / 38 | 62 / 68 | 30 / 29 |
| Standing foam: brightest fifth from | 206 / 205 | 175 / 174 | 143 / 143 |
| Standing foam: neighbours over 25 apart | 0.6 / 0.8 % | 1.5 / 1.8 % | 0.4 / 0.5 % |

**In motion.** Two stored rides, held at twelve steps in a row, today and new at each. Every place is followed along with the foam by today's pictures, and patches of 8 x 8 pixels that go one way and back by more than 4 are counted, over all the foam in view:

| | Today | New | |
| --- | --- | --- | --- |
| High, midday (steps 1190 to 1201) | 1032 | 1105 | +7 % |
| High, sunset | 331 | 341 | +3 % |
| High, dawn | 299 | 317 | +6 % |
| Medium at its crest, midday (steps 714 to 725) | 747 | 776 | +4 % |
| Medium at its crest, sunset | 319 | 323 | +1 % |

The limit was a tenth above today. The swells' shade goes with the lumps and does not stay behind: a step later it is the same to 0.93 at midday and 0.90 at sunset when moved along with the foam, 0.82 and 0.78 when left in place (measured with the swells at 0.22 and 0.15, a little stronger than now).

**One belt is clearly worse:** at the foot of the pile on Medium at midday (rows 560 to 688) 139 patches today, 224 new, 61 % more. It is not the swells (216 without them) and not the light on the loose pieces (217 without it). The cause is not proven. What is left as an explanation: loose pieces slide over a floor that has more light and shade in it than before, and cover and uncover it.

**In the running game**, 60 s a round with a surfer riding, with the version before the last (swells at 0.22 and 0.15): blinking pictures today 9 and new 6 on High (three rounds each), today 6 and new 8 on Medium (two each; today alone gave 1 and 5). The strongest of the first Medium round with 7 were looked at: sun glitter on open water, a restart, the jolt at the landing; none was foam. This count hangs on the wave each round gets and cannot settle a tenth.

**Price.** Measured alone on the machine (30 December, 04:31 to 04:35 UTC, mains power, the coordinator with `bench/price.sh`): today, new without the swells and new, drawn in turns, 22 rounds, 1600 x 900. New less today, in ms a picture:

| | quietest tenth | quarter | middle | of that the swells (middle) |
| --- | --- | --- | --- | --- |
| High, on the ride (step 1150) | -0.06 | -0.50 | -0.37 | 0.35 |
| High, at the crest (step 1200) | -0.48 | -0.95 | -0.82 | 0.04 |
| Medium, on the ride (step 560) | +0.30 | +0.08 | -0.02 | -0.23 |
| Medium, at the crest (step 725) | +0.65 | +0.27 | +0.36 | 0.08 |

More work can't be cheaper, so the minus signs show the size of the noise: up to about 1 ms on High, a third of that on Medium. What can be said: on High no price shows; on Medium the crest costs about 0.3 ms. In the running game with all of the night's pieces on, Big waves, the pictures a second are 59.8 on High and 60.0 on Medium on the ride, 59.5 and 60.0 at a breaking crest, the sea in real time (the owner's game in the same half hour 59.7, 60.0, 60.0, 60.0). The earlier readings of 0.35 to 0.6 ms came from a machine with other games running on it.

## What was tried and left

| Tried | Seen |
| --- | --- |
| Three looks toward the sun, with a cast shade between lumps | grainy grey foam |
| The net's threads, the small folds and the bubbles' rims in the height | four times the reads; nobody can tell the pictures apart (mean difference 1.5 of 255), so they went |
| A wide form, 30 cm high, times the net's rim | 15 cm walls, a camouflage pattern |
| Slopes as steep as the churn has them (2 m a metre and more) | bright smears at dawn; now they level off at 1, and at 0.55 under a low sun |
| The lean measured from the level | bright stripes on the groove's wall; now measured from the water under it, and gone where that is steep |
| One light a corner on wide splash pieces | averaged out; the splash is lit by the pixel |
| The swells at the same strength everywhere | the low pile got its lobes, but the high crest's whole front turned to flat blue paint (mean 156 to 136, spread 59 to 33); now it fades there |
| The swells at 0.5 (0.3 under a low sun) | the finest depth of all (standing foam 33 to 47 at midday), but the shade wavers: in the standing foam small patches go there and back 27 % more often than today at midday, 15 % at sunset. The limit was a tenth |
| The swells at 0.22 and 0.15 | in the limit at midday and sunset, over it at dawn (13 % over all the foam). Now 0.15 and 0.08 |
| A calmer slope for the swells, over 1.2 m and 1.8 m in place of 0.6 | no calmer for the same depth: 30 % more at 1.2 m; at 1.8 m 12 %, with less of the gain left than at half strength. So single cells of the pile are not the cause |
| The midday blue at sunset too | behind the wave (step 1240) the flat foam fell into cream and blue, like paint. Weaker slopes did not cure it, nor did measuring the blue against a fixed amount of sun; without the blue it is weaker, but some of it can still be seen there |

**A wrong turn of mine, kept so nobody repeats it.** The swells were first closed as useless, because neighbours over 25 apart rose to 2.6 %. Both pictures came from a page where another run was switching the foam's light: one was taken with it, one without, and the counting window held flat foam too. Repeated with the light on throughout and the window inside the pile, the same strength read 0.7 %.

## Closed tries that come near this one, and why this is different

- **The near lace's ripples times three** drew black dashes. Here nothing bends the water's ripples: the slope is the foam pattern's own.
- **Crumbs times two** closed the middles of the net. Here no cover changes, only light.
- **The deepest foam's floor** at 0.5 to 0.6 was a grey blanket, at 0.05 to 0.12 torn paper. It stays 0.28 and 0.36.
- **The pieces' own relief at a quarter** read as torn paper, and a shade over 2 cm in the hollows gave each scrap a tone of its own. The swells here are 0.6 m to 3 m across, several pieces wide.
- **The wave's own shade on the pile** was left out for its 2.4 to 3.4 % of contrast. The swells are measured against the pile round them, so the wave's own lean drops out.
- **A body or skin of foam** stays closed: this is light on what is drawn already.
- **A veil under the lace** and **`foamAlbedo=bubbles`** were worse. The foam's own colour is not touched.

## Sources, all public

- [Light going on round a lump](https://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-16-real-time-approximations-subsurface-scattering) (GPU Gems, chapter 16).
- [Wrapped light adds energy unless it is scaled back](https://cim.mcgill.ca/~derek/files/publication-files/jgt_wrap_final.pdf) (Sloan, Nowrouzezahrai and Yuan, 2011). That is why the lumps' light is set against the flat mat's.
- [Rough snow under a low sun](https://tc.copernicus.org/preprints/tc-2019-179/tc-2019-179.pdf) (Larue and others, 2019, read in parts): sides that face a low sun get more light, sides away less; what the shapes hold between them hardly counts where white is nearly full.
- [Reflectance of sea foam](https://oceancolor.gsfc.nasa.gov/data/reprocessing/r2009/whitecap), about 0.55 fresh and 0.22 over a whole whitecap: read as an abstract only. The foam is no whiter than before.

No code, texture or number comes from any game.

## Weak points

- **At dawn there is hardly a difference.** The light is even then, and the lumps show little.
- **The standing foam gained less than the flat foam.** Calm was worth more than depth.
- **The belt at the foot of the pile** wavers more than today on Medium at midday (above).
- **At sunset, behind the wave** (step 1240, low over the back of the wave), the flat foam is different but not better: thinner streaks, a little flatter.
- **The surfer's shadow** on lit foam is a little weaker than today at its thin end: the relief goes on under it, at a third.
- **The high crest** keeps today's light on purpose; only the lower, rolling foam gained.

## Not checked

- What this piece costs by itself on the owner's other computer (M1). All of the night's pieces together cost it a tenth of a picture a second in Medium waves and nothing in Big ones.
- Dawn on Medium, in motion.
- The running game's flicker count with the last, lower swells: they were lowered after it. The replayed strips above are with the last version.
- Any wind, tide or wave size but those of the two rides.

## To repeat it

The tools are in `bench/`: they were written for one night's scratch folder (named in `N`; the stored rides are not here). `where.py` counts the patches, `along.py` the standing foam alone, `swim.py` whether the shade goes with the foam, `goal.py`, `band.py` and `apart.py` the brightness and colour numbers.

Stored ride `b2-121-s370n4` at step 1200 on High and `m2-121-s370n4` at step 725 on Medium, 1600 x 900, one held picture drawn with and without the switch. Flat patch: x 20 to 330, y 500 to 570. Pile: x 1310 to 1600, y 400 to 480. Spread is the brightest tenth less the darkest tenth, of 255. In the game: an address with any extra word is played as written (`gameSearch` in `src/devTools.ts`), so `?foamLight=snow` alone shows an older game without the big-wave light and without this. Give the whole list of `breakline-switches` from `index.html` and `foamLight=snow` besides, or put the word into that list.
