# Why the first turn falls, and a wetter board

*Claude (Opus 5.6), the orchestration, night of 2026-12-22 to 23. The owner: "can you continue with movement work after the snap recording". It follows
[the steep Snap ridden again](../try-2026-12-22/README.md), where 126 of 140 climbs fell before they reached the steep part. Nothing here is in the game.
The tests are bench rides: a script presses the buttons, one surfer is copied for each arm, and all copies ride the same wave.*

## The short answer

- **The cause.** In a turn at 10 to 12 m/s the feet have to press 10.5 to 11.5 cm out from the middle of the board to hold it over. The sole ends at 13 cm. Any bump then needs more than the
  foot can give: the board rolls back flat and the surfer, already leaning, goes over into the wave. **On caught waves 24 of the 25 early falls in Compress (of 146 first turns, twelve seas) end with the feet at the edge of the sole,** 23 of them at 10 m/s or more, and so do 14 of the 15 in Crouch (of 88, eight seas). In the other one of each the surfer has already left the board.
- **What helps in Compress, and turns further too: `railWet`,** the board whose tilted bottom gets wet as a real one does (built on 2 December, then set aside). On caught waves 121 → 135 of 146 are up after 2.5 s, better on 9 waves and worse on 1, and the nose is 4° further round. In Crouch and standing tall it
  turns 3° further and as many fall as today.
- **Those surfers don't push the water; in the game they do.** Ridden again that way in Compress on eight of the seas (108 turns), the wetter board still turns 4° further, but saves nobody to speak of: 98 up after 2.5 s against 94, and 82 against 83 after 4 s ([landing low in Crouch, and both cures with the push](../low-landing-2026-12-23/README.md)).
- **What helps in Crouch:** the same board, and a plan that keeps 2 cm more room under the feet: 73 → 81 of 88, and the turn is as big as today's. Standing tall that costs rides, so it would be for bent legs only. It's the next thing to build, if `railWet` passes its own check (`claude/wet-rail`).
- **What doesn't:** the hand in the water, leaning less at speed (steadier, but 10° less turn), the rounded rail (it swings), and the right stick held back or forward in the turn.
- **More than a quarter of the stands aren't on the wave at all.** On 29 of 102 the board is slow, behind the crest or in the air as the surfer stands. When they then steer, 80 to 97 % are down within 2.5 s, whatever the board. That is the take-off's, and no board or balance here changes it.
- **After the turn, two things a player can do:** hold R2 through the glide, and steer a little toward the beach as the wave comes up from behind.

## 1. Where surfers fall

Three kinds of wave, four seas each (seeds 12, 4, 6, 11), 8 waves a sea. R2 held, full stick from 0.2, 0.6 or 1.0 s after the stand until the nose is about 45° round, then centred. Percent still up (`out/waves.txt`):

