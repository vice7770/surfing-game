# The groove behind the board, seen from low in front

26 December 2026. `?grooveWall=broken`, off by default, only with `?boardGroove=on` at the Canyon. Drawing only: `src/scene/water/grooveWall.ts`.
Design of the groove: `../board-splash-2026-12-23/DESIGN.md`.

The notes were made beside the board's splash. What they say of the splash (its foam in the groove, its pieces on the wall, their pictures and programs) comes into the game with the splash (`?boardSplash=engine`); the groove itself is all here.

## The fault
The surf film's camera stands 16 m in front of the surfer and 1 to 2 m over the water. From there the groove was a thick, smooth, dark rope, 8 to 10 m long.

## The cause
Each part was switched off alone, in the same second of the same ride. No single one takes the rope away.

- **What is seen** is the wall behind the near edge. Only without the groove's height does the band go, and with it the groove.
- **Why it is dark:** first the wall's own slope in the light. It is turned toward the camera, so it mirrors little sky. The shade (`shade`, `side`) comes on top.
- **Why it is smooth:** `calm` and `fresh` take the ripples down to a tenth. With the ripples back and the slope left, they are a row of ticks.
- **Why it is a rope:** two exact edges, and the same thickness all along. The groove widens by 0.9 m/s on each side as it ages, and that makes up for its getting shallower.
- **Not the cause:** the lip, the edge's light and the foam. The foam only looked like paint on a pipe. With all the rest off together the rope is all but gone.

## The change
For a low camera, by the age of the cut: the light sees 0.15 of the wall's slope, no shade, all ripples (whole at 0.12 s); the edges wander by up to 0.2 m; 0.3 of the depth is left after 0.3 s.
The wave of the edges hangs on the moment a place was cut, so it goes along with the water.

Whole while the camera stands up to 9 degrees over the groove, none from 14: the film's camera 4, the side view 7, the front view 18, behind 33. One number a camera, worked out beside the triangles' choice. The groove's law, the foam engine's own copy of it and the ride are untouched.

**Cost:** no texture sample, draw call or triangle more. In the pixels and points of the groove, three sines and two smooth steps for each piece looked at, up to five times a pixel. Not timed.

## Checked
- Off: the film's three stills are the same as those of the version before, to the last point.
- On, front view and behind, hard turns on Medium and Big: at most 11 grey levels apart, nothing to be seen.
- On, front view while the surfer climbs high (Big, 11.5 s): the camera is low then and part of the change shows. A pale stick on the far wall is broken up.
- In motion, the film's camera, half a second in calm water and eight pictures in a row between patches of foam (Big): no flicker, crawl or jump by eye.

## Tried and dropped
- By age alone, for every camera: it wiped the groove out of the front view too.
- Slope and shade at a third, from 0.35 s: the rope only grew paler.
- The whole depth kept: the wall stayed as thick as before, with ticks.

## Left
- The first metre behind the tail is still a short clear, teal piece where no foam lies.

# The groove on the steep wall

26 December 2026, with `?boardGroove=on` and `?canyonFace=steep`. No switch of its own. Drawing only: `src/scene/water/grooveOnWall.ts`.

## The fault
No groove was drawn where a strip of the steep wall lay, some 40 by 33 m, and a strip's edge moves on in steps of 2 m.
So the whole groove, its foam and its white line came or went from one picture to the next: on Big between steps 1892 and 1893 of the film's ride, on Medium between 1004 and 1005 of `m2w8c.surf0.2-60-3-r2`.
A surfer on the wall itself, where the turn at the top is, never had one.

## The change
The fine patch round the board is drawn on the wall too, and the strip gives way under it as the sea's grids do.

- **Where it lies:** on the sea's own places, each point put where the wall puts that water (`SteepMap`). Its lines stand evenly to the rim there, and at least every second one is drawn.
- **How the cut is measured:** in the wall's plane, from a slope of 0.6 on and wholly from 1. The way from a slice to a place is the one in space turned level with the wall. Beside the wall nothing changes.
- **How a mark drifts:** with the sea's own water, as the wall's foam does, and it is drawn where the wall has that water now.
- **The splash's pieces** in the groove follow the same measure.

## Faults met on the way, and their causes
- **Upright curtains with a saw for an edge** (old groove): the way was counted in the sea's own metres, which the wall draws together; and marks drifted along the drawn wall, so two marks 5 cm apart stood 30 cm apart in height.
- **Teeth in the older trail from the low camera:** the wandering edges of `?grooveWall=broken`. That camera sees a trail on the water edge on, but on the wall face on. The wander goes as the wall gets steep; the rest of `broken` stays.
- **Spikes in the groove's foam:** its edge goes in and out by a share of the groove's width. On the wall by 0.1 m at most.
- **Stripes at the wall's foot:** triangles of a metre stood up to a decimetre over the hollow. Hence the evenly spaced lines.
- **A tone darker than the strip, with a stepped rim:** the patch told the light in the wave its height on the wall, the strip tells the sea's own. The values now stand before that light is worked out.
- **Two pale, see-through beams from the board up to the crest**, after the fast turn at the top: the light on the groove's edges (`GROOVE_LOOK.edge`). It is whole up to a slope of 0.6 now, and gone from 1.
- **A fan of folded triangles at the crest:** the cut went in square to the water, and the crest's shoulder is tighter than the groove is deep. The direction is taken over 0.8 m to each side.

