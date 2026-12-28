# Where the style and the quick start stand

*By the coordinator on the M1, 28 December 2026, 14:50 UTC.*

## What the owner wants

A "grand tourism type for surfing": chill beach music, films while one moves through the menus, buttons of its own. And a main menu that is there at once, whose buttons wake when the game is ready. Every word of theirs stands in [decisions.md](decisions.md).

**Decided:** look B, the surf magazine, is the base, and round 2 "looks great, exactly images of the game in a relaxed setting". Its two typefaces are in the project. Codex reviews every round before the owner sees it, and may build small pieces.
**Asked, not answered:** is the paper always white, or does it take the light of the hour? The real menus take the light; `data-paper="white"` on `#app` in `index.html` makes it always white.

## Where things stand

| What | Branch | State |
|---|---|---|
| The record, the guide, the kit, round 2 to click through | `claude/style` | done |
| The menu at once, the ride made ready behind it | `claude/app-shell` | done; the eight faults Codex found are repaired, 21 starts and failures hold in a real browser; the rest of the big test suite still runs |
| The real menus in look B | `claude/magazine-menus` | main menu, both breaks and "Your surfer" are there; settings and the loading page are being built |
| The pages after that | `claude/magazine-menus` | [the order for round 3](orders/round-3.md) is written |
| A music player for the menus | `claude/menu-music` | done by Codex, heard in a real browser with two test tones; the list of songs is empty |
| The server sends its files packed and only when they changed | `claude/server-files` | done by Codex; a first visit loads 6.8 MB in place of 12.6 (one try) |
| The films | `claude/menu-films` | asked of the M4 Pro; [the order](films/README.md) |

Nothing of this is in the owner's game. It goes there only at their word, and the M4 Pro joins it.

## What comes next

1. The owner tries the real menus early, with the pages that are there.
2. The songs: nothing is downloaded without the owner's yes.
3. Settings and the loading page; then the style keeper and Codex look at the pictures.
4. Round 3.

## Questions kept for the owner, one at a time

- Dawn and sunset at the Canyon look like midday, because the big-wave light is on at every hour. Shall it follow the hour?
- Which songs? [music.md](music.md) has 14 with a clean licence. Bon Chic, from the owner's own examples, can be asked; the owner would send that message.
- Three drafts of the name [as a mark](concepts/round-2/11-the-name.jpg).

## Good to know

- YouTube can't be the game's music player: its rules want a player one can see. Our own files can.
- The owner's browser pane shows only pages in one file: `node docs/style/tools/one-file.mjs docs/style/concepts/round-2 dist/round-2.html`.
- Three checks for any page of this look: [shapes.mjs](tools/shapes.mjs) (every shape of window), [one-mark.mjs](tools/one-mark.mjs) (one yellow mark), and a look with one's own eyes at 944 by 1163, the shape of that pane.
- The speed track has its own page: `docs/research/m1-30fps-2026-12-25/PICKUP.md` on `claude/m1-30fps`.
