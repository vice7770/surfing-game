# After the turn: why slow boards tip over, what stops it, and what a player can do with the stick

*Claude (Opus 5.6), the orchestration, night of 2026-12-22 to 23. The owner: "can you continue with movement work after the snap recording". It follows [why the first turn falls](../first-turn-2026-12-23/README.md) and [landing low](../low-landing-2026-12-23/README.md).
Nothing here is in the game. The tests are bench rides: a script presses the buttons on fresh waves of the owner's Canyon, and every arm gets the same surfers on the same waves.*

## The short answer

- **Most rides end on a slow board, and not because it has stopped.** After a turn the board glides on the flat in front of the wave and slows. When the surfer starts to tip over it is still going about 3.9 m/s through the water, 5.2 over the ground (middle of 106 falls on the bench's first seas; 3.7 to 4.2 on the later ones). December met the same falls with the older balance and left them at "the board crawls" (section 1).
- **The cause is a soft board and a late answer.** A slow board rolls three to four times as easily as a fast one, about 7° for each centimetre the feet press off the middle. So past about 7° of lean the feet can't bring the surfer back (section 1). Today a smaller lean isn't answered: 3 to 12° get 1 to 2 of the 13 cm the feet have, the lean grows by 5° every 0.3 s, and when the feet reach their edge it is past 30°.
- **The cure on the bench:** with the stick centred, the turn over and the board slow, the surfer stands square to the water and answers a small lean at once. They then stay up until the board has all but stopped, or until the wave comes up from behind and gives them another ride. The same surfers and turns:

  | one turn to 45°, surfers that push the water as in the game | rides | up after 4 / 5 / 6 / 8 / 10 s | mean, up to 12 s | longer / shorter |
  | --- | --- | --- | --- | --- |
  | Big, Compress (30 waves, nine seas): today | 118 | 92 / 69 / 55 / 48 / 36 | 6.88 s | |
  | with the cure | | 94 / 82 / 68 / 60 / 50 | **7.75** | 50 / 2 |
  | Big, Crouch (14 waves, four seas): today | 56 | 35 / 22 / 19 / 13 / 11 | 5.47 s | |
  | with the cure | | 38 / 29 / 24 / 15 / 13 | **6.00** | 15 / 1 |
  | Medium, Compress (12 waves, three seas): today | 57 | 36 / 22 / 17 / 12 / 6 | 5.47 s | |
  | with the cure | | 42 / 36 / 30 / 20 / 11 | **6.63** | 33 / 1 |
  | Medium, standing tall (6 waves, two seas): today | 30 | 12 / 5 / 1 / 1 / 0 | 4.03 s | |
  | with the cure | | 20 / 9 / 4 / 2 / 1 | **4.57** | 12 / 1 |

- **The first version took turn away on small waves, the one kept doesn't.** It acted from 7.5 m/s down, as soon as the stick was let go, and on Medium it stood the surfer up out of the lean that the turn runs on with: after 4 s the nose was 6° less far round in the rides that last. The one kept waits for the end of the turn and acts from 6 m/s down (section 2). *Until 06:10 UTC this page said
  that the turn is the same with the first version. That had been read at 2 and 3 s only.*
- **It works with senses that arrive a tenth of a second late,** and it doesn't steer: while the board is slow it comes down toward the beach by itself, as it does today for those who last.
- **No simple rhythm of the stick beats one turn let go at 45°.** Searching with hindsight, 12 of 23 waves can be ridden the full twelve seconds, all in the same pattern. A thumb with the same timing and no eyes doesn't find it.
- **Coming up quicker after every let-go of the stick** (today it needs R2 or L2 to be let go too) only makes the turn stop sooner. For the same final angle rides last the same.
- **The steep part can be reached** by riding straight until the white water is near and then turning away from it: 19 of 75 surfers get there, against 6 of 180 the other way. They arrive at 2.8 m/s and none is up two seconds later, whatever button is pressed.
- **Built** as the switch `?slowBoard=square`, off by default (order 12, `claude/slow-square` `eb309fe99`). Its stability report decides whether it goes to the owner.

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

**A slow board is soft in roll.** Found by order 12's builder in the rides of the stability report, and the same in the rides here (`out/soft.txt`, `tools/soft.py`; moments when the board's roll isn't speeding up, stick centred). How far off the middle the feet have to press for each degree of rail:

| the board's speed through the water | 2 to 4 m/s | 4 to 6 | 6 to 8 | 8 to 10 | 10 to 12 |
| --- | --- | --- | --- | --- | --- |
| Big, today's rides without the push | 0.12 cm | 0.20 | 0.27 | 0.34 | 0.44 |
| Medium | 0.09 | 0.17 | 0.17 | 0.25 | |
| order 12, Canyon seas of the stability report | 0.13 to 0.18 from 3 to 6 m/s | | 0.30 at 6 to 7 | 0.55 to 0.61 from 8 up | |

Without a turn a body 1 m up needs the feet about 5 cm out at 3° of lean and 11 cm at 6°. On a slow board that takes 30° of rail and more, so the surfer goes over although they press: with the ankle at −5.3° in place of −1.4° the feet are in the same place, 1.6 cm out (order 12). That is why the answer has to come while the lean is small.

**It is soft because it comes off the plane** (order 12, the stability report's rides; 4 to 26 rides a cell, sorted afterwards). With the nose less than 5° up a board at 5 to 7 m/s still needs 0.36 to 0.38 cm for a degree, about 60 % of a fast one's. With the nose 5 to 15° up, sitting on its tail, it is 0.15 to 0.18 at the same speed. That fits what weight toward the nose gave on top of the cure's first version (section 2).

**What December knew** (consult log of 2 December; the older balance, with the braced legs that are still in the game). After a long turn the board ends on the flat foot of the wave and slows there (3.8h). The lean still carried as it slows predicts the fall: 2 of 10 rides under 5°, every ride at 20° or more (3.8h). Held to 8 s, every Compress ride of the owner's way on Medium
rolled over at 1 to 3 m/s through the water (3.8f). Six other ways out of the turn saved none, and the few rides that a search saved dropped the lean fast, even past upright (3.8i). It stopped at the board that crawls, and the owner ruled that a fall below 2 to 3 m/s is physics. It left open "whether any lean asked can bring the body up before a slowing board gives way". New here: most of
these falls begin above that speed, at a lean that is still small and with the stick centred, and a lean asked for early enough does hold them.

**Who has the command.** Riding straight below 8 m/s the older balance has it, and from 4 to 12° of lean the new one takes over (`besideStraight`). The lean starts to run away under both.

**What is not the cause** (`out/stall-2.txt`):

- *The push of the tilted water missing from the aim.* The new balance lets it in only when a lean is asked. Let in all the time: nothing changes (0 rides of 72 longer or shorter).
- *The plan's quick gains,* kept on: 2 of 72 longer.

## 2. The cure

`squareTo` in `AttachedRider.ts`, bench only. The lean asked of the balance gets, on top of the stick's,

    ready · slow · centred · ( the water's tilt across the board, 10° at most, less the surfer's own lean 0.2 s ahead ),   eased in 0.08 s

`slow` is 1 at 5 m/s through the water and under, 0 from 6 m/s. `centred` is 0 from 0.3 of the stick's way. `ready` goes to 0 when the stick is out, and back to 1 once the surfer's lean has been under 12°. From the stand on it is 0 until the stick has been out once or the board has done 6 m/s. The speed and the tilt come 0.1 s late. The surfer's own lean and its rate are what the balance believes them to be, and the 0.2 s ahead is that rate carried on.

**How it was found,** with `slow` from 7.5 m/s down and without `ready`: the first version (`out/stall-1.txt` to `stall-4.txt` and `out/calm.txt`; the eight waves of six seas where boards run out, Compress and Crouch, 72 turns, rides up to 12 s). "Rocks" is how often a second the lean turns back by 8° or more while the board is slow and the stick is centred.

| | up after 4 / 5 / 6 / 8 / 10 s | mean | longer / shorter | the nose at 3 s | rocks |
| --- | --- | --- | --- | --- | --- |
| today | 59 / 30 / 19 / 12 / 11 | 5.91 s | | | 0.11 |
| square to the water, no more | 58 / 41 / 30 / 24 / 19 | 6.91 | 27 / 5 | | 0.07 |
| less the own lean once, not square | 66 / 33 / 25 / 18 / 16 | 6.51 | 21 / 6 | | 0.20 |
| both, the own lean twice | 68 / 51 / 31 / 24 / 19 | 7.16 | 45 / 3 | −4.3° | 0.23 |
| the same, as the balance believes it | 67 / 50 / 32 / 25 / 20 | 7.14 | 44 / 3 | −4.4° | 0.28 |
| once, as the balance believes it | 65 / 47 / 32 / 24 / 20 | 7.18 | 40 / 5 | −4.2° | 0.14 |
| the same, 0.2 s ahead | 65 / 49 / 32 / 23 / 20 | 7.17 | 41 / 2 | −2.5° | 0.08 |
| **the same, 0.2 s ahead, eased in 0.08 s: the form kept** | 67 / 51 / 33 / 24 / 20 | 7.26 | 45 / 2 | −2.6° | 0.05 |
| twice, 0.2 s ahead, eased in 0.08 s | 67 / 52 / 31 / 25 / 20 | 7.29 | 48 / 2 | −2.7° | 0.09 |
| from 9.5 m/s down (twice) | 64 / 50 / 35 / 29 / 24 | 7.46 | 42 / 6 | −13.1° | 0.48 |

Every form lands between 6.9 and 7.6 s. What differs is how much the surfer rocks and how much turn it takes away, and that is what the choice was made on. With the surfer's own lean 0.1 s late in place of believed it is 7.00 to 7.14 s.

**What the first version took from the turn, and the one kept** (`out/laws.txt`; one turn to 45° from 0.2 s after the stand, three stances, both sides, no push). The nose is read against today's, + further round, in the rides that last 6 s today; the others turn further because they are already falling.

| | Medium, 156 rides on 11 waves: mean | longer / shorter | the nose at 4 s, middle | more than 10° less | Big, 138 rides on 10 waves: mean | longer / shorter | the nose at 4 s, middle | more than 10° less |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| today | 4.97 s | | | | 5.48 s | | | |
| the first version: from 7.5 m/s down, at once | 6.46 | 100 / 11 | −6° | 8 of 28 | 6.28 | 65 / 4 | 0° | 3 of 37 |
| the same, fading out from 10 to 16° of lean | 6.30 | 97 / 7 | −5° | 6 of 28 | 6.19 | 56 / 4 | 0° | 3 of 37 |
| the same, once the lean has been under 12° | 6.31 | 99 / 9 | −5° | 6 of 28 | 6.27 | 64 / 3 | 0° | 3 of 37 |
| that, with 4° of the water's tilt at most | 5.91 | 80 / 6 | −2° | 2 of 28 | 6.10 | 59 / 5 | 0° | 1 of 37 |
| **that, from 6 m/s down: the one kept** | 5.98 | 88 / 2 | 0° | 1 of 28 | 6.00 | 59 / 1 | 0° | 1 of 37 |
| both | 5.57 | 73 / 3 | 0° | 1 of 28 | 5.87 | 50 / 2 | 0° | 1 of 37 |

On Medium a healthy board does only 5.5 to 7 m/s, so the first version acted while the turn still ran on. An example (sea 2, wave 5, standing tall, to the left): the stick is let go at 2.0 s with 15 to 20° of lean at 5.4 m/s; the first version stands the surfer up and then leans them with the water's tilt, toward the beach. The nose goes back to 9° where today it runs on to 73°. Waiting for the lean to go
doesn't cure that by itself, because the water's tilt still leans the surfer the other way. The lower speed does. It gives up a third to a half of the gain for it, and the owner wants both, balance and turn, neither paid for with the other.

**When they fall now** (the first version; `out/tip-final.txt`): the board's speed through the water as the lean passes 12° for the last time, the middle of the slow falls:

| | today | with the cure |
| --- | --- | --- |
| Big, three stances, no push | 3.7 m/s (149 falls) | 1.9 (125) |
| Big, Compress, push | 3.7 (53) | 1.4 (43) |
| Big, Crouch, push | 3.8 (31) | 2.1 (33) |
| Medium, three stances, no push | 4.1 (104) | 2.0 (96) |
| Medium, Compress, push | 4.2 (34) | 1.1 (32) |

A board that has all but stopped still drops its surfer.

**What the board does meanwhile** (the first version; `out/where-final.txt`, 270 rides on Big). At 4 s it points 53° along the wave, at 6 s 36°, at 8 s 21°, at 7 to 7.5 m/s, with the crest 6 to 8 m behind. The surfers who last that long today are at 55, 36 and 21°. So the cure doesn't make another ride, it lets more surfers have the one there is.

### The one kept, with surfers that push the water

`out/law-push.txt`, `tools/law.py`; `puR`, `puL` (Big, Compress and Crouch), `pmR`, `pmT` (Medium, Compress and standing tall): 261 rides on 42 caught waves of twelve seas. One turn to 45° beginning 0.2 s after the stand, to both sides, the stick let go, R2 or L2 held on. Of 100 surfers still up:

| seconds after the stand | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| today | 99 | 89 | 85 | 67 | 46 | 35 | 30 | 28 | 25 | 20 | 13 | 9 |
| **with the cure** | 99 | 90 | 85 | 75 | 60 | 48 | 42 | 37 | 33 | 29 | 23 | 16 |
| its first version | 98 | 89 | 85 | 78 | 63 | 52 | 46 | 42 | 38 | 33 | 25 | 18 |

In the mean 5.94 → 6.77 s; 110 rides last longer by more than 0.3 s, 5 shorter. (The first version: 7.05 s, 137 and 11.)

- **The turn:** in the 92 rides that last 6 s today the nose is 0.0° against today's after 4 s in the middle, and more than 10° less far round in 1. With the first version it was 0.0° and 7 of 91.
- **Waves that never took the board:** no help (measured with the first version: 47 surfers, 1.96 → 2.25 s).
- **The switch rides as the bench does** (`tools/same.py`): `?slowBoard=square` at `13385cd78`, alone and with the wetter board, on a Big and a Medium sea, 103 of 103 rides equal in every field of every row, 5,628 rows. With the wait of the next part, at `eb309fe99`, turns begun one second after the stand: 45 of 45 equal, 2,727 rows (Medium sea 1, Big sea 6).

**The surfer rocks a little more than today** (`out/rock-kept.txt`; boards under 6 m/s through the water, stick centred). The lean turns back by 8° or more 0.04 to 0.13 times a second in the six groups, once in 8 to 25 seconds. Today it is 0.00 to 0.05, where a lean like that mostly ends in the fall. It is over 10° for 9 to 14 % of that time in place of 21 to 31 %.

**The arms of these rides aren't quite the same surfers.** With the push several surfers on one sea disturb each other's water. One of them fell in the pop-up in one arm and rode 12 s in the other, before the cure had acted on them. And a wave picked for a film, where today's surfer falls after 6.8 s here, let the same surfer ride 12 s when alone. So a single pair proves nothing, and the counts are what holds.

### It stays out of the take-off

At the stand the board is still speeding up: 5.0 to 8.0 m/s through the water on Big (middle 6.6), 3.5 to 6.8 on Medium (5.8), and 10 and 8.7 a second later. So on about half of the boards the law as it was at 05:24 UTC acted in the first second too. It moved the lean by about a degree, and in the stability report one turn that was near its limit fell for it (order 12's builder). Since `eb309fe99` it waits
until the stick has been out once or the board has done 6 m/s. Before that every ride is today's to the last bit.

**Turns that begin one second after the stand,** as in the stability report (`bgM`; Medium, two seas, 84 rides on 6 waves, three stances, no push): 4.84 → 5.28 s, 24 longer and 1 shorter, and none of those who are up after five seconds today is lost. With the earlier start it is the same 5.28 s. The nose at 4 s is today's in the rides that last. All other tables on this page are from turns begun 0.2 s after the stand and without this wait. It can only change
their first 0.2 s.

### Tried on top of it, and left out

- **Two speeds, and starting when the lean grows again** (`out/rules.txt`; Medium 120 rides on 8 waves, Big 66 on 5, no push). The surfer's own lean answered from 7.5 m/s down and the water's tilt followed only from 6: 6.33 → 6.43 s on Medium and 6.16 → 6.24 on Big, 22 rides longer and 13 shorter than with the one kept, the same turn. Acting only while the lean is small or growing: the same gain and 5° less turn on Medium. Neither is a clear win.
- **The slow board's own numbers for the balance** (`plantFloor` 5 and 4.5 m/s in place of 6; `out/floor.txt`, cut short, one sea each). By itself it helps a little on Medium (5.71 → 6.02 s with 5) and not on Big (3.74 → 3.41, one wave). With the cure on it does harm on Medium: 6.95 → 5.48 s with 5 and 5.00 with 4.5 (36 rides, 19 and 22 shorter). So the 6 of the owner's address stays.
- **A small push of the stick on a slowed board** (`out/nudge.txt`; Big, two seas, 32 rides on 7 waves, no push; the cure's first version). Today half a stick toward the beach for a second, once the board is under 6 m/s over the ground, helps a little: 6.42 → 6.96 s, 10 longer and 3 shorter. A full stick doesn't (5.75), and toward the wave is worst (5.13, none longer). With the cure letting go is best (7.56 s against 7.35 and less).

### All three stances, both boards: the first version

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

- **The first version alone helps on 30 of the 32 waves and hurts on none:** 20 of 21 on Big (0.94 s a wave in the mean), 10 of 11 on Medium (1.59 s).
- **The wetter board alone** helps on 13 Big waves and hurts on 4, and on Medium it does nothing. On top of the cure it gives another 0.5 s on Big, on 13 waves against 7, which a coin could give as well.
- **Rocking** (`out/rock-final.txt`, boards under 7 m/s through the water; for those under 6 m/s see above): with the stick centred the lean turns back by 8° or more 0.07 times a second on Big (today 0.06) and 0.09 on Medium (0.16, where the end of a healthy turn counts as one). It is over 10° for 9 % of that time in place of 21 %, and the surfers spend half as long again on such a board.

### What still ends a ride

The board. The middle of the last seconds before 42 slow falls with the cure (its first version) and 51 without it (Big, Compress, `tools/aft.py`; "push" is what presses on the feet, in body weights):

| before the fall | today: speed | lean | feet | push | with the cure: speed | lean | feet | push | the board against the water |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2.0 s | 6.5 m/s | 0.3° | 0 mm | 1.02 | 5.7 m/s | −0.8° | 0 mm | 1.01 | +1 cm |
| 1.2 s | 5.3 | 2.0 | 6 | 1.00 | 4.2 | 0.1 | 5 | 0.89 | −4 |
| 0.8 s | 4.5 | 6.5 | 18 | 0.95 | 3.4 | 0.8 | −5 | 0.72 | −11 |
| 0.5 s | 3.6 | 22.9 | 50 | 0.70 | 3.2 | 6.7 | 37 | 0.59 | −10 |
| 0.3 s | 3.2 | 38.7 | 117 | 0.40 | 3.0 | 10.7 | 34 | 0.36 | −9 |

Today the surfer has gone over before the board gives way. With the cure they stand nearly upright on a board that sinks from under them at 3 m/s over the ground, with the wave 3 to 5 m behind. A real shortboard does that too, and the owner has ruled that such a fall is physics ("Physics decides", 2026-12-02).

**Who is saved** (the first version; `out/saved.txt`): those who have some slope under the board when it slows. Surfers on a board that has come down to 4.5 m/s through the water, leaning less than 12°, and how many are still up two seconds later:

| slope under the board | today, no push | with the cure, no push | today, push | with the cure, push |
| --- | --- | --- | --- | --- |
| under 4° | 0 of 53 | 2 of 57 | 0 of 20 | 0 of 20 |
| 4 to 6° | 0 of 18 | 3 of 26 | 0 of 9 | 6 of 12 |
| 6 to 9° | 4 of 28 | 15 of 36 | 3 of 18 | 10 of 20 |
| over 9° | 5 of 37 | 19 of 45 | 3 of 12 | 11 of 18 |

(Big, three stances without the push, Compress with it.) How far behind the crest is and where the nose points say much less. On flat water nothing helps: the board has to slow down where the wave can still take it.

### Weight forward on the slow board

`fore` in `snapBench.ts`: while the board is slow (all of it at 6.5 m/s through the water and under, none from 8.5) and the stick is centred, the feet's weight goes toward the nose. No push, the eight waves of six seas where boards run out, 72 rides, the cure's first version in every arm (`out/fore.txt`):

| the weight goes | −12 cm | −6 cm | nowhere | +6 cm | +12 cm | +20 cm |
| --- | --- | --- | --- | --- | --- | --- |
| mean | 6.82 s | 6.95 | 7.26 | 7.40 | 7.54 | **7.59** |
| longer / shorter than with the cure alone | 1 / 30 | 2 / 23 | | 10 / 4 | 20 / 4 | **24 / 2** |

**On top of the one kept it gives nothing clear** (`fwM2`, `fwB6`; two seas, 7 waves, 102 rides): 6.37 s without it, 6.45 with 12 cm (20 longer, 7 shorter) and 6.33 with 20 cm (30 and 11). On Medium the turn runs on further with the weight forward, by 2 and 5° after 4 s. The table is with the first version, which left the surfer on a slow board for longer.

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

- The film `slow-board-2026-12-23` the owner was sent at 04:22 UTC shows the first version: on that wave (Big, sea 1, wave 6) today's surfer falls after 5.6 s and the first version's is still up at 12 s. With the one kept it is 7.2 s.
- Whole rides, other seas and every regression: the stability report, in order 12.
- Snap, the back-foot press, the front pump and the owner's pump on a slow board with the cure.
- The feel. A script pressed the buttons.

## The tools

The bench is `src/dev/snapBench.ts` with `snapDrive.ts`, on `snap-bench.html`; `tools/*.json` are its option files, `rows/` the rides (one line a ride, ten rows a second), `out/` what the readers print. `tools/same.py` compares two arms row for row: with none of the options set, the rides of the changed bench are those of the older one (67 pairs, 3,454 rows, and 20 pairs, 1,042 rows).
