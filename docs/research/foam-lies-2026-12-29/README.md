# The white behind a wave stays where the wave left it (`?foamWake=lies`)

*The builder "foam lies" (Claude Opus 5.6), 29 December 2026, on `claude/foam-lies` from d7fcd5610. Off by default in the code.*

## Answers

- **The fault:** the net of white foam behind a broken wave jumps by metres from picture to picture. `FoamUnder.write` lays it anew in each picture along the crest's direction and pace of that moment, and both tremble.
- **The repair:** each node of the grid keeps what the crest's passing left on it and opens by its own clock, with the same laws as before (`src/scene/foamLive/foamLies.ts`).
- **On the bench it no longer blinks:** 0.00 nodes a step on a Big and on a Medium sea; before, 22.98 and 13.33.
- **Nor in the running game:** 0.00 nodes a write on High (Big and Medium) and on Medium graphics (Big); before, 23.42, 16.41 and 30.08.
- **It can be seen:** in a film of both laws at the same moments, up to a tenth of today's picture blinks at once after a wave has run over the surfer. On the repaired side the net lies still.
- **Switched off, nothing changes:** 982,753,156 numbers compared on each of the two seas, none differs. The Wave Pool's tube keeps its own law.
- **It costs 0.04 to 0.10 ms a picture more** (the middle of three passes), on the processor.
- **In the game:** the owner said yes on 29 December; `foamWake=lies` stands in the page's list of `claude/next-foam`.

## The bench

Two recorded seas of 20 s (Big, seed 3; Medium, seed 2), played again through the game's own classes without a page. White runs from 0 to 1. A node *blinks* when it goes up and back, or down and back, by more than 0.25 from one step to the next; a sudden rise or fall is more than 0.25 in one step. 1,198 steps, one step a picture.

| Sea | Law | Blinking nodes a step | Steps with more than ten | Sudden rises / falls a step | White over half, nodes |
| --- | --- | --- | --- | --- | --- |
| Big | today | 22.98 | 1,031 | 45.52 / 60.49 | 8,978 |
| Big | today, direction and pace smoothed | 3.12 | 119 | 11.88 / 9.07 | 9,050 |
| Big | the coordinator's trial | 0.20 | 0 | 3.95 / 1.99 | 9,071 |
| Big | `foamWake=lies` | 0.00 | 0 | 3.79 / 0.01 | 9,145 |
| Medium | today | 13.33 | 295 | 27.07 / 30.98 | 6,022 |
| Medium | today, direction and pace smoothed | 5.37 | 178 | 16.69 / 14.39 | 6,054 |
| Medium | the coordinator's trial | 0.17 | 0 | 1.90 / 1.09 | 6,010 |
| Medium | `foamWake=lies` | 0.00 | 0 | 0.92 / 0.00 | 5,983 |

The rows of `foamWake=lies` are read at aaa5cc79e.

The same seas with a second counter (`bench/table.ts`), which leaves out the first second and also reads the air (how fresh the foam looks):

| Sea | Steps a picture | Blinking white, today / lies | Blinking air, today / lies | White over half, today / lies | Air, sum, today / lies |
| --- | --- | --- | --- | --- | --- |
| Big | 1 | 22.98 / 0.00 | 11.04 / 0.00 | 9,006 / 9,176 | 3,209 / 3,356 |
| Big | 2 | 32.95 / 0.00 | 23.42 / 0.00 | 8,997 / 9,170 | 3,204 / 3,337 |
| Medium | 1 | 13.87 / 0.00 | 2.58 / 0.00 | 5,969 / 5,928 | 1,467 / 1,498 |
| Medium | 2 | 24.71 / 0.00 | 4.24 / 0.00 | 5,965 / 5,927 | 1,467 / 1,489 |

Averaged over the time, the white differs from today's by 2.6 % on Big and 3.0 % on Medium.

**What `write` costs**, ms a picture, middle / 95 %. Read on mains power in three passes, the middle one of each; other work ran on the Mac beside it:

| Sea | Steps a picture | Today | `foamWake=lies` |
| --- | --- | --- | --- |
| Big | 1 | 1.04 / 1.25 | 1.14 / 1.37 |
| Big | 2 | 1.01 / 1.24 | 1.10 / 1.31 |
| Medium | 1 | 0.77 / 1.01 | 0.82 / 1.07 |
| Medium | 2 | 0.73 / 0.92 | 0.77 / 0.96 |

**Slow and uneven pictures** (blinking white a picture, today / lies; white over half, today / lies):

| Steps a picture | Big | Medium |
| --- | --- | --- |
| 1, 3, 2, 1, 5 in turn | 33.58 / 0.00; 9,004 / 9,155 | 23.80 / 0.00; 5,968 / 5,922 |
| 12 (five pictures a second) | 32.42 / 0.38; 9,012 / 9,109 | 38.94 / 0.29; 5,927 / 5,862 |
| 24 (2.5 pictures a second) | 82.13 / 15.50; 9,007 / 8,981 | 75.06 / 8.94; 5,884 / 5,741 |

