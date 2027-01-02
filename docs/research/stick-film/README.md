# The stick film

A surf clip rebuilt as an animation: a stick surfer and the board on a wave coloured by steepness (light blue is flat, deep blue is a wall), with the speed, the speed gained or lost, and a mark for each part: does our game have it. The owner asked for it on 1 January 2027 as a tool for analysis. Our own rides go through the same program, so both can stand one above the other. Nothing in the game changes.

Code: `scripts/stick-film/` (Python with numpy and PIL). `reckon.py` works out speed and place, `build.py` writes `recon.json`, `draw.py` draws the film, `pair.py` draws the real surfer above ours, `prove.py` tests the reckoning on our own rides, `ours.py` reads a stored ride. The numbers of clip 66 (https://www.youtube.com/shorts/5U1w3EgSNLk) lie in `clip66/`. Pictures of a clip never go into the repository.

## Measured, worked out, not known

| On the film | Where it comes from |
| --- | --- |
| Body, board, edge of the white, crest and foot of the wave | Read by eye from single pictures, 8 to 10 a second, joined by a smooth curve. Hidden joints are pale |
| Metres | The standing surfer's height in the picture, taken as 1.75 m. A scale error of 7 % goes into every speed |
| Speed along the wave | Measured: how far the open sea under the horizon moves from picture to picture as the camera turns, and how far the surfer moves in the picture |
| Speed up and down | Measured: the height over the foot of the wave |
| Speed to the beach | Worked out, never seen: the pace of a breaking wave of this height, and the surfer's drop down the slope. The loosest of the three |
| Steepness | Worked out from the readers' angle of the face, low, middle and top. Rounded to 5 degrees |
| Gaining or losing | The change of the speed over about 0.4 s. The line behind the board uses the same rule and colours |
| Since the turn began | The speed now less the speed at the start of the part that runs |
| Weight on the feet | Only where somebody has worked it out. Clip 66 has none, so the film leaves the feet out |
| Front or rear arm | Dark where nobody can tell them apart |

Where the surfer can't be seen there is no body and no speed. Nothing is filled in over such a hole.

## The errors, from our own rides

`prove.py` takes five rides of our game, whose true speed is stored, gives them the same kind of reading errors a clip has (40 times each) and reckons them like a clip.

- **Speed:** two of three readings lie within 2.5 to 5.7 km/h, nineteen of twenty within 5 to 10. The film shows its own error for each moment; 67 to 95 of 100 lie within it, 94 to 100 within twice it.
- **Speed gained in one second:** two of three within about 3 to 5 km/h.
- **Gaining or losing right now:** two of three within 8 to 14 km/h each second. A strong gain or loss is right in its direction; its number is rough.
- **Steepness:** within 4 to 8 degrees. The height of the face is read 0.3 to 0.8 m too high.

## Corrections to the readers' points of clip 66

- The surfer is regular (left foot in front) for the whole ride.
- 4.95 to 5.35 s: the front leg and the nose jumped to the other side between two pictures while the body did not move. They stay towards the white until the board swings through; the board is pale from 4.65 to 5.45 s.
- The arms' colours follow a table of moments (`arms.json`); in between they are dark.
- 4.33 to 4.63, 7.45 to 8.1 and 11.1 to 11.6 s: spray hides most of the sea. The middle value of what is left is taken and the error is larger there.
- The board is moved under the ankles; its angle stays.

## Ours beside the real one

`pair.py` puts a turn of clip 66 above one of ours: the same scale of metres, the same blues, lined up where the board passes a quarter of the wave's height on its way up. The turn ends where the board comes down past the same quarter.

| | Highest place | Steepest under the board | Speed going in | Speed coming out | Time |
| --- | --- | --- | --- | --- | --- |
| Clip, second turn at the top (6.9 s) | about 3.3 m, 100 % | about 90° | about 37 km/h | about 36 km/h | 1.4 s |
| Ours, best turn at the top (ride a8) | 1.0 m, 70 % | 35° | 16 km/h | 22 km/h, falling | 0.7 s, then a fall |
| Clip, turn back (3.3 s) | about 2.4 m, 80 % | about 55° | about 38 km/h | about 34 km/h | 1.5 s |
| Ours, turn back (ride cutA) | 1.3 m, 40 % | 25° | 21 km/h | 33 km/h | 1.3 s |
| Clip, fourth turn at the top (15.4 s) | about 2.1 m, 85 % | about 85° | about 33 km/h | about 31 km/h | 1.0 s |
| Ours, Snap (ride dg4) | 1.0 m, 75 % | 30° | 18 km/h | 31 km/h | 1.6 s |

Ride a8 follows a movement the computer searched for; it is not in normal play. The waves are not the same size (ours 1.4 m in a8 and dg4, 3.1 m in cutA; the clip's about 2.6 to 3.3 m), so the share of the height is the fairer comparison than the metres. These are three single rides, not an average of the game.

## One more clip

Put into one folder, in the clip's seconds: `body-*.json` and `wave-*.json` from the readers, `sections.json` (`from`, `to`, `name`, `game` as Works, Partly or Missing, `why`) and `pan.json` (`width`, `fps`, `way`, `first`, `dx` and `dy` in pixels for each picture, `weak` stretches, `scale` in pixels for the standing surfer). `arms.json` and `board-unsure.json` are optional. Then:

    build.py clip <folder> <recon.json>
    draw.py <recon.json> <folder for pictures> [--part 0/2]
    draw.py <recon.json> <sheet.jpg> --sheet 4.0,4.6,7.2

A ride of our game needs its stored ride and its joints worked out from the same ride: `build.py ours <ride.json> <loads.json> <out.json> <from> <to>`. The replay that gives the joints must be 0 mm apart from the stored ride. A ride with a searched movement (`hand.body`) needs a hand that knows it (`src/dev/surfHand.ts` of the film builds), or the replay leaves the ride at the button.
