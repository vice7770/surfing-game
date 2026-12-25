# The tube on the Canyon's reef: the lip first, on today's reef

Design only, 25 December 2026. Nothing is built. **Measured** is read from the game's recorded seas, **computed** from our own flat Basilisk runs or from trying the design on a recording, **guessed** is said so. Heights are from the low water ahead to the crest.

## In short

1. The runs' lip becomes **a sheet of its own standing on the approved wall**. The wall ahead of the white stays as the owner approved it.
2. The lip starts at the white's leading end and falls behind it. For 6 to 7.5 m there is clean water and a hollow where there is white water today; the white begins where the lip lands.
3. What each wave throws follows from one number, its height over the depth it stands in. No dice.
4. Today's reef has such waves at the near end: 7 of 25 walls in six minutes of big sea.
5. Step 1 is one such wave on film, behind a switch that is off.

![The lip on the approved wall](pictures/lip-sections.png)

*Computed: the lip of the runs on the approved wall, for three heights.*

## 1. Which waves

Measured: the reef builder's runs of the game's own sea on today's floor, three big seas of 120 s, x 55 to 30, every wall that stands whole at the white's end (25). Height over depth, with 1.70 m of water on the top:

| height over depth | what it throws (computed) | walls that reach it for half a second or more |
|---|---|---|
| under 0.80 (1.36 m) | nothing | |
| 0.92 (1.56 m) | a crumbling edge, no hollow | |
| 1.05 (1.79 m) | a lip with a slit under it | 13 of 25 |
| 1.18 (2.00 m) | a tube | 7 of 25 |
| 1.22 (2.07 m) | the tube of run B or larger | 3 of 25 |

The best of them:

| sea | wave | seconds | x | height, middle (range) | pace of the white |
|---|---|---|---|---|---|
| Big 2 | 14 | 79.8 to 81.3 | 41 to 30 | 2.20 m (2.18 to 2.21) | 7.8 m/s |
| Big 1 | 20 | 70.5 to 72.9 | 50 to 30 | 2.11 (1.99 to 2.18) | 8.0 |
| Big 3 | 17 | 86.7 to 88.7 | 47 to 30 | 2.05 (2.04 to 2.06) | 8.2 |
| Big 2 | 23 | 110.0 to 112.7 | 50 to 30 | 2.02 (1.86 to 2.11) | 7.2 |
| Big 1 | 9 | 29.1 to 32.1 | 51 to 30 | 2.00 (1.57 to 2.05) | 6.7 |

In the films' sea it is Big 2, wave 15: 2.14 m, 40.8 to 43.1 s, x 48 to 30. The walls are whole from about x 50 on, because they take 2.5 s to grow. The piece x 55 to 30 is enough; Big 1's wave 20 keeps its height on to x 5.

## 2. The shape through time

**The table** (`fit/liptable.json`, 3,402 numbers): 27 places from the crest over the tip and back under it to where the underside meets the wall, at 21 shares of the fall, for three fine runs with height over depth 0.92, 1.22 and 1.50. Between them it is a plain mean. Against the coarse runs in between, which were left out, the tip is 0.14 to 0.44 m off; the coarse and the fine run of one and the same wave differ by 0.25 m.

| at the landing on the approved wall (computed) | 1.66 m | 1.90 m | 2.11 m |
|---|---|---|---|
| hollow | 0.91 x 0.26 m | 1.48 x 0.48 m | 1.69 x 0.68 m |
| time from upright | 0.60 s | 0.79 s | 0.93 s |
| tip ahead of the crest | 0.75 m | 1.29 m | 1.81 m |

- **Start.** The lip grows out of the wall over the first quarter of its fall, about 1.6 m along the wave, from no thickness at all.
- **Fall.** The crest sinks by 6 to 7 % until the landing, as in the runs. The recorded sea sinks by up to 17 % in 0.8 s (four waves), so the wave's height is held from the moment the white passes.
- **Landing.** The lip has landed when it touches the drawn wall. That is 0.12 s later than in the run, because the approved wall is steeper at its foot than the run's (at a fifth of the height 1.17 m ahead of the crest, against 1.5).
- **Closing.** In 0.45 s the hollow goes flat and its place turns white. Provisional: a flat run traps the air and can't tell this.

**The drawn hollow is larger than the run's own** (0.83 against 0.65 m² at each one's landing, by the same measure), for the reason under Landing. It is the runs' lip on the owner's wall, not a result of the physics alone.

## 3. Along the wave

![One recorded wave](pictures/lip-along.png)

*Tried on Big 1, wave 20, at 72.0 s, in flat colours. It shows the shape, not the look. The small teeth where the hollow meets the wall come from this drawing's sorting.*

