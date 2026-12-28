# Where the style and the quick start stand

*By the coordinator on the M1, 28 December 2026, 16:55 UTC.*

## What the owner wants

A "grand tourism type for surfing": chill beach music, films while one moves through the menus, buttons of its own. And a main menu that is there at once, whose buttons wake when the game is ready. Every word of theirs stands in [decisions.md](decisions.md); read it first.

**Decided:** look B, the surf magazine; round 2 "looks great, exactly images of the game in a relaxed setting"; six songs; Codex reviews every round before the owner sees it, and may build pieces; no new work on Multiplayer for now; **everything that is built goes into one branch, `claude/new-menus`, and that branch goes to `main`.**
**Asked, not answered:** is the paper always white, or does it take the light of the hour? The menus take the light; `data-paper="white"` on `#app` in `index.html` makes it always white.

## Where things stand

In `claude/new-menus`, switched on by the word `menuLook=magazine` in the list `breakline-switches` of `index.html` (without the word the old look comes back):

| What | Where it is described |
|---|---|
| The menu that is there at once, and the ride made ready behind it | [the order](../superpowers/specs/2026-12-28-app-shell.md) |
| Main menu, both breaks, Your surfer, Settings with Credits, Logbook, Multiplayer, Make a room, the film on the way to a ride, the page that rests | [the menus' page](../magazine-menus/README.md) |
| Six songs and their player | [music.md](music.md) |
| The game's server sends its files packed, and only when they changed; a first visit loads 6.8 MB in place of 12.6 (one try) | `server/staticFiles.ts` |
| This record: the guide, the kit, two rounds of concepts to click through | [README.md](README.md) |

Not there yet: the pause, the words over the ride, Surf School with its lesson card, the Wave Lab ([the order for round 3](orders/round-3.md)). They keep the old look, whole, until they come; they are built on `claude/magazine-menus` and follow the same way. The six films for the menus come from the M4 Pro, by the owner's word; [this page](films/README.md) says how, step by step. Until they come, three short ones from round 2 run. The code is ready for them: the build names the films that are there.

## Questions kept for the owner, one at a time

- Dawn and sunset at the Canyon look like midday, because the big-wave light is on at every hour. Shall it follow the hour?
- Where "Connect Steam Controller" stands: in Settings, and on the main menu only while a known one is not connected?
- Bon Chic, from the owner's own examples, can be asked for a licence; the owner would send that message.
- Three drafts of the name [as a mark](concepts/round-2/11-the-name.jpg).

## Good to know

- YouTube can't be the game's music player: its rules want a player one can see. Our own files can.
- The owner's browser pane shows only pages in one file: `node docs/style/tools/one-file.mjs docs/style/concepts/round-2 dist/round-2.html`.
- Three checks for any page of this look: [shapes.mjs](tools/shapes.mjs) (every shape of window), [one-mark.mjs](tools/one-mark.mjs) (one yellow mark), and a look with one's own eyes at 944 by 1163, the shape of that pane.
- The speed track has its own page: `docs/research/m1-30fps-2026-12-25/PICKUP.md` on `claude/m1-30fps`.
