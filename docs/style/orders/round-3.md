# Order: round 3, the pages that still look old

*From the coordinator on the M1, 28 December 2026. Track: style. Branch `claude/magazine-menus`, after the settings and the loading page.*

The owner said "looks great" to round 2. So these pages are not drawn first: they are built into the real game at once, in the same look, and the owner judges them there. Rules, kit and tests are those of [the order before](https://github.com/vice7770/surfing-game/blob/claude/magazine-menus/docs/superpowers/specs/2026-12-28-magazine-menus.md); [the guide](../README.md) holds the look. Everything here stays behind `menuLook=magazine`.

**Begin with** [docs/magazine-menus/README.md](https://github.com/vice7770/surfing-game/blob/claude/magazine-menus/docs/magazine-menus/README.md), above all its part "For the next builder": how the pieces hang together, and the traps the first builder met.

**For every page:** the same models, the same handlers, the same words in `strings.ts`; only what is drawn is new. One page, one commit, one push. No line in physics, waves, spray or the surfer.

## 1. The pause (four kinds: ride, online, beach and Wave Lab, lesson)

Your own ride is the picture of this page.

- The game's picture stands still and nothing is laid over it: no veil, no blur, no dimming. Paper comes in from the left over at most 40 % of the width; in a tall window from below over at most 45 % of the height.
- The surfer must stay in sight. So the game's picture moves with the paper, by half of the paper's width (or height): what was in the middle of the window is then in the middle of the free part. Move the element with CSS; don't draw the game again. In a tall window the surfer stands in the lower half today, so check it there.
- "Resume" leads, big and yellow. Then "Replay wave", "New wave", "Camera: Front". Small words: "Settings", "Sound off", "Quit to menu". The camera's word changes the picture beside it at once.
- "Surf: 1.9 m" stands as a caption, and only when the figure is there. Never "measuring…".
- On "Resume" the picture glides back within 0.25 s, and only then does the sea move. With less motion: at once.
- Online the sea goes on for everyone. The players of the room and "Kick" stand on the paper too.
- Whatever the player switched on (frames, telemetry) stays readable, in the free part.

## 2. Credits, and the song's line

- The line of `songLine()` stands beside the sound's word (see the coordinator's message). Hidden, it takes no room and no mark.
- "Credits" is the last word in the settings' list of tabs. It names every song (`public/music/songs.json`: title, maker, licence, page), the two typefaces, and every sky, texture and model of [docs/ASSETS.md](https://github.com/vice7770/surfing-game/blob/claude/magazine-menus/docs/ASSETS.md) with its licence. If a source there has no licence written down, don't guess: list it in your report.

## 3. Surf School

- The list of lessons as a table, like the sizes of the waves: number, title in big narrow letters, the one line about it in serif, and "passed" at the end of the row. "3 of 10 passed" is the caption.
- The mark stands on the first lesson that isn't passed yet.
- "Free Practice" follows below with its two starts, as words.
- **A lesson's card** is built like the pause: the sea stands still in the free part, at the lesson's moment; on the paper the number, the title, the explanation, the diagram in ink and the keys. "Start" leads, "Lessons" is small.
- **"Lesson passed"** is a low band of paper at the bottom: "Next lesson" leads, then "Again" and "Lessons".
- Later, not now: the strip of six pictures teaches each move.

## 4. The Logbook

- The bests as one table with big figures: a row each for distance, top speed and ride time; a column each for Canyon and Wave Pool. No best yet: a dash.
- The rides below, newest first: break, how it ended, distance, top speed, time, when. Under each ride the line that says what let go, whole and unchanged: the owner rides for that line.
- Empty: one calm sentence and the word "Surf".

## 5. Multiplayer (later)

**No new work here now.** The owner, 28 December, about 16:43 UTC: "skip the multiplayer screens this will come later". What stands below was built already and is in `claude/new-menus`.

- First page: your name on a line to write on, "Your surfer", the field for a room's code with "Join", and "Make a room".
- "Make a room" opens the page of a break (`createWavePage` with `online`), with one more row, "Players", and "Create room" where "Paddle out" stands.
- The messages (`multiplayerModel`) stand beside the word they are about. A field that is written in is marked by a yellow line, so there is still exactly one mark.

## 6. The words over the ride

CSS only, below `.bl`; `RideHud.ts` stays as it is. The hint loses its green pill: ink on a plain strip of paper. The keys, the speed and the pause button take the kit's letters. Nothing grows, nothing moves to another place, nothing comes nearer to the surfer.

## 7. The Wave Lab

It is a tool. Paper, letters and buttons of the kit, every control where it is.

## Proof

As before: with the switch off, nothing changes. A new page joins `scripts/browser/magazine-check.mjs` with one line in its `PAGES`; then every word is reached with the arrows alone and with a pad alone, there is exactly one mark at every step, every shape of window holds, and nothing moves when a song comes or goes. `scripts/browser/start-check.mjs` still holds in both looks. Pictures of each at 1280 by 720, 1920 by 1080, 944 by 1163, 844 by 390 and 390 by 844; look at them yourself, and for the pause check in every one of them that the surfer is in sight. Ride, pause and resume ten times: no jump of the picture, no key that sticks, and the ride goes on from the same moment.

Stop and report when something here fights with the game. Don't work around it.
