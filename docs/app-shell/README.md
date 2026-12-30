# The menu at once, and the ride made ready behind it

*28 December 2026. The order: [2026-12-28-app-shell.md](../superpowers/specs/2026-12-28-app-shell.md). What stands over it now: [the new menus](../magazine-menus/README.md).*

## How a start goes now

1. **The page itself holds the main menu**, its look and one small picture of our own waves. It is seen before any script has run.
2. **The menus' own code comes next** (`src/start.ts`), and has nothing of three.js or the sea in it. Every screen can be opened. A button that needs the game sleeps, and one quiet line says what the game is waiting for.
3. **The game comes behind them** (`src/main.ts`), then the chosen surfer and only the sky that will be shown. When these are there, the sleeping buttons wake.
4. **The next ride is made ready while the player is in the menus**: the sea of the break chosen last (or the Wave Pool, the first time), and the ride's picture programs. "Paddle out" takes that sea as it stands. Another choice on the Surf screen lets it go, and the new one is made after 0.6 s of rest.
5. **The game loads the sounds** and starts the menu waves if the page or the graphics test needs them.

If the game can't come, the line says why (no connection, a newer version, no WebGL 2, it broke) and offers "Try again" where that can help. The menus go on working.

## What stands behind the menus

One piece with two kinds. The page says which one: `data-behind` on `#app` in `index.html`.

| Kind | Behind the menu | The game meanwhile |
|---|---|---|
| `live` | the picture, then the game's own sea | draws the sea |
| `still` (magazine) | the picture, then a film if there is one | makes the ride ready, then draws only for the test |

- The magazine uses `still`. The other look can use `?behind=still` with a film in `<video id="film" data-src="…">` in `index.html`.
- Someone who asked for less motion keeps the picture.
- A new choice stops the test. The test starts again once the new ride is ready.

The film starts as soon as the first ride is ready, even during the graphics test. On the first visit, with a new graphics card or after “Re-detect”, Auto tests on Canyon waves even if you chose the pool. If Auto finds Low while the film plays, it shows the still and asks once more. That answer counts, it is Medium at most, and then the film is back.

Three first visits on an M1 while other programs ran (28 December): beside the film the sea ran at 0.76, 0.84 and 1.00 of real time. The two repeats without it gave 0.90 and 1.01. The limit is 0.9.

## Where the look is

