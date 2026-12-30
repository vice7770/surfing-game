# The surfer in the sharp turn at the top of the wave, drawn (`?topBody=on`)

30 December 2026, branch `claude/draw-top`. A switch, off by default. Only the drawn body changes: the ride, the balance and the falls are the same to the last digit, because nothing here is read by the physics.

## What it was

In the sharpest turns at the top the physics has both feet pressed on the deck, and the picture showed a foot in the air and the surfer on one folded leg. Three causes, found by taking parts of the drawing out one at a time (`tools/parts.ts`):

1. **The hips came late.** The motion filter (`CauseFilter`) keeps the board's wobble out of the body by letting the drawn hips follow softly, never more than 15 cm behind across the wave. There the hips go over the board at 2.3 m/s, and the drawn ones hung up to 27 cm behind the physics' (33 with everything together). The legs between them and the deck folded up: one knee down to 16 degrees.
2. **A turning board was taken for a jump.** The bones' smoothing (`BodyInertia`) looks at the body from the board. A board thrown round looked to it like a surfer flung off it, and it lifted the feet, 10 cm in the ride of the pictures and up to 90 in others.
3. **None of the clips' shapes came in.** While the Snap button is held, the body takes clip 49's flat Snap, whatever the board does. This turn is not flat: it goes up the wave and over, as in clip 53.

## What it does

All of it hangs on one thing: the turn began with the nose **14 to 20 degrees up**, from nothing to whole. Below 14 nothing changes.

- **The hips** are let go to the physics' own by as much as they really go fast (1.2 to 2.4 m/s against the board), in over 0.1 s, out over 0.4. The trunk keeps its softness. (`topBody.ts`, `causeFilter.ts`)
- **The feet** stay on a board that turns under them: while it does, nothing the body does is taken for a jump. (`posedBody.ts`, `bodyInertia.ts`)
- **Thrown off**, when the physics' hips are out of the legs' reach, the legs go out straight and the feet leave the deck. Before, the hips were pulled back to the deck and one leg folded under them. (`HumanoidRig.towardFeet`)
- **The shape** is clip 53's, with the Snap button held too: folded over the drop as the nose comes down, the head down with it. The shoulders are ahead of the hips by the physics' own turn, not by a drawn one. (`lipTurn.ts`)

## In numbers

Stored rides, replayed through the page's own drawing in node, 60 pictures a second. "Off the place" is how far a drawn foot is from where the physics has it, the most in the turn; the hips likewise. The turn-top7 rides are the sharp turns; the last three are ordinary Snaps and turns.

| ride | feet off, today | now | hips off, mean and most, today | now | most folded knee, today | now |
| --- | --- | --- | --- | --- | --- | --- |
| turn-top7-3 | 2.0 cm | 0.0 | 12, 27 cm | 5, 13 | 16° | 49° |
| turn-top7-4 | 0.0 | 1.9 | 12, 20 | 5, 13 | 32° | 49° |
| turn-top7-5 | 10.4 | 0.0 | 14, 33 | 5, 13 | 32° | 50° |
| snap-light-big | 0.0 | the same | 11, 15 | the same | 35° | the same |
| snap-light-medium | 0.0 | the same | 8, 15 | the same | 35° | the same |
| glide-now | 0.0 | the same | 12, 15 | the same | 34° | the same |

At 30 pictures a second the three turns read the same: feet 0.0, 0.0 and 1.9 cm, hips 15 cm at most (today 37 on turn-top7-5). The 1.9 cm on turn-top7-4 are for a moment as the hand lets go of everything at 11.6 s.

**Beside the traced clip 53**, turn-top7-5, degrees (`tools/clips.ts`, `tools/shoulders.ts`):

