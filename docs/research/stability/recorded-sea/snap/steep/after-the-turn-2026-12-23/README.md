# After the turn: why slow boards tip over, what stops it, and what a player can do with the stick

*Claude (Opus 5.6), the orchestration, night of 2026-12-22 to 23. The owner: "can you continue with movement work after the snap recording". It follows [why the first turn falls](../first-turn-2026-12-23/README.md) and [landing low](../low-landing-2026-12-23/README.md).
Nothing here is in the game. The tests are bench rides: a script presses the buttons on fresh waves of the owner's Canyon, and every arm gets the same surfers on the same waves.*

## The short answer

- **Most rides end on a slow board, and not because it has stopped.** After a turn the board glides on the flat in front of the wave and slows. When the surfer starts to tip over it is still going about 3.9 m/s through the water, 5.2 over the ground (middle of 106 falls on the bench's first seas; 3.7 to 4.2 on the later ones). December met the same falls with the older balance and left them at "the board crawls" (section 1).
- **The cause is the balance.** On a slow board a small lean doesn't come back. The feet answer 3 to 12° of lean with 1 to 2 cm of the 13 they have, the lean grows by 5° every 0.3 s, and when the feet reach their edge it is past 30°.
- **The cure on the bench:** with the stick centred and the board slow, the surfer stands square to the water and answers a small lean at once. They then stay up until the board has all but stopped (about 1.5 to 2 m/s through the water), or until the wave comes up from behind and gives them another ride. The same surfers and turns:

  | one turn to 45°, surfers that push the water as in the game | rides | up after 4 / 5 / 6 / 8 / 10 s | mean, up to 12 s | longer / shorter |
  | --- | --- | --- | --- | --- |
  | Big, Compress (30 waves, nine seas): today | 120 | 94 / 71 / 57 / 50 / 38 | 6.95 s | |
  | with the cure | | 97 / 85 / 74 / 64 / 58 | **8.01** | 60 / 4 |
  | Big, Crouch (14 waves, four seas): today | 57 | 36 / 23 / 20 / 14 / 12 | 5.58 | |
  | with the cure | | 39 / 30 / 26 / 18 / 13 | **6.13** | 21 / 2 |
  | Medium, Compress (12 waves, three seas): today | 57 | 36 / 24 / 17 / 12 / 6 | 5.47 | |
  | with the cure | | 46 / 40 / 32 / 25 / 15 | **7.06** | 34 / 4 |
  | Medium, standing tall (6 waves, two seas): today | 30 | 12 / 5 / 1 / 1 / 0 | 4.03 | |
  | with the cure | | 24 / 12 / 6 / 5 / 4 | **5.38** | 23 / 1 |

- **It needs no fine tuning,** it works with senses that arrive a tenth of a second late, the surfer rocks no more than today, and it doesn't steer: while the board is slow it comes down toward the beach by itself, as it does today for those who last.
- **No simple rhythm of the stick beats one turn let go at 45°.** Searching with hindsight, 12 of 23 waves can be ridden the full twelve seconds, all in the same pattern. A thumb with the same timing and no eyes doesn't find it.
- **Coming up quicker after every let-go of the stick** (today it needs R2 or L2 to be let go too) only makes the turn stop sooner. For the same final angle rides last the same.
- **The steep part can be reached** by riding straight until the white water is near and then turning away from it: 19 of 75 surfers get there, against 6 of 180 the other way. They arrive at 2.8 m/s and none is up two seconds later, whatever button is pressed.
- **Next:** order 12 builds the cure as a switch, `?slowBoard=square` (`claude/slow-square`).

## 1. How a ride ends

One turn to 45° and the stick let go, today's game, caught waves, twelve seas, 292 turns in Compress and Crouch (`tools/why.py edge`): 156 falls in the first 5.1 s. 55 in the first turn, 52 in the white water, 43 on a slow board, 6 other. After that it is nearly always the slow board.

**The wave hasn't faded** (`out/fade.txt`, nine seas, 44 slow falls): the steepest slope on the surfer's line is 21° at the fall and 20° a second before, the crest 2.4 m over the trough. The board has run ahead of the steep part onto the flat, where it loses 1.2 to 1.5 m/s each second, until the wave comes up from behind again. A surfer who stays up until then gets another ride.

**What the balance does meanwhile** (`out/feet-final.txt`: 4.5 to 6.5 m/s over the ground, stick centred, 72 turns on the 8 waves of six seas where boards run out). The lean, where the feet press toward it, and how much the lean has changed 0.3 s later:

| lean | today | | with the cure | |
| --- | --- | --- | --- | --- |
| 0 to 3° | 8 mm | +1.2° | 0 mm | +0.2° |
| 3 to 6° | 14 mm | +4.7° | −1 mm | +0.9° |
| 6 to 9° | 18 mm | +6.2° | 1 mm | +0.7° |
| 9 to 12° | 25 mm | +5.9° | 1 mm | +0.6° |
| 12 to 15° | 50 mm | +14.1° | 66 mm (9 moments) | +9.8° |

The feet don't press harder with the cure. They press sooner, so the lean stays small: under 6° in 778 of 950 moments, against 321 of 585 today. Over all caught waves of the six seas, with standing tall among them, today's lean grows more slowly on the way (2 to 4° in 0.3 s) and runs away from 12° in the same manner.

**What December knew** (consult log of 2 December; the older balance, with the braced legs that are still in the game). After a long turn the board ends on the flat foot of the wave and slows there (3.8h). The lean still carried as it slows predicts the fall: 2 of 10 rides under 5°, every ride at 20° or more (3.8h). Held to 8 s, every Compress ride of the owner's way on Medium
rolled over at 1 to 3 m/s through the water (3.8f). Six other ways out of the turn saved none, and the few rides that a search saved dropped the lean fast, even past upright (3.8i). It stopped at the board that crawls, and the owner ruled that a fall below 2 to 3 m/s is physics. It left open "whether any lean asked can bring the body up before a slowing board gives way". New here: most of
these falls begin above that speed, at a lean that is still small and with the stick centred, and a lean asked for early enough does hold them.

**Who has the command.** Riding straight below 8 m/s the older balance has it, and from 4 to 12° of lean the new one takes over (`besideStraight`). The lean starts to run away under both.

**What is not the cause** (`out/stall-2.txt`):

- *The push of the tilted water missing from the aim.* The new balance lets it in only when a lean is asked. Let in all the time: nothing changes (0 rides of 72 longer or shorter).
- *The plan's quick gains,* kept on: 2 of 72 longer.

## 2. The cure

`squareTo` in `AttachedRider.ts`, bench only. The lean asked of the balance gets, on top of the stick's,

    slow · centred · ( the water's tilt across the board, 10° at most, less the surfer's own lean 0.2 s ahead ),   eased in 0.08 s

`slow` is 1 at 6 m/s through the water and under, 0 from 7.5 m/s; `centred` is 0 from 0.3 of the stick's way. The speed and the tilt come 0.1 s late. The surfer's own lean and its rate are what the balance believes them to be, and the 0.2 s ahead is that rate carried on.

**How it was found** (`out/stall-1.txt` to `stall-4.txt` and `out/calm.txt`; the eight waves of six seas where boards run out, Compress and Crouch, 72 turns, rides up to 12 s). "Rocks" is how often a second the lean turns back by 8° or more while the board is slow and the stick is centred.

| | up after 4 / 5 / 6 / 8 / 10 s | mean | longer / shorter | the nose at 3 s | rocks |
| --- | --- | --- | --- | --- | --- |
| today | 59 / 30 / 19 / 12 / 11 | 5.91 s | | | 0.11 |
| square to the water, no more | 58 / 41 / 30 / 24 / 19 | 6.91 | 27 / 5 | | 0.07 |
| less the own lean once, not square | 66 / 33 / 25 / 18 / 16 | 6.51 | 21 / 6 | | 0.20 |
| both, the own lean twice | 68 / 51 / 31 / 24 / 19 | 7.16 | 45 / 3 | −4.3° | 0.23 |
| the same, as the balance believes it | 67 / 50 / 32 / 25 / 20 | 7.14 | 44 / 3 | −4.4° | 0.28 |
| once, as the balance believes it | 65 / 47 / 32 / 24 / 20 | 7.18 | 40 / 5 | −4.2° | 0.14 |
| the same, 0.2 s ahead | 65 / 49 / 32 / 23 / 20 | 7.17 | 41 / 2 | −2.5° | 0.08 |
| **the same, 0.2 s ahead, eased in 0.08 s: the one kept** | 67 / 51 / 33 / 24 / 20 | 7.26 | 45 / 2 | −2.6° | 0.05 |
| twice, 0.2 s ahead, eased in 0.08 s | 67 / 52 / 31 / 25 / 20 | 7.29 | 48 / 2 | −2.7° | 0.09 |
| from 9.5 m/s down (twice) | 64 / 50 / 35 / 29 / 24 | 7.46 | 42 / 6 | −13.1° | 0.48 |

Every form lands between 6.9 and 7.6 s, so the length of the ride needs no fine tuning. What differs is how much the surfer rocks and how much turn it takes away, and that is what the choice was made on. With the surfer's own lean 0.1 s late in place of believed it is 7.00 to 7.14 s.

**When they fall now** (`out/tip-final.txt`): the board's speed through the water as the lean passes 12° for the last time, the middle of the slow falls:

| | today | with the cure |
| --- | --- | --- |
| Big, three stances, no push | 3.7 m/s (149 falls) | 1.9 (125) |
| Big, Compress, push | 3.7 (53) | 1.4 (43) |
| Big, Crouch, push | 3.8 (31) | 2.1 (33) |
| Medium, three stances, no push | 4.1 (104) | 2.0 (96) |
| Medium, Compress, push | 4.2 (34) | 1.1 (32) |

A board that has all but stopped still drops its surfer.

**What the board does meanwhile** (`out/where-final.txt`, 270 rides on Big). At 4 s it points 53° along the wave, at 6 s 36°, at 8 s 21°, at 7 to 7.5 m/s, with the crest 6 to 8 m behind. The surfers who last that long today are at 55, 36 and 21°. So the cure doesn't make another ride, it lets more surfers have the one there is.

### The final cure, with surfers that push the water

`out/push.txt`; `puR`, `puL` (Big, Compress and Crouch), `pmR`, `pmT` (Medium, Compress and standing tall): 264 rides on 42 caught waves of twelve seas. One turn to 45° beginning 0.2 s after the stand, to both sides, the stick let go, R2 or L2 held on. Of 100 surfers still up:

| seconds after the stand | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| today | 99 | 89 | 86 | 67 | 47 | 36 | 31 | 29 | 25 | 21 | 14 | 10 |
| with the cure | 98 | 89 | 86 | 78 | 63 | 52 | 46 | 42 | 39 | 34 | 25 | 19 |

138 rides last longer by more than 0.3 s, 11 shorter. The first three seconds are today's: the first turn is ridden above 7.5 m/s, where the cure does nothing.

- **The turn:** the nose is as far round after 2 s (39, 38, 51 and 47° against 39, 38, 51 and 46°) and 1 to 2° less far after 3 s (50, 49, 54, 63° against 52, 51, 56, 65°), because the turn runs on a little less after the stick is let go.
- **Rocking:** on a slow board with the stick centred the lean turns back by 8° or more 0.11 times a second in Compress on Big (today 0.06), 0.10 in Crouch (0.09) and 0.08 on Medium (0.17).
- **Waves that never took the board:** no help. 47 surfers stood up on one: 1.96 s in the mean, 2.25 with the cure.
- **The switch rides as the bench does:** `?slowBoard=square` at `bbcfb2931` against the bench, alone and with the wetter board, on a Big and a Medium sea: 60 of 60 rides are equal in every field of every row (`tools/same.py`).

### All three stances, both boards

Without the push, rides up to 12 s, every caught wave of six Big and three Medium seas, turns to both sides (`fin`, `fn` Big; `finm`, `fnm` Medium; `out/stances.txt`, `tools/final.py`). "Wetter" is `?railWet=on` of order 10. "Waves" counts those whose surfers last longer or shorter by more than 0.1 s in the mean.

| Big, 270 rides on 21 waves | up after 2.5 / 4 / 5 / 6 / 8 / 10 s | mean | longer / shorter | the nose at 2 s and 3 s |
| --- | --- | --- | --- | --- |
| Compress: today | 74 / 64 / 49 / 41 / 36 / 27 of 90 | 6.56 s | | |
| the wetter board | 85 / 76 / 60 / 52 / 37 / 28 | 7.33 | 24 / 21 | +3.7°, +0.6° |
| **the cure** | 74 / 69 / 61 / 52 / 44 / 38 | **7.57** | 40 / 2 | +0.1°, +0.2° |
| both | 84 / 79 / 72 / 63 / 54 / 41 | 8.50 | 47 / 9 | +3.8°, +1.0° |
| Crouch: today | 68 / 57 / 39 / 32 / 29 / 20 of 90 | 5.74 | | |
| the wetter board | 72 / 63 / 45 / 36 / 35 / 25 | 6.32 | 21 / 12 | +2.9°, +0.5° |
| **the cure** | 68 / 62 / 49 / 40 / 36 / 29 | **6.54** | 41 / 1 | 0.0°, −0.6° |
| both | 72 / 64 / 56 / 48 / 40 / 32 | 7.03 | 49 / 5 | +2.9°, −0.2° |
| Standing tall: today | 80 / 73 / 47 / 30 / 12 / 6 of 90 | 5.55 | | |
| the wetter board | 81 / 74 / 47 / 32 / 14 / 6 | 5.60 | 12 / 17 | +2.7°, +2.3° |
| **the cure** | 79 / 75 / 53 / 41 / 27 / 18 | **6.51** | 38 / 4 | −0.1°, +0.2° |
| both | 80 / 77 / 57 / 46 / 25 / 16 | 6.60 | 49 / 10 | +2.8°, +2.1° |

| Medium, 156 rides on 11 waves | up after 2.5 / 4 / 5 / 6 / 8 / 10 s | mean | longer / shorter | the nose at 2 s and 3 s |
| --- | --- | --- | --- | --- |
| today | 148 / 91 / 44 / 28 / 23 / 12 | 4.97 s | | |
| the wetter board | 144 / 91 / 45 / 31 / 17 / 9 | 4.83 | 28 / 30 | +2.4°, +1.7° |
| **the cure** | 148 / 122 / 90 / 69 / 48 / 34 | **6.46** | 100 / 11 | −0.1°, −2.5° |
| both | 146 / 123 / 94 / 70 / 44 / 30 | 6.31 | 108 / 17 | +2.2°, −1.8° |

- **The cure alone helps on 30 of the 32 waves and hurts on none:** 20 of 21 on Big (0.94 s a wave in the mean), 10 of 11 on Medium (1.59 s).
- **The wetter board alone** helps on 13 Big waves and hurts on 4, and on Medium it does nothing. On top of the cure it gives another 0.5 s on Big, on 13 waves against 7, which a coin could give as well.
- **Rocking** (`out/rock-final.txt`): on a slow board with the stick centred the lean turns back by 8° or more 0.07 times a second on Big (today 0.06) and 0.09 on Medium (0.16). It is over 10° for 9 % of that time in place of 21 %, and the surfers spend half as long again on such a board.

### What still ends a ride

The board. The middle of the last seconds before 42 slow falls with the cure and 51 without it (Big, Compress, `tools/aft.py`; "push" is what presses on the feet, in body weights):

| before the fall | today: speed | lean | feet | push | with the cure: speed | lean | feet | push | the board against the water |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2.0 s | 6.5 m/s | 0.3° | 0 mm | 1.02 | 5.7 m/s | −0.8° | 0 mm | 1.01 | +1 cm |
| 1.2 s | 5.3 | 2.0 | 6 | 1.00 | 4.2 | 0.1 | 5 | 0.89 | −4 |
| 0.8 s | 4.5 | 6.5 | 18 | 0.95 | 3.4 | 0.8 | −5 | 0.72 | −11 |
| 0.5 s | 3.6 | 22.9 | 50 | 0.70 | 3.2 | 6.7 | 37 | 0.59 | −10 |
| 0.3 s | 3.2 | 38.7 | 117 | 0.40 | 3.0 | 10.7 | 34 | 0.36 | −9 |

Today the surfer has gone over before the board gives way. With the cure they stand nearly upright on a board that sinks from under them at 3 m/s over the ground, with the wave 3 to 5 m behind. A real shortboard does that too, and the owner has ruled that such a fall is physics ("Physics decides", 2026-12-02).

**Who is saved** (`out/saved.txt`): those who have some slope under the board when it slows. Surfers on a board that has come down to 4.5 m/s through the water, leaning less than 12°, and how many are still up two seconds later:

| slope under the board | today, no push | with the cure, no push | today, push | with the cure, push |
| --- | --- | --- | --- | --- |
| under 4° | 0 of 53 | 2 of 57 | 0 of 20 | 0 of 20 |
| 4 to 6° | 0 of 18 | 3 of 26 | 0 of 9 | 6 of 12 |
| 6 to 9° | 4 of 28 | 15 of 36 | 3 of 18 | 10 of 20 |
| over 9° | 5 of 37 | 19 of 45 | 3 of 12 | 11 of 18 |

(Big, three stances without the push, Compress with it.) How far behind the crest is and where the nose points say much less. On flat water nothing helps: the board has to slow down where the wave can still take it.

### Weight forward on the slow board

`fore` in `snapBench.ts`: while the board is slow (all of it at 6.5 m/s through the water and under, none from 8.5) and the stick is centred, the feet's weight goes toward the nose. No push, the eight waves of six seas where boards run out, 72 rides, the cure in every arm (`out/fore.txt`):

| the weight goes | −12 cm | −6 cm | nowhere | +6 cm | +12 cm | +20 cm |
| --- | --- | --- | --- | --- | --- | --- |
| mean | 6.82 s | 6.95 | 7.26 | 7.40 | 7.54 | **7.59** |
| longer / shorter than with the cure alone | 1 / 30 | 2 / 23 | | 10 / 4 | 20 / 4 | **24 / 2** |

With surfers that push the water it is being ridden on other seas; the result is added here.

It fits what December measured in the lab: 10 to 15 cm forward saves 13 % of the drag at 5 m/s and costs 2 to 8 % at 8 to 10 m/s. **Without the cure it is worth nothing** (four seas, 56 rides: 5.59 → 5.69 s), and the right stick held forward, which moves the weight 6 cm, gives a player 0.1 s today and 0.15 s with the cure.

## 3. The best that the stick can do

`beam` in `snapBench.ts`: from the stand on, every 0.4 s, copies of the surfer go on with the stick over, centred or the other way (R2 held), and the best third by speed and place are kept. That is a search with hindsight, not a player. All 23 caught waves at the usual place, twelve seas (`out/beam.txt`, `out/turns.txt`):

- **12 of 23 are ridden the full 12 s,** at 8 to 9 m/s in the mean. The others end after 5.5 to 10.8 s. One turn let go at 45° lasts about 6.
- **They all go round in about 5.5 to 6 s:** the first turn begins 1.0 to 1.4 s after the stand; the stick is let go with the nose 44 to 58° round, and the nose runs on to about 90°; 0.3 to 0.6 s later, with the crest 8 to 11 m behind, the stick goes back toward the beach for about a second; then it is mostly free, the nose comes down to about 25° and the speed
  rises from 5.5 to 10 or 11 m/s on 16 to 25° of slope; the next turn begins 3 to 4 s after the push back, when the slope is under 15°.

**The same timing without the eyes** (`cycle` and `beat` in `snapDrive.ts`; `out/thumb-a.txt`, `out/thumb-b.txt`; four seas, 14 waves, 62 surfers, Compress, up to 12 s). Mean time up:

| one turn to 45°, let go | 6.25 s |
| --- | --- |
| the same, begun 1.0 s after the stand | 6.24 |
| back down when the crest is 7.5 / 9.5 / 11 m behind, up again when the speed is back | 5.76 / 6.13 to 6.39 / 6.23 |
| back down 0.4 to 0.6 s after each let-go, for 0.6 to 1.3 s | 5.46 to 5.83 |
| a big carve to 60 / 75 / 85° and back (40 surfers; let go at 45°: 5.89) | 5.38 / 3.7 to 4.5 / 3.77 |

So none of them is worth teaching. The margin in the good rides is a few tenths of a second and a few degrees, and it moves from wave to wave.

**The nose runs on.** Let go at 45, 55, 65 or 75° the nose goes on to 56, 74, 112 and past 120° (`out/upgo.txt`). December had measured that already (sections 24 and 31 of `measured/README.md` on `claude/measured-answer`). Past about 70° the board has turned into the wave and lost its speed: mean time up 6.25, 5.71, 4.56 and about 3.7 s.

**The quick way up on every let-go** (`upFree`; today `comeUp=quick` works only when R2 or L2 is let go with the stick; five seas, 62 turns an angle). It stops the turn 7 to 30° sooner. A surfer who lets go 10° later to end at the same angle lasts as long as today: 5.88 s for 54 to 61° against 6.25 for 51 to 56°, 5.58 for 71 to 82° against 5.71 for 68 to 74°. It forgives a turn held too long (65°: 4.56 → 5.58 s), and it takes the end off every other
turn. December left it out for that reason, and this doesn't change it.

## 4. Getting to the steep part

The steep part beside the white water is where the new Snap works ([the Snap ridden here](../try-2026-12-22/README.md)). In 420 climbs of 180 surfers 10 reached it. Two other ways (`out/steep.txt`, the link with the steep part):

- **Standing up closer to the beach:** no better, 6 of 196 climbs.
- **Riding straight until the white water is 20 or 45 m away along the wave and then turning away from it** (three seas, starts 6 to 30 m along the wave from the usual place, 75 surfers, two tries each): 19 surfers reach it, on 11 waves. They get there at 2.8 m/s (the fastest 7.0), 6 of 28 are up a second later and none after two. Letting the stick go sooner or later in the turn back
  makes no difference, nor does R1, nor the wetter board (2 of 29 up after two seconds).

A surfer has to go about 8 m/s at about 37° to the beach to stay with it (Codex's LINEUP.md and WHY.md). Those who wait for the white water have used up their speed by then.

## 5. The white water behind the surfer

On about a third of the caught waves the wave has broken on both sides behind the surfer within 3 s of the stand (32, 38, 49, 57, 60 and 65 of 146 turns after 1 to 6 s). Turning toward the nearer white water ends most rides: 62 % up after 2.5 s, against 78 % turning away and 84 % with none near. That is the straight wave parallel to the beach which the owner asked for, seen from the surfer; it is written
down here, not reopened.

## 6. What isn't settled

- Whole rides, other seas and every regression: the stability report, in order 12.
- Snap, the back-foot press, the front pump and the owner's pump on a slow board with the cure.
- The feel. A script pressed the buttons.

## The tools

The bench is `src/dev/snapBench.ts` with `snapDrive.ts`, on `snap-bench.html`; `tools/*.json` are its option files, `rows/` the rides (one line a ride, ten rows a second), `out/` what the readers print. `tools/same.py` compares two arms row for row: with none of the options set, the rides of the changed bench are those of the older one (67 pairs, 3,454 rows, and 20 pairs, 1,042 rows).
