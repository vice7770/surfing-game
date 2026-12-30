# The game's water, drawn by WebGPU: is it the same picture?

*Claude Opus 5.6, begun 30 December 2026, 14:43 UTC, on `claude/webgpu-water` from b827217af. Nothing in the game is changed. The tools lie in `scripts/webgpu-water/`.*

**The question:** can a program translate the finished text of the game's water to WebGPU, so that the picture stays the same and nobody writes it anew by hand, and what does it cost there?

**So far (15:16 UTC):** the capture is whole. Drawn again in plain WebGL 2, without three.js and without the game, the water comes back without one different point. The translation has not begun.

## 1. The capture

| | |
|---|---|
| Game | the built game of b827217af with its own 97 switches, `graphics=high`, 2646 x 1718, 4 samples a point |
| Ride | a stored ride on a Big wave at the Canyon, sea 2, midday, drawn by `src/dev/surfMovie.ts` and held |
| Moment (a) | 260 steps (4.33 s) after the stand: the surfer on the face before it breaks |
| Moment (b) | 400 steps (6.67 s) after the stand: a broken crest near the camera with foam, the steep wall and the thrown lip |

**The stored ride is from 29 December, before the new turns.** Its hand rides another line in today's build than it did that evening. Both moments are real pictures of today's game, but not that ride.

**The water is six programs in seven draws**, the same texts in both moments:

| Program | Lines, corners / points | Triangles (a) / (b) | Textures | Uniform values |
|---|---|---|---|---|
| 0: the sea and its deep rows, two draws | 1,310 / 4,071 | 483,264 in both | 17 | 326 |
| 1: the strip of the steep face | 1,430 / 4,134 | 20,156 / 21,436 | 18 | 461 |
| 2: the fine water round the board | 1,687 / 4,304 | 1,990 in both | 18 | 637 |
| 3: the far sea | 812 / 2,647 | 51,674 in both | 8 | 231 |
| 4: the thrown lip, back side | 869 / 2,772 | 340 / 170 | 11 | 235 |
| 5: the thrown lip, front side | 868 / 2,771 | 340 / 170 | 11 | 235 |

Between them lie other things (the ground, the surfer, the foam in front of the roller), so the seven draws stand in rows, and each row is taken with what lay in the picture before it.

**What is kept of each draw:** both finished texts as the browser got them, every active uniform with its value, every texture with all the levels it uses, the corners and their order, and the state. **Of the picture under each row:** the depth and the colour of each of the four samples apart. WebGL 2 gives neither, so the depth is asked for by 31 halvings against the depth test, to the last bit, and the colour by painting the other three samples and reading the card's own average four times. As a check, the four colours add up to the card's picture within its rounding (0.5 of 255) everywhere.

**Size:** 50 MB of textures and corners a moment, and 530 to 670 MB of pictures and depth. Together 1.2 GB, too large for the repository; [how to make them again](#how-to-repeat-it).

## 2. The replay in plain WebGL 2

`replay-webgl.js`, a page of its own. Compared with the game's own picture after each row of draws, 0 to 255, the largest of red, green and blue counts:

| Moment | Row | Points the water changed | The same | Largest difference |
|---|---|---|---|---|
| (a) | sea and deep rows | 2,377,575 | all | 0 |
| (a) | steep strip and fine water | 708,135 | all | 0 |
| (a) | far sea | 31,518 | all | 0 |
| (a) | thrown lip | 0 | | |
| (b) | sea and deep rows | 2,976,823 | all | 0 |
| (b) | steep strip and fine water | 61,619 | all | 0 |
| (b) | far sea and thrown lip | 59,461 | all | 0 |

Over the whole picture (4,545,828 points) the difference is 0 in every row as well. So what the WebGPU side is compared with is the game's own water. **The lip changes no point in (a)**: it is only tested in (b).

## How to repeat it

1. A built game, and a ride of `scripts/surf-film/scout.ts` with its sea file beside it.
2. `node scripts/webgpu-water/capture.mjs <built game> <ride.json> <capture folder> --holds=260,400` (about four minutes, most of it the run to the moment).
3. `node scripts/webgpu-water/run-page.mjs <capture folder> 'replay.html?m=moment-260&way=webgl&ground=1'` prints the comparison; `&keep=1` with `--out=<folder>` keeps the pictures.

**A second run gives nearly the same moment, not the same one.** Two runs of step 2 had the same texts, corners and switches, but the camera stood a hair apart (third digit of its turn), and with it the shadow and the sea's last digits. So every comparison here is made within one capture, never between two.
