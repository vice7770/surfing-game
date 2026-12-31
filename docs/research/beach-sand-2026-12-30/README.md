# The beach's sand gives way under the surfer

`?beachSand=deep`, off by default. A trial of 30 December 2026: the owner sees it in pictures first, and nothing goes into the game without their yes.

The owner, 30 December: "can we use the same graphics for the snow in the game to use on the sand? the surfer needs to move thro the sand can we use the same graphics?"

It is our own work, from public physics and measured sand. Of the snowboarding game only our own page of notes was read (`docs/research/snowbody-2026-12-29/README.md`); its files and pictures were not opened, and no code, number or picture of it is in here.

## What is seen

- **Ripples** the wind left on the dry sand, in patches: strong where the wind sweeps, gone where people walk (round the bar, on the way to the sea) and toward the damp strip.
- **Footprints that are hollows**: a sunny and a shaded side, sand pushed up beside them, edges that slide back in dry sand and stand firm in damp sand. A wave wipes them in 1.65 s, as today.
- **Feet in the sand**: the foot goes down with the sand, leg, hips and board with it. The old round smudge under the feet is half as wide and half as dark.
- **Thrown sand**: a run throws grains and small clods back and low from the toes, a walk drops a few, damp sand none.

The damp strip looks nearly the same before and after, and that is meant: damp sand is smooth and firm, so there are no ripples there and a foot only prints shallow and sharp.

The walk itself is the same to the last digit: way, speed and heading (`sandWalk.test.ts`).

## How it works

| File | What it does |
| --- | --- |
| `src/scene/beachSandSwitch.ts` | the switch |
| `src/scene/sand/SandBed.ts` | the sand's memory: heights on points of 8.3 mm, in pieces made where a foot has been; pressing, the rim, sliding, a wave's wash |
| `src/scene/sand/sandFeet.ts` | how deep each foot goes, and how much lower the body stands |
| `src/scene/sand/sandLight.ts` | how bright a form is against flat sand: the sun with its shade, the sky with what is hidden of it |
| `src/scene/sand/sandRipples.ts` | the ripples' piece and the trodden sand's piece, made once |
| `src/scene/sand/DeepSand.ts` | the map of 12.8 m that goes with the walker, and the sand's own lines in the ground's program |
| `src/scene/sand/SandThrow.ts` | the grains in the air |
| `src/scene/sand/sandStamps.ts` | the undersides of a board, its fins, a seat, a heel and a hand, how deep each goes under a load, how the free board lies and how it is bedded |

Each picture does only a share of the work: the two feet press in turn, at most 1600 points of the map are lit on High and 1200 on Medium and Low, the oldest first, and only what changed is sent to the card. Flat sand and a wave that has done its work cost nothing. When no foot, body or wave touches a print, all that is left is a look at one eighth of the prints for water and the flight of the grains.

All light is a share of flat sand's: 1 is today's beach. So the sand keeps its colour, and beyond 46 m it is today's picture. The light is worked out once when the sand changes, not in every picture; the picture only reads it.

High and Ultra follow the eye's line down into the hollows in 16 steps, Medium in 9, Low draws the light alone. Seen from near, over the prints in dry sand and over any hollow deeper than 2 cm, the place that line meets is searched once more on ground rounded over two of the map's points, and the light there is read rounded too: a steep wall that runs askew to the 8 mm grid looked like a comb at the toes. That is a loop of 5 rounds with 4 reads of the map each, and 4 reads for the light, only at those points; with the loop made 41 times as long the card took 0.7 to 0.8 ms more on a page with a board's bed and prints in dry sand (one page each, High, beside other work), so the loop costs about 0.02 ms there. Prints in damp sand keep their small toes.

## To join it

- `index.html`, the page's own list: `beachSand=deep`. It does something only beside `beachWalk=run`, which is there.
- `src/devTools.ts`, `PIECES`: `sand: { beachSand: undefined },` so that `?without=sand` leaves it out.
- Nothing for the rooms (see below), nothing in the menus.

## The constants and where they come from