| | nose highest | level | 45 below (the clip's lowest, 33) |
| --- | --- | --- | --- |
| trunk from upright: clip, today, now | 22, 34, 24 | 33, 21, 27 | 39, 12, 38 |
| the look up (+) or down: clip, today, now | -1, -13, -5 | -22, 9, -18 | -27, 5, -26 |
| shoulders ahead of the hips into the turn: clip, today, now | 33, -7, 17 | 4, 14, 26 | -14, 15, -4 |
| the same, the physics | 53 | 30 | -5 |
| hips over the deck, m: clip, today, now | 0.61, 0.61, 0.59 | 0.54, 0.42, 0.44 | 0.49 to 0.57, 0.56, 0.71 |

The clip's hips are measured from the board's middle, a few cm under its deck. At 45 below our surfer is already being lifted off: no weight on the feet from 11.53 s.

## What changes in ordinary rides

Every picture of six ordinary rides, on against off, at 60 and at 30 a second (`tools/same.ts`): **no picture differs** in five of them (snap-light-big, snap-light-medium, m2-0-t12, m2-1-t17, m2-2-t7). In glide-now, whose nose goes 19 degrees up in the middle of a held Snap, the most is 0.4 cm at 60, and at 30 one hand by 6 cm for a moment (5 pictures over 1 cm). The unevenness of hips and head there is the same.

**No jump at 14 degrees.** Two rides cross it in the middle of a held Snap: glide-now (19 up, 0.4 cm) and snap-long (24.5 up, 3.0 cm). The joints turn as fast as today to a tenth. A Snap already coming round keeps its shape. In the turns that do begin over 14 the shape opens in about 0.15 s. And one whose nose stops at 17.6, in the middle of the gate (the hand of turn-top7-5 0.05 s sooner), takes the shape by 0.64: feet 0.0 cm off (today 2.0), the most folded knee 35 degrees (26), the fastest joint 12 rad/s (20) (`tools/gate.ts`, `tools/each.ts`).

An earlier form let the hips go in every fast Snap. It brought them 2 cm nearer to the physics' on the mean, moved the head up to 15 cm and made the hips half as uneven again, so it was taken out. How fast the deck turns does not tell this turn from another: over 150 stored rides it passes 300 degrees a second for a step in 15, glide-now with 331 among them. The nose does.

## Is it a person's?

| | here | real |
| --- | --- | --- |
| back (shoulders on the hips), fastest | 7 rad/s | 2 to 7 in the traced turns of clips 39, 52, 53, 54 |
| neck | 12 | 2 to 10 in the same |
| shoulder joint | 13 (14 on turn-top7-4) | 4 to 9 in the same; one hand's test ride reaches 16 for 0.1 s, today's drawing 13 |
| knee, with weight on the feet | 7 (today 10) | 5 to 8 in the same, one 17 (clip 49) |
| shoulders against hips, most | 37 degrees | 25 to 33 in clips 39 and 53; 44 to 59 in golfers' swings (Myers 2008) |
| most folded knee | 49 degrees between the bones | 58 in clip 53 |

For scale: in jumps knee and ankle reach 13 to 15 rad/s ([a student's measurement](https://websites.umich.edu/~mvs330/f97/vertjump/results2.html)), in a goalkeeper's dive the ankle 14.7 ([PMC7739716](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7739716/)). These and the golf figure come from a search's summary; the papers were not read whole. So the back is inside a surfer's own, the arms and the neck about 1.3 to 1.5 times over it for one or two pictures, and inside what people do elsewhere.

One thing is not: as the surfer is thrown and the legs go straight, with no weight on the feet, the right thigh turns at 44 rad/s in one picture (11.73 s, turn-top7-5; today the ankle there, 31), and a knee at 23 with the fourth hand (today 11).

## The price

`PosedBody.update`, the fastest of 10 rounds a picture, on and off by turns (`tools/cost.ts`): in the turn 110 millionths of a second instead of 106; over all of the ride no difference to be seen (100 and 102).

## What is a choice

- 14 to 20 degrees of nose: measured only as far as ordinary Snaps go 8 to 14 and these turns 22 to 25 (one 34).
- The shoulders by the physics' own turn, though clip 53's are smaller at the top (33 against 53). The drawing may not tell another turn than the one ridden.
- How quickly the shape opens (`LIP.opens`, 20): quicker is nearer to the physics' shoulders at the highest nose and faster than a surfer's back. Slower the other way (`tools/opens.ts`).
- In over 0.1 s and out over 0.4: estimated.

## What is open

- **Before the highest nose** (0.4 to 0.1 s) the clips have the shoulders 14 to 33 degrees ahead, and the physics winds them from 36 behind to 29 ahead; the drawing stands still at -7 to -10. It can't know yet that this turn is coming.
- **The head** stays within 13 degrees of the nose; in the clips it falls 30 to 42 behind from level on.
- **A Snap that crosses 14 on its way** (snap-long) keeps clip 49's flat shape though its nose goes 24 up.
- **The fall** begins as before, but from another pose, so its first second is drawn differently: by up to 95 cm on turn-top7-5, where today's drawing trails the physics by 130 cm and this one by 73. At 30 pictures a second both have a jump as the board is lost.
- **Other players' surfers**: neither the shoulders' turn nor the hand is in what is sent, so they get the feet and the hips of this, not the shape.
- The three sharp turns measured here are on one wave from one start, with three hands, and a fourth hand with half the stick (nose 34 up; the same shape, feet and speeds). No other wave yet.

## Which lines of "How the Surfer Moves" it touches

With the switch off nothing in the text is untrue. Six line numbers move: `HumanoidRig.ts` 1244 to 1245, 3237 to 3241, 3347 to 3352, 3722 to 3727, 3951 to 3960 and 4026 to 4035; `lipTurn.ts` 259 to 282. If it goes into the game, three places need a new sentence: the paragraph "The drawn shoulders" (the drawn turn is 37 degrees of the physics' 53 here, without `lipShoulders`), "The turn at the top and the low turn before it" (with the Snap button held the clip's shape now comes in when the nose is over 14 up), and the list of switches.

## How to repeat

Each tool says in its first lines what it takes. Record a ride (`tools/record.ts`: RIDE, SEAS, OUT), build a tool with `rolldown <tool> -o <file>.mjs --format esm --platform node`, run it from the repository's root on the states file. `tools/table.ts` prints a ride picture by picture, `tools/fall.ts` the first second of the fall, `tools/inner.ts` the filter's inside, `tools/ease.ts` how even the hips go.
