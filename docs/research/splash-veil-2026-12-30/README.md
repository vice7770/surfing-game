# The soft, torn veil after a sharp turn (`?splashVeil=torn`), 30 December 2026

Off by default in the code. In the owner’s game and in `main` since 30 December 2026: `splashVeil=torn`. It needs `boardSplash=engine` and `snapSplash=foam`, the "Splash" the owner has today. Drawing only: no ride changes.

## Answers

- **Is it better than today?** Yes, in my eyes, at both turns looked at. Today a turn throws loose white drops with clear air between them. Now a soft, torn mist hangs between them and stays a moment longer than they do (row 2, right: step 972). It is plain at sunset and at dawn, and faint at midday where the sun glitters on the sea behind it: white on white.
- **How much of it is there?** As much as the thrown water gives. In Big waves the turn at the top gets a full veil, the start of a low turn a trace, the rest of the low turn none. A lying, paddling or slow surfer gets none, and neither did any part of the one Medium ride tried.
- **Where does it work?** On the Canyon, on Medium and High graphics. On Low the game draws its older, simpler splash, so there the switch changes nothing.
- **What does it cost?** 0.033 to 0.035 ms a picture on High on the game's own camera at the thickest moment of the turn at the top (limit 0.3). See the price below.
- **Switched off?** The pictures are the same as main's to the last value (12 steps compared).
- **Weak points:** hardly seen at midday against the glitter; in the stored sharp turn the surfer is already falling while it hangs; on the game's camera it is small, about 100 of 1600 pixels wide in the turn at the top.

![Today and new: the turn at the top at sunset, the sharp turn at midday](today-and-new.jpg)

Rows 1 and 2: the turn at the top of the stored ride `b2-121-l360` at sunset, steps 924, 942, 957 and 972. Rows 3 and 4: the stored sharp turn `gturn` at midday, steps 100, 110, 122 and 138. High, the game's own camera, cut out.

## What it is

The water a board throws is drawn as foam and as drops of millimetres. The air also tears much finer drops off it. Those hardly fall and stay as a haze.

- **It leaves with the water.** Each piece is born in the same step, at the same edge, with one of the water's own velocities: from the rails' jets and from the wall of a pressed bottom. It flies with that water for 0.12 to 0.8 s. Then the air stops it (in 0.18 s to about a third of its speed) and it sinks at 0.65 m/s.
- **Why 0.65 m/s:** drops of 0.2 mm. Worked out from the public drag law of a sphere (Schiller and Naumann, `drops.py`): they sink at 0.72 m/s, and a throw of 7 m/s is down to a tenth after 0.12 s and 0.27 m. Drops of 1 mm sink at 3.9 m/s, which is how ours fell.
- **How much:** pieces for each kilo, only from water that rises faster than 4.6 m/s over the ground (all of it from 6.4), and only from 8 kg/s on (all of it from 30). The amount follows what the ride really throws, also where the row "Splash" stands at "Less" (as it does by itself on Medium) and draws 0.45 of the wall's water; the veil then flies as low as that wall is drawn.
- **The look:** a few dozen wide, thin pieces over each other. One pattern tears all of them, woven when the page loads from the breaking wave's own torn forms. It lies along the way of the throw. The middle holds together as one haze; it is torn and thin toward its sides and its top.
- **The light:** the foam's own sun, sky and hour, a little whiter, since light goes from drop to drop in it. Seen toward the sun it is brighter, seen away from it more of the sky's colour, and the sun behind it shines through a little.
- **The surfer** stays in sight: in front of their body it keeps a fifth of its strength.

Code: `src/wave/splashVeil.ts` (births, `VEIL`), `src/scene/foamLive/VeilPieces.ts` (drawing, `VEIL_LOOK`), and a few lines in `FoamLive.ts`, `PhysicalMode.ts`, `SurfZoneSimulation.ts` and `main.ts`. It has a mesh, a program and a texture of its own; no other program changes.

## Beside the owner's clip 54

| | Clip 54, turn at the top | New, `b2-121-l360` |
| --- | --- | --- |
| Thickest | 0.8 to 0.9 s after the first water | step 948, 0.8 s after the first water of the turn (step 900) |
| Stands | about 0.8 s | over half of its most for about 0.7 s (steps 927 to 967), gone about 1.6 s after the first water |
| See-through | about half | 0.5 to 0.7 covered in its strongest tenth, less everywhere else |
| Size | at least 2.5 m high, 2.3 m wide | at step 948: pieces 1.1 m wide, their middles spread over 1.7 m of height, 1.8 m along the wave and 4.0 m out to sea |
| Low turn | real water stays under about 1 m, a trace | 14 pieces alive at step 720, none at step 800 |

The amount is the sum over the living pieces of their cover times their area, at its most 8.5 m2.

Colours at sunset, step 945, camera zoomed in (red, green, blue; saturation 0 to 1):

| | Colour | Saturation |
| --- | --- | --- |
| The veil | 195, 189, 174 | 0.11 |
| The brightest thrown drops beside it | 193, 190, 170 | 0.12 |
| The sea behind it | 102, 113, 108 | 0.12 |

An earlier version was ochre at sunset and looked like dust. At dawn it is a pale grey-blue: 154, 160, 160 in `gturn`, measured one setting of its threads before the last.

## The price

The table: High, 1600 by 900, the veil of step 948 drawn 48 times over in one picture, and a 48th of the difference; the smallest of 112 pictures each, since other work on the machine only ever adds time.