- **Clock.** Each lane stands at a fixed x. When the white's end passes it, it notes the time, the height, the low water and the depth, once. The lip's age there is the time since. Between lanes the notes are blended, as everything on the strip is. Tried on two waves: neighbouring places 0.25 m apart bend by 9 cm at most, with no teeth.
- **Length.** Pace times fall: 6.3 to 7.5 m at 7 to 8 m/s, about 4.6 at 5. Once it was 9.3 m, just after the wave reached the piece, where the passing times are still estimates. Step 1 has to look at that place.
- **In front.** Nothing ahead of the white's end changes.
- **Behind.** Today the wall is whole to 5 m behind the white's end and gone at 12. It has to stand to the landing and be gone 5 m further back, at 12.5 m. The lanes that are sent fade by themselves between 10 and 13 m behind, so it only just fits. If a step shows from lane to lane, send two lanes more (22 m are kept).
- **The crest line** turns by 7 degrees or less over the first 4 m and by up to 24 further back (once 33), so the runs' flat sections can be used as they are.
- **The ends of the piece.** Whether and how much a lane may throw is noted as the white passes: whole down to x 30, fading to nothing at x 22. A lip in the air is never taken away; the next ones are smaller.

## 4. How it is drawn

**Way A, recommended: a sheet of its own on the approved wall.** The wall and the sheet close the hollow between them.
- *Why it works.* At half the fall the back wall of run B lies within 0.11 m of the approved wall from 0.3 to 0.6 of the height. So the wall needs no change, and the lip's root lies hidden in it.
- *Why it is safer.* The board, the foam's pieces and the pixels' ownership all find their place on the strip because its water lies in order from back to front. That stays true.
- *Cost.* 30 stations of 27 places, about 1,600 triangles and 26 KB a picture. Worked out in 0.03 ms (computed, in Node on this machine).

**Way B: one outline, the strip pulled past upright.** The strip's map can hang over, and that gives a thickness without a seam. But its order from back to front breaks, so the board's search, the foam's heights and the ownership test must all be written again, and the approved wall is touched. Take it only if the join of A can't be hidden.

The owner's earlier ruling was one surface swept along the crest from our own profiles. A keeps the profiles and the sweep but has two meshes. If the join shows in step 1's film, that ruling decides for B.

**Material.** The strip's own water, so that colour and light agree at the crest. From the older Rich lip comes the light through thin water by thickness (`richLip.ts`). The sheet is opaque in depth. Sky shows through it only where sky lies behind.

**From the Wave Pool's tube**

| serves | does not |
|---|---|
| the way a falling sheet strikes a body and gets the push back (`PoolCurtain.forEachContactNear`) | its shape: thrown drops with one thickness, not our runs |
| "is there water overhead?" (`covers`), for sound and camera | `tubeTable.ts`, `tubeCarve.ts`: a hole in a field with one height a place |
| light by thickness (`richLip.ts`) | `LipSheetMesh.ts`: built for parcels |

**Foam.** The foam engine already gives each metre of the wall a clock, a fall and a landing place (`steepBreak.ts`, `STEEP_LIP`: 0.36 √H and 0.35 H). With the tube on, both come from the table (about 0.64 √H and 0.85 H for a tube). The pieces are born at the landing line. The flat white and the bubbles wait for the same line; the slot's one spare number can carry its distance. The lip itself is clean until it lands. Its torn edge comes later.

## 5. What board and surfer feel

- **The board reads the wall only**, the lower of the heights, by the same search as today. Under the lip that is the back wall and the floor of the hollow. It never reads the lip's top, so nobody is lifted onto the roof.
- **The water going up the wall** follows today's law for the wall, carried on under the lip.
- **The lip is moving water.** It strikes a board or a body as the pool's curtain does: mass from its thickness, speed from the table. The tip moves over the ground at 8 m/s forward and falls at 1.3 m/s half way and 3.9 at the landing (computed, run B); free fall would give 4.7. The lip weighs about 470 kg for each metre of wave. The push goes back into the water.
- **Nothing is placed, held or steered.**
- **Does our surfer fit?** In the drawn hollow the folded body fits **upright** for 0.65 s at 2.11 m, 0.71 s at 2.20 m and 0.29 s at 2.02 m (computed; place and turn chosen freely, no board forces). In run B's own hollow it was 0.06 s. The difference is the steeper foot of the approved wall. It is room, not a ride: the white runs at 7 to 8 m/s there.

## 6. Closed ways that must not come back

- A hole carved into the height field: the surfer fell into it.
- Each metre throwing by its own clock, or a clock by distance: teeth and lurches. Here all lanes share one clock, the white's passing.
- A tube hung from the solver's crest or lying behind its face.
- A lip at full size within 0.3 m of its start.
- A speckled mask to hide a seam; two waters that take turns by a flag.
- The open sea's colour on the lip (navy lines), sky light through all of it (a white roll), white by thickness.
- Speeds from the difference between two pictures' outlines: jumps of 20 m/s. Take them from the smoothed table.
- A roof that stops at the landing with nothing after it.
- A body of foam, a hidden push, a surfer put in place.
- The older tubes stay off and are not repaired.

