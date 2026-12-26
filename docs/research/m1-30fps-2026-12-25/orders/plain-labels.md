# Order: labels without a blur over the running game

*Coordinator on the M1, 26 December, 18:50 UTC. One builder, effort xhigh (the owner's rule for every new agent). The owner's question: the game holds 30 pictures a second on Medium and Low, on every computer.*

## Why

`backdrop-filter: blur(…)` on any label over the canvas stops Chrome from showing the game's picture directly. Chrome mixes the page itself, and its graphics process stands still (`IOSurfaceImageBacking::WaitForCommandsToBeScheduled`) until the card has finished the game's picture. Meanwhile no command of ours goes on, neither the picture's nor the sea's.

| Medium, 30 pictures, sea seconds 171 to 197, two steps a hand-over | the sea's speed |
|---|---|
| with the labels as they are | 0.859, 0.851 |
| every blur taken away (`no-blur.js`) | 0.956, 0.931 (both on a machine that was not quiet) |

A small page with nothing but a picture of 14 ms, a worker with two water steps and one label: Chrome's graphics process waits 1 ms in 1.2 s with a flat or round label, 472 ms with a blurred one.

## What to build

A branch `claude/plain-labels` from `origin/main` (5844e8fac or newer). One commit.

1. **No blur on anything that can stand over the running game:** the ride (`.hud-prompt`, `.ride-hud .hud-pause`, `.hud-stance`, `.hud-coach`, `.ride-telemetry`), the walk (`.beach-hint`, `.beach-hud .hud-pause`), the names and messages of others (`.name-tag__name`, `.online-notice`, `.online-feed li`), `.notice`, and `.end-card`. Look for others yourself: ask the running page for every shown element whose computed `backdropFilter` is not `none`, in the ride, in the walk, after a fall, with the end card, with the numbers panel, in a lesson and in the Wave Lab.
2. **The menus and panels keep theirs** (`.tile`, `.strip-button`, `.panel`, the lab's panels): nobody rides behind them. If one of them can stand over a running ride, say so and leave the choice to me.
3. **The text stays as easy to read as today.** The blur made the ground calm; without it, white foam shows through. Make the grounds darker or more solid until the text reads at least as well. Measure it: contrast (WCAG) of the text against its real ground, over white foam and over dark water, before and after. The colours stay the game's own (`rgba(23, 63, 67, …)`, `--paper`). Nothing else of the look moves: same size, place, border, roundness.
4. **A test** that reads `ui.css` and fails when one of the labels that stand over the running game gets a `backdrop-filter` again, with one sentence why. Take the names from the style sheet's own groups or a list with a reason, so that the next label is caught too.

## What to show

- **Pictures** at real size, before and after, side by side: the ride over white foam, the ride over clean water, the walk, the end card. The owner decides on the look, so they are the main thing. Your pictures go into `docs/research/m1-30fps-2026-12-25/plain-labels/` in my worktree (`.claude/worktrees/m1-30fps`), JPEG, below 300 KB each; I commit them.
- **The standstill gone in the real game:** `python3 trace.py <file> threads` for a ride with your build and with main (how: `long.mjs … --trace=…`, `trace.py`, both in this folder), the graphics process's wait in ms.
- **Two rides each,** main and yours, same settings: `long.mjs`, then `rides.py 171 197`. I have written `ride-once.sh` for this: `final/ride-once.sh <folder> "<arm> ride --stand --seconds=60" …`; the arms are in `final/next-arms.json` (`main-medium` is main from a bare address; add your own arm with your `dist`).
- The touched tests, types. Not the whole suite.

## How to work here

- This Mac has 8 GB, no fan and about 2 GB of free disk. Heavy commands through `quiet.mjs` and `nice -n 20`; one browser at a time, and only through the tools of this folder, which take turns (`lib.mjs`). Four night rides run all the time: leave them.
- A sparse worktree, made from the repository's root: `git worktree add --no-checkout .claude/worktrees/plain-labels -b claude/plain-labels origin/main`, then `git sparse-checkout set` as in `.claude/worktrees/wall-every-snapshot`; `node_modules` as a link to `../m1-ready/node_modules`. You need no build of your own: main's is in `final/main-now/dist`. Clone it (`cp -Rc`, costs no disk) and put your lines into its one style sheet in `assets/`.
- `docs/` of this folder is mine: write only your pictures there. Don't push; I do that.
- No downloads. No change to `src/scene`, the sea or the ride.
- Stop and write to me if the blur is not what holds Chrome up in the real game, or if a label can't be read without it.
