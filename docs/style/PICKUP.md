# Where the style and the quick start stand

*By the coordinator on the M1, 28 December 2026, 22:15 UTC; brought up to date on 29 December, 15:45 UTC.*

## What the owner wants

A "grand tourism type for surfing": chill beach music, films while one moves through the menus, buttons of its own. And a main menu that is there at once, whose buttons wake when the game is ready. Every word of theirs stands in [decisions.md](decisions.md); read it first.

**Decided:** look B, the surf magazine; round 2 "looks great, exactly images of the game in a relaxed setting"; six songs; the M4 Pro records the films; Codex reviews every round before the owner sees it, and may build pieces; no new work on Multiplayer for now; **a finished, checked page goes to `main` at once.**
**Asked, not answered:** is the paper always white, or does it take the light of the hour? The menus take the light; `data-paper="white"` on `#app` in `index.html` makes it always white.

## Where things stand

Everything is in `main` and switched on by the word `menuLook=magazine` in the list `breakline-switches` of `index.html` (without the word the old look comes back):

| What | Where it is described |
|---|---|
| The menu that is there at once, and the ride made ready behind it | [the order](../superpowers/specs/2026-12-28-app-shell.md) |
| Every page: main menu, both breaks, Your surfer, Settings with Credits, Logbook, Multiplayer, Make a room, the way to a ride, the page that rests; Surf School with its lesson cards, the pause with its settings, the words over a ride, the Wave Lab | [the menus' page](../magazine-menus/README.md) |
| The keyboard and the pad as pictures on Settings, Controls, and no key names in the words while the surfer lies on the board: since 29 December | [the menus' page](../magazine-menus/README.md) |
| Six films, one for each break and hour, from the M4 Pro ([how they look](films/six-menus.jpg)) | [the films](films/README.md) |
| Six songs; since 29 December they go on in the ride, with a small player beside Pause and a switch in Settings, Audio | [music.md](music.md), [the menus' page](../magazine-menus/README.md) |
| The game's server sends its files packed, and only when they changed; a first visit loads 6.8 MB in place of 12.6 (one try) | `server/staticFiles.ts` |
| This record: the guide, the kit, two rounds of concepts to click through, and the reviews | [README.md](README.md) |

The last four repairs of Codex's third review are in too: every line that comes and goes over a ride stands on paper, Free Practice stands under the introduction of Surf School, "Next lesson" names it, and four drawings on the lesson cards are new.

**Parked by the owner since 30 December** ([their words](decisions.md)): Surf School for today's surfer. "Bottom turn" and "Top turn" can be passed at all since 29 December. But most lessons begin with a surfer who falls after 2.4 s with nothing pressed: of six seeded pupils a lesson, three pass "Lean", four "Duck-dive" and none the other eight. 538 other starts on the same wave were no better, so the school needs another wave ([the count](https://github.com/vice7770/surfing-game/tree/claude/school-starts/docs/school)). It is counted again when the M4 Pro's new rule for turns is in.
**Laptop and desktop only, by the owner's word of 30 December:** no phone shapes, no controls drawn on the screen; look at 1440x900, 1280x720 and 1920x1080.
**In `main` since 30 December:** the water that a paddling surfer moves, on the owner's word; how white it is comes from footage (`docs/research/paddle-water-2026-12-29/DESIGN.md`).
**For the owner to try:** the instruments over a ride (speed, balance, breath) in this look, two ways, off by default (`claude/instruments`, `?instruments=line` and `?instruments=board`). A third, dark margins that close in as the balance goes, went out after a blind reading: the only sign seen from the corner of the eye, but it hides the breaking part of the wave and nothing says that it is about balance. Today's bar tells it in time since 30 December; which display stays is the owner's to say after the test with the new rule for turns.
**Parked too:** pictures of the move each lesson teaches ([the wish list](films/README.md)).

## Questions kept for the owner, one at a time

Asked on the M4 Pro on 28 December, so not here again: shall dawn and sunset get their own light in the ride too? Until then the pages of both breaks say that the big-wave light doesn't change with the hour.

- The pool one rides in is brighter and barer than the pool in the film.
- Where "Connect Steam Controller" stands: in Settings, and on the main menu only while a known one is not connected?
- Bon Chic, from the owner's own examples, can be asked for a licence; the owner would send that message.
- Three drafts of the name [as a mark](concepts/round-2/11-the-name.jpg).

## Good to know

- YouTube can't be the game's music player: its rules want a player one can see. Our own files can.
- The owner's browser pane shows only pages in one file: `node docs/style/tools/one-file.mjs docs/style/concepts/round-2 dist/round-2.html`.
- Three checks for any page of this look: [shapes.mjs](tools/shapes.mjs) (every shape of window), [one-mark.mjs](tools/one-mark.mjs) (one yellow mark), and a look with one's own eyes at 944 by 1163, the shape of that pane.
- The speed track has its own page: `docs/research/m1-30fps-2026-12-25/PICKUP.md` on `claude/m1-30fps`.