## 7. The steps

First the steep wall and the new foam have to be on one branch: today the wall is on one and the new foam's row on another. The wall's builder should be done before anyone starts here.

| step | what | files | picture | pass line |
|---|---|---|---|---|
| **1. The lip** | `?canyonTube=near`, off; needs the straight reef and the steep wall. The notes at the white's passing, the held wall, the sheet, foam that waits for the landing. No board. | new `src/wave/tube/lipTable.ts`, `tubeLip.ts` (one plain function from lanes to sheet), `src/scene/TubeLipMesh.ts`; `SteepFaceTracker.ts`, `steepGlsl.ts`, `steepLace.ts`, `steepBreak.ts`, `foamSteep.ts`, `PhysicalMode.ts`, `steepFilm.ts` | Big 1, wave 20, from the shoulder and the riding camera | see below |
| **2. Landing and closing** | splash and white from the landing line, the closing, every wave of the near end, where the piece starts and ends | `steepBreak.ts`, `foamSteep.ts`, `tubeLip.ts` | three big seas, 70 to 120 s, and one medium | no frame in which more than 0.3 m of lip appears or goes at once; walls under 0.8 of the depth throw nothing |
| **3. Board and body** | the lip strikes; overhead water is known | `tubeLip.ts` (the pool's contact), `PhysicalMode.ts`, `RideSession.ts` (`strike`) | a board and a body under a landing lip | the push on a still body within 10 % of mass times speed; rides that never come under a lip the same to the last digit; the stability report |
| **4. Light and edge** | sky through the thin edge, the torn edge, spray | `TubeLipMesh.ts`, foam engine | sun behind and sun in front | the owner's word |

**Pass line of step 1**, all of it:
- On Big 1, wave 20, with the white between x 40 and 30, the lip is 6 to 8 m long, and the hollow at its landing is 1.5 to 1.8 m by 0.55 to 0.75 m.
- Every drawn place lies within 2 cm of the table, and both edges of the sheet within 2 cm of the wall. No hole along the join in any frame, from all three cameras.
- Places 0.25 m apart bend by 10 cm at most. The lip starts from under 2 cm of thickness.
- The picture ahead of the white's end is the same as without the switch, pixel for pixel, apart from what the lip covers or mirrors.
- With the switch off, picture and sea are the same byte for byte.
- **Price:** at most 0.3 ms a picture over the strip without the lip, with `steepFilm=price`, at 70.5, 71.5, 72.5 and 73.5 s, 2560 x 1440. The strip costs 0.79 to 0.94 ms today, and 1.61 with two walls close. I expect 0.1 to 0.2 (guessed: the lip covers far less of the picture than the wall).

## 8. The film for the owner

- **Wave:** Big 1, wave 20, 70.0 to 74.5 s of the game's sea. In reserve Big 2, wave 14, 79.5 to 82.5 s, the highest but shorter.
- **Cameras:** `shoulder` with a longer lens (24 degrees), the game's own riding camera held 4.5 m ahead of the white, and `swimmer`. For size, the surfer stands at the wall's foot (`filmSurfer=4.5`) and does not ride.
- **Order:** each once at full speed and once at a quarter; then the same seconds from the shoulder, today beside the tube.
- **To say with it:** nobody rides it yet, only the largest waves throw one, and the water behind the landing is unfinished.
- **Question:** is this the tube you want on your reef?

## What can't be reached

- More than 2 to 4 s of tube a wave on this piece, and more than 2 or 3 such waves in two minutes of big sea.
- A tube from waves under about 2 m on today's reef, so next to none in a medium sea (not counted).
- How fast the tube really shuts, and what happens along the wave inside it: the runs are flat slices.
- A slower white. At 7 to 8 m/s our surfer is left behind; the bend in the reef's edge is for that.
- Play online, until the lanes travel with the shared sea.

## Sources

The runs, floors and rules: `RUNS.md`, `DECIDES.txt`, `results.json`. The seas on the changed floors: `docs/research/canyon-reef-edge-2026-12-25/` on `claude/canyon-reef-edge`. The wall: `docs/research/canyon-reef-2026-12-23/STEEP.md` and `docs/research/canyon-steep-2026-12-23/`, read at d4e7847cb. The older tubes: `docs/research/water-physics/`. In `fit/`: `lipbook.py` and `liptable.py` (the table), `onwall.py` (the lip on the approved wall), `lipsheet.ts` (the trial on a recording), `fitdrawn.py` (the body), `counts.py` (the waves), `views.py` (the pictures).
