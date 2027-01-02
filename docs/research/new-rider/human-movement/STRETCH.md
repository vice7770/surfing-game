# The long turn back: the body stretched

*Claude (Opus 5.6), builder, 2 January 2027.* The switch is `turnStretch=long`, only with `bodyMoves=clips`. In the owner's game and in `main` since 2 January 2027, at their word (“good lets merge all to main”), after the film beside the older drawing; `?without=stretch` plays the older one. It changes the drawn body alone. The ride stays the same number for number.

The owner, 1 January 2027: in the turn back the movement is off. The explosive reaction needs long arms that go along with the motion, and our surfer doesn't stretch and looks scared.

## What was wrong

- **Another movement took the turn.** The wave lifts the board in a turn back too. By that lift alone `LipTurn`, the drawing of the turn at the top, took the turn for its own, with the nose only 8° up and later 17° down. It drew its flat shape over the turn.
- **The arms had no shape for this turn.** Both hands stayed bent in front of the chest, and the head sat between the shoulders.

## Where the shapes come from

Three turns of the owner's clips were traced picture by picture, and the game's own skeleton was fitted to the traced points. Clip 63 was read by eye and shows the same order.

| Turn | Pictures | What it gave |
| --- | --- | --- |
| Clip 61, the second turn back (19.35–20.65 s) | 14 | toward the heels |
| Clip 61, the first turn back (17.15–18.25 s) | 12 | toward the heels |
| Clip 62 (3.20–4.67 s) | 18 | toward the toes |

Headings are counted in the turn's own way: −90 is along the wave, 0 the beach, +90 back along it. Arm angles are swings from hanging: 90 is level, 180 straight up. Knees are straight at 180.

**Toward the heels** (clip 61, the second turn):

| Clip | Heading | Board over | Rear arm | Front arm | Knees, front and rear |
| --- | --- | --- | --- | --- | --- |
| 19.65 s | −129 | 37 | 110 ahead and 80 to the toe side: over the head | down, 21 ahead, 29 inward | 120, 85 |
| 19.85 s | −80 | 48 | 84, 69 | down to the water, straight | 170, 121 |
| 20.05 s | −49 | 46 | 80, 41 | down and inward 41 | 169, 116 |
| 20.25 s | −11 | 42 | 66, 12: across the front, its hand low | level and inward 93, straight | 142, 115 |
| 20.45 s | 42 | 8 | 22, 40: low, the elbow out | on its way home | 90, 129 |

**Toward the toes** (clip 62):

| Clip | Heading | Board over | Front arm | Rear arm | Knees, front and rear |
| --- | --- | --- | --- | --- | --- |
| 3.61 s | 79 before the beach | 22 | 72 ahead: level | down to the water, straight | 121, 63 |
| 3.78 s | 25 before | 65 | 18 ahead, 86 to the heel side | down, straight | 129, 128 |
| 3.94 s | 3 past | 66 | 114 to the heel side: up and out | down, straight | 127, 173 |
| 4.10 s | 35 past | 49 | 50, 121 | 24 ahead | 142, 166 |
| 4.26 s | 71 past | 25 | 86 ahead: home | 20 ahead | 150, 117 |

From the crouch to the longest stretch takes 0.3 to 0.6 s in these three turns.

Two things toward the heels were changed by eye.

**The first moment of both arms.** With the fitted numbers alone the front hand hung down in front of the knee for about half a second. In space it was 40 cm away from the leg, but to the eye it lay on the knee. The rear forearm went round at the head's height. In the clips the front arm is long and ahead first (clip 65, 14.4 to 14.8 s), comes down past the leg in about 0.1 s and then reaches down and out to the water on the inside (clip 61, 19.85 s; clip 65, 15.0 to 15.3 s). The rear hand is above the head (clip 61, 19.65 s). So both arms now have a moment of their own before the reach. As the nose goes from 76 to 62° before the beach, the front arm sweeps to the inside, 35 to 43° out from straight down. Seen from the beach its hand lies over the leg for 0.03 to 0.22 s, on all five people, in Mid, Crouch and Low. In space it stays 18 cm or more from the thigh's middle line, and the rear forearm 17 cm or more from the middle of the head.

**The rear hand on the way home.** On the way home toward the heels the fit had the rear hand in front of the belly. In the clip's pictures it hangs clear of the trunk, with the elbow away from the body. How far something is toward the camera is what a trace tells least, so the pictures decided. In the game the hand is now 61° out over the toe side. In Mid and Crouch it stays more than a hand's width off the shorts on all five people. In Low the least gap is about 7 cm, on the smallest.

Clip 65's turn back (14.4–16.3 s, a fourth turn, traced but not fitted) was used as a check, and for the front arm's first moment. It has the same order: the rear arm goes round over the head to the front, the front arm is long ahead and its hand then goes down to the water, then that arm goes out long and level. The legs are longest together 0.3 s after the crouch, and the front leg 0.6 s after it.

## How it goes in the game

`src/scene/rig/stretchTurn.ts`. It is a way through the moments and not one shape held.

1. **The stick begins the arms**, before the board goes over. The head goes with them, then the chest, and the trunk last.
2. **The board makes the size.** How far it is over and how fast it comes round decide how much of the shape the body gets. A gentle turn at half stick gets little or nothing. Past 32 to 44° over it is a long turn whatever the stick asked for.
3. **Where the nose points** leads from the first half to the second, and then home. So it fits a slow turn and a quick one. A turn never goes back to an earlier moment.
4. **It goes home as the board comes flat**, also with the stick let go. A board more than 32 to 44° over keeps the body in the turn though it comes round no further.
5. **The legs push out** by up to 7 % of their length where the stance is tall. A stance held low stays low.
6. **The elbows** come to 11 to 16° from straight on the long arm. The rig held every arm at 97 % of its length, which alone is a bend of about 30°.

**A short correction changes too, a little.** A turn back that begins with the nose more than 35° from the beach gets a share of the shape from about 6° of lean, all of it from 24° with the stick out the whole way. So a turn of 0.3 s at 63 % of the stick, with the board 24° over, moves the hands by up to 23 cm. Seen in motion, the arms stay as low as before; they aren't thrown up. At half the stick nothing changes.

**Turns at the top keep their own drawing.** With the nose 10 to 13° up as the turn begins, or 17 to 23° up at any time in it, `LipTurn` has the turn. A turn at the top that is under way isn't taken over at its end.

## What was compared

- Off is today to the last digit (0.000000 mm) on all 56 rides looked at.
- On, 18 of the 56 change nowhere, the Snaps and the gentle turn at half stick among them. The rides with a turn at the top change only in their short turn back before it (the one above).
- No upper arm or forearm turns more than 37° from one picture to the next in the turn back at 60, 30 and 20 pictures a second. The most, 36.6° at 20, comes in the last 0.1 s before a fall and is the same with the switch off.
- Held with the key, with a pad's trembling stick, let go early and late, with Crouch or Low kept, Regular and Goofy, and a turn back that ends in a fall. Two turns back in a row only in the unit test: in the ride meant for it the surfer falls before the second one.

## Known limits

- The clips' boards are 46 to 70° over. The film ride's board is 41° over at most, and it comes round more slowly. So the moments last longer than in the clips.
- Our boards go under a surfer whose hands are higher over the water than in the clips. The inside hand reaches down and out toward the water and doesn't always touch it.
- In the film ride one upper arm turns 60° from one picture to the next, 0.1 s before the turn back. It does so today too, with the switch off.
