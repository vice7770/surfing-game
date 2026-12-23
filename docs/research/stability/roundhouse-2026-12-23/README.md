# The roundhouse of clip 51, tried in the owner's game

Claude (Opus 5.6), coordinator, 2026-12-23, 13:25 UTC.

**The question** (the owner, 12:24 UTC): "tell me if the game supports this round ouse top of the wave break, that its done in the video". The video is clip 51, read in
[video-ref-51-roundhouse-cutback.md](https://github.com/vice7770/surfing-game/blob/claude/video-ref-51/docs/research/new-rider/3.9/video-ref-51-roundhouse-cutback.md).

**The answer:** not yet. The surfer can turn back to the foam. One start in 36 also turned at the foam and rode on. It takes three to four times as long as in the video, and it happens low in the white water, not on the breaking top.

## How it was ridden

- **The game:** the owner's build 0e0ff70da with the fix of the online rooms (f15a9c592), their 46 switches, the slow-board cure included. The Canyon at Big, seas 4, 12 and 2, ten waves.
- **The starts:** three places (12 m to each side of the usual one) and both ways along the wave: 36 starts for each way of doing the top. On the bench the surfer doesn't push the water.
- **The hands** (`src/dev/snapDrive.ts`, `round`): R2 held from 0.2 s after the stand and full stick along the wave until the nose is 70° round. Then up the face. From 2 s on, as soon as the crest is 5 m behind or nearer, full stick back. Once the nose is 60° past straight on the other side, and the board is in the white water or within 3 m of the crest, full stick the first way again until the nose points to the beach.
- **Four ways of doing the top:** R2 held on, R2 with R1 (today's Snap), L2 from there on, standing tall.

## What came out

| | Clip 51 | The game |
| --- | --- | --- |
| The turn back, from along the wave one way to along it the other way | 180° in 1.1 s | 60° to −60° in 1.6 to 3.9 s, 2.9 in the middle (15 rides); nose at most 68 to 106° a second (clip about 250) |
| Where the second turn is made | up in the breaking top, nose straight up | 3 to 5 m ahead of the crest, in the edge of the white water, on 17 to 18° of slope |
| The second turn | 180° in 0.5 s | 68° in 1.6 s in the one ride that made it |

Of 36 starts with R2 held:

- 26 turned back. The other 10 were down before that, 9 of them within two seconds.
- 15 got the nose 60° past straight toward the foam, on five of the ten waves.
- 10 reached the white water or the crest and turned the stick again, on four waves.
- 1 came round and rode on: from −69° to straight, still up 3.8 s later, 13 s after the stand (sea 4, wave 3; [film page](#the-film)).

With L2 one start came round and fell 3.2 s after the second turn began. With R1 and standing tall none did.

**Why they fall at the top:** they are over before they can turn. Of the ten, six were down within half a second of the stick going over, most of them with the white water just reaching the board. The board lies across the wave there, the surfer leans about 40° into the turn back, and the foam comes from the side.

## What is missing, in this order

1. **A steep wave.** This one's face is about 20°, so its top is some 5 m *behind* the surfer. In the video the face is 50 to 75° in the middle, and the top is right above them. The owner's order for the Canyon (straight waves, a bigger reef, a very steep part) is the way there.
2. **The climb into the breaking top**, nose up (G4 of [movement-gaps](https://github.com/vice7770/surfing-game/blob/claude/ride-everything/docs/research/movement-gaps.md)).
3. **The quick turn there, with the tail letting go** (G5, G6).
4. **Foam that carries the board down** and doesn't throw the surfer (G10).

**The test for later:** the same hands on three seas. The nose goes from 60° to −60° in under 1.5 s, touches the white in the upper half of the wave and is back at straight within a second. The surfer is still up two seconds later, in one start of three.

## The film

One ride, sea 4, wave 3, from the beach and from above, without the board pushing the water, as on the bench: it is in the owner's reports as `roundhouse-today-2026-12-23.mp4`. To make it again: `?surferFilm=1` with `ride.json` holding `placed` 57.55, `stand` 64.95, `x` 0 and the first plan of `plans.json` with `dir` −1.

## Files

This branch holds test tools only. Nothing in it is for the game; `SurfZoneRunner.ts` keeps its ride options in reach of the bench.

- `runs/`: one line a ride. `climb` has ten rows a second: nose, travel, speed, balance reserve, lean, slope under the board, metres ahead of the crest, stick, R2, R1, and as the last the white water at the board.
- `plans.json`: the options of the bench page `snap-bench.html`. `read.py <runs>`: the table by way of doing the top.
