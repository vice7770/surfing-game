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