| What | Here | Source |
| --- | --- | --- |
| Depth of a foot in dry sand, walking | heel 3.1 cm, toes 4.6 cm | Between dry building sand (heel 2.68, big toe 4.26 cm) and loose play sand (4.09, 5.23 cm): 21 people, Grant and others 2024, J. Exp. Biol. 227, jeb246787 |
| Depth on the damp strip | heel 1.0, toes 1.5 cm | A choice: packed sand was not measured there (their loosened wet sand gave 2.08 and 3.43 cm) |
| A run goes deeper | up to 25 % | The same study finds that speed and depth go together within one sand; the size is a choice |
| Slope sand slides to | dry 33°, damp 66° over a centimetre, under water 23° | Dry 34°, wet 45°, water-filled 15 to 30°: the table after Glover 1995 in Wikipedia's "Angle of repose". That a small damp wall stands steeper than 45° is a choice |
| Share of the pressed sand that comes up beside the foot | dry half, damp 0.22 | A choice; no source found |
| Ripples, crest to crest | 9.4 cm | "Mostly between a few centimeters and ten centimeters": Southard, Introduction to Fluid Motions and Sediment Transport, 12.7 |
| Ripples, height | 7.5 mm | Follows from the slopes below and the spacing |
| Ripples, slopes | 8° toward the wind, 31° behind | 8 to 10° (Sharp 1963) and 30 to 34° near the crest (Bagnold 1941, Sharp 1963, Pye and Tsoar 1990), all as told by Hoyle and Mehta 1999, arXiv cond-mat/9910252 |
| The sun's share of the light | 0.86 at midday, 0.24 at sunset, 0.05 at dawn | ASHRAE's clear sky of 1985, from memory; the sky near the horizon is a choice |
| A clear sky is brighter round the sun | 0.55 for each unit of slope | Perez and others 1990, from memory; the figure is a choice |
| Light sand throws back | 0.4 | From memory, dry quartz sand |
| How forks form in the ripples | a wave whose phase wanders | The idea of Tricard and others 2019, "Procedural phasor noise", from memory |
| Thrown by a run's push-off | about 37 of the 380 cm³ the foot moves | A choice, held under what the foot moves |
| A grain's or a clod's size when drawn | 3 to 14 mm | A choice: a pinch of grains drawn as one, single grains can't be seen |
| Time a wave needs to wipe a print | 1.65 s | Today's (`BeachFootprints`) |
| The five surfers' feet | 21.5 to 26 cm long | Measured on the bodies |

## A board, a seat, heels and hands

The owner, 30 December, about 12:05 UTC: "can you do like a sitting down animation and putting the board down and have the sand react as well". The movement is another branch's (`claude/beach-sit`); here is what the sand does under it. Everything goes through `terrain.sand` (`GivingSand` in `DeepSand.ts`): `layBoard(matrix)` for the drawn board, `lay({ kind, ... })` for a seat, a heel or a hand, `gives(...)` for how deep it goes, `boardAtRest(...)` for how the free board lies, `boardBed(...)` for how it lies once it is bedded. A body that is not laid for a picture has let go: its print stays, and loose sand trickles back into it for up to 1.5 s.

| What | Here | Source |
| --- | --- | --- |
| How hard sand pushes back | pressure = k × depth^1.1; k 2.09 MPa/m^1.1 dry, 7.2 damp | The form is Bekker's, the power for dry sand from memory (a search did not confirm it). k is set so that a walking foot (58 kPa, a choice) goes as deep as measured by Grant and others 2024 |
| Weight on seat and feet, sitting | 80 % and 20 % | Measured on a chair, in a study of standing up at Strathclyde (strathprints.strath.ac.uk/8363), as a search shows it; nothing was found for sitting on the ground with the knees up |
| Seat under 550 N | 2.8 cm dry, 1.4 cm damp; the ripples are gone over 43 by 35 cm dry, 35 by 29 damp | The law above on our seat's shape, pressed with 5 times its load, because that law is a foot's and a wide body goes deeper at the same pressure. From 8 to 30 cm of width the depth grows 5.6 times by Terzaghi and Peck's rule for footings, (2B / (B + 0.3 m))², and 1.9 times by the root of the width (Bond 1961, dense sand; less in loose sand). Both are known here from search results on second-hand texts, not from the originals. The 5 is a choice near the upper end: with less a seat was hardly seen. It replaces an earlier 1.7 for landing hard, which had no source |
| Hand under 150 N | 1.3 cm dry, 0.7 cm damp | the law above. Its fingers are seen in damp sand only; in dry sand the grains run together over them |
| Heel under 90 N | 2.6 cm dry, 1.4 cm damp | the same |
| Rim of a seat | 7 mm dry, 2 mm damp: 0.13 of what a foot would push up, most of it behind | A choice: a broad soft body packs the sand under it and pushes back as it sits down |
| Rims break up | patches of some 5 cm, 0.4 to 1.6 times the middle | A choice |
| Board, 3 kg, flat | 0.6 mm | the law above, on the drawn board's outline and rocker (`beachBoardShape.ts`) |
| Board, free on its bottom | fins 1.4 cm in, tail up, nose down 6° | the same, balanced in force and in turn. Free, it touches the sand along 0.4 m of its length only |
| Board, free on its deck | nose tip and deck touch, 3° | the same |
| Board, only rolled down from its tail and leaned on (the first version) with 320 N, the hands going from 0.4 m behind its middle to 0.35 m ahead | in dry sand a mark 1 m long, 4 mm deep, with raised edges, 1.45 m with the fin cuts; in damp sand shorter, 1 to 2 mm | the same. 320 N is both arms leaning: a choice |
| Shapes of the seat, the heel and the hand | one flat hollow with the backs of the thighs, a little deeper at the back; heel 6 cm; hand 18.5 cm | Choices for a middle adult |
| Longest trickle | 1.5 s | A choice; it ends by itself when the wall is at rest, 15 % under the slope it slid from |

