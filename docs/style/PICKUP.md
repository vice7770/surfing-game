# Where the style and the quick start stand

*By the coordinator on the M1, 28 December 2026, 13:55 UTC.*

## What the owner wants

A "grand tourism type for surfing": chill beach music, films while one moves through the menus, buttons of its own. And a main menu that is there at once, whose buttons wake when the game is ready. Every word of theirs stands in [decisions.md](decisions.md).

**Decided:** look B, the surf magazine, is the base, and round 2 "looks great, exactly images of the game in a relaxed setting". Its two typefaces are in the project. Codex reviews every round before the owner sees it.
**Asked, not answered:** is the paper always white, or does it take the light of the hour? Until then: white.

## Where things stand

| What | Branch | State |
|---|---|---|
| The record, the guide, the kit, round 2 to click through | `claude/style` | done |
| The menu at once, the ride made ready behind it | `claude/app-shell` | done, joined with `main` 892260b2b; Codex reviews the code, the whole test suite runs |
| The real menus in look B | `claude/magazine-menus` | being built; [the order](orders/magazine-menus.md) |
| The server sends its files packed and only when they changed | `claude/server-files` | being built by Codex |
| The films | `claude/menu-films` | asked of the M4 Pro; [the order](films/README.md) |

Nothing of this is in the owner's game. It goes there only at their word, and the M4 Pro joins it.

## What comes next

1. What Codex finds in the quick start is repaired on `claude/app-shell`.
2. The real menus: the style keeper and Codex look at the pictures, then the owner gets a link to try.
3. Round 3: Surf School, Logbook, Multiplayer, Wave Lab, the pause, the end of a ride.

## Questions kept for the owner, one at a time

- Dawn and sunset at the Canyon look like midday, because the big-wave light is on at every hour. Shall it follow the hour?
- Which songs? [music.md](music.md) has 14 with a clean licence and suggests six. Bon Chic, from the owner's own examples, can be asked; the owner would send that message.
- Three drafts of the name [as a mark](concepts/round-2/11-the-name.jpg).

## Good to know

- YouTube can't be the game's music player: its rules want a player one can see. Our own files can.
- The owner's browser pane shows only pages in one file: `node docs/style/tools/one-file.mjs docs/style/concepts/round-2 dist/round-2.html`.
- Three checks for any page of this look: [shapes.mjs](tools/shapes.mjs) (every shape of window), [one-mark.mjs](tools/one-mark.mjs) (one yellow mark), and a look with one's own eyes at 944 by 1163, the shape of that pane.
- The speed track has its own page: `docs/research/m1-30fps-2026-12-25/PICKUP.md` on `claude/m1-30fps`.