Everything to exchange for the new style is in `src/ui/page/page.css` (colours, type, sizes, the place of picture and film) and `index.html` (the menu's markup). The picture is `src/ui/page/waves.webp`, 55 KB.

## Before and after

Every cell stands on three starts with an empty cache on this M1, 28 December 2026: before (a8b9cff87) and after (9739bd188) in turn, within 20 minutes. Both had the same place behind the menu and in the ride. Times are in seconds.

**"Paddle out", pressed after 10 seconds in the menu, until the ride stands there:**

| Line | Wave Pool before | after | Canyon before | after |
|---|---:|---:|---:|---:|
| 50 Mbit/s, 20 ms | 3.2 to 4.2 | **0.14 to 0.17** | 6.1 | **0.22 to 0.23** |
| 10 Mbit/s, 60 ms | 3.3 to 3.4 | **0.15 to 0.16** | 6.1 to 7.1 | **0.24 to 0.31** |
| 3 Mbit/s, 120 ms | 13.2 | **0.25 to 0.41** | 16.3 to 26.4 | **0.52 to 0.57** |

On the slowest line the button still sleeps after 10 seconds, so the wait has moved to before the press. It wakes 22 s after the page was opened (Wave Pool) or 28 s (Canyon). From opening the page to the ride: Wave Pool 28.5, now 22.5; Canyon 31.9 to 41.7, now 28.3.

**A player in a hurry**, 10 Mbit/s, straight through the menu to the ride, from opening the page: Wave Pool 11.3 to 11.4, now 7.7; Canyon 15.1 to 15.2, now 11.8 to 11.9. The button wakes after about 7 s.

**The menu:**

| Line | Seen before | after | Usable before | after |
|---|---:|---:|---:|---:|
| 50 Mbit/s | 0.54 to 0.63 | **0.14 to 0.16** | 0.54 to 0.63 | **0.14 to 0.16** |
| 10 Mbit/s | 1.35 | **0.18 to 0.19** | 1.35 | **0.26 to 0.28** |
| 3 Mbit/s | 3.56 to 3.58 | **0.23 to 0.26** | 3.56 to 3.58 | **0.65 to 0.68** |

(Six starts each here, as the place makes no difference.) Until the menu could be used 1.11 MB came over the line, now 0.14 MB.

## What is proved

- **The sea and the ride are the same, digit for digit.** One ride at each place, same seed, nothing pressed, 20 seconds: every array of the sea, the board and the rider was the same before and after, at 1186 moments in the Canyon and 1160 in the pool. Of their own code nothing was changed; some of it was moved into files of its own, so that the menus can stand without three.js.
- **Every way into the game works**, walked in a real browser: a ride and back, the beach walk, a lesson, the Wave Lab, keyboard, a double press, a room's link, `?physical`, a dev tool. So do the ways it can fail: a file gone, no line, no WebGL 2.
- **Behind a still the game draws nothing** once it is ready: counted, no drawing for at least 1.5 seconds. The film was tried with a one-second film made for the test. The press to the ride took 0.20 to 0.26 s there too (3 starts, no line limit).
- **The menu stays smooth** while the sea of another break is made: 60 pictures a second, the longest 33 ms (one count of 5 seconds for each kind).
- **Tests:** 1710 passed. Two fail only because this checkout leaves out `docs/research`, which they read.

## Repaired after Codex's review

Codex read the branch and found eight faults ([its text](review-codex.md)). All eight were right and are repaired. Six of them now have a check of their own in `start-check.mjs`. Run on the game before the repair (08f44a362), five of these fail as Codex said; the sixth, the minute of silence, was only run after it.

| What went wrong | Now |
|---|---|
| Another break chosen early: the menu's waves and sounds never came | They come |
| The sea's own code could not be fetched: the loading card stayed for good | The card goes, the page says so, a second press tries again |
| The browser lost its graphics: a dead picture without a word | Back to the menu, which says so and offers "Try again" |
| Keys and pad reached the menu under the loading card | They wait until the card is gone |
| Escape could not go back into the Wave Lab | It does |
| A download that stood still: asleep for good | After 60 s without a new byte the page says so and offers "Try again" |
| "Re-detect" could step the sea that was made ready for the ride | It has a sea of its own; one that is lent can't be stepped (unit tests) |
| A sky fetched and not used kept its graphics memory | It is let go (unit test) |

## When the sea breaks down

*30 December 2026.* The sea runs in a worker of its own. Until now an error in it after the start was heard by nobody: sea and surfer stood still for good, and the page said nothing. Now the page knows it (`SurfZoneHost.broke`), writes the error once to the console with where it broke, and ends that worker.

| Where | What the player gets |
|---|---|
| A ride, the beach walk, a lesson, the practice wave, the Wave Lab | One line, "The sea stopped.", with "Start again" beside it, in place of all that stood over the picture. The game holds still and is heard as in a pause. |
| "Start again" (mouse, Enter, A) | The same scene on a fresh sea through its own start: same break, waves, light and camera. The ride that broke is in the Logbook, as after "Try again". |
| Escape, B, Start | The pause, as ever: back to the line, or to the menu. |
| It breaks again, or no fresh sea comes | The same line. |
| Behind the menus | The picture stands there at once. New waves come without a word, once a minute at most. The menus wait for nothing. |
| A video of the ride | It waits, and goes on in the same file after "Start again". Its key saves it, or the way to the menu. |
| A room | As before: its sea is made anew when it falls behind the room's clock. |

- `App` looks at `seaBroke` once a picture, so it doesn't matter when the error comes: under the loading card, in a pause or in a ride. `App.halted` says whether the line stands.
- Only an error counts. A sea that is slow, or that stops without an error, is not heard yet.
- The check breaks the worker from outside, in the file its own server hands out: `node scripts/browser/sea-check.mjs <dist> --pictures=<folder>`.

## What isn't done, or isn't as before

- **The menu's own waves come later than before**, because the ride goes first: at 50 Mbit/s the pool's after 7.3 to 7.6 s, before 4.0 to 5.1; the Canyon's not within the 12 s that were watched, before 8.3 to 8.5. With the still or a film behind the menu this no longer matters.
- **The light behind the menu** is now that of the time chosen last (midday at first). Before it was always sunset.
- **Only this Mac was measured**, in a browser without a window. Safari, Firefox and a real phone were not tried.
- **A break picked on the Surf screen a moment before the press** still has its sea to wait for: 7.3 and 7.4 s in the Canyon (2 starts), 3.6 s at the pool (1), no line limit.
- **"New wave"** after a ride is as before: its sea is made at the press.

## Other gains, left for later

- The real server (`server/staticFiles.ts`) sends text unpacked, and tells browsers to fetch skies and surfers anew at each visit.
- The surfers' files are 3.1 to 3.5 MB each, and each sky 2.1 MB for its light alone.
- The foam's two pictures (1.8 MB) are asked for only when the sea stands; they could come beside it (`src/scene/foamLive/`, not touched here).

## How to measure and check it

```
npx vite build --outDir <dist>
node scripts/browser/boot-times.mjs <dist> 10 60 out.json --place=canyon --ride --stay=10
node scripts/browser/start-check.mjs <dist> --shots=<folder>
```
