# The riding view: what a picture costs while somebody stands on the wave

*M1 session (Claude Opus 5.6), 26 December 2026, 13:12 to 13:45 UTC. Quiet card, the night rides asleep, fixed processor sum 11 ms. Medium at 30 pictures, 1440 x 810 points, the Canyon, Medium swell, wave 7232.*

**All earlier ride numbers on this branch had a lying surfer in the line-up.** `long.mjs` clicked "Paddle out" and pressed nothing. There a picture costs the card 10 to 12 ms and the sea keeps its pace. As soon as a surfer stands on the wave, the camera rides near the breaking water, and the same settings cost two to four times as much. In the running game (`--stand`, `claude/m1-next` 14e0f95c6 without the guard): sea at 0.36 of real time, 25.6 pictures a second, over the sea seconds 171 to 196.

`stand.mjs` puts a standing surfer on a clean face beside the white water (the game's own `mode.place`, with the test wave's heading and speed on the reef). `long.mjs --stand` does it again a second after each fall; `moments.mjs --stand` does it 0.8 s before each held moment.

## One held picture by itself, ms

| Sea second | What is seen | today (`claude/wall-go-in` 80dd4056a) | `claude/m1-next` | less |
|---|---|---|---|---|
| 177 | fallen beside the white | 37.9 | 25.3 | 33 % |
| 182 | fallen in the white | 43.8 | 33.0 | 25 % |
| 186 | standing, clean face | 29.6 | 18.4 | 38 % |
| 190 | fallen | 36.3 | 25.2 | 31 % |

The card works out two steps of the water beside each picture, about 9 ms. So a picture may cost about 20 ms at most, better 17.

## What it is made of (`claude/m1-next`; ms saved when the part is left out; parts overlap)

| Part | 177 | 182 | 186 |
|---|---|---|---|
| all | 27.0 | 31.5 | 18.2 |
| the steep wall, both of its meshes | 10.1 | 13.0 | 4.6 |
| ... its pixels alone (a one-line pixel program) | 9.1 | 8.8 | 8.4 |
| ... its early ends (`discard`) | 1.5 | 1.7 | 1.2 |
| ... three of four of its triangles | 1.3 | 1.7 | 1.1 |
| the foam pieces | 6.3 to 6.7 | 8.7 to 9.4 | 2.2 to 2.5 |
| the small helper pictures (the foam's tables and motion, what is seen through the water, the spray) | 6.1 | 6.6 | 2.7 |
| the surfer and the board | 3.0 | 3.5 | 0.8 |
| all the ordinary sea's solid tiles | 3.3 | 2.9 | 2.1 |

(The wall left out shows the sea behind it, which then costs something too; that is why its pixels alone can save more than the whole wall at 186.)

**So the wall's pixels come first.** The sea is sorted into cheap and dear tiles (`calmWater.ts`), the wall is not: it runs the whole water program everywhere, also where it is clean.

## The rest of the card's work for one picture (13:50 to 13:57 UTC, same moments)

| ms | 177 | 182 | 186 |
|---|---|---|---|
| the picture | 25 to 27 | 27 to 33 | 17 to 18 |
| two steps of the live foam (`foam-step.js`; at 30 pictures a second there are two for each) | 8.2 | 7.8 | 5.4 |
| two steps of the sea | 8 | 8 | 8 |
| together, of 33.3 | 41 to 43 | 43 to 49 | 30 to 31 |

Of the helper pictures drawn inside a picture only two cost something: the surfer's parts under the water (192 to 320 points square, 4 samples: 0.5 ms standing, 1.5 to 4.5 fallen) and the light on the foam's pile (256 x 256: 0.3 to 1.4).

## How this card orders pictures and sea steps (`card-order.js`)

A made-up step of 4 ms, sent beside the game's own picture:

| | sea second 177 (picture 32.7 ms) | 186 (21.2 ms) |
|---|---|---|
| one picture is on its way: the step is back after | 8.7 | 9.5 |
| **two pictures are on their way: the step is back after** | **65.8** | **41.6** |
| steps without a pause beside pictures, each sent when the last is finished: a second | 69 steps, 23.5 pictures | 83 steps, 32.2 pictures |

So the card works out a step beside one picture, and behind two. The game's `pictureHold` lets two wait and never leaves out two in a row.

## Settings in the riding view, whole rides with a standing surfer (sea seconds 171 to 240)

| | sea | pictures a second | slowest 1 % | width |
|---|---|---|---|---|
| Low, 60 | 0.97 | 59.9 | 51.8 | 100 % for 42 % of the time, never under 52 % |
| Low, 30 | 0.98 | 30.0 | 29.4 | 100 % for 68 %, never under 61 % |
| Medium, 30, sea guard | 0.52 to 0.55 | 28.2 | 17.8 | 50 % for three quarters of the time |
| Medium, 30, full width | 0.36 | 25.6 | 12.0 | 100 % |

