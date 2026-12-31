# What a snowboarding game teaches our water: light, foam, haze, spray

*Claude, coordinator of the orchestration, Opus 5.6, 30 December 2026, from the readings of five agents and my own checks of their pictures and numbers. The state of the pieces is in the [handoff](../../superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md), item 68.*

## The owner's words

- 29 December, about 23:17 UTC: “this is a snowboarding game, the graphics and some aspects of light are very good. […] I would like you to study what some of the strategies being used and see if we can migrate to my game.”
- About 23:46: “see what strategies and technics we are not using that could improve the visuals of out game. The snow is vety good.”
- 30 December, about 00:59: “I dont want you to do the camera work, that part fromt the snowboard game is not to be used.” “keep the camera as it is”.
- About 01:03: “I want you to study and implement worth graphics improvements into the game.”
- 30 December, about 11:08: “can we use the same graphics for the snow in the game to use on the sand? the surfer needs to move thro the sand can we use the same graphics?”

## How it was studied

The game is somebody else's work. A copy ran only on this computer, without a network. Its program was read, and three rides of 26 s were recorded. Then 45 of its methods were taken out one at a time in five held moments, and the change of the picture was measured, so that the list below is ranked by what the eye loses and not by what sounds clever. **Nothing of it is in this repository:** no line of code, no text, no picture, no table. The builders of our pieces have seen neither its code nor its pictures; they work from the plain descriptions here and from public physics.

## What makes its snow look so good (measured)

The change is the mean difference of the snow on the scale 0 to 255 at the best moment; the share is how much of the snow changes visibly. Repeating the same picture gives 0.01 to 0.04.

| Method, in plain words | Change | Share |
| --- | --- | --- |
| Small ripples are real relief: each has a side in the sun and a side away from it | 14.8 | 65 % |
| Broad swells are compared with the hill around them, so their far side is darker | 14.7 | 66 % |
| Slopes in full sun keep their forms instead of going blank white | 11.9 | 67 % |
| Sunlit snow near by lights the shade (only in the shade) | 21.8 | 89 % |
| Forms in the shade have a bright and a dark side too | 10.5 | 73 % |
| In a turn: the shade that the thrown snow casts | 6.2 | 20 % |
| Light seeping into the edge of the shade | 5.1 | – |
| Grain of the surface | 2.9 | – |
| Coloured edges of shade, crystals, glow, soft edges | 0.1 to 0.4 | – |

- **The thrown snow** is a soft, torn veil between single grains. Without the veil 26 % of the picture changes and only loose white dots are left. A veil that is not torn reads as smoke. The grains, the glow and the shade on the ground hardly matter one by one.
- **The finish over the whole picture** (glow, sharpening, film grain, darker corners) is no more than the noise. Only the curve that maps bright light to the screen carries the picture, and our materials have one each.

## Beside it: our foam on 29 December

| | Spread from the darkest to the brightest tenth | Blue over red in the darkest fifth |
| --- | --- | --- |
| Its snow | 75 to 98 | 1.40 to 1.63 |
| Our heap of white water | 49 | 1.47 |
| The band beside the heap | 32 | 1.07 |
| Our closed flat foam | 43 | 1.11 |

- The heap is good already. What is weak is the flat foam: its lumps are painted by their height and not lit (`src/scene/foamLive/foamLace.ts`), and its shade is grey.
- At midday lit and shaded white lie only 5.6 apart in colour; its snow has 10 to 14, our own sunset 10.1.
- Our spray is loose white dots: the mist sinks like drops (`src/wave/boardSplash.ts`).
- Our haze is one strength for all colours, so at dawn and sunset the sea ends in a hard line (`src/scene/water/horizonHaze.ts`).

## What is built from it (each behind its own switch, off by default)

| Piece | Switch | Branch |
| --- | --- | --- |
| Flat foam with ripples lit by the sun, a bluer shade at midday | `?foamLight=snow` | `claude/foam-snow` |
| Haze that takes blue first and stands thicker toward the sun, only at dawn and sunset | `?air=sun` | `claude/air-light` |
| A soft, torn veil after the wall of water of a sharp turn, as in the owner's own clip | `?splashVeil=torn` | `claude/splash-veil` |
| Sand that gives way: ripples with a sunny and a shaded side, footprints that are hollows with a rim, feet that sink in, thrown sand (in work) | `?beachSand=deep` | `claude/beach-sand` |

After these, if they hold: the pile's swells against the pile around them; sunlit foam lighting the shade close by.

## What we don't take

- **Its camera** (the owner's word). Measured and laid aside.
- A finishing pass for the whole picture: it brings almost nothing.
- Whiter foam: our 0.50 to 0.55 is settled. Crystals or glitter on foam.
- For the water: everything worked out in advance for ground that stands still, tracks that stay, mist in valleys. (For the beach’s SAND, which does stay where it is put, the tracks are taken up since 30 December, see the table above.)

## Public sources for the methods

Named from memory, to be checked before anybody builds from them: Hillaire 2020 and Preetham 1999 (light of the sky), Wenzel 2006 (haze by height), Reinhard 2002 and Lottes, GDC 2016 (curves from light to screen), Jimenez, SIGGRAPH 2014 and 2016 (soft shade, finish), Penner 2011 and Barré-Brisebois and Bouchard, GDC 2011 (light through thin things), Max 1988 (shade of a relief), Koepke 1984 (how white foam is), Ramamoorthi and Hanrahan 2001 (light from all sides), Kim and Neumann 2001, Yuksel and Keyser 2008 and Cantlay, GPU Gems 3, chapter 23 (many soft pieces).

## Not certain

The thrown snow was taken apart in two hard turns and one jump, the finish at one moment only, and ours is one ride. Lit and shaded white were split by brightness, so thin foam over blue water counts as white too.
