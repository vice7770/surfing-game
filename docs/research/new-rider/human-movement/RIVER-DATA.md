# What sensors on seven real surfers say about the order of the body's parts

Measured 23 December 2026. Numbers for a builder: [river-data.json](river-data.json).

**Data:** Alexander Weiss, *River wave surfing data for biomechanical simulation*, Zenodo, 10 December 2024, version 1.0, [doi 10.5281/zenodo.14359617](https://doi.org/10.5281/zenodo.14359617), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Only derived numbers are here; the raw data is not in this repository. Paper: Weiss et al. 2025, *Multibody System Dynamics*, [doi 10.1007/s11044-025-10071-3](https://doi.org/10.1007/s11044-025-10071-3).

## Answer first

1. **The chest starts the turn, 0.37 s before the board** (turn toward the toes; all seven people, 0.17 to 0.46 s). The hips start 0.14 s before, the thighs 0.1 s, the shins 0 to 0.03 s, the board last.
2. **The turn toward the heels has another pattern.** The chest swings in early, waits while the board goes round under it, then makes its main swing 0.26 s *behind* the board. The hips are 0.07 s behind.
3. **Just before each turn the board swings the wrong way** while the chest already swings in (all seven, both turns, fastest 0.3 s before). That winds the body up like a spring.
4. **The legs rise, then drop.** They push 0.3 to 0.4 s before the board starts, the rear knee is straightest 0.2 s before, the body is lightest 0.2 s after, and the knee is deepest 0.25 to 0.4 s after.
5. **The chest twists a lot against the board:** 52° from one end to the other (35 to 62°). Only 22° of that is chest against hips. The rest is hips and legs.

## The order, in seconds from the start of the board's turn

Minus is before. Middle of the people, lowest and highest in brackets. "Start" is 20 % of that part's fastest turning.

| Part (people) | Toes: start | Toes: shift against the board | Heels: start | Heels: shift against the board |
| --- | --- | --- | --- | --- |
| Chest (7) | -0.37 (-0.46 to -0.17) | -0.33 (-0.35 to -0.08) | first swing -0.39 (-0.50 to +0.08) | +0.26 (+0.17 to +0.44), 6 people |
| Hips (7) | -0.14 (-0.26 to -0.06) | -0.07 (-0.15 to -0.01) | 0.00 (-0.14 to +0.10) | +0.07 (+0.03 to +0.14) |
| Front thigh (6) | -0.11 (-0.16 to -0.04) | -0.07 (-0.10 to -0.01) | -0.03 (-0.12 to +0.02) | 0.00 (-0.05 to +0.06) |
| Rear thigh (6) | -0.10 (-0.17 to +0.02) | -0.07 (-0.11 to -0.04) | -0.03 (-0.13 to +0.05) | -0.02 (-0.04 to +0.05) |
| Front shin (6) | -0.01 (-0.08 to +0.01) | -0.01 (-0.05 to +0.04) | -0.02 (-0.08 to +0.02) | 0.00 (-0.03 to +0.02) |
| Rear shin (6) | -0.03 (-0.10 to 0.00) | -0.03 (-0.08 to -0.01) | -0.03 (-0.07 to +0.05) | -0.02 (-0.05 to +0.01) |
| Board = both feet (7) | 0 | 0 | 0 | 0 |

**Between neighbours, toes, by best shift:** chest to hips 0.21 s (0.07 to 0.28); hips to thighs 0 to 0.02 s, too small to tell apart; hips to board 0.06 s (0.01 to 0.16).

**Where the ways of reading disagree.** Start and best shift agree on the order. The moment of fastest turning doesn't: the top is flat for 0.4 to 0.7 s, so that moment wanders by 0.1 to 0.16 s from noise alone. Toes: chest +0.21, hips +0.34, board +0.49. Heels: board +0.41, hips +0.54, chest +0.78. Don't build on those.

**Ends** (below 20 %). Toes: chest 1.29, hips 1.39, board 1.40, about together. Heels: board 1.18, chest and hips 1.70, half a second later.

## Legs, weight and lean

| What | Toes | Heels |
| --- | --- | --- |
| Push, at the hips | 1.20 times body weight at -0.31 | 1.19 at -0.37 |
| Lightest | 0.87 at +0.18 | 0.81 at +0.16 |
| Pressed into the turn | 1.23 at +0.85 | 1.23 at +0.71 |
| Rear knee: straightest, deepest | -0.19, +0.39 | -0.21, +0.25 |
| Rear knee bends by, then gives back | 21° (5 to 36), 14° | 17° (10 to 28), 16° |
| Front knee bends by, then gives back | 28° (14 to 45), 23°; deepest at +0.22 | 3° (0 to 10): stays nearly as it is |
| Front shin leans in most, rear shin | +0.48, +0.89 | +0.34, +1.05 |
| Hips lean in most, chest | +0.75, +0.97 | +0.82, +1.74 |

The front shin goes over 0.4 to 0.7 s before the rear one, in both turns. In the toe turn the chest leans 49° sideways into the turn, the hips 40°.

**How far, whole cycle, front against rear leg.** Knee from the sensors: front 40° (15 to 48), rear 22° (15 to 44). From video, weaker: knee 42 and 46°, hip 38 and 57°, upper arm from the body 23 and 38°, elbow 19 and 30°. So the rear arm and the rear hip travel more. The two cameras often disagree about the knees by a factor of two.

## The shape in time

- **Quick in, long flat top, slow out.** The board needs 0.4 to 0.5 s to reach its fastest, stays above 80 % of it for 0.44 s (heels) to 0.59 s (toes), and fades over 0.8 to 0.9 s. Never one even speed.
- **The chest passes its place and comes back.** Toes: from 26° behind the board to 23° ahead, reached 0.19 s after the board starts, back to level at 0.97 s (clear in six of seven, not in person 5). Heels: 12° ahead at 0.0, 15° behind at 0.72, 26° ahead at 1.79 s.

## Alike and different

- **All seven:** chest and hips ahead of the board in the toe turn and hips behind it in the heel turn; the wrong-way swing; push, light, press.
- **Not all:** the early chest swing in the heel turn is a clear 0.27 to 0.50 s ahead in five; persons 5 and 6 show it only weakly. Person 5's chest leads by 0.08 s, not 0.33. Person 1's chest in the heel turn is both early and late, so its shift can't be read. The wrong-way swing runs from 0.4 to 1.8 rad/s.
- Persons 1 and 5 stand goofy. Their pattern follows toes and heels, not left and right, but two people are few.

## What is in the files

- **Ten sensors:** chest (upper back), hips, both thighs, shins, feet and forearms; turning speed and acceleration in three directions. **None on the head, the hands or the upper arms.**
- **Joint angles from video** at 60 pictures a second: hips, knees, shoulders, elbows, pelvis. One average and one scatter per person, no single rides.
- **Length:** one cycle is 4.4 to 5.1 s, two turns. The files don't state the sensor rate. 1600 a second fits: it gives the video's cycle length within 3 %, and the hips then turn by about as many degrees as in the video.
- **Averaged cycles:** 16, 13, 42, 54, 34, 19 and 55, from the paper; I assume persons 1 to 7 in that order.
- **Front turn = toward the toes.** The files don't say so. I read it from the paper's photos and from the lean and sideways push in the sensors. The stance is read the same way and gives five regular and two goofy, as the paper says.

## Method, and how far to trust it

1. Each part's average was turned upright, using two facts: a cycle ends as it began, and its average acceleration is gravity alone. Gravity then comes out at 8.7 to 9.9 m/s² for the chest and hips, so the rebuilding holds. "Turning" is turning seen from above. The feet stand for the board; by best shift, front and rear foot agree within 0.02 s.
2. **Clocks.** The small bumps of the water reach all sensors at once, so they show whether the clocks agree. Chest and hips agree within 0.01 s in all seven. Within one leg they agree within 0.03 s. Hips to leg is weaker, about 0.05 s. The left leg of person 4 is off by about 2 s and that of person 5 by about 0.2 s: both left out, as are person 4's forearms.
3. **What averaging hides.** From the scatter, single cycles wander by at most 0.08 to 0.26 s. Blurring the averages once more by 0.15 s moves the starts and shifts by 0.04 s or less, but makes the twist about 5° smaller, the knee bend 4 to 5° smaller and top speeds about 8 % lower. **So the delays hold, and real single turns are larger and sharper than these.** Noise for one person: 0.03 to 0.06 s on a start, 0.02 to 0.03 s on a shift.

| Safe to use | Use with care | Don't use |
| --- | --- | --- |
| Chest lead in the toe turn; chest late in the heel turn; hips ahead in one and behind in the other; wrong-way swing; push, light, press; size of the twist | Thighs and shins: their delays are as small as the clock error; early chest swing in the heel turn; lean; knee sizes | Moment of fastest turning; forearms; video knees |

**Forearms:** in the toe turn the front one is 0.36 s and the rear one 0.58 s ahead of the board (six people), so the arms go with the chest or before it. Their clocks can't be proven, and in the heel turn the people differ too much.

## Against what we had

- The clips say shoulders before hips before board. The sensors agree and add the seconds.
- [MOVES.md](MOVES.md) didn't know whether a part passes its end and settles back: the chest and the knees do.
- The plan had the chest trail the hips by 0.04 s, a golf figure. In a toe turn the chest *leads* the hips by 0.2 s.
- **For the game (my inference):** if the board answers the button sooner than 0.37 s, the full lead can't be shown. Start the chest on the button and let the twist run ahead, about 43° in 0.7 s, then give it back.

## What it can't say

- Head, eyes, hands, fingers, upper arms: no sensors.
- A top turn, a cutback at the lip, a Snap or a fall. Both turns here swing the nose through the downhill side, on an 8 m wide standing wave.
- Anything about one single turn, or about women: all seven are men.
- Persons 6 and 7 carry the inner names of persons 3 and 4 and heights already used. The author says seven people; I can't check it.
- A second version of the data (20 December 2024, doi 10.5281/zenodo.14535620) drops the second camera. It was not downloaded. The sensor files may differ; this wasn't checked.