At 24 steps a wave comes and goes between two pictures, so some of that blinking is the wave itself. No holes open: the whole white stays within 1.4 % of today's.

## The running game

Today's game and the next version (main with this repair, 7b673f607), 38 s each, one page at a time, the game's own clock and worker, the sea on the graphics card. The surfer lies in the water, takes a wave when one comes and holds L2. A *blinking picture* is one where a patch of cells goes up and back.

| Setting | Blinking nodes a write, all | Within 45 m of the surfer | Blinking pictures |
| --- | --- | --- | --- |
| High, Big | 23.42 -> 0.00 | 6.66 -> 0.00 | 21 -> 0 |
| High, Medium sea | 16.41 -> 0.00 | 0.67 -> 0.00 | 1 -> 0 |
| Medium graphics, Big | 30.08 -> 0.00 | 1.07 -> 0.00 | 9 -> 3 |

Before and after are not the same waves: each page meets the sea at another moment. The table below has no such difference.

**Both laws in the same picture.** One page worked out both laws at every write and drew each picture twice, over 84 s of sea (High, Big), every step drawn. In the white field, today 11.50 nodes a write blinked, 3.00 within 45 m; with the repair none. On the picture itself (63 x 35 cells), more than 5 cells blinked on today's side only in 167 pictures, up to 202 cells at once. On the repaired side only it was 21 pictures, up to 25 cells, all while the wave's foam tumbles past the camera. The film is cut from this recording; it is not in the repository.

**The three pictures left on Medium graphics.** The two strongest were looked at. One is the sun's glitter. The other is a pale green veil in the water beside the foam, for one picture (sea time 140.37), while the white around it stays. It is not from this repair, as far as it can be measured:

- Today's game shows the same veil, larger, without the repair: High, Big, sea time 386.93, where the white begins on the steep face as the surfer lands.
- The water's glow (air times its depth) was read node by node in the sea itself, under today's law and under the lying one, in the same 3,532 pictures (Medium graphics, Big). The strongest jump for one picture is 0.051 and comes from the sea's own field, the same in all three. The lying law's own is at most 0.032; today's at that node 0.026.
- That very patch did not come back in 180 s on Medium graphics, so it was not caught with both laws at once. Its cause is open and a piece of its own.

## How it works

- While a node lies under the front it takes the front's numbers. When the crest has passed, they hold, and the node opens by its own clock.
- Foam that reaches a node covers it in 0.25 s, however far the front has swung. A front that ran over a node edge first goes on until all of it is covered, also when it jumps ahead. One that began there leaves a soft end.
- Another wave's front takes a node over only where it brings more white than still lies there.
- The records are forgotten when the sea's time goes back, on another sea, and when the grid changes otherwise than by whole nodes. When it slides by whole nodes they stay on their own metre of water. After a gap between two pictures nothing is forgotten: what the crests ran over meanwhile is laid as well.

## What failed on the way

- Smoothing direction and pace: 3.12 and 5.37 nodes still blink.
- Means over two crests in one node made rises and falls of their own.
- A limit of 0.25 s without going on after the crest left grey speckles where a nearly standing front suddenly ran 6 to 8 m ahead. aaa5cc79e repairs most of them.

## Differences from today that are still there

- **Single grey nodes** in the white on Big at steps 600 and 620, near x -60 to -40 m, z -31 to -24 m, and a small grey patch at its left end at step 620. They stand still. Whether a player sees them is not checked.
- **The last foam of a wave on the sand stays a little longer** (never in the camera's view in 84 s of play) (z = +10 m, the waterline; Big, steps 480 to 650). It is no new line: today's strip shrinks with the pace of the front that runs out, and the lying one opens by its own clock. The two are the same up to 7.8 s of the recording; the mean of the whitest node falls below a half at 9.2 s today and at 10.0 s with the switch, evenly, and from 11.4 s on they are the same again.

## Checked, and not checked

- At aaa5cc79e, the last change of the code: both seas, off = before, uneven pictures, the tests around it (7 files, 57 tests), and the types.
- The whole suite and the start check ran on the joined version (7b673f607), by the coordinator.
- Not checked: the other computer; Low and Ultra graphics; dawn and sunset (the coordinator looked at live pages there, without a count).

## The bench tools

`bench/table.ts` counts, `bench/why.ts` names the cause of each sudden change, `bench/same.ts` compares the switch off with the code before (it wants `before.ts`: `foamUnder.ts` as it stood at d7fcd5610). In each, `@G@` stands for the checkout; put its path there and bundle with `rolldown --format esm --platform node`. `REC` names the recording. The recordings are not in the repository.

## Where to go on

The pale green veil is the next piece, on a branch of its own.