### The board's bed

The owner, 30 December, about 14:25 UTC, on the first pictures of the sitting surfer: "the board also needs some marks on the sand". A board isn't just set down on a beach: both palms press it into the sand and shift it a hand's breadth, so that the fins hold it and the wind doesn't take it.

The bed is the drawn board's own underside, belly with its rocker, rails and fins in one form, wherever that goes below the sand. What it pushes away comes up as a low rim along both rails; nose and tail stay free where the rocker lifts them. **How deep it goes is a choice.** By its own 3 kg the board would press less than 1 mm; the rest is the palms and the shift, by the same law as everything else here. The numbers stand in `BEDDING` (`sandStamps.ts`):

| What | Here | Source |
| --- | --- | --- |
| Both palms over the board's middle | 320 N, 47 % of a body of 70 kg | A choice |
| The belly is wide | pressed with 7.5 times its load | As for the seat: from a foot's 8 cm to the board's 48 cm Terzaghi and Peck's rule gives 8.5, the root of the width 2.4; near the upper end, a choice |
| The shift works the sand | 2.8 times more | A choice, set so that the bed is as deep as asked. That sand which is moved under a pressed body gives way more easily is known; the figure has no source |
| The fins after the shift | carry nothing | A choice: they have cut in along their own edges |
| The shift | 8 cm toward the nose in 0.35 s | A choice: a hand's breadth |
| So the bed is | 1.9 cm deep on dry sand, 0.9 cm on damp; it touches from 0.48 m behind the middle to 0.46 m ahead, on damp sand 0.32 to 0.30 | The law above |
| The rim | beside the middle of the board up to 14 mm high on dry sand and 5 mm on damp, never made higher than 14 mm; 0.4 of what a foot would push up, a little more on the nose's side | Choices |

The call: the palms press at the tail as before; then `boardBed(x, z)` is asked once, and over `BEDDING.seconds` the board goes from how it lies to that height and pitch while it moves `BEDDING.way` toward its nose. `layBoard(matrix)` every picture does the rest. The palms should stay at the tail and not travel to the nose: then the board's pitch changes from 1.7 to 0.8 degrees on dry sand and the end of the tail sinks 3 cm (with the push ending at the nose from 5.6 degrees and 11 cm); on damp sand from 4.3 to 0.7 degrees and 8 cm.

## What was checked