## Cost
Read in the page with 29 slices on a loaded machine: 0.08 to 0.10 ms a picture on the wall, 0.01 beside it. The patch has about 3,860 points and 7,480 triangles on the wall, 1,060 and 1,990 before. The graphics card's part is not timed.

## Checked
- **Wall off:** the text of all 396 water, foam and splash programs is the same as before this change, to the last letter, with the groove and without it.
- **Wall on, groove off:** of the programs only the splash's two differ. Its pieces now lie on the wall as it is drawn.
- **The two moments:** eight pictures in a row on Medium (1001 to 1008) and Big (1889 to 1896), the channel's camera and the game's: the trail is there in all of them.
- **A surfer on the wall** (a found ride of the turn at the top): eight in a row, from low in front and from the game's camera. At the foot of the wall and ahead of the nose nothing shows that is not there without the groove.
- **The ride:** board's place, speed and tilt the same to the last digit over 169 steps, with 29 slices and with none.


## Left
- Where the groove crosses the crest, a hump of about 10 cm stands beside the cut, with a few thin lines on it from the low camera, close up.
- The older trail is pale and torn on the wall, and mostly under the splash.
- **Not from this change:** single stretched pieces of the splash stand on the wall as thin white strokes for a picture or two. They are in the pictures without the groove, and in a film from before this change.

# The white blades in the sun

1 January 2027, with `?boardGroove=on` and `?grooveDark=once`. No switch of its own. Drawing only: `GROOVE_LOOK.sun` in `src/scene/water/boardGrooveGlsl.ts`.

## The fault
In a hard turn at midday, seen from the side with the sun behind the wave, two upright white strips with teeth stood in the water behind the board, about 1 m long and 10 cm wide. They kept a film for the menus back (`canyon-midday-2`, 1 to 3.5 s).

## The cause
The same half second of the same ride was drawn again with one thing left out at a time.

| Left out | The strips |
| --- | --- |
| the groove | gone |
| the splash, the torn veil, the bank beside the groove | as before |
| the groove's foam, its lip, the light on its edges | as before |
| the sky's mirror on its walls | as before, and the walls black |
| **the sun's mirror on its walls** | **gone** |

A hard turn's walls have no ripples (`calm`: left on, they stood there as a row of ticks). So nothing broke the sun's mirror up, and where a wall leaned to the sun all of it lit up at once.

## The change
A wall of the groove steeper than 0.1 to 0.3 mirrors no sun: from 0.1 on its ripples begin to be calmed. The sky's mirror, the shade and the foam stay. This is a choice of the look: real water there shows a thread of sun finer than a pixel.

Looked at beside the same pictures without the change:

| | In the hard turn | Behind a board that runs nearly straight |
| --- | --- | --- |
| The film's camera, midday | The strips are gone; the groove still reads, as two dark furrows with ripples between them | The same, but for the thin bright line on the groove's edges, which is fainter |
| The player's own camera, midday | The light strips are gone; two dark streaks stay | Not looked at |
| The player's own camera, dawn and sunset | Next to nothing changes: there the sun made no strips, only a few glints on the edges | Not looked at |

**Left as it is:** seen from the player's own camera the two dark streaks end in hard points, and the wall right beside the board is a smooth blue plane from near. Both were there before. The streaks are taken up in the next part, "The two dark bars".

**Tried and dropped**
- The glints held to the brightness the sea's own fine glints have as a sheet, by how far the ripples are calmed: the strips went from white to grey and stayed strips.
- The sun taken off only by how hard the board turns (`grooveTurn`): bits of white came back where the turn eased off.

**Cost:** one smooth step and two products a pixel of the fine patch. Not timed.

# The two dark bars

1 January 2027, `?grooveTrail=melts`, beside `?boardGroove=on`. **In the owner's game and in `main` since 1 January 2027, at the owner's word** after the picture before and after (`?without=streaks` leaves it out); off without its switch. Drawing only: `src/scene/water/grooveTrail.ts`. Depth, place, foam, splash and the white along the edge are not touched.

**In short:** the bars were the two walls of the closing groove, lit as steep as they are and without a ripple. Now, as the cut gets older, its walls are lit like the water beside them and the ripples come back. From the player's camera at midday the bars are gone in every picture looked at. One dark hairline is left in one of them.

## The fault
At midday two dark straight bars with hard ends stood in the water behind a hard turn. On a steep wave the same place showed a slanting dark bar, then a broad smooth band, then a grey tube.

## The cause
Moments of two rides were held still and drawn again with one thing left out at a time: Medium at steps 612, 628, 648 and 666, and Big at 520 to 643, each from near and from the player's camera, at midday.