| Wave | | 1.5 s | 2.5 s | 4 s | 5.4 s |
| --- | --- | --- | --- | --- | --- |
| Usual (Codex's swell), 35 surfers | straight | 86 | 83 | 83 | 77 |
| | R2, stick at 0.2 / 0.6 / 1.0 s | 71 / 81 / 86 | 66 / 51 / 63 | 53 / 46 / 60 | 41 / 33 / 40 |
| | L2, 0.2 s | 69 | 61 | 47 | 37 |
| | standing tall, 0.2 s | 80 | 69 | 61 | 43 |
| Usual, the swell before Codex's, 39 | straight | 90 | 82 | 82 | 82 |
| | R2, 0.2 / 0.6 / 1.0 s | 81 / 85 / 90 | 68 / 62 / 73 | 67 / 59 / 68 | 56 / 50 / 56 |
| With the steep part, 33 | straight | 85 | 79 | 76 | 73 |
| | R2, 0.2 / 0.6 / 1.0 s | 70 / 76 / 82 | 58 / 53 / 56 | 45 / 47 / 53 | 33 / 36 / 38 |

- **Codex's straighter swell makes the first turn harder:** the boards are about 1 m/s faster in it (10.7 against 9.7 m/s 0.8 s after the stand).
- **How the early falls look** (`out/early.txt`, usual wave, R2, the stick at 0.2 s, 70 turns): 46 are up past 2.5 s. 15 go into the wave with the feet at the sole's edge, 6 are boards under 5 m/s, 3 go the other way.

**Caught or not** (`out/new-caught.txt`; twelve seas, straighter swell, 102 stands on 51 waves). Read 0.2 s after the stand, before the stick moves: caught is 7 m/s or more, at least a metre in front of the crest and less than half of the hull in the air. That is 73 of 102. The stick then goes over to 45°:

| | Turns | Up after 1.5 s | 2.5 s | 4 s | 5.1 s |
| --- | --- | --- | --- | --- | --- |
| R2, caught | 146 | 87 % | 83 % | 72 % | 58 % |
| R2, not caught | 58 | 43 % | 16 % | 12 % | 10 % |
| L2, caught (eight seas) | 88 | 88 % | 83 % | 75 % | 51 % |
| L2, not caught | 46 | 37 % | 20 % | 17 % | 15 % |
| Standing tall, caught | 146 | 95 % | 86 % | 79 % | 54 % |
| Standing tall, not caught | 58 | 24 % | 3 % | 3 % | 2 % |

December's live test found the same: the falls just after the stand are waves that weren't caught (`claude/live-test`), and a later cue to stand only swapped them for no stand (3.9y). The bench already paddles in the better of the two ways tried then, from 36 m out with a sprint for the last two seconds.

## 2. Why: the feet run out of room

In the rides (`out/edge.txt`, 26,727 moments), the place where the feet press, with the board 20 to 35° over: 7 to 9 cm at 8 to 9 m/s, 10 cm at 9 to 10, 10.5 to 11 at 10 to 11, and 11 to 11.5 over 11.6 m/s.

In the lab the same comes out without a surfer (`lab/`, the advisor's loaded-board lab of round 3.6k: still water, 73 kg, the bank held, the board free to turn). Millimetres out from the middle that the load has to sit, as the game is / `railWet`:

| m/s | 10° bank | 20° | 30° | 40° |
| --- | --- | --- | --- | --- |
| 8 | 34 / 24 | 61 / 43 | 76 / 63 | 87 / 74 |
| 9 | 41 / 33 | 76 / 58 | 96 / 78 | 102 / 96 |
| 10 | 51 / 42 | 92 / 72 | 105 / 100 | 121 / 103 |
| 11 | 65 / 50 | 105 / 100 | 124 / 115 | 126 / 109 |
| 12 | 74 / 60 | 120 / 109 | 131 / 124 | 88 / 84 |

A finer grid moves these by 8 mm at most, so it isn't the grid.

**The test of the cause:** the same surfers with a sole 2 cm longer each way (15 cm in place of 13; not a real foot, so not a cure). R2 on the usual wave, 54 matched turns: 37 up after 2.5 s become 48, and none is lost. With the steep part, 32 become 42 (`out/sole.txt`, `out/sole-steep.txt`).

**The falls themselves** (`out/new-falls.txt`, caught waves, down before 2.5 s): Compress 25 of 146, and in 24 the feet press 125 mm or more out in the last tenth of a second. The body then leans 28 to 46°, 35° in the median, and in 23 of the 25 the board has rolled back to 15° or less, 3° in the median. Crouch 15 of 88, 14 of them at the edge. Standing tall 20 of 146, 14 of them.

**In Crouch the feet carry less just when the turn needs them** (`out/new-fold.txt`, 88 pairs of the same surfer in Compress and in Crouch, medians). 0.8 s after the stand they carry 1.11 times the weight in Compress and 0.90 in Crouch, and press 95 and 104 mm out; at 0.9 s it is 1.19 against 1.00 and 91 against 104 mm.
The likely reason is the shorter fold, which is over sooner; that wasn't tested. One ride shows what follows (sea 1, wave 2, 12 m to the side): in Crouch the feet reach the edge at 0.8 s and 11.4 m/s, and in the next tenth of a second the board rolls back from 18 to 6°.

## 3. What was tried first

The first four seas, usual wave, stick at 0.2 s, R2, the same surfer in every arm. "Up" is after 2.5 s and 4 s.

| Arm | Turns | Up, now → arm | Nose 1.5 s after the stick | |
| --- | --- | --- | --- | --- |
| Less lean at speed (at most 38° at 9.5 m/s, 25° at 12.5) | 56 | 39 → 43, 34 → 39 | 31° → 21° | costs the turn |
| Less room asked of the feet (planned to 8 cm, not 10) | 56 | 39 → 45, 34 → 42 | 31° → 21° | costs the turn |
| The hand's push also on the body | 70 | 46 → 45, 37 → 36 | the same | the hand hardly touches in these turns. December's tests said so too |
| The rounded rail (`hull=rail`) | 54 | 37 → 37, 32 → 29 | 31° → 37° | standing tall 41 → 22 |
| **`railWet`** | 70 | **46 → 54, 37 → 46** | **+4.0°, 48 of 48 further round** | |
| `railWet`, less room asked | 70 | 46 → 57, 37 → 48 | −0.6° | |
| `railWet` and the rounded rail | 56 | 39 → 32, 34 → 23 | +11.8° | swings, see below |

The nose of the last three is the median difference between the two copies of one surfer while both stand (`out/wet-pairs.txt`); the others are the two medians.

## 4. The wetter board, on twelve seas

`railWet: 'on'` lets the water climb the tilted bottom toward the low edge, as real water does (`hullForces.ts` `RAIL_WET`; the water advisor's reading and the first round are on `claude/rail-wet`). The hull then rights itself less, so the feet have to press less far out.

**Why more seas.** The first four gave 8 turns saved and none lost, but the 8 came from only 4 waves, 5 of them from one. So eight more seas were ridden (seeds 1, 2, 3, 5, 7, 8, 9 and 10; twelve were planned, and I stopped after eight to free the machine for the stability report, not for what they showed), and everything is counted by wave too. Caught waves only, stick at 0.2 s, now → wetter (`out/new-wetter.txt`, `new-wetter-eight.txt`):

| | Turns, waves | Up after 1.5 s | 2.5 s | 4 s | 5.1 s | Waves better / worse at 2.5 s | Nose 1.5 s after the stick |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **R2, all twelve** | 146, 35 | 127 → 136 | **121 → 135** | **105 → 120** | 84 → 95 | **9 / 1** (chance 2 %) | **+4.0°, 124 of 124** |
| R2, the eight new ones | 88, 21 | 78 → 81 | 75 → 81 | 68 → 74 | 52 → 56 | 5 / 1 (22 %) | +3.9°, 76 of 76 |
| L2, eight | 88, 21 | 77 → 73 | 73 → 73 | 66 → 66 | 45 → 46 | 1 / 2 | +3.1°, 71 of 72 |
| Standing tall, all twelve | 146, 35 | 139 → 138 | 126 → 125 | 115 → 113 | 79 → 78 | 2 / 3 | +2.6°, 127 of 134 |

"Chance" is how often as uneven a split of the waves would come up if the board made no difference. The eight new seas agree with the first four in size and direction, but on their own they wouldn't prove it.

- **It answers the cause:** in Compress 24 falls at the edge of the sole become 10.
- **No speed is lost:** the medians differ by 0.03 m/s at most.
- **Standing tall loses some late in the ride** on the new seas (47 → 42 up after 5.1 s, 1 wave better and 5 worse). I read five of the seven: two are whitewater from the side, where today's board falls as well, half a second to a second later; one is a stall on the face that both share; two are first turns on one wave.
- **On waves that weren't caught** it saves nobody. In Compress 25 → 22 of 58 are up after 1.5 s and 9 → 9 after 2.5 s, in Crouch 17 → 14 and 9 → 8 of 46.

**Longer turns** (the first four seas, the stick by the clock; `out/wetturns-pairs.txt`): one second of stick, the nose 3.7° further after 2.8 s; two seconds, 11° further (37 of 37) and 0.15 m/s slower. Up after 5.1 s: one second 42 → 44 of 70, two seconds 23 → 29, thrown across 28 → 29, weaving every second 26 → 20.

**With the steep part beside the foam** (the first four seas, `out/wetsteep-pairs.txt`, 70 turns): R2 up after 2.5 s 38 → 45 and after 4 s 29 → 39 (+10, −0), L2 35 → 37 and 27 → 30, standing tall 40 → 38 and 32 → 32.

**It hardly swings** (`out/ring.txt`). December's lab found the board swinging to and fro at 7 m/s and 30 to 40° of bank. In these rides, with the board 25° over or more, 4 % of the moments at 8 to 10 m/s and 1 % above swing by more than 60° a second, against none today. With the rounded rail it is 24 and 34 %.

### More room under the feet

The plan goes on leaning at its full pace until the feet press 10 cm out, and stops at 12.5 (`PRESS_FREE`, `PRESS_FULL` in `waterPicture.ts`). The sole ends at 13. With the wetter board and those two numbers 1 or 2 cm lower, on the eight new seas, caught waves (`out/new-feet008.txt`, `new-feet009.txt`):

| | | Now | Wetter | Wetter, 9 to 11.5 cm | Wetter, 8 to 10.5 cm |
| --- | --- | --- | --- | --- | --- |
| R2, of 88 | up after 2.5 / 4 s | 75 / 68 | 81 / 74 | 81 / 74 | **83 / 76** |
| | nose 1.5 s after the stick | | +3.9° | +2.6° | +0.4° |
| L2, of 88 | up after 2.5 / 4 s | 73 / 66 | 73 / 66 | 75 / 69 | **81 / 75** |
| | nose | | +3.1° | +1.2° | −1.5° |
| Standing tall, of 88 | up after 2.5 / 5.1 s | 78 / 47 | 76 / 42 | 78 / 40 | 75 / 41 |
| | nose | | +2.6° | +1.1° | −0.1° |

So the wetter board can be spent on turning further or on falling less. In Compress most of the balance comes for free. In Crouch it only comes with the stricter rule. Standing tall the rule gains nothing.

## 5. After the turn: the glide, and the wave from behind

**What the later falls are** (`out/late.txt`: R2, caught waves, today's game, down between 2.5 and 5.1 s after the stand; 37 of the 146 turns). All are boards left alone, the stick centred after the turn, far out on the flat:

- **23 are hit by whitewater,** water moving 3.5 to 7.5 m/s under the board. Most of the boards do 7 to 9 m/s a second before, 8 to 12 m ahead of the crest, with the nose 45 to 65° round.
- **14 are stalls.** The board does 5 to 6 m/s a second before, the wave comes up under it, the nose goes on round by itself to about 100° and the body falls into the wave.

With the wetter board it's 24 and 16, of the 135 turns that get past 2.5 s (121 today). Braces against whitewater have been tried and closed (`claude/recorded-sea`, SEARCH.md section 42); steering away a second before helps.

**Hold R2.** The same surfers glide after the turn with R2 held or let go, seven settings each (`out/glide.txt`; four seas, 70 climbs from 35 surfers in every arm). Up 9 s after the stand, with the balance as the game has it: 19 held and centred, 4 let go. Of those 19, 16 are down with R2 let go,
on 7 waves; 1 the other way. With the new balance kept in command during the glide it is 15 and 16 against 9 and 9. Holding a line of 50° with the thumb doesn't help: 6 and 4.

**When the wave catches up, speed decides** (`out/arrive.txt`: 356 moments from 47 surfers when the face under the board steepens again after the first turn, usual waves with both swells). Still up 1.5 s later:

| m/s | under 5 | 5 to 6 | 6 to 7 | 7 to 8 | 8 to 9 | over 9 |
| --- | --- | --- | --- | --- | --- | --- |
| | 3 of 24 | 20 of 48 | 65 of 99 | 108 of 131 | 26 of 37 | 9 of 17 |

With the nose 25 to 55° round 138 of 182 stay up, at 70 to 90° 2 of 17. Nearly all fall into the wave.

**What the player can do in that moment** (`out/meet.txt`, `meet` in `snapDrive.ts`: copies of one ride, split as the face under the board passes 6°; two seas, 25 moments from only 8 surfers, so a hint and no more). R2 with the stick 15 to 35° toward the beach: 12 up after 1.5 s and 8 after 3 s. R2 centred: 6 and 4.
R2 with the stick into the wave: 3 and 0. All the saves are at 6.5 m/s or more. Once the face is at 10° steering no longer helps.

## 6. Right stick, feet and other tries

**The right stick in the first turn** (`out/wettrim.txt`, 70 turns). Held back by 0.4 or 0.8, or forward by 0.6: up after 2.5 s 49, 49 and 46 against 46. The gains are on 1 to 3 waves and there are as many waves that get worse. The nose changes by 1 to 2°.

## 7. How it was checked

- **Same surfer, same wave.** The surfers don't push the water in these rides, so every arm sees the same sea to the last digit. A ride cut off by the end of the test isn't counted.
- **Today's game rides the same in every run.** 910 rides of it with the same surfer and script in two separate runs are equal in every column (`tools/same.py`).
- **Counted by wave.** One wave carries up to six turns, so a saved turn isn't a separate piece of evidence. `tools/arms.py` gives how many waves got better and how many worse, and how often as uneven a split would come by chance.
- **The first numbers of the lab for the wetter board were wrong,** a mistake in its ledger. They were measured again before anything here was written.
- **Not settled:** the board under 8 m/s, where December's lab saw it swing (only 5 such moments here); standing tall, where the wetter board loses a few; whole rides and other waves, which the stability report covers (`claude/wet-rail`); the feel.

## 8. Running it again

`tools/bench.mjs <name> <options.json> <port> <LINK>` rides one sea in a headless Chrome of its own against a dev server of this branch, `tools/queue.mjs` runs several, at most N at once. The option files, the readers and the rows (`rows/`, one line a ride, ten moments a second) are beside it.

A line of `rows/` is one ride: the wave, the place, the arm (`face`), the script (`plan`), how it ended (`end`: `fell`, or `no steep face` for one that was still up when the test stopped, or `turned back`), and `climb`, one row every tenth of a second from the stand. A row's columns, counted from 0:

0 nose, 1 way of travel (degrees from the wave's own way), 2 speed (m/s), 3 the balance bar, 4 the body's lean, 5 slope under the board, 6 metres ahead of the crest, 7 stick, 8 R2, 9 R1, 10 snapping, 11 share of the new balance, 12 tilt of the water across the board, 13 knocks from the falling lip, summed (m/s),
14 where the feet press across the board (m), 15 load under them (body weights), 16 the board's roll, 17 up and down speed, 18 height over the water, 19 share of the hull in the air, 20 breaking, 21 and 22 the water's own flow (x, z), 23 the hand's load (N), 24 its moment on the body (N m). The lean and the nose times `plan.dir` are positive into the wave.

The bench's own settings (`sole`, `hand`, `press`, `most`, `railWet` through `options`) are marked "bench only" in the code and are off in the game.