- **The walk is the same.** Way, speed and heading with the switch on equal today's to the last digit. With the switch off the 223 beach tests pass, and the sand's own 22; ten recorded walks are among the first. (The first push, e2dec66da, failed those ten: a minus nought in the surfer's height. b6b7e01e2 cures it.)
- **The sand's colour is the same.** Mean of large pieces of the picture, new against today, High: at most 0.7 of 255 at midday, 0.6 at dawn, 0.03 at sunset; beyond 25 m no difference.
- **No flicker with a moving camera** (sunset, twelve pictures in a row, 25 to 60 m away): 0.16 of 255 from picture to picture, today 0.14; at 12 to 20 m 0.71 against 0.61.
- **The map that goes with the walker** keeps every point where it is in the world, there and back, and holds nothing of what went out (`deepSand.test.ts`).
- **A ride's ground has today's program**, also after a walk (`deepSand.test.ts`): on the ride's own page (paddling out, High) both have 147 programs with the same digest, and none knows the sand. Five pictures in a row, trial against today at the same picture number and sea time, are the same in every point. (Two pages can start one picture apart; then today differs from today by as much as from the trial, 1.6 of 255 in the mean.)
- **Online rooms**: the giving sand is made only when the walk on the beach begins, and that leaves the room first; a ride or a room that starts takes it away. No room reads the switch.
- **The board's bed**: no sand lies over the resting board's underside (within 0.5 mm), both rails have their rim, there are three cuts, and what is lowered comes up as rim except for the part the law packs (`sandStamps.test.ts`, dry and damp, with the palms at the tail and ending at the nose). 4.5 mm outside the rail the sand stands about 1 cm high: there is no gap beside the board.
- **Price of the bed**, in the sand's own code (Node, the first version -> now, middle picture, ms): the 21 pictures of the shift 0.45 -> 1.3 on dry sand, 0.49 -> 1.1 on damp (95th part 1.9 and 1.7); the next 13 while it settles 0.57 -> 1.1 and 0.54 -> 1.0; the 1.5 s after it is picked up 0.03 -> 0.21 and 0.00 -> 0.18; nothing before, while it lies still, or later. `boardBed` itself takes 0.35 ms, once. **Not settled in the page:** four pages on 30 December, 14:52 to 14:57 UTC, ran beside other work, and the version now came out faster even in the pictures before any board was laid. So they show no price, and a quiet window is still needed for one.
- **Price**: in two quiet windows on the owner's M4 Pro (30 December, 13:01 and 13:27 UTC), nothing else running, two rounds in turn, full-speed pages that wait for the card after every picture. Middle of the whole picture, ms, today -> new:

| | damp walk | dry walk | run |
| --- | --- | --- | --- |
| High, width 2646, first window | 15.0 -> 16.2 | 11.2 -> 12.3 | 11.7 -> 12.5 |
| High, second window | 14.8 -> 15.5 | 11.2 -> 11.6 | 11.6 -> 12.2 |
| Medium, width 1512, first window | 10.2 -> 12.5 | 10.3 -> 11.0 | 9.4 -> 10.3 |
| Medium, second window | 10.0 -> 10.3 | 10.35 -> 10.35 | 9.8 -> 9.9 |
| 95th part, High, second window | 16.4 -> 17.3 | 13.0 -> 13.4 | 13.0 -> 13.7 |
| 95th part, Medium, second window | 11.8 -> 12.8 | 12.3 -> 12.3 | 11.7 -> 11.5 |

  High on damp sand: processor 5.5 -> 5.8, card 9.1 -> 9.4. Two faults made the first window dear. three.js asked the card for five settings with every part of the map it sent and waited 2 ms for the answers, so the parts are sent without it now (found before the first window). And a piece of sand a wave had only half washed never counted as finished and was lit again in every picture for the rest of the walk. After the second window the card reads the prints' map only near prints: the same picture within 1 of 255, its gain not measured.

  Low has not been measured in a quiet window. One round on a busy machine (width 1134) gave 7.6 -> 8.2 damp, 6.9 -> 7.6 dry and 6.9 -> 7.5 running: an indication only.

## Weak spots

- **Low's price** is only an indication so far.
- **High on damp sand costs 0.7 ms more**, half of it the card's. What the card still does there was not followed further.
- **The surfer's own trail** is seen for some 6 to 8 m only: the map is 12.8 m wide and goes with the walker. The sand remembers prints further off, but they are not drawn there.
- **The first walk on a page** lights the ripples once, about 210 ms on this Mac, before the beach is shown.
- **The seat's depth and its rim** rest on choices (table above), and so do the damp strip's depths.
- **The heel** has a print of its own, but the sitting movement lays none: its feet stand flat and do not slide.
- **In dry sand at midday** a seat or a hand shows softly: the sun stands high and the light is a share of today's colour. At sunset the same prints are clear.
- **A fine weave in the soft edge of cast shade**, seen from near beside the board: it is there without the giving sand too and belongs to the game's shadow (`ShadowRig.ts`), not to this.
- **The board's bed**: where the sand meets the near rail of the lying board, a dark line of single picture points shows at four times enlargement. On damp sand the deeper middle of the bed is darker, as every damp print is; the shade grows evenly from the first touch to 9.5 mm, a foot's depth (it began at 1.5 mm and ended at 7, which drew a band with straight edges across the bed). The pictures of it were made with a scripted board, not yet with the surfer's hands.
- **From memory, not looked up**: the power 1.1 for dry sand, the clear sky's figures, the light sand throws back.
