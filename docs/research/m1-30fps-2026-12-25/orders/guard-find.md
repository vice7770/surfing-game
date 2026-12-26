# Order: the guard finds its width at once, and remembers it

*Coordinator on the M1, 26 December, 19:15 UTC. One builder (the one of `?autoThirty=on`). The owner's question: Medium and Low hold 30 pictures a second on every computer.*

## What I found

With the savings joined and the labels' blur gone, Medium at 30 runs at the sea's own pace on this Mac, **except while the guard looks for its width** (`guard.py`, build `trial2`, `snapshotPace=once`, `no-blur.js`, a standing surfer):

| the picture's width | sea seconds | the sea's speed |
|---|---|---|
| 100 % | 151 to 179 | 1.00 until 174, then 0.93, 0.83, 0.89, 0.87 |
| 85 % | 179 to 182, 3 s | 0.83 |
| 72 % | 182 to 184, 3 s | 0.70 |
| **61 %** | 184 to 203, 20 s | **0.99** |
| 52 % | 203 to 208 | 0.98 |

In the whole ride of 68 s the sea lost 2.1 s (another one: 2.8 s), nearly all of it in those ten seconds. A player sees slow motion just when the wave breaks. And it comes again: after ten good seconds in calm water the guard goes back up.

**The card says it sooner than the sea** (`latency.py`, the time from a picture's last command until the card has finished it, middle of each second):

| sea second | 171 | 172 | 173 | 174 | 175 | 176 | 177 | 178 | … 184 to 199, at 61 % |
|---|---|---|---|---|---|---|---|---|---|
| card finished after, ms | 14.0 | 13.7 | 13.4 | 20.5 | 33.7 | 40.0 | 44.6 | 45.4 | 17 to 34 |
| the sea's speed | 1.00 | 1.00 | 1.00 | 0.94 | 1.05 | 0.93 | 0.83 | 0.89 | 1.00 |

When a picture is not finished after a whole picture's time (33 ms), the card is full. That stood there at 175, and the guard moved at 179.

## What to build: `?guardFind=quick`, off without it

Your branch `claude/guard-find` from `claude/m1-for-next-build-3` (as it is now, d7e14bfb0; your `?autoThirty` is on it), a worktree of its own. Files: `src/game/seaGuard.ts`, its test, the few lines in `main.ts`, and where the level is kept.

1. **Down sooner, by the card's own word.** One question a picture, no more: is the picture of about 33 ms ago finished (a fence, as in `pictureHold.ts`; at 30 pictures a second the last one, at 60 the one before it)? If most pictures of the last 0.7 s say no, one step down, and again while it stays so. The sea's speed stays as the second way, as today.
2. **As far as it needs.** If the sea already runs far behind, more than one step at once. The picture's price has a part that does not go with its size: [RIDING-VIEW.md](../RIDING-VIEW.md), "The picture's size". Say your rule in one sentence.
3. **It remembers.** The width at which the sea kept up while a wave broke is the one to have when the next wave breaks. In the same ride: in calm water at most one step above it. For the next visit: kept in the browser with the settings, the size of the window and the version it was found with; the game starts one step above it. After some minutes in which that was too careful, it may try higher, so that a computer that was busy once isn't held down for ever. You choose the times; say why.
4. Never above the player's own settings, never in an online room, nothing in the sea or the ride changes. `guardTry=late` keeps its meaning. Without the switch every number is as today.

The guard is pure: test it with a small model (a card with a price for each width in calm and in broken water, and a queue), today's rule beside yours: seconds under 0.95, sea lost, mean width. Then the real thing.

## What to show

- Rides of 95 s, `long.mjs … --stand`, two each with and without the switch, on a build with everything of ours: Medium at 30 as this Mac, and one each as a weaker one (`--as=1.4x1.25`), and High at 60 once (the other computer plays that; there it must not take sharpness away that is not needed). `guard.py` reads the widths, `latency.py` the card, `rides.py` the rest. The build is your branch with `?snapshotPace=once`; the pair's builder is putting it onto `claude/m1-for-next-build-3` now, so wait for that before the rides and join it then.
- The same ride twice in one visit, and a second visit, to show the remembered width.
- One table before and after: sea lost in a minute, seconds under 0.95, mean width in calm and in broken water.
- The touched tests and types.

**Then your second round** ([auto-thirty-second-round.md](auto-thirty-second-round.md)), on the same branch, without its point 4 (this order replaces it).

Effort: as you run now. Heavy commands through `quiet.mjs` and `nice -n 20`, one browser at a time; the row for the card is long tonight, so few and short runs. Don't push. Report in 250 words or less.