| Camera | First time | Second time |
| --- | --- | --- |
| The game's own | 0.033 ms | 0.035 ms |
| Zoomed in, 20 degrees wide | 0.187 ms | 0.139 ms |

- Main thread: 0.0016 ms a step on average.
- Once, when the page loads with the switch on: about 70 ms to weave the tearing pattern.
- The sharp turn `gturn`, step 112, High, the game's own camera: 0.029 to 0.037 ms (two runs, 24 and 48 veils at once).
- Medium, on a busy machine and so not a clean value: 0.002 to 0.027 ms in `gturn`, 0.09 to 0.16 ms in the turn at the top. With and without one veil in turn, the difference drowns in the noise of the other work.
- **M1, a guess and not a measurement:** five to six times this Mac's price, so about 0.2 ms at this size from the 0.035 above, and nothing on Low.

## Checked

| What | How | Result |
| --- | --- | --- |
| Off is as before | `gturn` filmed on main `a76d1c5da` and on this branch without the switch, 12 steps from 60 to 115 (commit `9403d2baf`; since then only the veil's own sums changed) | the same to the last value |
| On changes only the veil | both films, today and new, every 10th or 12th step | outside the veil's own place the same to the last value |
| Lying, paddling, standing up | `b2-121-l360` from its start to step 690 | no piece before step 667, where the low turn begins |
| Lying on a Medium wave | `m4-121-s370n4`, 1219 steps lying, 0.1 to 3 m/s | no piece |
| Standing on a slow wave, falling, the loose board | `m2-121-s370n4`, 820 steps: stands from step 327, 8.9 m/s at most, 56 steps of it under 5 m/s, falls at 729 | no piece; today and new look the same at step 600, midday and sunset |
| Beside the new foam light (`foamLight=snow`) | this branch joined with `cd6932677`, `gturn` step 109 on High, midday and sunset | the veil draws as it does alone; 134 programs, none with problems, no graphics error |
| Medium | `gturn` step 112 and `b2-121-l360` step 948, midday and sunset | as many pieces as on High in `gturn` (59); lower there, as Medium draws that wall lower; the turn at the top looks as on High; no program with problems |
| Low | `gturn` step 109 | no veil: Low draws the older splash; no program with problems |
| Tests | `splashVeil.test.ts` (5), `VeilPieces.test.ts` (3), `FoamLive.test.ts` (one new) | all pass, types clean |

## Closed tries near this one, and why this is different

- **Soft puffs in the thin spray:** became cotton balls ("thin water has to be its drops"). Here only dense, fast water gets a veil, wide and thin, with the drops still sharp in front of it.
- **One soft puff whatever the amount:** a cloud beside slow surfers. Here kilos and speed decide, and a trickle gives none.
- **Every piece its own flecks:** television noise. Here one pattern tears all pieces and stands still in the air.
- **A drawn wall, a body of foam:** turned down by the owner. This has no surface and no outline, and the sea shows through it.
- **A veil that is not torn:** reads as smoke. This one is torn from its edge inward, more as it gets older.

## What failed on the way

1. **Holes of its own for every piece:** the layers filled each other's holes and it became one white ball. Cure: one pattern for the whole throw.
2. **Only the wall's water:** no veil at the turn at the top. The rails' jets throw that water, 30 to 65 kg/s at 5.4 to 6.1 m/s upward. Cure: both sources.
3. **Fully the sun's colour:** ochre patches at sunset.
4. **Holes equally everywhere, standing upright:** separate puffs. Along the throw they became slanting rain. Cure: a haze in the middle, torn from the edge.
5. **Thin over the last 0.9 m above the water:** the whole sharp turn's veil vanished, since most of it hangs about 1 m up. Back to 0.35 m.
6. **A small tile for the threads:** repeated every 0.27 m and showed as a leaf pattern. Cure: many small forms on one large tile.
7. **More pieces:** 0.35 to 0.8 ms on a busy machine, and too solid. Now 60 per cent of them, without the haze of the distance, and they come more slowly.
8. **The wall's water as it is drawn:** on Medium the sharp turn had 31 pieces where High had 59, and was hardly seen, since "Less" cuts the wall's kilos and speed. My first guess, pictures too far apart, was wrong: with one picture a step it was 31 again. Cure: the ride's own kilos and speed decide the amount.
9. **Water that only trickles (1 to 9 kg/s):** single puffs behind the shoulder between two turns. Cure: it needs an amount as well as a speed.

## Not checked

- A frame rate in play. The machine was full all night; the price above is the graphics chip's time alone.
- The M1.
- A ride by the owner's hand, and turns other than the two stored ones (and the turn halfway up in `b2-121-l360`, where it is a trace).
- Wind: the Canyon's usual settings have none (0 m/s, read in `gturn`), so the drift with the wind is built but not seen.
- Rooms: the veil is drawn in solo rides only.

## Other papers

No line of `how-the-surfer-moves.html` becomes untrue: nothing in the surfer's movement changes, and that page does not describe the splash.

`claude/foam-snow` (`cd6932677`) conflicts with main `a76d1c5da` itself in one line of `src/main.ts`; this branch adds nothing to that conflict.

## For the owner's test list

1. **What is new:** after a sharp turn or a turn at the top, a soft, torn mist of the thrown water hangs for a moment before it sinks.
2. **How to see it in one minute:** Canyon, Big waves, sunset, graphics on Medium or High. Stand up, turn low at once, ride up and throw the board back at the top. Then look at the crest behind the surfer for a second.
3. **Before:** only loose white drops flew up there, with clear air between them.
