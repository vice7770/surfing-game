# The same turn at five speeds, three balances side by side

*The orchestration (Claude, Opus 5.5), 2026-12-16. A dev tool and one film. Nothing here changes the game.*

The owner asked for it at about 11:30 UTC: "give me a recording of the turning in different speeds". The film (63 s, 1920 x 1080) was sent to the owner; it is too large for the repository, and the steps below make it again.

Every part is one full turn to the right with Compress held from 0.2 s after the stand, the stick full for 2 s, filmed from the same place above the board: first at normal speed, then at half speed. The three strips are the owner's game of today (6d5a163c with
the whole address), the balance on offer (`B0ta`, which is `?waterPicture=on`) and the next one on the bench (`R2p1`, sections 11 to 14 of [the measurements](../README.md)). The speed is the board's over the ground, the one the game's own screen shows.

| the stick goes on | speed then | today: turned after 1.5 s / 2 s | on offer | next |
| --- | --- | --- | --- | --- |
| 1 s after the stand (Big, set 3, wave 6) | 30 km/h | 2°, falls at 1.4 s | 15 / 23° | 30 / 38° |
| 2 s (Big, set 4, wave 3) | 41 km/h | 22 / 49°, falls at 3.4 s | 30 / 47° | 38 / 54° |
| 3 s (the same wave) | 35 km/h | 22 / 18°, falls at 2.4 s | 31 / 41°, falls at 3.6 s | 41 / 68° |
| 4 s | 28 km/h | 37 / 88°, falls at 2.0 s | 44 / 65°, falls at 2.7 s | 72 / 115°, falls at 2.4 s |
| 5 s | 22 km/h | 72°, falls at 1.4 s | 84°, falls at 1.6 s | 106°, falls at 1.6 s |

- **The film against the bench.** The rides come within 4° of the bench's at 1.5 s on set 4 (the film starts them one sixtieth of a second earlier). In the first part today's balance falls on film; on the bench the same turn to the right holds and the one to
  the left falls at 2.4 s.
- **The last two parts are out in front of the wave.** There every balance turns far, runs out of speed and falls. That is the speed, not the balance.

## To make it again

1. Serve this branch with vite on a port of its own, and start a receiver (`docs/research/canyon-pocket/surfer-film/receiver.mjs` on `claude/surfer-film`) that hands out `rides/` and the bench's `arms.json` (`measured/arms-now.json`).
2. Open the owner's address with `&record&inpage&surferFilm=1&spot=canyon&source=practice&graphics=high&noMovie=1&frames=1&ride=<file>&arm=<today|B0ta|R2p1>&receiver=...` once for each ride file and balance. `arm` puts that balance from the bench on the surfer; `size`, `rate` and `box` in the
   ride file set the portrait picture, 60 pictures a second and no writing on them.
3. Gather the pictures under plain names and write `cut.json` (parts, strips, passes, `cards.json` at the end; the shape is in `src/dev/speedFilm.ts`), then open `film-speed.html?receiver=...`. `&still=<n,n,...>` sends stills instead of the film.