| Left out | The bars |
| --- | --- |
| the groove | gone |
| **the slope of its walls, for light and ripples** | **gone; so are the steep wave's bar, band and tube: one fault** |
| the slope for the light only, ripples still calmed | two pale smooth streaks in place of the dark bars |
| the calmed ripples | still dark, but broken up by ripples |
| the shade (`GROOVE_LOOK.shade`, `side`), the lip, the light on the edges | as before |
| the sun rule of the part above | as before, and bits of white come back |
| the groove's height | as before |
| the spread of the hard look to older parts (`hard.over`, 1.2 m) | as before: those parts are hard by themselves |

So the dark is the walls' slope in the light, and the smoothness is the calmed ripples. The groove closes in the middle first. By its own law the two hollows at the edges stay until about 0.7 s, 10 to 15 cm wide: those are the two bars.

**The hard ends** were expected to come from the calming, which goes by how steep a wall is. That was wrong: calmed by the whole width instead, or with marks that never fade, the bars end where they did.
- At step 612 they end where the turn began to be hard. That look falls from 1 to 0.1 over 1 m of the path, and with every mark hard the bars run on.
- At step 628 that changes nothing. There the cut itself goes from 12 to 3 cm deep over 1.3 m. This is read from the marks, not tested by itself.

## The change
| | Number | Where it comes from |
| --- | --- | --- |
| The walls go from the hard look to the soft one | from 0.05 to 0.3 s after the board | In clip 53 the dark hollow is still there after 0.25 s. By the calculation in `board-splash-2026-12-23/DESIGN.md`, section 1, a groove is open for about 0.3 s |
| The ripples come back | from 0.2 to 0.55 s | By eye. No clip read so far shows how long the water stays smooth; in clip 56 no lasting track could be followed |
| A place looks up to 0.12 s older or younger than it is | patches of 0.3 to 1.2 m | By eye, so that nothing ends along a straight line. A patch stays with its water |
| The smooth water's side edge | 20 cm soft, wider with age | By eye |

Each half alone is not enough: with only the walls changed a broad pale tongue is left, with only the ripples the dark bars are.

## Looked at
The same held moment without and with the change, whole and at twice its size.

| | Before | With the change |
| --- | --- | --- |
| Medium, player's camera, midday (612, 628, 648, 666) | Two dark bars | No bar. At 612 a dark hairline about 1.5 m long on the cut's near edge, and a pale smooth patch in the sun's glitter |
| The same from near | Two bars, pale strips beside them | No bar; ripples bend over the closing groove |
| Dawn and sunset, both cameras (612, 628, 648) | A faint smooth tongue, a thin light line along the cut's edge | The tongue is gone; the light line is shorter and still there |
| Big, steep wave, midday (520, 586, 604, 622, 643) | Two bars, slanting bar, broad band, grey tube | All gone. At 604 a short soft dark patch stays right behind the board |
| Twelve pictures in a row (634 to 645), player's camera | | No bar, nothing seen to flicker or jump |
| Wave Pool, one turn, both cameras | No groove is drawn there | The same to the last pixel |

## Cost
At 1920 x 1080 on a busy machine, in pairs in random order, median and the middle half of the differences, ms a picture:

| | With the change, less without | Without, less without again |
| --- | --- | --- |
| Step 628, player's camera (71 rounds) | -0.06 (-0.41 to 0.18) | -0.08 (-0.48 to 0.23) |
| Step 628, near (68) | -0.04 (-0.51 to 0.26) | -0.03 (-0.55 to 0.15) |
| Step 648, player's camera (92) | 0.03 (-0.01 to 0.09) | -0.01 (-0.05 to 0.05) |
| Step 648, near (89) | 0.11 (-0.68 to 0.86) | 0.03 (-0.59 to 0.83) |

From the player's camera at most a few hundredths of a millisecond; from near it is lost in the noise. No program more: 114 in the page with the switch and 114 without, 21 of them the groove's. No texture sample and no draw call more.

## Checked
Six tests in `boardGrooveGlsl.test.ts`: the switch works beside the groove and at the Canyon only; only the fine patch's pixels change, and off is today's program to the letter; the fresh cut stays as it is; walls and smoothness are gone in time; no straight end; a patch stays with its water; the clock is told. Fourteen deliberate faults, one at a time, each fail at least one of them.

## Tried and dropped
- The soft look for the whole groove from the start: a broad smooth grey tongue with hard edges.
- The walls melting later, from 0.15 to 0.45 s: a short dark stub stays behind the board.

## Left
- **The hairline at step 612** is the cut's real near edge, which hides the wall behind it. Of everything left out, only the groove's height took it away, and the depth is to stay.
- **The pale patch at 612** is smooth water in the sun's glitter.
- **The steep wave's ride** leaves the older film's after about step 636, because this build is newer.
- **Not checked:** other hours on the steep wave, other boards, the other computer, the lower settings.
